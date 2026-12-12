/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — LIVE SCADA & TELEMETRY SYSTEMS REGISTRY
 * File: config/scada-systems-registry.js
 * Inherits hardware metadata (title, category, tone, keywords, featuredModels,
 * supportedUnits) at runtime from window.CLIVET_ALARM_REGISTRY by system id,
 * avoiding data duplication while allowing independent SCADA rollout flags and
 * future SCADA-only controllers.
 * 100% Offline, file:// + https:// Compatible, Zero-CORS, Classic IIFE
 * Exposes: window.CLIVET_SCADA_REGISTRY (deep-frozen)
 * ============================================================================ */

(function (global) {
    "use strict";

    function deepFreeze(obj) {
        if (!obj || typeof obj !== "object" || Object.isFrozen(obj)) {
            return obj;
        }
        Object.freeze(obj);
        var keys = Object.keys(obj);
        for (var i = 0; i < keys.length; i++) {
            deepFreeze(obj[keys[i]]);
        }
        return obj;
    }

    function cloneUnits(list) {
        if (!Array.isArray(list)) return [];
        var out = [];
        for (var i = 0; i < list.length; i++) {
            var u = list[i];
            if (!u) continue;
            out.push({ series: u.series, model: u.model, sizes: u.sizes });
        }
        return out;
    }

    function mergeKeywords(baseArr, extraArr) {
        var seen = Object.create(null);
        var out = [];
        function add(arr) {
            if (!Array.isArray(arr)) return;
            for (var i = 0; i < arr.length; i++) {
                var kw = String(arr[i] || "").trim();
                var key = kw.toLowerCase();
                if (kw && !seen[key]) {
                    seen[key] = true;
                    out.push(kw);
                }
            }
        }
        add(baseArr);
        add(extraArr);
        return out;
    }

    /* Minimal fallback only if config/alarm-systems-registry.js failed to load */
    var FALLBACK_CATEGORIES = [
        { id: "air", order: 1, tone: "blue", icon: "air", i18nKey: "catAir", titleKey: "catAirTitle" },
        { id: "water", order: 2, tone: "cyan", icon: "water", i18nKey: "catWater", titleKey: "catWaterTitle" }
    ];

    var FALLBACK_AR1_HARDWARE = {
        title: "Siemens AR1",
        category: "air",
        tone: "blue",
        keywords: ["rooftop", "clivetpack3", "pack3", "r32", "pol902"],
        featuredModels: ["CSRN-Y", "AA9V"],
        supportedUnits: [{ series: "AA9V", model: "CSRN-Y", sizes: "60.4 - 120.4" }]
    };

    var SCADA_COMMON_KEYWORDS = [
        "scada", "telemetria", "sinottico", "live", "modbus", "rs485", "rtu", "csv", "replay", "trend",
        "telemetry", "synoptic", "real-time", "alarms", "logger"
    ];

    var SCADA_DESC_TEMPLATES = {
        en: "Live Modbus RTU synoptic, multi-axis trends, RW control, and CSV telemetry replay for {series}.",
        it: "Sinottico Modbus RTU live, trend multi-asse, comandi RW e replay telemetria CSV per {series}.",
        de: "Live-Modbus-RTU-Synoptik, Mehrachsen-Trends, RW-Steuerung und CSV-Wiedergabe für {series}.",
        fr: "Synoptique Modbus RTU en direct, courbes multi-axes, commandes RW et relecture CSV pour {series}.",
        es: "Sinóptico Modbus RTU en vivo, tendencias multieje, comandos RW y replay CSV para {series}.",
        zh: "适用于 {series} 的实时 Modbus RTU 流程图、多轴趋势、RW 控制与 CSV 历史回放。",
        pt: "Sinótico Modbus RTU ao vivo, tendências multieixo, comandos RW e replay CSV para {series}.",
        ru: "Живая мнемосхема Modbus RTU, многоосевые тренды, команды RW и повтор CSV для {series}.",
        ja: "{series} 向けリアルタイム Modbus RTU 系統図、多軸トレンド、RW 制御および CSV リプレイ。",
        ko: "{series}용 실시간 Modbus RTU 계통도, 다축 트렌드, RW 제어 및 CSV 이력 재생.",
        tr: "{series} için canlı Modbus RTU sinoptik, çok eksenli trendler, RW kontrolü ve CSV oynatma.",
        pl: "Synoptyka Modbus RTU na żywo, trendy wieloosiowe, sterowanie RW i odtwarzanie CSV dla {series}.",
        nl: "Live Modbus RTU-synoptiek, meerassige trends, RW-bediening en CSV-weergave voor {series}.",
        sv: "Live Modbus RTU-synoptik, fleraxliga trender, RW-styrning och CSV-uppspelning för {series}.",
        da: "Live Modbus RTU-synoptik, flerakset tendensvisning, RW-styring og CSV-afspilning for {series}.",
        fi: "Reaaliaikainen Modbus RTU -kaavio, moniakselitrendit, RW-ohjaus ja CSV-toisto sarjalle {series}."
    };

    function buildScadaI18n(seriesLabel) {
        var out = {};
        var langs = Object.keys(SCADA_DESC_TEMPLATES);
        for (var i = 0; i < langs.length; i++) {
            var lang = langs[i];
            out[lang] = SCADA_DESC_TEMPLATES[lang].replace("{series}", seriesLabel);
        }
        return out;
    }

    var alarmReg = (global.CLIVET_ALARM_REGISTRY && typeof global.CLIVET_ALARM_REGISTRY === "object")
        ? global.CLIVET_ALARM_REGISTRY
        : null;

    var alarmById = Object.create(null);
    if (alarmReg && Array.isArray(alarmReg.systems)) {
        for (var a = 0; a < alarmReg.systems.length; a++) {
            var s = alarmReg.systems[a];
            if (s && s.id) alarmById[s.id] = s;
        }
    }

    var SCADA_ENTRIES = [
        {
            id: "AR1",
            enabled: true,
            order: 1,
            href: "siemens-ar1-scada.html",
            configGlobalKey: "AR1",
            keywords: ["r32", "pol902", "bms", "multisensor", "entalpia", "enthalpy", "superheat", "surriscaldamento"],
            i18nKey: "scada_AR1",
            i18n: {
                en: "Real-time Modbus telemetry · CSRN-Y Rooftop (CLIVETPack3)",
                it: "Telemetria Modbus in tempo reale · Rooftop CSRN-Y (CLIVETPack3)",
                de: "Modbus-Echtzeittelemetrie · Rooftop CSRN-Y (CLIVETPack3)",
                fr: "Télémétrie Modbus en temps réel · Rooftop CSRN-Y (CLIVETPack3)",
                es: "Telemetría Modbus en tiempo real · Rooftop CSRN-Y (CLIVETPack3)",
                zh: "Modbus 实时遥测 · Rooftop CSRN-Y (CLIVETPack3)",
                pt: "Telemetria Modbus em tempo real · Rooftop CSRN-Y (CLIVETPack3)",
                ru: "Телеметрия Modbus в реальном времени · Rooftop CSRN-Y (CLIVETPack3)",
                ja: "リアルタイム Modbus テレメトリ · Rooftop CSRN-Y (CLIVETPack3)",
                ko: "실시간 Modbus 텔레메트리 · Rooftop CSRN-Y (CLIVETPack3)",
                tr: "Gerçek zamanlı Modbus telemetrisi · Rooftop CSRN-Y (CLIVETPack3)",
                pl: "Telemetria Modbus w czasie rzeczywistym · Rooftop CSRN-Y (CLIVETPack3)",
                nl: "Realtime Modbus-telemetrie · Rooftop CSRN-Y (CLIVETPack3)",
                sv: "Realtidstelemetri via Modbus · Rooftop CSRN-Y (CLIVETPack3)",
                da: "Modbus-telemetri i realtid · Rooftop CSRN-Y (CLIVETPack3)",
                fi: "Reaaliaikainen Modbus-telemetria · Rooftop CSRN-Y (CLIVETPack3)"
            }
        },
        { id: "AZ1",    enabled: false, order: 2,  href: "siemens-az1-scada.html",    i18nKey: "scada_AZ1",    seriesLabel: "CPAN-iY ZEPHIR4" },
        { id: "A00",    enabled: false, order: 3,  href: "siemens-a00-scada.html",    i18nKey: "scada_A00",    seriesLabel: "CLIVETPack2 Rooftop" },
        { id: "A01",    enabled: false, order: 4,  href: "siemens-a01-scada.html",    i18nKey: "scada_A01",    seriesLabel: "CPAN-XHE3 ZEPHIR3" },
        { id: "W02",    enabled: false, order: 5,  href: "siemens-w02-scada.html",    i18nKey: "scada_W02",    seriesLabel: "WSAN-XIN / WSAT-XIN" },
        { id: "W01",    enabled: false, order: 6,  href: "siemens-w01-scada.html",    i18nKey: "scada_W01",    seriesLabel: "WSHN-XEE2 / WSH-XEE2" },
        { id: "W03",    enabled: false, order: 7,  href: "siemens-w03-scada.html",    i18nKey: "scada_W03",    seriesLabel: "WSAN-XSC3 / WSAT-XSC3" },
        { id: "W04",    enabled: false, order: 8,  href: "siemens-w04-scada.html",    i18nKey: "scada_W04",    seriesLabel: "WSAN-XEM / WSAT-XEM" },
        { id: "W05",    enabled: false, order: 9,  href: "siemens-w05-scada.html",    i18nKey: "scada_W05",    seriesLabel: "WSAT-YSC4 / WSAN-YSC4" },
        { id: "W00",    enabled: false, order: 10, href: "siemens-w00-scada.html",    i18nKey: "scada_W00",    seriesLabel: "Chiller & Heat Pump W00" },
        { id: "W0i",    enabled: false, order: 11, href: "siemens-w0i-scada.html",    i18nKey: "scada_W0i",    seriesLabel: "WDAT-iL3 / iZ4 / iK4 / WDH-iK4" },
        { id: "W0i_MF", enabled: false, order: 12, href: "siemens-w0imf-scada.html",  i18nKey: "scada_W0i_MF", seriesLabel: "WDAN-iK4" },
        { id: "Wi2",    enabled: false, order: 13, href: "siemens-wi2-scada.html",    i18nKey: "scada_Wi2",    seriesLabel: "WiSAN-YEE1 PL" },
        { id: "WK2",    enabled: false, order: 14, href: "siemens-wk2-scada.html",    i18nKey: "scada_WK2",    seriesLabel: "WSAN-YSC4 PL" }
    ];

    var hydratedSystems = [];
    for (var i = 0; i < SCADA_ENTRIES.length; i++) {
        var entry = SCADA_ENTRIES[i];
        var inherited = alarmById[entry.id] || (entry.id === "AR1" ? FALLBACK_AR1_HARDWARE : null) || {};
        var featured = Array.isArray(entry.featuredModels)
            ? entry.featuredModels.slice()
            : (Array.isArray(inherited.featuredModels) ? inherited.featuredModels.slice() : []);
        var units = cloneUnits(entry.supportedUnits || inherited.supportedUnits);
        var i18nMap = entry.i18n || buildScadaI18n(entry.seriesLabel || entry.title || inherited.title || entry.id);

        hydratedSystems.push({
            id: entry.id,
            enabled: entry.enabled === true,
            order: typeof entry.order === "number" ? entry.order : (i + 1),
            title: entry.title || inherited.title || ("Siemens " + entry.id),
            href: entry.href,
            configGlobalKey: entry.configGlobalKey || entry.id,
            category: entry.category || inherited.category || "air",
            tone: entry.tone || inherited.tone || "sky",
            keywords: mergeKeywords(mergeKeywords(inherited.keywords, entry.keywords), SCADA_COMMON_KEYWORDS),
            featuredModels: featured,
            i18nKey: entry.i18nKey || ("scada_" + entry.id),
            i18n: i18nMap,
            supportedUnits: units
        });
    }

    var categories = (alarmReg && Array.isArray(alarmReg.categories) && alarmReg.categories.length)
        ? alarmReg.categories.map(function (c) {
            return {
                id: c.id,
                order: c.order,
                tone: c.tone,
                icon: c.icon,
                i18nKey: c.i18nKey,
                titleKey: c.titleKey
            };
        })
        : FALLBACK_CATEGORIES;

    var REGISTRY = {
        meta: {
            schemaVersion: "1.0",
            version: "v1.0.0",
            releaseDate: "2026-12"
        },
        uiConfig: {
            defaultView: "grouped",
            maxRecents: 4,
            acceptedDropExts: [".csv"],
            hideEmptyCategories: true
        },
        categories: categories,
        systems: hydratedSystems
    };

    global.CLIVET_SCADA_REGISTRY = deepFreeze(REGISTRY);
})(typeof window !== "undefined" ? window : globalThis);