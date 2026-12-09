/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — ALARM SNAPSHOT ANALYZER UI CONTROLLER
 * File: tools/analyzers/alarm-analyzer-core.js
 * 100% Offline, file:// + https:// Compatible, Zero-CDN, Classic IIFE
 * Zero Inline Handlers (Full Event Delegation), 120Hz+ GPU, Apple HIG
 * Exposes: window.ClivetAlarmAnalyzer (frozen)
 * ============================================================================ */

(function (global) {
    "use strict";

    var APP_VERSION = "v1.0.0";
    var APP_DATE = "2026-12";
    var MAX_PARSED_CACHE = 12;
    var VIEW_ORDER = Object.freeze(["view-upload", "view-workspace"]);
    var EXPORT_DEFAULTS = Object.freeze({
        insights: true,
        summary: true,
        simult: true,
        log: true,
        params: true,
        rawCodes: false
    });

    /* ========================================================================
     * 1. SVG ICON LIBRARY (CRISP GEOMETRIC PRECISION, ZERO EXTERNAL ASSETS)
     * ======================================================================== */
    var ICONS = Object.freeze({
        info: '<svg aria-hidden="true" width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"></path></svg>',
        copy: '<svg aria-hidden="true" width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75"></path></svg>',
        check: '<svg aria-hidden="true" class="copy-check" width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.4"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path></svg>',
        close: '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>',
        chevronDown: '<svg aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"></path></svg>',
        chevronDownXs: '<svg aria-hidden="true" width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5"></path></svg>',
        chevronLeft: '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5"></path></svg>',
        chevronRight: '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5"></path></svg>',
        chevronUp: '<svg aria-hidden="true" width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5"></path></svg>',
        chevronDownSm: '<svg aria-hidden="true" width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5"></path></svg>',
        plus: '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"></path></svg>',
        stack: '<svg aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.85"><path stroke-linecap="round" stroke-linejoin="round" d="M7.5 7.5h-.75A2.25 2.25 0 004.5 9.75v7.5a2.25 2.25 0 002.25 2.25h7.5a2.25 2.25 0 002.25-2.25v-.75m-9-9V6a2.25 2.25 0 012.25-2.25h5.379a1.5 1.5 0 011.06.44l2.122 2.12a1.5 1.5 0 01.439 1.061V14.25a2.25 2.25 0 01-2.25 2.25h-7.5a2.25 2.25 0 01-2.25-2.25v-6.75z"></path></svg>',
        collapseAll: '<svg aria-hidden="true" width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l7.5-7.5 7.5 7.5m-15 6l7.5-7.5 7.5 7.5"></path></svg>',
        expandAll: '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4"></path></svg>',
        layers: '<svg aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0l-5.571 3-5.571-3"></path></svg>',
        clock: '<svg aria-hidden="true" width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
        bulb: '<svg aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 21h6m-3-18c-3.866 0-7 3.134-7 7 0 2.21 1.026 4.183 2.618 5.485C9.043 15.823 9 16.395 9 17v1a2 2 0 002 2h2a2 2 0 002-2v-1c0-.605-.043-1.177.382-1.515C16.974 14.183 18 12.21 18 10c0-3.866-3.134-7-7-7z"></path></svg>',
        bars: '<svg aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>',
        warn: '<svg aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>',
        checkCircle: '<svg aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
        eye: '<svg aria-hidden="true" width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"></path><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0Z"></path></svg>',
        search: '<svg aria-hidden="true" width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"></path></svg>',
        clearCircle: '<svg aria-hidden="true" width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z" clip-rule="evenodd"></path></svg>',
        gear: '<svg aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
        upload: '<svg aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>',
        print: '<svg aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>',
        file: '<svg aria-hidden="true" width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"></path></svg>',
        pdfDoc: '<svg aria-hidden="true" width="19" height="19" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25M9 12.75l3 3m0 0l3-3m-3 3V9.75M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"></path></svg>',
        pointer: '<svg aria-hidden="true" width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zm-7.518-.267A8.25 8.25 0 1120.25 10.5M8.288 14.212A5.25 5.25 0 1117.25 10.5"></path></svg>',
        arrowLeft: '<svg aria-hidden="true" width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>',
        arrowUp: '<svg aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.25"><path stroke-linecap="round" stroke-linejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>',
        reset: '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"></path></svg>',
        spinner: '<svg aria-hidden="true" class="ana-spinner" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.25" stroke-width="3"></circle><path d="M21 12a9 9 0 00-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"></path></svg>',
        inbox: '<svg aria-hidden="true" width="38" height="38" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path></svg>'
    });

    var INFO_CARD_META = Object.freeze({
        infoSummary: { tone: "blue", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
        infoSimult: { tone: "amber", icon: "M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0l-5.571 3-5.571-3" },
        infoBurstCfg: { tone: "amber", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
        infoKpiEvents: { tone: "blue", icon: "M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" },
        infoKpiAlarms: { tone: "indigo", icon: "M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z M6 6h.008v.008H6V6z" },
        infoKpiSimult: { tone: "amber", icon: "M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0l-5.571 3-5.571-3" },
        infoKpiPeriod: { tone: "emerald", icon: "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" },
        infoMixedCfg: { tone: "orange", icon: "M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" },
        infoCyclicCfg: { tone: "indigo", icon: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" },
        infoClusterCfg: { tone: "slate", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" }
    });

    /* ========================================================================
     * 2. MODULE STATE & REFERENCES
     * ======================================================================== */
    var initialized = false;
    var profile = null;
    var storageKeys = null;
    var shellSource = "";
    var dropzone = null;
    var els = {};

    var state = {
        config: null,
        activeView: "view-upload",
        snapshots: [],
        activeSnapshotId: "",
        parsedCache: new Map(),
        snapshotSeq: 0,
        activationSeq: 0,
        alarms: [],
        metrics: null,
        insights: [],
        fileMeta: { name: "", size: 0 },
        activeTab: "dashboard",
        showRawCodes: false,
        chartZoomHistory: Object.create(null),
        simultFilter: false,
        currentMatches: [],
        activeMatchIdx: -1,
        searchIndexCache: Object.create(null),
        searchTextCache: new WeakMap(),
        autoExpandedCards: new Set(),
        commitAnchorNode: null,
        activeRenderSession: 0,
        activeSummarySession: 0,
        activeSearchSession: 0,
        searchDebounceTimer: 0,
        savedPillTimer: 0,
        exportOpen: false,
        drawerOpen: false,
        drawerContext: null,
        shelfOpen: false,
        shelfQuery: "",
        infoPopoverOpen: false,
        infoPopoverKey: "",
        infoPopoverAnchor: null,
        infoPopoverSide: "",
        searchSettingsOpen: false,
        printInProgress: false,
        lastDrawerTrigger: null,
        lastShelfTrigger: null,
        lastExportTrigger: null,
        lastPopoverTrigger: null
    };

    /* ========================================================================
     * 3. CORE SHORTHANDS
     * ======================================================================== */
    function Shell() { return global.ClivetShell; }
    function Engine() { return global.ClivetAlarmEngine; }
    function I18N() { return global.CLIVET_ANALYZER_I18N; }

    function t(key, vars) {
        if (Shell() && Shell().i18n) {
            var res = Shell().i18n.t(key, vars);
            if (res !== "") return res;
        }
        return "";
    }

    function plural(key, n) {
        return I18N() ? I18N().plural(key, n) : String(n);
    }

    function esc(str) {
        return (Shell() && Shell().util) ? Shell().util.escapeHtml(str) : String(str || "");
    }

    function reducedMotion() {
        return Boolean(Shell() && Shell().util && Shell().util.prefersReducedMotion());
    }

    function formatSize(bytes) {
        if (global.ClivetDropzone && typeof global.ClivetDropzone.formatFileSize === "function") {
            return global.ClivetDropzone.formatFileSize(bytes);
        }
        return (Shell() && Shell().util) ? Shell().util.formatBytes(bytes) : "";
    }

    function syncDocumentTitle() {
        var ctrl = profile ? profile.ctrlDisplay : "";
        var sub = t("app_subtitle") || "Alarm Snapshot Analyzer";
        document.title = (ctrl ? ("Siemens " + ctrl + " \u2014 ") : "") + sub;
    }

    function getActiveUiLang() {
        if (Shell() && Shell().i18n && typeof Shell().i18n.getCurrentLang === "function") {
            return Shell().i18n.getCurrentLang();
        }
        return (document.documentElement && document.documentElement.lang) || "en";
    }

    function semHtml(str) {
        return Engine().renderSemanticHtml(str, { mode: "ui", rawMode: state.showRawCodes });
    }

    function semPlain(str, appendRaw) {
        return Engine().interpretText(str, { rawMode: state.showRawCodes, appendRaw: Boolean(appendRaw) });
    }

    function syncRawToggleBtn() {
        if (!els.btnToggleRaw) return;
        var hasKeys = Engine().getSemanticStats().totalKeys > 0;
        if (!hasKeys) {
            state.showRawCodes = false;
            els.btnToggleRaw.classList.add("hidden");
            els.btnToggleRaw.setAttribute("aria-pressed", "false");
            return;
        }
        var tipKey = state.showRawCodes ? "ui_rawToggleActiveTooltip" : "ui_rawToggleTooltip";
        els.btnToggleRaw.classList.remove("hidden");
        els.btnToggleRaw.setAttribute("aria-pressed", String(state.showRawCodes));
        els.btnToggleRaw.setAttribute("data-apple-hud", tipKey);
        els.btnToggleRaw.setAttribute("data-i18n-aria", tipKey);
        els.btnToggleRaw.setAttribute("aria-label", t(tipKey) || "RAW");
    }

    function compileActiveSemanticDict() {
        Engine().compileSemanticDict(global.CLIVET_ANALYZER_DICT || null, getActiveUiLang());
        syncRawToggleBtn();
    }

    function infoBtnHtml(key) {
        var aria = esc(t("ui_moreInfo") || "More information");
        return '<button type="button" class="hit-44 ana-info-btn" data-info-key="' + esc(key) +
            '" aria-label="' + aria + '" data-i18n-aria="ui_moreInfo" aria-haspopup="dialog">' +
            ICONS.info + "</button>";
    }

    function resolveRegistryPlaceholders() {
        var fallback = { sn: "AA7V9R9N0001", model: "CSRN-XHE2 90.4" };
        if (!profile || !global.CLIVET_ALARM_REGISTRY || !Array.isArray(global.CLIVET_ALARM_REGISTRY.systems)) {
            return fallback;
        }
        var systems = global.CLIVET_ALARM_REGISTRY.systems;
        var found = null;
        for (var i = 0; i < systems.length; i++) {
            if (systems[i] && systems[i].id === profile.id) {
                found = systems[i];
                break;
            }
        }
        if (!found || !Array.isArray(found.supportedUnits) || found.supportedUnits.length === 0) {
            return fallback;
        }
        var u = found.supportedUnits[0];
        var firstSeries = String(u.series || "").split(/[,(\s]+/)[0].trim().toUpperCase();
        var firstSize = String(u.sizes || "").split("-")[0].trim();
        var snPh = firstSeries ? (firstSeries + "00000001") : fallback.sn;
        var modelPh = u.model ? (u.model + (firstSize ? (" " + firstSize) : "")) : fallback.model;
        return { sn: snPh, model: modelPh };
    }

    /* ========================================================================
     * 4. STORAGE PERSISTENCE (100% BACKWARD-COMPATIBLE LEGACY KEYS)
     * ======================================================================== */
    function loadConfig() {
        var raw = Shell().storage.get(storageKeys.cfg);
        state.config = Engine().mergeSavedConfig(raw);
    }

    function saveConfig() {
        Shell().storage.set(storageKeys.cfg, JSON.stringify(state.config));
    }

    function getExportPrefs() {
        var raw = Shell().storage.get(storageKeys.exp);
        if (!raw) return Object.assign({}, EXPORT_DEFAULTS);
        try {
            var parsed = JSON.parse(raw);
            return Object.assign({}, EXPORT_DEFAULTS, (parsed && typeof parsed === "object") ? parsed : {});
        } catch (e) {
            return Object.assign({}, EXPORT_DEFAULTS);
        }
    }

    function saveExportPrefs(prefs) {
        Shell().storage.set(storageKeys.exp, JSON.stringify(prefs));
    }

    function getSearchPrefs() {
        var raw = Shell().storage.get(storageKeys.search);
        if (!raw) return { matchCase: false, wholeWord: false };
        try {
            var parsed = JSON.parse(raw);
            return {
                matchCase: Boolean(parsed && parsed.matchCase),
                wholeWord: Boolean(parsed && parsed.wholeWord)
            };
        } catch (e) {
            return { matchCase: false, wholeWord: false };
        }
    }

    function saveSearchPrefs() {
        var prefs = {
            matchCase: Boolean(els.matchCase && els.matchCase.checked),
            wholeWord: Boolean(els.wholeWord && els.wholeWord.checked)
        };
        Shell().storage.set(storageKeys.search, JSON.stringify(prefs));
    }

    function restoreSearchPrefs() {
        var prefs = getSearchPrefs();
        var hasOpts = Boolean(prefs.matchCase || prefs.wholeWord);
        if (els.matchCase) els.matchCase.checked = prefs.matchCase;
        if (els.wholeWord) els.wholeWord.checked = prefs.wholeWord;
        if (els.searchSettingsBadge) {
            els.searchSettingsBadge.classList.toggle("hidden", !hasOpts);
        }
        if (els.searchSettingsBtn) {
            els.searchSettingsBtn.classList.toggle("has-active-opts", hasOpts);
        }
    }

    /* ========================================================================
     * 5. HTML TEMPLATE BUILDERS (WORKSPACE, CONFIG TAB & OVERLAYS)
     * ======================================================================== */
    function buildAnalyzerConfigPaneHTML() {
        return (
            '<div class="ana-cfg-stack">' +
                '<div class="ana-cfg-intro">' +
                    '<h3 class="pane-section-title" data-i18n="cfg_paneTitle">Smart Insights Detection Thresholds</h3>' +
                    '<p class="theme-desc ana-cfg-intro-desc" data-i18n="cfg_paneDesc">These parameters control when the analyzer generates each type of Smart Insight.</p>' +
                "</div>" +

                '<section class="ana-cfg-card">' +
                    '<div class="ana-cfg-card-head">' +
                        '<div class="ana-cfg-card-meta">' +
                            '<div class="ana-cfg-card-title-row">' +
                                '<span class="ana-dot ana-dot-amber" aria-hidden="true"></span>' +
                                '<h4 class="ana-cfg-card-title" data-i18n="cfg_burstTitle">Bursts (Same Alarm)</h4>' +
                            "</div>" +
                            '<p class="ana-cfg-desc" data-i18n="cfg_burstDesc"></p>' +
                        "</div>" +
                        infoBtnHtml("infoBurstCfg") +
                    "</div>" +
                    '<div class="ana-cfg-inputs">' +
                        '<div class="ana-cfg-field">' +
                            '<label for="cfg-burst-window" class="ana-cfg-label" data-i18n="cfg_burstHours">Time Window</label>' +
                            '<div class="ana-cfg-num-row">' +
                                '<input type="number" id="cfg-burst-window" class="ana-num-input" min="5" max="1440" step="5" data-cfg-input="1">' +
                                '<span class="ana-cfg-unit" data-i18n="cfg_unitMin">min</span>' +
                            "</div>" +
                        "</div>" +
                        '<div class="ana-cfg-field">' +
                            '<label for="cfg-burst-occ" class="ana-cfg-label" data-i18n="cfg_burstMinOcc">Min. Occurrences</label>' +
                            '<div class="ana-cfg-num-row">' +
                                '<input type="number" id="cfg-burst-occ" class="ana-num-input" min="2" max="100" data-cfg-input="1">' +
                                '<span class="ana-cfg-unit" data-i18n="cfg_unitEvt">evt</span>' +
                            "</div>" +
                        "</div>" +
                    "</div>" +
                    '<div class="ana-cfg-preview is-amber">' +
                        '<span class="ana-cfg-preview-icon" aria-hidden="true">' + ICONS.eye + "</span>" +
                        '<p class="ana-cfg-preview-copy"><span class="ana-cfg-preview-lbl" data-i18n="cfg_livePreview">Live Preview:</span> <span id="preview-burst-text" class="ana-cfg-preview-text"></span></p>' +
                    "</div>" +
                "</section>" +

                '<section class="ana-cfg-card">' +
                    '<div class="ana-cfg-card-head">' +
                        '<div class="ana-cfg-card-meta">' +
                            '<div class="ana-cfg-card-title-row">' +
                                '<span class="ana-dot ana-dot-orange" aria-hidden="true"></span>' +
                                '<h4 class="ana-cfg-card-title" data-i18n="cfg_mixedTitle">Mixed Bursts (Multi-Alarm)</h4>' +
                            "</div>" +
                            '<p class="ana-cfg-desc" data-i18n="cfg_mixedDesc"></p>' +
                        "</div>" +
                        infoBtnHtml("infoMixedCfg") +
                    "</div>" +
                    '<div class="ana-cfg-inputs">' +
                        '<div class="ana-cfg-field">' +
                            '<label for="cfg-mixed-window" class="ana-cfg-label" data-i18n="cfg_burstHours">Time Window</label>' +
                            '<div class="ana-cfg-num-row">' +
                                '<input type="number" id="cfg-mixed-window" class="ana-num-input" min="5" max="1440" step="5" data-cfg-input="1">' +
                                '<span class="ana-cfg-unit" data-i18n="cfg_unitMin">min</span>' +
                            "</div>" +
                        "</div>" +
                        '<div class="ana-cfg-field">' +
                            '<label for="cfg-mixed-events" class="ana-cfg-label" data-i18n="cfg_burstMinOcc">Min. Occurrences</label>' +
                            '<div class="ana-cfg-num-row">' +
                                '<input type="number" id="cfg-mixed-events" class="ana-num-input" min="3" max="200" data-cfg-input="1">' +
                                '<span class="ana-cfg-unit" data-i18n="cfg_unitEvt">evt</span>' +
                            "</div>" +
                        "</div>" +
                    "</div>" +
                    '<div class="ana-cfg-preview is-orange">' +
                        '<span class="ana-cfg-preview-icon" aria-hidden="true">' + ICONS.eye + "</span>" +
                        '<p class="ana-cfg-preview-copy"><span class="ana-cfg-preview-lbl" data-i18n="cfg_livePreview">Live Preview:</span> <span id="preview-mixed-text" class="ana-cfg-preview-text"></span></p>' +
                    "</div>" +
                "</section>" +

                '<section class="ana-cfg-card">' +
                    '<div class="ana-cfg-card-head">' +
                        '<div class="ana-cfg-card-meta">' +
                            '<div class="ana-cfg-card-title-row">' +
                                '<span class="ana-dot ana-dot-indigo" aria-hidden="true"></span>' +
                                '<h4 class="ana-cfg-card-title" data-i18n="cfg_cyclicTitle">Daily Cyclic Patterns</h4>' +
                            "</div>" +
                            '<p class="ana-cfg-desc" data-i18n="cfg_cyclicDesc"></p>' +
                        "</div>" +
                        infoBtnHtml("infoCyclicCfg") +
                    "</div>" +
                    '<div class="ana-cfg-inputs">' +
                        '<div class="ana-cfg-field">' +
                            '<label for="cfg-cyclic-window" class="ana-cfg-label" data-i18n="cfg_cyclicWindow">Tolerance Window</label>' +
                            '<div class="ana-cfg-num-row">' +
                                '<input type="number" id="cfg-cyclic-window" class="ana-num-input" min="5" max="120" step="5" data-cfg-input="1">' +
                                '<span class="ana-cfg-unit" data-i18n="cfg_unitMin">min</span>' +
                            "</div>" +
                        "</div>" +
                        '<div class="ana-cfg-field">' +
                            '<label for="cfg-cyclic-days" class="ana-cfg-label" data-i18n="cfg_cyclicMinDays">Min. Distinct Days</label>' +
                            '<div class="ana-cfg-num-row">' +
                                '<input type="number" id="cfg-cyclic-days" class="ana-num-input" min="2" max="30" data-cfg-input="1">' +
                                '<span class="ana-cfg-unit" data-i18n="cfg_unitDay">d</span>' +
                            "</div>" +
                        "</div>" +
                    "</div>" +
                    '<div class="ana-cfg-preview is-indigo">' +
                        '<span class="ana-cfg-preview-icon" aria-hidden="true">' + ICONS.eye + "</span>" +
                        '<p class="ana-cfg-preview-copy"><span class="ana-cfg-preview-lbl" data-i18n="cfg_livePreview">Live Preview:</span> <span id="preview-cyclic-text" class="ana-cfg-preview-text"></span></p>' +
                    "</div>" +
                "</section>" +

                '<section class="ana-cfg-card">' +
                    '<div class="ana-cfg-card-head">' +
                        '<div class="ana-cfg-card-meta">' +
                            '<div class="ana-cfg-card-title-row">' +
                                '<span class="ana-dot ana-dot-muted" aria-hidden="true"></span>' +
                                '<h4 class="ana-cfg-card-title" data-i18n="cfg_clusterTitle">Time-of-Day Concentration</h4>' +
                            "</div>" +
                            '<p class="ana-cfg-desc" data-i18n="cfg_clusterDesc"></p>' +
                        "</div>" +
                        infoBtnHtml("infoClusterCfg") +
                    "</div>" +
                    '<div class="ana-cfg-inputs">' +
                        '<div class="ana-cfg-field">' +
                            '<label for="cfg-cluster-hours" class="ana-cfg-label" data-i18n="cfg_clusterHours">Cluster Window</label>' +
                            '<div class="ana-cfg-num-row">' +
                                '<input type="number" id="cfg-cluster-hours" class="ana-num-input" min="1" max="12" data-cfg-input="1">' +
                                '<span class="ana-cfg-unit" data-i18n="cfg_unitHour">h</span>' +
                            "</div>" +
                        "</div>" +
                        '<div class="ana-cfg-field">' +
                            '<label for="cfg-cluster-perc" class="ana-cfg-label" data-i18n="cfg_clusterThreshold">Required Concentration</label>' +
                            '<div class="ana-cfg-num-row">' +
                                '<input type="number" id="cfg-cluster-perc" class="ana-num-input" min="30" max="95" step="5" data-cfg-input="1">' +
                                '<span class="ana-cfg-unit">%</span>' +
                            "</div>" +
                        "</div>" +
                    "</div>" +
                    '<div class="ana-cfg-preview is-neutral">' +
                        '<span class="ana-cfg-preview-icon" aria-hidden="true">' + ICONS.eye + "</span>" +
                        '<p class="ana-cfg-preview-copy"><span class="ana-cfg-preview-lbl" data-i18n="cfg_livePreview">Live Preview:</span> <span id="preview-cluster-text" class="ana-cfg-preview-text"></span></p>' +
                    "</div>" +
                "</section>" +

                '<div class="ana-cfg-footer">' +
                    '<button type="button" id="btn-restore-defaults" class="hit-44 hig-btn hig-btn-destructive hig-btn-sm" disabled>' +
                        ICONS.reset +
                        '<span data-i18n="cfg_resetDefault">Restore Default Thresholds</span>' +
                    "</button>" +
                    '<span id="cfg-saved-pill" class="ana-cfg-saved-pill" role="status" aria-live="polite">' +
                        ICONS.check +
                        '<span data-i18n="cfg_saved">Saved</span>' +
                    "</span>" +
                "</div>" +
            "</div>"
        );
    }

    function mountWorkspaceDOM(root) {
        var ph = resolveRegistryPlaceholders();
        root.classList.add("ana-main");
        root.innerHTML =
            '<div id="view-upload" class="view-layer view-active js-only">' +
                '<div id="dropzone-host" class="ana-dropzone-host"></div>' +
            "</div>" +

            '<div id="view-workspace" class="view-layer view-hidden js-only" inert>' +
                '<div id="main-tabs-nav" class="ana-toolbar-wrap">' +
                    '<div id="main-toolbar" class="ana-toolbar">' +
                        '<div id="workspace-tabs-track" class="segmented-track ana-toolbar-tabs" role="tablist">' +
                            '<div id="workspace-tab-pill" class="seg-pill-indicator" aria-hidden="true"></div>' +
                            '<button type="button" id="nav-dashboard" class="ana-seg-btn" role="tab" tabindex="0" aria-selected="true" aria-controls="main-tab-dashboard" data-workspace-tab="dashboard">' +
                                '<span data-i18n="nav_dashboard">Dashboard</span>' +
                            "</button>" +
                            '<button type="button" id="nav-log" class="ana-seg-btn" role="tab" tabindex="-1" aria-selected="false" aria-controls="main-tab-log" data-workspace-tab="log">' +
                                '<span data-i18n="nav_log">Event Log</span>' +
                                '<span id="nav-log-count" class="ana-tab-count hidden"></span>' +
                            "</button>" +
                        "</div>" +
                        '<div id="shelf-switcher-group" class="ana-shelf-group hidden">' +
                            '<button type="button" id="btn-snapshot-shelf" class="hit-44-y ana-shelf-trigger" aria-haspopup="dialog" aria-expanded="false" aria-controls="snapshot-shelf-root" data-apple-hud="ui_shelfTooltip" data-i18n-aria="ui_shelfTooltip">' +
                                '<span class="ana-shelf-trigger-icon" aria-hidden="true">' + ICONS.stack + "</span>" +
                                '<span id="file-chip-name" class="ana-shelf-name" data-hud-if-truncated="1"></span>' +
                                '<span id="shelf-count-badge" class="ana-shelf-badge"></span>' +
                                '<span class="ana-shelf-chevron" aria-hidden="true">' + ICONS.chevronDownXs + "</span>" +
                            "</button>" +
                            '<div id="shelf-stepper" class="ana-shelf-stepper hidden">' +
                                '<button type="button" id="btn-shelf-prev" class="hit-44-y ana-shelf-step-btn" data-apple-hud="shelf_prev" data-i18n-aria="shelf_prev" aria-label="Previous snapshot">' + ICONS.chevronLeft + "</button>" +
                                '<button type="button" id="btn-shelf-next" class="hit-44-y ana-shelf-step-btn" data-apple-hud="shelf_next" data-i18n-aria="shelf_next" aria-label="Next snapshot">' + ICONS.chevronRight + "</button>" +
                            "</div>" +
                        "</div>" +
                        '<div class="ana-toolbar-btns">' +
                            '<button type="button" id="btn-toggle-raw" class="hit-44 hig-btn hig-btn-secondary ana-toolbar-btn ana-raw-toggle-btn hidden" aria-pressed="false" data-apple-hud="ui_rawToggleTooltip" data-i18n-aria="ui_rawToggleTooltip" aria-label="Show original .txt codes (Alt+R)">' +
                                '<span class="ana-raw-toggle-dot" aria-hidden="true"></span>' +
                                '<span data-i18n="ui_rawToggle">RAW</span>' +
                            "</button>" +
                            '<button type="button" id="btn-load-new" class="hit-44 hig-btn hig-btn-secondary ana-toolbar-btn" data-apple-hud="ui_loadNewTooltip" data-i18n-aria="ui_btnLoadNew" aria-label="Load File">' +
                                ICONS.upload +
                                '<span class="ana-toolbar-btn-label" data-i18n="ui_btnLoadNew">Load File</span>' +
                            "</button>" +
                            '<button type="button" id="print-btn" class="hit-44 hig-btn hig-btn-primary ana-toolbar-btn" data-apple-hud="ui_btnPdf" data-i18n-aria="ui_btnPdf" aria-label="Print / Export" aria-haspopup="dialog">' +
                                ICONS.print +
                                '<span class="ana-toolbar-btn-label" data-i18n="ui_btnPdf">Print / Export</span>' +
                            "</button>" +
                        "</div>" +
                    "</div>" +
                "</div>" +

                '<div id="workspace-stage" class="ana-workspace-stage">' +
                '<div id="main-tab-dashboard" class="ana-tab-panel custom-scrollbar" role="tabpanel" aria-labelledby="nav-dashboard">' +
                    '<div class="ana-dash-stack">' +
                        '<section id="kpiStrip" class="ana-kpi-grid hidden" aria-live="polite"></section>' +
                        '<section id="insightsContainer" class="hig-card ana-section-card hidden" aria-labelledby="ui-insights-heading">' +
                            '<div class="ana-section-header">' +
                                '<div class="ana-section-title-group">' +
                                    '<div class="ana-section-icon is-indigo" aria-hidden="true">' + ICONS.bulb + "</div>" +
                                    '<div class="ana-section-title-row">' +
                                        '<h2 id="ui-insights-heading" class="ana-section-title" data-i18n="ui_insightsTitle">Smart Insights</h2>' +
                                        infoBtnHtml("infoInsights") +
                                    "</div>" +
                                "</div>" +
                            "</div>" +
                            '<div id="insightsList" class="ana-insights-stack"></div>' +
                            '<div id="insights-expand-slot"></div>' +
                        "</section>" +
                        '<section id="summaryContainer" class="hig-card ana-section-card hidden" aria-labelledby="ui-summary-heading">' +
                            '<div class="ana-section-header">' +
                                '<div class="ana-section-title-group">' +
                                    '<div class="ana-section-icon is-blue" aria-hidden="true">' + ICONS.bars + "</div>" +
                                    '<div class="ana-section-title-col">' +
                                        '<div class="ana-section-title-row">' +
                                            '<h2 id="ui-summary-heading" class="ana-section-title" data-i18n="ui_summaryTitle">Alarm Summary</h2>' +
                                            infoBtnHtml("infoSummary") +
                                        "</div>" +
                                        '<span id="summary-global-period" class="ana-period-line"></span>' +
                                    "</div>" +
                                "</div>" +
                                '<button type="button" id="summary-collapse-all" class="hit-44 hig-btn hig-btn-tinted hig-btn-sm" disabled data-apple-hud="ui_collapseAllTitle" data-i18n-aria="ui_collapseAllTitle">' +
                                    ICONS.collapseAll +
                                    '<span data-i18n="ui_collapseAll">Collapse All</span>' +
                                "</button>" +
                            "</div>" +
                            '<div id="simultSlot" class="ana-simult-slot"></div>' +
                            '<div id="summaryList" class="ana-list-surface"></div>' +
                            '<div id="summary-expand-slot"></div>' +
                        "</section>" +
                    "</div>" +
                "</div>" +

                '<div id="main-tab-log" class="ana-tab-panel custom-scrollbar" role="tabpanel" aria-labelledby="nav-log">' +
                    '<div class="ana-log-stack">' +
                        '<div id="searchSection" class="ana-search-bar hidden">' +
                            '<div class="ana-search-row">' +
                                '<div class="ana-search-field" role="search">' +
                                    '<span class="ana-search-field-icon" aria-hidden="true">' + ICONS.search + "</span>" +
                                    '<label for="searchInput" class="sr-only" data-i18n="ui_search">Search…</label>' +
                                    '<input type="search" id="searchInput" class="ana-search-input" enterkeyhint="search" autocomplete="off" spellcheck="false" data-i18n-placeholder="ui_search" placeholder="Search…" data-apple-hud="ui_shortcutSearch">' +
                                    '<div class="ana-search-controls">' +
                                        '<div id="searchCounterBadge" class="ana-search-nav-group">' +
                                            '<output id="searchCounterDisplay" class="ana-search-counter" aria-live="polite"></output>' +
                                            '<button type="button" id="search-prev" class="hit-44 ana-search-mini-btn" data-apple-hud="ui_prevResult" data-i18n-aria="ui_prevResult">' + ICONS.chevronUp + "</button>" +
                                            '<button type="button" id="search-next" class="hit-44 ana-search-mini-btn" data-apple-hud="ui_nextResult" data-i18n-aria="ui_nextResult">' + ICONS.chevronDownSm + "</button>" +
                                        "</div>" +
                                        '<button type="button" id="searchClearBtn" class="hit-44 ana-search-clear-btn" data-apple-hud="ui_clearFilter" data-i18n-aria="ui_clearFilter">' + ICONS.clearCircle + "</button>" +
                                    "</div>" +
                                "</div>" +
                                '<button type="button" id="chip-simult" class="hit-44 ana-tool-chip" aria-pressed="false" data-apple-hud="simultBadge" data-i18n-aria="simultBadge">' +
                                    ICONS.layers +
                                    '<span class="ana-chip-label-md" data-i18n="simultBadge">Simultaneous</span>' +
                                "</button>" +
                                '<div class="ana-dropdown-anchor">' +
                                    '<button type="button" id="searchSettingsBtn" class="hit-44 ana-tool-chip is-icon-only" aria-haspopup="true" aria-expanded="false" aria-controls="searchSettingsDropdown" data-apple-hud="ui_searchOptions" data-i18n-aria="ui_searchOptions">' +
                                        '<span id="gearIconSvg" class="ana-gear-svg" aria-hidden="true">' + ICONS.gear + "</span>" +
                                        '<span id="searchSettingsBadge" class="ana-status-dot-sm hidden" aria-hidden="true"></span>' +
                                    "</button>" +
                                    '<div id="searchSettingsDropdown" class="ana-dropdown-menu" role="region" aria-labelledby="ui-search-opts-lbl">' +
                                        '<div id="ui-search-opts-lbl" class="ana-dropdown-eyebrow" data-i18n="ui_searchOptions">Search Options</div>' +
                                        '<label class="ana-check-row">' +
                                            '<input type="checkbox" id="matchCase" class="sr-only">' +
                                            '<span data-i18n="ui_matchCase">Match Case</span>' +
                                            '<span class="ana-mini-switch" aria-hidden="true"><span class="ana-mini-switch-thumb"></span></span>' +
                                        "</label>" +
                                        '<label class="ana-check-row">' +
                                            '<input type="checkbox" id="wholeWord" class="sr-only">' +
                                            '<span data-i18n="ui_wholeWord">Whole Word</span>' +
                                            '<span class="ana-mini-switch" aria-hidden="true"><span class="ana-mini-switch-thumb"></span></span>' +
                                        "</label>" +
                                    "</div>" +
                                "</div>" +
                                '<button type="button" id="btn-collapse-all" class="hit-44 ana-tool-chip" disabled data-apple-hud="ui_collapseAllTitle" data-i18n-aria="ui_collapseAllTitle">' +
                                    ICONS.collapseAll +
                                    '<span class="ana-chip-label-lg" data-i18n="ui_collapseAll">Collapse All</span>' +
                                "</button>" +
                            "</div>" +
                        "</div>" +
                        '<div id="alarmsContainer" class="ana-log-surface"></div>' +
                        '<div id="search-empty-state" class="ana-empty-state hidden" role="status" aria-live="polite">' +
                            '<div class="ana-empty-icon" aria-hidden="true">' + ICONS.search + "</div>" +
                            '<h3 data-i18n="ui_emptySearchTitle">No matching events found</h3>' +
                            '<p data-i18n="ui_emptySearchDesc">Try adjusting your search or the search options.</p>' +
                            '<button type="button" id="btn-empty-clear-filter" class="hit-44 hig-btn hig-btn-tinted hig-btn-sm" data-i18n="ui_clearFilter">Clear Filter</button>' +
                        "</div>" +
                    "</div>" +
                "</div>" +
                "</div>" +
            "</div>";

        var overlaysWrap = document.createElement("div");
        overlaysWrap.className = "contents-wrap js-only";
        overlaysWrap.innerHTML =
            '<button type="button" id="scroll-to-top-btn" class="hit-44 ana-scroll-top" data-apple-hud="ui_scrollTop" data-i18n-aria="ui_scrollTop" aria-label="Scroll to Top">' +
                ICONS.arrowUp +
            "</button>" +

            '<div id="drilldown-drawer-root" class="ana-drawer-root" aria-hidden="true" inert>' +
                '<div id="drilldown-drawer-overlay" class="ana-overlay-backdrop"></div>' +
                '<div id="drilldown-drawer" class="ana-drawer-panel" role="dialog" aria-modal="true" aria-labelledby="drilldown-title">' +
                    '<header class="ana-drawer-header">' +
                        '<div class="ana-drawer-top">' +
                            '<div class="ana-drawer-titles">' +
                                '<p id="drilldown-eyebrow" class="ana-drawer-eyebrow" data-i18n="ui_drilldown_title">Alarm Detail</p>' +
                                '<h2 id="drilldown-title" class="ana-drawer-title"></h2>' +
                            "</div>" +
                            '<button type="button" id="btn-close-drawer" class="hit-44 hig-modal-close" data-i18n-aria="ui_closePanel" aria-label="Close panel">' + ICONS.close + "</button>" +
                        "</div>" +
                        '<dl id="drilldown-stats" class="ana-drawer-stats"></dl>' +
                        '<div id="drilldown-range" class="ana-drawer-range hidden">' +
                            ICONS.clock +
                            '<span id="drilldown-range-text" class="ana-drawer-range-text"></span>' +
                            '<button type="button" id="drilldown-range-clear" class="hit-44 ana-drawer-range-clear" data-apple-hud="ui_showAllOcc" data-i18n-aria="ui_showAllOcc" aria-label="Show All Occurrences">' + ICONS.close + "</button>" +
                        "</div>" +
                    "</header>" +
                    '<div class="ana-drawer-listbar">' +
                        '<span id="drilldown-count" class="ana-drawer-count"></span>' +
                        '<button type="button" id="drilldown-toggle-all" class="hit-44 hig-btn hig-btn-plain" aria-pressed="false">' +
                            ICONS.expandAll +
                            '<span id="drilldown-toggle-all-text" data-i18n="ui_expandAll">Expand All</span>' +
                        "</button>" +
                    "</div>" +
                    '<div id="drilldown-content" class="ana-drawer-content custom-scrollbar"></div>' +
                "</div>" +
            "</div>" +

            '<div id="snapshot-shelf-root" class="ana-drawer-root" aria-hidden="true" inert>' +
                '<div id="snapshot-shelf-overlay" class="ana-overlay-backdrop"></div>' +
                '<div id="snapshot-shelf-panel" class="ana-drawer-panel ana-shelf-drawer-panel" role="dialog" aria-modal="true" aria-labelledby="shelf-drawer-title">' +
                    '<header class="ana-drawer-header">' +
                        '<div class="ana-shelf-head-row">' +
                            '<div class="ana-shelf-head-left">' +
                                '<div class="ana-shelf-head-icon" aria-hidden="true">' + ICONS.stack + "</div>" +
                                '<div class="ana-shelf-head-titles">' +
                                    '<h2 id="shelf-drawer-title" class="ana-drawer-title" data-i18n="shelf_title">Loaded Snapshots</h2>' +
                                    '<span id="shelf-drawer-count" class="neutral-badge">0</span>' +
                                "</div>" +
                            "</div>" +
                            '<div class="ana-shelf-head-actions">' +
                                '<button type="button" id="btn-shelf-add" class="hit-44 hig-btn hig-btn-tinted hig-btn-sm">' +
                                    ICONS.plus +
                                    '<span data-i18n="shelf_addBtn">Add .txt</span>' +
                                "</button>" +
                                '<button type="button" id="btn-close-shelf" class="hit-44 hig-modal-close" data-i18n-aria="ui_closePanel" aria-label="Close panel">' + ICONS.close + "</button>" +
                            "</div>" +
                        "</div>" +
                        '<div id="shelf-search-wrap" class="ana-shelf-search-wrap hidden">' +
                            '<div class="spotlight-box" role="search">' +
                                '<span class="spotlight-icon" aria-hidden="true">' + ICONS.search + "</span>" +
                                '<label for="shelf-search-input" class="sr-only" data-i18n="shelf_searchPh">Filter snapshots…</label>' +
                                '<input type="search" id="shelf-search-input" class="spotlight-input" autocomplete="off" spellcheck="false" data-i18n-placeholder="shelf_searchPh" placeholder="Filter snapshots…">' +
                                '<button type="button" id="shelf-search-clear" class="hit-44 spotlight-clear-btn hidden" data-i18n-aria="ui_clearFilter" aria-label="Clear Filter">' + ICONS.clearCircle + "</button>" +
                            "</div>" +
                        "</div>" +
                    "</header>" +
                    '<div id="shelf-list-content" class="ana-drawer-content ana-shelf-content custom-scrollbar"></div>' +
                    '<footer id="shelf-drawer-footer" class="ana-shelf-footer hidden">' +
                        '<p class="ana-shelf-footer-note" data-i18n="shelf_footerNote">One snapshot is analyzed at a time. Drop .txt files anywhere to add more.</p>' +
                        '<button type="button" id="btn-shelf-clear-others" class="hit-44 hig-btn hig-btn-destructive hig-btn-sm" data-i18n="shelf_clearOthers">Remove Inactive</button>' +
                    "</footer>" +
                "</div>" +
            "</div>" +

            '<div id="export-modal" class="ana-sheet-root" aria-hidden="true" inert>' +
                '<div id="export-modal-bg" class="ana-overlay-backdrop"></div>' +
                '<div id="export-modal-content" class="ana-sheet-dialog" role="dialog" aria-modal="true" aria-labelledby="export-modal-title" aria-describedby="export-modal-desc">' +
                    '<header class="ana-sheet-header">' +
                        '<div class="ana-sheet-head-left">' +
                            '<div class="ana-sheet-icon" aria-hidden="true">' + ICONS.pdfDoc + "</div>" +
                            "<div>" +
                                '<h3 id="export-modal-title" class="ana-sheet-title" data-i18n="exp_title">Export PDF Report</h3>' +
                                '<p id="export-modal-desc" class="ana-sheet-subtitle" data-i18n="exp_subtitle">Printable report of the loaded snapshot, ready to save as PDF.</p>' +
                            "</div>" +
                        "</div>" +
                        '<button type="button" id="btn-close-export" class="hit-44 hig-modal-close" data-i18n-aria="ui_closePanel" aria-label="Close panel">' + ICONS.close + "</button>" +
                    "</header>" +
                    '<div class="ana-sheet-body custom-scrollbar">' +
                        '<fieldset class="ana-fieldset">' +
                            '<legend class="ana-legend" data-i18n="exp_details">Unit Details</legend>' +
                            '<div class="ana-input-grid">' +
                                '<label class="ana-field-label">' +
                                    '<span class="ana-field-label-txt" data-i18n="ui_printSn">Serial Number</span>' +
                                    '<input type="text" id="snInput" class="ana-text-input" autocomplete="off" spellcheck="false" placeholder="' + esc(ph.sn) + '">' +
                                "</label>" +
                                '<label class="ana-field-label">' +
                                    '<span class="ana-field-label-txt" data-i18n="ui_printModel">Model &amp; Size</span>' +
                                    '<input type="text" id="modelInput" class="ana-text-input" autocomplete="off" spellcheck="false" placeholder="' + esc(ph.model) + '">' +
                                "</label>" +
                            "</div>" +
                        "</fieldset>" +
                        '<fieldset class="ana-fieldset">' +
                            '<legend class="ana-legend" data-i18n="exp_sections">Report Content</legend>' +
                            '<div class="ana-switch-list">' +
                                buildExportSwitchRow("exp-insights", "insights", "ui_insightsTitle", "") +
                                buildExportSwitchRow("exp-summary", "summary", "ui_summaryTitle", "") +
                                buildExportSwitchRow("exp-simult", "simult", "simultTitle", "") +
                                buildExportSwitchRow("exp-log", "log", "nav_log", "") +
                                buildExportSwitchRow("exp-params", "params", "exp_params", '<span data-i18n="cat_general">General</span> \u00B7 <span data-i18n="cat_circ1">Circuit 1</span> \u00B7 <span data-i18n="cat_circ2">Circuit 2</span>') +
                                buildExportSwitchRow("exp-rawcodes", "rawCodes", "exp_rawCodes", '<span data-i18n="exp_rawCodesSub">Appends the raw controller code next to translated labels</span>') +
                            "</div>" +
                        "</fieldset>" +
                        '<p class="ana-pdf-hint">' +
                            ICONS.info +
                            '<span data-i18n="pdfHint">In the print dialog, choose “Save as PDF” as the destination.</span>' +
                        "</p>" +
                    "</div>" +
                    '<footer class="ana-sheet-footer">' +
                        '<button type="button" id="btn-cancel-export" class="hit-44 hig-btn hig-btn-secondary" data-i18n="cancel">Cancel</button>' +
                        '<button type="button" id="modal-btn-print" class="hit-44 hig-btn hig-btn-primary">' +
                            '<span id="spin-print" class="hidden" aria-hidden="true">' + ICONS.spinner + "</span>" +
                            '<span id="text-print" data-i18n="genPdf">Generate PDF</span>' +
                        "</button>" +
                    "</footer>" +
                "</div>" +
            "</div>" +

            '<div id="info-popover" class="ana-info-popover custom-scrollbar" role="dialog" aria-hidden="true"></div>' +
            '<div id="viz-hover-tip" class="ana-viz-tip" role="tooltip" aria-hidden="true">' +
                '<div class="ana-viz-tip-body">' +
                    '<span id="viz-tip-title" class="ana-viz-tip-title"></span>' +
                    '<span id="viz-tip-sub" class="ana-viz-tip-sub"></span>' +
                "</div>" +
                '<span class="ana-viz-tip-arrow" aria-hidden="true"></span>' +
            "</div>" +
            '<div id="semantic-hover-tip" class="ana-sem-tip" role="tooltip" aria-hidden="true">' +
                '<div class="ana-sem-tip-card">' +
                    '<div class="ana-sem-tip-head">' +
                        '<span id="sem-tip-label" class="ana-sem-tip-label"></span>' +
                        '<span id="sem-tip-en" class="ana-sem-en-pill hidden" data-i18n="ui_semanticEnFallback">EN</span>' +
                    "</div>" +
                    '<div class="ana-sem-tip-raw-bar">' +
                        '<span class="ana-sem-raw-badge" data-i18n="ui_semanticRawBadge">RAW</span>' +
                        '<code id="sem-tip-raw" class="ana-sem-raw-code"></code>' +
                    "</div>" +
                "</div>" +
                '<span class="ana-sem-tip-arrow" aria-hidden="true"></span>' +
            "</div>" +
            '<div id="print-scrim" class="ana-print-scrim" role="status" aria-live="polite" aria-hidden="true">' +
                '<div class="ana-print-scrim-pill">' +
                    ICONS.spinner +
                    '<span id="print-scrim-text" data-i18n="exp_preparing">Preparing print preview…</span>' +
                "</div>" +
            "</div>";

        document.body.appendChild(overlaysWrap);
    }

    function buildExportSwitchRow(btnId, prefKey, labelKey, subHtml) {
        var lblId = btnId + "-lbl";
        return '<div class="ana-switch-row" data-switch-row="' + esc(btnId) + '">' +
            '<span class="ana-switch-meta">' +
                '<span id="' + esc(lblId) + '" class="ana-switch-title" data-i18n="' + esc(labelKey) + '"></span>' +
                (subHtml ? ('<span class="ana-switch-sub">' + subHtml + "</span>") : "") +
            "</span>" +
            '<button type="button" id="' + esc(btnId) + '" role="switch" aria-checked="true" aria-labelledby="' + esc(lblId) +
                '" class="clv-hig-switch" data-export-pref="' + esc(prefKey) + '">' +
                '<span class="clv-hig-switch-thumb" aria-hidden="true"></span>' +
            "</button>" +
        "</div>";
    }

    function cacheDomRefs() {
        els.viewUpload = document.getElementById("view-upload");
        els.viewWorkspace = document.getElementById("view-workspace");
        els.dropzoneHost = document.getElementById("dropzone-host");
        els.mainTabsNav = document.getElementById("main-tabs-nav");
        els.tabsTrack = document.getElementById("workspace-tabs-track");
        els.tabsPill = document.getElementById("workspace-tab-pill");
        els.navDash = document.getElementById("nav-dashboard");
        els.navLog = document.getElementById("nav-log");
        els.navLogCount = document.getElementById("nav-log-count");
        els.shelfSwitcherGroup = document.getElementById("shelf-switcher-group");
        els.btnSnapshotShelf = document.getElementById("btn-snapshot-shelf");
        els.fileChipName = document.getElementById("file-chip-name");
        els.shelfCountBadge = document.getElementById("shelf-count-badge");
        els.shelfStepper = document.getElementById("shelf-stepper");
        els.btnShelfPrev = document.getElementById("btn-shelf-prev");
        els.btnShelfNext = document.getElementById("btn-shelf-next");
        els.btnToggleRaw = document.getElementById("btn-toggle-raw");
        els.btnLoadNew = document.getElementById("btn-load-new");
        els.printBtn = document.getElementById("print-btn");
        els.workspaceStage = document.getElementById("workspace-stage");
        els.tabDash = document.getElementById("main-tab-dashboard");
        els.tabLog = document.getElementById("main-tab-log");
        els.kpiStrip = document.getElementById("kpiStrip");
        els.insightsContainer = document.getElementById("insightsContainer");
        els.insightsList = document.getElementById("insightsList");
        els.insightsExpandSlot = document.getElementById("insights-expand-slot");
        els.summaryContainer = document.getElementById("summaryContainer");
        els.summaryGlobalPeriod = document.getElementById("summary-global-period");
        els.summaryCollapseAll = document.getElementById("summary-collapse-all");
        els.simultSlot = document.getElementById("simultSlot");
        els.summaryList = document.getElementById("summaryList");
        els.summaryExpandSlot = document.getElementById("summary-expand-slot");
        els.searchSection = document.getElementById("searchSection");
        els.searchInput = document.getElementById("searchInput");
        els.searchCounterBadge = document.getElementById("searchCounterBadge");
        els.searchCounterDisplay = document.getElementById("searchCounterDisplay");
        els.searchPrev = document.getElementById("search-prev");
        els.searchNext = document.getElementById("search-next");
        els.searchClearBtn = document.getElementById("searchClearBtn");
        els.chipSimult = document.getElementById("chip-simult");
        els.searchSettingsBtn = document.getElementById("searchSettingsBtn");
        els.gearIconSvg = document.getElementById("gearIconSvg");
        els.searchSettingsBadge = document.getElementById("searchSettingsBadge");
        els.searchSettingsDropdown = document.getElementById("searchSettingsDropdown");
        els.matchCase = document.getElementById("matchCase");
        els.wholeWord = document.getElementById("wholeWord");
        els.btnCollapseAll = document.getElementById("btn-collapse-all");
        els.alarmsContainer = document.getElementById("alarmsContainer");
        els.searchEmptyState = document.getElementById("search-empty-state");
        els.btnEmptyClearFilter = document.getElementById("btn-empty-clear-filter");
        els.scrollTopBtn = document.getElementById("scroll-to-top-btn");
        els.drawerRoot = document.getElementById("drilldown-drawer-root");
        els.drawerOverlay = document.getElementById("drilldown-drawer-overlay");
        els.drawerPanel = document.getElementById("drilldown-drawer");
        els.drawerEyebrow = document.getElementById("drilldown-eyebrow");
        els.drawerTitle = document.getElementById("drilldown-title");
        els.drawerStats = document.getElementById("drilldown-stats");
        els.drawerRange = document.getElementById("drilldown-range");
        els.drawerRangeText = document.getElementById("drilldown-range-text");
        els.drawerRangeClear = document.getElementById("drilldown-range-clear");
        els.drawerCount = document.getElementById("drilldown-count");
        els.drawerToggleAll = document.getElementById("drilldown-toggle-all");
        els.drawerToggleAllText = document.getElementById("drilldown-toggle-all-text");
        els.drawerContent = document.getElementById("drilldown-content");
        els.btnCloseDrawer = document.getElementById("btn-close-drawer");
        els.shelfRoot = document.getElementById("snapshot-shelf-root");
        els.shelfOverlay = document.getElementById("snapshot-shelf-overlay");
        els.shelfPanel = document.getElementById("snapshot-shelf-panel");
        els.shelfDrawerCount = document.getElementById("shelf-drawer-count");
        els.btnShelfAdd = document.getElementById("btn-shelf-add");
        els.btnCloseShelf = document.getElementById("btn-close-shelf");
        els.shelfSearchWrap = document.getElementById("shelf-search-wrap");
        els.shelfSearchInput = document.getElementById("shelf-search-input");
        els.shelfSearchClear = document.getElementById("shelf-search-clear");
        els.shelfListContent = document.getElementById("shelf-list-content");
        els.shelfDrawerFooter = document.getElementById("shelf-drawer-footer");
        els.btnShelfClearOthers = document.getElementById("btn-shelf-clear-others");
        els.exportModal = document.getElementById("export-modal");
        els.exportBg = document.getElementById("export-modal-bg");
        els.exportDialog = document.getElementById("export-modal-content");
        els.btnCloseExport = document.getElementById("btn-close-export");
        els.btnCancelExport = document.getElementById("btn-cancel-export");
        els.btnPrintExec = document.getElementById("modal-btn-print");
        els.spinPrint = document.getElementById("spin-print");
        els.snInput = document.getElementById("snInput");
        els.modelInput = document.getElementById("modelInput");
        els.infoPopover = document.getElementById("info-popover");
        els.vizTip = document.getElementById("viz-hover-tip");
        els.vizTipTitle = document.getElementById("viz-tip-title");
        els.vizTipSub = document.getElementById("viz-tip-sub");
        els.semTip = document.getElementById("semantic-hover-tip");
        els.semTipLabel = document.getElementById("sem-tip-label");
        els.semTipEn = document.getElementById("sem-tip-en");
        els.semTipRaw = document.getElementById("sem-tip-raw");
        els.printScrim = document.getElementById("print-scrim");
        els.printScrimText = document.getElementById("print-scrim-text");
    }

    /* ========================================================================
     * 6. GPU VIEW LAYER SWITCHING, WORKSPACE TABS & SEGMENTED SLIDER
     * ======================================================================== */
    function switchMainView(targetViewId) {
        var nextEl = document.getElementById(targetViewId);
        if (!nextEl) return;
        clearActivePageTransition();
        if (Shell().hud) Shell().hud.hide(true);

        var prevEl = document.getElementById(state.activeView);
        if (targetViewId === state.activeView) {
            nextEl.inert = false;
            nextEl.removeAttribute("inert");
            nextEl.classList.remove("view-hidden", "view-leaving", "view-pre-next", "view-pre-prev");
            nextEl.classList.add("view-active");
            if (targetViewId === "view-workspace") {
                requestAnimationFrame(function () { positionWorkspacePill(true); });
            }
            return;
        }

        var prevIdx = VIEW_ORDER.indexOf(state.activeView);
        var nextIdx = VIEW_ORDER.indexOf(targetViewId);
        var isForward = nextIdx >= prevIdx;
        var reduced = reducedMotion();

        VIEW_ORDER.forEach(function (id) {
            var el = document.getElementById(id);
            if (!el) return;
            clearTimeout(el._viewTimer);
            if (el._viewRaf) {
                cancelAnimationFrame(el._viewRaf);
                el._viewRaf = 0;
            }
            if (el._onViewEnd) {
                el.removeEventListener("transitionend", el._onViewEnd);
                el._onViewEnd = null;
            }
        });

        state.activeView = targetViewId;

        if (reduced || !prevEl) {
            if (prevEl) {
                prevEl.classList.remove("view-active", "view-leaving", "view-pre-next", "view-pre-prev");
                prevEl.classList.add("view-hidden");
                prevEl.inert = true;
            }
            nextEl.inert = false;
            nextEl.removeAttribute("inert");
            nextEl.classList.remove("view-hidden", "view-leaving", "view-pre-next", "view-pre-prev");
            nextEl.classList.add("view-active");
            if (targetViewId === "view-workspace") {
                positionWorkspacePill(true);
            }
            return;
        }

        prevEl.inert = true;
        prevEl.classList.remove("view-active", "view-pre-next", "view-pre-prev");
        prevEl.classList.add("view-leaving");

        var finishLeave = function (e) {
            if (e && e.target !== prevEl) return;
            if (prevEl._onViewEnd) {
                prevEl.removeEventListener("transitionend", prevEl._onViewEnd);
                prevEl._onViewEnd = null;
            }
            clearTimeout(prevEl._viewTimer);
            if (prevEl.id !== state.activeView) {
                prevEl.classList.remove("view-leaving");
                prevEl.classList.add("view-hidden");
            }
        };
        prevEl._onViewEnd = finishLeave;
        prevEl.addEventListener("transitionend", finishLeave);
        prevEl._viewTimer = setTimeout(function () { finishLeave(null); }, 350);

        nextEl.inert = false;
        nextEl.removeAttribute("inert");
        nextEl.classList.remove("view-hidden", "view-leaving", "view-active", "view-pre-next", "view-pre-prev");
        nextEl.classList.add(isForward ? "view-pre-next" : "view-pre-prev");

        nextEl._viewRaf = requestAnimationFrame(function () {
            if (targetViewId === "view-workspace") {
                positionWorkspacePill(true);
            }
            nextEl._viewRaf = requestAnimationFrame(function () {
                nextEl._viewRaf = 0;
                nextEl.classList.remove("view-pre-next", "view-pre-prev");
                nextEl.classList.add("view-active");
            });
        });
    }

    function positionWorkspacePill(instant) {
        if (!els.tabsTrack || !els.tabsPill || state.activeView !== "view-workspace") return;
        var activeBtn = state.activeTab === "log" ? els.navLog : els.navDash;
        Shell().segmented.moveIndicator(els.tabsTrack, els.tabsPill, activeBtn, { instant: Boolean(instant) });
    }

    function switchWorkspaceTab(tabId, opts) {
        var options = opts || {};
        var next = tabId === "log" ? "log" : "dashboard";
        if (next === state.activeTab && !options.force) return;
        clearActivePageTransition();
        state.activeTab = next;

        var isDash = next === "dashboard";
        if (els.navDash) {
            els.navDash.setAttribute("aria-selected", String(isDash));
            els.navDash.setAttribute("tabindex", isDash ? "0" : "-1");
        }
        if (els.navLog) {
            els.navLog.setAttribute("aria-selected", String(!isDash));
            els.navLog.setAttribute("tabindex", isDash ? "-1" : "0");
        }
        if (els.tabDash) {
            els.tabDash.classList.toggle("is-active", isDash);
            if (!isDash) els.tabDash.classList.remove("is-tab-entering");
        }
        if (els.tabLog) {
            els.tabLog.classList.toggle("is-active", !isDash);
            if (isDash) els.tabLog.classList.remove("is-tab-entering");
        }
        if (!options.instant && !reducedMotion()) {
            triggerGpuClassAnim(isDash ? els.tabDash : els.tabLog, "is-tab-entering", ["is-tab-entering"], 260);
        }

        closeInfoPopover(false);
        closeSearchSettings(false);
        hideVizTip();
        hideSemanticTip();
        positionWorkspacePill(options.instant === true);
        updateScrollTopVisibility(isDash ? els.tabDash : els.tabLog);
    }

    /* ========================================================================
     * 7. ANALYZER CONFIG TAB (INSIDE #menu-modal)
     * ======================================================================== */
    function populateConfigForm() {
        var c = state.config;
        var setVal = function (id, val) {
            var el = document.getElementById(id);
            if (el) el.value = String(val);
        };
        setVal("cfg-burst-window", c.burstDetection.windowMinutes);
        setVal("cfg-burst-occ", c.burstDetection.minOccurrences);
        setVal("cfg-mixed-window", c.mixedBurstDetection.windowMinutes);
        setVal("cfg-mixed-events", c.mixedBurstDetection.minEvents);
        setVal("cfg-cyclic-window", c.cyclicDetection.windowMinutes);
        setVal("cfg-cyclic-days", c.cyclicDetection.minDaysSpan);
        setVal("cfg-cluster-hours", c.timeCluster.windowHours);
        setVal("cfg-cluster-perc", c.timeCluster.thresholdPercent);
        updateConfigLivePreviews();
        checkConfigState();
    }

    function updateConfigLivePreviews() {
        var c = state.config;
        var pBurst = document.getElementById("preview-burst-text");
        if (pBurst) {
            pBurst.textContent = (t("prev_burst") || "")
                .replace("{occ}", String(c.burstDetection.minOccurrences))
                .replace("{window}", Engine().formatWindowLabel(c.burstDetection.windowMinutes));
        }

        var pMixed = document.getElementById("preview-mixed-text");
        if (pMixed) {
            pMixed.textContent = (t("ins_mixedTitle") || "Mixed burst") + ": " +
                (t("ins_mixedDesc") || "")
                    .replace("{events}", String(c.mixedBurstDetection.minEvents))
                    .replace("{window}", Engine().formatWindowLabel(c.mixedBurstDetection.windowMinutes));
        }

        var pCyclic = document.getElementById("preview-cyclic-text");
        if (pCyclic) {
            pCyclic.textContent = (t("prev_cyclic") || "")
                .replace("{window}", String(c.cyclicDetection.windowMinutes))
                .replace("{days}", String(c.cyclicDetection.minDaysSpan));
        }

        var pCluster = document.getElementById("preview-cluster-text");
        if (pCluster) {
            pCluster.textContent = (t("prev_cluster") || "")
                .replace("{perc}", String(c.timeCluster.thresholdPercent))
                .replace("{hours}", String(c.timeCluster.windowHours));
        }
    }

    function checkConfigState() {
        var dirty = Engine().isConfigDirty(state.config);
        var badge = document.getElementById("analyzer-dirty-badge");
        var resetBtn = document.getElementById("btn-restore-defaults");
        var tabBtn = document.getElementById("tab-btn-analyzer");

        if (badge) badge.classList.toggle("hidden", !dirty);
        if (resetBtn) resetBtn.disabled = !dirty;
        if (tabBtn) {
            if (dirty) tabBtn.setAttribute("data-apple-hud", "cfg_custom_active");
            else tabBtn.removeAttribute("data-apple-hud");
        }
    }

    function showConfigSavedPill() {
        var pill = document.getElementById("cfg-saved-pill");
        if (!pill) return;
        clearTimeout(state.savedPillTimer);
        pill.classList.add("is-shown");
        state.savedPillTimer = setTimeout(function () {
            pill.classList.remove("is-shown");
        }, 1800);
    }

    function readAndApplyConfigForm() {
        var clamp = Engine().clampInt;
        var readClamped = function (id, min, max, def) {
            var el = document.getElementById(id);
            if (!el) return def;
            var v = clamp(el.value, min, max, def);
            el.value = String(v);
            return v;
        };

        state.config.burstDetection.windowMinutes = readClamped("cfg-burst-window", 5, 1440, 60);
        state.config.burstDetection.minOccurrences = readClamped("cfg-burst-occ", 2, 100, 5);
        state.config.mixedBurstDetection.windowMinutes = readClamped("cfg-mixed-window", 5, 1440, 60);
        state.config.mixedBurstDetection.minEvents = readClamped("cfg-mixed-events", 3, 200, 5);
        state.config.cyclicDetection.windowMinutes = readClamped("cfg-cyclic-window", 5, 120, 30);
        state.config.cyclicDetection.minDaysSpan = readClamped("cfg-cyclic-days", 2, 30, 2);
        state.config.timeCluster.windowHours = readClamped("cfg-cluster-hours", 1, 12, 4);
        state.config.timeCluster.thresholdPercent = readClamped("cfg-cluster-perc", 30, 95, 60);

        saveConfig();
        updateConfigLivePreviews();
        checkConfigState();
        showConfigSavedPill();

        if (state.alarms.length > 0) {
            recomputeInsightsAndRefreshUI(true);
        }
    }

    function resetConfigToDefault() {
        state.config = Engine().createDefaultConfig();
        Shell().storage.remove(storageKeys.cfg);
        populateConfigForm();
        showConfigSavedPill();
        if (state.alarms.length > 0) {
            recomputeInsightsAndRefreshUI(true);
        }
    }

    function recomputeInsightsAndRefreshUI(pulseInsights) {
        if (!state.metrics) return;
        state.insights = Engine().computeAllInsights(state.alarms, state.metrics.alarmStats, state.config, t, { rawMode: state.showRawCodes });
        renderInsightsSection();
        if (pulseInsights && els.insightsContainer && !els.insightsContainer.classList.contains("hidden")) {
            els.insightsContainer.classList.add("is-pulse-accent");
            setTimeout(function () {
                if (els.insightsContainer) els.insightsContainer.classList.remove("is-pulse-accent");
            }, 420);
        }
        if (state.infoPopoverOpen && state.infoPopoverKey === "infoInsights") {
            els.infoPopover.innerHTML = buildDynamicInsightsTooltipHTML();
        }
    }

    /* ========================================================================
     * 8. .TXT VALIDATION, IN-MEMORY SNAPSHOT SHELF (LRU) & HANDOFF ENGINE
     * ======================================================================== */
    function decodeSnapshotBuffer(buffer) {
        var text = "";
        if (typeof global.TextDecoder === "function") {
            try {
                text = new global.TextDecoder("utf-8", { fatal: true }).decode(buffer);
            } catch (utfErr) {
                try {
                    text = new global.TextDecoder("windows-1252").decode(buffer);
                } catch (winErr) {
                    try {
                        text = new global.TextDecoder("iso-8859-1").decode(buffer);
                    } catch (isoErr) {
                        text = new global.TextDecoder("utf-8").decode(buffer);
                    }
                }
            }
        } else {
            var bytes = new Uint8Array(buffer);
            var chunks = [];
            var CHUNK = 16384;
            for (var i = 0; i < bytes.length; i += CHUNK) {
                chunks.push(String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK)));
            }
            text = chunks.join("");
        }
        return text.replace(/\0/g, "").replace(/^\uFEFF/, "");
    }

    function readFileAsText(file) {
        return new Promise(function (resolve, reject) {
            if (!file) {
                reject(new Error("Missing file"));
                return;
            }
            if (typeof FileReader === "function") {
                var reader = new FileReader();
                reader.onload = function (ev) {
                    var res = ev && ev.target ? ev.target.result : null;
                    if (res instanceof ArrayBuffer) {
                        try {
                            resolve(decodeSnapshotBuffer(res));
                        } catch (decErr) {
                            reject(decErr);
                        }
                    } else {
                        resolve(String(res || "").replace(/\0/g, "").replace(/^\uFEFF/, ""));
                    }
                };
                reader.onerror = function () { reject(new Error("Read error")); };
                reader.onabort = function () { reject(new Error("Read aborted")); };
                try {
                    reader.readAsArrayBuffer(file);
                    return;
                } catch (err) {
                    reject(err);
                    return;
                }
            }
            if (typeof file.arrayBuffer === "function") {
                file.arrayBuffer().then(function (buf) {
                    resolve(decodeSnapshotBuffer(buf));
                }, reject);
                return;
            }
            if (typeof file.text === "function") {
                file.text().then(function (txt) {
                    resolve(String(txt || "").replace(/\0/g, "").replace(/^\uFEFF/, ""));
                }, reject);
                return;
            }
            reject(new Error("FileReader unavailable"));
        });
    }

    function formatSnapshotPeriod(validDateCount, minTime, maxTime) {
        if (!validDateCount) return "";
        var d1 = Engine().DateFmt.date(minTime);
        var d2 = Engine().DateFmt.date(maxTime);
        if (!d1) return "";
        return d1 === d2 ? d1 : (d1 + " \u2192 " + d2);
    }

    function validateSnapshotFile(file) {
        var name = file ? String(file.name || "") : "";
        if (!/\.txt$/i.test(name)) {
            return Promise.resolve({
                ok: false,
                reason: "type",
                messageKey: "ui_errWrongType",
                iconTone: "err"
            });
        }
        if (typeof file.size === "number" && file.size === 0) {
            return Promise.resolve({
                ok: false,
                reason: "empty",
                messageKey: "ui_errEmpty",
                iconTone: "err"
            });
        }

        return readFileAsText(file).then(function (rawText) {
            return Engine().parseSnapshotAsync(rawText, profile.parserSpec);
        }).then(function (alarms) {
            if (!alarms || alarms.length === 0) {
                return {
                    ok: false,
                    reason: "parse",
                    messageKey: "invalidFile",
                    iconTone: "err"
                };
            }
            var metrics = Engine().computeDatasetMetrics(alarms);
            var metaText = plural("eventsCount", alarms.length);
            if (metrics.validDateCount > 0) {
                var startDate = Engine().DateFmt.date(metrics.globalMinTime);
                if (startDate) metaText += " \u00B7 " + startDate;
            }
            return {
                ok: true,
                data: {
                    file: file,
                    alarms: alarms,
                    metrics: metrics
                },
                metaText: metaText
            };
        }).catch(function () {
            return {
                ok: false,
                reason: "parse",
                messageKey: "invalidFile",
                iconTone: "err"
            };
        });
    }

    function cachePutParsed(snapId, payload) {
        if (!snapId || !payload) return;
        if (state.parsedCache.has(snapId)) {
            state.parsedCache.delete(snapId);
        }
        state.parsedCache.set(snapId, payload);
        if (state.parsedCache.size <= MAX_PARSED_CACHE) return;

        var iter = state.parsedCache.keys();
        var next = iter.next();
        while (!next.done && state.parsedCache.size > MAX_PARSED_CACHE) {
            var k = next.value;
            if (k !== snapId && k !== state.activeSnapshotId) {
                state.parsedCache.delete(k);
            }
            next = iter.next();
        }
    }

    function cacheGetParsed(snapId) {
        if (!state.parsedCache.has(snapId)) return null;
        var val = state.parsedCache.get(snapId);
        state.parsedCache.delete(snapId);
        state.parsedCache.set(snapId, val);
        return val;
    }

    function cacheDeleteParsed(snapId) {
        state.parsedCache.delete(snapId);
    }

    function findSnapshotIndexById(snapId) {
        for (var i = 0; i < state.snapshots.length; i++) {
            if (state.snapshots[i].id === snapId) return i;
        }
        return -1;
    }

    function upsertSnapshotFromValidated(validatedItem) {
        var file = validatedItem.file || (validatedItem.data && validatedItem.data.file);
        var alarms = validatedItem.data.alarms;
        var metrics = validatedItem.data.metrics;
        var sig = global.ClivetDropzone.getFileSignature(file);
        var name = String((file && file.name) || "AlarmSnapshot.txt");
        var size = file && typeof file.size === "number" ? file.size : 0;
        var lastMod = file && typeof file.lastModified === "number" ? file.lastModified : 0;

        for (var i = 0; i < state.snapshots.length; i++) {
            var existing = state.snapshots[i];
            if (existing.sig === sig) {
                existing.file = file;
                existing.name = name;
                existing.size = size;
                existing.lastModified = lastMod;
                existing.eventCount = alarms.length;
                existing.alarmCount = metrics.sortedAlarms.length;
                existing.simultCount = metrics.simultCount;
                existing.validDateCount = metrics.validDateCount;
                existing.minTime = metrics.globalMinTime;
                existing.maxTime = metrics.globalMaxTime;
                cachePutParsed(existing.id, { alarms: alarms, metrics: metrics });
                return { snap: existing, added: false };
            }
        }

        var snap = {
            id: "snap-" + (++state.snapshotSeq),
            sig: sig,
            file: file,
            name: name,
            size: size,
            lastModified: lastMod,
            eventCount: alarms.length,
            alarmCount: metrics.sortedAlarms.length,
            simultCount: metrics.simultCount,
            validDateCount: metrics.validDateCount,
            minTime: metrics.globalMinTime,
            maxTime: metrics.globalMaxTime,
            addedAt: Date.now()
        };
        state.snapshots.push(snap);
        cachePutParsed(snap.id, { alarms: alarms, metrics: metrics });
        return { snap: snap, added: true };
    }

    function syncToolbarShelfControls(bumpBadge) {
        var total = state.snapshots.length;
        var activeIdx = findSnapshotIndexById(state.activeSnapshotId);
        var activeSnap = activeIdx !== -1 ? state.snapshots[activeIdx] : null;

        if (els.shelfDrawerCount) {
            els.shelfDrawerCount.textContent = String(total);
        }

        if (!activeSnap || total === 0) {
            if (els.shelfSwitcherGroup) els.shelfSwitcherGroup.classList.add("hidden");
            return;
        }

        if (els.shelfSwitcherGroup) els.shelfSwitcherGroup.classList.remove("hidden");
        if (els.fileChipName) {
            els.fileChipName.textContent = activeSnap.name;
            els.fileChipName.setAttribute("data-tip-title", activeSnap.name);
        }

        if (els.shelfCountBadge) {
            var isMulti = total >= 2;
            els.shelfCountBadge.textContent = isMulti
                ? ((activeIdx + 1) + "\u2009/\u2009" + total)
                : formatSize(activeSnap.size);
            els.shelfCountBadge.classList.toggle("is-multi", isMulti);
            if (bumpBadge && isMulti && !reducedMotion()) {
                els.shelfCountBadge.classList.remove("is-bump");
                void els.shelfCountBadge.offsetWidth;
                els.shelfCountBadge.classList.add("is-bump");
            }
        }

        if (els.shelfStepper) {
            els.shelfStepper.classList.toggle("hidden", total < 2);
        }
    }

    var activePageTurn = null;

    function clearActivePageTransition() {
        if (!activePageTurn) return;
        var ctx = activePageTurn;
        activePageTurn = null;
        clearTimeout(ctx.timer);
        if (ctx.panel) {
            if (ctx.onEnd) ctx.panel.removeEventListener("animationend", ctx.onEnd);
            ctx.panel.classList.remove("is-page-animating", "ana-page-enter-next", "ana-page-enter-prev");
        }
        if (ctx.ghost && ctx.ghost.parentNode) {
            ctx.ghost.parentNode.removeChild(ctx.ghost);
        }
    }

    function triggerGpuClassAnim(el, cls, allClasses, fallbackMs) {
        if (!el || reducedMotion()) return;
        clearTimeout(el._animTimer);
        if (el._onAnimEnd) {
            el.removeEventListener("animationend", el._onAnimEnd);
            el._onAnimEnd = null;
        }
        el.classList.remove.apply(el.classList, allClasses);
        void el.offsetWidth;
        var cleanup = function (e) {
            if (e && e.target !== el) return;
            clearTimeout(el._animTimer);
            if (el._onAnimEnd) {
                el.removeEventListener("animationend", el._onAnimEnd);
                el._onAnimEnd = null;
            }
            el.classList.remove.apply(el.classList, allClasses);
        };
        el._onAnimEnd = cleanup;
        el.addEventListener("animationend", cleanup);
        el._animTimer = setTimeout(function () { cleanup(null); }, fallbackMs);
        el.classList.add(cls);
    }

    function buildGhostClone(panel) {
        var stack = panel ? panel.firstElementChild : null;
        if (!stack || !els.workspaceStage) return null;

        var ghost = document.createElement("div");
        ghost.className = "ana-page-ghost";
        ghost.setAttribute("aria-hidden", "true");
        ghost.inert = true;

        var stageW = els.workspaceStage.clientWidth || 0;
        var panelW = panel.clientWidth || stageW;
        var gutter = Math.max(0, stageW - panelW);
        if (gutter > 0) ghost.style.paddingRight = gutter + "px";

        var scrollY = panel.scrollTop || 0;
        var viewport = document.createElement("div");
        viewport.className = "ana-page-ghost-viewport";
        if (scrollY > 0) {
            viewport.style.transform = "translate3d(0, " + (-scrollY) + "px, 0)";
        }

        var clone;
        if (panel === els.tabLog && els.alarmsContainer && els.alarmsContainer.children.length > 30) {
            clone = document.createElement("div");
            clone.className = stack.className;
            if (els.searchSection && !els.searchSection.classList.contains("hidden")) {
                var searchClone = els.searchSection.cloneNode(true);
                if (scrollY > 0) {
                    searchClone.style.position = "relative";
                    searchClone.style.top = scrollY + "px";
                    searchClone.style.zIndex = "3";
                }
                clone.appendChild(searchClone);
            }
            var surfaceClone = document.createElement("div");
            surfaceClone.className = els.alarmsContainer.className;
            var panelRect = panel.getBoundingClientRect();
            var minVis = panelRect.top - 160;
            var maxVis = panelRect.bottom + 240;
            var children = els.alarmsContainer.children;
            var spacerTop = 0;
            var started = false;
            var copied = 0;
            for (var i = 0; i < children.length && copied < 28; i++) {
                var ch = children[i];
                if (ch.style.display === "none") continue;
                var r = ch.getBoundingClientRect();
                if (r.bottom < minVis) {
                    if (!started) spacerTop += r.height;
                    continue;
                }
                if (r.top > maxVis) break;
                started = true;
                surfaceClone.appendChild(ch.cloneNode(true));
                copied++;
            }
            if (spacerTop > 0) {
                surfaceClone.style.paddingTop = Math.round(spacerTop) + "px";
            }
            clone.appendChild(surfaceClone);
        } else {
            clone = stack.cloneNode(true);
            if (panel === els.tabLog && scrollY > 0) {
                var stickyBar = clone.querySelector(".ana-search-bar");
                if (stickyBar) {
                    stickyBar.style.position = "relative";
                    stickyBar.style.top = scrollY + "px";
                    stickyBar.style.zIndex = "3";
                }
            }
        }

        var nodesWithId = clone.querySelectorAll("[id]");
        for (var k = 0; k < nodesWithId.length; k++) {
            nodesWithId[k].removeAttribute("id");
        }
        if (clone.hasAttribute("id")) clone.removeAttribute("id");

        viewport.appendChild(clone);
        ghost.appendChild(viewport);

        var scrim = document.createElement("div");
        scrim.className = "ana-page-scrim";
        ghost.appendChild(scrim);

        return ghost;
    }

    function startPageTurnTransition(panel, ghost, direction) {
        if (!panel || !ghost || !els.workspaceStage || !direction || reducedMotion()) return;
        var isNext = direction > 0;
        var enterClass = isNext ? "ana-page-enter-next" : "ana-page-enter-prev";
        var leaveClass = isNext ? "ana-page-leave-next" : "ana-page-leave-prev";

        ghost.classList.add(leaveClass);
        els.workspaceStage.appendChild(ghost);
        panel.classList.add("is-page-animating", enterClass);

        var onEnd = function (e) {
            if (e && e.target !== panel) return;
            clearActivePageTransition();
        };
        panel.addEventListener("animationend", onEnd);
        activePageTurn = {
            panel: panel,
            ghost: ghost,
            onEnd: onEnd,
            timer: setTimeout(clearActivePageTransition, 490)
        };

        triggerGpuClassAnim(
            els.fileChipName,
            isNext ? "is-slide-next" : "is-slide-prev",
            ["is-slide-next", "is-slide-prev"],
            390
        );
    }

    function commitActivatedSnapshot(snap, alarms, metrics, opts) {
        var o = opts || {};
        var enteringWorkspace = state.activeView !== "view-workspace";
        var activePanel = state.activeTab === "log" ? els.tabLog : els.tabDash;
        var ghost = null;

        clearActivePageTransition();
        if (!enteringWorkspace && o.direction && !reducedMotion()) {
            ghost = buildGhostClone(activePanel);
        }

        closeInfoPopover(false);
        closeSearchSettings(false);
        hideVizTip();
        hideSemanticTip();
        if (state.drawerOpen) closeDrillDown(false);
        if (state.exportOpen) closeExportModal(false);
        if (o.closeShelf && state.shelfOpen) closeSnapshotShelf(false);

        Engine().clearDateCache();
        state.searchIndexCache = Object.create(null);
        state.searchTextCache = new WeakMap();
        state.autoExpandedCards.clear();
        state.commitAnchorNode = null;
        state.chartZoomHistory = Object.create(null);
        state.simultFilter = false;
        if (els.chipSimult) els.chipSimult.setAttribute("aria-pressed", "false");
        if (els.searchInput) els.searchInput.value = "";

        state.activeSnapshotId = snap.id;
        state.alarms = alarms;
        state.metrics = metrics;
        state.fileMeta = { name: snap.name, size: snap.size };
        state.insights = Engine().computeAllInsights(alarms, metrics.alarmStats, state.config, t, { rawMode: state.showRawCodes });

        if (els.tabDash) els.tabDash.scrollTop = 0;
        if (els.tabLog) els.tabLog.scrollTop = 0;
        if (els.searchSection) els.searchSection.classList.remove("hidden");

        renderDashboard();
        renderEventLog(Boolean(ghost));
        syncToolbarShelfControls(Boolean(o.bumpBadge));
        if (state.shelfOpen) renderSnapshotShelfList();

        if (enteringWorkspace) {
            switchWorkspaceTab("dashboard", { force: true, instant: true });
            switchMainView("view-workspace");
        } else {
            if (ghost && o.direction) {
                startPageTurnTransition(activePanel, ghost, o.direction);
            }
            requestAnimationFrame(function () { positionWorkspacePill(true); });
        }

        if (o.toastMessage) {
            Shell().toast.success(o.toastMessage);
        }
    }

    function activateSnapshot(snapId, opts) {
        var idx = findSnapshotIndexById(snapId);
        if (idx === -1) return;
        var snap = state.snapshots[idx];
        var seq = ++state.activationSeq;
        var cached = cacheGetParsed(snap.id);

        if (cached) {
            commitActivatedSnapshot(snap, cached.alarms, cached.metrics, opts);
            return;
        }

        validateSnapshotFile(snap.file).then(function (res) {
            if (seq !== state.activationSeq) return;
            if (!res.ok) {
                Shell().toast.error(t(res.messageKey || "invalidFile") || t("invalidFile"));
                return;
            }
            cachePutParsed(snap.id, { alarms: res.data.alarms, metrics: res.data.metrics });
            commitActivatedSnapshot(snap, res.data.alarms, res.data.metrics, opts);
        });
    }

    function stepActiveSnapshot(delta) {
        var len = state.snapshots.length;
        if (len < 2) return;
        var cur = findSnapshotIndexById(state.activeSnapshotId);
        var nextIdx = cur === -1 ? 0 : ((cur + delta + len) % len);
        activateSnapshot(state.snapshots[nextIdx].id, {
            bumpBadge: true,
            closeShelf: false,
            direction: delta < 0 ? -1 : 1
        });
    }

    function removeSnapshotById(snapId) {
        var idx = findSnapshotIndexById(snapId);
        if (idx === -1) return;
        var wasActive = state.snapshots[idx].id === state.activeSnapshotId;
        state.snapshots.splice(idx, 1);
        cacheDeleteParsed(snapId);

        if (!wasActive) {
            syncToolbarShelfControls(false);
            if (state.shelfOpen) renderSnapshotShelfList();
            return;
        }

        if (state.snapshots.length > 0) {
            var nextIdx = Math.min(idx, state.snapshots.length - 1);
            var nextSnap = state.snapshots[nextIdx];
            activateSnapshot(nextSnap.id, {
                bumpBadge: false,
                closeShelf: false,
                direction: nextIdx < idx ? -1 : 1
            });
            return;
        }

        /* Shelf emptied: clean RAM and transition smoothly back to View 1 Upload */
        state.activationSeq++;
        state.activeSnapshotId = "";
        state.alarms = [];
        state.metrics = null;
        state.insights = [];
        state.fileMeta = { name: "", size: 0 };
        state.shelfQuery = "";
        if (els.shelfSearchInput) els.shelfSearchInput.value = "";
        Engine().clearDateCache();
        if (els.navLogCount) els.navLogCount.classList.add("hidden");
        if (els.scrollTopBtn) els.scrollTopBtn.classList.remove("is-visible");
        syncToolbarShelfControls(false);
        if (state.shelfOpen) closeSnapshotShelf(false);
        switchMainView("view-upload");
    }

    function clearInactiveSnapshots() {
        if (state.snapshots.length < 2) return;
        var activeId = state.activeSnapshotId;
        var kept = [];
        for (var i = 0; i < state.snapshots.length; i++) {
            if (state.snapshots[i].id === activeId) {
                kept.push(state.snapshots[i]);
            } else {
                cacheDeleteParsed(state.snapshots[i].id);
            }
        }
        state.snapshots = kept;
        state.shelfQuery = "";
        if (els.shelfSearchInput) els.shelfSearchInput.value = "";
        syncToolbarShelfControls(false);
        if (state.shelfOpen) renderSnapshotShelfList();
    }

    function handleFileReject(errInfo) {
        var msg = (errInfo && errInfo.messageText) ||
            t((errInfo && errInfo.messageKey) || "invalidFile") ||
            t("invalidFile");
        Shell().toast.error(msg);
    }

    function handleSingleValidated(validatedItem, meta) {
        var wasOnUpload = state.activeView === "view-upload";
        var source = (meta && meta.source) || "picker";
        var res = upsertSnapshotFromValidated(validatedItem);
        var toastMsg = (!wasOnUpload || source === "handoff")
            ? (t("successLoad") || "Data loaded successfully")
            : "";
        activateSnapshot(res.snap.id, {
            bumpBadge: res.added && state.snapshots.length >= 2,
            closeShelf: false,
            direction: 1,
            toastMessage: toastMsg
        });
    }

    function handleBatchConfirmed(payload) {
        if (!payload || !payload.selectedItem || !Array.isArray(payload.validItems)) return;
        var selectedSig = payload.selectedItem.sig;
        var targetSnap = null;

        for (var i = 0; i < payload.validItems.length; i++) {
            var up = upsertSnapshotFromValidated(payload.validItems[i]);
            if (payload.validItems[i].sig === selectedSig) {
                targetSnap = up.snap;
            }
        }
        if (!targetSnap && state.snapshots.length > 0) {
            targetSnap = state.snapshots[state.snapshots.length - 1];
        }
        if (!targetSnap) return;

        var total = state.snapshots.length;
        var toastMsg = total >= 2
            ? (t("toast_batchLoaded") || "{name} loaded \u00B7 {total} snapshots in shelf")
                .replace("{name}", function () { return targetSnap.name; })
                .replace("{total}", String(total))
            : (t("successLoad") || "Data loaded successfully");

        activateSnapshot(targetSnap.id, {
            bumpBadge: total >= 2,
            closeShelf: false,
            direction: 1,
            toastMessage: toastMsg
        });
    }

    function handleHandoffRecord(record) {
        if (!record || !record.blob) return;
        Shell().bus.post({
            type: "file-handoff",
            action: "consumed",
            toolId: "alarm-snapshot-analyzer",
            source: shellSource
        });

        var fileObj = record.blob;
        try {
            if (typeof global.File === "function" && !(record.blob instanceof global.File)) {
                fileObj = new global.File([record.blob], record.name || "AlarmSnapshot.txt", {
                    type: record.type || "text/plain",
                    lastModified: record.lastModified || Date.now()
                });
            }
        } catch (e) {
            fileObj = record.blob;
            if (!fileObj.name) {
                try { fileObj.name = record.name || "AlarmSnapshot.txt"; } catch (err) {}
            }
        }

        if (dropzone) {
            dropzone.ingestFiles([fileObj], { source: "handoff", sawDirectory: false });
        }
    }

    /* ========================================================================
     * 9. COPY FEEDBACK HELPER (MORPHING ICON CHECK)
     * ======================================================================== */
    function copyButtonWithMorph(text, btnEl) {
        if (!btnEl || btnEl.dataset.copyState) return;
        btnEl.dataset.copyState = "pending";
        Shell().util.copyText(text).then(function () {
            if (!btnEl.isConnected || btnEl.dataset.copyState !== "pending") return;
            var origHtml = btnEl.innerHTML;
            btnEl.dataset.copyState = "done";
            btnEl.classList.add("copy-out");
            setTimeout(function () {
                if (!btnEl.isConnected) return;
                btnEl.classList.remove("copy-out");
                btnEl.classList.add("copy-success");
                btnEl.innerHTML = ICONS.check;
            }, reducedMotion() ? 0 : 100);

            setTimeout(function () {
                if (!btnEl.isConnected) return;
                btnEl.classList.remove("copy-success");
                btnEl.innerHTML = origHtml;
                btnEl.classList.add("copy-in");
                setTimeout(function () {
                    btnEl.classList.remove("copy-in");
                    delete btnEl.dataset.copyState;
                }, reducedMotion() ? 0 : 220);
            }, 1700);
        }).catch(function () {
            delete btnEl.dataset.copyState;
        });
    }

    function copyAlarmStatsByIndex(idx, btnEl) {
        if (!state.metrics || !state.metrics.sortedAlarms[idx]) return;
        var entry = state.metrics.sortedAlarms[idx];
        var name = entry[0];
        var dates = entry[1].slice().sort(Engine().compareDateStringsDesc);
        var displayLabel = semPlain(name, !state.showRawCodes);
        var text = (t("copyAlarm") || "Alarm") + ": " + displayLabel + "\n" +
            (t("copyOcc") || "Total occurrences") + ": " + dates.length + "\n" +
            (t("copyTime") || "Timestamps") + ":\n" +
            dates.map(function (d) { return "- " + Engine().formatSourceStamp(d); }).join("\n");
        copyButtonWithMorph(text, btnEl);
    }

    function copySimultStats(btnEl) {
        if (!state.metrics) return;
        var stats = state.metrics.simultStats;
        var count = state.metrics.simultCount;
        var text = (t("simultTitle") || "Simultaneous Events") + ": " + plural("simultGroups", count) + "\n\n";
        var keys = Object.keys(stats);
        for (var i = 0; i < keys.length; i++) {
            var ts = keys[i];
            var names = stats[ts];
            text += "- " + Engine().formatSourceStamp(ts) + " (" + plural("alarmsCount", names.length) + "):\n";
            for (var j = 0; j < names.length; j++) {
                text += "  * " + semPlain(names[j], !state.showRawCodes) + "\n";
            }
        }
        copyButtonWithMorph(text, btnEl);
    }

    /* ========================================================================
     * 10. DASHBOARD RENDERERS (KPI, INSIGHTS, SIMULTANEOUS, SUMMARY & ZOOM)
     * ======================================================================== */
    function renderKpis() {
        if (!els.kpiStrip || !state.metrics) return;
        var m = state.metrics;
        var nf = new Intl.NumberFormat();
        var top = m.sortedAlarms[0];

        function tile(label, value, subHtml, dotClass, infoKey, subTip) {
            var tipAttr = subTip ? (' data-tip-title="' + esc(subTip) + '"') : "";
            return '<div class="hig-card ana-kpi-card">' +
                '<div class="ana-kpi-head">' +
                    '<span class="ana-dot ' + dotClass + '" aria-hidden="true"></span>' +
                    '<span class="ana-kpi-label">' + esc(label) + "</span>" +
                    infoBtnHtml(infoKey) +
                "</div>" +
                '<div class="ana-kpi-val">' + esc(value) + "</div>" +
                '<div class="ana-kpi-sub" data-hud-if-truncated="1"' + tipAttr + ">" + subHtml + "</div>" +
            "</div>";
        }

        var rateSub = m.spanDays > 0 ? Engine().formatRate(state.alarms.length / m.spanDays, t) : "\u00A0";
        var topSubHtml = top
            ? (esc(t("kpi_top") + ": ") + semHtml(top[0]) + esc(" (" + nf.format(top[1].length) + ")"))
            : "\u00A0";
        var topSubPlain = top
            ? (t("kpi_top") + ": " + semPlain(top[0], false) + " (" + nf.format(top[1].length) + ")")
            : "";
        var simultSub = plural("kpi_involved", m.simultInvolved);
        var periodSub = m.validDateCount > 0
            ? (Engine().DateFmt.date(m.globalMinTime) + " \u2192 " + Engine().DateFmt.date(m.globalMaxTime))
            : "\u00A0";

        els.kpiStrip.innerHTML =
            tile(t("kpi_events"), nf.format(state.alarms.length), esc(rateSub), "ana-dot-blue", "infoKpiEvents") +
            tile(t("kpi_alarms"), nf.format(m.sortedAlarms.length), topSubHtml, "ana-dot-indigo", "infoKpiAlarms", topSubPlain) +
            tile(t("simultTitle"), nf.format(m.simultCount), esc(simultSub), "ana-dot-amber", "infoKpiSimult") +
            tile(t("kpi_period"), Engine().formatDurationUnit(m.spanDays, "day", "long"), esc(periodSub), "ana-dot-emerald", "infoKpiPeriod");

        els.kpiStrip.classList.remove("hidden");

        if (els.navLogCount) {
            els.navLogCount.textContent = nf.format(state.alarms.length);
            els.navLogCount.classList.remove("hidden");
        }
    }

    function renderInsightsSection() {
        if (!els.insightsContainer || !els.insightsList || !els.insightsExpandSlot) return;
        var list = state.insights || [];
        var maxVis = state.config.maxInsights || 4;
        els.insightsExpandSlot.innerHTML = "";

        if (list.length === 0) {
            els.insightsList.innerHTML =
                '<div class="ana-insights-empty">' +
                    ICONS.checkCircle +
                    "<span>" + esc(t("insEmpty")) + "</span>" +
                "</div>";
            els.insightsContainer.classList.remove("hidden");
            return;
        }

        var fullSpanClass = list.length === 1 ? " ana-insight-full" : "";
        var visibleHtml = "";
        var extraHtml = "";

        for (var i = 0; i < list.length; i++) {
            var item = list[i];
            var urg = item.urgency === "high" ? "high" : (item.urgency === "medium" ? "medium" : "info");
            var badgeKey = "urgency" + urg.charAt(0).toUpperCase() + urg.slice(1);
            var badgeLbl = t(badgeKey) || urg;
            var card =
                '<div role="button" tabindex="0" class="ana-insight-card is-' + urg + fullSpanClass +
                '" data-insight-idx="' + i + '" data-apple-hud="ui_investigate_log">' +
                    '<div class="ana-insight-main">' +
                        '<span class="ana-insight-icon" aria-hidden="true">' + ICONS.warn + "</span>" +
                        '<p class="ana-insight-text">' + item.text + "</p>" +
                    "</div>" +
                    '<span class="ana-urgency-badge is-' + urg + '">' + esc(badgeLbl) + "</span>" +
                "</div>";
            if (i < maxVis) visibleHtml += card;
            else extraHtml += card;
        }

        var html = '<div class="ana-insights-grid">' + visibleHtml + "</div>";
        if (extraHtml) {
            html += '<div id="insights-extra-wrapper" class="ana-extra-wrapper hidden" style="max-height:0px;opacity:0;">' +
                '<div class="ana-insights-grid ana-insights-extra-grid">' + extraHtml + "</div></div>";
            var moreLabel = (t("showMoreInsights") || "Show all {count}").replace("{count}", String(list.length));
            els.insightsExpandSlot.innerHTML =
                '<div class="ana-expand-row">' +
                    '<button type="button" class="hit-44 hig-btn hig-btn-secondary hig-btn-sm" data-toggle-extra="insights" data-total-count="' + list.length + '">' +
                        '<span id="toggle-insights-btn-text">' + esc(moreLabel) + "</span>" +
                        '<span id="toggle-insights-btn-icon" class="ana-expand-chevron" aria-hidden="true">' + ICONS.chevronDown + "</span>" +
                    "</button>" +
                "</div>";
        }

        els.insightsList.innerHTML = html;
        els.insightsContainer.classList.remove("hidden");
    }

    function renderSimultaneousCard() {
        if (!els.simultSlot || !state.metrics) return;
        var m = state.metrics;

        if (m.simultCount === 0) {
            els.simultSlot.innerHTML =
                '<div class="ana-simult-empty">' +
                    '<span class="ana-simult-empty-left">' +
                        ICONS.layers +
                        "<span>" + esc(t("simultTitle")) + "</span>" +
                        infoBtnHtml("infoSimult") +
                    "</span>" +
                    '<span class="ana-simult-empty-note">' + esc(t("simultEmpty")) + "</span>" +
                "</div>";
            return;
        }

        var rowsHtml = "";
        var keys = Object.keys(m.simultStats);
        for (var j = 0; j < keys.length; j++) {
            var ts = keys[j];
            var names = m.simultStats[ts];
            rowsHtml +=
                '<div class="ana-simult-group">' +
                    '<div class="ana-simult-row" data-toggle-details="simult-sub-' + j + '">' +
                        '<span class="ana-simult-ts">' + esc(Engine().formatSourceStamp(ts)) + "</span>" +
                        '<span class="neutral-badge">' + esc(plural("alarmsCount", names.length)) + "</span>" +
                    "</div>" +
                    '<div id="simult-sub-' + j + '" class="ana-accordion-body hidden">' +
                        '<div class="ana-simult-sub-inner">' +
                            '<ul class="ana-simult-ul">' +
                                names.map(function (n) { return "<li>" + semHtml(n) + "</li>"; }).join("") +
                            "</ul>" +
                        "</div>" +
                    "</div>" +
                "</div>";
        }

        els.simultSlot.innerHTML =
            '<div class="ana-simult-card">' +
                '<div class="ana-simult-head" data-toggle-details="simult-main-details">' +
                    '<div class="ana-simult-head-left">' +
                        ICONS.layers +
                        '<span class="ana-simult-title">' + esc(t("simultTitle")) + "</span>" +
                        infoBtnHtml("infoSimult") +
                    "</div>" +
                    '<div class="ana-simult-head-right">' +
                        '<span class="ana-amber-pill">' + esc(plural("simultGroups", m.simultCount)) + "</span>" +
                        '<button type="button" class="hit-44 ana-icon-action-btn is-amber" data-copy-simult="1" data-apple-hud="ui_copyInfo" data-i18n-aria="ui_copyInfo">' +
                            ICONS.copy +
                        "</button>" +
                    "</div>" +
                "</div>" +
                '<div id="simult-main-details" class="ana-accordion-body hidden">' +
                    '<div class="ana-simult-details-inner">' +
                        '<div class="dynamic-list custom-scrollbar" style="max-height:176px;">' + rowsHtml + "</div>" +
                        '<div class="resize-handle" data-resize-handle="1" data-apple-hud="ui_resizerTitle"><div class="resize-handle-bar"></div></div>' +
                    "</div>" +
                "</div>" +
            "</div>";
    }

    function buildSparklineHTML(dates, globalMinTime, globalMaxTime, globalSpan) {
        if (!dates || dates.length === 0 || globalSpan <= 0 || !Number.isFinite(globalMinTime) || !Number.isFinite(globalMaxTime)) return "";
        var hist = Engine().computeHistogramData(dates, globalMinTime, globalMaxTime);
        var buckets = hist.buckets;
        var maxVal = hist.maxVal || 1;
        var rects = "";

        for (var i = 0; i < buckets.length; i++) {
            var val = buckets[i];
            var h = val === 0 ? 2 : Math.max(3, (val / maxVal) * 16);
            var op = val === 0 ? 0.16 : (0.55 + 0.45 * (val / maxVal));
            rects += '<rect x="' + (i * 4) + '" y="' + (16 - h).toFixed(1) + '" width="2.5" height="' + h.toFixed(1) +
                '" fill="currentColor" opacity="' + op.toFixed(2) + '" rx="1"></rect>';
        }

        var svgWidth = Math.max(4, buckets.length * 4);
        var macroContext = Engine().DateFmt.dateMedium(globalMinTime) + " \u2192 " + Engine().DateFmt.dateMedium(globalMaxTime);
        var unitLbl = t("unit_" + hist.bucketLabel) || hist.bucketLabel;
        var trendSub = (t("ui_trendTooltip") || "Trend: 1 bar = 1 {unit}").replace("{unit}", unitLbl);

        return '<div class="ana-sparkline-wrap" data-viz-tip-title="' + esc(macroContext) +
            '" data-viz-tip-sub="' + esc(trendSub) + '" data-viz-tip-delay="280">' +
            '<svg aria-hidden="true" class="ana-sparkline-svg" preserveAspectRatio="none" viewBox="0 0 ' + svgWidth +
            ' 16" style="max-width:' + Math.max(40, svgWidth) + 'px;">' + rects + "</svg></div>";
    }

    function buildHistogramHTML(cardIdx, viewMin, viewMax) {
        if (!state.metrics || !state.metrics.sortedAlarms[cardIdx]) return "";
        var entry = state.metrics.sortedAlarms[cardIdx];
        var dates = entry[1];
        var hist = Engine().computeHistogramData(dates, viewMin, viewMax);
        var buckets = hist.buckets;
        var maxVal = hist.maxVal || 1;
        var bucketMs = hist.bucketMs;
        var bucketLabel = hist.bucketLabel;
        var isMaxZoom = bucketLabel === "hour";

        var barsHtml = "";
        for (var bIdx = 0; bIdx < buckets.length; bIdx++) {
            var val = buckets[bIdx];
            var heightPerc = val === 0 ? 0 : Math.max(8, Math.round((val / maxVal) * 84));
            var bStart = viewMin + (bIdx * bucketMs);
            var bEnd = bStart + bucketMs;
            var isLastBucket = bIdx === buckets.length - 1;
            var leafEnd = isLastBucket ? Math.max(bEnd, viewMax) : bEnd;
            var rangeLabel = Engine().getBucketRangeLabel(new Date(bStart), bEnd, bucketLabel);
            var canZoom = val > 0 && !isMaxZoom;
            var canLeaf = val > 0 && isMaxZoom;
            var colClass = "ana-hist-col" + (canZoom ? " is-interactive" : (canLeaf ? " is-interactive is-exact-leaf" : " is-empty"));
            var actionAttrs = canZoom
                ? (' data-hist-action="in" data-card-idx="' + cardIdx + '" data-cur-min="' + viewMin + '" data-cur-max="' + viewMax + '" data-next-min="' + bStart + '" data-next-max="' + bEnd + '"')
                : (canLeaf ? (' data-hist-action="leaf" data-card-idx="' + cardIdx + '" data-next-min="' + bStart + '" data-next-max="' + leafEnd + '" data-is-last="' + (isLastBucket ? "1" : "0") + '"') : "");

            barsHtml +=
                '<div class="' + colClass + '"' + actionAttrs +
                ' tabindex="' + (val > 0 ? "0" : "-1") + '"' +
                ' role="' + ((canZoom || canLeaf) ? "button" : "img") + '"' +
                ' aria-label="' + esc(rangeLabel + ": " + val) + '"' +
                ' data-viz-tip-title="' + esc(plural("occCount", val)) + '"' +
                ' data-viz-tip-sub="' + esc(rangeLabel) + '">' +
                    '<div class="ana-hist-bar ' + (val === 0 ? "is-zero" : "is-filled") + '" style="height:' + heightPerc + '%;"></div>' +
                "</div>";
        }

        function formatEdge(ts) {
            return bucketLabel === "hour"
                ? (Engine().DateFmt.date(ts) + " " + Engine().DateFmt.time(ts))
                : Engine().DateFmt.date(ts);
        }

        var unitPlural = t("unit_" + bucketLabel + "s") || (bucketLabel + "s");
        var trendAxis = (t("ui_trendAxis") || "Trend ({unit})").replace("{unit}", unitPlural);
        var history = state.chartZoomHistory[cardIdx] || [];
        var hudHtml = history.length > 0
            ? ('<span class="ana-zoom-hud">' + ICONS.search + "<span>" + esc((t("ui_showingRange") || "Zoom: {n}").replace("{n}", plural("occCount", hist.localOccurrences))) + "</span></span>")
            : "";

        var backBtn = history.length > 1
            ? ('<button type="button" class="hit-44 hig-btn hig-btn-secondary hig-btn-sm" data-hist-action="back" data-card-idx="' + cardIdx + '" data-apple-hud="ui_back" data-i18n-aria="ui_back">' +
                ICONS.arrowLeft + '<span class="ana-hist-ctrl-label">' + esc(t("ui_back")) + "</span></button>")
            : "";
        var clearBtn = history.length > 0
            ? ('<button type="button" class="hit-44 hig-btn hig-btn-destructive hig-btn-sm" data-hist-action="reset" data-card-idx="' + cardIdx + '" data-apple-hud="ui_clearFilter" data-i18n-aria="ui_clearFilter">' +
                ICONS.close + '<span class="ana-hist-ctrl-label">' + esc(t("ui_clearFilter")) + "</span></button>")
            : "";

        return (
            '<div class="ana-hist-canvas">' +
                '<div class="ana-hist-head">' +
                    '<span class="ana-hist-eyebrow">' + ICONS.clock + "<span>" + esc(t("ui_timeline")) + "</span></span>" +
                    hudHtml +
                "</div>" +
                '<div class="ana-hist-bars">' + barsHtml + "</div>" +
                '<div class="ana-hist-axis">' +
                    '<span class="ana-hist-axis-edge">' + esc(formatEdge(viewMin)) + "</span>" +
                    '<span class="ana-hist-axis-mid">' + esc(trendAxis) + "</span>" +
                    '<span class="ana-hist-axis-edge">' + esc(formatEdge(viewMax)) + "</span>" +
                "</div>" +
            "</div>" +
            '<div class="ana-hist-controls">' +
                '<span class="ana-hist-affordance">' + ICONS.pointer + "<span>" + esc(t("ui_chartAffordance")) + "</span></span>" +
                (history.length > 0 ? ('<div class="ana-hist-btn-group">' + backBtn + clearBtn + "</div>") : "") +
            "</div>"
        );
    }

    function ensureLazyHistogram(detailsEl) {
        if (!detailsEl) return;
        var pending = detailsEl.querySelector('[data-hist-pending="1"]');
        if (!pending || !state.metrics) return;
        var idx = Number(pending.getAttribute("data-alarm-idx"));
        pending.innerHTML = buildHistogramHTML(idx, state.metrics.globalMinTime, state.metrics.globalMaxTime);
        pending.removeAttribute("data-hist-pending");
        pending.classList.remove("is-pending");
    }

    function executeHistogramZoom(cardIdx, curMin, curMax, nextMin, nextMax, action, isLastBucket) {
        var wrapper = document.getElementById("hist-wrapper-" + cardIdx);
        var container = document.getElementById("summary-details-" + cardIdx);
        if (!wrapper || !container || wrapper.dataset.isAnimating === "1" || !state.metrics) return;

        hideVizTip();

        if (action === "leaf") {
            var entry = state.metrics.sortedAlarms[cardIdx];
            if (entry) {
                openDrillDown(
                    entry[0],
                    { start: nextMin, end: nextMax, isInsightPadded: false, exclusiveEnd: !isLastBucket },
                    document.activeElement
                );
            }
            return;
        }

        if (!state.chartZoomHistory[cardIdx]) state.chartZoomHistory[cardIdx] = [];
        var history = state.chartZoomHistory[cardIdx];
        var targetMin = state.metrics.globalMinTime;
        var targetMax = state.metrics.globalMaxTime;

        if (action === "in") {
            history.push({ min: curMin, max: curMax });
            targetMin = nextMin;
            targetMax = nextMax;
        } else if (action === "back") {
            var prev = history.pop();
            if (prev) {
                targetMin = prev.min;
                targetMax = prev.max;
            }
        } else if (action === "reset") {
            state.chartZoomHistory[cardIdx] = [];
        }

        wrapper.dataset.isAnimating = "1";
        var prevFocusInside = wrapper.contains(document.activeElement);
        wrapper.innerHTML = buildHistogramHTML(cardIdx, targetMin, targetMax);

        if (!reducedMotion()) {
            var bars = wrapper.querySelectorAll(".ana-hist-col > .ana-hist-bar.is-filled");
            var step = bars.length > 40 ? 0 : 10;
            for (var k = 0; k < bars.length; k++) {
                bars[k].style.animation = "anaHistGrow 320ms var(--hig-spring-soft) " + Math.min(k * step, 160) + "ms both";
            }
        }

        if (prevFocusInside) {
            var nextFocus = wrapper.querySelector('.ana-hist-col[tabindex="0"]') || wrapper.querySelector("button");
            if (nextFocus) nextFocus.focus({ preventScroll: true });
        }

        var isZoomed = Boolean(state.chartZoomHistory[cardIdx] && state.chartZoomHistory[cardIdx].length > 0);
        var dateItems = container.querySelectorAll(".ana-date-item");
        for (var d = 0; d < dateItems.length; d++) {
            var li = dateItems[d];
            var match = true;
            if (isZoomed) {
                var ms = Engine().parseCustomDateMs(li.getAttribute("data-ts") || "");
                match = ms !== null && Number.isFinite(ms) && ms >= targetMin && ms <= targetMax;
            }
            li.style.display = match ? "" : "none";
            if (match && !reducedMotion()) {
                li.classList.remove("is-zoom-in");
                void li.offsetWidth;
                li.classList.add("is-zoom-in");
            }
        }

        requestAnimationFrame(function () {
            delete wrapper.dataset.isAnimating;
        });
    }

    function renderSummaryListAsync(onDone) {
        if (!els.summaryList || !els.summaryContainer || !state.metrics) {
            if (typeof onDone === "function") onDone();
            return;
        }
        var session = ++state.activeSummarySession;
        var m = state.metrics;
        var sorted = m.sortedAlarms;
        var maxVis = state.config.maxSummaryCards || 5;

        els.summaryList.innerHTML = "";
        if (els.summaryExpandSlot) els.summaryExpandSlot.innerHTML = "";

        if (els.summaryGlobalPeriod) {
            if (m.validDateCount > 0) {
                var startStr = Engine().DateFmt.date(m.globalMinTime);
                var endStr = Engine().DateFmt.date(m.globalMaxTime);
                var localStart = Engine().DateFmt.dateMedium(m.globalMinTime);
                var localEnd = Engine().DateFmt.dateMedium(m.globalMaxTime);
                var periodHud = (t("ui_periodTooltip") || "Period: {start} to {end} ({days} total days)")
                    .replace("{start}", localStart)
                    .replace("{end}", localEnd)
                    .replace("{days}", String(m.spanDays));
                els.summaryGlobalPeriod.setAttribute("data-apple-hud-raw", periodHud);
                els.summaryGlobalPeriod.innerHTML =
                    "<span>" + esc(startStr) + "</span>" +
                    '<span class="ana-period-arrow">\u2192</span>' +
                    "<span>" + esc(endStr) + "</span>" +
                    " (" + esc(Engine().formatDurationUnit(m.spanDays, "day", "long")) + ")";
            } else {
                els.summaryGlobalPeriod.textContent = "";
                els.summaryGlobalPeriod.removeAttribute("data-apple-hud-raw");
            }
        }

        renderSimultaneousCard();

        if (sorted.length === 0) {
            els.summaryContainer.classList.add("hidden");
            if (typeof onDone === "function") onDone();
            return;
        }

        var visibleParts = [];
        var extraParts = [];
        var i = 0;
        var CHUNK = 50;

        function buildRowHtml(idx) {
            var name = sorted[idx][0];
            var dates = sorted[idx][1];
            var count = dates.length;
            var sparkHtml = buildSparklineHTML(dates, m.globalMinTime, m.globalMaxTime, m.globalSpan);
            var sortedDates = dates.slice().sort(Engine().compareDateStringsDesc);
            var datesHtml = "";
            for (var d = 0; d < sortedDates.length; d++) {
                datesHtml += '<li class="ana-date-item" data-ts="' + esc(sortedDates[d]) + '">' + esc(Engine().formatSourceStamp(sortedDates[d])) + "</li>";
            }

            var histHtml = (m.globalSpan > 0 && Number.isFinite(m.globalMinTime) && Number.isFinite(m.globalMaxTime))
                ? ('<div id="hist-wrapper-' + idx + '" class="ana-hist-wrapper is-pending" data-hist-pending="1" data-alarm-idx="' + idx + '"></div>')
                : "";

            return (
                '<div class="summary-card-node">' +
                    '<div class="ana-summary-row-head" data-toggle-details="summary-details-' + idx + '">' +
                        '<div class="ana-summary-name-wrap">' +
                            '<button type="button" class="ana-alarm-link" data-drilldown-alarm-idx="' + idx + '" data-apple-hud="ui_investigate_log">' + semHtml(name) + "</button>" +
                        "</div>" +
                        sparkHtml +
                        '<div class="ana-summary-row-right">' +
                            '<span class="ana-occ-pill">' + esc(plural("occCount", count)) + "</span>" +
                            '<button type="button" class="hit-44 ana-icon-action-btn" data-copy-alarm-idx="' + idx + '" data-apple-hud="ui_copyInfo" data-i18n-aria="ui_copyInfo">' +
                                ICONS.copy +
                            "</button>" +
                        "</div>" +
                    "</div>" +
                    '<div id="summary-details-' + idx + '" class="ana-accordion-body hidden">' +
                        '<div class="ana-summary-details-inner">' +
                            histHtml +
                            '<div class="ana-dates-pad">' +
                                '<div class="dynamic-list custom-scrollbar ana-dates-box">' +
                                    '<ul class="ana-dates-ul">' + datesHtml + "</ul>" +
                                "</div>" +
                            "</div>" +
                            '<div class="resize-handle" data-resize-handle="1" data-apple-hud="ui_resizerTitle"><div class="resize-handle-bar"></div></div>' +
                        "</div>" +
                    "</div>" +
                "</div>"
            );
        }

        function processChunk() {
            if (session !== state.activeSummarySession) return;
            var end = Math.min(i + CHUNK, sorted.length);
            for (; i < end; i++) {
                if (i < maxVis) visibleParts.push(buildRowHtml(i));
                else extraParts.push(buildRowHtml(i));
            }
            if (i < sorted.length) {
                setTimeout(processChunk, 0);
                return;
            }

            var html = visibleParts.join("");
            if (extraParts.length > 0) {
                html += '<div id="summary-extra-wrapper" class="ana-extra-wrapper hidden" style="max-height:0px;opacity:0;"><div>' +
                    extraParts.join("") + "</div></div>";
                if (els.summaryExpandSlot) {
                    var moreLbl = (t("showMoreAlarms") || "Show all {count} alarms").replace("{count}", String(sorted.length));
                    els.summaryExpandSlot.innerHTML =
                        '<div class="ana-expand-row">' +
                            '<button type="button" class="hit-44 hig-btn hig-btn-secondary hig-btn-sm" data-toggle-extra="summary" data-total-count="' + sorted.length + '">' +
                                '<span id="toggle-summary-btn-text">' + esc(moreLbl) + "</span>" +
                                '<span id="toggle-summary-btn-icon" class="ana-expand-chevron" aria-hidden="true">' + ICONS.chevronDown + "</span>" +
                            "</button>" +
                        "</div>";
                }
            }
            els.summaryList.innerHTML = html;
            els.summaryContainer.classList.remove("hidden");
            updateCollapseAllVisibility();
            if (typeof onDone === "function") onDone();
        }

        processChunk();
    }

    function renderDashboard(onSummaryDone) {
        renderKpis();
        renderInsightsSection();
        renderSummaryListAsync(onSummaryDone);
    }

    function toggleRawCodesMode() {
        if (Engine().getSemanticStats().totalKeys === 0 || !state.metrics) return;

        var dashScroll = els.tabDash ? els.tabDash.scrollTop : 0;
        var logScroll = els.tabLog ? els.tabLog.scrollTop : 0;
        var drawerScroll = els.drawerContent ? els.drawerContent.scrollTop : 0;

        var openSummaryIds = [];
        document.querySelectorAll('#summaryContainer [id^="summary-details-"].is-expanded, #simult-main-details.is-expanded').forEach(function (el) {
            if (el.id) openSummaryIds.push(el.id);
        });
        var openLogIds = [];
        if (els.alarmsContainer) {
            els.alarmsContainer.querySelectorAll('[id^="details-"].is-expanded').forEach(function (el) {
                if (el.id) openLogIds.push(el.id);
            });
        }
        var openDrawerIds = [];
        if (state.drawerOpen && els.drawerContent) {
            els.drawerContent.querySelectorAll('[id^="drawer-details-"].is-expanded').forEach(function (el) {
                if (el.id) openDrawerIds.push(el.id);
            });
        }

        state.showRawCodes = !state.showRawCodes;
        syncRawToggleBtn();
        hideSemanticTip();
        if (Shell().hud) Shell().hud.hide(true);

        state.searchTextCache = new WeakMap();
        state.insights = Engine().computeAllInsights(state.alarms, state.metrics.alarmStats, state.config, t, { rawMode: state.showRawCodes });

        renderDashboard(function () {
            if (openSummaryIds.length > 0) {
                var nodes = [];
                for (var i = 0; i < openSummaryIds.length; i++) {
                    var node = document.getElementById(openSummaryIds[i]);
                    if (node) nodes.push(node);
                }
                if (nodes.length > 0) setDetailsBatch(nodes, true);
            }
            if (els.tabDash) els.tabDash.scrollTop = dashScroll;
        });

        renderEventLog(true, {
            skipSearchScroll: true,
            onBeforeSearch: function () {
                if (openLogIds.length > 0) {
                    var logNodes = [];
                    for (var i = 0; i < openLogIds.length; i++) {
                        var el = document.getElementById(openLogIds[i]);
                        if (el) logNodes.push(el);
                    }
                    if (logNodes.length > 0) setDetailsBatch(logNodes, true);
                }
            },
            onDone: function () {
                if (els.tabLog) els.tabLog.scrollTop = logScroll;
            }
        });

        if (state.drawerOpen && state.drawerContext) {
            renderDrillDownContents(state.drawerContext.alarmName, state.drawerContext.timeRange);
            if (openDrawerIds.length > 0) {
                var dNodes = [];
                for (var d = 0; d < openDrawerIds.length; d++) {
                    var dn = document.getElementById(openDrawerIds[d]);
                    if (dn) dNodes.push(dn);
                }
                if (dNodes.length > 0) setDetailsBatch(dNodes, true);
                var allDrawerDetails = els.drawerContent.querySelectorAll('[id^="drawer-details-"]');
                var allOpen = allDrawerDetails.length > 0 && dNodes.length === allDrawerDetails.length;
                if (els.drawerToggleAll) els.drawerToggleAll.setAttribute("aria-pressed", String(allOpen));
                if (els.drawerToggleAllText) els.drawerToggleAllText.textContent = allOpen ? t("ui_collapseAll") : t("ui_expandAll");
            }
            if (els.drawerContent) els.drawerContent.scrollTop = drawerScroll;
        }
    }

    /* ========================================================================
     * 11. EVENT LOG CHUNKED RENDERER (12ms FRAME BUDGET) & CARD FACTORY
     * ======================================================================== */
    function formatParamHtml(param) {
        if (!state.showRawCodes && Engine().hasExactSemanticKey(param)) {
            return semHtml(param);
        }
        var parsed = Engine().parseParamLine(param);
        if (parsed.kind === "raw") return semHtml(parsed.val);
        if (parsed.kind === "unnamed") {
            return '<span class="ana-p-id">\u2014:</span><span class="ana-p-val">' + semHtml(parsed.val) + "</span>";
        }
        if (!state.showRawCodes && parsed.headKey && Engine().hasExactSemanticKey(parsed.headKey)) {
            return '<span class="ana-p-name">' + semHtml(parsed.headKey) + ':</span><span class="ana-p-val">' + semHtml(parsed.val) + "</span>";
        }
        if (parsed.kind === "kv") {
            return '<span class="ana-p-name">' + semHtml(parsed.name) + ':</span><span class="ana-p-val">' + semHtml(parsed.val) + "</span>";
        }
        return (parsed.id ? ('<span class="ana-p-id">' + semHtml(parsed.id) + ":</span>") : "") +
            (parsed.name ? (' <span class="ana-p-name">' + semHtml(parsed.name) + ":</span>") : "") +
            '<span class="ana-p-val">' + semHtml(parsed.val) + "</span>";
    }

    function createAlarmNodeElement(alarm, index, eventNumber, alarms, renderDelayIdx, opts) {
        var o = opts || {};
        var detailsId = o.detailsId || ("details-" + index);
        var wrapper = document.createElement("div");
        wrapper.className = "alarm-wrapper-node";
        if (!o.noStagger && !reducedMotion() && renderDelayIdx < 16) {
            wrapper.classList.add("is-stagger-in");
            wrapper.style.setProperty("--ana-delay", Math.min(220, renderDelayIdx * 14) + "ms");
        }

        var timeBadgeHtml = "";
        var ref = Object.prototype.hasOwnProperty.call(o, "prev") ? o.prev : (index > 0 ? alarms[index - 1] : null);
        if (ref && typeof ref.timeMs === "number" && Number.isFinite(ref.timeMs) && typeof alarm.timeMs === "number" && Number.isFinite(alarm.timeMs)) {
            var diffSecs = Math.abs(ref.timeMs - alarm.timeMs) / 1000;
            var alwaysClass = (o.hideName || o.wrapName) ? " is-always-shown" : "";
            if (diffSecs === 0) {
                timeBadgeHtml =
                    '<span class="ana-delta-badge is-simult' + alwaysClass + '" data-apple-hud="simultTooltip">' +
                        ICONS.layers +
                        '<span class="ana-simult-badge-lbl">' + esc(t("simultBadge")) + "</span>" +
                    "</span>";
            } else {
                var diffStr = Engine().calculateTimeDifference(ref.timeMs, alarm.timeMs);
                if (o.badgeKey) {
                    var explicitLbl = (t(o.badgeKey) || "+{t}").replace("{t}", diffStr);
                    timeBadgeHtml =
                        '<span class="ana-delta-badge' + alwaysClass + '" data-apple-hud-raw="' + esc(explicitLbl) + '">' +
                            ICONS.clock + "<span>" + esc(explicitLbl) + "</span>" +
                        "</span>";
                } else {
                    timeBadgeHtml =
                        '<span class="ana-delta-badge' + alwaysClass + '" data-apple-hud="ui_timeSince">' +
                            ICONS.clock + "<span>" + esc(diffStr) + "</span>" +
                        "</span>";
                }
            }
        }

        var displayNames = (Array.isArray(alarm.rawNames) && alarm.rawNames.length > 0)
            ? alarm.rawNames
            : Array.from(alarm.alarmNames);
        var combinedNames = displayNames.map(function (dn) { return semHtml(dn); }).join(" &amp; ");
        var headClasses = "ana-event-head" + (o.wrapName ? " is-wrap-name" : "") + (o.hideName ? " is-hide-name" : "");

        var catsHtml = "";
        var sortedCats = Object.keys(alarm.categories || {}).sort(Engine().sortCategories);
        for (var c = 0; c < sortedCats.length; c++) {
            var catKey = sortedCats[c];
            var params = alarm.categories[catKey];
            if (!params || params.length === 0) continue;
            var knownCat = t(catKey);
            var catTitleHtml = knownCat ? esc(knownCat) : semHtml(catKey);
            var liParts = [];
            for (var p = 0; p < params.length; p++) {
                liParts.push('<li class="ana-param-row" data-hud-if-truncated="1" data-apple-hud-raw="' + esc(semPlain(params[p], false)) + '">' + formatParamHtml(params[p]) + "</li>");
            }
            catsHtml +=
                '<div class="ana-param-card">' +
                    '<h3 class="ana-param-cat">' + catTitleHtml + "</h3>" +
                    '<ul class="ana-param-list dynamic-list custom-scrollbar">' + liParts.join("") + "</ul>" +
                "</div>";
        }

        var gridClass = "ana-params-grid" + (o.singleCol ? " is-single-col" : "");
        var card = document.createElement("div");
        card.className = "alarm-card-node";
        card.innerHTML =
            '<div class="' + headClasses + '" data-toggle-details="' + esc(detailsId) + '">' +
                '<span class="ana-event-num">#' + eventNumber + "</span>" +
                '<span class="ana-event-ts">' + esc(Engine().DateFmt.dateTime(alarm.timeMs) || alarm.timestamp) + "</span>" +
                (o.hideName ? "" : ('<span class="search-target-title">' + combinedNames + "</span>")) +
                timeBadgeHtml +
                '<span id="svg-' + esc(detailsId) + '" class="ana-event-chevron" aria-hidden="true">' + ICONS.chevronDown + "</span>" +
            "</div>" +
            '<div id="' + esc(detailsId) + '" class="ana-accordion-body hidden">' +
                '<div class="ana-event-details-inner">' +
                    '<div class="' + gridClass + '">' + catsHtml + "</div>" +
                    '<div class="resize-handle" data-resize-handle="1" data-apple-hud="ui_resizerTitle"><div class="resize-handle-bar"></div></div>' +
                "</div>" +
            "</div>";

        wrapper.appendChild(card);
        return wrapper;
    }

    function renderEventLog(noStagger, renderOpts) {
        var opts = renderOpts || {};
        if (!els.alarmsContainer) {
            if (typeof opts.onDone === "function") opts.onDone();
            return;
        }
        var session = ++state.activeRenderSession;
        var alarms = state.alarms;
        var cardOpts = noStagger ? { noStagger: true } : null;
        state.searchTextCache = new WeakMap();
        els.alarmsContainer.innerHTML = "";
        if (els.searchEmptyState) els.searchEmptyState.classList.add("hidden");
        if (!alarms || alarms.length === 0) {
            if (typeof opts.onDone === "function") opts.onDone();
            return;
        }

        var i = 0;
        var renderIdx = 0;
        var FRAME_BUDGET_MS = 12;

        function processSlice() {
            if (session !== state.activeRenderSession) return;
            var start = performance.now();
            var frag = document.createDocumentFragment();

            while (i < alarms.length && (performance.now() - start) < FRAME_BUDGET_MS) {
                var current = alarms[i];
                var ts = current.timestamp;
                var canGroup = typeof current.timeMs === "number" && Number.isFinite(current.timeMs);
                var groupEnd = i + 1;
                while (canGroup && groupEnd < alarms.length && typeof alarms[groupEnd].timeMs === "number" && Number.isFinite(alarms[groupEnd].timeMs) && alarms[groupEnd].timestamp === ts) groupEnd++;
                var groupLen = groupEnd - i;

                if (groupLen > 1) {
                    var cluster = document.createElement("div");
                    cluster.className = "simultaneous-cluster-node";
                    var header = document.createElement("div");
                    header.className = "ana-cluster-header";
                    header.innerHTML =
                        '<div class="ana-cluster-ts-wrap">' +
                            '<span class="ana-cluster-pulse" aria-hidden="true"></span>' +
                            "<span>" + esc(Engine().DateFmt.dateTime(current.timeMs) || ts) + "</span>" +
                        "</div>" +
                        '<span class="ana-cluster-badge">' + esc(plural("ui_simultaneous_count", groupLen)) + "</span>";
                    cluster.appendChild(header);

                    for (var g = 0; g < groupLen; g++) {
                        var gIdx = i + g;
                        cluster.appendChild(createAlarmNodeElement(alarms[gIdx], gIdx, alarms.length - gIdx, alarms, renderIdx++, cardOpts));
                    }
                    frag.appendChild(cluster);
                } else {
                    frag.appendChild(createAlarmNodeElement(current, i, alarms.length - i, alarms, renderIdx++, cardOpts));
                }
                i = groupEnd;
            }

            els.alarmsContainer.appendChild(frag);
            if (i < alarms.length) {
                setTimeout(processSlice, 0);
            } else {
                if (typeof opts.onBeforeSearch === "function") opts.onBeforeSearch();
                updateCollapseAllVisibility();
                runSearch(false, true, {
                    skipScroll: Boolean(opts.skipSearchScroll),
                    onDone: opts.onDone
                });
            }
        }

        processSlice();
    }

    /* ========================================================================
     * 12. GPU ACCORDIONS, BATCH TOGGLE & VERTICAL RESIZER
     * ======================================================================== */
    function updateCollapseAllVisibility() {
        if (els.summaryCollapseAll) {
            var hasOpenSummary = Boolean(document.querySelector('#summaryContainer [id^="summary-details-"].is-expanded, #simult-main-details.is-expanded'));
            els.summaryCollapseAll.disabled = !hasOpenSummary;
        }
        if (els.btnCollapseAll && els.alarmsContainer) {
            var openLog = els.alarmsContainer.querySelectorAll('[id^="details-"].is-expanded');
            var hasVisibleOpen = false;
            for (var i = 0; i < openLog.length; i++) {
                if (!openLog[i].classList.contains("hidden") && openLog[i].style.display !== "none") {
                    hasVisibleOpen = true;
                    break;
                }
            }
            els.btnCollapseAll.disabled = !hasVisibleOpen;
        }
    }

    function setDetailsBatch(nodes, expand) {
        if (!nodes || nodes.length === 0) return;
        for (var i = 0; i < nodes.length; i++) {
            var el = nodes[i];
            clearTimeout(el._toggleTimer);
            delete el.dataset.isAnimating;
            if (expand) ensureLazyHistogram(el);
            var svg = document.getElementById("svg-" + el.id);
            var inner = el.firstElementChild;
            el.style.transition = "";
            el.style.opacity = "";
            el.style.maxHeight = expand ? "none" : "";
            el.style.overflow = expand ? "visible" : "";
            el.style.display = expand ? "block" : "";
            el.classList.toggle("is-expanded", expand);
            el.classList.toggle("hidden", !expand);
            if (inner) {
                inner.style.transition = "";
                inner.style.transform = "";
            }
            if (svg) {
                svg.style.transform = expand ? "rotate(180deg)" : "rotate(0deg)";
            }
        }
        updateCollapseAllVisibility();
    }

    function toggleDetails(id) {
        if (global.getSelection && global.getSelection().toString().trim().length > 0) return;
        var el = document.getElementById(id);
        if (!el || el.dataset.isAnimating === "1") return;

        var isCollapsed = !el.classList.contains("is-expanded");
        if (reducedMotion()) {
            setDetailsBatch([el], isCollapsed);
            return;
        }

        el.dataset.isAnimating = "1";
        clearTimeout(el._toggleTimer);
        var svg = document.getElementById("svg-" + id);
        var inner = el.firstElementChild;
        var parentList = el.closest(".dynamic-list");

        if (isCollapsed) {
            ensureLazyHistogram(el);
            if (svg) svg.style.transform = "rotate(180deg)";
            el.classList.remove("hidden");
            el.style.display = "block";
            el.style.overflow = "hidden";
            el.style.maxHeight = "0px";
            el.style.opacity = "0";
            if (inner) inner.style.transform = "translate3d(0, -6px, 0)";

            requestAnimationFrame(function () {
                var targetH = el.scrollHeight;
                if (parentList && parentList.style.maxHeight !== "none") {
                    var curH = parseInt(parentList.style.maxHeight, 10) || 176;
                    var needed = Math.min(420, Math.max(176, parentList.scrollHeight + targetH));
                    if (needed > curH) {
                        parentList.style.transition = "max-height 260ms var(--smooth-easing)";
                        parentList.style.maxHeight = needed + "px";
                    }
                }
                requestAnimationFrame(function () {
                    el.style.transition = "max-height 260ms var(--hig-spring-soft), opacity 200ms var(--smooth-easing)";
                    el.classList.add("is-expanded");
                    el.style.maxHeight = targetH + "px";
                    el.style.opacity = "1";
                    if (inner) {
                        inner.style.transition = "transform 260ms var(--hig-spring-soft)";
                        inner.style.transform = "translate3d(0, 0, 0)";
                    }
                });
            });

            var onExpandEnd = function (e) {
                if (e && (e.target !== el || e.propertyName !== "max-height")) return;
                el.removeEventListener("transitionend", onExpandEnd);
                clearTimeout(el._toggleTimer);
                if (el.classList.contains("is-expanded")) {
                    el.style.maxHeight = "none";
                    el.style.overflow = "visible";
                }
                el.style.transition = "";
                if (inner) inner.style.transition = "";
                delete el.dataset.isAnimating;
                updateCollapseAllVisibility();
            };
            el.addEventListener("transitionend", onExpandEnd);
            el._toggleTimer = setTimeout(function () { onExpandEnd(null); }, 360);
        } else {
            if (svg) svg.style.transform = "rotate(0deg)";
            var currentH = el.scrollHeight;
            el.style.overflow = "hidden";
            el.style.maxHeight = currentH + "px";

            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    el.style.transition = "max-height 220ms var(--hig-exit-easing), opacity 170ms var(--hig-exit-easing)";
                    el.classList.remove("is-expanded");
                    el.style.maxHeight = "0px";
                    el.style.opacity = "0";
                    if (inner) {
                        inner.style.transition = "transform 170ms var(--hig-exit-easing)";
                        inner.style.transform = "translate3d(0, -6px, 0)";
                    }
                });
            });

            var onCollapseEnd = function (e) {
                if (e && (e.target !== el || e.propertyName !== "max-height")) return;
                el.removeEventListener("transitionend", onCollapseEnd);
                clearTimeout(el._toggleTimer);
                if (!el.classList.contains("is-expanded")) {
                    el.classList.add("hidden");
                    el.style.display = "";
                    el.style.maxHeight = "";
                    el.style.opacity = "";
                    el.style.overflow = "";
                }
                el.style.transition = "";
                if (inner) {
                    inner.style.transition = "";
                    inner.style.transform = "";
                }
                delete el.dataset.isAnimating;
                updateCollapseAllVisibility();
            };
            el.addEventListener("transitionend", onCollapseEnd);
            el._toggleTimer = setTimeout(function () { onCollapseEnd(null); }, 320);
        }
    }

    function toggleExtraSection(sectionType, totalCount) {
        var isIns = sectionType === "insights";
        var wrapper = document.getElementById(isIns ? "insights-extra-wrapper" : "summary-extra-wrapper");
        var txtEl = document.getElementById(isIns ? "toggle-insights-btn-text" : "toggle-summary-btn-text");
        var iconEl = document.getElementById(isIns ? "toggle-insights-btn-icon" : "toggle-summary-btn-icon");
        if (!wrapper || !txtEl) return;

        var moreKey = isIns ? "showMoreInsights" : "showMoreAlarms";
        var lessKey = isIns ? "showLessInsights" : "showLessAlarms";
        var expanding = !wrapper.classList.contains("is-expanded");

        if (wrapper._extraCleanup) {
            wrapper._extraCleanup();
            wrapper._extraCleanup = null;
        }

        if (reducedMotion()) {
            wrapper.classList.toggle("is-expanded", expanding);
            wrapper.classList.toggle("hidden", !expanding);
            wrapper.style.maxHeight = expanding ? "none" : "0px";
            wrapper.style.opacity = expanding ? "1" : "0";
            if (iconEl) iconEl.style.transform = expanding ? "rotate(180deg)" : "rotate(0deg)";
            txtEl.textContent = expanding ? t(lessKey) : (t(moreKey) || "").replace("{count}", String(totalCount));
            return;
        }

        var inner = wrapper.firstElementChild;
        if (expanding) {
            wrapper.classList.remove("hidden");
            wrapper.style.overflow = "hidden";
            wrapper.style.maxHeight = "0px";
            wrapper.style.opacity = "0";
            if (inner) inner.style.transform = "translate3d(0, -6px, 0)";
            var targetH = inner ? inner.scrollHeight : wrapper.scrollHeight;

            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    wrapper.style.transition = "max-height 280ms var(--hig-spring-soft), opacity 220ms var(--smooth-easing)";
                    wrapper.style.maxHeight = targetH + "px";
                    wrapper.style.opacity = "1";
                    if (inner) {
                        inner.style.transition = "transform 280ms var(--hig-spring-soft)";
                        inner.style.transform = "translate3d(0, 0, 0)";
                    }
                    if (iconEl) iconEl.style.transform = "rotate(180deg)";
                    wrapper.classList.add("is-expanded");
                });
            });

            var onExp = function (e) {
                if (e && (e.target !== wrapper || e.propertyName !== "max-height")) return;
                wrapper.removeEventListener("transitionend", onExp);
                wrapper._extraCleanup = null;
                if (wrapper.classList.contains("is-expanded")) {
                    wrapper.style.maxHeight = "none";
                    wrapper.style.overflow = "visible";
                }
                wrapper.style.transition = "";
                if (inner) inner.style.transition = "";
            };
            wrapper.addEventListener("transitionend", onExp);
            wrapper._extraCleanup = function () { wrapper.removeEventListener("transitionend", onExp); };
            txtEl.textContent = t(lessKey) || "Show fewer";
        } else {
            var curH = wrapper.scrollHeight;
            wrapper.style.overflow = "hidden";
            wrapper.style.maxHeight = curH + "px";

            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    wrapper.style.transition = "max-height 240ms var(--hig-exit-easing), opacity 180ms var(--hig-exit-easing)";
                    wrapper.style.maxHeight = "0px";
                    wrapper.style.opacity = "0";
                    if (inner) {
                        inner.style.transition = "transform 180ms var(--hig-exit-easing)";
                        inner.style.transform = "translate3d(0, -6px, 0)";
                    }
                    if (iconEl) iconEl.style.transform = "rotate(0deg)";
                    wrapper.classList.remove("is-expanded");
                });
            });

            var onCol = function (e) {
                if (e && (e.target !== wrapper || e.propertyName !== "max-height")) return;
                wrapper.removeEventListener("transitionend", onCol);
                wrapper._extraCleanup = null;
                if (!wrapper.classList.contains("is-expanded")) {
                    wrapper.classList.add("hidden");
                    wrapper.style.overflow = "";
                }
                wrapper.style.transition = "";
                if (inner) {
                    inner.style.transition = "";
                    inner.style.transform = "";
                }
            };
            wrapper.addEventListener("transitionend", onCol);
            wrapper._extraCleanup = function () { wrapper.removeEventListener("transitionend", onCol); };
            txtEl.textContent = (t(moreKey) || "Show all {count}").replace("{count}", String(totalCount));
        }
    }

    function findDynamicListsForHandle(handle) {
        if (!handle || !handle.parentElement) return [];
        var lists = handle.parentElement.querySelectorAll(".dynamic-list");
        if (lists.length > 0) return Array.prototype.slice.call(lists);
        var host = handle.closest(".ana-accordion-body, .alarm-card-node");
        return host ? Array.prototype.slice.call(host.querySelectorAll(".dynamic-list")) : [];
    }

    function startListDragResize(e, handle) {
        e.preventDefault();
        e.stopPropagation();
        var lists = findDynamicListsForHandle(handle);
        if (lists.length === 0) return;

        var startY = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : undefined);
        if (startY === undefined) return;

        var startH = 0;
        var maxContentH = 0;
        for (var i = 0; i < lists.length; i++) {
            if (lists[i].offsetHeight > startH) startH = lists[i].offsetHeight;
            if (lists[i].scrollHeight > maxContentH) maxContentH = lists[i].scrollHeight;
        }
        if (startH === 0) startH = 180;
        maxContentH = Math.max(startH, maxContentH);

        for (var j = 0; j < lists.length; j++) {
            lists[j].style.transition = "none";
        }

        function onMove(ev) {
            var curY = ev.clientY !== undefined ? ev.clientY : (ev.touches && ev.touches[0] ? ev.touches[0].clientY : undefined);
            if (curY === undefined) return;
            var nextH = Math.max(60, Math.min(maxContentH, startH + (curY - startY)));
            for (var k = 0; k < lists.length; k++) {
                lists[k].style.maxHeight = nextH + "px";
            }
        }

        function onEnd() {
            for (var k = 0; k < lists.length; k++) {
                lists[k].style.transition = "";
            }
            global.removeEventListener("mousemove", onMove);
            global.removeEventListener("mouseup", onEnd);
            global.removeEventListener("touchmove", onMove);
            global.removeEventListener("touchend", onEnd);
        }

        global.addEventListener("mousemove", onMove);
        global.addEventListener("mouseup", onEnd);
        global.addEventListener("touchmove", onMove, { passive: false });
        global.addEventListener("touchend", onEnd);
    }

    function autoFitListResizer(e, handle) {
        e.preventDefault();
        e.stopPropagation();
        var lists = findDynamicListsForHandle(handle);
        if (lists.length === 0) return;
        var expanded = lists.some(function (l) {
            return l.style.maxHeight === "none" || parseInt(l.style.maxHeight, 10) > 250;
        });
        for (var i = 0; i < lists.length; i++) {
            lists[i].style.maxHeight = expanded ? "180px" : "none";
        }
    }

    function collapseDetailsOrganic(nodes, scrollerEl) {
        if (!nodes || nodes.length === 0) return;
        if (reducedMotion()) {
            setDetailsBatch(nodes, false);
            return;
        }

        var viewRect = scrollerEl
            ? scrollerEl.getBoundingClientRect()
            : { top: 0, bottom: global.innerHeight || 900 };
        var margin = 120;
        var above = [];
        var visible = [];
        var below = [];
        var aboveHeight = 0;

        /* Single read batch: measure heights and classify relative to viewport */
        for (var i = 0; i < nodes.length; i++) {
            var el = nodes[i];
            if (el.classList.contains("hidden") || el.style.display === "none") continue;
            var rect = el.getBoundingClientRect();
            var h = el.scrollHeight || Math.round(rect.height);
            if (rect.bottom < viewRect.top - margin) {
                above.push(el);
                aboveHeight += rect.height;
            } else if (rect.top > viewRect.bottom + margin) {
                below.push(el);
            } else {
                visible.push({ el: el, h: h });
            }
        }

        /* Instant collapse offscreen nodes and preserve exact scroll anchor */
        if (above.length > 0) {
            setDetailsBatch(above, false);
            if (scrollerEl && aboveHeight > 0) {
                scrollerEl.scrollTop = Math.max(0, scrollerEl.scrollTop - aboveHeight);
            }
        }
        if (below.length > 0) {
            setDetailsBatch(below, false);
        }

        if (visible.length === 0) {
            updateCollapseAllVisibility();
            return;
        }

        /* Write batch: lock current heights before launching staggered Apple spring collapse */
        for (var j = 0; j < visible.length; j++) {
            var item = visible[j];
            var node = item.el;
            clearTimeout(node._toggleTimer);
            node.dataset.isAnimating = "1";
            node.classList.remove("is-expanded");
            node.style.transition = "none";
            node.style.overflow = "hidden";
            node.style.maxHeight = item.h + "px";
            node.style.opacity = "1";
            var inner = node.firstElementChild;
            if (inner) {
                inner.style.transition = "none";
                inner.style.transformOrigin = "50% 0%";
                inner.style.transform = "translate3d(0, 0, 0) scale3d(1, 1, 1)";
            }
        }

        updateCollapseAllVisibility();

        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                for (var k = 0; k < visible.length; k++) {
                    (function (target, idx) {
                        var delay = Math.min(idx * 24, 120);
                        var innerEl = target.firstElementChild;
                        var svg = document.getElementById("svg-" + target.id);

                        if (svg) {
                            svg.style.transition = "transform 320ms var(--hig-spring-snappy) " + delay + "ms";
                            svg.style.transform = "rotate(0deg)";
                        }
                        target.style.transition =
                            "max-height 340ms var(--hig-spring-soft) " + delay + "ms, " +
                            "opacity 220ms var(--hig-exit-easing) " + delay + "ms";
                        target.style.maxHeight = "0px";
                        target.style.opacity = "0";
                        if (innerEl) {
                            innerEl.style.transition = "transform 300ms var(--hig-spring-soft) " + delay + "ms";
                            innerEl.style.transform = "translate3d(0, -10px, 0) scale3d(0.985, 0.985, 1)";
                        }

                        var onDone = function (e) {
                            if (e && (e.target !== target || e.propertyName !== "max-height")) return;
                            target.removeEventListener("transitionend", onDone);
                            clearTimeout(target._toggleTimer);
                            if (!target.classList.contains("is-expanded")) {
                                target.classList.add("hidden");
                                target.style.display = "";
                                target.style.maxHeight = "";
                                target.style.opacity = "";
                                target.style.overflow = "";
                            }
                            target.style.transition = "";
                            if (innerEl) {
                                innerEl.style.transition = "";
                                innerEl.style.transform = "";
                                innerEl.style.transformOrigin = "";
                            }
                            if (svg) svg.style.transition = "";
                            delete target.dataset.isAnimating;
                            updateCollapseAllVisibility();
                        };
                        target.addEventListener("transitionend", onDone);
                        target._toggleTimer = setTimeout(function () { onDone(null); }, 420 + delay);
                    })(visible[k].el, k);
                }
            });
        });
    }

    function collapseAllSummaryCards() {
        var open = Array.prototype.slice.call(
            document.querySelectorAll('#summaryContainer [id^="summary-details-"].is-expanded, #simult-main-details.is-expanded')
        );
        collapseDetailsOrganic(open, els.tabDash);
    }

    function collapseAllLogCards() {
        if (!els.alarmsContainer) return;
        var open = Array.prototype.slice.call(
            els.alarmsContainer.querySelectorAll('[id^="details-"].is-expanded')
        );
        state.autoExpandedCards.clear();
        collapseDetailsOrganic(open, els.tabLog);
    }

    /* ========================================================================
     * 13. MATRIX SEARCH ENGINE (DEBOUNCED, TIME-SLICED, MULTI-TAG HIGHLIGHT)
     * ======================================================================== */
    function resetHighlights() {
        if (els.alarmsContainer) {
            els.alarmsContainer.querySelectorAll("mark.search-hl").forEach(function (mark) {
                var parent = mark.parentNode;
                if (parent) {
                    parent.replaceChild(document.createTextNode(mark.textContent), mark);
                    parent.normalize();
                }
            });
        }
        state.currentMatches = [];
        state.activeMatchIdx = -1;
    }

    function highlightLineElement(element, regexStr, flags) {
        var regex = new RegExp(regexStr, flags);
        var walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, null, false);
        var textNodes = [];
        var n;
        while ((n = walker.nextNode())) {
            if (n.parentNode && n.parentNode.nodeName !== "MARK") textNodes.push(n);
        }
        if (textNodes.length === 0) return;

        var lineText = "";
        var map = [];
        for (var tIdx = 0; tIdx < textNodes.length; tIdx++) {
            var tn = textNodes[tIdx];
            var val = tn.nodeValue;
            for (var c = 0; c < val.length; c++) {
                lineText += val.charAt(c);
                map.push({ tn: tn, charIdx: c });
            }
        }

        regex.lastIndex = 0;
        var match;
        var replacements = [];

        while ((match = regex.exec(lineText)) !== null) {
            var matchedText = match[1] || match[0];
            if (!matchedText || matchedText.trim() === "") {
                if (!match[0].length) regex.lastIndex++;
                continue;
            }
            var startIdx = match.index + match[0].indexOf(matchedText);
            var endIdx = startIdx + matchedText.length;
            var matchId = startIdx;

            for (var i = startIdx; i < endIdx && i < map.length; i++) {
                var item = map[i];
                var repl = null;
                for (var rIdx = 0; rIdx < replacements.length; rIdx++) {
                    if (replacements[rIdx].tn === item.tn && replacements[rIdx].matchId === matchId) {
                        repl = replacements[rIdx];
                        break;
                    }
                }
                if (!repl) {
                    repl = { tn: item.tn, start: item.charIdx, end: item.charIdx + 1, matchId: matchId };
                    replacements.push(repl);
                } else {
                    repl.end = item.charIdx + 1;
                }
            }
            if (!match[0].length) regex.lastIndex++;
        }

        if (replacements.length === 0) return;

        var lastMatchId = null;
        var localMatches = [];
        replacements.reverse();

        for (var k = 0; k < replacements.length; k++) {
            var r = replacements[k];
            var nodeVal = r.tn.nodeValue;
            if (!nodeVal || r.start >= r.end) continue;

            var mark = document.createElement("mark");
            mark.className = "search-hl";
            mark.textContent = nodeVal.substring(r.start, r.end);

            var group = replacements.filter(function (x) { return x.matchId === r.matchId; });
            if (group.length > 1) {
                if (r === group[0]) {
                    mark.style.paddingLeft = "0";
                    mark.style.borderTopLeftRadius = "0";
                    mark.style.borderBottomLeftRadius = "0";
                } else if (r === group[group.length - 1]) {
                    mark.style.paddingRight = "0";
                    mark.style.borderTopRightRadius = "0";
                    mark.style.borderBottomRightRadius = "0";
                } else {
                    mark.style.padding = "0";
                    mark.style.borderRadius = "0";
                }
            }

            var afterText = nodeVal.substring(r.end);
            r.tn.nodeValue = nodeVal.substring(0, r.start);
            var afterNode = document.createTextNode(afterText);
            r.tn.parentNode.insertBefore(mark, r.tn.nextSibling);
            r.tn.parentNode.insertBefore(afterNode, mark.nextSibling);

            if (r.matchId !== lastMatchId) {
                localMatches.unshift(mark);
                lastMatchId = r.matchId;
            } else {
                if (!localMatches[0].fragments) localMatches[0].fragments = [];
                localMatches[0].fragments.push(mark);
            }
        }

        for (var m = 0; m < localMatches.length; m++) {
            state.currentMatches.push(localMatches[m]);
        }
    }

    function highlightCard(card, regexStr, flags) {
        var startLen = state.currentMatches.length;
        var targets = card.querySelectorAll(".search-target-title, h3, li");
        var rawTestRe = new RegExp(regexStr, flags);

        for (var i = 0; i < targets.length; i++) {
            var target = targets[i];
            highlightLineElement(target, regexStr, flags);

            var interps = target.querySelectorAll(".ana-interp[data-raw]");
            for (var j = 0; j < interps.length; j++) {
                var span = interps[j];
                if (span.querySelector("mark.search-hl")) continue;
                var rawStr = span.getAttribute("data-raw") || "";
                if (!rawStr) continue;
                rawTestRe.lastIndex = 0;
                if (!rawTestRe.test(rawStr)) continue;

                var mark = document.createElement("mark");
                mark.className = "search-hl is-raw-match";
                while (span.firstChild) {
                    mark.appendChild(span.firstChild);
                }
                span.appendChild(mark);
                state.currentMatches.push(mark);
            }
        }

        if (state.currentMatches.length - startLen > 1) {
            var slice = state.currentMatches.slice(startLen);
            slice.sort(function (a, b) {
                if (a === b) return 0;
                var pos = a.compareDocumentPosition(b);
                return (pos & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
            });
            for (var s = 0; s < slice.length; s++) {
                state.currentMatches[startLen + s] = slice[s];
            }
        }
    }

    function updateActiveMatch(skipScroll) {
        if (state.currentMatches.length === 0 || state.activeMatchIdx === -1) return;
        var mark = state.currentMatches[state.activeMatchIdx];
        if (!mark) return;

        var details = mark.closest('[id^="details-"]');
        if (details && (!details.classList.contains("is-expanded") || details.classList.contains("hidden"))) {
            var wrap = details.closest(".alarm-wrapper-node");
            if (wrap) state.autoExpandedCards.add(wrap);
            setDetailsBatch([details], true);
        }

        if (mark.fragments && mark.fragments.length > 0) {
            var allMarks = [mark].concat(mark.fragments);
            for (var i = 0; i < allMarks.length; i++) {
                var m = allMarks[i];
                m.classList.add("active-match");
                if (i === 0) {
                    m.style.boxShadow = "2px 0 0 0 var(--ana-hl-active-ring), 0 2px 0 0 var(--ana-hl-active-ring), 0 -2px 0 0 var(--ana-hl-active-ring)";
                } else if (i === allMarks.length - 1) {
                    m.style.boxShadow = "-2px 0 0 0 var(--ana-hl-active-ring), 0 2px 0 0 var(--ana-hl-active-ring), 0 -2px 0 0 var(--ana-hl-active-ring)";
                } else {
                    m.style.boxShadow = "0 2px 0 0 var(--ana-hl-active-ring), 0 -2px 0 0 var(--ana-hl-active-ring)";
                }
            }
        } else {
            mark.classList.add("active-match");
        }

        if (els.searchInput) {
            state.searchIndexCache[els.searchInput.value.trim().toLowerCase()] = state.activeMatchIdx;
        }

        if (!skipScroll && typeof mark.scrollIntoView === "function") {
            mark.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" });
        }
        if (els.searchCounterDisplay) {
            els.searchCounterDisplay.textContent = (state.activeMatchIdx + 1) + " / " + state.currentMatches.length;
        }
    }

    function navigateSearch(dir) {
        if (state.currentMatches.length === 0) {
            runSearch(true, true);
            return;
        }
        if (state.activeMatchIdx !== -1 && state.currentMatches[state.activeMatchIdx]) {
            var prevMark = state.currentMatches[state.activeMatchIdx];
            var group = prevMark.fragments ? [prevMark].concat(prevMark.fragments) : [prevMark];
            for (var i = 0; i < group.length; i++) {
                group[i].classList.remove("active-match");
                group[i].style.boxShadow = "";
            }
        }
        state.activeMatchIdx = dir < 0
            ? (state.activeMatchIdx <= 0 ? state.currentMatches.length - 1 : state.activeMatchIdx - 1)
            : (state.activeMatchIdx + 1) % state.currentMatches.length;
        updateActiveMatch();
    }

    function runSearch(autoScroll, immediate, runOpts) {
        var rOpts = runOpts || {};
        clearTimeout(state.searchDebounceTimer);
        state.searchDebounceTimer = 0;

        var session = ++state.activeSearchSession;

        function exec() {
            resetHighlights();
            if (!els.searchInput || !els.alarmsContainer) {
                if (typeof rOpts.onDone === "function") rOpts.onDone();
                return;
            }
            var query = els.searchInput.value.trim();
            var isQueryActive = query.length >= 2;
            var hasAnyText = query.length > 0;

            if (els.searchCounterBadge) els.searchCounterBadge.classList.toggle("is-shown", isQueryActive);
            if (els.searchClearBtn) els.searchClearBtn.classList.toggle("is-shown", hasAnyText);
            if (!isQueryActive && els.searchCounterDisplay) els.searchCounterDisplay.textContent = "";

            var isCase = Boolean(els.matchCase && els.matchCase.checked);
            var isWhole = Boolean(els.wholeWord && els.wholeWord.checked);
            var hasOpts = isCase || isWhole;
            if (els.searchSettingsBadge) {
                els.searchSettingsBadge.classList.toggle("hidden", !hasOpts);
            }
            if (els.searchSettingsBtn) {
                els.searchSettingsBtn.classList.toggle("has-active-opts", hasOpts);
            }
            els.alarmsContainer.classList.toggle("is-simult-mode", state.simultFilter);

            var checkRegex = null;
            var hlPattern = "";
            var flags = isCase ? "g" : "gi";
            if (isQueryActive) {
                var escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                hlPattern = escaped;
                var checkPattern = escaped;
                if (isWhole) {
                    if (/^\w+$/.test(query)) {
                        hlPattern = "\\b" + escaped + "\\b";
                        checkPattern = "\\b" + escaped + "\\b";
                    } else {
                        hlPattern = "(?:^|\\s)(" + escaped + ")(?=\\s|$)";
                        checkPattern = "(?:^|\\s)" + escaped + "(?=\\s|$)";
                    }
                }
                checkRegex = new RegExp(checkPattern, flags);
            }

            var wrappers = els.alarmsContainer.querySelectorAll(".alarm-wrapper-node");
            var idx = 0;
            var visibleCount = 0;
            var CHUNK = 200;

            function step() {
                if (session !== state.activeSearchSession) return;
                var end = Math.min(idx + CHUNK, wrappers.length);
                for (; idx < end; idx++) {
                    var wrap = wrappers[idx];
                    var card = wrap.querySelector(".alarm-card-node");
                    if (!card) continue;

                    var isMatch = true;
                    if (isQueryActive) {
                        var cardText = state.searchTextCache.get(card);
                        if (cardText === undefined) {
                            var nodes = card.querySelectorAll("li, h3, .search-target-title");
                            var parts = [];
                            for (var k = 0; k < nodes.length; k++) parts.push(nodes[k].textContent);
                            var interps = card.querySelectorAll(".ana-interp[data-raw]");
                            for (var rIdx = 0; rIdx < interps.length; rIdx++) {
                                var rawAttr = interps[rIdx].getAttribute("data-raw");
                                if (rawAttr) parts.push(rawAttr);
                            }
                            cardText = " \n " + parts.join(" \n ") + " \n ";
                            state.searchTextCache.set(card, cardText);
                        }
                        checkRegex.lastIndex = 0;
                        isMatch = checkRegex.test(cardText);
                    }

                    var isSimult = wrap.closest(".simultaneous-cluster-node") !== null;
                    var passesSimult = !state.simultFilter || isSimult;
                    var show = isMatch && passesSimult;

                    wrap.style.display = show ? "block" : "none";
                    card.classList.remove("is-simult-hl");
                    if (show) {
                        visibleCount++;
                        if (isQueryActive) highlightCard(card, hlPattern, flags);
                    }
                }

                if (idx < wrappers.length) {
                    setTimeout(step, 0);
                    return;
                }

                var clusters = els.alarmsContainer.querySelectorAll(":scope > .simultaneous-cluster-node");
                for (var c = 0; c < clusters.length; c++) {
                    var children = clusters[c].querySelectorAll(".alarm-wrapper-node");
                    var anyVis = false;
                    for (var ch = 0; ch < children.length; ch++) {
                        if (children[ch].style.display !== "none") {
                            anyVis = true;
                            break;
                        }
                    }
                    clusters[c].style.display = anyVis ? "block" : "none";
                }

                var isEmpty = visibleCount === 0 && (isQueryActive || state.simultFilter);
                els.alarmsContainer.classList.toggle("hidden", isEmpty);
                if (els.searchEmptyState) els.searchEmptyState.classList.toggle("hidden", !isEmpty);

                if (visibleCount === 0) {
                    if (isQueryActive && els.searchCounterDisplay) els.searchCounterDisplay.textContent = "0 / 0";
                    if (typeof rOpts.onDone === "function") rOpts.onDone();
                    return;
                }

                if (isQueryActive && state.currentMatches.length > 0) {
                    var cacheKey = query.toLowerCase();
                    if (!autoScroll && state.searchIndexCache[cacheKey] !== undefined && state.searchIndexCache[cacheKey] < state.currentMatches.length) {
                        state.activeMatchIdx = state.searchIndexCache[cacheKey];
                    } else {
                        state.activeMatchIdx = 0;
                    }
                    var firstWrap = state.currentMatches[state.activeMatchIdx].closest(".alarm-wrapper-node");
                    var staleDetails = [];
                    state.autoExpandedCards.forEach(function (w) {
                        if (w !== firstWrap && w !== state.commitAnchorNode) {
                            var d = w.querySelector('[id^="details-"]');
                            if (d) staleDetails.push(d);
                            state.autoExpandedCards.delete(w);
                        }
                    });
                    setDetailsBatch(staleDetails, false);
                    updateActiveMatch(Boolean(rOpts.skipScroll));
                }
                if (typeof rOpts.onDone === "function") rOpts.onDone();
            }

            step();
        }

        if (immediate || autoScroll) exec();
        else state.searchDebounceTimer = setTimeout(exec, 250);
    }

    function clearSearchInput(alsoClearSimult) {
        if (alsoClearSimult && state.simultFilter) {
            state.simultFilter = false;
            if (els.chipSimult) els.chipSimult.setAttribute("aria-pressed", "false");
        }
        if (els.searchInput) els.searchInput.value = "";

        var anchorBefore = state.commitAnchorNode ? state.commitAnchorNode.getBoundingClientRect() : null;
        runSearch(false, true);
        if (els.searchInput) els.searchInput.focus({ preventScroll: true });

        var toClose = [];
        state.autoExpandedCards.forEach(function (w) {
            if (w !== state.commitAnchorNode) {
                var d = w.querySelector('[id^="details-"]');
                if (d) toClose.push(d);
            }
        });
        setDetailsBatch(toClose, false);
        state.autoExpandedCards.clear();

        if (state.commitAnchorNode && els.tabLog && anchorBefore) {
            var anchorAfter = state.commitAnchorNode.getBoundingClientRect();
            var delta = anchorAfter.top - anchorBefore.top;
            if (delta !== 0) els.tabLog.scrollTop += delta;
            var targetCard = state.commitAnchorNode.querySelector(".alarm-card-node");
            if (targetCard) {
                targetCard.classList.add("is-commit-flash");
                setTimeout(function () {
                    targetCard.classList.remove("is-commit-flash");
                }, 1100);
            }
        }
        state.commitAnchorNode = null;
    }

    function toggleSimultaneousFilter() {
        state.simultFilter = !state.simultFilter;
        if (els.chipSimult) els.chipSimult.setAttribute("aria-pressed", String(state.simultFilter));
        runSearch(false, true);
    }

    /* ========================================================================
     * 14. SEARCH SETTINGS DROPDOWN, INFO POPOVER & TWO-LINE VIZ TOOLTIP
     * ======================================================================== */
    function openSearchSettings() {
        if (!els.searchSettingsDropdown || !els.searchSettingsBtn) return;
        closeInfoPopover(false);
        state.searchSettingsOpen = true;
        els.searchSettingsDropdown.classList.add("is-open");
        els.searchSettingsBtn.setAttribute("aria-expanded", "true");
        if (els.gearIconSvg) els.gearIconSvg.classList.add("is-rotated");
    }

    function closeSearchSettings(restoreFocus) {
        if (!state.searchSettingsOpen) return;
        state.searchSettingsOpen = false;
        if (els.searchSettingsDropdown) els.searchSettingsDropdown.classList.remove("is-open");
        if (els.searchSettingsBtn) {
            els.searchSettingsBtn.setAttribute("aria-expanded", "false");
            if (restoreFocus) els.searchSettingsBtn.focus({ preventScroll: true });
        }
        if (els.gearIconSvg) els.gearIconSvg.classList.remove("is-rotated");
    }

    function buildInfoCardHTML(key) {
        var data = I18N().getInfoCard(key);
        if (!data || data.length < 2) {
            return '<div class="ana-pop-stack"><p class="ana-pop-intro">' + esc(t("ui_infoUnavailable") || "Information not available.") + "</p></div>";
        }
        var meta = INFO_CARD_META[key] || { tone: "slate", icon: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" };
        var lis = "";
        for (var i = 2; i < data.length; i++) {
            var pair = data[i];
            if (!Array.isArray(pair)) continue;
            lis += '<li class="ana-pop-li"><span class="ana-pop-bullet tone-' + meta.tone + '" aria-hidden="true"></span>' +
                "<span><b>" + esc(pair[0]) + "</b> " + esc(pair[1]) + "</span></li>";
        }
        return (
            '<div class="ana-pop-stack">' +
                '<div class="ana-pop-head">' +
                    '<div class="ana-pop-chip tone-' + meta.tone + '" aria-hidden="true">' +
                        '<svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="' + meta.icon + '"></path></svg>' +
                    "</div>" +
                    '<h4 class="ana-pop-title">' + esc(data[0]) + "</h4>" +
                "</div>" +
                '<p class="ana-pop-intro">' + esc(data[1]) + "</p>" +
                (lis ? ('<ul class="ana-pop-list">' + lis + "</ul>") : "") +
            "</div>"
        );
    }

    function buildDynamicInsightsTooltipHTML() {
        var cfg = state.config;
        function itemHtml(titleKey, descText, urg) {
            var badgeKey = "urgency" + urg.charAt(0).toUpperCase() + urg.slice(1);
            return '<div class="ana-pop-ins-item">' +
                '<div class="ana-pop-ins-head">' +
                    '<span class="ana-dot ana-dot-indigo" aria-hidden="true"></span>' +
                    "<b>" + esc(t(titleKey)) + "</b>" +
                    '<span class="ana-urgency-badge is-' + urg + '">' + esc(t(badgeKey)) + "</span>" +
                "</div>" +
                '<p class="ana-pop-ins-desc">' + esc(descText) + "</p>" +
            "</div>";
        }

        var dBurst = (t("ins_burstDesc") || "")
            .replace("{minOcc}", String(cfg.burstDetection.minOccurrences))
            .replace("{window}", Engine().formatWindowLabel(cfg.burstDetection.windowMinutes));
        var dMixed = (t("ins_mixedDesc") || "")
            .replace("{events}", String(cfg.mixedBurstDetection.minEvents))
            .replace("{window}", Engine().formatWindowLabel(cfg.mixedBurstDetection.windowMinutes));
        var dCyclic = (t("ins_cyclicDesc") || "")
            .replace("{window}", String(cfg.cyclicDetection.windowMinutes))
            .replace("{days}", String(cfg.cyclicDetection.minDaysSpan));
        var dTime = (t("ins_timeClusterDesc") || "")
            .replace("{perc}", String(cfg.timeCluster.thresholdPercent))
            .replace("{hours}", String(cfg.timeCluster.windowHours));

        return (
            '<div class="ana-pop-stack">' +
                '<div class="ana-pop-head">' +
                    '<div class="ana-pop-chip tone-indigo" aria-hidden="true">' + ICONS.bulb + "</div>" +
                    '<h4 class="ana-pop-title">' + esc(t("ui_insightsTitle")) + "</h4>" +
                "</div>" +
                '<p class="ana-pop-intro">' + esc(t("ui_infoInsightsDesc")) + "</p>" +
                '<div class="ana-pop-ins-group">' +
                    itemHtml("ins_burstTitle", dBurst, "high") +
                    itemHtml("ins_mixedTitle", dMixed, "high") +
                    itemHtml("ins_cyclicTitle", dCyclic, "medium") +
                    itemHtml("ins_timeClusterTitle", dTime, "info") +
                "</div>" +
            "</div>"
        );
    }

    function positionInfoPopover(keepSide) {
        var pop = els.infoPopover;
        var anchor = state.infoPopoverAnchor;
        if (!pop || !anchor || !state.infoPopoverOpen) return;

        var rect = anchor.getBoundingClientRect();
        var margin = 10;
        var gap = 10;
        var popW = pop.offsetWidth || 340;
        var popH = pop.offsetHeight || 200;

        var left = rect.left + (rect.width / 2) - (popW / 2);
        left = Math.max(margin, Math.min(left, global.innerWidth - popW - margin));

        var side = (keepSide && state.infoPopoverSide)
            ? state.infoPopoverSide
            : ((rect.bottom + gap + popH <= global.innerHeight - margin)
                ? "bottom"
                : ((rect.top - gap - popH >= margin) ? "top" : "center"));

        var top;
        if (side === "bottom") top = rect.bottom + gap;
        else if (side === "top") top = rect.top - popH - gap;
        else top = Math.max(margin, global.innerHeight - popH - margin);

        state.infoPopoverSide = side;
        pop.style.left = Math.round(left) + "px";
        pop.style.top = Math.round(top) + "px";
    }

    function toggleInfoPopover(key, anchorEl) {
        if (!els.infoPopover || !anchorEl) return;
        if (state.infoPopoverOpen && state.infoPopoverKey === key && state.infoPopoverAnchor === anchorEl) {
            closeInfoPopover(true);
            return;
        }
        Shell().hud.hide(true);
        closeSearchSettings(false);
        hideVizTip();
        hideSemanticTip();

        state.infoPopoverOpen = true;
        state.infoPopoverKey = key;
        state.infoPopoverAnchor = anchorEl;
        state.lastPopoverTrigger = anchorEl;
        state.infoPopoverSide = "";

        els.infoPopover.innerHTML = key === "infoInsights" ? buildDynamicInsightsTooltipHTML() : buildInfoCardHTML(key);
        els.infoPopover.setAttribute("aria-hidden", "false");
        positionInfoPopover(false);

        requestAnimationFrame(function () {
            if (!state.infoPopoverOpen) return;
            positionInfoPopover(false);
            els.infoPopover.classList.add("is-open");
        });
    }

    function closeInfoPopover(restoreFocus) {
        if (!state.infoPopoverOpen) return false;
        state.infoPopoverOpen = false;
        state.infoPopoverKey = "";
        state.infoPopoverAnchor = null;
        state.infoPopoverSide = "";
        if (els.infoPopover) {
            els.infoPopover.classList.remove("is-open");
            els.infoPopover.setAttribute("aria-hidden", "true");
        }
        if (restoreFocus && state.lastPopoverTrigger && document.contains(state.lastPopoverTrigger)) {
            state.lastPopoverTrigger.focus({ preventScroll: true });
        }
        state.lastPopoverTrigger = null;
        return true;
    }

    /* Two-Line Data-Viz Hover Tooltip (Sparklines & Histogram Bars) */
    var vizTipTarget = null;
    var vizTipTimer = 0;

    function placeVizTip(target) {
        if (!els.vizTip || !target) return;
        var rect = target.getBoundingClientRect();
        var margin = 8;
        var gap = 8;
        var w = els.vizTip.offsetWidth || 120;
        var h = els.vizTip.offsetHeight || 40;
        var left = rect.left + (rect.width / 2) - (w / 2);
        left = Math.max(margin, Math.min(left, global.innerWidth - w - margin));
        var top = rect.top - h - gap;
        var side = "top";
        if (top < margin) {
            top = rect.bottom + gap;
            side = "bottom";
        }
        top = Math.max(margin, Math.min(top, global.innerHeight - h - margin));
        els.vizTip.setAttribute("data-side", side);
        els.vizTip.style.left = Math.round(left) + "px";
        els.vizTip.style.top = Math.round(top) + "px";
        var arrowX = Math.max(10, Math.min(w - 10, rect.left + (rect.width / 2) - left));
        els.vizTip.style.setProperty("--arrow-x", Math.round(arrowX) + "px");
    }

    function showVizTip(target) {
        if (!els.vizTip || !target) return;
        var title = target.getAttribute("data-viz-tip-title") || "";
        var sub = target.getAttribute("data-viz-tip-sub") || "";
        if (!title) return;
        if (Shell().hud) Shell().hud.hide(true);
        hideSemanticTip();
        els.vizTipTitle.textContent = title;
        els.vizTipSub.textContent = sub;
        els.vizTipSub.classList.toggle("hidden", !sub);
        vizTipTarget = target;
        els.vizTip.setAttribute("aria-hidden", "false");
        placeVizTip(target);
        els.vizTip.classList.add("is-visible");
    }

    function hideVizTip() {
        clearTimeout(vizTipTimer);
        vizTipTimer = 0;
        vizTipTarget = null;
        if (els.vizTip) {
            els.vizTip.classList.remove("is-visible");
            els.vizTip.setAttribute("aria-hidden", "true");
        }
    }

    function enterVizTip(target) {
        if (Shell().hud) Shell().hud.hide(true);
        hideSemanticTip();
        if (vizTipTarget === target) return;
        clearTimeout(vizTipTimer);
        var delay = Number(target.getAttribute("data-viz-tip-delay") || 0);
        var alreadyOpen = Boolean(els.vizTip && els.vizTip.classList.contains("is-visible"));
        if (delay > 0 && !alreadyOpen) {
            vizTipTimer = setTimeout(function () { showVizTip(target); }, delay);
        } else {
            showVizTip(target);
        }
    }

    /* Singleton GPU Semantic Inspector HUD (#semantic-hover-tip) */
    var semTipTarget = null;
    var semTipTimer = 0;
    var semTipPinnedTouch = false;
    var lastPointerType = "mouse";

    function placeSemanticTip(target) {
        if (!els.semTip || !target) return;
        var rect = target.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;
        var margin = 8;
        var gap = 10;
        var w = els.semTip.offsetWidth || 240;
        var h = els.semTip.offsetHeight || 64;
        var left = rect.left + (rect.width / 2) - (w / 2);
        left = Math.max(margin, Math.min(left, global.innerWidth - w - margin));
        var top = rect.top - h - gap;
        var side = "top";
        if (top < margin) {
            top = rect.bottom + gap;
            side = "bottom";
        }
        top = Math.max(margin, Math.min(top, global.innerHeight - h - margin));
        els.semTip.setAttribute("data-side", side);
        els.semTip.style.left = Math.round(left) + "px";
        els.semTip.style.top = Math.round(top) + "px";
        var arrowX = Math.max(12, Math.min(w - 12, rect.left + (rect.width / 2) - left));
        els.semTip.style.setProperty("--arrow-x", Math.round(arrowX) + "px");
    }

    function showSemanticTip(target, isTouch) {
        if (!els.semTip || !target || !document.contains(target)) return;
        var raw = target.getAttribute("data-raw") || "";
        if (!raw) return;

        if (Shell().hud) Shell().hud.hide(true);
        hideVizTip();

        if (semTipTarget && semTipTarget !== target) {
            semTipTarget.classList.remove("is-inspecting");
        }
        semTipTarget = target;
        semTipPinnedTouch = Boolean(isTouch);
        target.classList.add("is-inspecting");

        var label = (target.textContent || "").trim();
        var isFallbackEn = target.getAttribute("data-fb-en") === "1";
        els.semTipLabel.textContent = label;
        els.semTipRaw.textContent = raw;
        if (els.semTipEn) {
            els.semTipEn.classList.toggle("hidden", !isFallbackEn);
            els.semTipEn.setAttribute("aria-label", t("ui_semanticEnFallbackTitle") || "English fallback");
        }
        els.semTip.setAttribute("aria-hidden", "false");
        placeSemanticTip(target);
        els.semTip.classList.add("is-visible");
    }

    function hideSemanticTip() {
        clearTimeout(semTipTimer);
        semTipTimer = 0;
        if (semTipTarget) {
            semTipTarget.classList.remove("is-inspecting");
            semTipTarget = null;
        }
        semTipPinnedTouch = false;
        if (els.semTip) {
            els.semTip.classList.remove("is-visible");
            els.semTip.setAttribute("aria-hidden", "true");
        }
    }

    function enterSemanticTip(target) {
        if (Shell().hud) Shell().hud.hide(true);
        hideVizTip();
        if (semTipTarget === target && els.semTip && els.semTip.classList.contains("is-visible")) return;
        clearTimeout(semTipTimer);
        var alreadyOpen = Boolean(els.semTip && els.semTip.classList.contains("is-visible"));
        if (alreadyOpen) {
            showSemanticTip(target, false);
        } else {
            semTipTimer = setTimeout(function () {
                showSemanticTip(target, false);
            }, 110);
        }
    }

    /* ========================================================================
     * 15. DRILL-DOWN SIDE DRAWER (PRE-CALCULATED OVERLAY)
     * ======================================================================== */
    function renderDrillDownContents(alarmName, timeRange) {
        var all = state.alarms;
        var mixed = !alarmName;
        var hasRange = Boolean(timeRange && timeRange.start && timeRange.end);
        var globalIdx = new Map();
        for (var i = 0; i < all.length; i++) globalIdx.set(all[i], i);

        var items = [];
        for (var j = 0; j < all.length; j++) {
            var a = all[j];
            if (!mixed && !a.alarmNames.has(alarmName)) continue;
            if (hasRange) {
                var ms = a.timeMs;
                if (typeof ms !== "number" || !Number.isFinite(ms)) continue;
                var outOfEnd = timeRange.exclusiveEnd ? (ms >= timeRange.end) : (ms > timeRange.end);
                if (ms < timeRange.start || outOfEnd) continue;
            }
            items.push(a);
        }

        items.sort(function (x, y) {
            var xValid = typeof x.timeMs === "number" && Number.isFinite(x.timeMs);
            var yValid = typeof y.timeMs === "number" && Number.isFinite(y.timeMs);
            if (xValid && yValid) {
                return (y.timeMs - x.timeMs) || (globalIdx.get(x) - globalIdx.get(y));
            }
            if (xValid) return -1;
            if (yValid) return 1;
            return globalIdx.get(x) - globalIdx.get(y);
        });

        var nf = new Intl.NumberFormat();
        var tMin = Infinity;
        var tMax = -Infinity;
        var distinctNames = new Set();

        for (var k = 0; k < items.length; k++) {
            var msVal = items[k].timeMs;
            if (typeof msVal === "number" && Number.isFinite(msVal)) {
                if (msVal < tMin) tMin = msVal;
                if (msVal > tMax) tMax = msVal;
            }
            items[k].alarmNames.forEach(function (nm) { distinctNames.add(nm); });
        }
        var hasTimes = tMin !== Infinity;
        var firstSeenText = hasTimes
            ? Engine().DateFmt.dateTime(tMin)
            : (items.length > 0 ? items[items.length - 1].timestamp : "\u2014");
        var lastSeenText = hasTimes
            ? Engine().DateFmt.dateTime(tMax)
            : (items.length > 0 ? items[0].timestamp : "\u2014");

        els.drawerEyebrow.textContent = mixed ? (t("ins_mixedTitle") || "Mixed Burst") : (t("ui_drilldown_title") || "Alarm Detail");
        if (mixed && hasTimes) {
            var rLbl = Engine().formatRangeLabel(tMin, tMax);
            els.drawerTitle.textContent = rLbl.start + " \u2013 " + rLbl.end;
        } else if (mixed) {
            els.drawerTitle.textContent = plural("eventsCount", items.length);
        } else {
            els.drawerTitle.innerHTML = semHtml(alarmName);
        }

        function statTile(label, val) {
            return '<div class="ana-drawer-stat"><dt>' + esc(label) + "</dt><dd>" + esc(val) + "</dd></div>";
        }

        els.drawerStats.innerHTML = mixed
            ? (statTile(t("kpi_events"), nf.format(items.length)) +
               statTile(t("kpi_alarms"), nf.format(distinctNames.size)) +
               statTile(t("ui_duration"), hasTimes ? Engine().formatSpan(tMax - tMin) : "\u2014"))
            : (statTile(t("kpi_events"), nf.format(items.length)) +
               statTile(t("ui_firstSeen"), firstSeenText) +
               statTile(t("ui_lastSeen"), lastSeenText));

        if (hasRange && !mixed) {
            var dispStart = timeRange.start;
            var dispEnd = timeRange.end;
            if (timeRange.isInsightPadded === true) {
                var pad = (typeof timeRange.padMs === "number" && Number.isFinite(timeRange.padMs)) ? timeRange.padMs : 60000;
                if (timeRange.start + pad <= timeRange.end - pad) {
                    dispStart = timeRange.start + pad;
                    dispEnd = timeRange.end - pad;
                }
            }
            var rng = Engine().formatRangeLabel(dispStart, dispEnd);
            els.drawerRangeText.textContent = rng.start + " \u2013 " + rng.end;
            els.drawerRange.classList.remove("hidden");
        } else {
            els.drawerRange.classList.add("hidden");
        }

        els.drawerCount.textContent = mixed ? plural("eventsCount", items.length) : plural("occCount", items.length);
        els.drawerToggleAll.setAttribute("aria-pressed", "false");
        els.drawerToggleAllText.textContent = t("ui_expandAll") || "Expand All";
        els.drawerToggleAll.classList.toggle("hidden", items.length === 0);

        els.drawerContent.innerHTML = "";
        if (items.length === 0) {
            els.drawerContent.innerHTML =
                '<div class="ana-drawer-empty">' + ICONS.inbox + "<p>" + esc(t("ui_drilldownEmpty")) + "</p></div>";
            return;
        }

        var frag = document.createDocumentFragment();
        for (var idx = 0; idx < items.length; idx++) {
            var alarm = items[idx];
            var eventNumber = all.length - globalIdx.get(alarm);
            var node = createAlarmNodeElement(alarm, idx, eventNumber, items, 0, {
                detailsId: "drawer-details-" + idx,
                noStagger: true,
                singleCol: true,
                hideName: !mixed,
                wrapName: mixed,
                prev: items[idx + 1] || null,
                badgeKey: mixed ? "ui_sincePrevEvt" : "ui_sincePrevOcc"
            });
            frag.appendChild(node);
        }
        els.drawerContent.appendChild(frag);
        els.drawerContent.scrollTop = 0;
    }

    function openDrillDown(alarmName, timeRange, triggerEl) {
        if (!state.alarms.length || !els.drawerRoot) return;
        Shell().hud.hide(true);
        closeInfoPopover(false);
        closeSearchSettings(false);
        hideVizTip();
        hideSemanticTip();
        if (dropzone) dropzone.hideGlobalOverlay();

        if (!state.drawerOpen) {
            state.lastDrawerTrigger = triggerEl || document.activeElement;
        }
        state.drawerContext = { alarmName: alarmName || null, timeRange: timeRange || null };
        renderDrillDownContents(state.drawerContext.alarmName, state.drawerContext.timeRange);

        clearTimeout(els.drawerRoot._closeTimer);
        state.drawerOpen = true;
        els.drawerRoot.inert = false;
        els.drawerRoot.removeAttribute("inert");
        els.drawerRoot.setAttribute("aria-hidden", "false");
        els.drawerRoot.classList.add("is-open");

        requestAnimationFrame(function () {
            if (state.drawerOpen && els.btnCloseDrawer) {
                els.btnCloseDrawer.focus({ preventScroll: true });
            }
        });
    }

    function closeDrillDown(restoreFocus) {
        if (!state.drawerOpen || !els.drawerRoot) return;
        state.drawerOpen = false;
        state.drawerContext = null;

        if (restoreFocus !== false && state.lastDrawerTrigger && document.contains(state.lastDrawerTrigger)) {
            state.lastDrawerTrigger.focus({ preventScroll: true });
        } else if (els.drawerRoot.contains(document.activeElement) && typeof document.activeElement.blur === "function") {
            document.activeElement.blur();
        }
        state.lastDrawerTrigger = null;

        els.drawerRoot.classList.remove("is-open");
        els.drawerRoot.setAttribute("aria-hidden", "true");
        els.drawerRoot.inert = true;

        clearTimeout(els.drawerRoot._closeTimer);
        els.drawerRoot._closeTimer = setTimeout(function () {
            if (!state.drawerOpen && els.drawerContent) {
                els.drawerContent.innerHTML = "";
            }
        }, reducedMotion() ? 0 : 260);
    }

    /* ========================================================================
     * 15B. SNAPSHOT SHELF SIDE-DRAWER (#snapshot-shelf-root)
     * ======================================================================== */
    function renderSnapshotShelfList() {
        if (!els.shelfListContent) return;
        var total = state.snapshots.length;
        var q = String(state.shelfQuery || "").trim().toLowerCase();

        if (els.shelfDrawerCount) els.shelfDrawerCount.textContent = String(total);
        if (els.shelfSearchWrap) {
            els.shelfSearchWrap.classList.toggle("hidden", total < 4 && !q);
        }
        if (els.shelfSearchClear) {
            els.shelfSearchClear.classList.toggle("hidden", !q);
        }
        if (els.shelfDrawerFooter) {
            els.shelfDrawerFooter.classList.toggle("hidden", total < 2);
        }

        var activeLbl = t("shelf_activeBadge") || "Active";
        var removeLbl = t("shelf_remove") || "Remove from shelf";

        var filtered = [];
        for (var i = 0; i < total; i++) {
            var s = state.snapshots[i];
            var period = formatSnapshotPeriod(s.validDateCount, s.minTime, s.maxTime);
            if (q) {
                var hay = (s.name + " " + period).toLowerCase();
                if (hay.indexOf(q) === -1) continue;
            }
            filtered.push({ snap: s, period: period });
        }

        if (filtered.length === 0) {
            els.shelfListContent.innerHTML =
                '<div class="ana-drawer-empty">' +
                    ICONS.inbox +
                    "<p>" + esc(t("shelf_emptyFilter") || "No snapshots match this filter.") + "</p>" +
                "</div>";
            return;
        }

        var rows = new Array(filtered.length);
        for (var j = 0; j < filtered.length; j++) {
            var item = filtered[j].snap;
            var periodStr = filtered[j].period;
            var isActive = item.id === state.activeSnapshotId;
            var metaParts = [
                plural("eventsCount", item.eventCount),
                plural("alarmsCount", item.alarmCount)
            ];
            if (periodStr) metaParts.push(periodStr);
            var metaLine = metaParts.join(" \u00B7 ");

            rows[j] =
                '<li class="ana-shelf-item' + (isActive ? " is-active" : "") + '">' +
                    '<button type="button" class="ana-shelf-item-main" data-shelf-select-id="' + esc(item.id) + '"' + (isActive ? ' aria-current="true"' : "") + ">" +
                        '<div class="ana-shelf-item-top">' +
                            '<span class="ana-shelf-dot" aria-hidden="true"></span>' +
                            '<span class="ana-shelf-item-name" data-hud-if-truncated="1" data-tip-title="' + esc(item.name) + '">' + esc(item.name) + "</span>" +
                            (isActive ? ('<span class="ana-shelf-active-pill">' + esc(activeLbl) + "</span>") : "") +
                            '<span class="ana-shelf-item-size">' + esc(formatSize(item.size)) + "</span>" +
                        "</div>" +
                        '<div class="ana-shelf-item-meta" data-hud-if-truncated="1" data-tip-title="' + esc(metaLine) + '">' + esc(metaLine) + "</div>" +
                    "</button>" +
                    '<button type="button" class="ana-shelf-remove-btn" data-shelf-remove-id="' + esc(item.id) + '" data-apple-hud="shelf_remove" aria-label="' + esc(removeLbl + ": " + item.name) + '">' +
                        ICONS.close +
                    "</button>" +
                "</li>";
        }

        els.shelfListContent.innerHTML = '<ul class="ana-shelf-list">' + rows.join("") + "</ul>";
    }

    function openSnapshotShelf(triggerEl) {
        if (!els.shelfRoot || state.snapshots.length === 0) return;
        Shell().hud.hide(true);
        closeInfoPopover(false);
        closeSearchSettings(false);
        hideVizTip();
        hideSemanticTip();
        if (state.drawerOpen) closeDrillDown(false);
        if (state.exportOpen) closeExportModal(false);

        if (!state.shelfOpen) {
            state.lastShelfTrigger = triggerEl || document.activeElement;
        }
        renderSnapshotShelfList();

        state.shelfOpen = true;
        els.shelfRoot.inert = false;
        els.shelfRoot.removeAttribute("inert");
        els.shelfRoot.setAttribute("aria-hidden", "false");
        els.shelfRoot.classList.add("is-open");
        if (els.btnSnapshotShelf) els.btnSnapshotShelf.setAttribute("aria-expanded", "true");

        requestAnimationFrame(function () {
            if (!state.shelfOpen) return;
            var focusTarget = (els.shelfSearchWrap && !els.shelfSearchWrap.classList.contains("hidden") && els.shelfSearchInput)
                ? els.shelfSearchInput
                : els.btnCloseShelf;
            if (focusTarget) focusTarget.focus({ preventScroll: true });
        });
    }

    function closeSnapshotShelf(restoreFocus) {
        if (!state.shelfOpen || !els.shelfRoot) return;
        state.shelfOpen = false;
        if (els.btnSnapshotShelf) els.btnSnapshotShelf.setAttribute("aria-expanded", "false");

        if (restoreFocus !== false && state.lastShelfTrigger && document.contains(state.lastShelfTrigger)) {
            state.lastShelfTrigger.focus({ preventScroll: true });
        } else if (els.shelfRoot.contains(document.activeElement) && typeof document.activeElement.blur === "function") {
            document.activeElement.blur();
        }
        state.lastShelfTrigger = null;

        els.shelfRoot.classList.remove("is-open");
        els.shelfRoot.setAttribute("aria-hidden", "true");
        els.shelfRoot.inert = true;
    }

    /* ========================================================================
     * 16. EXPORT PDF SHEET & ISOLATED PRINT FLOW
     * ======================================================================== */
    function readExportSwitches() {
        var out = {};
        els.exportModal.querySelectorAll("[data-export-pref]").forEach(function (sw) {
            out[sw.getAttribute("data-export-pref")] = sw.getAttribute("aria-checked") === "true";
        });
        return Object.assign({}, EXPORT_DEFAULTS, out);
    }

    function syncExportSwitchStates() {
        var logSw = document.getElementById("exp-log");
        var paramsSw = document.getElementById("exp-params");
        if (!logSw || !paramsSw) return;
        var logOn = logSw.getAttribute("aria-checked") === "true";
        paramsSw.disabled = !logOn;
        var paramsRow = paramsSw.closest(".ana-switch-row");
        if (paramsRow) paramsRow.classList.toggle("is-disabled", !logOn);

        var rawSw = document.getElementById("exp-rawcodes");
        var rawRow = rawSw ? rawSw.closest(".ana-switch-row") : null;
        if (rawRow) {
            rawRow.classList.toggle("hidden", Engine().getSemanticStats().totalKeys === 0);
        }

        var anyOn = ["exp-insights", "exp-summary", "exp-simult", "exp-log"].some(function (id) {
            var sw = document.getElementById(id);
            return sw && sw.getAttribute("aria-checked") === "true";
        });
        if (els.btnPrintExec) els.btnPrintExec.disabled = !anyOn;
    }

    function populateExportForm() {
        var prefs = getExportPrefs();
        els.exportModal.querySelectorAll("[data-export-pref]").forEach(function (sw) {
            var key = sw.getAttribute("data-export-pref");
            sw.setAttribute("aria-checked", String(Boolean(prefs[key])));
        });
        syncExportSwitchStates();
    }

    function openExportModal(triggerEl) {
        if (!els.exportModal || state.alarms.length === 0) return;
        Shell().hud.hide(true);
        closeInfoPopover(false);
        closeSearchSettings(false);
        hideVizTip();
        hideSemanticTip();
        if (dropzone) dropzone.hideGlobalOverlay();

        state.lastExportTrigger = triggerEl || document.activeElement;
        state.exportOpen = true;
        populateExportForm();

        clearTimeout(els.exportModal._closeTimer);
        delete els.exportModal.dataset.closing;
        els.exportModal.inert = false;
        els.exportModal.removeAttribute("inert");
        els.exportModal.setAttribute("aria-hidden", "false");
        els.exportModal.classList.add("is-open");

        requestAnimationFrame(function () {
            if (state.exportOpen && els.snInput) {
                els.snInput.focus({ preventScroll: true });
            }
        });
    }

    function closeExportModal(restoreFocus) {
        if (!state.exportOpen || !els.exportModal) return;
        state.exportOpen = false;

        if (restoreFocus !== false && state.lastExportTrigger && document.contains(state.lastExportTrigger)) {
            state.lastExportTrigger.focus({ preventScroll: true });
        } else if (els.exportModal.contains(document.activeElement) && typeof document.activeElement.blur === "function") {
            document.activeElement.blur();
        }
        state.lastExportTrigger = null;

        els.exportModal.dataset.closing = "1";
        els.exportModal.classList.remove("is-open");
        els.exportModal.setAttribute("aria-hidden", "true");
        els.exportModal.inert = true;

        clearTimeout(els.exportModal._closeTimer);
        els.exportModal._closeTimer = setTimeout(function () {
            delete els.exportModal.dataset.closing;
        }, reducedMotion() ? 0 : 230);
    }

    function showPrintScrim(show) {
        if (!els.printScrim) return;
        if (show && els.printScrimText) {
            els.printScrimText.textContent = t("exp_preparing") || "Preparing print preview…";
        }
        els.printScrim.classList.toggle("is-open", Boolean(show));
        els.printScrim.setAttribute("aria-hidden", String(!show));
    }

    function buildPrintContext(prefs) {
        var logoEl = document.getElementById("app-logo");
        return {
            prefs: prefs,
            alarms: state.alarms,
            metrics: state.metrics,
            insights: state.insights,
            translate: t,
            plural: plural,
            sn: els.snInput ? els.snInput.value : "",
            model: els.modelInput ? els.modelInput.value : "",
            version: APP_VERSION,
            logoSvg: logoEl ? logoEl.outerHTML : ""
        };
    }

    function executePrint() {
        if (state.printInProgress || state.alarms.length === 0 || !state.metrics) return;
        state.printInProgress = true;
        var prefs = readExportSwitches();
        saveExportPrefs(prefs);

        if (els.btnPrintExec) els.btnPrintExec.disabled = true;
        if (els.spinPrint) els.spinPrint.classList.remove("hidden");

        showPrintScrim(true);
        closeExportModal(false);

        setTimeout(function () {
            Engine().printIsolatedReport(buildPrintContext(prefs), {
                onFinish: function () {
                    showPrintScrim(false);
                    if (els.spinPrint) els.spinPrint.classList.add("hidden");
                    if (els.btnPrintExec) els.btnPrintExec.disabled = false;
                    syncExportSwitchStates();
                    state.printInProgress = false;
                }
            });
        }, 60);
    }

    function bindBrowserPrintFallback() {
        global.addEventListener("beforeprint", function () {
            if (state.printInProgress || state.alarms.length === 0 || !state.metrics) return;
            var prefs = getExportPrefs();
            var ctx = buildPrintContext(prefs);
            var title = Engine().buildReportFileName(ctx.sn);

            var root = document.getElementById("print-root");
            if (!root) {
                root = document.createElement("div");
                root.id = "print-root";
                root.className = "rpt";
                document.body.appendChild(root);
            }
            var style = document.getElementById("print-root-style");
            if (!style) {
                style = document.createElement("style");
                style.id = "print-root-style";
                document.head.appendChild(style);
            }
            style.textContent = "#print-root{display:none}@media print{html,body{height:auto!important;overflow:visible!important;background:#fff!important}body>*:not(#print-root){display:none!important}#print-root{display:block!important}" +
                Engine().getReportCSS(title, "#print-root.rpt") + "}";
            root.innerHTML = Engine().buildReportHTML(ctx);
        });

        global.addEventListener("afterprint", function () {
            var root = document.getElementById("print-root");
            if (root) root.innerHTML = "";
        });
    }

    /* ========================================================================
     * 17. SCROLL-TO-TOP & EVENT DELEGATION (ZERO INLINE HANDLERS)
     * ======================================================================== */
    var scrollRaf = 0;

    function updateScrollTopVisibility(scroller) {
        if (!els.scrollTopBtn || !scroller) return;
        els.scrollTopBtn.classList.toggle("is-visible", scroller.scrollTop > 250);
    }

    function bindEvents() {
        /* Workspace Segmented Tabs */
        if (els.tabsTrack) {
            els.tabsTrack.addEventListener("click", function (e) {
                var btn = e.target && e.target.closest ? e.target.closest("[data-workspace-tab]") : null;
                if (btn) switchWorkspaceTab(btn.getAttribute("data-workspace-tab"));
            });
            els.tabsTrack.addEventListener("keydown", function (e) {
                if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
                e.preventDefault();
                var next = (e.key === "Home") ? "dashboard" : (e.key === "End" ? "log" : (state.activeTab === "dashboard" ? "log" : "dashboard"));
                switchWorkspaceTab(next);
                var targetBtn = next === "dashboard" ? els.navDash : els.navLog;
                if (targetBtn) targetBtn.focus({ preventScroll: true });
            });
        }

        if (els.btnSnapshotShelf) {
            els.btnSnapshotShelf.addEventListener("click", function () {
                if (state.shelfOpen) closeSnapshotShelf(true);
                else openSnapshotShelf(els.btnSnapshotShelf);
            });
        }
        if (els.btnShelfPrev) {
            els.btnShelfPrev.addEventListener("click", function () { stepActiveSnapshot(-1); });
        }
        if (els.btnShelfNext) {
            els.btnShelfNext.addEventListener("click", function () { stepActiveSnapshot(1); });
        }
        if (els.btnToggleRaw) {
            els.btnToggleRaw.addEventListener("click", toggleRawCodesMode);
        }
        if (els.btnLoadNew) {
            els.btnLoadNew.addEventListener("click", function () {
                if (dropzone) dropzone.openPicker();
            });
        }
        if (els.printBtn) {
            els.printBtn.addEventListener("click", function () { openExportModal(els.printBtn); });
        }

        /* Snapshot Shelf Drawer Controls */
        if (els.shelfOverlay) {
            els.shelfOverlay.addEventListener("click", function () { closeSnapshotShelf(true); });
        }
        if (els.btnCloseShelf) {
            els.btnCloseShelf.addEventListener("click", function () { closeSnapshotShelf(true); });
        }
        if (els.btnShelfAdd) {
            els.btnShelfAdd.addEventListener("click", function () {
                if (dropzone) dropzone.openPicker();
            });
        }
        if (els.btnShelfClearOthers) {
            els.btnShelfClearOthers.addEventListener("click", clearInactiveSnapshots);
        }
        if (els.shelfSearchInput) {
            els.shelfSearchInput.addEventListener("input", function () {
                state.shelfQuery = els.shelfSearchInput.value || "";
                renderSnapshotShelfList();
            });
            els.shelfSearchInput.addEventListener("keydown", function (e) {
                if (e.key === "Escape" && els.shelfSearchInput.value) {
                    e.preventDefault();
                    e.stopPropagation();
                    els.shelfSearchInput.value = "";
                    state.shelfQuery = "";
                    renderSnapshotShelfList();
                }
            });
        }
        if (els.shelfSearchClear) {
            els.shelfSearchClear.addEventListener("click", function () {
                if (els.shelfSearchInput) els.shelfSearchInput.value = "";
                state.shelfQuery = "";
                renderSnapshotShelfList();
                if (els.shelfSearchInput) els.shelfSearchInput.focus({ preventScroll: true });
            });
        }
        if (els.shelfListContent) {
            els.shelfListContent.addEventListener("click", function (e) {
                var tgt = e.target;
                if (!tgt || !tgt.closest) return;
                var remBtn = tgt.closest("[data-shelf-remove-id]");
                if (remBtn) {
                    e.preventDefault();
                    e.stopPropagation();
                    removeSnapshotById(remBtn.getAttribute("data-shelf-remove-id"));
                    return;
                }
                var selBtn = tgt.closest("[data-shelf-select-id]");
                if (selBtn) {
                    e.preventDefault();
                    var id = selBtn.getAttribute("data-shelf-select-id");
                    if (id && id !== state.activeSnapshotId) {
                        var curIdx = findSnapshotIndexById(state.activeSnapshotId);
                        var nextIdx = findSnapshotIndexById(id);
                        activateSnapshot(id, {
                            bumpBadge: true,
                            closeShelf: true,
                            direction: (curIdx !== -1 && nextIdx !== -1 && nextIdx < curIdx) ? -1 : 1
                        });
                    } else {
                        closeSnapshotShelf(true);
                    }
                }
            });
            els.shelfListContent.addEventListener("keydown", function (e) {
                if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
                var curr = e.target && e.target.closest ? e.target.closest("[data-shelf-select-id]") : null;
                if (!curr) return;
                var btns = Array.prototype.slice.call(els.shelfListContent.querySelectorAll("[data-shelf-select-id]"));
                if (btns.length < 2) return;
                var idx = btns.indexOf(curr);
                if (idx === -1) return;
                e.preventDefault();
                var nextIdx = e.key === "Home"
                    ? 0
                    : (e.key === "End" ? btns.length - 1 : (idx + (e.key === "ArrowDown" ? 1 : -1) + btns.length) % btns.length);
                btns[nextIdx].focus({ preventScroll: true });
            });
        }
        if (els.summaryCollapseAll) {
            els.summaryCollapseAll.addEventListener("click", collapseAllSummaryCards);
        }
        if (els.btnCollapseAll) {
            els.btnCollapseAll.addEventListener("click", collapseAllLogCards);
        }

        /* Search Bar Controls */
        if (els.searchInput) {
            els.searchInput.addEventListener("input", function () { runSearch(false, false); });
            els.searchInput.addEventListener("keydown", function (e) {
                if (e.key === "Enter") {
                    e.preventDefault();
                    navigateSearch(e.shiftKey ? -1 : 1);
                } else if (e.key === "Escape" && els.searchInput.value) {
                    e.preventDefault();
                    e.stopPropagation();
                    clearSearchInput(false);
                }
            });
        }
        if (els.searchPrev) els.searchPrev.addEventListener("click", function () { navigateSearch(-1); });
        if (els.searchNext) els.searchNext.addEventListener("click", function () { navigateSearch(1); });
        if (els.searchClearBtn) els.searchClearBtn.addEventListener("click", function () { clearSearchInput(false); });
        if (els.btnEmptyClearFilter) els.btnEmptyClearFilter.addEventListener("click", function () { clearSearchInput(true); });
        if (els.chipSimult) els.chipSimult.addEventListener("click", toggleSimultaneousFilter);

        if (els.searchSettingsBtn) {
            els.searchSettingsBtn.addEventListener("click", function (e) {
                e.stopPropagation();
                if (state.searchSettingsOpen) closeSearchSettings(false);
                else openSearchSettings();
            });
        }
        if (els.matchCase) {
            els.matchCase.addEventListener("change", function () {
                saveSearchPrefs();
                runSearch(false, true);
            });
        }
        if (els.wholeWord) {
            els.wholeWord.addEventListener("change", function () {
                saveSearchPrefs();
                runSearch(false, true);
            });
        }

        /* Export Modal Controls */
        if (els.exportBg) els.exportBg.addEventListener("click", function () { closeExportModal(true); });
        if (els.btnCloseExport) els.btnCloseExport.addEventListener("click", function () { closeExportModal(true); });
        if (els.btnCancelExport) els.btnCancelExport.addEventListener("click", function () { closeExportModal(true); });
        if (els.btnPrintExec) els.btnPrintExec.addEventListener("click", executePrint);

        if (els.exportModal) {
            els.exportModal.addEventListener("click", function (e) {
                var row = e.target && e.target.closest ? e.target.closest("[data-switch-row]") : null;
                if (!row) return;
                var sw = document.getElementById(row.getAttribute("data-switch-row"));
                if (!sw || sw.disabled) return;
                var next = sw.getAttribute("aria-checked") !== "true";
                sw.setAttribute("aria-checked", String(next));
                syncExportSwitchStates();
            });
        }

        /* Drill-Down Drawer Controls */
        if (els.drawerOverlay) els.drawerOverlay.addEventListener("click", function () { closeDrillDown(true); });
        if (els.btnCloseDrawer) els.btnCloseDrawer.addEventListener("click", function () { closeDrillDown(true); });
        if (els.drawerRangeClear) {
            els.drawerRangeClear.addEventListener("click", function () {
                if (state.drawerContext && state.drawerContext.alarmName) {
                    openDrillDown(state.drawerContext.alarmName, null, state.lastDrawerTrigger);
                }
            });
        }
        if (els.drawerToggleAll) {
            els.drawerToggleAll.addEventListener("click", function () {
                var details = Array.prototype.slice.call(els.drawerContent.querySelectorAll('[id^="drawer-details-"]'));
                var shouldExpand = details.some(function (d) { return !d.classList.contains("is-expanded"); });
                setDetailsBatch(details, shouldExpand);
                els.drawerToggleAll.setAttribute("aria-pressed", String(shouldExpand));
                els.drawerToggleAllText.textContent = shouldExpand ? t("ui_collapseAll") : t("ui_expandAll");
            });
        }

        /* Scroll-to-Top FAB & Passive Panel Scroll Listeners */
        function onTabScroll(e) {
            if (scrollRaf) return;
            var scroller = e.target;
            scrollRaf = requestAnimationFrame(function () {
                scrollRaf = 0;
                updateScrollTopVisibility(scroller);
            });
        }
        if (els.tabDash) els.tabDash.addEventListener("scroll", onTabScroll, { passive: true });
        if (els.tabLog) els.tabLog.addEventListener("scroll", onTabScroll, { passive: true });
        if (els.scrollTopBtn) {
            els.scrollTopBtn.addEventListener("click", function () {
                var active = state.activeTab === "log" ? els.tabLog : els.tabDash;
                if (active) active.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
            });
        }

        /* Global Event Delegation for Dynamic Cards, Popovers, Resizers, Histograms & Config Inputs */
        document.addEventListener("click", function (e) {
            var tgt = e.target;
            if (!tgt || !tgt.closest) return;

            /* 0. Touch tap on non-interactive .ana-interp opens Singleton GPU Semantic HUD */
            var semTap = tgt.closest(".ana-interp[data-raw]");
            if (semTap && lastPointerType === "touch") {
                var insideAction = Boolean(semTap.closest("a, button, [role='button'], [data-toggle-details], [data-insight-idx]"));
                if (!insideAction) {
                    e.preventDefault();
                    e.stopPropagation();
                    if (semTipTarget === semTap && semTipPinnedTouch) hideSemanticTip();
                    else showSemanticTip(semTap, true);
                    return;
                }
                hideSemanticTip();
            } else if (semTipPinnedTouch) {
                hideSemanticTip();
            }

            /* 1. Info icon (works inside Dashboard, KPIs, Summary AND #menu-modal Analyzer tab) */
            var infoBtn = tgt.closest("[data-info-key]");
            if (infoBtn) {
                e.preventDefault();
                e.stopPropagation();
                toggleInfoPopover(infoBtn.getAttribute("data-info-key"), infoBtn);
                return;
            }

            /* Dismiss open info popover or search settings dropdown on outside click */
            if (state.infoPopoverOpen && els.infoPopover && !els.infoPopover.contains(tgt)) {
                closeInfoPopover(false);
            }
            if (state.searchSettingsOpen && els.searchSettingsDropdown &&
                !els.searchSettingsDropdown.contains(tgt) &&
                (!els.searchSettingsBtn || !els.searchSettingsBtn.contains(tgt))) {
                closeSearchSettings(false);
            }

            /* 2. Analyzer Config Restore Defaults */
            if (tgt.closest("#btn-restore-defaults")) {
                e.preventDefault();
                resetConfigToDefault();
                return;
            }

            /* 3. Copy Buttons */
            var copyAlarmBtn = tgt.closest("[data-copy-alarm-idx]");
            if (copyAlarmBtn) {
                e.preventDefault();
                e.stopPropagation();
                copyAlarmStatsByIndex(Number(copyAlarmBtn.getAttribute("data-copy-alarm-idx")), copyAlarmBtn);
                return;
            }
            var copySimultBtn = tgt.closest("[data-copy-simult]");
            if (copySimultBtn) {
                e.preventDefault();
                e.stopPropagation();
                copySimultStats(copySimultBtn);
                return;
            }

            /* 4. Drill-Down Triggers (Alarm name link or Insight card) */
            var drillAlarmBtn = tgt.closest("[data-drilldown-alarm-idx]");
            if (drillAlarmBtn) {
                e.preventDefault();
                e.stopPropagation();
                var aIdx = Number(drillAlarmBtn.getAttribute("data-drilldown-alarm-idx"));
                if (state.metrics && state.metrics.sortedAlarms[aIdx]) {
                    openDrillDown(state.metrics.sortedAlarms[aIdx][0], null, drillAlarmBtn);
                }
                return;
            }
            var insightCard = tgt.closest("[data-insight-idx]");
            if (insightCard) {
                e.preventDefault();
                var insIdx = Number(insightCard.getAttribute("data-insight-idx"));
                var ins = state.insights[insIdx];
                if (ins) openDrillDown(ins.name || null, ins.timeRange || null, insightCard);
                return;
            }

            /* 5. Expand / Collapse Extra Insights or Summary Cards */
            var extraBtn = tgt.closest("[data-toggle-extra]");
            if (extraBtn) {
                e.preventDefault();
                toggleExtraSection(
                    extraBtn.getAttribute("data-toggle-extra"),
                    Number(extraBtn.getAttribute("data-total-count") || 0)
                );
                return;
            }

            /* 6. Histogram Semantic Zoom Controls & Bars */
            var histEl = tgt.closest("[data-hist-action]");
            if (histEl) {
                e.preventDefault();
                e.stopPropagation();
                executeHistogramZoom(
                    Number(histEl.getAttribute("data-card-idx")),
                    Number(histEl.getAttribute("data-cur-min")),
                    Number(histEl.getAttribute("data-cur-max")),
                    Number(histEl.getAttribute("data-next-min")),
                    Number(histEl.getAttribute("data-next-max")),
                    histEl.getAttribute("data-hist-action"),
                    histEl.getAttribute("data-is-last") === "1"
                );
                return;
            }

            /* 7. Commit-of-Intent tracking in Event Log during search */
            if (els.alarmsContainer && els.alarmsContainer.contains(tgt) && els.searchInput && els.searchInput.value.trim().length >= 2) {
                var wrapNode = tgt.closest(".alarm-wrapper-node");
                if (wrapNode) state.commitAnchorNode = wrapNode;
            }

            /* 8. Accordion Toggle */
            var toggleEl = tgt.closest("[data-toggle-details]");
            if (toggleEl) {
                toggleDetails(toggleEl.getAttribute("data-toggle-details"));
            }
        });

        /* Config Threshold Number Inputs (delegated) */
        document.addEventListener("change", function (e) {
            if (e.target && e.target.matches && e.target.matches('[data-cfg-input="1"]')) {
                readAndApplyConfigForm();
            }
        });

        /* Resize Handle Drag & Double-Click Auto-Fit (delegated) */
        document.addEventListener("mousedown", function (e) {
            var handle = e.target && e.target.closest ? e.target.closest('[data-resize-handle="1"]') : null;
            if (handle) startListDragResize(e, handle);
        });
        document.addEventListener("touchstart", function (e) {
            var handle = e.target && e.target.closest ? e.target.closest('[data-resize-handle="1"]') : null;
            if (handle) startListDragResize(e, handle);
        }, { passive: false });
        document.addEventListener("dblclick", function (e) {
            var handle = e.target && e.target.closest ? e.target.closest('[data-resize-handle="1"]') : null;
            if (handle) autoFitListResizer(e, handle);
        });

        /* Keyboard activation on custom interactive elements (Insight cards & Histogram bars) */
        document.addEventListener("keydown", function (e) {
            if (e.key !== "Enter" && e.key !== " ") return;
            var tgt = e.target;
            if (!tgt || !tgt.matches) return;
            if (tgt.matches("[data-insight-idx]") || tgt.matches("[data-hist-action]")) {
                e.preventDefault();
                tgt.click();
            }
        });

        /* Two-Line Data-Viz Tooltip & Singleton GPU Semantic Inspector HUD Delegation */
        document.addEventListener("pointerover", function (e) {
            if (e.pointerType === "touch") return;
            var semEl = e.target && e.target.closest ? e.target.closest(".ana-interp[data-raw]") : null;
            if (semEl) {
                enterSemanticTip(semEl);
                return;
            }
            if (semTipTarget && !semTipPinnedTouch) hideSemanticTip();

            var tEl = e.target && e.target.closest ? e.target.closest("[data-viz-tip-title]") : null;
            if (tEl) enterVizTip(tEl);
            else if (vizTipTarget) hideVizTip();
        }, { passive: true });
        document.addEventListener("mouseover", function (e) {
            if (e.target && e.target.closest && e.target.closest(".ana-interp[data-raw], [data-viz-tip-title]")) {
                if (Shell().hud) Shell().hud.hide(true);
            }
        }, { passive: true });
        document.addEventListener("pointerout", function (e) {
            var leaving = e.target.closest && e.target.closest(".ana-interp[data-raw]");
            if (leaving && !leaving.contains(e.relatedTarget)) clearTimeout(semTipTimer);
            if (semTipTarget && !semTipPinnedTouch && (!e.relatedTarget || !semTipTarget.contains(e.relatedTarget))) {
                hideSemanticTip();
            }
            if (vizTipTarget && (!e.relatedTarget || !vizTipTarget.contains(e.relatedTarget))) {
                hideVizTip();
            }
        }, { passive: true });
        document.addEventListener("focusin", function (e) {
            var semEl = e.target && e.target.closest ? e.target.closest(".ana-interp[data-raw]") : null;
            if (semEl) {
                enterSemanticTip(semEl);
                return;
            }
            var tEl = e.target && e.target.closest ? e.target.closest("[data-viz-tip-title]") : null;
            if (tEl) enterVizTip(tEl);
        });
        document.addEventListener("focusout", function (e) {
            if (semTipTarget && e.target && semTipTarget.contains(e.target)) hideSemanticTip();
            if (vizTipTarget && e.target && vizTipTarget.contains(e.target)) hideVizTip();
        });
        document.addEventListener("pointerdown", function (e) {
            lastPointerType = (e && e.pointerType) || "mouse";
            hideVizTip();
            if (!e.target || !e.target.closest || !e.target.closest(".ana-interp[data-raw]")) {
                hideSemanticTip();
            }
        }, { passive: true });
        global.addEventListener("blur", function () {
            hideVizTip();
            hideSemanticTip();
        });

        /* Popover Anchor Tracking & Viewport Resize */
        var popFollowRaf = 0;
        function syncFloatingGeometry() {
            if (popFollowRaf) return;
            popFollowRaf = requestAnimationFrame(function () {
                popFollowRaf = 0;
                positionWorkspacePill(true);
                if (!state.infoPopoverOpen || !state.infoPopoverAnchor) return;
                var a = state.infoPopoverAnchor;
                var r = a.getBoundingClientRect();
                var scroller = a.closest(".custom-scrollbar");
                var box = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: global.innerHeight };
                if (!document.contains(a) || r.height === 0 || r.bottom < Math.max(0, box.top) || r.top > Math.min(global.innerHeight, box.bottom)) {
                    closeInfoPopover(false);
                    return;
                }
                positionInfoPopover(true);
            });
        }
        document.addEventListener("scroll", function (e) {
            hideVizTip();
            hideSemanticTip();
            if (els.infoPopover && els.infoPopover.contains(e.target)) return;
            syncFloatingGeometry();
        }, { capture: true, passive: true });
        global.addEventListener("resize", syncFloatingGeometry, { passive: true });
        global.addEventListener("orientationchange", syncFloatingGeometry, { passive: true });

        /* Layered Escape, Modal Focus Trap & Global Shortcuts (Capture Phase) */
        document.addEventListener("keydown", function (e) {
            var batchOpen = Boolean(dropzone && dropzone.isBatchOpen());

            if (e.key === "Escape") {
                if (semTipPinnedTouch && els.semTip && els.semTip.classList.contains("is-visible")) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    hideSemanticTip();
                    return;
                }
                if (state.infoPopoverOpen) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    closeInfoPopover(true);
                    return;
                }
                if (state.searchSettingsOpen) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    closeSearchSettings(true);
                    return;
                }
                if (batchOpen) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    dropzone.closeBatch(true);
                    return;
                }
                if (state.shelfOpen) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    closeSnapshotShelf(true);
                    return;
                }
                if (state.drawerOpen) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    closeDrillDown(true);
                    return;
                }
                if (state.exportOpen) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    closeExportModal(true);
                    return;
                }
            }

            if (e.key === "Tab" && !batchOpen) {
                if (state.shelfOpen) {
                    Shell().util.trapFocusInContainer(els.shelfPanel, e);
                    return;
                }
                if (state.drawerOpen) {
                    Shell().util.trapFocusInContainer(els.drawerPanel, e);
                    return;
                }
                if (state.exportOpen) {
                    Shell().util.trapFocusInContainer(els.exportDialog, e);
                    return;
                }
            }

            var menuOpen = Boolean(Shell().modal && Shell().modal.isOpen());

            /* Workspace Alt Shortcuts (Alt + R for RAW toggle; Alt + [ / ] or Arrows for Snapshot Stepper) */
            if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && state.activeView === "view-workspace") {
                var anyModal = menuOpen || batchOpen || state.exportOpen || state.drawerOpen || state.shelfOpen || state.printInProgress;
                var activeEl = document.activeElement;
                var inEditable = Boolean(activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA" || activeEl.tagName === "SELECT" || activeEl.isContentEditable));
                if (!anyModal && !inEditable) {
                    if ((e.key === "r" || e.key === "R") && state.alarms.length > 0 && Engine().getSemanticStats().totalKeys > 0) {
                        e.preventDefault();
                        toggleRawCodesMode();
                        return;
                    }
                    if (state.snapshots.length >= 2) {
                        if (e.key === "[" || e.key === "ArrowLeft") {
                            e.preventDefault();
                            stepActiveSnapshot(-1);
                            return;
                        }
                        if (e.key === "]" || e.key === "ArrowRight") {
                            e.preventDefault();
                            stepActiveSnapshot(1);
                            return;
                        }
                    }
                }
            }

            /* Global App Shortcuts (Ctrl/Cmd + O / F / P) */
            if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
            var key = String(e.key || "").toLowerCase();
            var blocked = menuOpen || batchOpen || state.exportOpen || state.drawerOpen || state.printInProgress;

            if (key === "o" && !blocked) {
                e.preventDefault();
                if (dropzone) dropzone.openPicker();
            } else if (key === "f" && state.alarms.length > 0 && !blocked && !state.shelfOpen) {
                e.preventDefault();
                switchWorkspaceTab("log");
                if (els.searchInput) {
                    setTimeout(function () {
                        els.searchInput.focus({ preventScroll: true });
                        els.searchInput.select();
                    }, 40);
                }
            } else if (key === "p" && state.alarms.length > 0 && !blocked && !state.shelfOpen) {
                e.preventDefault();
                openExportModal(els.printBtn);
            }
        }, true);

        bindBrowserPrintFallback();
    }

    function isAnyOverlayBlockingDrop() {
        var menuOpen = Boolean(Shell().modal && Shell().modal.isOpen());
        return menuOpen || state.exportOpen || state.drawerOpen || state.printInProgress;
    }

    /* ========================================================================
     * 18. PUBLIC BOOTSTRAP ENTRY POINT
     * ======================================================================== */
    function boot(customProfile) {
        if (initialized) return;
        var prof = customProfile || global.CLIVET_ANALYZER_PROFILE;
        if (!prof || typeof prof !== "object") {
            throw new Error("ClivetAlarmAnalyzer: window.CLIVET_ANALYZER_PROFILE is missing.");
        }
        var root = document.getElementById("analyzer-app-root");
        if (!root) {
            throw new Error("ClivetAlarmAnalyzer: #analyzer-app-root not found.");
        }

        initialized = true;
        profile = prof;
        shellSource = "siemens-" + profile.cfgKeySlug + ":" + Math.random().toString(36).slice(2, 8);
        storageKeys = Object.freeze({
            cfg: "clivet_" + profile.cfgKeySlug + "_analyzer_cfg",
            exp: "clivet_" + profile.prefsKeySlug + "_export_prefs",
            search: "clivet_" + profile.prefsKeySlug + "_search_prefs"
        });

        mountWorkspaceDOM(root);
        cacheDomRefs();

        var flatDict = I18N().buildFlatToolDict(profile.ctrlDisplay);

        Shell().init({
            source: shellSource,
            toolId: "alarm-snapshot-analyzer",
            backHref: "alarm-analyzer-hub.html",
            appMeta: {
                version: APP_VERSION,
                date: APP_DATE,
                titleKey: "app_title",
                subtitleKey: "app_subtitle",
                extraSupportInfo: function () {
                    return "Controller: Siemens " + profile.ctrlDisplay;
                }
            },
            toolDict: flatDict,
            extraTabs: [
                {
                    id: "analyzer",
                    before: "about",
                    eyebrowKey: "settingsEngine",
                    labelKey: "modal_analyzer",
                    icon: "sliders",
                    badgeId: "analyzer-dirty-badge",
                    paneId: "tab-content-analyzer",
                    paneHtml: buildAnalyzerConfigPaneHTML()
                }
            ],
            autoReveal: false,
            isExternalModalOpen: function () {
                return Boolean(state.exportOpen || state.drawerOpen || state.shelfOpen || state.printInProgress || (dropzone && dropzone.isBatchOpen()));
            },
            onBeforeOpenModal: function () {
                closeInfoPopover(false);
                closeSearchSettings(false);
                hideVizTip();
                hideSemanticTip();
                if (dropzone) {
                    dropzone.hideGlobalOverlay();
                    if (dropzone.isBatchOpen()) dropzone.closeBatch(false);
                }
                if (state.drawerOpen) closeDrillDown(false);
                if (state.shelfOpen) closeSnapshotShelf(false);
                if (state.exportOpen) closeExportModal(false);
                return null;
            },
            onTabChange: function (tabId) {
                closeInfoPopover(false);
                if (tabId === "analyzer") {
                    populateConfigForm();
                }
            },
            onLangChange: function () {
                hideSemanticTip();
                compileActiveSemanticDict();
                syncDocumentTitle();
                if (dropzone) dropzone.refreshI18n();
                updateConfigLivePreviews();
                checkConfigState();
                syncToolbarShelfControls(false);
                if (state.shelfOpen) renderSnapshotShelfList();
                if (state.alarms.length > 0 && state.metrics) {
                    state.insights = Engine().computeAllInsights(state.alarms, state.metrics.alarmStats, state.config, t, { rawMode: state.showRawCodes });
                    renderDashboard();
                    renderEventLog(true, { skipSearchScroll: true });
                    if (state.drawerOpen && state.drawerContext) {
                        renderDrillDownContents(state.drawerContext.alarmName, state.drawerContext.timeRange);
                    }
                }
                if (state.infoPopoverOpen && state.infoPopoverKey) {
                    els.infoPopover.innerHTML = state.infoPopoverKey === "infoInsights"
                        ? buildDynamicInsightsTooltipHTML()
                        : buildInfoCardHTML(state.infoPopoverKey);
                    positionInfoPopover(true);
                }
                requestAnimationFrame(function () {
                    positionWorkspacePill(true);
                });
            },
            onStorageChange: function (e) {
                if (!e || !e.key) return;
                if (e.key === storageKeys.cfg) {
                    loadConfig();
                    populateConfigForm();
                    if (state.alarms.length > 0) recomputeInsightsAndRefreshUI(false);
                } else if (e.key === storageKeys.search) {
                    restoreSearchPrefs();
                    if (state.alarms.length > 0) runSearch(false, true);
                } else if (e.key === storageKeys.exp && state.exportOpen) {
                    populateExportForm();
                }
            },
            onBfcacheRestore: function () {
                closeInfoPopover(false);
                closeSearchSettings(false);
                hideVizTip();
                hideSemanticTip();
                if (dropzone) dropzone.hideGlobalOverlay();
                compileActiveSemanticDict();
                loadConfig();
                populateConfigForm();
                restoreSearchPrefs();
                syncDocumentTitle();
                if (dropzone) dropzone.refreshI18n();
                requestAnimationFrame(function () {
                    positionWorkspacePill(true);
                });
                if (Shell().fileBridge && Shell().fileBridge.hasHandoffQueryParam()) {
                    Shell().fileBridge.consumeLatestFile().then(function (rec) {
                        if (rec) handleHandoffRecord(rec);
                    });
                }
            },
            onHandoffFile: handleHandoffRecord
        });

        compileActiveSemanticDict();
        loadConfig();
        populateConfigForm();
        restoreSearchPrefs();
        syncDocumentTitle();

        dropzone = global.ClivetDropzone.create("dropzone-host", {
            id: "dropZone",
            inputId: "txtFileInput",
            variant: "hero",
            showHeroHead: true,
            multiple: true,
            enableBatchModal: true,
            acceptedExts: [".txt"],
            nativeAccept: true,
            enableGlobalDrop: true,
            canAcceptDrop: function () { return !isAnyOverlayBlockingDrop(); },
            isGlobalOverlayMode: function () { return state.activeView !== "view-upload"; },
            validateFile: validateSnapshotFile,
            onSingleFile: handleSingleValidated,
            onBatchConfirm: handleBatchConfirmed,
            onReject: handleFileReject
        });

        bindEvents();

        if (els.tabsTrack && typeof global.ResizeObserver === "function") {
            var segRo = new global.ResizeObserver(function () {
                positionWorkspacePill(true);
            });
            segRo.observe(els.tabsTrack);
        }
        if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") {
            document.fonts.ready.then(function () {
                positionWorkspacePill(true);
            });
        }

        Shell().reveal();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () {
            if (global.CLIVET_ANALYZER_PROFILE) boot(global.CLIVET_ANALYZER_PROFILE);
        });
    } else if (global.CLIVET_ANALYZER_PROFILE) {
        boot(global.CLIVET_ANALYZER_PROFILE);
    }

    global.ClivetAlarmAnalyzer = Object.freeze({
        boot: boot,
        version: APP_VERSION,
        releaseDate: APP_DATE
    });
})(typeof window !== "undefined" ? window : globalThis);