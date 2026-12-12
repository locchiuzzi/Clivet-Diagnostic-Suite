/* Offline CSV journal, bounded replay reader and recording controls. */
(function (global) {
    "use strict";

    var journal = global.ClivetScadaJournal, cfg, onStateChange, current, lastOrder = 0;
    var encoder = new TextEncoder(), sessions = new Map(), legacy = [], empty = [];
    var memoryBytes = 0, MAX_BACKLOG = 16 * 1024 * 1024, MAX_ROWS = 16;
    var started = 0, exporting = false, recovering = false, clock, batchTimer;

    function tr(key) { return global.ClivetScadaI18n.t(key); }
    function warn(key) { global.ClivetShell.toast.error(tr(key)); }
    function elapsed(s) {
        return s.activeMs + (s === current && s.state === "REC" && journal.writable() ?
            Math.max(0, performance.now() - started) : 0);
    }
    function key(s) { return [cfg.systemId, s.order]; }
    function rowKey(s, n) { return [cfg.systemId, s.sessionId, n]; }

    function getState() {
        var s = current, ms = s ? elapsed(s) : 0, state = s ? s.state : "STOP";
        return {
            state: state, isRecording: state === "REC", isPaused: state === "PAUSED",
            isActive: state !== "STOP", hasData: !!(s && s.totalRows), totalRows: s ? s.totalRows : 0,
            elapsedMs: ms, elapsedFormatted: formatDuration(ms), fileName: s ? s.fileName : "",
            bytesWritten: s ? s.diskOffset : 0, sessionId: s ? s.sessionId : "",
            storage: journal.state(), canRecord: journal.writable() && memoryBytes < MAX_BACKLOG,
            exporting: exporting, sessionCount: sessions.size + legacy.length - (s && !s.totalRows ? 1 : 0)
        };
    }

    function notifyState() {
        // A REC manifest observed in another tab must never start our local
        // clock or collect samples when this tab falls back to memory.
        if (current && current.observed && journal.writable() && current.state === "REC") current.state = "PAUSED";
        if (onStateChange) onStateChange(getState());
    }

    function manifest(s) {
        return { sessionId: s.sessionId, fileName: s.fileName, order: s.order, state: s.state,
            activeMs: elapsed(s), totalRows: s.totalRows, diskOffset: s.diskOffset,
            loggedChannels: s.loggedChannels, lastFlush: Date.now() };
    }

    function valid(s, index) {
        try { if (s && s.seal !== signature(s)) return false; }
        catch (_) { return false; }
        return s && s.order === index && Number.isSafeInteger(index) && index > 0 &&
            typeof s.sessionId === "string" && /^[a-f0-9]{32}$/.test(s.sessionId) &&
            typeof s.fileName === "string" && s.fileName.length < 256 &&
            ["STOP", "REC", "PAUSED"].includes(s.state) && Number.isFinite(s.activeMs) && s.activeMs >= 0 &&
            Number.isSafeInteger(s.totalRows) && s.totalRows >= 0 && Number.isSafeInteger(s.diskOffset) &&
            s.diskOffset > 0 && Array.isArray(s.loggedChannels) && s.loggedChannels.length > 0 &&
            s.loggedChannels.length <= 2048 && s.loggedChannels.every(function (ch) {
                return ch && typeof ch.id === "string" && ["reg", "drv"].includes(ch.kind) &&
                    Number.isInteger(ch.decimals) && ch.decimals >= 0 && ch.decimals <= 20;
            });
    }

    function signature(s) {
        return hash(JSON.stringify([s.sessionId, s.order, s.fileName, s.activeMs, s.state,
            s.totalRows, s.diskOffset, s.lastFlush, s.loggedChannels]));
    }

    function storeManifest(s) {
        var record = manifest(s);
        record.seal = signature(record);
        return ["sessions", key(s), record];
    }
    function block(lines, bytes) {
        var text = lines.join("");
        // Lightweight integrity check for a bounded group of at most 16 rows.
        return { text: text, count: lines.length, bytes: bytes, hash: hash(text) };
    }
    function hash(text) {
        var n = 2166136261;
        for (var i = 0; i < text.length; i++) n = Math.imul(n ^ text.charCodeAt(i), 16777619);
        return n >>> 0;
    }

    // A row and its manifest are immediately durable together. Keep the small
    // tail until compaction commits, including if quota is exhausted mid-write.
    function append(s, n, line) {
        var bytes = encoder.encode(line).length;
        s.diskOffset += bytes;
        memoryBytes += bytes;
        s.tail.set(n, { text: line, bytes: bytes });
        if (journal.state() !== "writer") return;
        journal.write([["rows", rowKey(s, n), block([line], bytes)], storeManifest(s)]);
        if (n - s.scheduled >= MAX_ROWS && !s.queued && journal.state() === "writer") {
            s.queued = true;
            queueMicrotask(function () {
                s.queued = false;
                while (s.totalRows - s.scheduled >= MAX_ROWS && !s.removing && journal.state() === "writer") {
                    var before = s.scheduled;
                    flush(s);
                    if (s.scheduled === before) break;
                }
            });
        }
    }

    function flush(s) {
        if (!s || s.removing || !s.loggedChannels || journal.state() !== "writer" ||
            (s.state === "STOP" && !s.tail.size && !s.dirty)) return Promise.resolve(false);
        var ops = [storeManifest(s)], rows = [], bytes = 0, first = s.scheduled + 1;
        for (var index = first; index < first + MAX_ROWS && s.tail.has(index); index++) {
            var item = s.tail.get(index);
            rows.push(item.text);
            bytes += item.bytes;
        }
        if (rows.length) {
            var end = first + rows.length - 1;
            s.scheduled = end;
            if (end > first) ops.push(["rows", journal.range([s.sessionId], first + 1, end)]);
            ops.push(["rows", rowKey(s, first), block(rows, bytes)]);
        }
        return journal.write(ops).then(function (ok) {
            if (ok && rows.length) {
                var full = memoryBytes >= MAX_BACKLOG;
                for (var n = first; n <= end; n++) {
                    var saved = s.tail.get(n);
                    if (saved && s.tail.delete(n)) memoryBytes -= saved.bytes;
                }
                if (full && memoryBytes < MAX_BACKLOG) notifyState();
            }
            return ok;
        });
    }

    function flushPending() { return flush(current); }

    function startRecording() {
        if (!getState().canRecord || (current && current.state !== "STOP")) return false;
        if (current && !current.totalRows) removeEmpty(current);
        else if (current && !current.tail.size) current.loggedChannels = null;
        var channels = buildLoggedChannelsList(cfg);
        var file = buildDefaultFileName();
        var s = current = { sessionId: journal.id(), order: ++lastOrder, fileName: file,
            state: "REC", activeMs: 0, totalRows: 0, diskOffset: 0, loggedChannels: channels,
            tail: new Map(), scheduled: -1, temporary: journal.state() !== "writer" };
        sessions.set(s.sessionId, s);
        started = performance.now();
        var header = "\uFEFF" + ["Timestamp_ISO", "Date", "Time", "Elapsed_s"].concat(
            channels.map(function (ch) { return ch.header; })).join(";") + "\r\n";
        append(s, 0, header);
        notifyState();
        return true;
    }

    function setRecording(next) {
        if (!current || !journal.writable() || current.state === "STOP") return;
        if (next === "REC" && memoryBytes >= MAX_BACKLOG) { warn("storageFull"); return; }
        current.activeMs = elapsed(current);
        started = performance.now();
        current.state = next;
        current.observed = false;
        current.dirty = true;
        var done = flushPending();
        current.dirty = false;
        notifyState();
        return done;
    }

    function togglePause() { return setRecording(current && current.state === "REC" ? "PAUSED" : "REC"); }
    function stopRecording() { return setRecording("STOP"); }

    function appendSample(ts, regValuesMap, derivedValuesMap) {
        var s = current;
        if (!s || s.state !== "REC" || !journal.writable()) return;
        var d = new Date(ts == null ? Date.now() : ts);
        if (!Number.isFinite(d.getTime())) return;
        var loggedChannels = s.loggedChannels;
        var iso = d.toISOString();
        var dateStr = String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();
        var timeStr = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + ":" + String(d.getSeconds()).padStart(2, "0");
        var elapsedSec = (elapsed(s) / 1000).toFixed(1);

        var row = [iso, dateStr, timeStr, elapsedSec];
        for (var i = 0; i < loggedChannels.length; i++) {
            var ch = loggedChannels[i];
            var v = ch.kind === "drv"
                ? (derivedValuesMap && derivedValuesMap[ch.id])
                : (regValuesMap && regValuesMap[ch.id]);
            if (v === null || v === undefined || !Number.isFinite(Number(v))) {
                row.push("");
            } else if (ch.isBitmap) {
                row.push(String(Number(v) & 0xFFFF));
            } else {
                row.push(Number(v).toFixed(ch.decimals));
            }
        }
        append(s, ++s.totalRows, row.join(";") + "\r\n");
        if (memoryBytes >= MAX_BACKLOG) {
            s.activeMs = elapsed(s);
            s.state = "PAUSED";
            warn("storageFull");
        }
        if (s.totalRows === 1 || s.state !== "REC") notifyState();
    }

    function sanitizeCell(str) {
        return String(str === null || str === undefined ? "" : str).replace(/[;\r\n]+/g, " ").trim();
    }

    function formatDuration(ms) {
        var sec = Math.floor(Math.max(0, ms) / 1000);
        var h = String(Math.floor(sec / 3600)).padStart(2, "0");
        var m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
        var s = String(sec % 60).padStart(2, "0");
        return h + ":" + m + ":" + s;
    }

    function buildDefaultFileName() {
        var sysId = (cfg && cfg.systemId) ? cfg.systemId : "SCADA";
        var d = new Date();
        var stamp = d.getFullYear() +
            String(d.getMonth() + 1).padStart(2, "0") +
            String(d.getDate()).padStart(2, "0") + "_" +
            String(d.getHours()).padStart(2, "0") +
            String(d.getMinutes()).padStart(2, "0") +
            String(d.getSeconds()).padStart(2, "0");
        return "Clivet_SCADA_" + sysId + "_" + stamp + ".csv";
    }

    function buildLoggedChannelsList(config) {
        var list = [];
        var regs = (config && Array.isArray(config.registers)) ? config.registers : [];
        for (var i = 0; i < regs.length; i++) {
            var r = regs[i];
            if (r.defaultLog !== false) {
                var enLbl = (r.i18n && r.i18n.en && (r.i18n.en.shortLabel || r.i18n.en.label)) || r.id;
                list.push({
                    id: r.id,
                    kind: "reg",
                    unit: r.unit || "",
                    decimals: typeof r.decimals === "number" ? r.decimals : 0,
                    isBitmap: Boolean(r.isBitmap),
                    header: sanitizeCell(enLbl) + (r.unit && r.unit !== "enu" ? (" [" + sanitizeCell(global.ClivetScadaI18n.displayUnit(r.unit)) + "]") : "") + " (" + r.id + ")"
                });
            }
        }
        var drvs = (config && Array.isArray(config.derivedMetrics)) ? config.derivedMetrics : [];
        for (var d = 0; d < drvs.length; d++) {
            var dm = drvs[d];
            var dLbl = (dm.i18n && dm.i18n.en && (dm.i18n.en.shortLabel || dm.i18n.en.label)) || dm.id;
            list.push({
                id: dm.id,
                kind: "drv",
                unit: dm.unit || "",
                decimals: typeof dm.decimals === "number" ? dm.decimals : 1,
                isBitmap: false,
                header: sanitizeCell(dLbl) + (dm.unit ? (" [" + sanitizeCell(global.ClivetScadaI18n.displayUnit(dm.unit)) + "]") : "") + " (" + dm.id + ")"
            });
        }
        return list;
    }

    function discard(s) {
        sessions.delete(s.sessionId);
        s.tail.forEach(function (item) { memoryBytes -= item.bytes; });
        s.tail.clear();
        if (s === current) current = Array.from(sessions.values()).pop() || null;
    }

    function removeEmpty(s) {
        if (s.totalRows) return;
        s.removing = true;
        // Never range-delete the rows of an inconsistent, supposedly empty manifest.
        if (journal.state() === "writer") journal.write([["sessions", key(s)], ["rows", rowKey(s, 0)]]);
        discard(s);
    }

    function removable(s) {
        return s.state === "STOP" && journal.writable() && !s.removing &&
            (journal.state() === "writer" || journal.state() === "quota" || s.tail.size === s.totalRows + 1);
    }

    async function archive(id) {
        var s = sessions.get(id);
        if (!s || exporting || !removable(s)) return false;
        s.removing = true;
        var localOnly = journal.state() !== "writer" && s.tail.size === s.totalRows + 1 && s.temporary;
        var ok = localOnly || (journal.has("sessions") && await journal.removeSession(s.order, s.sessionId));
        if (ok) discard(s);
        else { s.removing = false; warn("storageRemoveFailed"); }
        notifyState();
        return ok;
    }

    function list() {
        return Array.from(sessions.values()).reverse().filter(function (s) { return s.totalRows; })
            .map(function (s) {
                return { id: s.sessionId, name: s.fileName, rows: s.totalRows,
                    removable: removable(s) };
            }).concat(legacy);
    }

    async function refresh() {
        var newest, count;
        await journal.read(["sessions"], function (tx) {
            var store = tx.objectStore("sessions");
            store.openCursor(journal.range([]), "prev").onsuccess = function (ev) {
                if (ev.target.result) newest = ev.target.result.value;
            };
            store.count(journal.range([])).onsuccess = function (ev) { count = ev.target.result; };
        });
        if (!count && !sessions.size) return;
        if (!current || !valid(newest, current.order) || newest.sessionId !== current.sessionId ||
            count !== sessions.size || (!newest.totalRows && newest.state === "STOP")) {
            return restore(false, false);
        }
        newest.observed = true;
        newest.tail = new Map();
        newest.scheduled = newest.totalRows;
        current = newest;
        sessions.set(newest.sessionId, newest);
    }

    async function restore(owner, initial) {
        var found = new Map(), unused = [], active, order = 0, old = [];
        var hasLegacy = journal.has("csv_chunks");
        await journal.read(hasLegacy ? ["sessions", "csv_chunks"] : ["sessions"], function (tx) {
            tx.objectStore("sessions").openCursor(journal.range([])).onsuccess = function (e) {
                var c = e.target.result;
                if (!c) return;
                var s = c.value, index = c.key[1];
                if (Number.isSafeInteger(index)) order = Math.max(index, order);
                if (!valid(s, index) || found.has(s.sessionId)) journal.issue("storageCorrupt");
                else {
                    s.scheduled = s.totalRows;
                    s.observed = !owner;
                    s.tail = new Map();
                    if (s.totalRows || (!owner && s.state !== "STOP")) {
                        if (owner && s.state === "REC") s.state = "PAUSED";
                        if (active && active.state === "STOP") active.loggedChannels = null;
                        found.set(s.sessionId, s);
                        active = s;
                    } else unused.push(s);
                }
                c.continue();
            };
            if (hasLegacy && tx.objectStore("csv_chunks").indexNames.contains("sessionId")) {
                tx.objectStore("csv_chunks").index("sessionId").openKeyCursor(null, "nextunique").onsuccess = function (e) {
                    var c = e.target.result;
                    if (!c) return;
                    if (typeof c.key === "string") old.push({ id: "v1:" + c.key, name: c.key + ".csv" });
                    c.continue();
                };
            }
        });
        sessions = found;
        current = active;
        empty = unused;
        lastOrder = order;
        legacy = old;
        memoryBytes = 0;
        recovering = !!(active && active.totalRows && owner);
    }

    function ready(owner) {
        if (owner) {
            empty.forEach(removeEmpty);
            if (current && current.state === "PAUSED") flushPending();
        }
        empty = [];
        notifyState();
        if (recovering) global.ClivetShell.toast.success(tr("storageRecovered"));
        recovering = false;
    }

    // Materialize a snapshot with bounded IDB transactions. A concurrent
    // consolidation may cover the first requested row with an earlier key.
    async function csvBlob(s) {
        var last = s.totalRows, size = s.diskOffset, tail = new Map(s.tail), next = 0;
        var chunksArray = [], buffer = [], bytes = 0;
        function push(line) {
            buffer.push(line);
            if ((bytes += line.length) >= 512 * 1024) {
                chunksArray.push(new Blob(buffer));
                buffer = [];
                bytes = 0;
            }
        }
        function fromTail(until) {
            while (next < until && next <= last) {
                var entry = tail.get(next++);
                if (!entry) throw Error("missing CSV row");
                push(entry.text);
            }
        }
        if (s === current && s.state !== "STOP") flushPending();
        function page(tx, fail) {
            var limit = 256;
            var range = journal.range([s.sessionId], Math.max(0, next - MAX_ROWS + 1), last);
            tx.objectStore("rows").openCursor(range).onsuccess = function (e) {
                var c = e.target.result;
                try {
                    if (!c) { fromTail(last + 1); return; }
                    var b = c.value, n = c.key[2];
                    if (!Number.isSafeInteger(n) || !b || typeof b.text !== "string" ||
                        !Number.isInteger(b.count) || b.count < 1 || b.count > MAX_ROWS ||
                        hash(b.text) !== b.hash) throw Error("invalid CSV block");
                    fromTail(n);
                    if (next === n && n + b.count <= last + 1) {
                        push(b.text);
                        next += b.count;
                    } else if (n + b.count > next) {
                        var lines = b.text.split("\r\n");
                        while (next < n + b.count && next <= last) push(lines[next++ - n] + "\r\n");
                    }
                    if (next <= last && --limit) c.continue();
                } catch (err) { fail(err); }
            };
        }
        while (next <= last) {
            if (tail.has(next)) { fromTail(last + 1); break; }
            await journal.read(["rows"], page);
        }
        if (buffer.length) chunksArray.push(new Blob(buffer));
        var blob = new Blob(chunksArray, { type: "text/csv;charset=utf-8;" });
        if (blob.size !== size) throw Error("incomplete CSV");
        return blob;
    }

    async function legacyBlob(id) {
        var parts = [];
        await journal.read(["csv_chunks"], function (tx) {
            tx.objectStore("csv_chunks").index("sessionId").openCursor(id).onsuccess = function (e) {
                var c = e.target.result;
                if (!c) return;
                if (typeof c.value.text !== "string") { tx.abort(); return; }
                parts.push(new Blob([c.value.text]));
                c.continue();
            };
        });
        return new Blob(parts, { type: "text/csv;charset=utf-8;" });
    }

    async function exportCsv(id) {
        if (exporting) return false;
        var s = id ? sessions.get(id) : current;
        var old = legacy.find(function (item) { return item.id === id; });
        if (!old && (!s || !s.totalRows || s.removing)) return false;
        exporting = true;
        notifyState();
        try {
            var blob = old ? await legacyBlob(id.slice(3)) : await csvBlob(s);
            if (!blob.size) throw Error("empty");
            var url = URL.createObjectURL(blob), a = document.createElement("a");
            a.href = url;
            a.download = old ? old.name : s.fileName;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
            return true;
        } catch (_) { warn("storageExportFailed"); return false; }
        finally { exporting = false; notifyState(); }
    }

    function parseTimestamp(isoCol, dateCol, timeCol, rowIndex) {
        if (isoCol) {
            var parsedIso = Date.parse(isoCol);
            if (Number.isFinite(parsedIso)) return parsedIso;
        }
        var dStr = String(dateCol || "").trim();
        var tStr = String(timeCol || "").trim();
        var tParts = tStr.split(":");
        if (dStr && tParts.length >= 2) {
            var y, mo, da;
            if (dStr.indexOf("/") !== -1) {
                var dp = dStr.split("/");
                da = parseInt(dp[0], 10);
                mo = parseInt(dp[1], 10) - 1;
                y = parseInt(dp[2], 10);
            } else if (dStr.indexOf("-") !== -1) {
                var hp = dStr.split("-");
                y = parseInt(hp[0], 10);
                mo = parseInt(hp[1], 10) - 1;
                da = parseInt(hp[2], 10);
            }
            if (Number.isFinite(y) && Number.isFinite(mo) && Number.isFinite(da)) {
                var dt = new Date(y, mo, da, parseInt(tParts[0], 10) || 0, parseInt(tParts[1], 10) || 0, parseInt(tParts[2], 10) || 0);
                if (Number.isFinite(dt.getTime())) return dt.getTime();
            }
        }
        return rowIndex * 1000;
    }

    var LINE_LIMIT = 256 * 1024;
    function fields(line, sep) {
        if (line.indexOf('"') === -1) return line.split(sep, 2050);
        var cells = [], quoted = false, start = 0;
        for (var p = 0; p <= line.length; p++) {
            if (line[p] === '"') quoted = !quoted;
            if (p === line.length || (!quoted && line[p] === sep)) {
                cells.push(line.slice(start, p).replace(/^"|"$/g, "").replace(/""/g, '"'));
                if (cells.length > 2048) break;
                start = p + 1;
            }
        }
        return cells;
    }

    function columns(headerLine, config) {
        var sep = headerLine.indexOf(";") !== -1 ? ";" : ",";
        var rawHeaders = fields(headerLine, sep).map(function (h) { return h.trim(); });

        if (rawHeaders.length > 2048 || rawHeaders.some(function (h) { return h.length > 1024; })) throw Error("CSV header");
        var regById = Object.create(null);
        var regByLabel = Object.create(null);
        var drvById = Object.create(null);
        if (config && Array.isArray(config.registers)) {
            for (var r = 0; r < config.registers.length; r++) {
                var reg = config.registers[r];
                regById[reg.id] = reg;
                if (reg.i18n && reg.i18n.en) {
                    regByLabel[String(reg.i18n.en.label || reg.id).toLowerCase()] = reg;
                    regByLabel[String(reg.i18n.en.shortLabel || reg.id).toLowerCase()] = reg;
                }
                if (reg.i18n && reg.i18n.it) {
                    regByLabel[String(reg.i18n.it.label || reg.id).toLowerCase()] = reg;
                    regByLabel[String(reg.i18n.it.shortLabel || reg.id).toLowerCase()] = reg;
                }
            }
        }
        if (config && Array.isArray(config.derivedMetrics)) {
            for (var dm = 0; dm < config.derivedMetrics.length; dm++) {
                drvById[config.derivedMetrics[dm].id] = config.derivedMetrics[dm];
            }
        }

        var isoIdx = -1;
        var dateIdx = -1;
        var timeIdx = -1;
        var metaSkip = { timestamp_iso: true, date: true, data: true, time: true, ora: true, elapsed_s: true, secondi_prova: true };
        var colDefs = [];

        for (var c = 0; c < rawHeaders.length; c++) {
            var h = rawHeaders[c];
            var hl = h.toLowerCase();
            if (hl === "timestamp_iso") { isoIdx = c; continue; }
            if (hl === "date" || hl === "data") { dateIdx = c; continue; }
            if (hl === "time" || hl === "ora") { timeIdx = c; continue; }
            if (metaSkip[hl]) continue;

            var idMatch = /\(((?:REG|DRV)_[A-Z0-9_]+)\)\s*$/i.exec(h);
            var unitMatch = /\[([^\]]+)\]/.exec(h);
            var cleanName = h.replace(/\(((?:REG|DRV)_[A-Z0-9_]+)\)\s*$/i, "").replace(/\[[^\]]+\]/g, "").trim();
            var parsedUnit = unitMatch ? unitMatch[1].trim() : "";

            var channelId = (idMatch ? idMatch[1] : cleanName).toUpperCase();
            var knownReg = regById[channelId] || regByLabel[cleanName.toLowerCase()] || null;
            var knownDrv = drvById[channelId] || null;

            if (knownReg) {
                colDefs.push({
                    colIdx: c,
                    id: knownReg.id,
                    label: cleanName || knownReg.id,
                    unit: knownReg.unit || parsedUnit,
                    decimals: typeof knownReg.decimals === "number" ? knownReg.decimals : 1,
                    isBool: knownReg.unit === "enu",
                    isBitmap: Boolean(knownReg.isBitmap)
                });
            } else if (knownDrv) {
                colDefs.push({
                    colIdx: c,
                    id: knownDrv.id,
                    label: cleanName || knownDrv.id,
                    unit: knownDrv.unit || parsedUnit,
                    decimals: typeof knownDrv.decimals === "number" ? knownDrv.decimals : 1,
                    isBool: false,
                    isBitmap: false
                });
            } else {
                var isB = /^(bool|enu)$/i.test(parsedUnit);
                colDefs.push({
                    colIdx: c,
                    id: "EXT_" + c,
                    label: cleanName || ("Ch " + c),
                    unit: isB ? "enu" : parsedUnit,
                    decimals: isB ? 0 : 1,
                    isBool: isB,
                    isBitmap: false
                });
            }
        }
        if (!colDefs.length) throw Error("no channels");
        return { channels: colDefs, limit: Math.min(20000, Math.floor(600000 / colDefs.length)), parse: parse };

        function parse(ln, i) {
            var parts = fields(ln, sep);
            if (parts.length < 2) return null;

            var ts = parseTimestamp(
                isoIdx !== -1 ? parts[isoIdx] : "",
                dateIdx !== -1 ? parts[dateIdx] : "",
                timeIdx !== -1 ? parts[timeIdx] : "",
                i
            );
            var values = Object.create(null);
            for (var k = 0; k < colDefs.length; k++) {
                var cd = colDefs[k];
                var cell = (parts[cd.colIdx] || "").trim();
                if (!cell || cell === "ERR" || cell === "-" || cell === "N/D") {
                    values[cd.id] = null;
                    continue;
                }
                var up = cell.toUpperCase();
                if (up === "ON" || up === "TRUE") {
                    values[cd.id] = 1;
                    continue;
                }
                if (up === "OFF" || up === "FALSE") {
                    values[cd.id] = 0;
                    continue;
                }
                var num = parseFloat(cell.indexOf(",") !== -1 ? cell.replace(",", ".") : cell);
                values[cd.id] = Number.isFinite(num) ? num : null;
            }
            return { ts: ts, values: values };
        }
    }

    // Only the current page lives as JS objects. Navigation retains offsets,
    // never a chain of previously parsed datasets. LF is single-byte in both
    // supported encodings. Join split lines before decoding multi-byte text.
    function reader(source, label, config) {
        var offsets = [0], schema, textMode = typeof source === "string";
        var length = textMode ? source.length : source.size;
        var utf8 = new TextDecoder("utf-8", { fatal: true }), ansi = new TextDecoder("windows-1252");
        function line(points, index, input) {
            var ln = input.trim();
            if (!ln) return;
            if (!schema) { schema = columns(ln, config); return; }
            var pt = schema.parse(ln, index * schema.limit + points.length + 1);
            if (pt) points.push(pt);
        }
        function result(points, index, pos) {
            if (!points.length) return null;
            if (pos < length) offsets[index + 1] = pos;
            var load = textMode ? pageText : pageBlob;
            return { label: label || "Telemetry.csv", channels: schema.channels, points: points, page: index + 1,
                previous: index ? load.bind(null, index - 1) : null,
                next: pos < length ? load.bind(null, index + 1) : null };
        }
        function pageText(index) {
            var points = [], pos = offsets[index];
            while (pos < length && (!schema || points.length < schema.limit)) {
                var end = source.indexOf("\n", pos);
                if (end < 0) end = length;
                if (end - pos > LINE_LIMIT) throw Error("CSV row");
                line(points, index, source.slice(pos, end));
                pos = end + 1;
            }
            return result(points, index, pos);
        }
        async function pageBlob(index) {
            var points = [], pos = offsets[index];
            while (pos < length) {
                var chunk = new Uint8Array(await source.slice(pos, pos + LINE_LIMIT + 1).arrayBuffer());
                if (!chunk.length) throw Error("CSV truncated");
                var start = 0;
                while (start < chunk.length) {
                    var end = chunk.indexOf(10, start);
                    if (end < 0) {
                        if (pos + chunk.length < length) break;
                        end = chunk.length;
                    }
                    var bytes = chunk.subarray(start, end), decoded;
                    try { decoded = utf8.decode(bytes); } catch (_) { decoded = ansi.decode(bytes); }
                    line(points, index, decoded);
                    start = end + 1;
                    if (schema && points.length >= schema.limit) return result(points, index, pos + start);
                }
                if (!start) throw Error("CSV row");
                pos += start;
            }
            return result(points, index, pos);
        }
        return textMode ? pageText(0) : pageBlob(0);
    }

    function parseCsvText(text, label, config) {
        return reader(String(text || ""), label, config || cfg);
    }

    async function parseCsvFile(file, config, label) {
        return file && reader(file, label || file.name, config || cfg);
    }

    async function readActiveSessionAsDataset(config) {
        var s = current;
        if (!s || !s.totalRows || s.removing) return null;
        return parseCsvFile(await csvBlob(s), config, s.fileName);
    }

    function init(options) {
        cfg = options.config;
        onStateChange = options.onStateChange;
        clearInterval(batchTimer);
        clearInterval(clock);
        batchTimer = setInterval(function () { if (current && current.state === "REC" && journal.writable()) flushPending(); }, 2100);
        clock = setInterval(function () { if (current && current.state === "REC" && journal.writable()) notifyState(); }, 1000);
        notifyState();
        return global.ClivetScadaLogger;
    }

    global.ClivetScadaLogger = Object.freeze({
        init: init, restore: restore, refresh: refresh, ready: ready, list: list, archive: archive, notifyState: notifyState,
        startRecording: startRecording, togglePause: togglePause, stopRecording: stopRecording,
        appendSample: appendSample, flushPending: flushPending, exportCsv: exportCsv,
        readActiveSessionAsDataset: readActiveSessionAsDataset, parseCsvText: parseCsvText,
        parseCsvFile: parseCsvFile, getState: getState
    });
})(window);
