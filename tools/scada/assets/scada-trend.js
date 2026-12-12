/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — 120HZ RETINA MULTI-AXIS TREND & REPLAY WORKBENCH
 * File: tools/scada/assets/scada-trend.js
 * Dependencies: shared/clivet-shell.js, tools/scada/assets/scada-i18n.js
 * 100% Offline, Zero-CORS, Classic IIFE
 * Exposes: window.ClivetScadaTrend
 * ============================================================================ */

(function (global) {
    "use strict";

    var MAX_LIVE_POINTS = 3600;
    var SERIES_PALETTE = [
        "#007AFF", "#FF6B22", "#34C759", "#E11D48", "#AF52DE",
        "#0891B2", "#FF9500", "#5856D6", "#0D9488", "#EC4899",
        "#0284C7", "#65A30D", "#DC2626", "#7C3AED"
    ];
    var SERIES_PALETTE_DARK = [
        "#38BDF8", "#FB923C", "#4ADE80", "#FB7185", "#C084FC",
        "#22D3EE", "#FBBF24", "#818CF8", "#2DD4BF", "#F472B6",
        "#60A5FA", "#A3E635", "#F87171", "#A78BFA"
    ];

    var cfg, onSeriesChange, onReplayChange, rootEl;
    var dom = {};
    var livePoints = [], frozenSlice = null, replayDataset = null;
    var isReplay = false, isFrozen = false, frozenEnd = 0, frozenCadence = 1000;
    var liveCadence = 1000, replayCadence = 1000;
    var channelCatalog, trackedIds = [], groups = [], visibleGroups = [];
    var mutedIds = Object.create(null), unitStates = Object.create(null);
    var layoutMode = "multiaxis", mouseMode = "pan";
    var drawerOpen = false, adding = false, wideHost = false;
    var focusId = null, lastReadout = null;

    // Absolute timestamps keep a detached window still as the ring buffer advances.
    // A null window selects the nominal range of the current source.
    var rangeSec = 300, view = null, history = [], resetMotion = null;
    var gesture = null, hover = null, touches = new Map(), wheelAt = -Infinity;
    var frame = 0, lastFrame = 0, inView = false, baseDirty = true;
    var width = 0, height = 0, miniWidth = 0, miniHeight = 0;
    var theme, scene, plotCache, miniCache, overlayPainted = false;
    var reducedMotion = false;
    var cursors = null, measurements = null, statsBlocks = new Map(), statsCells = [];
    var alarmFeed = null, alarmPanel = null, focusTimer = 0;
    var hotHandle = null, hotSince = 0;
    var clamp = function (n, lo, hi) { return Math.max(lo, Math.min(hi, n)); };

    function tr(key, vars) {
        return global.ClivetScadaI18n ? global.ClivetScadaI18n.t(key, vars) : key;
    }

    function esc(str) {
        return (global.ClivetShell && global.ClivetShell.util)
            ? global.ClivetShell.util.escapeHtml(str)
            : String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    }

    var motionQuery = global.matchMedia("(prefers-reduced-motion: reduce)");
    var dates, numbers = new Map();

    function localizedNumber(value, places) {
        if (!numbers.has(places)) {
            numbers.set(places, new Intl.NumberFormat(global.ClivetScadaI18n.getLang(), {
                useGrouping: false, minimumFractionDigits: places, maximumFractionDigits: places
            }));
        }
        return numbers.get(places).format(value);
    }

    function isDark() {
        return document.documentElement.classList.contains("dark");
    }

    function getPaletteColor(index) {
        var pal = isDark() ? SERIES_PALETTE_DARK : SERIES_PALETTE;
        return pal[index % pal.length];
    }

    function readTheme() {
        var style = getComputedStyle(document.documentElement);
        function color(name) { return style.getPropertyValue(name).trim(); }
        theme = {
            bg: color("--scd-canvas-bg"), lane: color("--scd-canvas-lane"),
            grid: color("--scd-grid-line"), axis: color("--scd-axis-text"),
            cross: color("--scd-crosshair"), blue: color("--hig-blue"),
            fg: color("--text-primary"),
            critical: isDark() ? "#ff7971" : "#b72e32", warning: isDark() ? "#ffbd58" : "#995500",
            info: isDark() ? "#64d2ff" : "#0871ac", bandAlpha: isDark() ? 0.095 : 0.067,
            lost: isDark() ? "#9db4ff" : "#415da1",
            slate: isDark() ? "#bbc6d4" : "#546479",
            cursorB: isDark() ? "#d2a3ff" : "#813ac4",
            selection: isDark() ? "rgba(10,132,255,.22)" : "rgba(0,122,255,.14)"
        };
        reducedMotion = motionQuery.matches;
        if (reducedMotion) resetMotion = null;
    }

    /* Channel metadata and unit scales */
    function discrete(ch) {
        return Boolean(ch.enumMap || ch.isBitmap || ch.isBool || ch.isDigital ||
            /^(enu|enum|bool|boolean|bit|bitmap|digital|0\/1)$/i.test(ch.unit) ||
            /^(bool|boolean|bit|bitmap|digital)$/i.test(ch.dataType) ||
            (ch.min === 0 && ch.max === 1 && ch.decimals === 0));
    }

    function rebuildChannelCatalog() {
        var i18n = global.ClivetScadaI18n, index = 0;
        channelCatalog = Object.create(null);
        function add(ch, txt, derived) {
            channelCatalog[ch.id] = {
                id: ch.id, label: txt.shortLabel || txt.label || ch.id,
                description: txt.desc || txt.label || ch.id,
                unit: i18n.displayUnit(ch.unit) || "num", derived: derived,
                decimals: Number.isInteger(ch.decimals) ? clamp(ch.decimals, 0, 10) : 1,
                step: discrete(ch), colorIndex: index++, alpha: 1
            };
        }
        (cfg && cfg.registers || []).forEach(function (r) { add(r, i18n.resolveRegisterText(r), false); });
        (cfg && cfg.derivedMetrics || []).forEach(function (d) { add(d, i18n.resolveDerivedText(d), true); });
        if (isReplay) {
            (replayDataset.channels || []).forEach(function (ch) {
                var known = channelCatalog[ch.id];
                if (!known) add(ch, ch, !!ch.isDerived);
                else if (discrete(ch)) known.step = true;
                // Untyped CSV inputs can carry raw digital values. Inspect the
                // full channel, never just the current zoom of an analog trace.
                var channel = channelCatalog[ch.id];
                if (!channel.step && channel.unit === "num" && !ch.decimals) {
                    var zero = false, one = false;
                    var binary = replayDataset.points.every(function (pt) {
                        var v = pt.values[ch.id];
                        if (v === 0) zero = true;
                        if (v === 1) one = true;
                        return !Number.isFinite(v) || v === 0 || v === 1;
                    });
                    channel.step = binary && zero && one;
                }
            });
        }
    }

    function initDefaultTrackedIds() {
        trackedIds = [];
        var defaults = ["REG_26", "REG_28", "REG_109", "REG_110", "DRV_C1_SH_SUCTION", "REG_32"];
        for (var i = 0; i < defaults.length; i++) {
            if (channelCatalog[defaults[i]]) trackedIds.push(defaults[i]);
        }
        if (trackedIds.length === 0) {
            var keys = Object.keys(channelCatalog);
            for (var k = 0; k < Math.min(6, keys.length); k++) trackedIds.push(keys[k]);
        }
    }

    function getUnitKey(ch) { return ch.step ? "STATE" : ch.unit; }

    function groupName(key, channels) {
        var names = {
            "°C": "Temp", bar: "Pressure", Pa: "Pressure", mbar: "Pressure",
            K: channels.every(function (ch) { return /^DRV_C[12]_SH_/.test(ch.id); }) ? "SH" : "DeltaT",
            "%": "Mod", "m³/h": "Flow", "% rH": "Humidity", A: "Current", V: "Voltage",
            Hz: "Freq", kW: "Power", kWh: "Energy", kVAR: "ReactivePower", kVARh: "ReactiveEnergy",
            "cosφ": "PF", ppm: "Concentration", ppb: "Concentration", dB: "Sound",
            h: "Duration", s: "Duration"
        };
        if (key === "STATE") return tr("trendStates");
        if (key === "num") return tr("trendValues");
        return Object.hasOwn(names, key) ? tr("trend" + names[key]) + " (" + key + ")" : key;
    }

    function unitState(key) {
        if (!unitStates[key]) unitStates[key] = { hidden: false, locked: false, min: 0, max: 1, ready: false };
        return unitStates[key];
    }

    function rebuildGroups() {
        var map = new Map(), colors = new Set();
        trackedIds.forEach(function (id) {
            var ch = channelCatalog[id];
            if (!ch) return;
            var key = getUnitKey(ch), index = ch.colorIndex;
            if (!map.has(key)) map.set(key, {
                key: key, state: unitState(key), color: getPaletteColor(map.size), channels: []
            });
            while (colors.size < SERIES_PALETTE.length && colors.has(getPaletteColor(index))) index++;
            ch.color = getPaletteColor(index);
            colors.add(ch.color);
            map.get(key).channels.push(ch);
        });
        groups = Array.from(map.values());
        visibleGroups = groups.filter(function (g) {
            g.shown = g.channels.filter(function (ch) { return !mutedIds[ch.id]; });
            return !g.state.hidden && g.shown.length;
        });
    }

    function getSourcePoints() {
        return isReplay ? replayDataset.points : frozenSlice || livePoints;
    }

    // Median cadence ignores occasional disconnects. Bound the work even on long CSV files.
    function cadence(pts, fallback) {
        var deltas = [], stride = Math.max(1, Math.floor(pts.length / 100));
        for (var i = pts.length - 1; i > 0 && deltas.length < 101; i -= stride) {
            var dt = pts[i].ts - pts[i - 1].ts;
            if (dt > 0 && !pts[i].breakBefore) deltas.push(dt);
        }
        if (deltas.length < 2) return fallback;
        deltas.sort(function (a, b) { return a - b; });
        return deltas[Math.floor((deltas.length - 1) / 2)];
    }

    function interval() { return isReplay ? replayCadence : isFrozen ? frozenCadence : liveCadence; }
    function gapLimit() { return interval() * 3; }
    function following() { return !view && !isReplay && !isFrozen; }
    // Each source owns its periods. A break flag belongs to the first real
    // sample after a gap, including stops shorter than the nominal cadence.
    var liveBands = [], frozenBands = [], replayBands = [];
    var busMode = "disconnected", lastPoll = 0, pollMs = 1000, watchdog = 0, clockTimer = 0;

    function periods() { return isReplay ? replayBands : isFrozen ? frozenBands : liveBands; }
    function ongoing(list) {
        var tail = list[list.length - 1];
        return tail && tail.end == null ? tail : null;
    }

    function forInterruptions(win, visit) {
        var list = periods(), lo = 0, hi = list.length;
        while (lo < hi) {
            var mid = (lo + hi) >>> 1;
            if (list[mid].start < win.start) lo = mid + 1;
            else hi = mid;
        }
        for (var i = Math.max(0, lo - 1); i < list.length && list[i].start < win.end; i++) {
            var band = list[i], end = band.end == null ? win.end : Math.min(win.end, band.end);
            if (end > win.start && visit(band, Math.max(win.start, band.start), end) === false) break;
        }
    }

    var journal = global.ClivetScadaJournal;
    var seq = 0, epoch = "", bandVersion = 0, savedLive, saveTimer, clearTimer, pageBusy;
    var shift = 0, lastMonotonic = 0;

    function nowLive() { return Date.now() + shift; }

    function head() {
        return ["settings", [cfg.systemId, "head"], { seq: seq, epoch: epoch, bands: bandVersion }];
    }

    function saveBand(band) {
        bandVersion++;
        return ["bands", [cfg.systemId, band.start], Object.assign({}, band)];
    }

    function analysisState() {
        return { trackedIds: trackedIds, mutedIds: mutedIds, unitStates: unitStates,
            layoutMode: layoutMode, rangeSec: rangeSec, mouseMode: mouseMode, view: view,
            cursors: cursors, frozenEnd: isFrozen ? frozenEnd : null };
    }

    function analysisOp() {
        return ["settings", [cfg.systemId, "trend"], structuredClone(analysisState())];
    }

    function persist() {
        clearTimeout(saveTimer);
        if (!isReplay && journal.state() === "writer") journal.write([analysisOp()]);
    }

    function scheduleSave() {
        if (isReplay || journal.state() !== "writer") return;
        clearTimeout(saveTimer);
        saveTimer = setTimeout(persist, 100);
    }

    function flushSource() {
        persist();
        global.ClivetScadaLogger.flushPending();
    }

    function timeOK(n) { return Number.isFinite(n) && n >= 0 && n < 8640000000000000; }

    function applyAnalysis(state) {
        if (!state || typeof state !== "object") return;
        if (Array.isArray(state.trackedIds)) trackedIds = Array.from(new Set(state.trackedIds.filter(function (id) {
            return typeof id === "string" && channelCatalog[id];
        })));
        mutedIds = Object.create(null);
        trackedIds.forEach(function (id) { if (state.mutedIds && state.mutedIds[id] === true) mutedIds[id] = true; });
        unitStates = Object.create(null);
        Object.keys(state.unitStates || {}).forEach(function (unit) {
            var st = state.unitStates[unit];
            if (st && Number.isFinite(st.min) && Number.isFinite(st.max) && st.max > st.min && Number.isFinite(st.max - st.min)) {
                unitStates[unit] = { min: st.min, max: st.max, hidden: !!st.hidden, locked: !!st.locked, ready: !!st.ready };
            }
        });
        if (ranges.includes(state.rangeSec)) rangeSec = state.rangeSec;
        layoutMode = state.layoutMode === "lanes" ? "lanes" : "multiaxis";
        mouseMode = state.mouseMode === "zoom" ? "zoom" : "pan";
        var c = state.cursors, w = state.view;
        cursors = c && timeOK(c.a) && timeOK(c.b) ? { a: c.a, b: c.b, linked: !!c.linked } : null;
        view = w && timeOK(w.start) && timeOK(w.end) && w.end > w.start ? { start: w.start, end: w.end } : null;
        isFrozen = !!(timeOK(state.frozenEnd) && livePoints.length && livePoints[0].ts <= state.frozenEnd);
        frozenSlice = null;
        frozenBands = [];
        if (isFrozen) {
            frozenEnd = state.frozenEnd;
            frozenCadence = liveCadence;
            frozenSlice = livePoints.filter(function (p) { return p.ts <= frozenEnd; });
            frozenBands = liveBands.filter(function (b) { return b.start < frozenEnd; }).map(function (b) {
                return Object.assign({}, b, { end: b.end > frozenEnd ? null : b.end });
            });
        }
        history = [];
        if (view) view = bounded(view.start, span(view), timeline());
    }

    async function hydrate(owner, initial) {
        var settings, points, bands, next, full, high = 0;
        var refresh = !owner && !initial;
        await journal.read(["points", "bands", "settings"], function (tx) {
            var prefs = tx.objectStore("settings");
            if (!refresh) prefs.get([cfg.systemId, "trend"]).onsuccess = function (e) { settings = e.target.result; };
            prefs.get([cfg.systemId, "head"]).onsuccess = function (e) {
                next = e.target.result;
                if (!next || typeof next.epoch !== "string" || !Number.isSafeInteger(next.seq) || next.seq < 0 || next.seq >= Number.MAX_SAFE_INTEGER ||
                    !Number.isSafeInteger(next.bands)) next = { seq: 0, bands: 0, epoch: refresh ? epoch : journal.id() };
                full = !refresh || next.epoch !== epoch || seq > next.seq || next.seq - seq > MAX_LIVE_POINTS;
                if (full || next.bands !== bandVersion) {
                    tx.objectStore("bands").getAll(journal.range([]), MAX_LIVE_POINTS * 2).onsuccess = function (ev) {
                        bands = ev.target.result;
                    };
                }
                if (!full && next.seq === seq) return;
                var store = tx.objectStore("points"), range = journal.range([], full ? 0 : seq + 1);
                store.openKeyCursor(range, "prev").onsuccess = function (ev) {
                    var c = ev.target.result;
                    high = c && Number.isSafeInteger(c.key[1]) ? c.key[1] : 0;
                    var first = Math.max(full ? 0 : seq + 1, high - MAX_LIVE_POINTS + 1);
                    store.getAll(journal.range([], first), MAX_LIVE_POINTS).onsuccess = function (r) { points = r.target.result; };
                };
            };
        });
        if (!points && !bands && refresh) return;
        seq = full ? high : Math.max(high, next.seq);
        epoch = next.epoch;
        bandVersion = next.bands;
        var corrupt = false;
        if (full) livePoints = [];
        (points || []).forEach(function (pt) {
            var prev = livePoints[livePoints.length - 1];
            if (!pt || !timeOK(pt.ts) || (prev && pt.ts <= prev.ts) || !pt.values || typeof pt.values !== "object" ||
                !Object.values(pt.values).every(function (v) { return v == null || Number.isFinite(v); })) {
                corrupt = true;
                journal.issue("storageCorrupt");
                return;
            }
            if (corrupt) pt.breakBefore = true;
            corrupt = false;
            livePoints.push(pt);
        });
        if (livePoints.length > MAX_LIVE_POINTS) livePoints = livePoints.slice(-MAX_LIVE_POINTS);
        if (bands) {
            liveBands = [];
            bands.forEach(function (b) {
                var prev = liveBands[liveBands.length - 1];
                if (!b || !timeOK(b.start) || (b.end !== null && (!timeOK(b.end) || b.end < b.start)) ||
                    (prev && (prev.end === null || prev.end > b.start)) || !timeOK(b.detected) ||
                    !["comm_lost", "comm_stopped", "comm_gap"].includes(b.kind) || typeof b.cause !== "string") {
                    journal.issue("storageCorrupt");
                    return;
                }
                liveBands.push(b);
            });
        }
        liveCadence = cadence(livePoints.slice(-21), pollMs);
        if (!refresh && !isReplay) applyAnalysis(settings);
        if (!isReplay && (!refresh || !isFrozen)) {
            sourceChanged();
            if (refresh) { syncControls(); invalidateData(); }
            else refreshTraces();
        }
    }

    function ready(owner) {
        if (owner) {
            var tail = livePoints[livePoints.length - 1];
            lastMonotonic = performance.now();
            shift = tail ? Math.max(0, tail.ts - Date.now()) : 0;
            if (tail && !ongoing(liveBands)) interrupt("comm_gap", shift ? "trendClock" : "trendReopened", nowLive());
            if (busMode === "live") armWatchdog();
        }
        syncControls();
    }

    function disarmClear() {
        clearTimeout(clearTimer);
        clearTimer = 0;
        dom.clear.classList.remove("is-armed");
        labelButton(dom.clear, "trendClear");
    }

    function clearHistory() {
        if (!journal.writable() || isReplay || dom.clear.disabled) return;
        if (!clearTimer) {
            labelButton(dom.clear, "trendConfirmClear");
            dom.clear.classList.add("is-armed");
            clearTimer = setTimeout(disarmClear, 5000);
            return;
        }
        disarmClear();
        livePoints = [];
        liveBands = [];
        cursors = null;
        lastPoll = Date.now();
        shift = seq = bandVersion = 0;
        epoch = journal.id();
        backLive();
        buildStats();
        armWatchdog();
        if (journal.state() === "writer") {
            journal.write([["points", journal.range([])], ["bands", journal.range([])], head(), analysisOp()]);
        }
    }

    async function changePage(action) {
        if (!isReplay || pageBusy || !replayDataset[action]) return;
        var source = pageBusy = replayDataset;
        try {
            var ds = await source[action]();
            if (source !== replayDataset) return;
            if (ds) loadReplayDataset(ds, true);
            else { source[action] = null; syncControls(); }
        } catch (_) { journal.issue("recEmptyToast"); }
        finally { pageBusy = null; }
    }

    function interrupt(kind, cause, detected) {
        if (!journal.writable()) return;
        var changes = [];
        var open = ongoing(liveBands), tail = livePoints[livePoints.length - 1];
        var start = tail ? tail.ts : (lastPoll || detected);
        detected = Math.max(start, detected);
        if (open) {
            // A failed reconnect must not turn a lost link into an operator stop.
            if (open.kind === kind) {
                if (cause === "trendSilence" || open.cause === cause || open.cause === "trendPortLost") return;
                open.cause = cause;
            } else {
                if (open.kind === "comm_stopped" && kind !== "comm_lost") return;
                start = open.end = Math.max(open.start, detected);
                changes.push(saveBand(open));
                open = null;
            }
        }
        if (!open) liveBands.push({ kind: kind, cause: cause, start: start, detected: detected, end: null });
        changes.push(saveBand(liveBands[liveBands.length - 1]), head());
        journal.write(changes);
        if (isReplay || isFrozen || !rootEl) return;
        if (alarmFeed && tail) closeAlarms(alarmFeed, tail.ts, true);
        syncMini();
        syncControls();
        if (alarmPanel) renderAlarmPanel();
        invalidateData();
    }

    function pollFailed(ts) {
        interrupt("comm_lost", "trendPollFailed", timeOK(ts) ? ts + shift : nowLive());
        flushSource();
    }

    function armWatchdog() {
        clearTimeout(watchdog);
        var open = ongoing(liveBands);
        if (busMode !== "live" || (open && open.kind === "comm_lost")) return;
        var due = lastPoll + 3 * Math.max(pollMs, liveCadence);
        watchdog = setTimeout(function () {
            if (busMode === "live" && ongoing(liveBands) === open) {
                interrupt("comm_lost", "trendSilence", due);
                flushSource();
            }
        }, Math.max(0, due - nowLive()));
    }

    function setPollSettings(settings) {
        if (!settings) return;
        var intervalMs = Number(settings.pollIntervalMs) || 1000;
        // A slow bus or individual register reads can take longer than the timer.
        var clusters = cfg.protocol.pollClusters || [];
        var bytes = settings.blockRead === false ? cfg.registers.length * 17 :
            clusters.reduce(function (sum, c) { return sum + 13 + c.count * 2; }, 0);
        var wireMs = Math.ceil(bytes * 11000 / (settings.baudRate || 9600));
        pollMs = busMode === "live" ? Math.max(intervalMs, wireMs) : intervalMs;
        liveCadence = pollMs;
        armWatchdog();
    }

    function setConnection(mode, settings) {
        var prev = busMode, now = nowLive();
        if (mode !== prev) flushSource();
        busMode = mode;
        clearTimeout(watchdog);
        if (mode === "error") interrupt("comm_lost", "trendPortLost", now);
        else if ((prev === "live" || prev === "demo") && (mode === "disconnected" || mode === "connecting")) {
            interrupt("comm_stopped", prev === "demo" ? "trendDemoStop" : "trendManualStop", now);
        }
        if (mode === "live" || mode === "demo") {
            lastPoll = now;
            setPollSettings(settings);
        }
    }

    function liveEnd(ts) {
        return ongoing(liveBands) ? Math.max(ts, nowLive()) : clamp(nowLive(), ts, ts + gapLimit());
    }

    function timeline() {
        var pts = getSourcePoints(), bands = periods();
        if (!pts.length && !bands.length) return { start: 0, end: 1 };
        var first = pts.length ? pts[0].ts : bands[0].start;
        if (bands.length) first = Math.min(first, bands[0].start);
        var last = pts.length ? pts[pts.length - 1].ts : first;
        var end = isReplay ? last : isFrozen ? frozenEnd : liveEnd(last);
        return { start: Math.min(first, end - interval()), end: end };
    }

    function nominal(domain) {
        return { start: rangeSec ? Math.max(domain.start, domain.end - rangeSec * 1000) : domain.start, end: domain.end };
    }

    function span(win) { return win.end - win.start; }
    function minSpan(domain) { return Math.min(span(domain), Math.max(1, interval())); }
    function bounded(start, duration, domain) {
        duration = clamp(duration, minSpan(domain), span(domain));
        start = clamp(start, domain.start, domain.end - duration);
        return { start: start, end: start + duration };
    }

    function lowerBound(pts, ts) {
        var lo = 0, hi = pts.length;
        while (lo < hi) {
            var mid = (lo + hi) >>> 1;
            if (pts[mid].ts < ts) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    function valueText(ch, value) {
        if (!Number.isFinite(value)) return "—";
        return localizedNumber(value, ch.step ? 0 : ch.decimals) + (ch.step || ch.unit === "num" ? "" : " " + ch.unit);
    }

    /* Reduce each continuous run separately. Retain first, extrema in time order
       and last per pixel, so a short pulse cannot disappear behind a mean. */
    function reduceSeries(pts, first, last, ch, pixelsPerMs) {
        var runs = [], run = [], bucket = -1, start, low, high, end;
        var min = Infinity, max = -Infinity, origin = pts[first].ts;
        var dense = last - first > 2 * pixelsPerMs * (pts[last].ts - origin);
        function flush() {
            if (bucket < 0) return;
            run.push(start);
            var a = low.ts < high.ts ? low : high, b = a === low ? high : low;
            if (a !== start && a !== end) run.push(a);
            if (b !== a && b !== start && b !== end) run.push(b);
            if (end !== start) run.push(end);
            bucket = -1;
        }
        function split() {
            flush();
            if (run.length) runs.push(run);
            run = [];
        }
        for (var i = first; i <= last; i++) {
            var pt = pts[i], v = pt.values[ch.id];
            if (i > first && (pt.breakBefore || pt.ts <= pts[i - 1].ts)) split();
            if (!Number.isFinite(v)) {
                if (run.length || bucket >= 0) split();
                continue;
            }
            min = Math.min(min, v);
            max = Math.max(max, v);
            if (!dense) { run.push(pt); continue; }
            var bin = Math.floor((pt.ts - origin) * pixelsPerMs);
            if (bin !== bucket) {
                flush();
                bucket = bin;
                start = low = high = pt;
            }
            if (v < low.values[ch.id]) low = pt;
            if (v > high.values[ch.id]) high = pt;
            end = pt;
        }
        split();
        return { ch: ch, runs: runs, min: min, max: max };
    }

    // Steffen's monotone Hermite derivative on a non-uniform time grid.
    function tangent(left, right, dx0, dx1) {
        if (left * right <= 0) return 0;
        var mean = (left * dx1 + right * dx0) / (dx0 + dx1);
        return Math.sign(left) * Math.min(2 * Math.abs(left), 2 * Math.abs(right), Math.abs(mean));
    }

    function seriesPath(series, origin, scale, yFor) {
        var path = new Path2D(), id = series.ch.id;
        series.runs.forEach(function (run) {
            var x = (run[0].ts - origin) * scale, y = yFor(run[0].values[id]), slope;
            if (run.length === 1) {
                if (!periods().length) {
                    path.moveTo(x - .6, y);
                    path.lineTo(x + .6, y);
                }
                return;
            }
            path.moveTo(x, y);
            for (var j = 1; j < run.length; j++) {
                var nx = (run[j].ts - origin) * scale, ny = yFor(run[j].values[id]);
                if (series.ch.step) {
                    // Hold the preceding sample until the actual transition time.
                    path.lineTo(nx, y);
                    path.lineTo(nx, ny);
                } else {
                    var dx = nx - x, secant = (ny - y) / dx, next = secant;
                    if (j === 1) slope = secant;
                    if (j + 1 < run.length) {
                        var ahead = run[j + 1], step = (ahead.ts - run[j].ts) * scale;
                        next = tangent(secant, (yFor(ahead.values[id]) - ny) / step, dx, step);
                    }
                    path.bezierCurveTo(x + dx / 3, y + slope * dx / 3, nx - dx / 3, ny - next * dx / 3, nx, ny);
                    slope = next;
                }
                x = nx; y = ny;
            }
        });
        return path;
    }

    function autoLimits(lines, state) {
        var min = Infinity, max = -Infinity;
        lines.forEach(function (s) { min = Math.min(min, s.min); max = Math.max(max, s.max); });
        if (!Number.isFinite(min)) return { min: 0, max: 1 };
        if (state) { min = Math.min(0, min); max = Math.max(1, max); }
        var pad = max === min ? Math.max(1, Math.abs(min) * 0.12) : (max - min) * 0.12;
        return { min: min - pad, max: max + pad };
    }

    /* Measurements always use the source timeline, independently of plot resolution.
       Integrate the Steffen cubic in local coordinates u=(t-t0)/(t1-t0).
       A missing endpoint or a disconnect contributes neither area nor duration. */
    function connected(a, b, id) {
        return a && b && b.ts > a.ts && !b.breakBefore &&
            Number.isFinite(a.values[id]) && Number.isFinite(b.values[id]);
    }

    function piece(pts, i, ch) {
        var p = pts[i], q = pts[i + 1], id = ch.id;
        if (!connected(p, q, id)) return null;
        var dt = q.ts - p.ts, y = p.values[id], dy = q.values[id] - y;
        var b = 0, c = 0, d = 0;
        if (!ch.step && dy) {
            var left = pts[i - 1], right = pts[i + 2], m = dy / dt;
            b = dy;
            var end = dy;
            if (connected(left, p, id)) {
                var h0 = p.ts - left.ts;
                b = dt * tangent((y - left.values[id]) / h0, m, h0, dt);
            }
            if (connected(q, right, id)) {
                var h1 = right.ts - q.ts;
                end = dt * tangent(m, (right.values[id] - q.values[id]) / h1, dt, h1);
            }
            c = 3 * dy - 2 * b - end;
            d = b + end - 2 * dy;
        }
        return { y: y, b: b, c: c, d: d, dt: dt, ts: p.ts };
    }

    function at(s, u) { return s.y + u * (s.b + u * (s.c + u * s.d)); }
    function integral(s, u) { return u * (s.y + u * (s.b / 2 + u * (s.c / 3 + u * s.d / 4))); }

    function sampleAt(pts, ch, t) {
        var i = lowerBound(pts, t);
        if (pts[i] && pts[i].ts === t) return pts[i].values[ch.id];
        var s = piece(pts, i - 1, ch);
        return s ? at(s, (t - s.ts) / s.dt) : null;
    }

    function accumulator() { return { min: Infinity, max: -Infinity, area: 0, duration: 0 }; }
    function includeValue(result, v) {
        if (!Number.isFinite(v)) return;
        result.min = Math.min(result.min, v);
        result.max = Math.max(result.max, v);
    }

    function accumulate(result, pts, i, ch, lo, hi) {
        var pt = pts[i];
        if (pt.ts >= lo && pt.ts <= hi) includeValue(result, pt.values[ch.id]);
        var s = piece(pts, i, ch);
        if (!s) return;
        var u = Math.max(0, (lo - s.ts) / s.dt), v = Math.min(1, (hi - s.ts) / s.dt);
        if (v <= u) return;
        result.area += s.dt * (integral(s, v) - integral(s, u));
        result.duration += s.dt * (v - u);
    }

    function measureTrace(pts, ch, a, b) {
        var lo = Math.min(a, b), hi = Math.max(a, b), r = accumulator();
        var va = sampleAt(pts, ch, a), vb = sampleAt(pts, ch, b);
        includeValue(r, va);
        includeValue(r, vb);
        // Monotonicity puts extrema at real samples or clipped endpoints.
        // Reuse summaries of complete interior blocks while either handle moves.
        var blockSize = 128, end = lowerBound(pts, hi);
        if (!statsBlocks.has(ch.id)) statsBlocks.set(ch.id, []);
        var blocks = statsBlocks.get(ch.id);
        for (var i = Math.max(0, lowerBound(pts, lo) - 1); i < end;) {
            if (i % blockSize === 0 && i + blockSize < pts.length &&
                pts[i].ts >= lo && pts[i + blockSize].ts <= hi) {
                var slot = i / blockSize, block = blocks[slot];
                if (!block) {
                    block = blocks[slot] = accumulator();
                    for (var j = i; j < i + blockSize; j++) accumulate(block, pts, j, ch, lo, hi);
                }
                r.area += block.area;
                r.duration += block.duration;
                r.min = Math.min(r.min, block.min);
                r.max = Math.max(r.max, block.max);
                i += blockSize;
            } else accumulate(r, pts, i++, ch, lo, hi);
        }
        var delta = Number.isFinite(va) && Number.isFinite(vb) ? vb - va : null;
        return { ch: ch, values: [va, vb, delta, r.min, r.max, r.duration ? r.area / r.duration : null] };
    }

    function durationText(ms) {
        var n = Math.round(Math.abs(ms));
        function pad(v) { return String(v).padStart(2, "0"); }
        return pad(Math.floor(n / 3600000)) + ":" + pad(Math.floor(n / 60000) % 60) + ":" +
            pad(Math.floor(n / 1000) % 60) + (n % 1000 ? "." + String(n % 1000).padStart(3, "0") : "");
    }

    function statisticText(row, i) {
        var v = row.values[i];
        if (!Number.isFinite(v)) return "—";
        var places = row.ch.step ? 0 : row.ch.decimals;
        if (i === 5) places = Math.max(places, 2);
        return (i === 2 && v > 0 ? "+" : "") + localizedNumber(v, places);
    }

    function analysis() {
        if (!cursors) return null;
        if (measurements && measurements.a === cursors.a && measurements.b === cursors.b) return measurements;
        var pts = getSourcePoints(), a = cursors.a, b = cursors.b, rows = [];
        var multiDay = new Date(a).toDateString() !== new Date(b).toDateString();
        function stamp(t) { return (multiDay ? dates.format(t) + " " : "") + timeText(t, true); }
        visibleGroups.forEach(function (g) {
            g.shown.forEach(function (ch) { rows.push(measureTrace(pts, ch, a, b)); });
        });
        measurements = { a: a, b: b, rows: rows,
            times: ["A  " + stamp(a), "B  " + stamp(b), tr("trendTimeDelta") + "  " + durationText(b - a)] };
        return measurements;
    }

    function statLabels() {
        return ["trendTraces", "trendAtA", "trendAtB", "trendDiff", "trendMin", "trendMax", "trendMean"].map(function (k) { return tr(k); });
    }

    function statName(ch) {
        return ch.label + (ch.step || ch.unit === "num" ? "" : " [" + ch.unit + "]");
    }

    function syncCursorLink() {
        var linked = !!(cursors && cursors.linked);
        labelButton(dom.link, linked ? "trendUnlink" : "trendLink", linked ? "linked" : "link");
        dom.link.setAttribute("aria-pressed", linked);
        dom.link.setAttribute("aria-label", tr("trendLink"));
        dom.link.title += " · " + tr("trendLinkTip");
    }

    function buildStats() {
        measurements = null;
        statsCells = [];
        dom.stats.hidden = !cursors;
        syncCursorLink();
        dom.cursors.setAttribute("aria-pressed", !!cursors);
        rootEl.classList.toggle("has-cursors", !!cursors);
        if (!cursors) return;
        var cells = statLabels().map(function (label, i) {
            return '<th scope="col" title="' + esc(i === 6 ? tr("trendMeanTip") : label) + '">' + esc(label) + '</th>';
        });
        var rows = "";
        visibleGroups.forEach(function (g) {
            g.shown.forEach(function (ch) {
                rows += '<tr><th scope="row" title="' + esc(statName(ch)) + '">' + dot(ch.color) + esc(statName(ch)) +
                    '</th>' + '<td></td>'.repeat(6) + '</tr>';
            });
        });
        dom.table.innerHTML = "<thead><tr>" + cells.join("") + "</tr></thead><tbody>" + rows + "</tbody>";
        statsCells = Array.from(dom.table.querySelectorAll("td"));
        updateStats();
    }

    function updateStats() {
        if (!cursors) return;
        var prev = measurements, data = analysis();
        if (prev === data) return;
        data.times.forEach(function (label, i) { dom.times[i].textContent = label; });
        data.rows.forEach(function (row, r) {
            row.values.forEach(function (_, i) {
                var el = statsCells[r * 6 + i], text = statisticText(row, i);
                if (el.textContent !== text) el.textContent = text;
            });
        });
    }

    function toggleCursors() {
        if ((!scene || !getSourcePoints().length) && !cursors) return;
        if (gesture) cancelGesture();
        if (cursors) cursors = null;
        else {
            var win = scene.win, pts = getSourcePoints();
            var first = win.start, last = win.end;
            if (pts.length && pts[pts.length - 1].ts > first && !ongoing(periods())) {
                first = Math.max(first, pts[0].ts);
                last = Math.min(last, pts[pts.length - 1].ts);
            }
            cursors = { a: Math.round(first + (last - first) * 0.25), b: Math.round(first + (last - first) * 0.75), linked: false };
        }
        buildStats();
        scheduleSave();
        resizeCanvases();
    }

    var AXIS_FONT = "600 10.5px ui-monospace, monospace";
    var INSET = 9, CHIP_H = 18, textWidths = new Map();

    function textWidth(ctx, text) {
        var key = ctx.font + "|" + text;
        if (!textWidths.has(key)) {
            if (textWidths.size > 1024) textWidths.clear();
            textWidths.set(key, Math.ceil(ctx.measureText(text).width));
        }
        return textWidths.get(key);
    }

    // Lay out scales after their real ranges are known. Axis columns, paths,
    // handles, hit regions and PNG all use the same CSS-pixel coordinates.
    function geometry(ctx, w, h, rows, win, exporting) {
        var gap = w < 520 ? 4 : 6, pad = w < 520 ? 10 : 13;
        var alarm = false, comm = false;
        forBands(win, function () { alarm = true; return false; });
        forInterruptions(win, function () { comm = true; return false; });
        var top = INSET + (cursors ? 26 : 23);
        var commY = top;
        if (comm) top += 23;
        if (alarm) top += 19;
        var bottom = INSET + CHIP_H + 8;
        var total = 0, widest = 0;
        ctx.font = AXIS_FONT;
        rows.forEach(function (row) {
            var extra = row.group.state.locked ? 6 : 0;
            var step = (row.max - row.min) / 6;
            row.precision = clamp(Math.ceil(-Math.log10(step)), 0, 10);
            row.labels = { min: formatNum(row.min, row.precision), max: formatNum(row.max, row.precision) };
            row.pad = pad + extra;
            var measured = Math.max(textWidth(ctx, row.labels.min), textWidth(ctx, row.labels.max));
            // Include the longest interior label when a scale crosses a precision threshold.
            if (row.max >= -10 && row.min < -1 && row.max - row.min > 1) measured = Math.max(measured, textWidth(ctx, "-9.99"));
            row.col = Math.min(Math.floor(w * .36), Math.max(measured + row.pad, textWidth(ctx, axisUnit(row.group.key)) + 6, 28));
            total += row.col + gap;
            widest = Math.max(widest, row.col);
        });
        var forced = rows.length > 1 && w - INSET * 2 - total < Math.min(148, w * .46);
        var lanes = layoutMode === "lanes" || forced;
        var x = INSET + (rows.length ? (lanes ? widest : rows[0].col) + gap : 0);
        var right = INSET + (lanes || !rows.length ? 0 : total - rows[0].col - gap);
        var plotW = Math.max(1, w - x - right), colX = x + plotW + gap;
        var laneGap = lanes && rows.length > 1 ? 7 : 0;
        var minH = top + bottom + (lanes ? (58 + laneGap) * rows.length - laneGap : 94);
        if (!exporting) {
            var cssH = Math.max(164, minH) + "px";
            if (dom.wrap.style.minHeight !== cssH) dom.wrap.style.minHeight = cssH;
            if (rootEl.classList.contains("fit-lanes") !== forced) {
                rootEl.classList.toggle("fit-lanes", forced);
                syncMode();
            }
        }
        var plotH = Math.max(1, h - top - bottom);
        var laneH = lanes ? (plotH + laneGap) / Math.max(1, rows.length) - laneGap : plotH;
        rows.forEach(function (row, i) {
            row.top = top + (lanes ? i * (laneH + laneGap) : 0);
            row.height = laneH;
            row.center = !i || lanes ? x - gap - row.col / 2 : colX + row.col / 2;
            if (i && !lanes) colX += row.col + gap;
        });
        var precise = span(win) < 7000;
        var tw = Math.min((w - INSET * 2 - 6) / 2, textWidth(ctx, precise ? "00:00:00.000" : "00:00:00") + 14);
        var timeLeft = clamp(x, INSET, w - INSET - 2 * tw - 6);
        return { x: x, y: top, w: plotW, h: plotH, width: w, height: h, lanes: lanes, commY: commY,
            timeY: h - INSET - CHIP_H, timeWidth: tw, timeLeft: timeLeft,
            timeRight: Math.max(timeLeft + tw + 6, x + plotW - tw), precise: precise };
    }

    function buildPlot(pts, win, width, exporting) {
        var first = lowerBound(pts, win.start), last = Math.min(pts.length - 1, lowerBound(pts, win.end));
        if (first && (first === pts.length || pts[first].ts > win.start)) first--;
        var scale = width / span(win);
        // Keep paths in local pixel coordinates. LIVE only moves the origin between packets.
        if (!exporting && plotCache && plotCache.first === first && plotCache.last === last &&
            Math.abs(scale / plotCache.scale - 1) < 0.05) return plotCache;
        var rows = visibleGroups.map(function (g) {
            var lines = pts.length ? g.shown.map(function (ch) { return reduceSeries(pts, first, last, ch, scale); }) : [];
            return { group: g, lines: lines, auto: autoLimits(lines, g.key === "STATE") };
        });
        var result = { first: first, last: last, origin: pts.length ? pts[first].ts : win.start, scale: scale, rows: rows };
        if (!exporting) plotCache = result;
        return result;
    }

    function timeText(ms, precise) {
        var d = new Date(ms);
        function two(n) { return String(n).padStart(2, "0"); }
        return two(d.getHours()) + ":" + two(d.getMinutes()) + ":" + two(d.getSeconds()) +
            (precise ? "." + String(d.getMilliseconds()).padStart(3, "0") : "");
    }

    function formatNum(v, precision) {
        if (Math.abs(v) >= 1e7) return v.toExponential(3);
        var places = Math.abs(v) >= 10000 ? 0 : Math.abs(v) >= 10 ? 1 : 2;
        return localizedNumber(v, Math.max(places, precision));
    }

    function valueY(row, v) {
        return row.top + row.height * (1 - (v - row.min) / (row.max - row.min));
    }

    function axisUnit(key) {
        return key === "STATE" ? tr("trendStates") : key === "num" ? tr("trendValues") : key;
    }

    function drawGrid(ctx, geo, row, index) {
        var count = geo.lanes ? 1 : clamp(Math.floor(row.height / 55), 1, 6);
        if (!index || geo.lanes) {
            ctx.lineWidth = 1;
            ctx.strokeStyle = theme.grid;
            ctx.beginPath();
            for (var i = 0; i <= count; i++) {
                var y = row.top + row.height * i / count;
                ctx.moveTo(geo.x, y); ctx.lineTo(geo.x + geo.w, y);
            }
            ctx.stroke();
        }
        ctx.fillStyle = row.group.color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = AXIS_FONT;
        ctx.fillText(axisUnit(row.group.key), row.center,
            geo.lanes ? row.top + row.height / 2 : INSET + 9, row.col - 2);
        if (geo.lanes) return;
        ctx.font = "10px ui-monospace, monospace";
        for (var n = 1; n < count; n++) {
            var ratio = n / count;
            ctx.fillText(formatNum(row.max - (row.max - row.min) * ratio, row.precision), row.center,
                row.top + row.height * ratio, row.col - 2);
        }
    }

    function drawTime(ctx, geo, win) {
        ctx.fillStyle = theme.axis;
        ctx.font = "10px ui-monospace, monospace";
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";
        var size = textWidth(ctx, geo.precise ? "00:00:00.000" : "00:00:00") + 16;
        var steps = clamp(Math.floor(geo.w / (size * 1.4)), 1, 10);
        for (var i = 1; i < steps; i++) {
            var x = geo.x + geo.w * i / steps;
            if (x - size / 2 < geo.timeLeft + geo.timeWidth || x + size / 2 > geo.timeRight) continue;
            ctx.fillText(timeText(win.start + span(win) * i / steps, geo.precise), x, geo.timeY + CHIP_H / 2);
        }
    }

    /* Alarm incidents retain their own lifetime when the combination of active
       bits changes. Segments are the intervals of constant membership. */
    var severityRank = { critical: 0, probe: 1, warning: 2, info: 3 };
    function alarmColor(level) {
        if (level === "critical") return theme.critical;
        return level === "info" ? theme.info : theme.warning;
    }

    function closeAlarms(feed, t, missing) {
        feed.active.forEach(function (item) { item.end = t; item.missing = missing; });
        if (feed.current) feed.current.end = t;
        feed.current = null;
        feed.active.clear();
    }

    function addAlarmSample(feed, pt) {
        var prev = feed.tail, changed = false, missing = false;
        if (prev && pt.breakBefore) {
            closeAlarms(feed, prev.ts, true);
            feed.words.fill(0);
        }
        feed.maps.forEach(function (map, i) {
            var raw = pt.values[map.id], valid = Number.isFinite(raw);
            var word = valid ? raw & 0xffff : 0, diff = word ^ feed.words[i];
            if (!diff) return;
            changed = true;
            if (!valid) missing = true;
            feed.words[i] = word;
            for (var b = 0; b < 16; b++) {
                if (!(diff & (1 << b))) continue;
                var key = map.addr + "." + b;
                if (word & (1 << b)) {
                    var meta = map.bits[b];
                    feed.active.set(key, { key: key, addr: map.addr, bit: b, meta: meta,
                        code: meta && meta.code || "R" + map.addr + ".B" + b,
                        severity: meta && meta.severity || "warning", relatedRegId: meta && meta.relatedRegId,
                        start: pt.ts, end: null });
                } else {
                    var item = feed.active.get(key);
                    item.end = valid ? pt.ts : prev.ts;
                    item.missing = !valid;
                    feed.active.delete(key);
                }
            }
        });
        if (changed) {
            if (feed.current) feed.current.end = missing && prev ? prev.ts : pt.ts;
            feed.current = null;
            if (feed.active.size) {
                var items = Array.from(feed.active.values()).sort(function (a, b) {
                    return severityRank[a.severity] - severityRank[b.severity] || a.addr - b.addr || a.bit - b.bit;
                });
                feed.current = { start: pt.ts, end: null, items: items, colorKey: items[0].severity };
                feed.segments.push(feed.current);
            }
        }
        feed.tail = pt;
    }

    function syncAlarms(append) {
        var pts = getSourcePoints(), feed = alarmFeed;
        if (append && feed && feed.source === pts && pts.length > 1 && feed.tail === pts[pts.length - 2] &&
            Math.abs(feed.gap - gapLimit()) < interval() * 0.1) {
            addAlarmSample(feed, pts[pts.length - 1]);
            while (feed.segments.length && feed.segments[0].end !== null && feed.segments[0].end < pts[0].ts) {
                if (alarmPanel && alarmPanel.band === feed.segments[0]) closeAlarmPanel();
                feed.segments.shift();
            }
        } else {
            var defs = cfg && cfg.alarmBitmaps || {};
            var maps = Object.keys(defs).map(function (addr) {
                return { addr: addr, id: "REG_" + addr, bits: defs[addr].bits || {} };
            });
            alarmFeed = { source: pts, gap: gapLimit(), maps: maps, words: new Uint16Array(maps.length),
                tail: null, segments: [], active: new Map(), current: null };
            pts.forEach(function (pt) { addAlarmSample(alarmFeed, pt); });
            if (alarmPanel && !alarmPanel.band.kind) {
                var old = alarmPanel.band;
                var match = alarmFeed.segments.find(function (band) {
                    return band.start === old.start && band.items[0].key === old.items[0].key;
                });
                if (match) alarmPanel.band = match;
                else closeAlarmPanel();
            }
        }
        if (ongoing(periods()) && pts.length) closeAlarms(alarmFeed, pts[pts.length - 1].ts, true);
        if (alarmPanel) renderAlarmPanel();
    }

    function alarmEnd() {
        var pts = getSourcePoints();
        if (!pts.length) return 0;
        var last = pts[pts.length - 1].ts;
        return isReplay || ongoing(periods()) ? last : isFrozen ? frozenEnd : liveEnd(last);
    }

    function forBands(win, visit) {
        if (!alarmFeed || !alarmFeed.segments.length) return;
        var list = alarmFeed.segments, lo = 0, hi = list.length, last = alarmEnd();
        while (lo < hi) {
            var mid = (lo + hi) >>> 1;
            if (list[mid].start < win.start) lo = mid + 1;
            else hi = mid;
        }
        for (var i = Math.max(0, lo - 1); i < list.length && list[i].start <= win.end; i++) {
            var band = list[i], end = band.end === null ? last : band.end;
            if (end >= win.start && visit(band, Math.max(win.start, band.start), Math.min(win.end, end)) === false) break;
        }
    }

    function rounded(ctx, x, y, w, h, radius) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, radius);
    }

    function drawAlarmBands(ctx, plot) {
        var g = plot.geo, previous = g.x - 4;
        plot.alarms = [];
        ctx.font = "600 10px ui-monospace, monospace";
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";
        forBands(plot.win, function (band, start, end) {
            var color = alarmColor(band.colorKey), left = Math.min(plot.x(start), g.x + g.w - 2);
            var right = Math.max(left + 2, plot.x(end));
            ctx.fillStyle = color;
            ctx.globalAlpha = theme.bandAlpha;
            ctx.fillRect(left, g.y, right - left, g.h);
            ctx.globalAlpha = 0.86;
            ctx.fillRect(left, g.y, right - left, 2.5);
            ctx.globalAlpha = 1;
            var hit = { band: band, left: left, right: right };
            plot.alarms.push(hit);
            var text = band.items[0].code + (band.items.length > 1 ? " +" + (band.items.length - 1) : "");
            var w = Math.min(g.w, Math.ceil(ctx.measureText(text).width) + 12);
            var x = clamp(left, g.x, g.x + g.w - w);
            // Nearby badges share a narrow rail. The exact stripe remains interactive.
            if (x < previous + 3) return;
            previous = x + w;
            hit.badge = { x: x, y: g.y - 17, w: w, h: 15 };
            rounded(ctx, x, g.y - 17, w, 15, 6);
            ctx.globalAlpha = 0.14;
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.fillText(text, x + w / 2, g.y - 9, Math.max(1, w - 4));
        });
    }

    var hatchCache = new WeakMap();
    var brokenLink = new Path2D("M10 6l1-1a4 4 0 0 1 6 6l-2 2M10 16l-1 1a4 4 0 0 1-6-6l2-2M3 3l14 14");

    function commColor(band) { return band.kind === "comm_lost" ? theme.lost : theme.slate; }

    function hatch(ctx) {
        var dpr = ctx.getTransform().a, cached = hatchCache.get(ctx);
        if (cached && cached.dpr === dpr && cached.color === theme.lost) return cached.pattern;
        var tile = document.createElement("canvas"), n = Math.round(9 * dpr);
        tile.width = tile.height = n;
        var pen = tile.getContext("2d");
        pen.strokeStyle = theme.lost;
        pen.lineWidth = Math.max(1, .6 * dpr);
        pen.beginPath();
        for (var i = 0; i <= 2; i++) {
            pen.moveTo(i * n, 0);
            pen.lineTo((i - 1) * n, n);
        }
        pen.stroke();
        var pattern = ctx.createPattern(tile, "repeat");
        pattern.setTransform(new DOMMatrix().scale(1 / dpr));
        hatchCache.set(ctx, { dpr: dpr, color: theme.lost, pattern: pattern });
        return pattern;
    }

    function drawInterruptions(ctx, plot) {
        var g = plot.geo;
        plot.interruptions = [];
        ctx.save();
        ctx.font = "600 11px system-ui, sans-serif";
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        forInterruptions(plot.win, function (band, start, end) {
            var left = Math.min(plot.x(start), g.x + g.w - 2), right = Math.max(plot.x(end), left + 2);
            var lost = band.kind === "comm_lost", color = commColor(band);
            var hit = { band: band, left: left, right: right };
            plot.interruptions.push(hit);
            if (band.end != null) {
                var pts = getSourcePoints(), i = lowerBound(pts, band.end);
                if (pts[i] && pts[i].breakBefore && i) {
                    hit.before = pts[i - 1];
                    hit.after = pts[i];
                }
            }
            ctx.globalAlpha = lost ? .085 : .075;
            ctx.fillStyle = color;
            ctx.fillRect(left, g.y, right - left, g.h);
            if (lost) {
                ctx.fillStyle = hatch(ctx);
                ctx.globalAlpha = .2;
                ctx.fillRect(left, g.y, right - left, g.h);
            }
            ctx.fillStyle = color;
            ctx.globalAlpha = .4;
            ctx.fillRect(left, g.y, .8, g.h);
            ctx.fillRect(right - .8, g.y, .8, g.h);
            ctx.globalAlpha = .8;
            ctx.fillRect(left, g.y, right - left, 3);

            // Give the current outage priority when multiple short stops share a pixel.
            var label = tr(band.kind);
            var w = Math.min(g.width - 2 * INSET, textWidth(ctx, label) + (lost ? 34 : 18));
            var x = clamp((left + right - w) / 2, INSET, g.width - INSET - w);
            hit.badge = { x: x, y: g.commY, w: w, h: 19, text: label };
        });
        var next = g.width - INSET + 4;
        for (var j = plot.interruptions.length - 1; j >= 0; j--) {
            var item = plot.interruptions[j], b = item.badge;
            if (b.x + b.w > next - 4) {
                if (next - 4 - b.w < INSET || next < item.left) { item.badge = null; continue; }
                b.x = next - 4 - b.w;
            }
            next = b.x;
            var ink = commColor(item.band), icon = item.band.kind === "comm_lost";
            rounded(ctx, b.x, b.y, b.w, b.h, 7);
            ctx.fillStyle = ink;
            ctx.globalAlpha = .13;
            ctx.fill();
            ctx.globalAlpha = 1;
            if (icon) {
                ctx.save();
                ctx.translate(b.x + 7, b.y + 2);
                ctx.scale(.75, .75);
                ctx.strokeStyle = ink;
                ctx.lineCap = "round";
                ctx.lineWidth = 2;
                ctx.stroke(brokenLink);
                ctx.restore();
            }
            ctx.fillText(b.text, b.x + (icon ? 25 : 9), b.y + 10, b.w - (icon ? 32 : 16));
        }
        ctx.restore();
    }

    function drawGuides(ctx, plot, row) {
        if (!plot.interruptions.length) return;
        ctx.save();
        ctx.setLineDash([1, 4]);
        ctx.lineWidth = .85;
        ctx.lineCap = "round";
        ctx.globalAlpha = .28;
        plot.interruptions.forEach(function (hit) {
            if (!hit.before) return;
            row.lines.forEach(function (line) {
                var id = line.ch.id, a = hit.before.values[id], b = hit.after.values[id];
                if (!Number.isFinite(a) || !Number.isFinite(b)) return;
                ctx.strokeStyle = line.ch.color;
                ctx.beginPath();
                ctx.moveTo(plot.x(hit.before.ts), valueY(row, a));
                ctx.lineTo(plot.x(hit.after.ts), valueY(row, b));
                ctx.stroke();
            });
        });
        ctx.restore();
    }

    function alarmAt(p) {
        if (!scene || !p || p.y < scene.geo.commY || p.y > scene.geo.y + scene.geo.h) return null;
        var hits = scene.interruptions;
        for (var n = hits.length - 1; n >= 0; n--) {
            var comm = hits[n];
            if (comm.badge && inside(p, comm.badge)) return comm.band;
            if (p.y >= scene.geo.y && p.x >= comm.left && p.x <= comm.right) return comm.band;
        }
        if (p.y < scene.geo.y - 18 || p.y > scene.geo.y + 8) return null;
        hits = scene.alarms;
        for (var i = hits.length - 1; i >= 0; i--) {
            var hit = hits[i];
            if (hit.badge && inside(p, hit.badge)) return hit.band;
            if (p.y >= scene.geo.y - 1 && p.x >= hit.left && p.x <= hit.right) return hit.band;
        }
        return null;
    }

    function closeAlarmPanel() {
        alarmPanel = null;
        dom.hud.hidden = true;
    }

    function openAlarm(band, x, y) {
        alarmPanel = { band: band, x: x, y: y };
        renderAlarmPanel();
    }

    function updateElapsed() {
        var band = alarmPanel.band;
        var end = band.end == null ? (isFrozen ? frozenEnd : nowLive()) : band.end;
        var seconds = Math.floor((end - band.start) / 1000);
        if (alarmPanel.seconds === seconds && band.end == null) return;
        alarmPanel.seconds = seconds;
        var duration = Math.max(0, end - band.start);
        dom.alarmList.querySelector("small").textContent = tr("trendElapsed") + "  " +
            durationText(band.end == null ? Math.floor(duration / 1000) * 1000 : duration);
    }

    function positionPanel() {
        dom.hud.hidden = false;
        var w = dom.hud.offsetWidth, h = dom.hud.offsetHeight;
        var x = alarmPanel.x, g = scene && scene.geo;
        var fit = g && g.w >= w + 12;
        var min = fit ? g.x + 6 : INSET, max = fit ? g.x + g.w - w - 6 : width - w - INSET;
        var left = clamp(x + 12 <= max ? x + 12 : x - w - 12, min, max);
        var top = clamp(scene ? scene.geo.y + 8 : 46, INSET, height - h - INSET);
        dom.hud.style.left = left + "px";
        dom.hud.style.top = top + "px";
        dom.hud.style.transformOrigin = clamp(x - left, 0, w) + "px " + clamp(alarmPanel.y - top, 0, h) + "px";
    }

    function renderAlarmPanel() {
        var band = alarmPanel.band;
        dom.hud.querySelector("header b").textContent = tr(band.kind || "navAlarms");
        if (band.kind) {
            function stamp(t) { return dates.format(t) + " · " + timeText(t, true); }
            var until = band.end == null ? tr(isFrozen ? "trendAlarmLast" : "trendOngoing") : stamp(band.end);
            var info = [[tr("trendStart"), stamp(band.start)]];
            if (band.detected > band.start) info.push([tr("trendDetected"), stamp(band.detected)]);
            info.push([tr("trendEnd"), until]);
            dom.alarmList.innerHTML = '<section><strong style="color:' + commColor(band) + '">' +
                esc(tr(band.cause)) + '</strong><dl>' + info.map(function (pair) {
                    return "<dt>" + esc(pair[0]) + "</dt><dd>" + esc(pair[1]) + "</dd>";
                }).join("") + '</dl><small></small></section>';
            dom.alarmLink.hidden = true;
            alarmPanel.seconds = null;
            updateElapsed();
            positionPanel();
            return;
        }
        var i18n = global.ClivetScadaI18n, last = alarmEnd(), periods = [];
        var rows = alarmPanel.band.items.map(function (item) {
            var desc = item.meta ? i18n.resolveAlarmBitText(item.meta) : tr("trendAlarmBit", item);
            var end = item.end === null ? last : item.end;
            var status = item.end === null ? (isReplay || isFrozen ? tr("trendAlarmLast") : tr("trendAlarmActive")) :
                (item.missing ? tr("trendAlarmLast") : "");
            var multiDay = new Date(item.start).toDateString() !== new Date(end).toDateString();
            function stamp(t) { return (multiDay ? dates.format(t) + " " : "") + timeText(t); }
            var period = stamp(item.start) + " – " + stamp(end) + " · " + durationText(end - item.start);
            periods.push(period + (status ? " · " + status : ""));
            var related = item.relatedRegId, action = "";
            if (related && channelCatalog[related]) {
                var available = !isReplay || !replayDataset.channels ||
                    replayDataset.channels.some(function (ch) { return ch.id === related; });
                action = '<button type="button" data-related="' + esc(related) + '"' + (available ? "" : " disabled") + '>' +
                    esc(tr(available ? "trendAlarmPlot" : "trendAlarmMissing")) + ' · ' + esc(related) + '</button>';
            }
            return '<section><strong style="color:' + alarmColor(item.severity) + '">' + esc(item.code) + ' · ' +
                esc(i18n.resolveSeverityLabel(item.severity)) + '</strong><div>' + esc(desc) + '</div><small></small>' + action + '</section>';
        });
        // Keep focused plot buttons and the scroll position across live packets.
        var html = rows.join("");
        if (alarmPanel.layout !== html) {
            alarmPanel.layout = html;
            dom.alarmList.innerHTML = html;
        }
        dom.alarmList.querySelectorAll("small").forEach(function (el, i) {
            if (el.textContent !== periods[i]) el.textContent = periods[i];
        });
        dom.alarmLink.hidden = isReplay;
        positionPanel();
    }

    function plotRelated(id) {
        closeAlarmPanel();
        if (!trackedIds.includes(id)) toggleTrackedId(id);
        delete mutedIds[id];
        unitState(getUnitKey(channelCatalog[id])).hidden = false;
        refreshTraces();
        setFocus(id);
        clearTimeout(focusTimer);
        focusTimer = setTimeout(function () { if (focusId === id) setFocus(null); }, 1800);
    }

    function paintBase(ctx, w, h, win, dt, progress, exporting) {
        var pts = getSourcePoints(), geo;
        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, w, h);
        if ((!pts.length && !periods().length) || !visibleGroups.length) {
            ctx.fillStyle = theme.axis;
            ctx.font = "500 13px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(tr(pts.length ? "trendNoSeries" : "trendWaiting"), w / 2, h / 2, w - 24);
            if (!exporting) dom.wrap.style.minHeight = "164px";
            return null;
        }
        var data = buildPlot(pts, win, w, exporting), scale;
        var plot = { win: win, rows: data.rows, moving: false,
            x: function (ts) { return geo.x + (ts - win.start) * scale; } };
        data.rows.forEach(function (row) {
            var st = row.group.state, from = resetMotion && resetMotion.axes[row.group.key];
            var target = st.locked || (exporting && st.ready) ? st : row.auto, factor = 1;
            if (from && !exporting) factor = progress;
            else if (!exporting && following() && st.ready && !reducedMotion && !st.locked) {
                var error = Math.max(Math.abs(st.min - target.min), Math.abs(st.max - target.max));
                if (error > (target.max - target.min) * 0.001) {
                    factor = 1 - Math.exp(-dt / 52);
                    plot.moving = true;
                }
            }
            var prev = from || st;
            row.min = factor === 1 ? target.min : prev.min + (target.min - prev.min) * factor;
            row.max = factor === 1 ? target.max : prev.max + (target.max - prev.max) * factor;
            if (!(row.max > row.min) || !Number.isFinite(row.max - row.min)) {
                row.min = 0;
                row.max = 1;
                st.locked = false;
                plot.moving = false;
            }
            if (!exporting) { st.min = row.min; st.max = row.max; st.ready = true; }
        });
        geo = plot.geo = geometry(ctx, w, h, data.rows, win, exporting);
        scale = geo.w / span(win);
        data.rows.forEach(function (row) {
            if (geo.lanes) {
                ctx.fillStyle = theme.lane;
                ctx.fillRect(geo.x, row.top, geo.w, row.height);
            }
        });
        ctx.save();
        ctx.beginPath();
        ctx.rect(geo.x, geo.y - 18, geo.w, geo.h + 18);
        ctx.clip();
        drawAlarmBands(ctx, plot);
        ctx.restore();
        drawInterruptions(ctx, plot);
        data.rows.forEach(function (row, index) {
            drawGrid(ctx, geo, row, index);
            ctx.save();
            ctx.beginPath();
            ctx.rect(geo.x, row.top, geo.w, row.height);
            ctx.clip();
            drawGuides(ctx, plot, row);
            ctx.translate(plot.x(data.origin), 0);
            var pathScale = data.scale * geo.w / w;
            ctx.scale(scale / pathScale, 1);
            ctx.lineJoin = ctx.lineCap = "round";
            row.lines.forEach(function (line) {
                var ch = line.ch;
                if (!line.path || line.minY !== row.min || line.maxY !== row.max || line.top !== row.top || line.height !== row.height || line.pathScale !== pathScale) {
                    line.top = row.top; line.height = row.height;
                    line.pathScale = pathScale;
                    line.path = seriesPath(line, data.origin, pathScale, function (v) { return valueY(row, v); });
                    line.minY = row.min; line.maxY = row.max;
                }
                // Keep the focus fade across path rebuilds at packet boundaries.
                if (!exporting) {
                    var target = focusId && focusId !== ch.id ? 0.2 : 1;
                    if (!reducedMotion && Math.abs(ch.alpha - target) > 0.01) {
                        ch.alpha += (target - ch.alpha) * (1 - Math.exp(-dt / 42));
                        plot.moving = true;
                    } else ch.alpha = target;
                    ctx.globalAlpha = ch.alpha;
                }
                ctx.strokeStyle = ch.color;
                ctx.lineWidth = !exporting && focusId === ch.id ? 2.6 : 1.8;
                ctx.stroke(line.path);
            });
            ctx.restore();
        });
        drawTime(ctx, geo, win);
        return plot;
    }

    function drawMinimap(win) {
        var pts = getSourcePoints(), w = miniWidth, h = miniHeight;
        if ((!pts.length && !periods().length) || !w || !h) return;
        var ctx = dom.mini.getContext("2d"), domain = timeline();
        var first = pts.length ? pts[0].ts : domain.start, last = pts.length ? pts[pts.length - 1].ts : first;
        ctx.clearRect(0, 0, w, h);
        if (!miniCache && pts.length > 1 && visibleGroups.length) {
            var scale = w / Math.max(1, last - first);
            var series = reduceSeries(pts, 0, pts.length - 1, visibleGroups[0].shown[0], scale);
            var bounds = autoLimits([series], false);
            miniCache = seriesPath(series, first, scale, function (v) {
                return h - 3 - (v - bounds.min) / (bounds.max - bounds.min) * (h - 6);
            });
        }
        if (miniCache) {
            ctx.save();
            ctx.translate((first - domain.start) / span(domain) * w, 0);
            ctx.scale((last - first) / span(domain), 1);
            ctx.strokeStyle = theme.axis;
            ctx.globalAlpha = 0.5;
            ctx.lineWidth = 1.25;
            ctx.stroke(miniCache);
            ctx.restore();
        }
        var x0 = clamp((win.start - domain.start) / span(domain) * w, 0, w - 4);
        var x1 = clamp((win.end - domain.start) / span(domain) * w, x0 + 4, w);
        ctx.fillStyle = theme.selection;
        ctx.fillRect(x0, 0, x1 - x0, h);
        ctx.fillStyle = theme.blue;
        ctx.fillRect(x0, 1, 3, h - 2);
        ctx.fillRect(x1 - 3, 1, 3, h - 2);
        forBands(domain, function (band, start, end) {
            var x = Math.min(w - 2, (start - domain.start) / span(domain) * w);
            ctx.fillStyle = alarmColor(band.colorKey);
            ctx.fillRect(x, 0, Math.max(2, (end - start) / span(domain) * w), 3);
        });
        forInterruptions(domain, function (band, start, end) {
            var x = Math.min(w - 2, (start - domain.start) / span(domain) * w);
            var size = Math.max(2, (end - start) / span(domain) * w);
            ctx.fillStyle = commColor(band);
            ctx.globalAlpha = .15;
            ctx.fillRect(x, 0, size, h);
            ctx.globalAlpha = 1;
            ctx.fillRect(x, 4, size, 3);
        });
        ctx.fillStyle = theme.fg;
        ctx.font = "10px ui-monospace, monospace";
        ctx.textAlign = "left";
        ctx.fillText(timeText(domain.start), 9, h - 6);
        ctx.textAlign = "right";
        ctx.fillText(timeText(domain.end), w - 9, h - 6);
    }

    function inside(p, g) {
        return p && p.x >= g.x && p.x <= g.x + g.w && p.y >= g.y && p.y <= g.y + g.h;
    }

    function nearest(pts, time) {
        var idx = lowerBound(pts, time);
        if (idx && (idx === pts.length || time - pts[idx - 1].ts < pts[idx].ts - time)) idx--;
        var pt = pts[idx];
        return pt && Math.abs(pt.ts - time) <= gapLimit() / 2 ? pt : null;
    }

    function drawReadout(ctx, p, pt, time) {
        var g = scene.geo, items = [];
        scene.rows.forEach(function (row) {
            row.lines.forEach(function (line) {
                var ch = line.ch, v = pt && pt.values[ch.id];
                items.push({ ch: ch, text: valueText(ch, v) });
                if (!Number.isFinite(v)) return;
                var x = scene.x(pt.ts), y = valueY(row, v);
                if (x < g.x || x > g.x + g.w || y < row.top || y > row.top + row.height) return;
                ctx.fillStyle = ch.color;
                ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 2 * Math.PI); ctx.fill();
            });
        });
        var rows = Math.min(items.length, Math.max(0, Math.floor((g.h - 34) / 17)));
        var w = Math.min(232, g.width - INSET * 2), h = 26 + rows * 17;
        var fit = g.w >= w + 12;
        var min = fit ? g.x + 6 : INSET, max = fit ? g.x + g.w - w - 6 : g.width - w - INSET;
        var left = clamp(p.x + 12 <= max ? p.x + 12 : p.x - w - 12, min, max);
        var top = clamp(p.y - 20, g.y + 4, g.y + g.h - h - 4);
        ctx.fillStyle = theme.bg;
        ctx.globalAlpha = 0.94;
        ctx.beginPath(); ctx.roundRect(left, top, w, h, 9); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = theme.grid;
        ctx.stroke();
        ctx.fillStyle = theme.fg;
        ctx.font = "600 11px ui-monospace, monospace";
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        var stamp = pt ? dates.format(pt.ts) + " · " + timeText(pt.ts) : timeText(time);
        if (items.length > rows) stamp += "  +" + (items.length - rows);
        ctx.fillText(stamp, left + 10, top + 14, w - 20);
        for (var i = 0; i < rows; i++) {
            var item = items[i], y = top + 32 + 17 * i;
            ctx.fillStyle = item.ch.color;
            ctx.beginPath(); ctx.arc(left + 12, y, 3, 0, Math.PI * 2); ctx.fill();
            ctx.textAlign = "left";
            ctx.fillStyle = theme.fg;
            ctx.font = "500 11px system-ui, sans-serif";
            ctx.fillText(item.ch.label, left + 21, y, w - 106);
            ctx.font = "600 11px ui-monospace, monospace";
            ctx.textAlign = "right";
            ctx.fillText(item.text, left + w - 9, y, 70);
        }
    }

    /* Axis limits and cursor heads share geometry for canvas painting and hit tests. */
    function handlesFor(ctx, plot) {
        var g = plot.geo, win = plot.win, handles = [];
        ctx.font = AXIS_FONT;
        ["start", "end"].forEach(function (edge) {
            handles.push({ key: edge, type: "time", edge: edge, x: edge === "start" ? g.timeLeft : g.timeRight,
                y: g.timeY, w: g.timeWidth, h: CHIP_H, color: theme.axis, text: timeText(win[edge], g.precise) });
        });
        plot.rows.forEach(function (row) {
            ["max", "min"].forEach(function (edge) {
                var w = Math.min(row.col, textWidth(ctx, row.labels[edge]) + row.pad);
                var y = row.top + (edge === "min" ? row.height - CHIP_H : 0);
                handles.push({ key: row.group.key + ":" + edge, type: "scale", edge: edge, row: row,
                    x: row.center - w / 2, y: y, w: w, h: CHIP_H, color: row.group.color, text: row.labels[edge] });
            });
        });
        if (cursors) {
            var heads = ["a", "b"].map(function (id) {
                // Retain absolute timestamps when panning. A clipped head points
                // outwards instead of drawing a false reading at the window edge.
                var t = cursors[id], x = clamp(plot.x(t), g.x, g.x + g.w);
                var past = t < win.start, future = t > win.end;
                return { key: id, type: "cursor", x: clamp(x - 12, g.x, g.x + g.w - 24), line: x,
                    clipped: past || future, y: INSET, w: 24, h: 20, color: id === "a" ? theme.blue : theme.cursorB,
                    text: (past ? "‹" : "") + id.toUpperCase() + (future ? "›" : "") };
            });
            heads.sort(function (a, b) { return a.line - b.line; });
            if (heads[1].x - heads[0].x < 26) {
                heads[0].x = clamp((heads[0].x + heads[1].x) / 2 - 13, g.x, g.x + g.w - 50);
                heads[1].x = heads[0].x + 26;
            }
            handles.push(heads[0], heads[1]);
        }
        return handles;
    }

    function handleAt(p) {
        if (!p || !scene || !scene.handles) return null;
        var nearest = null, distance = Infinity;
        for (var i = 0; i < scene.handles.length; i++) {
            var h = scene.handles[i];
            var dx = Math.abs(p.x - h.x - h.w / 2), dy = Math.abs(p.y - h.y - h.h / 2);
            if (dx <= h.w / 2 && dy <= h.h / 2) return h;
            if (dx > h.w / 2 + 4 || dy > h.h / 2 + 6) continue;
            var d = Math.max(0, dx - h.w / 2) + Math.max(0, dy - h.h / 2);
            if (d < distance) { distance = d; nearest = h; }
        }
        return nearest || (scene.bridge && inside(p, scene.bridge) ? scene.bridge : null);
    }

    function drawCursorLayer(ctx, plot, exporting) {
        var handles = plot.handles = handlesFor(ctx, plot), g = plot.geo;
        var heads = cursors && handles.slice(-2);
        plot.bridge = null;
        if (heads && cursors.linked) {
            var left = heads[0].x + heads[0].w, gap = heads[1].x - left;
            if (gap > 0) plot.bridge = { type: "cursor", key: "bridge", x: left, y: INSET, w: gap, h: 20 };
        }
        var active = !exporting && gesture && gesture.handle;
        var hot = !exporting && !gesture && hover && handleAt(hover);
        var key = active ? active.key : hot && hot.key;
        if (!exporting && hotHandle !== key) { hotHandle = key; hotSince = performance.now(); }
        var fade = reducedMotion || active ? 1 : Math.min(1, (performance.now() - hotSince) / 110);
        if (!exporting && key && fade < 1) requestDraw(false);
        ctx.save();
        if (cursors) {
            var paired = cursors.linked && (key === "a" || key === "b" || key === "bridge");
            if (plot.bridge) {
                var bridge = plot.bridge;
                ctx.fillStyle = theme.blue;
                ctx.globalAlpha = paired ? 0.85 : 0.5;
                ctx.fillRect(bridge.x, INSET + 9, bridge.w, 2);
                if (bridge.w > 40) {
                    var center = bridge.x + bridge.w / 2;
                    rounded(ctx, center - 9, INSET + 7, 18, 6, 3);
                    ctx.fill();
                }
            }
            ctx.fillStyle = theme.blue;
            ctx.globalAlpha = paired ? 0.105 : 0.06;
            ctx.fillRect(heads[0].line, g.y, heads[1].line - heads[0].line, g.h);
            ctx.globalAlpha = 1;
            heads.forEach(function (head) {
                if (head.clipped) return;
                var x = head.line;
                ctx.strokeStyle = head.color;
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(head.x + head.w / 2, head.y + head.h);
                ctx.lineTo(x, INSET + 24);
                ctx.moveTo(x, g.y); ctx.lineTo(x, g.y + g.h);
                ctx.stroke();
            });
        }
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";
        handles.forEach(function (h) {
            var head = h.type === "cursor";
            var selected = key === h.key || (head && paired) ? fade : 0;
            var manual = h.row && h.row.group.state.locked;
            var mid = h.y + h.h / 2;
            rounded(ctx, h.x, h.y, h.w, h.h, head ? 7 : 6);
            ctx.fillStyle = h.color;
            ctx.globalAlpha = (head ? 0.18 : manual ? 0.14 : 0.075) + selected * 0.16;
            ctx.fill();
            if (selected || manual) {
                ctx.globalAlpha = 0.32 + selected * 0.55;
                ctx.lineWidth = 1;
                ctx.strokeStyle = h.color;
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
            if (manual) {
                ctx.beginPath(); ctx.arc(h.x + 5, mid, 1.9, 0, 2 * Math.PI); ctx.fill();
            }
            ctx.font = head ? "700 12px ui-monospace, monospace" : AXIS_FONT;
            ctx.fillText(h.text, h.x + h.w / 2 + (manual ? 2 : 0), mid + 0.5, Math.max(1, h.w - (manual ? 10 : 5)));
        });
        ctx.restore();
        return true;
    }

    function paintOverlay(win) {
        var ctx = dom.overlay.getContext("2d");
        if (overlayPainted) ctx.clearRect(0, 0, width, height);
        overlayPainted = false;
        var pts = getSourcePoints();
        var next = lowerBound(pts, Math.floor(win.end) + 1), point = pts[next - 1];
        if (point && point.ts < win.end && (pts[next] ? pts[next].breakBefore : ongoing(periods()))) point = null;
        if (!scene) { showValues(point); return; }
        var g = scene.geo;
        ctx.save();
        overlayPainted = !!drawCursorLayer(ctx, scene);
        if (gesture && gesture.type === "zoom") {
            var x0 = Math.min(gesture.x, gesture.current), w = Math.abs(gesture.current - gesture.x);
            var band = zoomBand(gesture);
            ctx.fillStyle = theme.selection;
            ctx.fillRect(x0, band.top, w, band.height);
            ctx.strokeStyle = theme.blue;
            ctx.strokeRect(x0, band.top, w, band.height);
            overlayPainted = true;
        } else if (!gesture && !alarmPanel && !rangeOpen && inside(hover, g) && !alarmAt(hover) && !handleAt(hover)) {
            overlayPainted = true;
            var time = win.start + span(win) * (hover.x - g.x) / g.w;
            point = nearest(pts, time);
            ctx.strokeStyle = theme.cross;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.moveTo(hover.x, g.y); ctx.lineTo(hover.x, g.y + g.h);
            ctx.moveTo(g.x, hover.y); ctx.lineTo(g.x + g.w, hover.y);
            ctx.stroke();
            ctx.setLineDash([]);
            drawReadout(ctx, hover, point, time);
        }
        ctx.restore();
        showValues(point);
    }

    /* One coalescing scheduler. Static hover only invalidates the overlay. */
    function invalidateData() {
        plotCache = miniCache = null;
        requestDraw(true);
    }

    function requestDraw(base) {
        if (base) baseDirty = true;
        if (!frame && inView && !document.hidden && width && height) frame = requestAnimationFrame(renderFrame);
    }

    function suspend() {
        closeRange(false);
        clearTimeout(clockTimer);
        closeAlarmPanel();
        if (adding) setAdding(false);
        clearTimeout(focusTimer);
        focusId = null;
        setPointer(null);
        if (gesture) cancelGesture();
        cancelAnimationFrame(frame);
        frame = lastFrame = 0;
        hover = null;
        resetMotion = null;
    }

    function renderFrame(now) {
        frame = 0;
        if (!inView || document.hidden || !width || !height || rootEl.closest(".scd-view.hidden")) {
            suspend();
            return;
        }
        var dt = lastFrame ? clamp(now - lastFrame, 1, 50) : 16;
        lastFrame = now;
        var easingHandle = advanceHandle(gesture, dt, false);
        var pts = getSourcePoints(), domain = timeline(), win = view || nominal(domain);
        var outage = ongoing(periods());
        var running = following() && !gesture && visibleGroups.length && !reducedMotion &&
            (outage || (pts.length && domain.end < pts[pts.length - 1].ts + gapLimit()));
        if (gesture && (!gesture.moved || gesture.type === "scale")) win = gesture.win;
        var progress = 1;
        if (resetMotion) {
            progress = 1 - Math.pow(1 - clamp((now - resetMotion.start) / 200, 0, 1), 3);
            var from = resetMotion.win;
            win = { start: from.start + (win.start - from.start) * progress,
                end: from.end + (win.end - from.end) * progress };
        }
        if (baseDirty || running || resetMotion) {
            baseDirty = false;
            var prevScene = scene;
            scene = paintBase(dom.canvas.getContext("2d"), width, height, win, dt, progress, false);
            if (scene && (!prevScene || prevScene.geo.x !== scene.geo.x || prevScene.geo.w !== scene.geo.w ||
                prevScene.geo.width !== width)) {
                dom.wrap.style.setProperty("--plot-center", (scene.geo.x + scene.geo.w / 2) + "px");
                dom.legend.style.setProperty("--plot-left", scene.geo.x + "px");
                dom.legend.style.setProperty("--plot-right", (width - scene.geo.x - scene.geo.w) + "px");
                fitLegend(scene.geo.w);
            }
            drawMinimap(win);
        }
        paintOverlay(scene ? scene.win : win);
        updateStats();
        if (progress === 1) resetMotion = null;
        if (running || easingHandle || resetMotion || (scene && scene.moving)) requestDraw(true);
        else {
            lastFrame = 0;
            clearTimeout(clockTimer);
            if (outage && !gesture && !isFrozen && !isReplay) {
                clockTimer = setTimeout(function () { requestDraw(true); }, 1000);
            }
        }
        if (alarmPanel && alarmPanel.band.kind && alarmPanel.band.end == null) updateElapsed();
    }

    function sizeCanvas(canvas, box) {
        var dpr = global.devicePixelRatio || 1;
        var w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
        if (canvas.width !== w) canvas.width = w;
        if (canvas.height !== h) canvas.height = h;
        if (w && h) canvas.getContext("2d").setTransform(w / box.width, 0, 0, h / box.height, 0, 0);
    }

    function resizeCanvases() {
        if (!rootEl) return;
        var wide = rootEl.parentElement && rootEl.parentElement.id === "scd-full-trend-host" && rootEl.clientWidth >= 1080;
        if (wide !== wideHost) {
            wideHost = wide;
            rootEl.classList.toggle("is-wide", wide);
            setDrawer(wide);
        }
        var box = dom.canvas.getBoundingClientRect(), mini = dom.mini.getBoundingClientRect();
        if (rangeOpen && width !== box.width) closeRange(true);
        width = box.width; height = box.height;
        miniWidth = mini.width; miniHeight = mini.height;
        if (!width || !height) { suspend(); return; }
        sizeCanvas(dom.canvas, box);
        sizeCanvas(dom.overlay, box);
        sizeCanvas(dom.mini, mini);
        if (alarmPanel) renderAlarmPanel();
        invalidateData();
    }

    function observeHost() {
        var size = new ResizeObserver(resizeCanvases);
        size.observe(rootEl);
        size.observe(dom.wrap);
        size.observe(dom.mini);
        var visibility = new IntersectionObserver(function (entries) {
            inView = entries[entries.length - 1].isIntersecting;
            if (inView) resizeCanvases();
            else suspend();
        });
        visibility.observe(rootEl);
        document.addEventListener("visibilitychange", function () {
            if (document.hidden) suspend();
            else resizeCanvases();
        });
        global.addEventListener("resize", function () { closeRange(true); resizeCanvases(); });
        function watchDpr() {
            global.matchMedia("(resolution: " + global.devicePixelRatio + "dppx)").addEventListener("change", function () {
                resizeCanvases();
                watchDpr();
            }, { once: true });
        }
        watchDpr();
        motionQuery.addEventListener("change", syncTheme);
    }

    function exportStats(ctx, data, w, y) {
        ctx.save();
        ctx.translate(0, y);
        ctx.fillStyle = theme.lane;
        ctx.fillRect(0, 0, w, 62 + data.rows.length * 22);
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        ctx.font = "600 12px ui-monospace, monospace";
        data.times.forEach(function (label, i) {
            ctx.fillStyle = [theme.blue, theme.cursorB, theme.fg][i];
            ctx.fillText(label, 18 + i * w / 3, 17);
        });
        var labelW = w * 0.3, col = (w - labelW - 20) / 6;
        ctx.font = "600 11px system-ui, sans-serif";
        ctx.fillStyle = theme.axis;
        statLabels().forEach(function (label, i) {
            ctx.textAlign = i ? "right" : "left";
            ctx.fillText(label, i ? labelW + col * i : 18, 42);
        });
        data.rows.forEach(function (row, r) {
            var top = 54 + r * 22;
            ctx.fillStyle = theme.grid;
            ctx.fillRect(18, top, w - 36, 1);
            ctx.fillStyle = row.ch.color;
            ctx.beginPath(); ctx.arc(22, top + 11, 4, 0, Math.PI * 2); ctx.fill();
            ctx.textAlign = "left";
            ctx.font = "600 12px system-ui, sans-serif";
            ctx.fillStyle = theme.fg;
            ctx.fillText(statName(row.ch), 33, top + 11, labelW - 45);
            ctx.textAlign = "right";
            ctx.font = "12px ui-monospace, monospace";
            row.values.forEach(function (_, i) {
                ctx.fillText(statisticText(row, i), labelW + (i + 1) * col, top + 11, col - 6);
            });
        });
        ctx.restore();
    }

    function exportRetinaPng() {
        var dpr = Math.max(2, global.devicePixelRatio || 1), w = 1200, h = Math.max(560, 144 + visibleGroups.length * 65);
        var canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
        var legend = [], x = 18, y = 44;
        ctx.font = "600 11px system-ui, sans-serif";
        visibleGroups.forEach(function (g) {
            g.shown.forEach(function (ch) {
                var text = ch.label + " [" + axisUnit(g.key) + "]";
                var size = ctx.measureText(text).width + 18;
                if (x + size > w - 18) { y += 17; x = 18; }
                legend.push({ x: x, y: y, color: ch.color, text: text });
                x += size;
            });
        });
        // Include all incident codes, even when badges share the same few pixels.
        var win = scene ? scene.win : view || nominal(timeline()), codes = new Map();
        forBands(win, function (band) {
            band.items.forEach(function (item) { codes.set(item.code, alarmColor(item.severity)); });
        });
        forInterruptions(win, function (band) { codes.set(tr(band.kind), commColor(band)); });
        if (codes.size) {
            y += 18;
            x = 18;
            codes.forEach(function (color, code) {
                var size = ctx.measureText(code).width + 16;
                if (x + size > w - 18) { y += 17; x = 18; }
                legend.push({ x: x, y: y, color: color, text: code });
                x += size;
            });
        }
        var data = analysis();
        var footer = data ? 62 + data.rows.length * 22 : 0;
        canvas.width = w * dpr; canvas.height = (h + y + 12 + footer) * dpr;
        ctx.scale(dpr, dpr);
        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, w, h + y + 12 + footer);
        ctx.fillStyle = theme.fg;
        ctx.font = "700 13px system-ui, sans-serif";
        ctx.fillText(((cfg && cfg.meta && cfg.meta.title) || tr("trendProduct")) + " — " +
            (isReplay ? replayDataset.label || tr("trendReplayBadge") : tr("trendTitle")) + " · " +
            new Date().toLocaleString(global.ClivetScadaI18n.getLang()), 18, 22, w - 36);
        ctx.font = "600 11px system-ui, sans-serif";
        legend.forEach(function (item) { ctx.fillStyle = item.color; ctx.fillText(item.text, item.x, item.y); });
        ctx.translate(0, y + 12);
        var plot = paintBase(ctx, w, h, win, 0, 1, true);
        if (plot) drawCursorLayer(ctx, plot, true);
        if (data) exportStats(ctx, data, w, h);
        var a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = "Clivet_SCADA_Trend_" + new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-") + ".png";
        document.body.appendChild(a);
        a.click();
        a.remove();
    }

    /* Toolbar and trace drawer */
    var icons = {
        check: '<path d="m5 12 4.5 4.5L19 7" stroke-width="2.6"/>',
        link: '<path d="m13 5 1-1a4.25 4.25 0 0 1 6 6l-3 3a4.25 4.25 0 0 1-5 1M11 19l-1 1a4.25 4.25 0 0 1-6-6l3-3a4.25 4.25 0 0 1 5-1M4 4l16 16"/>',
        linked: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
        cursors: '<path d="M5 5v16M19 5v16M2 3h6l-3 4zM16 3h6l-3 4zM8 16l4-8 4 8z"/>',
        traces: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 5v14M6 9h.1M6 12h.1"/>',
        pan: '<path d="M7 12V6a1.6 1.6 0 0 1 3.2 0v5-7a1.6 1.6 0 0 1 3.2 0v7-5.8a1.6 1.6 0 0 1 3.2 0v6.3V8a1.6 1.6 0 0 1 3.2 0v6c0 5-2.6 8-7 8-3 0-5-1.6-6.2-3.5L3 13a1.7 1.7 0 0 1 2.6-2L7 12.5"/>',
        zoom: '<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
        undo: '<path d="M9 4 3 10l6 6M4 10h10a6 6 0 0 1 6 6v3"/>',
        reset: '<path d="M4 4v6h6M4.6 9A8 8 0 1 1 5 16"/>',
        mode: '<path d="M3 4v16m18-16v16M6 15l4-6 4 4 4-6"/>',
        lanes: '<path d="M3 12h18M4 8l5-4 5 4 6-4M4 20l5-4 5 4 6-4"/>',
        pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
        play: '<path d="M6 4v16l13-8z"/>',
        png: '<path d="M3 15v4q0 2 2 2h14q2 0 2-2v-4M7 10l5 5 5-5M12 15V3"/>',
        eye: '<path d="M2 12Q12 -3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
        mute: '<path d="m3 3 18 18M6 7q-2 1-4 5 6 9 14 6M10 5q7-1 12 7l-3 4"/>',
        lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
        close: '<path d="m6 6 12 12M6 18 18 6"/>',
        chevron: '<path d="m6 9 6 6 6-6" stroke-width="2.3"/>',
        add: '<path d="M4 12h16M12 4v16"/>'
    };

    function icon(name) {
        return '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
    }

    function button(action, key, glyph, extra) {
        return '<button type="button" data-action="' + action + '" data-label="' + key + '" ' + (extra || "") + '>' +
            (glyph ? icon(glyph) : "") + '<span class="scd-tool-label"></span></button>';
    }

    var ranges = [60, 300, 900, 3600, 0];
    var rangeOpen = false, rangeLabels = [];

    function closeRange(restoreFocus) {
        if (!rangeOpen) return;
        rangeOpen = false;
        dom.range.setAttribute("aria-expanded", "false");
        dom.menu.classList.remove("is-open");
        if (restoreFocus && dom.menu.contains(document.activeElement)) dom.range.focus({ preventScroll: true });
        dom.menu.inert = true;
    }

    function focusPreset(index) {
        var items = dom.menu.querySelectorAll("button");
        var item = items[(index + items.length) % items.length];
        item.focus({ preventScroll: true });
        if (item.offsetTop < dom.menu.scrollTop) dom.menu.scrollTop = item.offsetTop;
        else if (item.offsetTop + item.offsetHeight > dom.menu.scrollTop + dom.menu.clientHeight) {
            dom.menu.scrollTop = item.offsetTop + item.offsetHeight - dom.menu.clientHeight;
        }
    }

    function showRange(index) {
        if (rangeOpen) return;
        hover = null;
        requestDraw(false);
        if (global.ClivetShell.hud) global.ClivetShell.hud.hide(true);
        closeAlarmPanel();
        var menu = dom.menu, r = dom.range.getBoundingClientRect();
        var viewport = global.visualViewport;
        var left = viewport ? viewport.offsetLeft : 0, top = viewport ? viewport.offsetTop : 0;
        var right = left + (viewport ? viewport.width : global.innerWidth);
        var bottom = top + (viewport ? viewport.height : global.innerHeight);
        var below = bottom - r.bottom - 14, above = r.top - top - 14;
        menu.style.maxWidth = Math.max(1, right - left - 16) + "px";
        menu.style.maxHeight = "";
        var up = below < menu.offsetHeight && above > below;
        menu.style.maxHeight = Math.max(1, up ? above : below) + "px";
        var x = clamp(r.left, left + 8, right - menu.offsetWidth - 8);
        var y = up ? r.top - 6 - menu.offsetHeight : r.bottom + 6;
        menu.style.left = x + "px";
        menu.style.top = clamp(y, top + 8, bottom - menu.offsetHeight - 8) + "px";
        menu.style.transformOrigin = clamp(r.left + r.width / 2 - x, 0, menu.offsetWidth) + "px " + (up ? "bottom" : "top");
        menu.classList.toggle("is-above", up);
        rangeOpen = true;
        dom.range.setAttribute("aria-expanded", "true");
        menu.inert = false;
        menu.classList.add("is-open");
        focusPreset(index);
    }

    function rangeKey(e) {
        var trigger = e.target === dom.range;
        if (!trigger && !rangeOpen) return false;
        var key = e.key;
        if (key === "Tab" && rangeOpen) { closeRange(true); return true; }
        var active = ranges.indexOf(rangeSec);
        if (key === "Escape" && rangeOpen) closeRange(true);
        else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
            var current = trigger ? active : ranges.indexOf(Number(e.target.dataset.range));
            var index = key === "Home" ? 0 : key === "End" ? ranges.length - 1 :
                current + (key === "ArrowUp" ? -1 : 1);
            if (rangeOpen) focusPreset(index);
            else showRange(index);
        } else if (key === "Enter" || key === " ") {
            if (!e.repeat) e.target.click();
        } else return false;
        e.preventDefault();
        return true;
    }

    function syncMode() {
        var forced = rootEl.classList.contains("fit-lanes");
        var lanes = layoutMode === "lanes" || forced;
        labelButton(dom.mode, lanes ? "modeLanes" : "modeMultiAxis", lanes ? "lanes" : "mode");
        dom.mode.disabled = forced;
        if (forced) dom.mode.title = tr("trendFitLanes");
    }

    function buildShellDom() {
        rootEl = document.createElement("div");
        rootEl.className = "scd-trend-shell";
        rootEl.id = "scd-trend-shell";
        rootEl.innerHTML =
            '<div class="scd-trend-controls" role="group">' +
                button("traces", "trendTraces", "traces", 'aria-controls="scd-trace-drawer"') +
                '<div class="scd-time-range scd-segments" role="group"><i aria-hidden="true"></i>' +
                    ranges.map(function (n) { return '<button type="button" data-range="' + n + '"></button>'; }).join("") +
                '</div><button type="button" class="scd-range-trigger" data-action="range" aria-haspopup="menu" ' +
                    'aria-expanded="false" aria-controls="scd-range-menu"><span></span>' + icon("chevron") + '</button>' +
                button("live", "rangeLive") +
                '<div id="scd-replay-banner" class="scd-replay-banner" hidden><b></b><span></span></div>' +
                '<div class="scd-trend-actions"><div class="scd-mouse-mode scd-segments" role="group"><i aria-hidden="true"></i>' +
                    button("pan", "trendPan", "pan") + button("zoom", "trendZoom", "zoom") +
                '</div>' +
                button("undo", "trendUndo", "undo", 'aria-keyshortcuts="Control+z Meta+z"') +
                button("reset", "trendReset", "reset") +
                '<div id="scd-trend-cursor-slot">' + button("cursors", "trendCursors", "cursors",
                    'aria-controls="scd-trend-analysis" aria-keyshortcuts="C"') + '</div>' +
                button("mode", "modeMultiAxis", "mode", 'id="scd-btn-trend-mode"') +
                button("pause", "trendPause", "pause", 'id="scd-btn-trend-pause"') +
                button("png", "trendExportPng", "png", 'id="scd-btn-trend-png"') +
            '</div></div>' +
            '<div class="scd-trend-work">' +
                '<aside id="scd-trace-drawer" inert>' +
                    '<div class="scd-trace-tools"><input type="search" autocomplete="off">' +
                        button("close", "trendClose", "close") + '</div>' +
                    button("add", "trendAdd", "add", 'aria-controls="scd-trace-options"') +
                    '<div class="scd-trace-list custom-scrollbar"></div>' +
                    '<div id="scd-trace-options" class="custom-scrollbar" hidden></div>' +
                    '<button type="button" class="scd-clear-history" data-action="clear"><span></span></button>' +
                '</aside>' +
                '<div class="scd-trend-stage">' +
                    '<div id="scd-canvas-wrap" class="scd-canvas-wrap">' +
                        '<canvas id="scd-trend-canvas" role="img"></canvas>' +
                        '<canvas id="scd-trend-overlay" tabindex="0"></canvas>' +
                        '<div class="scd-micro-legend" aria-hidden="true"></div>' +
                        button("back", "trendBackLive", null, 'id="scd-btn-back-live"') +
                        '<aside id="scd-trend-alarm" class="scd-trend-alarm" hidden>' +
                            '<header><b></b>' + button("alarms", "trendAlarmOpen") + button("dismiss", "trendClose", "close") + '</header>' +
                            '<div class="scd-trend-incidents custom-scrollbar"></div>' +
                        '</aside>' +
                    '</div>' +
                    '<div class="scd-minimap-wrap" hidden><canvas id="scd-minimap-canvas"></canvas></div>' +
                    '<div class="scd-csv-pages" hidden><button type="button" data-action="previous">‹</button>' +
                        '<span aria-live="polite"></span><button type="button" data-action="next">›</button></div>' +
                    '<section id="scd-trend-analysis" hidden>' +
                        '<div class="scd-trend-times"><div tabindex="0"><span></span><span></span><span></span></div>' +
                            button("link", "trendLink", "link", 'aria-pressed="false"') + '</div>' +
                        '<div class="scd-stat-scroll custom-scrollbar" tabindex="0"><table></table></div>' +
                    '</section>' +
                '</div>' +
            '</div>';
        function find(selector) { return rootEl.querySelector(selector); }
        rootEl.querySelectorAll("[data-action]").forEach(function (b) { dom[b.dataset.action] = b; });
        dom.count = document.createElement("b");
        dom.traces.appendChild(dom.count);
        dom.toolbar = find(".scd-trend-controls");
        dom.ranges = find(".scd-time-range");
        dom.menu = document.createElement("div");
        dom.menu.id = "scd-range-menu";
        dom.menu.className = "scd-range-menu custom-scrollbar";
        dom.menu.setAttribute("role", "menu");
        dom.menu.inert = true;
        document.body.appendChild(dom.menu);
        dom.mouse = find(".scd-mouse-mode");
        dom.banner = find(".scd-replay-banner");
        dom.pages = find(".scd-csv-pages");
        dom.drawer = find("#scd-trace-drawer");
        dom.list = find(".scd-trace-list");
        dom.options = find("#scd-trace-options");
        dom.search = find("input");
        dom.wrap = find(".scd-canvas-wrap");
        dom.canvas = find("#scd-trend-canvas");
        dom.overlay = find("#scd-trend-overlay");
        dom.legend = find(".scd-micro-legend");
        dom.mini = find("#scd-minimap-canvas");
        dom.stats = find("#scd-trend-analysis");
        dom.times = dom.stats.querySelectorAll(".scd-trend-times span:not(.scd-tool-label)");
        dom.table = find("#scd-trend-analysis table");
        dom.hud = find(".scd-trend-alarm");
        dom.alarmList = find(".scd-trend-incidents");
        dom.alarmLink = dom.alarms;
        dom.miniWrap = dom.mini.parentElement;
        bindTrendEvents();
        observeHost();
    }

    function labelButton(btn, key, glyph) {
        var label = tr(key);
        if (glyph) btn.querySelector("svg").outerHTML = icon(glyph);
        btn.querySelector("span").textContent = label;
        btn.setAttribute("aria-label", label);
        btn.removeAttribute("data-original-title");
        btn.title = label;
    }

    function syncLabels() {
        var lang = global.ClivetScadaI18n.getLang();
        rootEl.lang = lang;
        numbers.clear();
        dates = new Intl.DateTimeFormat(lang);
        dom.banner.querySelector("b").dataset.short = tr("trendCsv");
        rootEl.querySelectorAll("[data-label]").forEach(function (b) { labelButton(b, b.dataset.label); });
        syncPickerButton();
        if (adding) fillPicker();
        dom.cursors.title += " (C) · " + tr("trendCursorTip");
        dom.table.setAttribute("aria-label", tr("trendCursors"));
        dom.hud.querySelector("header b").textContent = tr("navAlarms");
        dom.undo.title += " (⌘Z / " + tr("trendCtrl") + "+Z)";
        dom.zoom.title = tr("trendZoomTip");
        dom.search.placeholder = tr("traceSearch");
        dom.search.setAttribute("aria-label", dom.search.placeholder);
        dom.drawer.setAttribute("aria-label", tr("trendTraces"));
        dom.toolbar.setAttribute("aria-label", tr("trendTitle"));
        dom.ranges.setAttribute("aria-label", tr("trendRange"));
        closeRange(true);
        dom.menu.lang = lang;
        dom.menu.setAttribute("aria-label", tr("trendRange"));
        dom.mouse.setAttribute("aria-label", tr("trendMouse"));
        dom.canvas.setAttribute("aria-label", tr("trendTitle"));
        dom.overlay.setAttribute("aria-label", tr("trendZoomTip"));
        dom.mini.setAttribute("aria-label", tr("trendMini"));
        var labels = [1, 5, 15].map(function (n) { return tr("trendMinutes", { n: n }); });
        labels.push(tr("trendHour"), tr("rangeAll"));
        rangeLabels = labels;
        dom.ranges.querySelectorAll("button").forEach(function (b, i) { b.textContent = labels[i]; });
        dom.menu.innerHTML = '<div class="scd-range-status">' + esc(tr("trendCustom")) + '</div>' +
            ranges.map(function (n, i) {
                return '<button type="button" role="menuitemradio" tabindex="-1" data-range="' + n + '">' +
                    icon("check") + '<span>' + esc(labels[i]) + '</span></button>';
            }).join("");
    }

    function syncControls() {
        scheduleSave();
        dom.clear.hidden = isReplay;
        dom.clear.disabled = !journal.writable() || !(livePoints.length || liveBands.length) ||
            (journal.state() !== "writer" && journal.has("points"));
        if (!clearTimer) labelButton(dom.clear, "trendClear");
        dom.pages.hidden = !isReplay || !(replayDataset.next || replayDataset.previous);
        if (!dom.pages.hidden) {
            dom.pages.querySelector("span").textContent = tr("trendCsvPage") + " " + replayDataset.page;
            ["next", "previous"].forEach(function (action) {
                dom[action].disabled = !replayDataset[action];
                dom[action].setAttribute("aria-label", tr(action === "next" ? "trendNextPage" : "trendPrevPage"));
            });
        }
        var index = ranges.indexOf(rangeSec);
        dom.ranges.style.setProperty("--index", index);
        dom.ranges.querySelectorAll("button").forEach(function (b, i) {
            b.setAttribute("aria-pressed", i === index && !view);
        });
        dom.ranges.classList.toggle("is-custom", !!view);
        var label = view ? tr("trendCustom") : rangeLabels[index];
        dom.range.querySelector("span").textContent = view ? tr("trendCustomShort") : label;
        dom.range.dataset.window = label;
        dom.range.setAttribute("aria-label", tr("trendRange") + " · " + label);
        dom.menu.firstElementChild.hidden = !view;
        dom.menu.querySelectorAll("button").forEach(function (b, i) {
            b.setAttribute("aria-checked", !view && i === index);
        });
        dom.mouse.style.setProperty("--index", mouseMode === "zoom" ? 1 : 0);
        dom.zoom.setAttribute("aria-pressed", mouseMode === "zoom");
        dom.pan.setAttribute("aria-pressed", mouseMode === "pan");
        dom.overlay.classList.toggle("is-zoom", mouseMode === "zoom");
        dom.live.setAttribute("aria-pressed", following());
        var open = ongoing(periods());
        dom.live.classList.toggle("is-offline", !!open);
        dom.live.removeAttribute("data-original-title");
        dom.live.title = following() ? tr(open ? open.kind : "rangeLive") : tr("trendBackLive");
        dom.live.setAttribute("aria-label", dom.live.title);
        dom.back.hidden = isReplay || isFrozen || !view;
        dom.undo.hidden = !history.length;
        dom.reset.hidden = !view && !groups.some(function (g) { return g.state.locked; });
        syncMode();
        labelButton(dom.pause, isFrozen ? "trendResume" : "trendPause", isFrozen ? "play" : "pause");
        dom.pause.setAttribute("aria-pressed", isFrozen);
        dom.banner.hidden = !isReplay;
        dom.pause.hidden = isReplay;
        if (isReplay) {
            var name = (replayDataset.label || tr("trendCsv")) + " (" + replayDataset.points.length + ")";
            dom.banner.querySelector("b").textContent = tr("trendReplayBadge");
            dom.banner.querySelector("span").textContent = name;
            dom.banner.title = tr("trendReplayBadge") + " · " + name;
        }
    }

    function setDrawer(open) {
        if (!open) disarmClear();
        drawerOpen = open;
        rootEl.classList.toggle("is-open", open);
        dom.drawer.inert = !open;
        dom.traces.setAttribute("aria-expanded", open);
        if (!open) { setAdding(false); setFocus(null); }
        showValues(null);
        requestDraw(true);
    }

    function setAdding(open) {
        adding = open;
        dom.options.hidden = !open;
        dom.list.hidden = open;
        syncPickerButton();
        if (open) {
            fillPicker();
            dom.options.scrollTop = 0;
            setFocus(null);
        } else dom.search.value = "";
    }

    function syncPickerButton() {
        dom.add.setAttribute("aria-expanded", adding);
        labelButton(dom.add, adding ? "trendDone" : "trendAdd", adding ? "check" : "add");
    }

    // Keep the option nodes in place so repeated clicks preserve focus and scroll.
    function syncPickerSelection() {
        var selected = new Set(trackedIds);
        dom.options.querySelectorAll("[data-channel]").forEach(function (option) {
            var active = selected.has(option.dataset.channel);
            if (option.getAttribute("aria-pressed") !== String(active)) {
                option.setAttribute("aria-pressed", active);
                option.querySelector("svg").outerHTML = icon(active ? "check" : "add");
            }
        });
    }

    function fillPicker() {
        var q = dom.search.value.trim().toLowerCase(), html = "";
        var available = isReplay && replayDataset.channels && new Set(replayDataset.channels.map(function (c) { return c.id; }));
        var choices = [[], []];
        Object.values(channelCatalog).forEach(function (ch) {
            if (available && !available.has(ch.id)) return;
            if (q && ![ch.label, ch.id, ch.description, ch.unit, groupName(getUnitKey(ch), [ch])].join(" ").toLowerCase().includes(q)) return;
            var active = trackedIds.includes(ch.id);
            choices[ch.derived ? 1 : 0].push('<button type="button" data-channel="' + esc(ch.id) + '" aria-pressed="' + active +
                '" title="' + esc(ch.description) + '">' + icon(active ? "check" : "add") + '<span>' + esc(ch.label) + '</span><small>' + esc(ch.id) + '</small></button>');
        });
        choices.forEach(function (items, i) {
            if (items.length) html += '<h4>' + esc(tr(i ? "trendDerived" : "navRegisters")) + '</h4>' + items.join("");
        });
        dom.options.innerHTML = html || '<p>' + esc(tr("trendNoMatch")) + '</p>';
    }

    function dot(color) { return '<i style="background:' + color + '" aria-hidden="true"></i>'; }

    function showValues(pt) {
        if (!drawerOpen || pt === lastReadout) return;
        lastReadout = pt;
        dom.values.forEach(function (el) {
            var id = el.dataset.value;
            var text = valueText(channelCatalog[id], pt && pt.values[id]);
            if (text !== el.textContent) el.textContent = text;
        });
    }

    function setFocus(id) {
        if (id === focusId) return;
        focusId = id;
        requestDraw(true);
    }

    var legendItems = [];
    function fitLegend(w) {
        var count = Math.min(legendItems.length, 6, Math.max(0, Math.floor((w - 30) / 86)));
        var remaining = legendItems.length - count;
        var html = legendItems.slice(0, count).join("") + (remaining ? "<small>+" + remaining + "</small>" : "");
        if (dom.legend.innerHTML !== html) dom.legend.innerHTML = html;
    }

    function refreshTraces() {
        rebuildGroups();
        if (!rootEl) return;
        focusId = lastReadout = null;
        dom.count.textContent = "(" + trackedIds.length + ")";
        dom.traces.setAttribute("aria-label", tr("trendTraces") + " " + dom.count.textContent);
        var html = "", legend = [];
        groups.forEach(function (g) {
            var key = esc(g.key), st = g.state, name = esc(groupName(g.key, g.channels));
            html += '<section><div class="scd-axis-head"><button type="button" data-unit="' + key +
                '" title="' + name + ' · ' + esc(tr("trendSoloTip")) + '" aria-pressed="' + !st.hidden + '">' +
                dot(g.color) + '<span>' + name + '</span></button><button type="button" data-lock="' + key +
                '" aria-pressed="' + st.locked + '" title="' + esc(tr("trendLockTip")) + '">' +
                (st.locked ? icon("lock") : "") + esc(tr(st.locked ? "trendLocked" : "trendAuto")) + '</button></div>';
            g.channels.forEach(function (ch) {
                var id = esc(ch.id), label = esc(ch.label), shown = !mutedIds[ch.id] && !st.hidden;
                if (shown) legend.push('<span>' + dot(ch.color) + '<b>' + label + '</b></span>');
                html += '<div class="scd-trace-row" data-trace="' + id + '" title="' +
                    esc([ch.label, ch.id, ch.description, tr("trendSoloTip")].join(" · ")) + '">' +
                    '<button type="button" data-eye="' + id + '" aria-pressed="' + shown + '" aria-label="' + label + '">' +
                        dot(ch.color) + '<span>' + label + '</span><strong data-value="' + id + '">—</strong>' +
                        icon(shown ? "eye" : "mute") + '</button>' +
                    '<button type="button" data-remove="' + id + '" aria-label="' + esc(tr("trendRemove")) + ' ' + label +
                    '" title="' + esc(tr("trendRemove")) + '">' + icon("close") + '</button></div>';
            });
            html += "</section>";
        });
        var focused = dom.list.contains(document.activeElement) ? document.activeElement : null;
        dom.list.innerHTML = html || '<p>' + esc(tr("trendNoSeries")) + '</p>';
        dom.values = dom.list.querySelectorAll("[data-value]");
        if (focused) {
            var key = ["eye", "unit", "lock", "remove"].find(function (attr) { return focused.dataset[attr] != null; });
            var target = key && Array.from(dom.list.querySelectorAll("button")).find(function (b) {
                return b.dataset[key] === focused.dataset[key];
            });
            (target || dom.add).focus({ preventScroll: true });
        }
        legendItems = legend;
        fitLegend(scene ? scene.geo.w : 0);
        if (adding) syncPickerSelection();
        buildStats();
        if (alarmPanel) renderAlarmPanel();
        syncControls();
        invalidateData();
    }

    /* Navigation. Each gesture stores one pre-change snapshot, including manual scales. */
    function snapshot(all) {
        var axes = Object.create(null);
        groups.forEach(function (g) {
            var st = g.state;
            if (all || st.locked) axes[g.key] = { min: st.min, max: st.max };
        });
        return { view: view, axes: axes };
    }

    function remember(before) {
        history.push(before);
        if (history.length > 48) history.shift();
        resetMotion = null;
    }

    function restore(before) {
        view = before.view && bounded(before.view.start, span(before.view), timeline());
        resetMotion = null;
        wheelAt = -Infinity;
        Object.keys(unitStates).forEach(function (key) {
            var st = unitStates[key], saved = before.axes[key];
            st.locked = !!saved;
            if (saved) { st.min = saved.min; st.max = saved.max; st.ready = true; }
        });
        refreshTraces();
    }

    function undo() {
        if (gesture) { cancelGesture(); return; }
        if (history.length) restore(history.pop());
    }

    function resetView() {
        if (!view && !groups.some(function (g) { return g.state.locked; })) return;
        remember(snapshot());
        var axes = snapshot(true).axes;
        if (!reducedMotion && scene) resetMotion = { start: performance.now(), win: scene.win, axes: axes };
        view = null;
        wheelAt = -Infinity;
        Object.values(unitStates).forEach(function (st) { st.locked = false; });
        refreshTraces();
    }

    function clearNavigation() {
        view = resetMotion = hover = null;
        history = [];
        wheelAt = -Infinity;
        finishGesture();
        syncControls();
        invalidateData();
    }

    function backLive() {
        if (isReplay) { exitReplayMode(); return; }
        isFrozen = false;
        frozenSlice = null;
        frozenBands = [];
        sourceChanged();
        clearNavigation();
    }

    function detach(win) {
        var changed = !view;
        view = win;
        if (changed) syncControls();
        else scheduleSave();
        requestDraw(true);
    }

    function pointAt(e, el) {
        var r = el.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function beginGesture(type, p, el, e) {
        wheelAt = -Infinity;
        resetMotion = null;
        gesture = { type: type, x: p.x, y: p.y, current: p.x, currentY: p.y, win: scene.win, geo: scene.geo,
            domain: timeline(), before: snapshot(), el: el, id: e.pointerId, moved: false };
        el.setPointerCapture(e.pointerId);
        hover = null;
        requestDraw(false);
    }

    function startMove() {
        if (gesture.moved) return;
        remember(gesture.before);
        gesture.moved = true;
        dom.overlay.classList.toggle("is-grabbing", gesture.type === "pan");
    }

    function finishGesture() {
        var old = gesture;
        if (old) scheduleSave();
        gesture = null;
        touches.forEach(function (_, id) {
            if (dom.overlay.hasPointerCapture(id)) dom.overlay.releasePointerCapture(id);
        });
        touches.clear();
        dom.overlay.classList.remove("is-grabbing");
        if (old && old.el.hasPointerCapture(old.id)) old.el.releasePointerCapture(old.id);
        requestDraw(true);
    }

    function cancelGesture() {
        if (!gesture) return;
        var moved = gesture.moved;
        if (gesture.type === "cursor") cursors = gesture.pairStart;
        finishGesture();
        if (moved) undo();
    }

    function pan(g, p) {
        var dx = p.x - g.x, dy = p.y - g.y;
        if (!g.moved && Math.abs(dx) < 3 && (Math.abs(dy) < 3 || !Object.keys(g.before.axes).length)) return;
        startMove();
        scene.rows.forEach(function (row) {
            var saved = g.before.axes[row.group.key];
            if (!saved || (g.geo.lanes && (g.y < row.top || g.y > row.top + row.height))) return;
            var delta = dy / row.height * (saved.max - saved.min);
            row.group.state.min = saved.min + delta;
            row.group.state.max = saved.max + delta;
        });
        detach(bounded(g.win.start - dx / g.geo.w * span(g.win), span(g.win), g.domain));
    }

    function zoomAt(win, domain, geo, x, factor, shiftedX) {
        var ratio = clamp((x - geo.x) / geo.w, 0, 1);
        var anchor = win.start + span(win) * ratio;
        var duration = clamp(span(win) * factor, minSpan(domain), span(domain));
        return bounded(anchor - duration * ((shiftedX - geo.x) / geo.w), duration, domain);
    }

    // A horizontal sweep selects time only. A rectangle also fixes the Y
    // bounds of the selected axes, independently for each intersected lane.
    function zoomBand(g) {
        var height = Math.abs(g.currentY - g.y);
        if (height < 14) return { top: g.geo.y, height: g.geo.h, timeOnly: true };
        return { top: Math.min(g.y, g.currentY), height: height };
    }

    function applyZoomBand(g) {
        var band = zoomBand(g);
        if (band.timeOnly) return;
        scene.rows.forEach(function (row) {
            var top = Math.max(row.top, band.top);
            var bottom = Math.min(row.top + row.height, band.top + band.height);
            if (bottom - top < 8 || bottom - top >= row.height) return;
            var st = row.group.state, unit = (row.max - row.min) / row.height;
            st.min = row.max - (bottom - row.top) * unit;
            st.max = row.max - (top - row.top) * unit;
            st.locked = true;
        });
        refreshTraces();
    }

    function pinchMetrics() {
        var pair = Array.from(touches.values());
        return { x: (pair[0].x + pair[1].x) / 2,
            distance: Math.max(1, Math.hypot(pair[0].x - pair[1].x, pair[0].y - pair[1].y)) };
    }

    function setPointer(handle, band) {
        var cursor = handle ? (handle.type === "scale" ? "ns-resize" : "ew-resize") : band ? "pointer" : "";
        var title = handle ? tr(handle.type === "time" ? "trendAxisTime" :
            handle.type === "scale" ? "trendAxisScale" : cursors && cursors.linked ? "trendLinkTip" : "trendCursorTip") : "";
        if (dom.overlay.style.cursor !== cursor) dom.overlay.style.cursor = cursor;
        if (dom.overlay.title !== title) dom.overlay.title = title;
    }

    function startHandle(h, p, e) {
        dom.overlay.focus({ preventScroll: true });
        beginGesture(h.type, p, dom.overlay, e);
        var g = gesture;
        g.handle = h;
        g.offset = g.target = 0;
        if (h.type === "scale") {
            g.min = h.row.min; g.max = h.row.max;
            var precision = Math.max.apply(null, h.row.group.shown.map(function (ch) { return ch.step ? 0 : ch.decimals; }));
            g.floor = Math.min(g.max - g.min, Math.max(Math.pow(10, -precision), (g.max - g.min) * 1e-5));
        }
        if (h.type === "cursor") g.pairStart = Object.assign({}, cursors);
        setPointer(h);
    }

    function moveCursors(g, x) {
        var start = g.pairStart, key = g.handle.key, win = g.win;
        var shift = (x - g.x) * span(win) / g.geo.w;
        // A clipped head starts at the edge under the pointer, even after LIVE has moved on.
        if (key !== "bridge") shift += clamp(start[key], win.start, win.end) - start[key];
        if (!start.linked) {
            cursors[key] = Math.round(clamp(start[key] + shift, win.start, win.end));
            return;
        }

        // Apply one integer offset to both original times. When zoomed closer than
        // the interval, constrain the pair to the dataset instead of shortening it.
        var lo = Math.min(start.a, start.b), hi = Math.max(start.a, start.b);
        var bounds = hi - lo <= Math.floor(win.end) - Math.ceil(win.start) ? win : g.domain;
        var min = Math.ceil(bounds.start - lo), max = Math.floor(bounds.end - hi);
        if (min > max) return;
        var delta = clamp(Math.round(shift), min, max);
        cursors.a = start.a + delta;
        cursors.b = start.b + delta;
    }

    function dragHandle(g, p) {
        var h = g.handle;
        if (h.type === "cursor") {
            moveCursors(g, p.x);
            requestDraw(false);
            return;
        }
        var offset = h.type === "scale" ? g.y - p.y : p.x - g.x;
        if (!g.moved && Math.abs(offset) < 2) return;
        if (!g.moved) {
            startMove();
            if (h.row) {
                h.row.group.state.locked = true;
                refreshTraces();
            }
        }
        g.target = offset;
        requestDraw(true);
    }

    function advanceHandle(g, dt, final) {
        if (!g || !g.handle || !g.moved) return false;
        var h = g.handle;
        var done = final || reducedMotion || Math.abs(g.target - g.offset) < 0.05;
        g.offset = done ? g.target : g.offset + (g.target - g.offset) * (1 - Math.exp(-dt / 25));
        if (h.type === "time") {
            var shift = g.offset / g.geo.w * span(g.win), min = Math.min(span(g.win), minSpan(g.domain));
            var first = g.win.start, last = g.win.end;
            if (h.edge === "start") first = clamp(first + shift, g.domain.start, last - min);
            else last = clamp(last + shift, first + min, g.domain.end);
            var changed = !view;
            view = { start: first, end: last };
            if (changed) syncControls();
        } else {
            var st = h.row.group.state;
            var dy = clamp(g.offset / Math.max(12, h.row.height), -100, 100) * (g.max - g.min);
            if (h.edge === "max") st.max = Math.max(g.min + g.floor, g.max + dy);
            else st.min = Math.min(g.max - g.floor, g.min + dy);
        }
        return !done;
    }

    function resetHandle(h) {
        if (h.type === "cursor" || (h.type === "time" ? !view : !h.row.group.state.locked)) return;
        remember(snapshot());
        var axes = Object.create(null);
        if (h.type === "time") view = null;
        else {
            var st = h.row.group.state;
            axes[h.row.group.key] = { min: st.min, max: st.max };
            st.locked = false;
        }
        if (!reducedMotion) resetMotion = { start: performance.now(), win: scene.win, axes: axes };
        refreshTraces();
    }

    // A drag that returns to the starting point is still a drag.
    function trackAlarmTap(g, p) {
        if (g.band && Math.hypot(p.x - g.x, p.y - g.y) >= g.tapSlop) g.band = null;
    }

    function plotDown(e) {
        if (e.button !== 0 || !scene) return;
        var p = pointAt(e, dom.overlay);
        if (gesture && gesture.handle) return;
        var band = null, inPlot = inside(p, scene.geo);
        if (!gesture) {
            closeAlarmPanel();
            var h = handleAt(p);
            band = alarmAt(p);
            if (h && !(band && (!band.kind || p.y <= scene.geo.y + 6))) {
                startHandle(h, p, e);
                return;
            }
        } else gesture.band = null;
        if (!inPlot && !band) return;
        if (e.pointerType === "touch") {
            if (touches.size >= 2) return;
            touches.set(e.pointerId, p);
            if (gesture && touches.size === 2) {
                dom.overlay.setPointerCapture(e.pointerId);
                gesture.type = "pinch";
                gesture.pair = pinchMetrics();
                gesture.win = view || scene.win;
                return;
            }
        }
        if (gesture) return;
        dom.overlay.focus({ preventScroll: true });
        var type = e.shiftKey || mouseMode === "zoom" ? "zoom" : "pan";
        beginGesture(inPlot ? type : "alarm", p, dom.overlay, e);
        gesture.band = band;
        gesture.tapSlop = e.pointerType === "touch" ? 7 : 4;
    }

    function plotMove(e) {
        var p = pointAt(e, dom.overlay), g = gesture;
        if (g && g.id === e.pointerId) trackAlarmTap(g, p);
        if (!g) {
            if (rangeOpen) return;
            hover = p;
            setPointer(handleAt(p), alarmAt(p));
            requestDraw(false);
        } else if (g.handle && g.id === e.pointerId) dragHandle(g, p);
        else if (g.type === "pinch" && touches.has(e.pointerId)) {
            touches.set(e.pointerId, p);
            var pair = pinchMetrics();
            startMove();
            detach(zoomAt(g.win, g.domain, g.geo, g.pair.x, g.pair.distance / pair.distance, pair.x));
        } else if (g.id === e.pointerId && g.type === "pan") pan(g, p);
        else if (g.id === e.pointerId && g.type === "zoom") {
            g.current = clamp(p.x, g.geo.x, g.geo.x + g.geo.w);
            g.currentY = clamp(p.y, g.geo.y, g.geo.y + g.geo.h);
            requestDraw(false);
        }
    }

    function plotUp(e) {
        var g = gesture;
        if (!g || g.el !== dom.overlay || (e.pointerId !== g.id && !touches.has(e.pointerId))) return;
        var p = pointAt(e, dom.overlay);
        trackAlarmTap(g, p);
        if (g.handle) {
            if (g.moved || p.x !== g.x || p.y !== g.y) dragHandle(g, p);
            advanceHandle(g, 0, true);
        } else if (g.type === "zoom") {
            var x = clamp(p.x, g.geo.x, g.geo.x + g.geo.w);
            g.currentY = clamp(p.y, g.geo.y, g.geo.y + g.geo.h);
            if (Math.abs(x - g.x) >= 8) {
                var unit = span(g.win) / g.geo.w;
                remember(g.before);
                applyZoomBand(g);
                detach(bounded(g.win.start + (Math.min(x, g.x) - g.geo.x) * unit, Math.abs(x - g.x) * unit, g.domain));
            }
        }
        finishGesture();
        if (g.band && !g.moved && alarmAt(p) === g.band) openAlarm(g.band, g.x, g.y);
    }

    function wheelZoom(e) {
        if (!scene || gesture || !e.deltaY) return;
        var p = pointAt(e, dom.overlay);
        if (!inside(p, scene.geo)) return;
        e.preventDefault();
        var delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1);
        var factor = Math.exp(clamp(delta * (e.ctrlKey ? 0.01 : 0.002), -1, 1));
        var win = view || scene.win;
        var next = zoomAt(win, timeline(), scene.geo, p.x, factor, p.x);
        if (next.start === win.start && next.end === win.end) return;
        var now = performance.now();
        if (now - wheelAt > 280) remember(snapshot());
        wheelAt = now;
        hover = p;
        dom.overlay.focus({ preventScroll: true });
        detach(next);
    }

    function miniDown(e) {
        if (!scene || gesture || e.button !== 0) return;
        var p = pointAt(e, dom.mini), domain = timeline(), win = scene.win;
        var l = (win.start - domain.start) / span(domain) * miniWidth;
        var r = (win.end - domain.start) / span(domain) * miniWidth;
        var type = "slide";
        if (Math.abs(p.x - l) <= 8 && p.x < (l + r) / 2) type = "left";
        else if (Math.abs(p.x - r) <= 8 && p.x > (l + r) / 2) type = "right";
        dom.overlay.focus({ preventScroll: true });
        beginGesture(type, p, dom.mini, e);
        if (type === "slide" && (p.x < l || p.x > r)) {
            gesture.x = (l + r) / 2;
            miniMove(e);
        }
    }

    function miniMove(e) {
        var g = gesture;
        if (!g || g.el !== dom.mini || e.pointerId !== g.id) return;
        var dx = pointAt(e, dom.mini).x - g.x;
        if (!g.moved && Math.abs(dx) < 1) return;
        var dt = dx * span(g.domain) / miniWidth, min = minSpan(g.domain);
        var start = g.win.start, end = g.win.end;
        startMove();
        if (g.type === "left") start = clamp(start + dt, g.domain.start, end - min);
        else if (g.type === "right") end = clamp(end + dt, start + min, g.domain.end);
        else { start += dt; end += dt; }
        detach(bounded(start, end - start, g.domain));
    }

    function handleAction(e) {
        var btn = e.target.closest("button");
        if (!btn) return;
        var data = btn.dataset, st, id;
        if (data.action === "range") {
            if (rangeOpen) closeRange(true);
            else showRange(ranges.indexOf(rangeSec));
            return;
        }
        if (data.related) { plotRelated(data.related); return; }
        if (data.range) { rangeSec = Number(data.range); clearNavigation(); return; }
        if (data.channel) {
            toggleTrackedId(data.channel);
            return;
        }
        if (data.remove) { toggleTrackedId(data.remove); return; }
        if (data.lock) {
            remember(snapshot());
            wheelAt = -Infinity;
            st = unitState(data.lock);
            st.locked = !st.locked;
            refreshTraces();
            return;
        }
        if (data.unit) {
            if (e.shiftKey) groups.forEach(function (g) { g.state.hidden = g.key !== data.unit; });
            else {
                st = unitState(data.unit);
                st.hidden = !st.hidden;
            }
            refreshTraces();
            return;
        }
        if (data.eye) {
            id = data.eye;
            if (e.shiftKey) isolateChannel(id);
            else {
                st = unitState(getUnitKey(channelCatalog[id]));
                mutedIds[id] = !st.hidden && !mutedIds[id];
                st.hidden = false;
                refreshTraces();
            }
            return;
        }
        switch (data.action) {
        case "clear": clearHistory(); break;
        case "previous": case "next": changePage(data.action); break;
        case "cursors": toggleCursors(); break;
        case "link":
            if (!cursors) break;
            if (gesture) cancelGesture();
            cursors.linked = !cursors.linked;
            scheduleSave();
            syncCursorLink();
            requestDraw(false);
            break;
        case "dismiss": closeAlarmPanel(); dom.overlay.focus({ preventScroll: true }); break;
        case "alarms":
            closeAlarmPanel();
            var tab = document.getElementById("scd-tab-alarms");
            if (!isReplay && tab) tab.click();
            break;
        case "traces": setDrawer(!drawerOpen); break;
        case "close": setDrawer(false); dom.traces.focus(); break;
        case "add":
            setAdding(!adding);
            if (adding) dom.search.focus();
            break;
        case "pan": case "zoom": mouseMode = data.action; syncControls(); break;
        case "undo": undo(); break;
        case "reset": resetView(); break;
        case "live": case "back": backLive(); break;
        case "mode":
            layoutMode = layoutMode === "lanes" ? "multiaxis" : "lanes";
            syncControls();
            invalidateData();
            break;
        case "pause":
            if (isFrozen) { backLive(); break; }
            frozenEnd = timeline().end;
            frozenCadence = liveCadence;
            frozenSlice = livePoints.slice();
            frozenBands = liveBands.map(function (band) { return Object.assign({}, band); });
            isFrozen = true;
            sourceChanged();
            resetMotion = null;
            syncControls();
            invalidateData();
            break;
        case "png": exportRetinaPng(); break;
        }
    }

    function onKey(e) {
        if (!inView || document.hidden || !width || e.defaultPrevented || e.isComposing) return;
        var shell = global.ClivetShell, modbus = global.ClivetModbus;
        if ((shell && shell.modal && shell.modal.isOpen && shell.modal.isOpen()) ||
            (modbus && modbus.isAnyModalOpen && modbus.isAnyModalOpen()) ||
            document.querySelector('#scd-cmd-panel.is-open[aria-modal="true"]') ||
            e.target.closest('#scd-cmd-panel, #scd-cmd-edge-tab, [aria-modal="true"]')) return;
        if (rangeKey(e)) return;
        if (e.key === "Escape" && gesture) { e.preventDefault(); cancelGesture(); return; }
        if (e.key === "Escape" && alarmPanel) {
            e.preventDefault();
            closeAlarmPanel();
            dom.overlay.focus({ preventScroll: true });
            requestDraw(false);
            return;
        }
        if (e.key.toLowerCase() === "c" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey &&
            !e.target.matches("input,textarea,select") && !e.target.isContentEditable &&
            (e.target === document.body || rootEl.contains(e.target) || e.target.closest("#scd-tab-trend,#scd-tab-cockpit"))) {
            e.preventDefault();
            toggleCursors();
            return;
        }
        if (!rootEl.contains(e.target) && !(e.target === document.body && (adding || rootEl.matches(":hover")))) return;
        if (e.key === "Escape" && drawerOpen && (adding || !wideHost || dom.drawer.contains(e.target))) {
            e.preventDefault();
            if (adding) { setAdding(false); dom.add.focus(); }
            else { setDrawer(false); dom.traces.focus(); }
        }
        if (e.target.matches("input,textarea,select") || e.target.isContentEditable) return;
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "z" && history.length) {
            e.preventDefault();
            undo();
        }
    }

    function bindTrendEvents() {
        rootEl.addEventListener("click", handleAction);
        dom.menu.addEventListener("click", function (event) {
            if (!event.target.closest("[data-range]")) return;
            closeRange(true);
            handleAction(event);
            if (!dom.range.getClientRects().length) dom.ranges.querySelector('[aria-pressed="true"]').focus();
        });
        function outsideMenu(event) {
            if (rangeOpen && !dom.menu.contains(event.target) && !dom.range.contains(event.target)) closeRange(false);
        }
        document.addEventListener("pointerdown", outsideMenu, true);
        document.addEventListener("click", outsideMenu, true);
        global.addEventListener("scroll", function () { closeRange(true); });
        document.addEventListener("focusin", outsideMenu, true);
        document.addEventListener("scroll", function (event) {
            if (event.target !== dom.menu) closeRange(true);
        }, true);
        global.addEventListener("blur", function () { closeRange(false); });
        if (global.visualViewport) {
            global.visualViewport.addEventListener("resize", function () { closeRange(true); });
            global.visualViewport.addEventListener("scroll", function () { closeRange(true); });
        }
        dom.search.oninput = function () { setAdding(!!dom.search.value || adding); };
        dom.search.onkeydown = function (e) {
            if (!adding || e.key !== "Enter" || e.isComposing || e.repeat) return;
            e.preventDefault();
            var first = dom.options.querySelector('[data-channel][aria-pressed="false"]');
            if (first) first.click();
        };
        function highlight(e) {
            var row = e.target.closest("[data-trace]");
            setFocus(row && !mutedIds[row.dataset.trace] && !unitState(getUnitKey(channelCatalog[row.dataset.trace])).hidden
                ? row.dataset.trace : null);
        }
        dom.list.onpointerover = highlight;
        dom.list.onpointerleave = function () { setFocus(null); };
        dom.list.addEventListener("focusin", highlight);
        dom.list.addEventListener("focusout", function () { setFocus(null); });
        document.addEventListener("keydown", onKey, true);
        document.addEventListener("pointerdown", function (e) {
            if (alarmPanel && !dom.hud.contains(e.target) && e.target !== dom.overlay) closeAlarmPanel();
            if (drawerOpen && !wideHost && !dom.drawer.contains(e.target) && !dom.traces.contains(e.target)) setDrawer(false);
        }, true);
        dom.overlay.onpointerdown = plotDown;
        dom.overlay.onpointermove = plotMove;
        dom.overlay.onpointerup = plotUp;
        dom.overlay.onpointerleave = function () {
            hover = null;
            if (!gesture) setPointer(null);
            requestDraw(false);
        };
        dom.overlay.ondblclick = function (e) {
            var p = pointAt(e, dom.overlay), h = handleAt(p);
            if (h) resetHandle(h);
            else if (scene && !alarmAt(p) && inside(p, scene.geo)) resetView();
        };
        dom.overlay.addEventListener("wheel", wheelZoom, { passive: false });
        dom.mini.onpointerdown = miniDown;
        dom.mini.onpointermove = miniMove;
        dom.mini.onpointerup = function (e) { if (gesture && gesture.id === e.pointerId) finishGesture(); };
        dom.mini.onpointercancel = dom.overlay.onpointercancel = cancelGesture;
        dom.mini.onlostpointercapture = dom.overlay.onlostpointercapture = function (e) {
            if (gesture && gesture.id === e.pointerId) cancelGesture();
        };
    }

    /* Public API. Both hosts own the same shell and observers. */
    function init(options) {
        var opts = options || {};
        cfg = opts.config || null;
        onSeriesChange = typeof opts.onSeriesChange === "function" ? opts.onSeriesChange : null;
        onReplayChange = typeof opts.onReplayChange === "function" ? opts.onReplayChange : null;
        var defaults = cfg && cfg.protocol && cfg.protocol.defaults;
        var poll = Number(defaults && defaults.pollIntervalMs);
        liveCadence = Number.isFinite(poll) && poll > 0 ? poll : 1000;
        pollMs = liveCadence;
        readTheme();
        rebuildChannelCatalog();
        initDefaultTrackedIds();
        if (!rootEl) buildShellDom();
        syncLabels();
        sourceChanged();
        refreshTraces();
        setDrawer(false);
        if (opts.hostEl) reparent(opts.hostEl);
        return ClivetScadaTrend;
    }

    function reparent(targetHostEl) {
        var host = typeof targetHostEl === "string" ? document.getElementById(targetHostEl) : targetHostEl;
        if (!host || !rootEl) return;
        if (rootEl.parentNode !== host) {
            suspend();
            host.replaceChildren(rootEl);
            if (host.id === "scd-cockpit-trend-host") setDrawer(false);
        }
        resizeCanvases();
    }

    function sourceChanged() {
        closeAlarmPanel();
        syncAlarms(false);
        measurements = null;
        statsBlocks.clear();
        syncMini();
    }

    function syncMini() {
        var hide = getSourcePoints().length < 2 && !periods().length;
        if (dom.miniWrap.hidden !== hide) {
            dom.miniWrap.hidden = hide;
            resizeCanvases();
        }
    }

    function pushLiveSample(ts, regValues, derivedValues) {
        if (!journal.writable()) return;
        var wall = new Date(ts == null ? Date.now() : ts).getTime(), mono = performance.now();
        if (!timeOK(wall)) return;
        var tail = livePoints[livePoints.length - 1], open, stamp = wall + shift;
        var elapsed = Math.max(1, Math.round(mono - lastMonotonic));
        if (tail && stamp <= tail.ts) {
            stamp = tail.ts + elapsed;
            shift = stamp - wall;
            if (!ongoing(liveBands)) interrupt("comm_gap", "trendClock", stamp);
        } else if (tail && stamp - tail.ts > 3 * Math.max(pollMs, liveCadence) &&
            Math.abs(stamp - tail.ts - elapsed) > 5000 && !ongoing(liveBands)) {
            interrupt("comm_gap", "trendClock", stamp);
        }
        lastMonotonic = mono;
        var merged = Object.assign(Object.create(null), regValues, derivedValues);
        var point = { ts: stamp, values: merged };
        if (tail && stamp > tail.ts && !ongoing(liveBands) && stamp - tail.ts > 3 * Math.max(pollMs, liveCadence)) {
            var serial = busMode === "live";
            interrupt(serial ? "comm_lost" : "comm_gap", serial ? "trendSilence" : "trendMissing",
                tail.ts + 3 * Math.max(pollMs, liveCadence));
        }
        open = ongoing(liveBands);
        var ops = [];
        if (open) {
            stamp = point.ts = Math.max(stamp, open.start);
            open.end = stamp;
            open.detected = Math.min(open.detected, stamp);
            point.breakBefore = true;
            ops.push(saveBand(open));
        }
        lastPoll = stamp;
        livePoints.push(point);
        ops.push(["points", [cfg.systemId, ++seq], point]);
        if (seq > MAX_LIVE_POINTS && journal.state() === "writer") {
            ops.push(["points", journal.range([], 0, seq - MAX_LIVE_POINTS)]);
        }
        if (livePoints.length > MAX_LIVE_POINTS) {
            livePoints.shift();
            while (liveBands.length && liveBands[0].end != null && liveBands[0].end <= livePoints[0].ts) {
                if (alarmPanel && alarmPanel.band === liveBands[0]) closeAlarmPanel();
                ops.push(["bands", [cfg.systemId, liveBands.shift().start]]);
                bandVersion++;
            }
        }
        ops.push(head());
        journal.write(ops);
        if (livePoints.length === 1) syncControls();
        // Keep the timeout local to the current polling rate, even after a
        // change from a slow serial configuration or a previous demo session.
        liveCadence = Math.max(pollMs, cadence(livePoints.slice(-21), pollMs));
        armWatchdog();
        if (!isReplay && !isFrozen && rootEl) {
            if (view && view.start < livePoints[0].ts) view = bounded(view.start, span(view), timeline());
            if (open) syncControls();
            syncAlarms(true);
            statsBlocks.clear();
            measurements = null;
            syncMini();
            invalidateData();
        }
    }

    function isolateChannel(id) {
        if (!channelCatalog[id]) return;
        if (!trackedIds.includes(id)) toggleTrackedId(id);
        trackedIds.forEach(function (other) { mutedIds[other] = other !== id; });
        unitState(getUnitKey(channelCatalog[id])).hidden = false;
        refreshTraces();
    }

    function toggleTrackedId(id) {
        if (!channelCatalog[id]) return false;
        var idx = trackedIds.indexOf(id);
        if (idx !== -1) trackedIds.splice(idx, 1);
        else {
            trackedIds.push(id);
            unitState(getUnitKey(channelCatalog[id])).hidden = false;
        }
        delete mutedIds[id];
        refreshTraces();
        if (onSeriesChange) onSeriesChange(trackedIds.slice());
        return trackedIds.includes(id);
    }

    function switchSource() {
        disarmClear();
        mutedIds = Object.create(null);
        unitStates = Object.create(null);
        rangeSec = isReplay ? 0 : 300;
        frozenSlice = null;
        frozenBands = [];
        isFrozen = false;
        rebuildChannelCatalog();
        if (isReplay) {
            var channels = replayDataset.channels || [];
            trackedIds = channels.filter(function (c) { return !c.isBitmap && channelCatalog[c.id]; })
                .slice(0, 8).map(function (c) { return c.id; });
            if (!trackedIds.length) trackedIds = Object.keys(replayDataset.points[0].values).filter(function (id) {
                return !!channelCatalog[id];
            }).slice(0, 8);
        }
        setAdding(false);
        cursors = null;
        clearNavigation();
        sourceChanged();
        refreshTraces();
    }

    function loadReplayDataset(dataset, sameFile) {
        if (!dataset || !Array.isArray(dataset.points) || !dataset.points.length) return false;
        // Keep caller-owned CSV records intact. Time-based search requires sorted points.
        var points = dataset.points.filter(function (pt) {
            return pt && pt.values && Number.isFinite(pt.ts) && Math.abs(pt.ts) <= 8640000000000000;
        });
        if (!points.length) return false;
        points.sort(function (a, b) { return a.ts - b.ts; });
        flushSource();
        if (!isReplay) {
            savedLive = Object.assign(analysisState(), { history: history, frozenSlice: frozenSlice,
                frozenBands: frozenBands, frozenCadence: frozenCadence });
        }
        replayDataset = Object.assign({}, dataset, { points: points });
        isReplay = true;
        var defaults = cfg && cfg.protocol && cfg.protocol.defaults;
        replayCadence = cadence(points, Number(defaults && defaults.pollIntervalMs) || 1000);
        replayBands = [];
        for (var i = 1; i < points.length; i++) {
            if (points[i].ts - points[i - 1].ts <= gapLimit()) continue;
            replayBands.push({ kind: "comm_gap", cause: "trendReplayGap", start: points[i - 1].ts, end: points[i].ts });
            points[i] = Object.assign({}, points[i], { breakBefore: true });
        }
        if (sameFile) {
            cursors = null;
            clearNavigation();
            sourceChanged();
            refreshTraces();
        } else switchSource();
        if (onReplayChange) onReplayChange({ active: true, dataset: dataset });
        return true;
    }

    function exitReplayMode() {
        if (!isReplay) return;
        flushSource();
        finishGesture();
        isReplay = false;
        replayDataset = null;
        replayBands = [];
        var saved = savedLive;
        savedLive = null;
        trackedIds = saved.trackedIds;
        mutedIds = saved.mutedIds;
        unitStates = saved.unitStates;
        layoutMode = saved.layoutMode;
        rangeSec = saved.rangeSec;
        mouseMode = saved.mouseMode;
        cursors = saved.cursors;
        view = saved.view;
        history = saved.history;
        isFrozen = saved.frozenEnd !== null;
        frozenEnd = saved.frozenEnd || 0;
        frozenCadence = saved.frozenCadence;
        frozenSlice = saved.frozenSlice;
        frozenBands = saved.frozenBands;
        hover = resetMotion = null;
        rebuildChannelCatalog();
        setAdding(false);
        sourceChanged();
        refreshTraces();
        persist();
        if (onReplayChange) onReplayChange({ active: false, dataset: null });
    }

    function getSparklinePoints(channelId, maxSamples) {
        var pts = livePoints;
        var limit = maxSamples || 60;
        var out = [];
        var start = Math.max(0, pts.length - limit);
        for (var i = start; i < pts.length; i++) {
            var v = pts[i].values[channelId];
            if (v !== null && v !== undefined && Number.isFinite(v)) out.push(v);
        }
        return out;
    }

    function syncLanguage() {
        if (!rootEl) return;
        rebuildChannelCatalog();
        syncLabels();
        refreshTraces();
        setPointer(gesture && gesture.handle || (hover && handleAt(hover)));
        resizeCanvases();
    }

    function syncTheme() {
        if (!rootEl) return;
        readTheme();
        refreshTraces();
    }

    var ClivetScadaTrend = Object.freeze({
        init: init,
        hydrate: hydrate, ready: ready, persist: persist,
        leave: function () { clearTimeout(watchdog); busMode = "disconnected"; },
        reparent: reparent,
        pushLiveSample: pushLiveSample,
        setConnection: setConnection,
        setPollSettings: setPollSettings,
        pollFailed: pollFailed,
        toggleTrackedId: toggleTrackedId,
        isolateChannel: isolateChannel,
        isTracked: function (id) { return trackedIds.indexOf(id) !== -1; },
        getTrackedIds: function () { return trackedIds.slice(); },
        loadReplayDataset: loadReplayDataset,
        exitReplayMode: exitReplayMode,
        isReplayMode: function () { return isReplay; },
        getSparklinePoints: getSparklinePoints,
        syncLanguage: syncLanguage,
        syncTheme: syncTheme,
        redraw: function () { resizeCanvases(); }
    });

    global.ClivetScadaTrend = ClivetScadaTrend;
})(typeof window !== "undefined" ? window : globalThis);
