/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — CONTINUOUS SILENT CSV LOGGER & REPLAY PARSER
 * File: tools/scada/assets/scada-logger.js
 * Dependencies: shared/clivet-shell.js
 * 100% Offline, file:// + https:// Compatible, Zero-CORS, Classic IIFE
 * Exposes: window.ClivetScadaLogger
 * ============================================================================ */

(function (global) {
    "use strict";

    var IDB_NAME = "clivet_scada_logger_v1";
    var IDB_STORE = "csv_chunks";
    var FLUSH_INTERVAL_MS = 15000;
    var FLUSH_BATCH_ROWS = 40;
    var encoder = new TextEncoder();

    var idbConn = null;
    var cfg = null;
    var onStateChange = null;

    var recState = "STOP";       // "STOP" | "REC" | "PAUSED"
    var backend = "NONE";        // "DISK" | "IDB" | "NONE"
    var sessionId = "";
    var fileName = "";
    var diskHandle = null;
    var diskOffset = 0;

    var pendingLines = [];
    var flushedRows = 0;
    var totalRows = 0;
    var isFlushing = false;

    var activeMs = 0;
    var lastResumeTs = 0;
    var flushTimer = 0;
    var clockTimer = 0;
    var loggedChannels = [];
    var unloadBound = false;

    /* ========================================================================
     * INDEXEDDB SILENT CHUNK STORAGE (ZERO RAM ACCUMULATION FALLBACK)
     * ======================================================================== */
    function openIdb() {
        if (idbConn) return Promise.resolve(idbConn);
        return new Promise(function (resolve, reject) {
            if (!global.indexedDB) {
                reject(new Error("IndexedDB unavailable"));
                return;
            }
            var req = indexedDB.open(IDB_NAME, 1);
            req.onupgradeneeded = function (e) {
                var db = e.target.result;
                if (!db.objectStoreNames.contains(IDB_STORE)) {
                    var store = db.createObjectStore(IDB_STORE, { keyPath: "id", autoIncrement: true });
                    store.createIndex("sessionId", "sessionId", { unique: false });
                }
            };
            req.onsuccess = function (e) {
                idbConn = e.target.result;
                idbConn.onversionchange = function () {
                    try { idbConn.close(); } catch (err) {}
                    idbConn = null;
                };
                resolve(idbConn);
            };
            req.onerror = function () { reject(req.error || new Error("IDB open failed")); };
        });
    }

    function idbClearSession(sid) {
        return openIdb().then(function (db) {
            return new Promise(function (resolve, reject) {
                var tx = db.transaction(IDB_STORE, "readwrite");
                var store = tx.objectStore(IDB_STORE);
                var idx = store.index("sessionId");
                var req = idx.openKeyCursor(IDBKeyRange.only(sid));
                req.onsuccess = function (e) {
                    var cur = e.target.result;
                    if (cur) {
                        store.delete(cur.primaryKey);
                        cur.continue();
                    }
                };
                tx.oncomplete = function () { resolve(); };
                tx.onerror = function () { reject(tx.error); };
            });
        });
    }

    function idbAppend(sid, textChunk) {
        return openIdb().then(function (db) {
            return new Promise(function (resolve, reject) {
                var tx = db.transaction(IDB_STORE, "readwrite");
                tx.objectStore(IDB_STORE).add({ sessionId: sid, text: textChunk, ts: Date.now() });
                tx.oncomplete = function () { resolve(); };
                tx.onerror = function () { reject(tx.error); };
            });
        });
    }

    function idbReadAll(sid) {
        return openIdb().then(function (db) {
            return new Promise(function (resolve, reject) {
                var tx = db.transaction(IDB_STORE, "readonly");
                var idx = tx.objectStore(IDB_STORE).index("sessionId");
                var req = idx.getAll(IDBKeyRange.only(sid));
                req.onsuccess = function () {
                    var rows = req.result || [];
                    var parts = new Array(rows.length);
                    for (var i = 0; i < rows.length; i++) parts[i] = rows[i].text;
                    resolve(parts.join(""));
                };
                req.onerror = function () { reject(req.error); };
            });
        });
    }

    /* ========================================================================
     * HELPERS & STATE SNAPSHOT
     * ======================================================================== */
    function sanitizeCell(str) {
        return String(str === null || str === undefined ? "" : str).replace(/[;\r\n]+/g, " ").trim();
    }

    function getElapsedMs() {
        if (recState === "REC") return activeMs + (Date.now() - lastResumeTs);
        return activeMs;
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

    function getState() {
        return {
            state: recState,
            isRecording: recState === "REC",
            isPaused: recState === "PAUSED",
            isActive: recState !== "STOP",
            hasData: totalRows > 0 && backend !== "NONE",
            totalRows: totalRows,
            elapsedMs: getElapsedMs(),
            elapsedFormatted: formatDuration(getElapsedMs()),
            fileName: fileName,
            bytesWritten: diskOffset
        };
    }

    function notifyState() {
        if (typeof onStateChange === "function") {
            onStateChange(getState());
        }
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

    /* ========================================================================
     * CONTINUOUS RECORDING LIFECYCLE
     * ======================================================================== */
    async function flushPending() {
        if (isFlushing || pendingLines.length === 0 || backend === "NONE") return;
        isFlushing = true;
        var batch = pendingLines.splice(0, pendingLines.length);
        var chunk = batch.join("");
        var bytes = encoder.encode(chunk);
        try {
            if (backend === "DISK" && diskHandle) {
                var writable = await diskHandle.createWritable({ keepExistingData: true });
                await writable.seek(diskOffset);
                await writable.write(bytes);
                await writable.close();
                diskOffset += bytes.byteLength;
            } else if (backend === "IDB") {
                await idbAppend(sessionId, chunk);
                diskOffset += bytes.byteLength;
            }
            flushedRows += batch.length;
        } catch (err) {
            /* Seamless failover to IndexedDB without losing queued rows */
            try {
                backend = "IDB";
                await idbAppend(sessionId, chunk);
                diskOffset += bytes.byteLength;
                flushedRows += batch.length;
            } catch (idbErr) {
                pendingLines = batch.concat(pendingLines);
            }
        } finally {
            isFlushing = false;
            notifyState();
        }
    }

    async function startRecording() {
        if (recState !== "STOP") return false;
        loggedChannels = buildLoggedChannelsList(cfg);
        var suggested = buildDefaultFileName();
        var headerLine = "\uFEFF" + ["Timestamp_ISO", "Date", "Time", "Elapsed_s"].concat(
            loggedChannels.map(function (c) { return c.header; })
        ).join(";") + "\r\n";
        var headerBytes = encoder.encode(headerLine);

        diskHandle = null;
        diskOffset = 0;
        pendingLines = [];
        flushedRows = 0;
        totalRows = 0;
        activeMs = 0;
        sessionId = "scada_" + Date.now();
        fileName = suggested;

        var openedDisk = false;
        if (typeof global.showSaveFilePicker === "function") {
            try {
                diskHandle = await global.showSaveFilePicker({
                    suggestedName: suggested,
                    types: [{ description: "CSV Telemetry Log", accept: { "text/csv": [".csv"] } }]
                });
                fileName = diskHandle.name || suggested;
                var w = await diskHandle.createWritable({ keepExistingData: false });
                await w.write(headerBytes);
                await w.close();
                diskOffset = headerBytes.byteLength;
                backend = "DISK";
                openedDisk = true;
            } catch (err) {
                if (err && err.name === "AbortError") {
                    backend = "NONE";
                    fileName = "";
                    notifyState();
                    return false;
                }
            }
        }

        if (!openedDisk) {
            try {
                await idbClearSession(sessionId);
                await idbAppend(sessionId, headerLine);
                diskOffset = headerBytes.byteLength;
                backend = "IDB";
            } catch (e) {
                backend = "NONE";
                return false;
            }
        }

        recState = "REC";
        lastResumeTs = Date.now();
        clearInterval(flushTimer);
        clearInterval(clockTimer);
        flushTimer = setInterval(function () {
            if (recState === "REC") flushPending();
        }, FLUSH_INTERVAL_MS);
        clockTimer = setInterval(function () {
            if (recState === "REC") notifyState();
        }, 1000);

        notifyState();
        return true;
    }

    async function togglePause() {
        if (recState === "REC") {
            activeMs += Date.now() - lastResumeTs;
            recState = "PAUSED";
            await flushPending();
            notifyState();
        } else if (recState === "PAUSED") {
            lastResumeTs = Date.now();
            recState = "REC";
            notifyState();
        }
    }

    async function stopRecording() {
        if (recState === "STOP") return;
        if (recState === "REC") activeMs += Date.now() - lastResumeTs;
        clearInterval(flushTimer);
        clearInterval(clockTimer);
        flushTimer = 0;
        clockTimer = 0;
        await flushPending();
        recState = "STOP";
        notifyState();
    }

    function appendSample(ts, regValuesMap, derivedValuesMap) {
        if (recState !== "REC" || loggedChannels.length === 0) return;
        var d = new Date(ts || Date.now());
        var iso = d.toISOString();
        var dateStr = String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();
        var timeStr = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + ":" + String(d.getSeconds()).padStart(2, "0");
        var elapsedSec = (getElapsedMs() / 1000).toFixed(1);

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

        pendingLines.push(row.join(";") + "\r\n");
        totalRows++;
        if (pendingLines.length >= FLUSH_BATCH_ROWS) {
            flushPending();
        }
    }

    async function readActiveCsvText() {
        await flushPending();
        if (backend === "DISK" && diskHandle) {
            var fileObj = await diskHandle.getFile();
            return await fileObj.text();
        }
        if (backend === "IDB" && sessionId) {
            return await idbReadAll(sessionId);
        }
        return "";
    }

    async function exportCsv() {
        var text = await readActiveCsvText();
        if (!text) return false;
        var blob = new Blob([text], { type: "text/csv;charset=utf-8;" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = fileName || buildDefaultFileName();
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        return true;
    }

    /* ========================================================================
     * UNIVERSAL CSV REPLAY PARSER (ACTIVE SESSION, EXTERNAL FILE & HANDOFF)
     * ======================================================================== */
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

    function parseCsvText(csvText, sourceLabel, config) {
        var clean = String(csvText || "").replace(/^\uFEFF/, "").trim();
        if (!clean) return null;
        var lines = clean.split(/\r?\n/);
        if (lines.length < 2) return null;

        var headerLine = lines[0];
        var sep = headerLine.indexOf(";") !== -1 ? ";" : ",";
        var rawHeaders = headerLine.split(sep).map(function (h) { return h.trim(); });

        var regById = Object.create(null);
        var regByLabel = Object.create(null);
        var drvById = Object.create(null);
        if (config && Array.isArray(config.registers)) {
            for (var r = 0; r < config.registers.length; r++) {
                var reg = config.registers[r];
                regById[reg.id] = reg;
                if (reg.i18n && reg.i18n.en) {
                    regByLabel[reg.i18n.en.label.toLowerCase()] = reg;
                    regByLabel[reg.i18n.en.shortLabel.toLowerCase()] = reg;
                }
                if (reg.i18n && reg.i18n.it) {
                    regByLabel[reg.i18n.it.label.toLowerCase()] = reg;
                    regByLabel[reg.i18n.it.shortLabel.toLowerCase()] = reg;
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

        var points = [];
        for (var i = 1; i < lines.length; i++) {
            var ln = lines[i];
            if (!ln) continue;
            var parts = ln.split(sep);
            if (parts.length < 2) continue;

            var ts = parseTimestamp(
                isoIdx !== -1 ? parts[isoIdx] : "",
                dateIdx !== -1 ? parts[dateIdx] : "",
                timeIdx !== -1 ? parts[timeIdx] : "",
                i
            );
            var dt = new Date(ts);
            var timeLbl = timeIdx !== -1 && parts[timeIdx]
                ? parts[timeIdx].trim()
                : (String(dt.getHours()).padStart(2, "0") + ":" + String(dt.getMinutes()).padStart(2, "0") + ":" + String(dt.getSeconds()).padStart(2, "0"));
            var dateLbl = dateIdx !== -1 && parts[dateIdx]
                ? parts[dateIdx].trim()
                : (String(dt.getDate()).padStart(2, "0") + "/" + String(dt.getMonth() + 1).padStart(2, "0") + "/" + dt.getFullYear());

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

            points.push({ ts: ts, dateStr: dateLbl, timeLabel: timeLbl, values: values });
        }

        if (points.length === 0) return null;
        return {
            label: sourceLabel || "Telemetry.csv",
            channels: colDefs,
            points: points
        };
    }

    async function decodeFileText(file) {
        if (!file) return "";
        if (typeof file.arrayBuffer === "function") {
            var buf = await file.arrayBuffer();
            var bytes = new Uint8Array(buf);
            try {
                return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
            } catch (e) {
                return new TextDecoder("windows-1252").decode(bytes);
            }
        }
        return typeof file.text === "function" ? await file.text() : "";
    }

    async function parseCsvFile(file, config) {
        var txt = await decodeFileText(file);
        return parseCsvText(txt, (file && file.name) || "Telemetry.csv", config || cfg);
    }

    async function readActiveSessionAsDataset(config) {
        var txt = await readActiveCsvText();
        if (!txt) return null;
        return parseCsvText(txt, fileName || "Active_Session.csv", config || cfg);
    }

    function init(options) {
        var opts = options || {};
        cfg = opts.config || null;
        onStateChange = typeof opts.onStateChange === "function" ? opts.onStateChange : null;

        if (!unloadBound) {
            unloadBound = true;
            global.addEventListener("beforeunload", function (e) {
                if (recState !== "STOP") {
                    e.preventDefault();
                    e.returnValue = "";
                }
            });
        }
        notifyState();
        return ClivetScadaLogger;
    }

    var ClivetScadaLogger = Object.freeze({
        init: init,
        startRecording: startRecording,
        togglePause: togglePause,
        stopRecording: stopRecording,
        appendSample: appendSample,
        exportCsv: exportCsv,
        readActiveSessionAsDataset: readActiveSessionAsDataset,
        parseCsvText: parseCsvText,
        parseCsvFile: parseCsvFile,
        getState: getState
    });

    global.ClivetScadaLogger = ClivetScadaLogger;
})(typeof window !== "undefined" ? window : globalThis);
