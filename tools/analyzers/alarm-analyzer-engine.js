/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — ALARM SNAPSHOT ANALYZER COMPUTATIONAL & PDF ENGINE
 * File: tools/analyzers/alarm-analyzer-engine.js
 * 100% Offline, file:// + https:// Compatible, Zero-CDN, Classic IIFE
 * CSP-Resilient Dual-Mode Parser (In-Memory Blob Worker + Time-Sliced Fallback)
 * Exposes: window.ClivetAlarmEngine (frozen)
 * ============================================================================ */

(function (global) {
    "use strict";

    /* ========================================================================
     * 1. DEFAULT CONFIGURATION & LEGACY SCHEMA MIGRATION
     * ======================================================================== */
    var DEFAULT_ANALYZER_CONFIG = Object.freeze({
        maxInsights: 4,
        maxSummaryCards: 5,
        burstDetection: Object.freeze({ windowMinutes: 60, minOccurrences: 5 }),
        mixedBurstDetection: Object.freeze({ windowMinutes: 60, minEvents: 5, maxReported: 5 }),
        timeCluster: Object.freeze({ windowHours: 4, thresholdPercent: 60, minOccurrences: 3 }),
        cyclicDetection: Object.freeze({ windowMinutes: 30, minOccurrences: 3, minDaysSpan: 2 }),
        patternUrgency: Object.freeze({
            burst: "high",
            mixedBurst: "high",
            cyclic: "medium",
            timeCluster: "info"
        })
    });

    function clampInt(val, min, max, fallback) {
        var n = parseInt(val, 10);
        if (!Number.isFinite(n)) return fallback;
        return Math.max(min, Math.min(max, n));
    }

    function createDefaultConfig() {
        return {
            maxInsights: DEFAULT_ANALYZER_CONFIG.maxInsights,
            maxSummaryCards: DEFAULT_ANALYZER_CONFIG.maxSummaryCards,
            burstDetection: {
                windowMinutes: DEFAULT_ANALYZER_CONFIG.burstDetection.windowMinutes,
                minOccurrences: DEFAULT_ANALYZER_CONFIG.burstDetection.minOccurrences
            },
            mixedBurstDetection: {
                windowMinutes: DEFAULT_ANALYZER_CONFIG.mixedBurstDetection.windowMinutes,
                minEvents: DEFAULT_ANALYZER_CONFIG.mixedBurstDetection.minEvents,
                maxReported: DEFAULT_ANALYZER_CONFIG.mixedBurstDetection.maxReported
            },
            timeCluster: {
                windowHours: DEFAULT_ANALYZER_CONFIG.timeCluster.windowHours,
                thresholdPercent: DEFAULT_ANALYZER_CONFIG.timeCluster.thresholdPercent,
                minOccurrences: DEFAULT_ANALYZER_CONFIG.timeCluster.minOccurrences
            },
            cyclicDetection: {
                windowMinutes: DEFAULT_ANALYZER_CONFIG.cyclicDetection.windowMinutes,
                minOccurrences: DEFAULT_ANALYZER_CONFIG.cyclicDetection.minOccurrences,
                minDaysSpan: DEFAULT_ANALYZER_CONFIG.cyclicDetection.minDaysSpan
            },
            patternUrgency: {
                burst: DEFAULT_ANALYZER_CONFIG.patternUrgency.burst,
                mixedBurst: DEFAULT_ANALYZER_CONFIG.patternUrgency.mixedBurst,
                cyclic: DEFAULT_ANALYZER_CONFIG.patternUrgency.cyclic,
                timeCluster: DEFAULT_ANALYZER_CONFIG.patternUrgency.timeCluster
            }
        };
    }

    function mergeSavedConfig(rawJson) {
        var cfg = createDefaultConfig();
        if (!rawJson) return cfg;
        try {
            var parsed = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
            if (!parsed || typeof parsed !== "object") return cfg;

            if (parsed.burstDetection && typeof parsed.burstDetection === "object") {
                var bw = parsed.burstDetection.windowMinutes !== undefined
                    ? parsed.burstDetection.windowMinutes
                    : (parsed.burstDetection.timeframeHours ? parsed.burstDetection.timeframeHours * 60 : cfg.burstDetection.windowMinutes);
                cfg.burstDetection.windowMinutes = clampInt(bw, 5, 1440, cfg.burstDetection.windowMinutes);
                cfg.burstDetection.minOccurrences = clampInt(parsed.burstDetection.minOccurrences, 2, 100, cfg.burstDetection.minOccurrences);
            }

            if (parsed.mixedBurstDetection && typeof parsed.mixedBurstDetection === "object") {
                cfg.mixedBurstDetection.windowMinutes = clampInt(parsed.mixedBurstDetection.windowMinutes, 5, 1440, cfg.mixedBurstDetection.windowMinutes);
                cfg.mixedBurstDetection.minEvents = clampInt(parsed.mixedBurstDetection.minEvents, 3, 200, cfg.mixedBurstDetection.minEvents);
            }

            if (parsed.cyclicDetection && typeof parsed.cyclicDetection === "object") {
                cfg.cyclicDetection.windowMinutes = clampInt(parsed.cyclicDetection.windowMinutes, 5, 120, cfg.cyclicDetection.windowMinutes);
                cfg.cyclicDetection.minDaysSpan = clampInt(parsed.cyclicDetection.minDaysSpan, 2, 30, cfg.cyclicDetection.minDaysSpan);
            }

            if (parsed.timeCluster && typeof parsed.timeCluster === "object") {
                cfg.timeCluster.windowHours = clampInt(parsed.timeCluster.windowHours, 1, 12, cfg.timeCluster.windowHours);
                cfg.timeCluster.thresholdPercent = clampInt(parsed.timeCluster.thresholdPercent, 30, 95, cfg.timeCluster.thresholdPercent);
            }
        } catch (e) {
            return createDefaultConfig();
        }
        return cfg;
    }

    function isConfigDirty(cfg) {
        var d = DEFAULT_ANALYZER_CONFIG;
        return Boolean(
            cfg.burstDetection.windowMinutes !== d.burstDetection.windowMinutes ||
            cfg.burstDetection.minOccurrences !== d.burstDetection.minOccurrences ||
            cfg.mixedBurstDetection.windowMinutes !== d.mixedBurstDetection.windowMinutes ||
            cfg.mixedBurstDetection.minEvents !== d.mixedBurstDetection.minEvents ||
            cfg.cyclicDetection.windowMinutes !== d.cyclicDetection.windowMinutes ||
            cfg.cyclicDetection.minDaysSpan !== d.cyclicDetection.minDaysSpan ||
            cfg.timeCluster.windowHours !== d.timeCluster.windowHours ||
            cfg.timeCluster.thresholdPercent !== d.timeCluster.thresholdPercent
        );
    }

    /* ========================================================================
     * 2. UNIFIED TEXT SANITIZATION, DETERMINISTIC DATE PARSER & CATEGORY SORT
     * ======================================================================== */
    function escapeHtml(str) {
        if (global.ClivetShell && global.ClivetShell.util && typeof global.ClivetShell.util.escapeHtml === "function") {
            return global.ClivetShell.util.escapeHtml(str);
        }
        return String(str === null || str === undefined ? "" : str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function sanitizeSiemensText(str) {
        if (!str) return str;
        return String(str)
            .replace(/\^\{\\circ\}C/g, "\u00B0C")
            .replace(/\\circ/g, "\u00B0")
            .replace(/\$/g, "")
            .trim();
    }

    var _dateMsCache = new Map();
    var _dateCache = new Map();

    function parseCustomDateMs(dateStr) {
        if (!dateStr || typeof dateStr !== "string") return null;
        if (_dateMsCache.has(dateStr)) return _dateMsCache.get(dateStr);
        var trimmed = dateStr.trim();
        if (!trimmed) {
            _dateMsCache.set(dateStr, null);
            return null;
        }
        var parts = trimmed.split(/\s+/);
        var dateSeg = parts[0].split(".");
        if (dateSeg.length !== 3) {
            _dateMsCache.set(dateStr, null);
            return null;
        }
        if (!/^\d{1,3}$/.test(dateSeg[0]) || !/^\d{1,3}$/.test(dateSeg[1]) || !/^\d{2,4}$/.test(dateSeg[2])) {
            _dateMsCache.set(dateStr, null);
            return null;
        }

        var d = parseInt(dateSeg[0], 10);
        var m = parseInt(dateSeg[1], 10);
        var y = parseInt(dateSeg[2], 10);
        if (dateSeg[2].length === 2) {
            y = y >= 90 ? (1900 + y) : (2000 + y);
        }
        if (!Number.isFinite(d) || !Number.isFinite(m) || !Number.isFinite(y)) {
            _dateMsCache.set(dateStr, null);
            return null;
        }
        if (y < 1990 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) {
            _dateMsCache.set(dateStr, null);
            return null;
        }

        var hh = 0;
        var mm = 0;
        var ss = 0;
        if (parts[1]) {
            var timeSeg = parts[1].split(":");
            if (timeSeg.length < 2 || timeSeg.length > 3) {
                _dateMsCache.set(dateStr, null);
                return null;
            }
            if (!/^\d{1,3}$/.test(timeSeg[0]) || !/^\d{1,3}$/.test(timeSeg[1]) || (timeSeg.length === 3 && !/^\d{1,3}$/.test(timeSeg[2]))) {
                _dateMsCache.set(dateStr, null);
                return null;
            }
            hh = parseInt(timeSeg[0], 10);
            mm = parseInt(timeSeg[1], 10);
            ss = timeSeg.length === 3 ? parseInt(timeSeg[2], 10) : 0;
            if (!Number.isFinite(hh) || !Number.isFinite(mm) || !Number.isFinite(ss)) {
                _dateMsCache.set(dateStr, null);
                return null;
            }
            if (hh < 0 || hh > 23 || mm < 0 || mm > 59 || ss < 0 || ss > 59) {
                _dateMsCache.set(dateStr, null);
                return null;
            }
        }

        var dt = new Date(y, m - 1, d, hh, mm, ss, 0);
        if (
            dt.getFullYear() !== y ||
            dt.getMonth() !== m - 1 ||
            dt.getDate() !== d ||
            dt.getHours() !== hh ||
            dt.getMinutes() !== mm ||
            dt.getSeconds() !== ss
        ) {
            _dateMsCache.set(dateStr, null);
            return null;
        }
        var ms = dt.getTime();
        _dateMsCache.set(dateStr, ms);
        return ms;
    }

    function parseCustomDate(dateStr) {
        if (_dateCache.has(dateStr)) return _dateCache.get(dateStr);
        var ms = parseCustomDateMs(dateStr);
        var dt = ms !== null ? new Date(ms) : null;
        _dateCache.set(dateStr, dt);
        return dt;
    }

    function compareDateStringsDesc(a, b) {
        var msA = parseCustomDateMs(a);
        var msB = parseCustomDateMs(b);
        if (msA !== null && msB !== null) return msB - msA;
        if (msA !== null) return -1;
        if (msB !== null) return 1;
        return 0;
    }

    function clearDateCache() {
        _dateMsCache.clear();
        _dateCache.clear();
    }

    var CATEGORY_WEIGHTS = Object.freeze({
        cat_general: 1,
        cat_circ1: 2,
        cat_circ2: 3,
        cat_unlabeled: 5
    });

    function sortCategories(catA, catB) {
        var wA = Object.prototype.hasOwnProperty.call(CATEGORY_WEIGHTS, catA) ? CATEGORY_WEIGHTS[catA] : 4;
        var wB = Object.prototype.hasOwnProperty.call(CATEGORY_WEIGHTS, catB) ? CATEGORY_WEIGHTS[catB] : 4;
        if (wA !== wB) return wA - wB;
        return String(catA).localeCompare(String(catB));
    }

    var PARAM_REG_ID_RE = /^S[0-9A-F]{3,5}$/i;
    var PARAM_TIME_OR_COLON_RE = /\b\d{1,2}:\d{2}(?::\d{2})?\b|:/g;
    var PARAM_TAIL_NUM_RE = /^(.+?)\s+((?:\d{1,2}:\d{2}(?::\d{2})?)|[+-]?(?:\d+(?:[.,]\d+)?(?:[eE][+-]?\d+)?|NaN|NAN)(?:\s*(?:°C|°F|%r\.H\.|%RH|%|bar|Pa|kPa|m3\/h|m³\/h|g\/kg|kW|W|Hz|R\/min|rpm|h|min|s|A|V|K))?)$/;
    var PARAM_TAIL_STATUS_RE = /^(.+?)\s+(ON|OFF|On|Off|OnOn|OffOn|DfrOff|Attivo|Libero|KO|OK|COOL|HEAT|Fault|Passive|Active|Enable|Disable|Idle|Positioned|Positioning|FastClosin|Referencing|FailSafe)$/;

    function findValueColonInRest(rest) {
        var separator = -1;
        var match;
        PARAM_TIME_OR_COLON_RE.lastIndex = 0;
        while ((match = PARAM_TIME_OR_COLON_RE.exec(rest)) !== null) {
            if (match[0] === ":") separator = match.index;
        }
        return separator;
    }

    function parseParamLine(param) {
        var s = String(param === null || param === undefined ? "" : param).trim();
        var firstColon = s.indexOf(":");
        if (firstColon === -1) {
            return { kind: "raw", id: "", name: "", val: s, headKey: "" };
        }
        if (firstColon === 0) {
            return { kind: "unnamed", id: "", name: "\u2014", val: s.substring(1).trim(), headKey: "" };
        }

        var left = s.substring(0, firstColon).trim();
        var rest = s.substring(firstColon + 1).trim();
        var valColon = findValueColonInRest(rest);

        if (valColon !== -1) {
            var pName = rest.substring(0, valColon).trim();
            var pVal = rest.substring(valColon + 1).trim();
            var headKey = pName ? (left + ":" + pName) : left;
            return { kind: "id_name_val", id: left, name: pName, val: pVal, headKey: headKey };
        }

        if (PARAM_REG_ID_RE.test(left)) {
            var tailMatch = PARAM_TAIL_NUM_RE.exec(rest) || PARAM_TAIL_STATUS_RE.exec(rest);
            if (tailMatch) {
                var rName = tailMatch[1].trim();
                var rVal = tailMatch[2].trim();
                return { kind: "reg_split", id: left, name: rName, val: rVal, headKey: left + ":" + rName };
            }
            return { kind: "reg_val", id: left, name: "", val: rest, headKey: left };
        }

        return { kind: "kv", id: "", name: left, val: rest, headKey: left };
    }

    /* ========================================================================
     * 2B. SEMANTIC "FIND & REPLACE" COMPILER (O(1) + SINGLE-PASS SCANNER)
     * ======================================================================== */
    var WORD_CHAR_RE = /[A-Za-z0-9_]/;

    var _semantic = {
        hasActiveEntries: false,
        totalKeys: 0,
        activeLang: "en",
        translatedCount: 0,
        fallbackEnCount: 0,
        exactMap: null,
        lowerMap: null,
        prefixLengths: null,
        scannerRe: null
    };

    function escapeRegExp(str) {
        return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    function getSemanticStats() {
        return Object.freeze({
            hasActiveEntries: _semantic.hasActiveEntries,
            totalKeys: _semantic.totalKeys,
            activeLang: _semantic.activeLang,
            translatedCount: _semantic.translatedCount,
            fallbackEnCount: _semantic.fallbackEnCount
        });
    }

    function compileSemanticDict(dictObj, activeLang) {
        var lang = String(activeLang || getUiLang() || "en").trim().toLowerCase() || "en";
        _semantic.hasActiveEntries = false;
        _semantic.totalKeys = 0;
        _semantic.activeLang = lang;
        _semantic.translatedCount = 0;
        _semantic.fallbackEnCount = 0;
        _semantic.exactMap = null;
        _semantic.lowerMap = null;
        _semantic.prefixLengths = null;
        _semantic.scannerRe = null;

        if (!dictObj || typeof dictObj !== "object" || !dictObj.entries || typeof dictObj.entries !== "object") {
            return getSemanticStats();
        }

        var rawKeys = Object.keys(dictObj.entries);
        if (rawKeys.length === 0) {
            return getSemanticStats();
        }

        var exactMap = new Map();
        var lowerMap = new Map();
        var seenScannerLower = Object.create(null);
        var activeKeys = [];
        var translatedCount = 0;
        var fallbackEnCount = 0;

        for (var i = 0; i < rawKeys.length; i++) {
            var rawKey = String(rawKeys[i] || "").trim();
            if (!rawKey) continue;
            var entry = dictObj.entries[rawKeys[i]];
            if (!entry || typeof entry !== "object") continue;

            var resolved = "";
            var isFallbackEn = false;

            if (typeof entry[lang] === "string" && entry[lang].trim() !== "") {
                resolved = entry[lang].trim();
                isFallbackEn = false;
            } else if (lang !== "en" && typeof entry.en === "string" && entry.en.trim() !== "") {
                resolved = entry.en.trim();
                isFallbackEn = true;
            } else {
                continue;
            }

            if (resolved === rawKey) continue;

            var item = {
                raw: rawKey,
                text: resolved,
                isFallbackEn: isFallbackEn
            };
            exactMap.set(rawKey, item);
            var lowerKey = rawKey.toLowerCase();
            if (!lowerMap.has(lowerKey)) {
                lowerMap.set(lowerKey, item);
            }
            if (!seenScannerLower[lowerKey]) {
                seenScannerLower[lowerKey] = true;
                activeKeys.push(rawKey);
            }
            if (isFallbackEn) fallbackEnCount++;
            else translatedCount++;
        }

        if (activeKeys.length === 0) {
            return getSemanticStats();
        }

        activeKeys.sort(function (a, b) {
            return (b.length - a.length) || a.localeCompare(b);
        });

        var prefixLengths = new Map();
        var patternParts = new Array(activeKeys.length);
        for (var k = 0; k < activeKeys.length; k++) {
            patternParts[k] = escapeRegExp(activeKeys[k]);
            var key = activeKeys[k].toLowerCase();
            var lengths = [];
            for (var len = key.length - 1; len > 0; len--) {
                if (lowerMap.has(key.slice(0, len))) lengths.push(len);
            }
            prefixLengths.set(key, lengths);
        }

        _semantic.hasActiveEntries = true;
        _semantic.totalKeys = exactMap.size;
        _semantic.translatedCount = translatedCount;
        _semantic.fallbackEnCount = fallbackEnCount;
        _semantic.prefixLengths = prefixLengths;
        _semantic.exactMap = exactMap;
        _semantic.lowerMap = lowerMap;
        _semantic.scannerRe = new RegExp(patternParts.join("|"), "gi");

        return getSemanticStats();
    }

    function lookupSemanticEntry(key) {
        if (!_semantic.hasActiveEntries || !_semantic.exactMap || !key) return null;
        var s = String(key);
        return _semantic.exactMap.get(s) || (_semantic.lowerMap ? _semantic.lowerMap.get(s.toLowerCase()) : null) || null;
    }

    function hasExactSemanticKey(rawKey) {
        return Boolean(lookupSemanticEntry(rawKey));
    }

    function hasTokenBoundaries(str, start, end) {
        return !(start > 0 && WORD_CHAR_RE.test(str[start]) && WORD_CHAR_RE.test(str[start - 1])) &&
            !(end < str.length && WORD_CHAR_RE.test(str[end - 1]) && WORD_CHAR_RE.test(str[end]));
    }

    function interpretSegments(input, rawMode) {
        if (rawMode || !_semantic.hasActiveEntries || input === null || input === undefined) {
            return null;
        }
        var str = String(input);
        if (!str) return null;

        var exact = lookupSemanticEntry(str);
        if (exact && exact.text !== str) {
            return [{
                raw: str,
                text: exact.text,
                isFallbackEn: exact.isFallbackEn,
                interpreted: true
            }];
        }

        var re = _semantic.scannerRe;
        re.lastIndex = 0;
        var segments = null;
        var cursor = 0;
        var m;

        while ((m = re.exec(str)) !== null) {
            var matchedKey = m[0];
            var start = m.index;
            var end = start + matchedKey.length;
            if (!hasTokenBoundaries(str, start, end)) {
                var lengths = _semantic.prefixLengths.get(matchedKey.toLowerCase()) || [];
                var p = 0;
                while (p < lengths.length && !hasTokenBoundaries(str, start, start + lengths[p])) p++;
                if (p === lengths.length) {
                    re.lastIndex = start + 1;
                    continue;
                }
                end = start + lengths[p];
                matchedKey = str.slice(start, end);
                re.lastIndex = end;
            }

            var hit = lookupSemanticEntry(matchedKey);
            if (!hit || hit.text === matchedKey) continue;

            if (!segments) segments = [];
            if (start > cursor) {
                var plain = str.slice(cursor, start);
                segments.push({ raw: plain, text: plain, isFallbackEn: false, interpreted: false });
            }
            segments.push({
                raw: matchedKey,
                text: hit.text,
                isFallbackEn: hit.isFallbackEn,
                interpreted: true
            });
            cursor = end;
        }

        if (!segments) return null;
        if (cursor < str.length) {
            var tail = str.slice(cursor);
            segments.push({ raw: tail, text: tail, isFallbackEn: false, interpreted: false });
        }
        return segments;
    }

    function interpretText(input, options) {
        if (input === null || input === undefined) return "";
        var str = String(input);
        var o = options || {};
        var segs = interpretSegments(str, Boolean(o.rawMode));
        if (!segs) return str;

        var appendRaw = Boolean(o.appendRaw);
        var out = "";
        for (var i = 0; i < segs.length; i++) {
            var seg = segs[i];
            if (seg.interpreted && appendRaw) {
                out += seg.text + " [" + seg.raw + "]";
            } else {
                out += seg.text;
            }
        }
        return out;
    }

    function renderSemanticHtml(input, options) {
        if (input === null || input === undefined) return "";
        var str = String(input);
        var o = options || {};
        var segs = interpretSegments(str, Boolean(o.rawMode));
        if (!segs) return escapeHtml(str);

        var out = "";
        if (o.mode === "pdf") {
            var showRaw = Boolean(o.showRawCodes);
            for (var i = 0; i < segs.length; i++) {
                var pSeg = segs[i];
                if (pSeg.interpreted) {
                    out += escapeHtml(pSeg.text);
                    if (showRaw) {
                        out += ' <span class="raw-code mono">[' + escapeHtml(pSeg.raw) + "]</span>";
                    }
                } else {
                    out += escapeHtml(pSeg.text);
                }
            }
            return out;
        }

        for (var j = 0; j < segs.length; j++) {
            var uSeg = segs[j];
            if (uSeg.interpreted) {
                out += '<span class="ana-interp" data-raw="' + escapeHtml(uSeg.raw) +
                    '" data-fb-en="' + (uSeg.isFallbackEn ? "1" : "0") + '">' +
                    escapeHtml(uSeg.text) + "</span>";
            } else {
                out += escapeHtml(uSeg.text);
            }
        }
        return out;
    }

    /* ========================================================================
     * 3. DUAL-MODE DECLARATIVE PARSER (IN-MEMORY WORKER + TIME-SLICED FALLBACK)
     * ======================================================================== */
    function normalizeParserSpec(rawSpec) {
        var spec = (rawSpec && typeof rawSpec === "object") ? rawSpec : {};
        return {
            nameMode: spec.nameMode === "stripFirstColon"
                ? "stripFirstColon"
                : (spec.nameMode === "stripLastColon" ? "stripLastColon" : "raw"),
            categoryMode: spec.categoryMode === "linePrefix" ? "linePrefix" : "blockHeader",
            ignoreLines: Array.isArray(spec.ignoreLines) ? spec.ignoreLines.slice() : [],
            linePrefixRules: Array.isArray(spec.linePrefixRules)
                ? spec.linePrefixRules.map(function (r) { return { prefix: String(r.prefix || ""), key: String(r.key || "cat_general") }; })
                : [],
            defaultCategory: spec.defaultCategory ? String(spec.defaultCategory) : "cat_general",
            blockRules: Array.isArray(spec.blockRules)
                ? spec.blockRules.map(function (r) {
                    return {
                        key: String(r.key || "cat_general"),
                        eq: Array.isArray(r.eq) ? r.eq.map(function (s) { return String(s).toUpperCase(); }) : [],
                        inc: Array.isArray(r.inc) ? r.inc.map(function (s) { return String(s).toUpperCase(); }) : []
                    };
                })
                : [],
            reclassifyDynamicByPrefix: Boolean(spec.reclassifyDynamicByPrefix)
        };
    }

    function createParserWorkerFunction() {
        return function () {
            var GEN_SIGN_RE = /^(?:S0[0-9A-F]{2,3}\s*:|aoCenOutPrc\.)/i;
            var C1_SIGN_RE = /^(?:S1[0-9A-F]{2,3}\s*:|aoCircuit1\.|ee1\d{2}\s*:)/i;
            var C2_SIGN_RE = /^(?:S2[0-9A-F]{2,3}\s*:|aoCircuit2\.|ee2\d{2}\s*:)/i;
            var EMPTY_SLOT_RE = /^:\s*$/;
            var BLOCK_NUM_PREFIX_RE = /^\[\d+\]\s*/;
            var CAT_WEIGHTS = { cat_general: 1, cat_circ1: 2, cat_circ2: 3, cat_unlabeled: 5 };

            function sanitizeLine(str) {
                if (!str) return "";
                return String(str)
                    .replace(/\^\{\\circ\}C/g, "\u00B0C")
                    .replace(/\\circ/g, "\u00B0")
                    .replace(/\$/g, "")
                    .trim();
            }

            function parseDateMs(dateStr) {
                if (!dateStr) return null;
                var parts = dateStr.trim().split(/\s+/);
                var ds = parts[0].split(".");
                if (ds.length !== 3) return null;
                if (!/^\d{1,3}$/.test(ds[0]) || !/^\d{1,3}$/.test(ds[1]) || !/^\d{2,4}$/.test(ds[2])) return null;
                var d = parseInt(ds[0], 10);
                var m = parseInt(ds[1], 10);
                var y = parseInt(ds[2], 10);
                if (ds[2].length === 2) y = y >= 90 ? (1900 + y) : (2000 + y);
                if (!isFinite(d) || !isFinite(m) || !isFinite(y)) return null;
                if (y < 1990 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null;

                var hh = 0, mm = 0, ss = 0;
                if (parts[1]) {
                    var ts = parts[1].split(":");
                    if (ts.length < 2 || ts.length > 3) return null;
                    if (!/^\d{1,3}$/.test(ts[0]) || !/^\d{1,3}$/.test(ts[1]) || (ts.length === 3 && !/^\d{1,3}$/.test(ts[2]))) return null;
                    hh = parseInt(ts[0], 10);
                    mm = parseInt(ts[1], 10);
                    ss = ts.length === 3 ? parseInt(ts[2], 10) : 0;
                    if (!isFinite(hh) || !isFinite(mm) || !isFinite(ss)) return null;
                    if (hh < 0 || hh > 23 || mm < 0 || mm > 59 || ss < 0 || ss > 59) return null;
                }
                var dt = new Date(y, m - 1, d, hh, mm, ss, 0);
                if (
                    dt.getFullYear() !== y ||
                    dt.getMonth() !== m - 1 ||
                    dt.getDate() !== d ||
                    dt.getHours() !== hh ||
                    dt.getMinutes() !== mm ||
                    dt.getSeconds() !== ss
                ) {
                    return null;
                }
                return dt.getTime();
            }

            function stripColonSuffix(rawName, useLast) {
                var idx = useLast ? rawName.lastIndexOf(":") : rawName.indexOf(":");
                if (idx <= 0) return rawName;
                var after = rawName.substring(idx + 1).trim();
                if (/\d/.test(after) && !/^-?\d+$/.test(after)) {
                    var trimmed = rawName.substring(0, idx).trim();
                    return trimmed || rawName;
                }
                return rawName;
            }

            function matchBlockRule(rawCat, rules) {
                for (var i = 0; i < rules.length; i++) {
                    var r = rules[i];
                    var j;
                    if (r.eq) {
                        for (j = 0; j < r.eq.length; j++) {
                            if (rawCat === r.eq[j]) return r.key;
                        }
                    }
                    if (r.inc) {
                        for (j = 0; j < r.inc.length; j++) {
                            if (rawCat.indexOf(r.inc[j]) !== -1) return r.key;
                        }
                    }
                }
                return null;
            }

            function compareCatKeys(a, b) {
                var wA = Object.prototype.hasOwnProperty.call(CAT_WEIGHTS, a) ? CAT_WEIGHTS[a] : 4;
                var wB = Object.prototype.hasOwnProperty.call(CAT_WEIGHTS, b) ? CAT_WEIGHTS[b] : 4;
                if (wA !== wB) return wA - wB;
                return String(a).localeCompare(String(b));
            }

            function appendBlockRows(targetObj, catKey, rows) {
                if (!targetObj || !catKey || !rows || rows.length === 0) return;
                if (!targetObj[catKey]) {
                    targetObj[catKey] = rows.slice();
                    return;
                }
                var existing = targetObj[catKey];
                var seen = new Set(existing);
                var allDup = true;
                for (var i = 0; i < rows.length; i++) {
                    if (!seen.has(rows[i])) {
                        allDup = false;
                        break;
                    }
                }
                if (allDup) return;
                for (var j = 0; j < rows.length; j++) {
                    if (!seen.has(rows[j])) {
                        existing.push(rows[j]);
                        seen.add(rows[j]);
                    }
                }
            }

            function finalizeEntries(entries, doReclassify) {
                var fixed = { cat_general: true, cat_circ1: true, cat_circ2: true, cat_unlabeled: true };
                for (var eIdx = 0; eIdx < entries.length; eIdx++) {
                    var cats = entries[eIdx].categories;
                    var keys = Object.keys(cats);
                    var rebuilt = Object.create(null);
                    for (var kIdx = 0; kIdx < keys.length; kIdx++) {
                        var k = keys[kIdx];
                        var rows = cats[k];
                        if (!rows || rows.length === 0) continue;
                        var targetKey = k;
                        if (doReclassify && !Object.prototype.hasOwnProperty.call(fixed, k)) {
                            var c0 = 0, c1 = 0, c2 = 0;
                            for (var rIdx = 0; rIdx < rows.length; rIdx++) {
                                var row = rows[rIdx];
                                if (GEN_SIGN_RE.test(row)) c0++;
                                else if (C1_SIGN_RE.test(row)) c1++;
                                else if (C2_SIGN_RE.test(row)) c2++;
                            }
                            var known = c0 + c1 + c2;
                            if (known >= 2 || (known / rows.length) >= 0.4) {
                                if (c0 > c1 && c0 > c2) targetKey = "cat_general";
                                else if (c1 > c0 && c1 > c2) targetKey = "cat_circ1";
                                else if (c2 > c0 && c2 > c1) targetKey = "cat_circ2";
                            }
                        }
                        appendBlockRows(rebuilt, targetKey, rows);
                    }
                    var sortedKeys = Object.keys(rebuilt).sort(compareCatKeys);
                    var ordered = Object.create(null);
                    for (var sIdx = 0; sIdx < sortedKeys.length; sIdx++) {
                        ordered[sortedKeys[sIdx]] = rebuilt[sortedKeys[sIdx]];
                    }
                    entries[eIdx].categories = ordered;
                }

                entries.sort(function (a, b) {
                    var aValid = typeof a.timeMs === "number" && isFinite(a.timeMs);
                    var bValid = typeof b.timeMs === "number" && isFinite(b.timeMs);
                    if (aValid && bValid) {
                        var diff = b.timeMs - a.timeMs;
                        return diff !== 0 ? diff : (a._order - b._order);
                    }
                    if (aValid) return -1;
                    if (bValid) return 1;
                    return a._order - b._order;
                });
            }

            self.onmessage = function (e) {
                try {
                    var payload = e.data || {};
                    var rawText = String(payload.rawText || "");
                    var spec = payload.spec || {};
                    var lines = rawText.split(/\r?\n/);
                    var alarmsMap = new Map();
                    var currentActiveKey = null;
                    var currentEntry = null;
                    var pendingCatKey = null;
                    var pendingRows = [];
                    var eventSeq = 0;

                    var headerRegex = /^(?:\+\s*)?(\d{1,3}\.\d{1,3}\.\d{2,4}\s+\d{1,3}:\d{1,3}(?::\d{1,3})?)(?:\s*->\s*|\s+-\s+|\s+-\s*$|\s+)(.*)$/;
                    var isLinePrefix = spec.categoryMode === "linePrefix";
                    var nameMode = spec.nameMode || "raw";
                    var ignoreLines = spec.ignoreLines || [];
                    var linePrefixRules = spec.linePrefixRules || [];
                    var defaultCategory = spec.defaultCategory || "cat_general";
                    var blockRules = spec.blockRules || [];

                    function flushPendingBlock() {
                        if (currentEntry && pendingCatKey && pendingRows.length > 0) {
                            appendBlockRows(currentEntry.categories, pendingCatKey, pendingRows);
                        }
                        pendingRows = [];
                    }

                    for (var idx = 0; idx < lines.length; idx++) {
                        var line = sanitizeLine(lines[idx]);
                        if (!line) continue;

                        var headerMatch = line.match(headerRegex);
                        if (headerMatch) {
                            if (!isLinePrefix) flushPendingBlock();

                            var timestamp = headerMatch[1].trim();
                            var rawName = sanitizeLine(headerMatch[2] || "");
                            if (!rawName) rawName = "\u2014";
                            var normName = rawName;
                            var keepRaw = false;

                            if (nameMode === "stripFirstColon") {
                                normName = stripColonSuffix(rawName, false);
                                keepRaw = true;
                            } else if (nameMode === "stripLastColon") {
                                normName = stripColonSuffix(rawName, true);
                                keepRaw = true;
                            }

                            currentActiveKey = isLinePrefix ? ("evt#" + (++eventSeq)) : (timestamp + "||" + normName);
                            pendingCatKey = null;
                            pendingRows = [];

                            if (!alarmsMap.has(currentActiveKey)) {
                                var entry = {
                                    timestamp: timestamp,
                                    timeMs: parseDateMs(timestamp),
                                    alarmNames: [normName],
                                    categories: Object.create(null),
                                    _order: ++eventSeq
                                };
                                if (keepRaw) {
                                    entry.rawNames = [rawName];
                                }
                                alarmsMap.set(currentActiveKey, entry);
                                currentEntry = entry;
                            } else {
                                currentEntry = alarmsMap.get(currentActiveKey);
                                if (keepRaw && Array.isArray(currentEntry.rawNames) && currentEntry.rawNames.indexOf(rawName) === -1) {
                                    currentEntry.rawNames.push(rawName);
                                }
                            }
                            continue;
                        }

                        if (!currentEntry) continue;

                        if (isLinePrefix) {
                            if (line.indexOf(":") === -1) continue;
                            if (EMPTY_SLOT_RE.test(line)) continue;
                            if (ignoreLines.indexOf(line) !== -1) continue;
                            var lineCat = defaultCategory;
                            for (var p = 0; p < linePrefixRules.length; p++) {
                                if (line.indexOf(linePrefixRules[p].prefix) === 0) {
                                    lineCat = linePrefixRules[p].key;
                                    break;
                                }
                            }
                            if (!currentEntry.categories[lineCat]) currentEntry.categories[lineCat] = [];
                            currentEntry.categories[lineCat].push(line);
                        } else {
                            if (line.indexOf(":") === -1) {
                                flushPendingBlock();
                                var rawCat = line.replace(BLOCK_NUM_PREFIX_RE, "").trim().toUpperCase();
                                var mapped = matchBlockRule(rawCat, blockRules);
                                pendingCatKey = mapped || line;
                                continue;
                            }
                            if (EMPTY_SLOT_RE.test(line)) continue;
                            if (!pendingCatKey) pendingCatKey = "cat_unlabeled";
                            pendingRows.push(line);
                        }
                    }

                    if (!isLinePrefix) flushPendingBlock();

                    var results = Array.from(alarmsMap.values());
                    finalizeEntries(results, Boolean(spec.reclassifyDynamicByPrefix));

                    self.postMessage({ success: true, alarms: results });
                } catch (err) {
                    self.postMessage({ success: false, error: err && err.message ? err.message : String(err) });
                }
            };
        };
    }

    function rehydrateAlarms(rawAlarms) {
        var out = new Array(rawAlarms.length);
        for (var i = 0; i < rawAlarms.length; i++) {
            var item = rawAlarms[i];
            var tMs = (typeof item.timeMs === "number" && Number.isFinite(item.timeMs)) ? item.timeMs : null;
            var obj = {
                timestamp: item.timestamp,
                timeMs: tMs,
                parsedDate: tMs !== null ? new Date(tMs) : null,
                alarmNames: new Set(item.alarmNames),
                categories: item.categories
            };
            if (Array.isArray(item.rawNames)) {
                obj.rawNames = item.rawNames;
            }
            out[i] = obj;
        }
        return out;
    }

    function parseSnapshotTimeSliced(rawText, spec) {
        return new Promise(function (resolve, reject) {
            try {
                var GEN_SIGN_RE = /^(?:S0[0-9A-F]{2,3}\s*:|aoCenOutPrc\.)/i;
                var C1_SIGN_RE = /^(?:S1[0-9A-F]{2,3}\s*:|aoCircuit1\.|ee1\d{2}\s*:)/i;
                var C2_SIGN_RE = /^(?:S2[0-9A-F]{2,3}\s*:|aoCircuit2\.|ee2\d{2}\s*:)/i;
                var EMPTY_SLOT_RE = /^:\s*$/;
                var BLOCK_NUM_PREFIX_RE = /^\[\d+\]\s*/;

                var lines = String(rawText || "").split(/\r?\n/);
                var alarmsMap = new Map();
                var currentActiveKey = null;
                var currentEntry = null;
                var pendingCatKey = null;
                var pendingRows = [];
                var eventSeq = 0;

                var headerRegex = /^(?:\+\s*)?(\d{1,3}\.\d{1,3}\.\d{2,4}\s+\d{1,3}:\d{1,3}(?::\d{1,3})?)(?:\s*->\s*|\s+-\s+|\s+-\s*$|\s+)(.*)$/;
                var isLinePrefix = spec.categoryMode === "linePrefix";
                var nameMode = spec.nameMode || "raw";
                var ignoreLines = spec.ignoreLines || [];
                var linePrefixRules = spec.linePrefixRules || [];
                var defaultCategory = spec.defaultCategory || "cat_general";
                var blockRules = spec.blockRules || [];
                var idx = 0;
                var BUDGET_MS = 10;

                function stripColon(rawName, useLast) {
                    var cIdx = useLast ? rawName.lastIndexOf(":") : rawName.indexOf(":");
                    if (cIdx <= 0) return rawName;
                    var after = rawName.substring(cIdx + 1).trim();
                    if (/\d/.test(after) && !/^-?\d+$/.test(after)) {
                        var trimmed = rawName.substring(0, cIdx).trim();
                        return trimmed || rawName;
                    }
                    return rawName;
                }

                function matchRule(rawCat) {
                    for (var r = 0; r < blockRules.length; r++) {
                        var rule = blockRules[r];
                        var j;
                        for (j = 0; j < rule.eq.length; j++) {
                            if (rawCat === rule.eq[j]) return rule.key;
                        }
                        for (j = 0; j < rule.inc.length; j++) {
                            if (rawCat.indexOf(rule.inc[j]) !== -1) return rule.key;
                        }
                    }
                    return null;
                }

                function appendBlockRows(targetObj, catKey, rows) {
                    if (!targetObj || !catKey || !rows || rows.length === 0) return;
                    if (!targetObj[catKey]) {
                        targetObj[catKey] = rows.slice();
                        return;
                    }
                    var existing = targetObj[catKey];
                    var seen = new Set(existing);
                    var allDup = true;
                    for (var i = 0; i < rows.length; i++) {
                        if (!seen.has(rows[i])) {
                            allDup = false;
                            break;
                        }
                    }
                    if (allDup) return;
                    for (var j = 0; j < rows.length; j++) {
                        if (!seen.has(rows[j])) {
                            existing.push(rows[j]);
                            seen.add(rows[j]);
                        }
                    }
                }

                function flushPendingBlock() {
                    if (currentEntry && pendingCatKey && pendingRows.length > 0) {
                        appendBlockRows(currentEntry.categories, pendingCatKey, pendingRows);
                    }
                    pendingRows = [];
                }

                function finalizeEntries() {
                    if (!isLinePrefix) flushPendingBlock();
                    var results = Array.from(alarmsMap.values());
                    var fixed = { cat_general: true, cat_circ1: true, cat_circ2: true, cat_unlabeled: true };
                    var doReclassify = Boolean(spec.reclassifyDynamicByPrefix);

                    for (var eIdx = 0; eIdx < results.length; eIdx++) {
                        var cats = results[eIdx].categories;
                        var keys = Object.keys(cats);
                        var rebuilt = Object.create(null);
                        for (var kIdx = 0; kIdx < keys.length; kIdx++) {
                            var k = keys[kIdx];
                            var rows = cats[k];
                            if (!rows || rows.length === 0) continue;
                            var targetKey = k;
                            if (doReclassify && !Object.prototype.hasOwnProperty.call(fixed, k)) {
                                var c0 = 0, c1 = 0, c2 = 0;
                                for (var rIdx = 0; rIdx < rows.length; rIdx++) {
                                    var row = rows[rIdx];
                                    if (GEN_SIGN_RE.test(row)) c0++;
                                    else if (C1_SIGN_RE.test(row)) c1++;
                                    else if (C2_SIGN_RE.test(row)) c2++;
                                }
                                var known = c0 + c1 + c2;
                                if (known >= 2 || (known / rows.length) >= 0.4) {
                                    if (c0 > c1 && c0 > c2) targetKey = "cat_general";
                                    else if (c1 > c0 && c1 > c2) targetKey = "cat_circ1";
                                    else if (c2 > c0 && c2 > c1) targetKey = "cat_circ2";
                                }
                            }
                            appendBlockRows(rebuilt, targetKey, rows);
                        }
                        var sortedKeys = Object.keys(rebuilt).sort(sortCategories);
                        var ordered = Object.create(null);
                        for (var sIdx = 0; sIdx < sortedKeys.length; sIdx++) {
                            ordered[sortedKeys[sIdx]] = rebuilt[sortedKeys[sIdx]];
                        }
                        results[eIdx].categories = ordered;
                    }

                    results.sort(function (a, b) {
                        var aValid = typeof a.timeMs === "number" && Number.isFinite(a.timeMs);
                        var bValid = typeof b.timeMs === "number" && Number.isFinite(b.timeMs);
                        if (aValid && bValid) {
                            var diff = b.timeMs - a.timeMs;
                            return diff !== 0 ? diff : (a._order - b._order);
                        }
                        if (aValid) return -1;
                        if (bValid) return 1;
                        return a._order - b._order;
                    });

                    resolve(rehydrateAlarms(results));
                }

                function step() {
                    try {
                        var start = performance.now();
                        while (idx < lines.length && (performance.now() - start) < BUDGET_MS) {
                            var line = sanitizeSiemensText(lines[idx++]);
                            if (!line) continue;

                            var headerMatch = line.match(headerRegex);
                            if (headerMatch) {
                                if (!isLinePrefix) flushPendingBlock();

                                var timestamp = headerMatch[1].trim();
                                var rawName = sanitizeSiemensText(headerMatch[2] || "");
                                if (!rawName) rawName = "\u2014";
                                var normName = rawName;
                                var keepRaw = false;

                                if (nameMode === "stripFirstColon") {
                                    normName = stripColon(rawName, false);
                                    keepRaw = true;
                                } else if (nameMode === "stripLastColon") {
                                    normName = stripColon(rawName, true);
                                    keepRaw = true;
                                }

                                currentActiveKey = isLinePrefix ? ("evt#" + (++eventSeq)) : (timestamp + "||" + normName);
                                pendingCatKey = null;
                                pendingRows = [];

                                if (!alarmsMap.has(currentActiveKey)) {
                                    var entry = {
                                        timestamp: timestamp,
                                        timeMs: parseCustomDateMs(timestamp),
                                        alarmNames: [normName],
                                        categories: Object.create(null),
                                        _order: ++eventSeq
                                    };
                                    if (keepRaw) entry.rawNames = [rawName];
                                    alarmsMap.set(currentActiveKey, entry);
                                    currentEntry = entry;
                                } else {
                                    currentEntry = alarmsMap.get(currentActiveKey);
                                    if (keepRaw && Array.isArray(currentEntry.rawNames) && currentEntry.rawNames.indexOf(rawName) === -1) {
                                        currentEntry.rawNames.push(rawName);
                                    }
                                }
                                continue;
                            }

                            if (!currentEntry) continue;

                            if (isLinePrefix) {
                                if (line.indexOf(":") === -1) continue;
                                if (EMPTY_SLOT_RE.test(line)) continue;
                                if (ignoreLines.indexOf(line) !== -1) continue;
                                var lineCat = defaultCategory;
                                for (var p = 0; p < linePrefixRules.length; p++) {
                                    if (line.indexOf(linePrefixRules[p].prefix) === 0) {
                                        lineCat = linePrefixRules[p].key;
                                        break;
                                    }
                                }
                                if (!currentEntry.categories[lineCat]) currentEntry.categories[lineCat] = [];
                                currentEntry.categories[lineCat].push(line);
                            } else {
                                if (line.indexOf(":") === -1) {
                                    flushPendingBlock();
                                    var rawCat = line.replace(BLOCK_NUM_PREFIX_RE, "").trim().toUpperCase();
                                    pendingCatKey = matchRule(rawCat) || line;
                                    continue;
                                }
                                if (EMPTY_SLOT_RE.test(line)) continue;
                                if (!pendingCatKey) pendingCatKey = "cat_unlabeled";
                                pendingRows.push(line);
                            }
                        }

                        if (idx < lines.length) {
                            setTimeout(step, 0);
                        } else {
                            finalizeEntries();
                        }
                    } catch (stepErr) {
                        reject(stepErr);
                    }
                }

                step();
            } catch (err) {
                reject(err);
            }
        });
    }

    function parseSnapshotAsync(rawText, rawSpec) {
        var spec = normalizeParserSpec(rawSpec);

        if (typeof global.Worker !== "function" || typeof global.Blob !== "function" || !global.URL || typeof global.URL.createObjectURL !== "function") {
            return parseSnapshotTimeSliced(rawText, spec);
        }

        return new Promise(function (resolve, reject) {
            var worker = null;
            var workerUrl = "";
            var settled = false;

            function cleanup() {
                if (worker) {
                    try { worker.terminate(); } catch (e) {}
                    worker = null;
                }
                if (workerUrl) {
                    try { global.URL.revokeObjectURL(workerUrl); } catch (e) {}
                    workerUrl = "";
                }
            }

            function runFallback() {
                if (settled) return;
                settled = true;
                cleanup();
                parseSnapshotTimeSliced(rawText, spec).then(resolve, reject);
            }

            try {
                var workerFn = createParserWorkerFunction();
                var blob = new global.Blob(["(" + workerFn.toString() + ")()"], { type: "application/javascript" });
                workerUrl = global.URL.createObjectURL(blob);
                worker = new global.Worker(workerUrl);
            } catch (cspErr) {
                runFallback();
                return;
            }

            worker.onmessage = function (e) {
                if (settled) return;
                settled = true;
                cleanup();
                if (e.data && e.data.success) {
                    resolve(rehydrateAlarms(e.data.alarms));
                } else {
                    reject(new Error((e.data && e.data.error) || "Parser error"));
                }
            };

            worker.onerror = function (errEvent) {
                if (errEvent && typeof errEvent.preventDefault === "function") {
                    errEvent.preventDefault();
                }
                runFallback();
            };

            try {
                worker.postMessage({ rawText: rawText, spec: spec });
            } catch (postErr) {
                runFallback();
            }
        });
    }

    /* ========================================================================
     * 4. LOCALE-AWARE DATE, DURATION, WINDOW & RATE FORMATTERS
     * ======================================================================== */
    var DateFmt = (function () {
        var cache = new Map();

        function getFmt(key, opts) {
            if (!cache.has(key)) {
                cache.set(key, new Intl.DateTimeFormat(undefined, opts));
            }
            return cache.get(key);
        }

        function toValidDate(v) {
            if (v === null || v === undefined || v === "" || typeof v === "boolean") return null;
            var d = v instanceof Date ? v : new Date(v);
            return (d instanceof Date && !isNaN(d.getTime())) ? d : null;
        }

        return Object.freeze({
            dateTime: function (v) {
                var d = toValidDate(v);
                return d ? getFmt("dt", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(d) : "";
            },
            date: function (v) {
                var d = toValidDate(v);
                return d ? getFmt("d", { year: "numeric", month: "2-digit", day: "2-digit" }).format(d) : "";
            },
            dateMedium: function (v) {
                var d = toValidDate(v);
                return d ? getFmt("dm", { year: "numeric", month: "short", day: "2-digit" }).format(d) : "";
            },
            monthYear: function (v) {
                var d = toValidDate(v);
                return d ? getFmt("my", { year: "numeric", month: "short" }).format(d) : "";
            },
            time: function (v) {
                var d = toValidDate(v);
                return d ? getFmt("t", { hour: "2-digit", minute: "2-digit" }).format(d) : "";
            },
            timeOfDay: function (h, m) {
                return getFmt("t", { hour: "2-digit", minute: "2-digit" }).format(new Date(2000, 0, 1, ((h % 24) + 24) % 24, m || 0));
            },
            fullStamp: function (v) {
                var d = toValidDate(v);
                return d ? getFmt("fs", { dateStyle: "medium", timeStyle: "medium" }).format(d) : "";
            }
        });
    })();

    var durationFmtCache = new Map();

    function getUiLang() {
        if (global.ClivetShell && global.ClivetShell.i18n && typeof global.ClivetShell.i18n.getCurrentLang === "function") {
            return global.ClivetShell.i18n.getCurrentLang();
        }
        return (document.documentElement && document.documentElement.lang) || "en";
    }

    function formatDurationUnit(value, unit, display) {
        var disp = display || "narrow";
        var lang = getUiLang();
        var key = lang + "|" + unit + "|" + disp;
        if (!durationFmtCache.has(key)) {
            try {
                durationFmtCache.set(key, new Intl.NumberFormat(lang, { style: "unit", unit: unit, unitDisplay: disp }));
            } catch (e) {
                durationFmtCache.set(key, { format: function (v) { return String(v) + unit.charAt(0); } });
            }
        }
        return durationFmtCache.get(key).format(value);
    }

    function formatWindowLabel(minutes) {
        var total = Math.max(0, Math.round(Number(minutes) || 0));
        var h = Math.floor(total / 60);
        var m = total % 60;
        if (!h) return formatDurationUnit(m, "minute", "short");
        return m
            ? (formatDurationUnit(h, "hour", "short") + " " + formatDurationUnit(m, "minute", "short"))
            : formatDurationUnit(h, "hour", "short");
    }

    function formatSpan(ms) {
        var totalMin = Math.max(0, Math.round(ms / 60000));
        var d = Math.floor(totalMin / 1440);
        var h = Math.floor((totalMin % 1440) / 60);
        var m = totalMin % 60;
        var parts = [];
        if (d) parts.push(formatDurationUnit(d, "day", "short"));
        if (h) parts.push(formatDurationUnit(h, "hour", "short"));
        if (m && !d) parts.push(formatDurationUnit(m, "minute", "short"));
        return parts.length ? parts.join(" ") : formatDurationUnit(0, "minute", "short");
    }

    function formatSourceStamp(raw) {
        var ms = parseCustomDateMs(raw);
        return ms !== null ? (DateFmt.dateTime(ms) || raw) : raw;
    }

    function calculateTimeDifference(dateNew, dateOld) {
        var diffSecs = Math.abs(dateNew - dateOld) / 1000;
        var w = Math.floor(diffSecs / 604800); diffSecs -= w * 604800;
        var d = Math.floor(diffSecs / 86400); diffSecs -= d * 86400;
        var h = Math.floor(diffSecs / 3600); diffSecs -= h * 3600;
        var m = Math.floor(diffSecs / 60); diffSecs -= m * 60;
        var s = Math.floor(diffSecs);
        var parts = [];
        if (w > 0) parts.push(formatDurationUnit(w, "week"));
        if (d > 0) parts.push(formatDurationUnit(d, "day"));
        if (h > 0) parts.push(formatDurationUnit(h, "hour"));
        if (m > 0) parts.push(formatDurationUnit(m, "minute"));
        if (s > 0) parts.push(formatDurationUnit(s, "second"));
        return parts.length > 0 ? parts.join(" ") : formatDurationUnit(0, "second");
    }

    function formatRate(perDay, translate) {
        var t = typeof translate === "function" ? translate : function () { return ""; };
        var nf1 = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
        if (perDay >= 1) return t("kpi_perDay").replace("{n}", nf1.format(perDay));
        if (perDay * 7 >= 1) return t("kpi_perWeek").replace("{n}", nf1.format(perDay * 7));
        if (perDay * 30.44 >= 1) return t("kpi_perMonth").replace("{n}", nf1.format(perDay * 30.44));
        return t("kpi_lessMonth");
    }

    function formatRangeLabel(startMs, endMs) {
        var sameDay = DateFmt.date(startMs) === DateFmt.date(endMs);
        return {
            start: DateFmt.date(startMs) + " " + DateFmt.time(startMs),
            end: sameDay ? DateFmt.time(endMs) : (DateFmt.date(endMs) + " " + DateFmt.time(endMs))
        };
    }

    function getBucketRangeLabel(bucketStart, bucketEndMs, bucketLabel) {
        var bucketEnd = new Date(bucketEndMs - 1);
        if (bucketLabel === "hour") {
            return DateFmt.date(bucketStart) + " (" + DateFmt.time(bucketStart) + " \u2013 " + DateFmt.time(bucketEnd) + ")";
        }
        if (bucketLabel === "day") return DateFmt.date(bucketStart);
        if (bucketLabel === "month") return DateFmt.monthYear(bucketStart);
        return DateFmt.date(bucketStart) + " \u2192 " + DateFmt.date(bucketEnd);
    }

    /* ========================================================================
     * 5. DIAGNOSTIC ANALYTICS ENGINE (O(n log n) PATTERNS, METRICS & HISTOGRAMS)
     * ======================================================================== */
    function analyzeAlarmPatterns(name, datesStrArray, config, translate, options) {
        if (!datesStrArray || datesStrArray.length < 3) return [];

        var opts = options || {};
        var t = typeof translate === "function" ? translate : function () { return ""; };
        var nameUiHtml = renderSemanticHtml(name, { mode: "ui", rawMode: Boolean(opts.rawMode) });
        var insights = [];
        var dates = [];
        for (var i = 0; i < datesStrArray.length; i++) {
            var ms = parseCustomDateMs(datesStrArray[i]);
            if (ms !== null && Number.isFinite(ms)) {
                dates.push({ raw: datesStrArray[i], ms: ms, obj: new Date(ms) });
            }
        }
        if (dates.length < 3) return insights;
        dates.sort(function (a, b) { return a.ms - b.ms; });

        var pUrgency = config.patternUrgency || DEFAULT_ANALYZER_CONFIG.patternUrgency;
        var nf = new Intl.NumberFormat();

        /* 1. Burst Detection (Same Alarm) */
        var bCfg = config.burstDetection;
        var burstWindowMs = bCfg.windowMinutes * 60000;
        var bestBurst = null;
        for (var lo = 0, hi = 0; lo < dates.length; lo++) {
            if (hi < lo) hi = lo;
            while (hi + 1 < dates.length && (dates[hi + 1].ms - dates[lo].ms) <= burstWindowMs) hi++;
            var cnt = hi - lo + 1;
            if (cnt >= bCfg.minOccurrences && (!bestBurst || cnt > bestBurst.count)) {
                bestBurst = { count: cnt, start: dates[lo].ms, end: dates[hi].ms };
            }
        }

        if (bestBurst) {
            var burstCountStr = nf.format(bestBurst.count);
            var burstWinStr = formatWindowLabel(bCfg.windowMinutes);
            insights.push({
                type: "burst",
                name: name,
                count: bestBurst.count,
                urgency: pUrgency.burst || "high",
                text: t("insBurst")
                    .replace("{name}", function () { return nameUiHtml; })
                    .replace("{count}", burstCountStr)
                    .replace("{window}", escapeHtml(burstWinStr)),
                tpl: { key: "insBurst", count: burstCountStr, window: burstWinStr },
                timeRange: { start: bestBurst.start - 60000, end: bestBurst.end + 60000, isInsightPadded: true, padMs: 60000 }
            });
        }

        /* 2. Daily Cyclic Pattern Detection (O(n log n) 24h Unwrapped Ring Sliding Window) */
        var cCfg = config.cyclicDetection;
        var cyclicWindow = cCfg.windowMinutes;
        var minDays = cCfg.minDaysSpan;
        var n = dates.length;
        var points = new Array(n);
        var order = new Array(n);

        for (var pIdx = 0; pIdx < n; pIdx++) {
            var dObj = dates[pIdx].obj;
            points[pIdx] = {
                totalMinutes: dObj.getHours() * 60 + dObj.getMinutes(),
                dayKey: dObj.getFullYear() + "-" + (dObj.getMonth() + 1) + "-" + dObj.getDate(),
                dateObj: dObj
            };
            order[pIdx] = pIdx;
        }

        order.sort(function (x, y) { return points[x].totalMinutes - points[y].totalMinutes; });

        var ring = [];
        var shifts = [-1440, 0, 1440];
        for (var sIdx = 0; sIdx < shifts.length; sIdx++) {
            for (var oIdx = 0; oIdx < n; oIdx++) {
                var pt = points[order[oIdx]];
                ring.push({ m: pt.totalMinutes + shifts[sIdx], day: pt.dayKey });
            }
        }

        var daysAt = new Array(n);
        var dayCount = new Map();
        var rLo = 0;
        var rHi = 0;
        for (var k = 0; k < n; k++) {
            var center = points[order[k]].totalMinutes;
            while (rHi < ring.length && ring[rHi].m <= center + cyclicWindow) {
                dayCount.set(ring[rHi].day, (dayCount.get(ring[rHi].day) || 0) + 1);
                rHi++;
            }
            while (ring[rLo].m < center - cyclicWindow) {
                var dk = ring[rLo].day;
                var nextV = dayCount.get(dk) - 1;
                if (nextV > 0) dayCount.set(dk, nextV);
                else dayCount.delete(dk);
                rLo++;
            }
            daysAt[order[k]] = dayCount.size;
        }

        var bestIdx = -1;
        for (var bIdx = 0; bIdx < n; bIdx++) {
            if (daysAt[bIdx] >= minDays && (bestIdx === -1 || daysAt[bIdx] > daysAt[bestIdx])) {
                bestIdx = bIdx;
            }
        }

        var bestCyclicCluster = null;
        var cyclicStartTime = null;
        var cyclicEndTime = null;

        if (bestIdx !== -1) {
            var centerMin = points[bestIdx].totalMinutes;
            var clusterPoints = [];
            var deltaSum = 0;
            for (var cpIdx = 0; cpIdx < n; cpIdx++) {
                var delta = points[cpIdx].totalMinutes - centerMin;
                if (delta > 720) delta -= 1440;
                else if (delta < -720) delta += 1440;
                if (Math.abs(delta) <= cyclicWindow) {
                    clusterPoints.push(points[cpIdx]);
                    deltaSum += delta;
                }
            }
            if (clusterPoints.length > 0) {
                var avgMin = Math.round(centerMin + (deltaSum / clusterPoints.length));
                avgMin = ((avgMin % 1440) + 1440) % 1440;
                bestCyclicCluster = {
                    timeStr: DateFmt.timeOfDay(Math.floor(avgMin / 60), avgMin % 60),
                    daysCount: daysAt[bestIdx]
                };
                clusterPoints.sort(function (a, b) { return a.dateObj - b.dateObj; });
                cyclicStartTime = clusterPoints[0].dateObj.getTime() - (cyclicWindow * 60000);
                cyclicEndTime = clusterPoints[clusterPoints.length - 1].dateObj.getTime() + (cyclicWindow * 60000);
            }
        }

        if (bestCyclicCluster) {
            insights.push({
                type: "cyclic",
                name: name,
                urgency: pUrgency.cyclic || "medium",
                text: t("insCyclic")
                    .replace("{name}", function () { return nameUiHtml; })
                    .replace("{time}", escapeHtml(bestCyclicCluster.timeStr))
                    .replace("{window}", String(cyclicWindow))
                    .replace("{days}", String(bestCyclicCluster.daysCount)),
                tpl: {
                    key: "insCyclic",
                    time: bestCyclicCluster.timeStr,
                    window: String(cyclicWindow),
                    days: String(bestCyclicCluster.daysCount)
                },
                timeRange: { start: cyclicStartTime, end: cyclicEndTime, isInsightPadded: true, padMs: cyclicWindow * 60000 }
            });
        }

        /* 3. Time-of-Day Concentration (when neither burst nor cyclic triggered) */
        if (!bestBurst && !bestCyclicCluster) {
            var tcCfg = config.timeCluster;
            var hours = new Array(n);
            for (var hIdx = 0; hIdx < n; hIdx++) {
                hours[hIdx] = dates[hIdx].obj.getHours();
            }
            var maxCluster = 0;
            var clusterStart = 0;
            for (var h = 0; h < 24; h++) {
                var winCount = 0;
                for (var j = 0; j < n; j++) {
                    var hr = hours[j];
                    if ((hr >= h && hr < h + tcCfg.windowHours) || (h + tcCfg.windowHours > 24 && hr < (h + tcCfg.windowHours) % 24)) {
                        winCount++;
                    }
                }
                if (winCount > maxCluster) {
                    maxCluster = winCount;
                    clusterStart = h;
                }
            }

            if ((maxCluster / n) >= (tcCfg.thresholdPercent / 100) && maxCluster >= tcCfg.minOccurrences) {
                var perc = Math.round((maxCluster / n) * 100);
                var startLabel = DateFmt.timeOfDay(clusterStart);
                var endLabel = DateFmt.timeOfDay(clusterStart + tcCfg.windowHours);
                insights.push({
                    type: "timeCluster",
                    name: name,
                    urgency: pUrgency.timeCluster || "info",
                    text: t("insTime")
                        .replace("{name}", function () { return nameUiHtml; })
                        .replace("{perc}", String(perc))
                        .replace("{start}", escapeHtml(startLabel))
                        .replace("{end}", escapeHtml(endLabel)),
                    tpl: {
                        key: "insTime",
                        perc: String(perc),
                        start: startLabel,
                        end: endLabel
                    },
                    timeRange: {
                        start: dates[0].ms - 3600000,
                        end: dates[n - 1].ms + 3600000,
                        isInsightPadded: true,
                        padMs: 3600000
                    }
                });
            }
        }

        return insights;
    }

    function analyzeMixedBursts(alarms, config, translate) {
        var cfg = config.mixedBurstDetection;
        if (!cfg || !alarms || alarms.length === 0) return [];
        var t = typeof translate === "function" ? translate : function () { return ""; };

        var ev = [];
        for (var k = 0; k < alarms.length; k++) {
            var ms = alarms[k].timeMs;
            if (typeof ms !== "number" || !Number.isFinite(ms)) continue;
            alarms[k].alarmNames.forEach(function (n) {
                ev.push({ t: ms, n: n });
            });
        }
        if (ev.length < cfg.minEvents) return [];
        ev.sort(function (x, y) { return x.t - y.t; });

        var W = cfg.windowMinutes * 60000;
        var intervals = [];
        for (var lo = 0, hi = 0; lo < ev.length; lo++) {
            if (hi < lo) hi = lo;
            while (hi + 1 < ev.length && (ev[hi + 1].t - ev[lo].t) <= W) hi++;
            if ((hi - lo + 1) >= cfg.minEvents) {
                var last = intervals[intervals.length - 1];
                if (last && ev[lo].t <= last.end) {
                    last.end = Math.max(last.end, ev[hi].t);
                } else {
                    intervals.push({ start: ev[lo].t, end: ev[hi].t });
                }
            }
        }
        if (intervals.length === 0) return [];

        var clusters = [];
        var p = 0;
        for (var ivIdx = 0; ivIdx < intervals.length; ivIdx++) {
            var iv = intervals[ivIdx];
            while (p < ev.length && ev[p].t < iv.start) p++;
            var names = new Set();
            var count = 0;
            for (var q = p; q < ev.length && ev[q].t <= iv.end; q++) {
                names.add(ev[q].n);
                count++;
            }
            if (names.size >= 2) {
                clusters.push({ start: iv.start, end: iv.end, count: count, types: names.size });
            }
        }

        clusters.sort(function (a, b) {
            return (b.count - a.count) || (b.types - a.types) || (a.start - b.start);
        });

        var nf = new Intl.NumberFormat();
        var urgency = (config.patternUrgency && config.patternUrgency.mixedBurst) || "high";
        var limit = Math.min(clusters.length, cfg.maxReported || 5);
        var out = [];

        for (var cIdx = 0; cIdx < limit; cIdx++) {
            var c = clusters[cIdx];
            var sameDay = DateFmt.date(c.start) === DateFmt.date(c.end);
            var tpl = t(sameDay ? "insMixedBurst" : "insMixedBurstSpan") || "";
            out.push({
                type: "mixedBurst",
                name: null,
                count: c.count,
                types: c.types,
                urgency: urgency,
                text: tpl
                    .replace("{count}", nf.format(c.count))
                    .replace("{types}", nf.format(c.types))
                    .replace("{t1}", function () { return escapeHtml(DateFmt.time(c.start)); })
                    .replace("{t2}", function () { return escapeHtml(DateFmt.time(c.end)); })
                    .replace("{d1}", function () { return escapeHtml(DateFmt.date(c.start)); })
                    .replace("{d2}", function () { return escapeHtml(DateFmt.date(c.end)); }),
                timeRange: { start: c.start - 60000, end: c.end + 60000, isInsightPadded: true, padMs: 60000 }
            });
        }
        return out;
    }

    function computeAllInsights(alarms, alarmStats, config, translate, options) {
        var all = analyzeMixedBursts(alarms, config, translate);
        var names = Object.keys(alarmStats);
        for (var i = 0; i < names.length; i++) {
            var list = analyzeAlarmPatterns(names[i], alarmStats[names[i]], config, translate, options);
            for (var j = 0; j < list.length; j++) {
                all.push(list[j]);
            }
        }
        var rank = { high: 0, medium: 1, info: 2 };
        all.sort(function (a, b) {
            var rA = rank[a.urgency] !== undefined ? rank[a.urgency] : 3;
            var rB = rank[b.urgency] !== undefined ? rank[b.urgency] : 3;
            if (rA !== rB) return rA - rB;
            return (b.count || 0) - (a.count || 0);
        });
        return all;
    }

    function computeDatasetMetrics(alarms) {
        var alarmStats = Object.create(null);
        var timestampGroups = Object.create(null);
        var globalMinTime = Infinity;
        var globalMaxTime = -Infinity;
        var validDateCount = 0;

        for (var i = 0; i < alarms.length; i++) {
            var alarm = alarms[i];
            var ms = alarm.timeMs;
            var isValidTime = typeof ms === "number" && Number.isFinite(ms);
            if (isValidTime) {
                if (ms < globalMinTime) globalMinTime = ms;
                if (ms > globalMaxTime) globalMaxTime = ms;
                validDateCount++;
                if (!timestampGroups[alarm.timestamp]) timestampGroups[alarm.timestamp] = [];
            }
            alarm.alarmNames.forEach(function (name) {
                if (!alarmStats[name]) alarmStats[name] = [];
                alarmStats[name].push(alarm.timestamp);
                if (isValidTime) {
                    timestampGroups[alarm.timestamp].push(name);
                }
            });
        }

        if (validDateCount === 0) {
            globalMinTime = null;
            globalMaxTime = null;
        }
        var globalSpan = validDateCount > 0 ? Math.max(0, globalMaxTime - globalMinTime) : 0;
        var spanDays = validDateCount > 0 ? Math.max(1, Math.ceil(globalSpan / 86400000)) : 0;

        var simultStats = Object.create(null);
        var simultCount = 0;
        var simultInvolved = 0;
        var tsKeys = Object.keys(timestampGroups);
        for (var tIdx = 0; tIdx < tsKeys.length; tIdx++) {
            var ts = tsKeys[tIdx];
            var groupNames = timestampGroups[ts];
            if (groupNames.length > 1) {
                simultStats[ts] = groupNames;
                simultCount++;
                simultInvolved += groupNames.length;
            }
        }

        var sortedAlarms = Object.keys(alarmStats).map(function (name) {
            return [name, alarmStats[name]];
        }).sort(function (a, b) {
            var diff = b[1].length - a[1].length;
            if (diff !== 0) return diff;
            return a[0].localeCompare(b[0]);
        });

        return {
            alarmStats: alarmStats,
            sortedAlarms: sortedAlarms,
            timestampGroups: timestampGroups,
            simultStats: simultStats,
            simultCount: simultCount,
            simultInvolved: simultInvolved,
            globalMinTime: globalMinTime,
            globalMaxTime: globalMaxTime,
            globalSpan: globalSpan,
            validDateCount: validDateCount,
            spanDays: spanDays
        };
    }

    function resolveBucketGranularity(spanMs) {
        var spanDays = spanMs / 86400000;
        if (spanDays <= 1.5) return { bucketMs: 3600000, bucketLabel: "hour" };
        if (spanDays <= 31) return { bucketMs: 86400000, bucketLabel: "day" };
        if (spanDays <= 180) return { bucketMs: 7 * 86400000, bucketLabel: "week" };
        if (spanDays <= 730) return { bucketMs: 30 * 86400000, bucketLabel: "month" };
        if (spanDays <= 1825) return { bucketMs: 90 * 86400000, bucketLabel: "quarter" };
        return { bucketMs: 365 * 86400000, bucketLabel: "year" };
    }

    function computeHistogramData(dates, viewMin, viewMax) {
        if (!Number.isFinite(viewMin) || !Number.isFinite(viewMax)) {
            return { buckets: new Uint32Array(0), bucketMs: 3600000, bucketLabel: "hour", maxVal: 1, localOccurrences: 0 };
        }
        var spanMs = Math.max(1, viewMax - viewMin);
        var gran = resolveBucketGranularity(spanMs);
        var numBuckets = Math.max(1, Math.ceil(spanMs / gran.bucketMs));
        var buckets = new Uint32Array(numBuckets);
        var maxVal = 1;
        var localOccurrences = 0;

        for (var i = 0; i < dates.length; i++) {
            var ms = parseCustomDateMs(dates[i]);
            if (ms !== null && Number.isFinite(ms) && ms >= viewMin && ms <= viewMax) {
                var idx = Math.floor((ms - viewMin) / gran.bucketMs);
                if (idx >= numBuckets) idx = numBuckets - 1;
                if (idx >= 0) {
                    var count = ++buckets[idx];
                    if (count > maxVal) maxVal = count;
                    localOccurrences++;
                }
            }
        }

        return {
            buckets: buckets,
            bucketMs: gran.bucketMs,
            bucketLabel: gran.bucketLabel,
            maxVal: maxVal,
            localOccurrences: localOccurrences
        };
    }

    /* ========================================================================
     * 6. ISOLATED A4 PDF REPORT ENGINE (IFRAME SRCDOC + RAWNAMES PARITY)
     * ======================================================================== */
    function cssString(str) {
        return '"' + String(str).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/[\r\n]+/g, " ") + '"';
    }

    function buildReportFileName(snValue) {
        var cleanSn = String(snValue || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "") || "UNKNOWN-SN";
        var now = new Date();
        function p2(n) { return String(n).padStart(2, "0"); }
        return "Clivet_Report_" + cleanSn + "_" +
            now.getFullYear() + p2(now.getMonth() + 1) + p2(now.getDate()) + "_" +
            p2(now.getHours()) + p2(now.getMinutes());
    }

    function getReportCSS(title, scope) {
        var S = scope;
        return "" +
            "@page { size: A4; margin: 12mm 11mm 13mm;" +
            "  @top-center { content: " + cssString(title) + '; font: 500 7.5pt/1 -apple-system, "Segoe UI", Roboto, "Noto Sans", Helvetica, Arial, sans-serif; color: #64748b; }' +
            '  @bottom-center { content: counter(page) " / " counter(pages); font: 500 7.5pt/1 -apple-system, "Segoe UI", Roboto, "Noto Sans", Helvetica, Arial, sans-serif; color: #64748b; }' +
            "  @top-left { content: none; } @top-right { content: none; } @bottom-left { content: none; } @bottom-right { content: none; } }\n" +
            S + ' { -webkit-print-color-adjust: exact; print-color-adjust: exact; color: #0f172a; font: 8.4pt/1.38 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans", "Helvetica Neue", Arial, sans-serif; font-variant-numeric: tabular-nums; }\n' +
            S + " *, " + S + " *::before, " + S + " *::after { box-sizing: border-box; }\n" +
            S + ' .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace; }\n' +
            S + " .muted { color: #64748b; }\n" +
            S + " b { font-weight: 650; }\n" +
            S + " .head { display: flex; align-items: center; justify-content: space-between; gap: 6mm; padding-bottom: 3mm; border-bottom: 1px solid #cbd5e1; }\n" +
            S + " .brand { display: flex; align-items: center; gap: 3mm; min-width: 0; }\n" +
            S + " .brand svg { width: 10.5mm; height: 10.5mm; flex: none; }\n" +
            S + " .title { font-size: 14.5pt; font-weight: 700; line-height: 1.2; letter-spacing: -0.01em; }\n" +
            S + " .subtitle { margin-top: 0.8mm; font-size: 7pt; letter-spacing: 0.08em; text-transform: uppercase; color: #64748b; }\n" +
            S + " .meta { text-align: right; flex: none; }\n" +
            S + " .meta .k { font-size: 6.5pt; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #64748b; }\n" +
            S + " .meta .v { font-size: 9pt; font-weight: 600; margin-top: 0.6mm; }\n" +
            S + " .facts { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 2mm; margin-top: 3mm; }\n" +
            S + " .fact { border: 1px solid #e2e8f0; border-radius: 1.6mm; padding: 1.6mm 2.2mm; min-width: 0; }\n" +
            S + " .fact .k { font-size: 6.2pt; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n" +
            S + " .fact .v { margin-top: 0.4mm; font-size: 9.5pt; font-weight: 700; overflow-wrap: anywhere; }\n" +
            S + " .fact .s { font-size: 6.8pt; color: #64748b; margin-top: 0.2mm; }\n" +
            S + " h2 { display: flex; align-items: baseline; justify-content: space-between; gap: 4mm; margin: 5mm 0 2mm; padding-bottom: 1.2mm; border-bottom: 1.4px solid #0f172a; font-size: 10.5pt; font-weight: 700; break-after: avoid; page-break-after: avoid; }\n" +
            S + " h2 small { font-size: 7.5pt; font-weight: 600; color: #64748b; }\n" +
            S + " .ins { list-style: none; margin: 0; padding: 0; }\n" +
            S + " .ins li { display: flex; align-items: flex-start; gap: 2.5mm; padding: 1.2mm 0 1.2mm 2.5mm; border-bottom: 1px solid #eef2f6; border-left: 2.5px solid #94a3b8; margin-bottom: 0.8mm; break-inside: avoid; }\n" +
            S + " .ins li.high { border-left-color: #f59e0b; } " + S + " .ins li.medium { border-left-color: #6366f1; }\n" +
            S + " .ins .tag { flex: none; margin-left: auto; font-size: 6pt; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; padding: 0.3mm 1.4mm; border-radius: 1mm; border: 1px solid currentColor; color: #475569; }\n" +
            S + " .ins li.high .tag { color: #b45309; } " + S + " .ins li.medium .tag { color: #4338ca; }\n" +
            S + " table { width: 100%; border-collapse: collapse; }\n" +
            S + " thead { display: table-header-group; }\n" +
            S + " th { text-align: left; font-size: 6.5pt; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; color: #64748b; padding: 1mm 1.6mm; border-bottom: 1px solid #cbd5e1; }\n" +
            S + " td { padding: 1.1mm 1.6mm; border-bottom: 1px solid #eef2f6; vertical-align: top; }\n" +
            S + " tr { break-inside: avoid; page-break-inside: avoid; }\n" +
            S + " td.num, " + S + " th.num { text-align: right; white-space: nowrap; }\n" +
            S + " td.nowrap { white-space: nowrap; }\n" +
            S + " .dates { margin-top: 0.6mm; font-size: 6.9pt; line-height: 1.5; color: #475569; }\n" +
            S + " .dates span { white-space: nowrap; }\n" +
            S + ' .dates span + span::before { content: "\u00B7"; margin: 0 1.2mm; color: #cbd5e1; }\n' +
            S + " .ev { border: 1px solid #e2e8f0; border-radius: 1.6mm; margin-bottom: 1.6mm; break-inside: avoid; page-break-inside: avoid; overflow: hidden; }\n" +
            S + " .evh { display: flex; align-items: baseline; gap: 2.6mm; padding: 1.1mm 2.2mm; background: #f1f5f9; }\n" +
            S + " .evh .no { font-size: 6.8pt; font-weight: 700; color: #64748b; min-width: 9mm; }\n" +
            S + " .evh .ts { font-size: 7.6pt; white-space: nowrap; }\n" +
            S + " .evh .nm { font-weight: 650; flex: 1; min-width: 0; overflow-wrap: anywhere; }\n" +
            S + " .evh .dt { font-size: 6.8pt; color: #64748b; white-space: nowrap; }\n" +
            S + " .cat { padding: 1mm 2.2mm 1.2mm; border-top: 1px solid #eef2f6; }\n" +
            S + " .cat .ct { font-size: 6.2pt; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #475569; margin-bottom: 0.5mm; }\n" +
            S + " .kv { display: grid; grid-template-columns: repeat(auto-fill, minmax(58mm, 1fr)); column-gap: 5mm; row-gap: 0.2mm; font-size: 7.6pt; }\n" +
            S + " .kv div { min-width: 0; overflow-wrap: anywhere; }\n" +
            S + " .kv .id { color: #94a3b8; margin-right: 1mm; }\n" +
            S + " .kv b { margin-left: 1mm; }\n" +
            S + " .grp { border-left: 2.5px solid #f59e0b; padding-left: 1.6mm; margin-bottom: 1.6mm; }\n" +
            S + " .grp > .gh { font-size: 6.8pt; font-weight: 700; color: #b45309; margin: 0.4mm 0 1mm; break-after: avoid; }\n" +
            S + " .grp .ev:last-child { margin-bottom: 0; }\n" +
            S + " .raw-code { font-size: 6.7pt; font-weight: 450; color: #64748b; overflow-wrap: anywhere; }\n";
    }

    function buildReportHTML(ctx) {
        var prefs = ctx.prefs;
        var alarms = ctx.alarms || [];
        var metrics = ctx.metrics;
        var insights = ctx.insights || [];
        var t = ctx.translate;
        var plural = ctx.plural;
        var sn = String(ctx.sn || "").trim().toUpperCase();
        var model = String(ctx.model || "").trim().toUpperCase();
        var version = String(ctx.version || "v1.0.0");
        var logoSvg = ctx.logoSvg || (global.ClivetShell && global.ClivetShell.util && global.ClivetShell.util.CLIVET_LOGO_SVG) || "";
        var nf = new Intl.NumberFormat();
        var e = escapeHtml;

        var hasDates = metrics.validDateCount > 0;
        var showRawCodes = Boolean(prefs.rawCodes);
        var out = [];

        function semPdf(str) {
            return renderSemanticHtml(str, { mode: "pdf", showRawCodes: showRawCodes });
        }

        function formatInsightPdfHtml(item) {
            if (!item || !item.name || !item.tpl || !item.tpl.key) {
                return item ? item.text : "";
            }
            var tpl = item.tpl;
            var nameHtml = semPdf(item.name);
            var rawTpl = t(tpl.key) || "";
            if (!rawTpl) return item.text;
            if (tpl.key === "insBurst") {
                return rawTpl
                    .replace("{name}", function () { return nameHtml; })
                    .replace("{count}", tpl.count)
                    .replace("{window}", e(tpl.window));
            }
            if (tpl.key === "insCyclic") {
                return rawTpl
                    .replace("{name}", function () { return nameHtml; })
                    .replace("{time}", e(tpl.time))
                    .replace("{window}", e(tpl.window))
                    .replace("{days}", e(tpl.days));
            }
            if (tpl.key === "insTime") {
                return rawTpl
                    .replace("{name}", function () { return nameHtml; })
                    .replace("{perc}", e(tpl.perc))
                    .replace("{start}", e(tpl.start))
                    .replace("{end}", e(tpl.end));
            }
            return item.text;
        }

        out.push(
            '<header class="head">' +
                '<div class="brand">' + logoSvg +
                    '<div style="min-width:0">' +
                        '<div class="title">' + e(t("app_title")) + "</div>" +
                        '<div class="subtitle">' + e(t("app_subtitle")) + " \u00B7 " + e(version) + "</div>" +
                    "</div>" +
                "</div>" +
                '<div class="meta">' +
                    '<div class="k">' + e(t("ui_generatedOn")) + "</div>" +
                    '<div class="v">' + e(DateFmt.fullStamp(new Date())) + "</div>" +
                "</div>" +
            "</header>"
        );

        function fact(k, v, sub) {
            return '<div class="fact"><div class="k">' + e(k) + '</div><div class="v">' + e(v) + "</div>" +
                (sub ? ('<div class="s">' + e(sub) + "</div>") : "") + "</div>";
        }

        out.push(
            '<section class="facts">' +
                fact(t("ui_printSn"), sn || "\u2014") +
                fact(t("ui_printModel"), model || "\u2014") +
                fact(t("kpi_events"), nf.format(alarms.length)) +
                fact(t("kpi_alarms"), nf.format(metrics.sortedAlarms.length)) +
                fact(t("simultTitle"), nf.format(metrics.simultCount)) +
                fact(t("kpi_period"), formatDurationUnit(metrics.spanDays, "day", "long"), hasDates ? (DateFmt.date(metrics.globalMinTime) + " \u2192 " + DateFmt.date(metrics.globalMaxTime)) : "") +
            "</section>"
        );

        if (prefs.insights && insights.length > 0) {
            out.push("<h2>" + e(t("ui_insightsTitle")) + "<small>" + nf.format(insights.length) + '</small></h2><ul class="ins">');
            for (var insIdx = 0; insIdx < insights.length; insIdx++) {
                var item = insights[insIdx];
                var urgKey = "urgency" + item.urgency.charAt(0).toUpperCase() + item.urgency.slice(1);
                var lbl = t(urgKey) || item.urgency;
                out.push('<li class="' + e(item.urgency) + '"><span>' + formatInsightPdfHtml(item) + '</span><span class="tag">' + e(lbl) + "</span></li>");
            }
            out.push("</ul>");
        }

        if (prefs.summary && metrics.sortedAlarms.length > 0) {
            out.push(
                "<h2>" + e(t("ui_summaryTitle")) + "<small>" + nf.format(metrics.sortedAlarms.length) + "</small></h2>" +
                "<table><thead><tr>" +
                    "<th>" + e(t("copyAlarm")) + "</th>" +
                    '<th class="num">' + e(t("occ")) + "</th>" +
                    '<th class="nowrap">' + e(t("ui_firstSeen")) + "</th>" +
                    '<th class="nowrap">' + e(t("ui_lastSeen")) + "</th>" +
                "</tr></thead><tbody>"
            );
            for (var sIdx = 0; sIdx < metrics.sortedAlarms.length; sIdx++) {
                var name = metrics.sortedAlarms[sIdx][0];
                var dates = metrics.sortedAlarms[sIdx][1];
                var sortedStamps = dates.slice().sort(compareDateStringsDesc);
                var validMs = [];
                for (var dIdx = 0; dIdx < sortedStamps.length; dIdx++) {
                    var msVal = parseCustomDateMs(sortedStamps[dIdx]);
                    if (msVal !== null && Number.isFinite(msVal)) validMs.push(msVal);
                }
                var first = validMs.length
                    ? DateFmt.dateTime(validMs[validMs.length - 1])
                    : (sortedStamps.length ? sortedStamps[sortedStamps.length - 1] : "\u2014");
                var last = validMs.length
                    ? DateFmt.dateTime(validMs[0])
                    : (sortedStamps.length ? sortedStamps[0] : "\u2014");
                var chips = "";
                if (sortedStamps.length > 1) {
                    chips = '<div class="dates mono">' + sortedStamps.map(function (tsRaw) { return "<span>" + e(formatSourceStamp(tsRaw)) + "</span>"; }).join("") + "</div>";
                }
                out.push(
                    "<tr><td><b>" + semPdf(name) + "</b>" + chips + "</td>" +
                    '<td class="num"><b>' + nf.format(dates.length) + "</b></td>" +
                    '<td class="nowrap mono">' + e(first) + "</td>" +
                    '<td class="nowrap mono">' + e(last) + "</td></tr>"
                );
            }
            out.push("</tbody></table>");
        }

        if (prefs.simult && metrics.simultCount > 0) {
            out.push(
                "<h2>" + e(t("simultTitle")) + "<small>" + nf.format(metrics.simultCount) + "</small></h2>" +
                "<table><thead><tr>" +
                    '<th class="nowrap">' + e(t("copyTime")) + "</th>" +
                    "<th>" + e(t("alarms")) + "</th>" +
                "</tr></thead><tbody>"
            );
            var simultEntries = Object.keys(metrics.simultStats).map(function (ts) {
                return [ts, metrics.simultStats[ts]];
            }).sort(function (a, b) {
                return compareDateStringsDesc(a[0], b[0]);
            });
            for (var smIdx = 0; smIdx < simultEntries.length; smIdx++) {
                var tsKey = simultEntries[smIdx][0];
                var tsNames = simultEntries[smIdx][1];
                out.push(
                    '<tr><td class="nowrap mono">' + e(formatSourceStamp(tsKey)) + "</td><td>" +
                    tsNames.map(function (n) { return semPdf(n); }).join('<span class="muted"> \u00B7 </span>') +
                    "</td></tr>"
                );
            }
            out.push("</tbody></table>");
        }

        if (prefs.log && alarms.length > 0) {
            out.push("<h2>" + e(t("nav_log")) + "<small>" + nf.format(alarms.length) + "</small></h2>");

             function renderEventArticle(alarm, idx) {
                var prev = idx > 0 ? alarms[idx - 1] : null;
                var delta = "";
                if (prev && typeof prev.timeMs === "number" && Number.isFinite(prev.timeMs) && typeof alarm.timeMs === "number" && Number.isFinite(alarm.timeMs)) {
                    var diff = Math.abs(prev.timeMs - alarm.timeMs);
                    delta = diff === 0 ? t("simultBadge") : ("\u0394 " + calculateTimeDifference(prev.timeMs, alarm.timeMs));
                }
                /* Fix parity: preserve full rawNames (with suffixes) in PDF Event Log for all water controllers */
                var displayNames = (Array.isArray(alarm.rawNames) && alarm.rawNames.length > 0)
                    ? alarm.rawNames
                    : Array.from(alarm.alarmNames);
                var namesHtml = displayNames.map(function (dn) { return semPdf(dn); }).join(" &amp; ");
                var parts = [
                    '<article class="ev"><div class="evh">' +
                        '<span class="no">#' + (alarms.length - idx) + "</span>" +
                        '<span class="ts mono">' + e(DateFmt.dateTime(alarm.timeMs) || alarm.timestamp) + "</span>" +
                        '<span class="nm">' + namesHtml + "</span>" +
                        '<span class="dt">' + e(delta) + "</span>" +
                    "</div>"
                ];
                if (prefs.params) {
                    var sortedCats = Object.keys(alarm.categories || {}).sort(sortCategories);
                    for (var cIdx = 0; cIdx < sortedCats.length; cIdx++) {
                        var cat = sortedCats[cIdx];
                        var params = alarm.categories[cat] || [];
                        if (!params.length) continue;
                        var knownCat = t(cat);
                        var catTitleHtml = knownCat ? e(knownCat) : semPdf(cat);
                        parts.push('<div class="cat"><div class="ct">' + catTitleHtml + '</div><div class="kv">');
                        for (var pIdx = 0; pIdx < params.length; pIdx++) {
                            var param = params[pIdx];
                            if (hasExactSemanticKey(param)) {
                                parts.push("<div>" + semPdf(param) + "</div>");
                                continue;
                            }
                            var parsed = parseParamLine(param);
                            if (parsed.kind === "raw") {
                                parts.push("<div>" + semPdf(parsed.val) + "</div>");
                                continue;
                            }
                            if (parsed.kind === "unnamed") {
                                parts.push('<div><span class="muted">\u2014:</span><b>' + semPdf(parsed.val) + "</b></div>");
                                continue;
                            }
                            if (parsed.headKey && hasExactSemanticKey(parsed.headKey)) {
                                parts.push("<div>" + semPdf(parsed.headKey) + ":<b>" + semPdf(parsed.val) + "</b></div>");
                                continue;
                            }
                            if (parsed.kind === "kv") {
                                parts.push("<div>" + semPdf(parsed.name) + ":<b>" + semPdf(parsed.val) + "</b></div>");
                                continue;
                            }
                            parts.push(
                                "<div>" +
                                (parsed.id ? ('<span class="id">' + semPdf(parsed.id) + "</span>") : "") +
                                (parsed.name ? (semPdf(parsed.name) + ":") : (parsed.id ? ":" : "")) +
                                "<b>" + semPdf(parsed.val) + "</b></div>"
                            );
                        }
                        parts.push("</div></div>");
                    }
                }
                parts.push("</article>");
                return parts.join("");
            }

            var i = 0;
            while (i < alarms.length) {
                var j = i + 1;
                var canGroup = typeof alarms[i].timeMs === "number" && Number.isFinite(alarms[i].timeMs);
                while (canGroup && j < alarms.length && typeof alarms[j].timeMs === "number" && Number.isFinite(alarms[j].timeMs) && alarms[j].timestamp === alarms[i].timestamp) j++;
                if (j - i > 1) {
                    out.push('<div class="grp"><div class="gh">' + e(plural("ui_simultaneous_count", j - i)) + "</div>");
                    for (var k = i; k < j; k++) {
                        out.push(renderEventArticle(alarms[k], k));
                    }
                    out.push("</div>");
                } else {
                    out.push(renderEventArticle(alarms[i], i));
                }
                i = j;
            }
        }

        return out.join("");
    }

    function buildReportDocument(ctx, title) {
        var lang = getUiLang();
        return "<!DOCTYPE html><html lang=\"" + escapeHtml(lang) + "\"><head><meta charset=\"UTF-8\"><title>" +
            escapeHtml(title) + "</title><style>html,body{margin:0;background:#fff}" +
            getReportCSS(title, ".rpt") + "</style></head><body class=\"rpt\">" +
            buildReportHTML(ctx) + "</body></html>";
    }

    function printIsolatedReport(ctx, hooks) {
        var h = hooks || {};
        var title = buildReportFileName(ctx.sn);
        var originalTitle = document.title;
        var iframe = null;
        var winRef = null;
        var finished = false;
        var returnListenersAttached = false;

        function detachReturnListeners() {
            if (!returnListenersAttached) return;
            returnListenersAttached = false;
            ["pointerdown", "keydown", "focus"].forEach(function (ev) {
                global.removeEventListener(ev, finish);
            });
        }

        function finish() {
            if (finished) return;
            finished = true;
            detachReturnListeners();
            if (winRef) {
                try { winRef.removeEventListener("afterprint", finish); } catch (e) {}
                winRef = null;
            }
            if (iframe) {
                iframe.onload = null;
            }
            document.title = originalTitle;
            if (typeof h.onFinish === "function") {
                try { h.onFinish(); } catch (err) {}
            }
            setTimeout(function () {
                if (iframe && iframe.parentNode) {
                    iframe.parentNode.removeChild(iframe);
                }
                iframe = null;
            }, 600);
        }

        try {
            iframe = document.createElement("iframe");
            iframe.setAttribute("aria-hidden", "true");
            iframe.setAttribute("tabindex", "-1");
            iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;";
            iframe.srcdoc = buildReportDocument(ctx, title);
        } catch (err) {
            finish();
            return;
        }

        iframe.onload = function () {
            var w = iframe && iframe.contentWindow;
            if (!w) {
                finish();
                return;
            }
            winRef = w;
            w.addEventListener("afterprint", finish);
            document.title = title;
            setTimeout(function () {
                try {
                    w.focus();
                    w.print();
                } catch (printErr) {
                    finish();
                    return;
                }
                setTimeout(function () {
                    if (finished) return;
                    returnListenersAttached = true;
                    ["pointerdown", "keydown", "focus"].forEach(function (ev) {
                        global.addEventListener(ev, finish);
                    });
                }, 800);
            }, 60);
        };

        document.body.appendChild(iframe);
    }

    /* ========================================================================
     * PUBLIC FROZEN EXPORT
     * ======================================================================== */
    global.ClivetAlarmEngine = Object.freeze({
        DEFAULT_ANALYZER_CONFIG: DEFAULT_ANALYZER_CONFIG,
        createDefaultConfig: createDefaultConfig,
        mergeSavedConfig: mergeSavedConfig,
        isConfigDirty: isConfigDirty,
        clampInt: clampInt,
        sanitizeSiemensText: sanitizeSiemensText,
        parseCustomDateMs: parseCustomDateMs,
        parseCustomDate: parseCustomDate,
        compareDateStringsDesc: compareDateStringsDesc,
        clearDateCache: clearDateCache,
        sortCategories: sortCategories,
        parseParamLine: parseParamLine,
        compileSemanticDict: compileSemanticDict,
        getSemanticStats: getSemanticStats,
        hasExactSemanticKey: hasExactSemanticKey,
        interpretSegments: interpretSegments,
        interpretText: interpretText,
        renderSemanticHtml: renderSemanticHtml,
        parseSnapshotAsync: parseSnapshotAsync,
        DateFmt: DateFmt,
        formatDurationUnit: formatDurationUnit,
        formatWindowLabel: formatWindowLabel,
        formatSpan: formatSpan,
        formatSourceStamp: formatSourceStamp,
        calculateTimeDifference: calculateTimeDifference,
        formatRate: formatRate,
        formatRangeLabel: formatRangeLabel,
        getBucketRangeLabel: getBucketRangeLabel,
        analyzeAlarmPatterns: analyzeAlarmPatterns,
        analyzeMixedBursts: analyzeMixedBursts,
        computeAllInsights: computeAllInsights,
        computeDatasetMetrics: computeDatasetMetrics,
        computeHistogramData: computeHistogramData,
        buildReportFileName: buildReportFileName,
        getReportCSS: getReportCSS,
        buildReportHTML: buildReportHTML,
        buildReportDocument: buildReportDocument,
        printIsolatedReport: printIsolatedReport
    });
})(typeof window !== "undefined" ? window : globalThis);