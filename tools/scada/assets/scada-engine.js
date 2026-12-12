/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — LIVE SCADA ORCHESTRATOR & R32 THERMODYNAMICS ENGINE
 * File: tools/scada/assets/scada-engine.js
 * Dependencies: shared/clivet-shell.js, shared/clivet-modbus.js,
 *               tools/scada/assets/scada-i18n.js, scada-logger.js,
 *               scada-trend.js, scada-synoptic.js
 * 100% Offline, file:// + https:// Compatible, Zero-CORS, Classic IIFE
 * Exposes: window.ClivetScadaEngine
 * ============================================================================ */

(function (global) {
    "use strict";

    var VIEWS = ["cockpit", "synoptic", "trend", "registers", "alarms"];
    var DEMO_ALARM_SAMPLES = [
        { addr: 147, bit: 2 }, // ee128 C1 Discharge Pressure Transducer Fault
        { addr: 145, bit: 15 }, // ff120 C1 Min Suction Superheat Warning
        { addr: 95,  bit: 14 }  // aa004 Clogged Air Filters Info
    ];

    var cfg = null;
    var regById = Object.create(null);
    var drvById = Object.create(null);

    var activeView = "cockpit";
    var activeProfileId = "";
    var enabledModules = Object.create(null);

    var latestWords = Object.create(null);
    var latestRegVals = Object.create(null);
    var latestDrvVals = Object.create(null);
    var activeAlarms = [];
    var activeFaultByRegId = Object.create(null);

  var regSearch = "";
    var regGroupFilter = "all";
    var regOnlyRw = false;
    var regOnlyPinned = false;
    var rwDrafts = Object.create(null);
    var pinnedRwIds = [];
    var cmdPanelOpen = false;
    var cmdPanelDocked = false;
    var tempCmdRegId = null;
    var cmdReturnFocus = null;
    var activePopup = null;
    var dockMql = null;
    var mobilePanelMql = null;
    var lastPanelTop = "";
    var demoAlarmCursor = 0;
    var profilePopOpen = false;
    var kpiPrefs = { v: 1, customized: false, layout: "ribbon", items: [] };
    var kpiPopOpen = false;
    var kpiPopTab = "selected";
    var kpiSearch = "";
    var kpiAnchorPoint = null;
    var kpiCardDrag = null;
    var kpiListDrag = null;
    var activeKpiSettle = null;
    var activeKpiListSettle = null;
    var suppressKpiClickUntil = 0;
    var kpiOverflowRaf = 0;
    var dropCounter = 0;
    var wideActionsMql = null;
    var compactMetaMql = null;
    var lastMenuColW = "";
    var dom = {};

    var ICO_PIN = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 01-1.11 1.79l-1.78.9A2 2 0 005 15.24V16a1 1 0 001 1h12a1 1 0 001-1v-.76a2 2 0 00-1.11-1.79l-1.78-.9A2 2 0 0115 10.76V7a1 1 0 011-1 2 2 0 000-4H8a2 2 0 000 4 1 1 0 011 1z"/></svg>';
    var ICO_CHEVRON_RIGHT = '<svg aria-hidden="true" class="scd-reg-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 3 5 5-5 5"/></svg>';
    var ICO_CHEVRON_DOWN = '<svg aria-hidden="true" class="scd-popup-chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 9l-7 7-7-7"/></svg>';
    var ICO_CHECK = '<svg aria-hidden="true" class="scd-popup-opt-check" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 13 9.5 17.5 19 7"/></svg>';
    var ICO_CHECK_SM = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 13 9.5 17.5 19 7"/></svg>';
    var ICO_MINUS = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1" stroke-linecap="round"><path d="M5 12h14"/></svg>';
    var ICO_PLUS = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
    var ICO_BOLT = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4.5 13.5H12L11 22l8.5-11.5H12L13 2z"/></svg>';
    var ICO_CMD_SWITCH = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.75" width="19" height="7" rx="3.5"/><circle cx="18" cy="7.25" r="2" fill="currentColor" stroke="none"/><rect x="2.5" y="13.25" width="19" height="7" rx="3.5"/><circle cx="6" cy="16.75" r="2" fill="currentColor" stroke="none"/></svg>';
    var ICO_DOCK = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><line x1="15" y1="4" x2="15" y2="20"/></svg>';
    var ICO_CLOSE = '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18L18 6M6 6l12 12"/></svg>';
    var ICO_KPI_EDIT = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="8.5" x2="19" y2="8.5"/><circle cx="10" cy="8.5" r="2" fill="currentColor" stroke="none"/><line x1="5" y1="15.5" x2="19" y2="15.5"/><circle cx="15" cy="15.5" r="2" fill="currentColor" stroke="none"/></svg>';
    var ICO_CHEVRON_LEFT = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
    var ICO_CHEVRON_RIGHT_SM = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>';
    var ICO_ARROW_UP = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>';
    var ICO_ARROW_DOWN = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
    var ICO_GRIP = '<svg aria-hidden="true" fill="currentColor" viewBox="0 0 16 16"><circle cx="5.5" cy="3.5" r="1.25"/><circle cx="10.5" cy="3.5" r="1.25"/><circle cx="5.5" cy="8" r="1.25"/><circle cx="10.5" cy="8" r="1.25"/><circle cx="5.5" cy="12.5" r="1.25"/><circle cx="10.5" cy="12.5" r="1.25"/></svg>';
    var ICO_KPI_RIBBON = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="8" rx="2.5"/><line x1="9" y1="8" x2="9" y2="16"/><line x1="15" y1="8" x2="15" y2="16"/></svg>';
    var ICO_KPI_GRID = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7.5" height="6.5" rx="1.75"/><rect x="13.5" y="4" width="7.5" height="6.5" rx="1.75"/><rect x="3" y="13.5" width="7.5" height="6.5" rx="1.75"/><rect x="13.5" y="13.5" width="7.5" height="6.5" rx="1.75"/></svg>';

    function sh() { return global.ClivetShell; }
    function i18n() { return global.ClivetScadaI18n; }
    function tr(key, vars) { return i18n() ? i18n().t(key, vars) : key; }
    function esc(s) { return (sh() && sh().util) ? sh().util.escapeHtml(s) : String(s || ""); }

    /* ========================================================================
     * 10 THERMODYNAMIC, PSYCHROMETRIC & DIAGNOSTIC FORMULAS (AR1 CONTRACT)
     * ======================================================================== */
    function getAtmosphericBar(regVals) {
        var spec = (cfg && cfg.refrigerantSpec) ? cfg.refrigerantSpec : {};
        var stdAtm = typeof spec.stdAtmosphericBar === "number" ? spec.stdAtmosphericBar : 1.01325;
        var regId = spec.ambientPressureRegId || "REG_505";
        var mbar = regVals ? regVals[regId] : null;
        if (mbar !== null && mbar !== undefined && Number.isFinite(mbar)) {
            var bar = mbar / 1000;
            if (bar >= 0.80 && bar <= 1.10) return bar;
        }
        return stdAtm;
    }

    function interpolateR32Tsat(pBarg, pAtmBar) {
        if (pBarg === null || pBarg === undefined || !Number.isFinite(pBarg)) return null;
        var table = (cfg && cfg.refrigerantSpec && Array.isArray(cfg.refrigerantSpec.ptTableBarA))
            ? cfg.refrigerantSpec.ptTableBarA
            : null;
        if (!table || table.length < 2) return null;
        var pAbs = pBarg + pAtmBar;
        if (pAbs <= 0.2) return null;

        if (pAbs <= table[0][1]) return table[0][0];
        var last = table.length - 1;
        if (pAbs >= table[last][1]) return table[last][0];

        var lo = 0;
        var hi = last;
        while (lo + 1 < hi) {
            var mid = (lo + hi) >> 1;
            if (table[mid][1] <= pAbs) lo = mid;
            else hi = mid;
        }
        var t0 = table[lo][0], p0 = table[lo][1];
        var t1 = table[hi][0], p1 = table[hi][1];
        if (p1 === p0) return t0;
        return t0 + ((pAbs - p0) / (p1 - p0)) * (t1 - t0);
    }

    function popcount16(word) {
        var v = (Number(word) || 0) & 0xFFFF;
        var c = 0;
        while (v) { v &= (v - 1); c++; }
        return c;
    }

    function evaluateDerivedMetric(drv, regVals, wordMap) {
        if (drv.optionalModule && enabledModules[drv.optionalModule] === false) return null;
        if (Array.isArray(drv.activeWhenAnyNonZero) && drv.activeWhenAnyNonZero.length > 0) {
            var anyActive = false;
            for (var a = 0; a < drv.activeWhenAnyNonZero.length; a++) {
                if (Number(regVals[drv.activeWhenAnyNonZero[a]] || 0) !== 0) {
                    anyActive = true;
                    break;
                }
            }
            if (!anyActive) return null;
        }

        var ins = drv.inputs || [];
        var v0 = ins[0] ? regVals[ins[0]] : null;
        var v1 = ins[1] ? regVals[ins[1]] : null;
        var f = drv.formula;

        if (f === "diff") {
            if (!Number.isFinite(v0) || !Number.isFinite(v1)) return null;
            return v0 - v1;
        }
        if (f === "psychro_dewpoint") {
            if (!Number.isFinite(v0) || !Number.isFinite(v1) || v1 < 1 || v1 > 100) return null;
            var gamma = Math.log(v1 / 100) + (17.625 * v0) / (243.04 + v0);
            return (243.04 * gamma) / (17.625 - gamma);
        }
        if (f === "r32_tsat_from_barg") {
            if (!Number.isFinite(v0)) return null;
            return interpolateR32Tsat(v0, getAtmosphericBar(regVals));
        }
        if (f === "superheat_suction" || f === "superheat_discharge") {
            if (!Number.isFinite(v0) || !Number.isFinite(v1)) return null;
            var tSat = interpolateR32Tsat(v1, getAtmosphericBar(regVals));
            return tSat !== null ? (v0 - tSat) : null;
        }
        if (f === "compression_ratio_barg") {
            if (!Number.isFinite(v0) || !Number.isFinite(v1)) return null;
            var atm = getAtmosphericBar(regVals);
            var denom = v1 + atm;
            return denom > 0.1 ? ((v0 + atm) / denom) : null;
        }
        if (f === "diff_abs_nonneg") {
            if (!Number.isFinite(v0) || !Number.isFinite(v1)) return null;
            return Math.max(0, Math.abs(v0) - Math.abs(v1));
        }
        if (f === "ratio_clamped_0_1") {
            if (!Number.isFinite(v0) || !Number.isFinite(v1) || Math.abs(v1) < 0.2) return null;
            return Math.max(0, Math.min(1, Math.abs(v0) / Math.abs(v1)));
        }
        if (f === "efficiency_eer_cop") {
            var minDen = typeof drv.minDenominatorKw === "number" ? drv.minDenominatorKw : 0.5;
            if (!Number.isFinite(v0) || !Number.isFinite(v1) || v1 < minDen) return null;
            return Math.abs(v0) / v1;
        }
        if (f === "bitmap_popcount_sum") {
            var sum = 0;
            for (var i = 0; i < ins.length; i++) {
                var reg = regById[ins[i]];
                if (reg && wordMap[reg.addr] !== undefined) {
                    sum += popcount16(wordMap[reg.addr]);
                }
            }
            return sum;
        }
        return null;
    }

    function decodeAlarmsAndFaults(wordMap) {
        var list = [];
        var faultMap = Object.create(null);
        var bmps = (cfg && cfg.alarmBitmaps) ? cfg.alarmBitmaps : {};
        var addrs = Object.keys(bmps);

        for (var i = 0; i < addrs.length; i++) {
            var addr = Number(addrs[i]);
            var word = (wordMap[addr] || 0) & 0xFFFF;
            if (!word) continue;
            var def = bmps[addr];
            var bits = def.bits || {};
            for (var b = 0; b < 16; b++) {
                if (!(word & (1 << b))) continue;
                var info = bits[b];
                var text = info ? i18n().resolveAlarmBitText(info) : ("Bit " + b);
                var entry = {
                    addr: addr,
                    bit: b,
                    code: info ? info.code : ("R" + addr + ".B" + b),
                    severity: info ? (info.severity || "warning") : "warning",
                    relatedRegId: info ? (info.relatedRegId || null) : null,
                    text: text
                };
                list.push(entry);
                if (entry.relatedRegId) faultMap[entry.relatedRegId] = entry;
            }
        }

        /* Cross-link registers with explicit faultAlarm metadata */
        var regs = (cfg && cfg.registers) ? cfg.registers : [];
        for (var r = 0; r < regs.length; r++) {
            var reg = regs[r];
            if (reg.faultAlarm && !faultMap[reg.id]) {
                var fw = (wordMap[reg.faultAlarm.reg] || 0) & 0xFFFF;
                if (fw & (1 << reg.faultAlarm.bit)) {
                    var bDef = bmps[reg.faultAlarm.reg] && bmps[reg.faultAlarm.reg].bits && bmps[reg.faultAlarm.reg].bits[reg.faultAlarm.bit];
                    faultMap[reg.id] = {
                        addr: reg.faultAlarm.reg,
                        bit: reg.faultAlarm.bit,
                        code: reg.faultAlarm.code,
                        severity: "probe",
                        relatedRegId: reg.id,
                        text: bDef ? i18n().resolveAlarmBitText(bDef) : reg.faultAlarm.code
                    };
                }
            }
        }

        var rank = { critical: 0, probe: 1, warning: 2, info: 3 };
        list.sort(function (a, b) {
            return (rank[a.severity] - rank[b.severity]) || (a.addr - b.addr) || (a.bit - b.bit);
        });
        return { list: list, faultMap: faultMap };
    }

    // Record the actual poll plan. Optional modules and recording may change mid-cycle.
    var polledClusters = new Set(), pendingReadback = null;

    function shouldPollCluster(cluster) {
        if (cluster === cfg.protocol.pollClusters[0]) polledClusters.clear();
        var enabled = !cluster.optionalModule || enabledModules[cluster.optionalModule] !== false ||
            (global.ClivetScadaLogger && global.ClivetScadaLogger.getState().isRecording);
        if (enabled) polledClusters.add(cluster.id);
        return enabled;
    }

    function recordTelemetry(snap, regs, derived) {
        if (leaving || !journal.writable()) return;
        journal.sample(function () {
            global.ClivetScadaLogger.appendSample(snap.ts, regs, derived);
            global.ClivetScadaTrend.pushLiveSample(snap.ts, regs, derived);
        });
    }

    function handlePollSnapshot(snap) {
        // The driver retains the old word map even on complete failure. A cluster
        // error can also mean partial failure, so this is a presumed outage.
        var errors = snap.clusterErrors || {};
        if (snap.mode === "live" && polledClusters.size && Object.keys(errors).length &&
            Array.from(polledClusters).every(function (id) { return Object.hasOwn(errors, id); })) {
            global.ClivetScadaTrend.pollFailed(snap.ts);
            return;
        }
        latestWords = snap.words || latestWords;
        var regs = (cfg && cfg.registers) ? cfg.registers : [];
        var regVals = Object.create(null);

        for (var i = 0; i < regs.length; i++) {
            var reg = regs[i];
            var dec = global.ClivetModbus.decodeRegisterValue(reg, latestWords);
            regVals[reg.id] = dec ? dec.value : null;
        }
        latestRegVals = regVals;

        var drvs = (cfg && cfg.derivedMetrics) ? cfg.derivedMetrics : [];
        var drvVals = Object.create(null);
        for (var d = 0; d < drvs.length; d++) {
            drvVals[drvs[d].id] = evaluateDerivedMetric(drvs[d], latestRegVals, latestWords);
        }
        latestDrvVals = drvVals;

        var decoded = decodeAlarmsAndFaults(latestWords);
        activeAlarms = decoded.list;
        activeFaultByRegId = decoded.faultMap;

        // Serial writes emit a cached snapshot synchronously before onWriteComplete.
        // Refresh the editors immediately, but only a real poll can end an outage.
        if (snap.mode === "live") {
            pendingReadback = snap;
            queueMicrotask(function () {
                if (pendingReadback === snap) {
                    pendingReadback = null;
                    recordTelemetry(snap, regVals, drvVals);
                }
            });
        } else if (snap.mode === "demo") recordTelemetry(snap, regVals, drvVals);
        if (global.ClivetScadaSynoptic) global.ClivetScadaSynoptic.updateState(latestRegVals, latestDrvVals, latestWords, activeFaultByRegId);

        updateKpiStripValues();
        updateAlarmTabBadge();
        if (activeView === "registers") updateRegisterRowsLive();
        if (activeView === "alarms") renderAlarmsView();
        updateCmdPanelLive();
    }

    /* ========================================================================
     * TOPOLOGY PROFILES & OPTIONAL MODULES PERSISTENCE
     * ======================================================================== */
    function loadModulesPrefs() {
        var modKey = "clivet_scada_modules_" + ((cfg && cfg.systemId) || "AR1");
        enabledModules = Object.create(null);
        var mods = (cfg && cfg.optionalModules) ? cfg.optionalModules : [];
        for (var i = 0; i < mods.length; i++) enabledModules[mods[i].id] = mods[i].defaultEnabled !== false;

        var profs = (cfg && cfg.topologyProfiles) ? cfg.topologyProfiles : [];
        var defProf = profs.find(function (p) { return p.isDefault; }) || profs[0];
        activeProfileId = defProf ? defProf.id : "";

        try {
            var raw = sh().storage.get(modKey);
            if (raw) {
                var parsed = JSON.parse(raw);
                if (parsed && parsed.modules) Object.assign(enabledModules, parsed.modules);
                if (parsed && parsed.profileId !== undefined) activeProfileId = parsed.profileId;
            }
        } catch (e) {}
    }

    function loadRwCmdPrefs() {
        var sysId = (cfg && cfg.systemId) || "AR1";
        pinnedRwIds = [];
        try {
            var rawPins = sh().storage.get("clivet_scada_rw_pins_" + sysId);
            if (rawPins) {
                var parsed = JSON.parse(rawPins);
                if (Array.isArray(parsed)) {
                    for (var i = 0; i < parsed.length; i++) {
                        var id = String(parsed[i]);
                        if (regById[id] && regById[id].access === "RW" && pinnedRwIds.indexOf(id) === -1) {
                            pinnedRwIds.push(id);
                        }
                    }
                }
            }
        } catch (e) {}
        cmdPanelDocked = sh().storage.get("clivet_scada_cmd_dock_" + sysId) === "1";
    }

    function savePinnedRwIds() {
        var sysId = (cfg && cfg.systemId) || "AR1";
        sh().storage.set("clivet_scada_rw_pins_" + sysId, JSON.stringify(pinnedRwIds));
    }

    function isRegModuleEnabled(reg) {
        return !reg || !reg.optionalModule || enabledModules[reg.optionalModule] !== false;
    }

    function isRegPinned(regId) {
        return pinnedRwIds.indexOf(regId) !== -1;
    }

    function getKpiPrefsStorageKey() {
        return "clivet_scada_kpi_prefs_" + ((cfg && cfg.systemId) || "AR1");
    }

    function getDefaultKpiIds() {
        if (!cfg || !Array.isArray(cfg.derivedMetrics)) return [];
        return cfg.derivedMetrics
            .filter(function (d) { return Boolean(d && d.showInKpiStrip); })
            .map(function (d) { return d.id; });
    }

    function isValidKpiId(id) {
        return Boolean(id && (drvById[id] || regById[id]));
    }

    function isKpiItemModuleEnabled(id) {
        var drv = drvById[id];
        if (drv) return !drv.optionalModule || enabledModules[drv.optionalModule] !== false;
        var reg = regById[id];
        if (reg) return isRegModuleEnabled(reg);
        return false;
    }

    function getActiveKpiIds() {
        return kpiPrefs.customized ? kpiPrefs.items.slice() : getDefaultKpiIds();
    }

    function isKpiPrefsModified() {
        if (kpiPrefs.layout !== "ribbon") return true;
        if (!kpiPrefs.customized) return false;
        var defs = getDefaultKpiIds();
        if (kpiPrefs.items.length !== defs.length) return true;
        for (var i = 0; i < defs.length; i++) {
            if (kpiPrefs.items[i] !== defs[i]) return true;
        }
        return false;
    }

    function loadKpiPrefs() {
        var defs = getDefaultKpiIds();
        kpiPrefs = { v: 1, customized: false, layout: "ribbon", items: defs };
        try {
            var raw = sh().storage.get(getKpiPrefsStorageKey());
            if (!raw) return;
            var parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== "object") return;
            var layout = parsed.layout === "grid" ? "grid" : "ribbon";
            var customized = Boolean(parsed.customized);
            var items = defs;
            if (customized && Array.isArray(parsed.items)) {
                var clean = [];
                var seen = Object.create(null);
                for (var i = 0; i < parsed.items.length; i++) {
                    var id = String(parsed.items[i]);
                    if (isValidKpiId(id) && !seen[id]) {
                        seen[id] = true;
                        clean.push(id);
                    }
                }
                items = clean;
            }
            kpiPrefs = { v: 1, customized: customized, layout: layout, items: items };
        } catch (e) {}
    }

    function saveKpiPrefs() {
        var payload = {
            v: 1,
            customized: Boolean(kpiPrefs.customized),
            layout: kpiPrefs.layout === "grid" ? "grid" : "ribbon",
            items: kpiPrefs.customized ? kpiPrefs.items.slice() : getDefaultKpiIds()
        };
        sh().storage.set(getKpiPrefsStorageKey(), JSON.stringify(payload));
    }

    function syncKpiFromStorageEvent(e) {
        if (!e || e.key !== getKpiPrefsStorageKey()) return;
        loadKpiPrefs();
        renderKpiStrip();
        if (kpiPopOpen && typeof renderKpiPopoverBody === "function") {
            syncKpiPopoverControls();
            renderKpiPopoverBody();
        }
    }

    function saveModulesPrefs() {
        var modKey = "clivet_scada_modules_" + ((cfg && cfg.systemId) || "AR1");
        sh().storage.set(modKey, JSON.stringify({ profileId: activeProfileId, modules: enabledModules }));
        if (global.ClivetScadaSynoptic) global.ClivetScadaSynoptic.setEnabledModules(enabledModules);
        renderKpiStrip();
        if (kpiPopOpen && typeof renderKpiPopoverBody === "function") renderKpiPopoverBody();
        syncRegisterFilters();
        if (activeView === "registers") renderRegistersList();
        renderCmdPanelBody();
        syncCmdEdgeTabUI();
    }

    function applyTopologyProfile(profId) {
        var profs = (cfg && cfg.topologyProfiles) ? cfg.topologyProfiles : [];
        var prof = profs.find(function (p) { return p.id === profId; });
        if (!prof) return;
        activeProfileId = prof.id;
        var mods = (cfg && cfg.optionalModules) ? cfg.optionalModules : [];
        for (var i = 0; i < mods.length; i++) {
            enabledModules[mods[i].id] = Array.isArray(prof.enabledModules) && prof.enabledModules.indexOf(mods[i].id) !== -1;
        }
        saveModulesPrefs();
        renderProfilePopover();
    }

    /* ========================================================================
     * WORKSPACE DOM CONSTRUCTION (5 VIEWS + POPOVER + RW SHEET + DROP OVERLAY)
     * ======================================================================== */
    function buildAppDom() {
        var mount = document.getElementById("scd-app-root");
        if (!mount) return;

        mount.innerHTML =
            '<input id="scd-csv-file-input" type="file" accept=".csv,text/csv" class="hidden" tabindex="-1">' +
            '<div id="scd-drop-overlay" class="scd-drop-overlay" aria-hidden="true">' +
                '<div class="scd-drop-icon"><svg width="26" height="26" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"/></svg></div>' +
                '<h2 id="scd-drop-t" class="scd-drop-title">' + esc(tr("dropCsvTitle")) + "</h2>" +
                '<p id="scd-drop-s" class="scd-drop-sub">' + esc(tr("dropCsvSub")) + "</p>" +
            "</div>" +

            /* ZONE 2: TOP COMMAND BAR */
            '<div id="scd-topbar" class="scd-topbar">' +
                '<div class="scd-topbar-inner">' +
                    '<div id="scd-nav-track" class="segmented-track scd-nav-track" role="tablist" aria-orientation="horizontal" data-i18n-aria="appTitle" aria-label="' + esc(tr("appTitle")) + '">' +
                        '<div id="scd-nav-pill" class="seg-pill-indicator" aria-hidden="true"></div>' +
                        '<button id="scd-tab-cockpit" type="button" role="tab" tabindex="0" class="scd-nav-btn" data-scd-view="cockpit" aria-controls="scd-view-cockpit" aria-selected="true"><svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2.5"/><line x1="12" y1="4" x2="12" y2="20"/></svg><span class="scd-nav-lbl" data-i18n="navCockpit" data-hud-if-truncated="1">' + esc(tr("navCockpit")) + '</span><kbd class="scd-nav-kbd" aria-hidden="true">1</kbd></button>' +
                        '<button id="scd-tab-synoptic" type="button" role="tab" tabindex="-1" class="scd-nav-btn" data-scd-view="synoptic" aria-controls="scd-view-synoptic" aria-selected="false"><svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="12" r="2.5"/><line x1="14" y1="9" x2="18" y2="9"/><line x1="14" y1="15" x2="18" y2="15"/></svg><span class="scd-nav-lbl" data-i18n="navSynoptic" data-hud-if-truncated="1">' + esc(tr("navSynoptic")) + '</span><kbd class="scd-nav-kbd" aria-hidden="true">2</kbd></button>' +
                        '<button id="scd-tab-trend" type="button" role="tab" tabindex="-1" class="scd-nav-btn" data-scd-view="trend" aria-controls="scd-view-trend" aria-selected="false"><svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8"><polyline points="3 17 9 11 13 15 21 7"/></svg><span class="scd-nav-lbl" data-i18n="navTrend" data-hud-if-truncated="1">' + esc(tr("navTrend")) + '</span><kbd class="scd-nav-kbd" aria-hidden="true">3</kbd></button>' +
                        '<button id="scd-tab-registers" type="button" role="tab" tabindex="-1" class="scd-nav-btn" data-scd-view="registers" aria-controls="scd-view-registers" aria-selected="false"><svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg><span class="scd-nav-lbl" data-i18n="navRegisters" data-hud-if-truncated="1">' + esc(tr("navRegisters")) + '</span><kbd class="scd-nav-kbd" aria-hidden="true">4</kbd></button>' +
                        '<button id="scd-tab-alarms" type="button" role="tab" tabindex="-1" class="scd-nav-btn" data-scd-view="alarms" aria-controls="scd-view-alarms" aria-selected="false"><span class="scd-tab-symbol"><svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg><span id="scd-nav-alm-badge" class="scd-alarm-pill hidden" aria-hidden="true">0</span></span><span class="scd-nav-lbl" data-i18n="navAlarms" data-hud-if-truncated="1">' + esc(tr("navAlarms")) + '</span><kbd class="scd-nav-kbd" aria-hidden="true">5</kbd></button>' +
                    "</div>" +
                    '<div id="scd-topbar-right" class="scd-topbar-right">' +
                        '<div id="scd-rec-capsule" class="scd-rec-capsule" role="group" data-i18n-aria="appSubtitle" aria-label="' + esc(tr("appSubtitle")) + '">' +
                            '<span id="scd-storage" role="status" hidden></span>' +
                            '<button id="scd-btn-rec" type="button" class="hit-44 scd-rec-btn" aria-pressed="false"><span class="scd-rec-dot" aria-hidden="true"></span><span id="scd-rec-lbl">' + esc(tr("recStart")) + "</span></button>" +
                            '<span id="scd-rec-meta" class="scd-rec-meta hidden" aria-live="off"><span id="scd-rec-time" class="scd-rec-time">00:00:00</span><span class="scd-rec-sep" aria-hidden="true">·</span><span id="scd-rec-rows" class="scd-rec-rows">0</span></span>' +
                            '<button id="scd-btn-rec-stop" type="button" class="hit-44 scd-rec-icon-btn hidden" data-apple-hud="recStop" data-i18n-aria="recStop" aria-label="' + esc(tr("recStop")) + '"><svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg></button>' +
                            '<span class="scd-rec-divider" aria-hidden="true"></span>' +
                            '<button id="scd-btn-rec-export" type="button" class="hit-44 scd-rec-icon-btn" disabled data-i18n-aria="recExport" aria-label="' + esc(tr("recExport")) + '"><svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"/></svg><span class="scd-wide-action" data-i18n="recExport">' + esc(tr("recExport")) + '</span></button>' +
                            '<button id="scd-btn-rec-open" type="button" class="hit-44 scd-rec-icon-btn" data-i18n-aria="recOpenCsv" aria-label="' + esc(tr("recOpenCsv")) + '"><svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z"/></svg><span class="scd-wide-action" data-i18n="recOpenCsv">' + esc(tr("recOpenCsv")) + '</span></button>' +
                            '<button type="button" class="hit-44 scd-rec-icon-btn" id="scd-history" aria-controls="scd-archive" aria-expanded="false" data-apple-hud="storageHistory"><svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M3 4v5h5M3 9a9 9 0 1 1 0 6M12 7v5l3 2"/></svg></button>' +
                        "</div>" +
                        '<span class="scd-topbar-sep" aria-hidden="true"></span>' +
                        '<button id="scd-btn-profile" type="button" class="hit-44 scd-profile-btn" aria-haspopup="dialog" aria-controls="scd-profile-popover" aria-expanded="false">' +
                            '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8"><line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="10" cy="17" r="2"/></svg>' +
                            '<span data-i18n="profileBtn">' + esc(tr("profileBtn")) + "</span>" +
                        "</button>" +
                    "</div>" +
                "</div>" +
            "</div>" +

            /* ZONE 3: MAIN COCKPIT WORKSPACE (5 VIEWS) */
            '<main id="scd-workspace" class="scd-workspace custom-scrollbar">' +
                /* VIEW 1: COCKPIT */
                '<section id="scd-view-cockpit" class="scd-view" role="tabpanel" aria-labelledby="scd-tab-cockpit">' +
                    '<div id="scd-kpi-shell" class="scd-kpi-shell" data-kpi-layout="ribbon">' +
                        '<div id="scd-kpi-viewport" class="scd-kpi-viewport">' +
                            '<button id="scd-kpi-scroll-left" type="button" class="scd-kpi-scroll-btn is-left" tabindex="-1" data-i18n-aria="kpiScrollLeft" aria-label="' + esc(tr("kpiScrollLeft")) + '">' + ICO_CHEVRON_LEFT + "</button>" +
                            '<div id="scd-kpi-strip" class="scd-kpi-strip" role="list" data-i18n-aria="kpiStripAria" aria-label="' + esc(tr("kpiStripAria")) + '"></div>' +
                            '<button id="scd-kpi-scroll-right" type="button" class="scd-kpi-scroll-btn is-right" tabindex="-1" data-i18n-aria="kpiScrollRight" aria-label="' + esc(tr("kpiScrollRight")) + '">' + ICO_CHEVRON_RIGHT_SM + "</button>" +
                        "</div>" +
                        '<button id="scd-btn-kpi-edit" type="button" class="hit-44 scd-kpi-edit-btn" aria-haspopup="dialog" aria-controls="scd-kpi-popover" aria-expanded="false" data-apple-hud="kpiCustomize" data-i18n-aria="kpiCustomize" aria-label="' + esc(tr("kpiCustomize")) + '">' + ICO_KPI_EDIT + "</button>" +
                    "</div>" +
                    '<div id="scd-split-pane" class="scd-split-pane">' +
                        '<div class="scd-pane-card is-synoptic-pane">' +
                            '<div class="scd-pane-head"><h2 class="scd-pane-title" data-hud-if-truncated="1" data-i18n="synopticTitle">' + esc(tr("synopticTitle")) + "</h2></div>" +
                            '<div id="scd-cockpit-synoptic-host" class="scd-pane-host"></div>' +
                        "</div>" +
                        '<div id="scd-splitter" aria-label="' + esc(i18n().getLang() === "it" ? "Ridimensiona pannelli" : "Resize panels") + '" class="scd-splitter" role="separator" aria-controls="scd-cockpit-synoptic-host" aria-orientation="vertical" aria-valuemin="32" aria-valuemax="72" aria-valuenow="56" tabindex="0"></div>' +
                        '<div class="scd-pane-card is-trend-pane">' +
                            '<div class="scd-pane-head"><h2 class="scd-pane-title" data-hud-if-truncated="1" data-i18n="trendTitle">' + esc(tr("trendTitle")) + "</h2></div>" +
                            '<div id="scd-cockpit-trend-host" class="scd-pane-host"></div>' +
                        "</div>" +
                    "</div>" +
                "</section>" +

                /* VIEW 2: FULL SYNOPTIC */
                '<section id="scd-view-synoptic" class="scd-view hidden" role="tabpanel" aria-labelledby="scd-tab-synoptic">' +
                    '<div class="scd-pane-card scd-full-pane">' +
                        '<div id="scd-full-synoptic-host" class="scd-pane-host"></div>' +
                    "</div>" +
                "</section>" +

                /* VIEW 3: FULL TREND & REPLAY */
                '<section id="scd-view-trend" class="scd-view hidden" role="tabpanel" aria-labelledby="scd-tab-trend">' +
                    '<div class="scd-pane-card scd-full-pane">' +
                        '<div id="scd-full-trend-host" class="scd-pane-host"></div>' +
                    "</div>" +
                "</section>" +

                /* VIEW 4: REGISTERS & RW COMMANDS */
                '<section id="scd-view-registers" class="scd-view hidden" role="tabpanel" aria-labelledby="scd-tab-registers">' +
                    '<div class="scd-reg-toolbar">' +
                        '<div class="scd-reg-search-wrap">' +
                            '<div id="scd-reg-search-box" class="spotlight-box scd-search-field scd-reg-search-field">' +
                                '<svg aria-hidden="true" width="15" height="15" class="spotlight-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>' +
                                '<input id="scd-reg-search" type="search" autocomplete="off" spellcheck="false" aria-label="' + esc(tr("regSearchPh")) + '" placeholder="' + esc(tr("regSearchPh")) + '">' +
                                '<span class="scd-search-trail">' +
                                    '<kbd id="scd-reg-search-kbd" class="scd-search-kbd" aria-hidden="true"' + (sh().util.isPrimaryTouchDevice() ? ' data-touch-hidden="1"' : '') + '>/</kbd>' +
                                    '<button id="scd-reg-search-clear" type="button" class="hit-44 scd-search-clear" data-apple-hud="regClearSearch" data-i18n-aria="regClearSearch" aria-label="' + esc(tr("regClearSearch")) + '"><svg aria-hidden="true" width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.3" stroke-linecap="round"><path d="M6 18L18 6M6 6l12 12"/></svg></button>' +
                                "</span>" +
                            "</div>" +
                        "</div>" +
                        '<div class="scd-reg-filter-bar">' +
                            '<button id="scd-reg-pill-rw" type="button" class="hit-44 scd-filter-pill" aria-pressed="false">' +
                                '<span data-i18n="regOnlyRw">' + esc(tr("regOnlyRw")) + '</span>' +
                                '<span id="scd-reg-rw-count" class="scd-pill-count">0</span>' +
                            "</button>" +
                            '<button id="scd-reg-pill-pinned" type="button" class="hit-44 scd-filter-pill" aria-pressed="false">' +
                                ICO_PIN +
                                '<span data-i18n="regPinnedOnly">' + esc(tr("regPinnedOnly")) + '</span>' +
                                '<span id="scd-reg-pin-count" class="scd-pill-count">0</span>' +
                            "</button>" +
                            '<button id="scd-reg-group-btn" type="button" class="hit-44 scd-popup-btn" aria-haspopup="listbox" aria-controls="scd-popup-menu" aria-expanded="false">' +
                                '<span class="scd-popup-prefix" data-i18n="regGroup">' + esc(tr("regGroup")) + '</span>' +
                                '<span id="scd-reg-group-val" class="scd-popup-val">' + esc(tr("regAllGroups")) + '</span>' +
                                ICO_CHEVRON_DOWN +
                            "</button>" +
                            '<button id="scd-reg-reset-btn" type="button" class="hit-44 scd-filter-reset-btn hidden" data-i18n="regResetFilters">' + esc(tr("regResetFilters")) + "</button>" +
                        "</div>" +
                        '<span id="scd-reg-count" class="results-counter"></span>' +
                    "</div>" +
                    '<div class="scd-reg-list-card"><div id="scd-reg-scroll" class="scd-reg-scroll custom-scrollbar"></div></div>' +
                "</section>" +

                /* VIEW 5: ALARMS LIVE */
                '<section id="scd-view-alarms" class="scd-view hidden" role="tabpanel" aria-labelledby="scd-tab-alarms">' +
                    '<div class="scd-alarms-head">' +
                        '<div class="scd-alarms-status">' +
                            '<h2 id="scd-alarms-headline" class="scd-pane-title" data-hud-if-truncated="1">' + esc(tr("alarmsNoneTitle")) + "</h2>" +
                        "</div>" +
                        '<div class="scd-pane-tools">' +
                            '<button id="scd-btn-demo-alm" type="button" class="hit-44 hig-btn hig-btn-secondary hig-btn-sm hidden">' + esc(tr("alarmsDemoInject")) + "</button>" +
                            '<button id="scd-btn-reset-alm" type="button" class="hit-44 hig-btn hig-btn-amber hig-btn-sm">' + esc(tr("alarmsResetBtn")) + "</button>" +
                        "</div>" +
                    "</div>" +
                    '<div id="scd-alarms-scroll" class="scd-alarms-scroll custom-scrollbar"></div>' +
                "</section>" +
            "</main>" +

            /* PROFILE & OPTIONAL MODULES POPOVER */
            '<div id="scd-profile-popover" class="scd-popover custom-scrollbar" role="dialog" aria-labelledby="scd-btn-profile" aria-hidden="true"></div>' +
                    '<aside hidden id="scd-archive" class="custom-scrollbar" aria-labelledby="scd-history"></aside>' +

            /* LIQUID GLASS KPI CUSTOMIZER POPOVER */
            '<div id="scd-kpi-popover" class="scd-kpi-popover" role="dialog" aria-labelledby="scd-kpi-pop-title" aria-hidden="true">' +
                '<div class="scd-kpi-pop-head">' +
                    '<div class="scd-kpi-pop-title-row">' +
                        '<h3 id="scd-kpi-pop-title" class="scd-kpi-pop-title" data-i18n="kpiPopoverTitle">' + esc(tr("kpiPopoverTitle")) + "</h3>" +
                        '<span id="scd-kpi-pop-count" class="scd-pill-count">0</span>' +
                    "</div>" +
                    '<div class="scd-kpi-pop-head-actions">' +
                        '<button id="scd-kpi-reset-btn" type="button" class="hit-44 hig-btn hig-btn-plain hidden" data-i18n="kpiReset">' + esc(tr("kpiReset")) + "</button>" +
                        '<button id="scd-kpi-pop-close" type="button" class="hit-44 hig-modal-close" aria-label="' + esc(sh().i18n.t("closePanel")) + '">' + ICO_CLOSE + "</button>" +
                    "</div>" +
                "</div>" +
                '<div class="scd-kpi-pop-controls">' +
                    '<div class="scd-kpi-pop-search-row">' +
                        '<div class="spotlight-box scd-kpi-pop-search">' +
                            '<svg aria-hidden="true" width="14" height="14" class="spotlight-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>' +
                            '<input id="scd-kpi-search" type="search" class="spotlight-input" autocomplete="off" spellcheck="false" aria-label="' + esc(tr("kpiSearchPh")) + '" placeholder="' + esc(tr("kpiSearchPh")) + '">' +
                            '<button id="scd-kpi-search-clear" type="button" class="spotlight-clear-btn hidden" data-apple-hud="regClearSearch" data-i18n-aria="regClearSearch" aria-label="' + esc(tr("regClearSearch")) + '"><svg aria-hidden="true" width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.3" stroke-linecap="round"><path d="M6 18L18 6M6 6l12 12"/></svg></button>' +
                        "</div>" +
                        '<div id="scd-kpi-layout-seg" class="scd-kpi-layout-seg" role="group" data-i18n-aria="kpiLayoutAria" aria-label="' + esc(tr("kpiLayoutAria")) + '">' +
                            '<button type="button" class="scd-kpi-layout-opt" data-kpi-layout-opt="ribbon" aria-pressed="true" data-apple-hud="kpiLayoutRibbon" data-i18n-aria="kpiLayoutRibbon" aria-label="' + esc(tr("kpiLayoutRibbon")) + '">' + ICO_KPI_RIBBON + "</button>" +
                            '<button type="button" class="scd-kpi-layout-opt" data-kpi-layout-opt="grid" aria-pressed="false" data-apple-hud="kpiLayoutGrid" data-i18n-aria="kpiLayoutGrid" aria-label="' + esc(tr("kpiLayoutGrid")) + '">' + ICO_KPI_GRID + "</button>" +
                        "</div>" +
                    "</div>" +
                    '<div id="scd-kpi-pop-tabs" class="scd-kpi-pop-tabs" role="tablist" style="--kpi-tab-idx:0">' +
                        '<div class="scd-kpi-tab-pill" aria-hidden="true"></div>' +
                        '<button type="button" role="tab" class="scd-kpi-pop-tab" data-kpi-tab="selected" aria-selected="true"><span data-i18n="kpiTabSelected">' + esc(tr("kpiTabSelected")) + '</span><span id="scd-kpi-tab-cnt-sel" class="scd-kpi-pop-tab-cnt">0</span></button>' +
                        '<button type="button" role="tab" class="scd-kpi-pop-tab" data-kpi-tab="derived" aria-selected="false"><span data-i18n="kpiTabDerived">' + esc(tr("kpiTabDerived")) + '</span><span id="scd-kpi-tab-cnt-drv" class="scd-kpi-pop-tab-cnt">0</span></button>' +
                        '<button type="button" role="tab" class="scd-kpi-pop-tab" data-kpi-tab="registers" aria-selected="false"><span data-i18n="kpiTabRegisters">' + esc(tr("kpiTabRegisters")) + '</span><span id="scd-kpi-tab-cnt-reg" class="scd-kpi-pop-tab-cnt">0</span></button>' +
                    "</div>" +
                "</div>" +
                '<div id="scd-kpi-pop-body" class="scd-kpi-pop-body custom-scrollbar"></div>' +
            "</div>" +

            /* SHARED APPLE POP-UP LISTBOX (GROUP FILTER & RW ENUM SELECTOR) */
            '<ul id="scd-popup-menu" class="scd-popup-menu custom-scrollbar" role="listbox" aria-hidden="true"></ul>' +

            /* LIVE STATUS ANNOUNCEMENTS FOR RW COMMANDS */
            '<span id="scd-cmd-live-status" class="sr-only" aria-live="polite"></span>' +

            /* LIQUID GLASS RIGHT-EDGE TAB (ZERO TOPBAR BUTTONS) */
            '<button id="scd-cmd-edge-tab" type="button" class="hit-44 scd-cmd-edge-tab" aria-controls="scd-cmd-panel" aria-expanded="false" aria-label="' + esc(tr("cmdPanelTitle")) + '">' +
                '<span class="scd-edge-stack">' +
                    '<span class="scd-edge-ico" aria-hidden="true">' + ICO_CMD_SWITCH + "</span>" +
                    '<span class="scd-edge-grabber" aria-hidden="true"></span>' +
                    '<span id="scd-edge-count" class="scd-edge-count hidden" aria-hidden="true">0</span>' +
                "</span>" +
                '<span class="scd-edge-wing" aria-hidden="true">' +
                    '<span id="scd-edge-wing-lbl" data-i18n="cmdPanelTitle">' + esc(tr("cmdPanelTitle")) + "</span>" +
                    '<span id="scd-edge-wing-status" class="scd-edge-wing-status hidden"></span>' +
                    '<kbd id="scd-edge-kbd" class="scd-edge-kbd"' + (sh().util.isPrimaryTouchDevice() ? ' data-touch-hidden="1"' : '') + ">" + esc(sh().util.isMacPlatform() ? "⌘J" : "Ctrl+J") + "</kbd>" +
                "</span>" +
            "</button>" +

            /* MOBILE SCRIM (< 640px ONLY) */
            '<div id="scd-cmd-scrim" class="scd-cmd-scrim" aria-hidden="true"></div>' +

            /* RW QUICK COMMAND SIDE PANEL (SLIDE-OVER / DOCKED >= 1360px) */
            '<aside id="scd-cmd-panel" class="scd-cmd-panel" role="region" aria-labelledby="scd-cmd-title" aria-hidden="true">' +
                '<div class="scd-cmd-head">' +
                    '<div class="scd-cmd-head-left">' +
                        '<h2 id="scd-cmd-title" class="scd-cmd-title" data-i18n="cmdPanelTitle">' + esc(tr("cmdPanelTitle")) + "</h2>" +
                        '<span id="scd-cmd-bus-badge" class="scd-cmd-bus-badge"><span class="scd-cmd-bus-dot" aria-hidden="true"></span><span id="scd-cmd-bus-lbl">' + esc(tr("cmdBusOffline")) + "</span></span>" +
                        '<span id="scd-cmd-pending-badge" class="scd-cmd-pending-badge hidden"></span>' +
                    "</div>" +
                    '<div class="scd-cmd-head-actions">' +
                        '<button id="scd-cmd-dock-btn" type="button" class="hit-44 scd-cmd-icon-btn scd-cmd-dock-btn" aria-pressed="false" aria-label="' + esc(tr("cmdDockEnable")) + '" data-apple-hud-raw="' + esc(tr("cmdDockEnable")) + '">' + ICO_DOCK + "</button>" +
                        '<button id="scd-cmd-close-btn" type="button" class="hit-44 scd-cmd-icon-btn" aria-label="' + esc(tr("cmdPanelClose")) + '">' + ICO_CLOSE + "</button>" +
                    "</div>" +
                "</div>" +
                '<div id="scd-cmd-body" class="scd-cmd-body custom-scrollbar"></div>' +
                '<div id="scd-cmd-footer" class="scd-cmd-footer hidden">' +
                    '<button id="scd-cmd-manage-btn" type="button" class="hit-44 hig-btn scd-action-tint hig-btn-sm" data-i18n="cmdManageCta">' + esc(tr("cmdManageCta")) + "</button>" +
                    '<span id="scd-cmd-kbd-hint" class="scd-cmd-kbd-hint"' + (sh().util.isPrimaryTouchDevice() ? ' data-touch-hidden="1"' : '') + ">" + esc(sh().util.isMacPlatform() ? "⌘J" : "Ctrl+J") + "</span>" +
                "</div>" +
            "</aside>";

        dom.csvInput = document.getElementById("scd-csv-file-input");
        dom.dropOverlay = document.getElementById("scd-drop-overlay");
        dom.topbar = document.getElementById("scd-topbar");
        dom.topbarRight = document.getElementById("scd-topbar-right");
        dom.menuBtn = document.getElementById("btn-open-menu");
        dom.navTrack = document.getElementById("scd-nav-track");
        dom.navPill = document.getElementById("scd-nav-pill");
        dom.almBadge = document.getElementById("scd-nav-alm-badge");
        dom.recCapsule = document.getElementById("scd-rec-capsule");
        dom.recBtn = document.getElementById("scd-btn-rec");
        dom.recLbl = document.getElementById("scd-rec-lbl");
        dom.recMeta = document.getElementById("scd-rec-meta");
        dom.recTime = document.getElementById("scd-rec-time");
        dom.recRows = document.getElementById("scd-rec-rows");
        dom.recStopBtn = document.getElementById("scd-btn-rec-stop");
        dom.recExportBtn = document.getElementById("scd-btn-rec-export");
        dom.recOpenBtn = document.getElementById("scd-btn-rec-open");
        dom.archiveBtn = document.getElementById("scd-history");
        dom.archivePanel = document.getElementById("scd-archive");
        dom.storage = document.getElementById("scd-storage");
        dom.profileBtn = document.getElementById("scd-btn-profile");
        dom.profilePop = document.getElementById("scd-profile-popover");
        dom.popupMenu = document.getElementById("scd-popup-menu");
        dom.cmdLiveStatus = document.getElementById("scd-cmd-live-status");
        dom.kpiShell = document.getElementById("scd-kpi-shell");
        dom.kpiViewport = document.getElementById("scd-kpi-viewport");
        dom.kpiStrip = document.getElementById("scd-kpi-strip");
        dom.kpiScrollLeft = document.getElementById("scd-kpi-scroll-left");
        dom.kpiScrollRight = document.getElementById("scd-kpi-scroll-right");
        dom.kpiEditBtn = document.getElementById("scd-btn-kpi-edit");
        dom.kpiPop = document.getElementById("scd-kpi-popover");
        dom.kpiPopCount = document.getElementById("scd-kpi-pop-count");
        dom.kpiResetBtn = document.getElementById("scd-kpi-reset-btn");
        dom.kpiPopClose = document.getElementById("scd-kpi-pop-close");
        dom.kpiSearch = document.getElementById("scd-kpi-search");
        dom.kpiSearchClear = document.getElementById("scd-kpi-search-clear");
        dom.kpiLayoutSeg = document.getElementById("scd-kpi-layout-seg");
        dom.kpiPopTabs = document.getElementById("scd-kpi-pop-tabs");
        dom.kpiPopBody = document.getElementById("scd-kpi-pop-body");
        dom.kpiTabCntSel = document.getElementById("scd-kpi-tab-cnt-sel");
        dom.kpiTabCntDrv = document.getElementById("scd-kpi-tab-cnt-drv");
        dom.kpiTabCntReg = document.getElementById("scd-kpi-tab-cnt-reg");
        dom.splitPane = document.getElementById("scd-split-pane");
        dom.splitter = document.getElementById("scd-splitter");
        dom.regSearchBox = document.getElementById("scd-reg-search-box");
        dom.regSearch = document.getElementById("scd-reg-search");
        dom.regSearchClear = document.getElementById("scd-reg-search-clear");
        dom.regPillRw = document.getElementById("scd-reg-pill-rw");
        dom.regRwCount = document.getElementById("scd-reg-rw-count");
        dom.regPillPinned = document.getElementById("scd-reg-pill-pinned");
        dom.regPinCount = document.getElementById("scd-reg-pin-count");
        dom.regGroupBtn = document.getElementById("scd-reg-group-btn");
        dom.regGroupVal = document.getElementById("scd-reg-group-val");
        dom.regResetBtn = document.getElementById("scd-reg-reset-btn");
        dom.regCount = document.getElementById("scd-reg-count");
        dom.regScroll = document.getElementById("scd-reg-scroll");
        dom.alarmsHead = document.getElementById("scd-alarms-headline");
        dom.alarmsScroll = document.getElementById("scd-alarms-scroll");
        dom.btnDemoAlm = document.getElementById("scd-btn-demo-alm");
        dom.btnResetAlm = document.getElementById("scd-btn-reset-alm");
        dom.cmdEdgeTab = document.getElementById("scd-cmd-edge-tab");
        dom.edgeCount = document.getElementById("scd-edge-count");
        dom.edgeWingStatus = document.getElementById("scd-edge-wing-status");
        dom.edgeKbd = document.getElementById("scd-edge-kbd");
        dom.cmdScrim = document.getElementById("scd-cmd-scrim");
        dom.cmdPanel = document.getElementById("scd-cmd-panel");
        dom.cmdBusBadge = document.getElementById("scd-cmd-bus-badge");
        dom.cmdBusLbl = document.getElementById("scd-cmd-bus-lbl");
        dom.cmdPendingBadge = document.getElementById("scd-cmd-pending-badge");
        dom.cmdDockBtn = document.getElementById("scd-cmd-dock-btn");
        dom.cmdCloseBtn = document.getElementById("scd-cmd-close-btn");
        dom.cmdBody = document.getElementById("scd-cmd-body");
        dom.cmdFooter = document.getElementById("scd-cmd-footer");
        dom.cmdManageBtn = document.getElementById("scd-cmd-manage-btn");
        dom.cmdKbdHint = document.getElementById("scd-cmd-kbd-hint");
    }

    /* ========================================================================
     * KPI STRIP, REGISTERS VIEW, ALARMS VIEW & PROFILE POPOVER
     * ======================================================================== */
    var KPI_TONE_CLASSES = ["is-tone-emerald", "is-tone-sky", "is-tone-blue", "is-tone-teal", "is-tone-orange", "is-tone-amber", "is-tone-red"];

    function getKpiItemMeta(id) {
        var drv = drvById[id];
        if (drv) {
            var dTxt = i18n().resolveDerivedText(drv);
            var dUnit = drv.unit ? i18n().displayUnit(drv.unit) : "";
            var dLbl = dTxt.label || drv.id;
            return {
                id: drv.id,
                kind: "drv",
                item: drv,
                label: dLbl,
                shortLabel: dTxt.shortLabel || dLbl,
                fullHudTitle: dLbl,
                unit: dUnit,
                hasUnit: Boolean(dUnit),
                isEnum: false,
                isBitmap: false,
                addrCode: "",
                moduleEnabled: !drv.optionalModule || enabledModules[drv.optionalModule] !== false
            };
        }
        var reg = regById[id];
        if (reg) {
            var rTxt = i18n().resolveRegisterText(reg);
            var rUnit = getRegUnitDisplay(reg);
            var rLbl = rTxt.label || reg.id;
            var addrStr = "R" + reg.addr + (reg.wordCount === 2 ? ("–" + (reg.addr + 1)) : "");
            var codeTag = reg.hmiCode ? (addrStr + " · " + reg.hmiCode) : addrStr;
            return {
                id: reg.id,
                kind: "reg",
                item: reg,
                label: rLbl,
                shortLabel: rTxt.shortLabel || rLbl,
                fullHudTitle: rLbl + " (" + codeTag + ")",
                unit: rUnit,
                hasUnit: Boolean(rUnit),
                isEnum: Boolean(reg.enumMap),
                isBitmap: Boolean(reg.isBitmap),
                addrCode: codeTag,
                moduleEnabled: isRegModuleEnabled(reg)
            };
        }
        return null;
    }

    function evaluateKpiItemDisplay(meta) {
        if (!meta) {
            return { text: "—", fullText: "", isEmpty: true, isStandby: false, isTextVal: false, toneClass: "", cardState: "", hasFault: false };
        }
        if (meta.kind === "drv") {
            var drv = meta.item;
            var v = latestDrvVals[drv.id];
            var standby = !Number.isFinite(v) && Array.isArray(drv.activeWhenAnyNonZero) &&
                drv.activeWhenAnyNonZero.every(function (rid) { return latestRegVals[rid] === 0; });
            if (!Number.isFinite(v)) {
                return {
                    text: standby ? tr("kpiStandby") : "—",
                    fullText: standby ? tr("kpiStandby") : "",
                    isEmpty: !standby,
                    isStandby: standby,
                    isTextVal: standby,
                    toneClass: "",
                    cardState: "",
                    hasFault: false
                };
            }
            var dec = typeof drv.decimals === "number" ? drv.decimals : 1;
            var state = "";
            if (drv.id === "DRV_ACTIVE_ALARMS_TOTAL") {
                state = v > 0 ? "crit" : "ok";
            } else if (drv.nominalRange) {
                var nr = drv.nominalRange;
                if (typeof nr.warnLow === "number" && typeof nr.warnHigh === "number") {
                    if (v < nr.warnLow || v > nr.warnHigh) state = "warn";
                    else if (typeof nr.min === "number" && typeof nr.max === "number" && v >= nr.min && v <= nr.max) state = "ok";
                } else if (nr.cool && nr.heat) {
                    if (latestRegVals.REG_0 !== 0) {
                        var modeRange = latestRegVals.REG_1 === 1 ? nr.heat : nr.cool;
                        if (v >= modeRange.min && v <= modeRange.max) state = "ok";
                    }
                } else if (typeof nr.min === "number" && typeof nr.max === "number") {
                    if (v < nr.min) state = "warn";
                    else if (v <= nr.max) state = "ok";
                }
            }
            return {
                text: Number(v).toFixed(dec),
                fullText: "",
                isEmpty: false,
                isStandby: false,
                isTextVal: false,
                toneClass: "",
                cardState: state,
                hasFault: false
            };
        }

        var reg = meta.item;
        var rv = latestRegVals[reg.id];
        var fault = Boolean(activeFaultByRegId[reg.id]);
        if (rv === null || rv === undefined || !Number.isFinite(rv)) {
            return {
                text: "—",
                fullText: "",
                isEmpty: true,
                isStandby: false,
                isTextVal: false,
                toneClass: "",
                cardState: fault ? "crit" : "",
                hasFault: fault
            };
        }
        if (reg.isBitmap) {
            var word = rv & 0xFFFF;
            return {
                text: "0x" + word.toString(16).toUpperCase().padStart(4, "0"),
                fullText: "",
                isEmpty: false,
                isStandby: false,
                isTextVal: false,
                toneClass: "",
                cardState: fault ? "crit" : (word !== 0 ? "warn" : "ok"),
                hasFault: fault
            };
        }
        if (reg.enumMap) {
            var shortE = i18n().resolveEnumShortText(reg, rv);
            var fullE = i18n().resolveEnumText(reg, rv);
            var tone = shortE.tone || "neutral";
            var toneCls = tone !== "neutral" ? ("is-tone-" + tone) : "";
            var eState = "";
            if (fault || tone === "red") eState = "crit";
            else if (tone === "amber") eState = "warn";
            else if (tone === "emerald") eState = "ok";
            return {
                text: shortE.label,
                fullText: fullE.label,
                isEmpty: false,
                isStandby: false,
                isTextVal: true,
                toneClass: toneCls,
                cardState: eState,
                hasFault: fault
            };
        }
        var rDec = typeof reg.decimals === "number" ? reg.decimals : 1;
        var rState = fault ? "crit" : "";
        if (!rState && reg.nominalRange && typeof reg.nominalRange.min === "number" && typeof reg.nominalRange.max === "number") {
            var checkRange = true;
            if (reg.group === "circuit_1" && (reg.addr >= 107 && reg.addr <= 110)) {
                checkRange = Number(latestRegVals.REG_112 || 0) !== 0 || Number(latestRegVals.REG_113 || 0) !== 0;
            } else if (reg.group === "circuit_2" && (reg.addr >= 207 && reg.addr <= 210)) {
                checkRange = Number(latestRegVals.REG_212 || 0) !== 0 || Number(latestRegVals.REG_213 || 0) !== 0;
            }
            if (checkRange && (rv < reg.nominalRange.min || rv > reg.nominalRange.max)) {
                rState = "warn";
            }
        }
        return {
            text: Number(rv).toFixed(rDec),
            fullText: "",
            isEmpty: false,
            isStandby: false,
            isTextVal: false,
            toneClass: "",
            cardState: rState,
            hasFault: fault
        };
    }

    function syncKpiOverflowUI() {
        kpiOverflowRaf = 0;
        if (!dom.kpiStrip || !dom.kpiShell) return;
        var isRibbon = kpiPrefs.layout === "ribbon";
        var maxScroll = isRibbon ? (dom.kpiStrip.scrollWidth - dom.kpiStrip.clientWidth) : 0;
        var hasOverflow = isRibbon && maxScroll > 2;
        var canLeft = hasOverflow && dom.kpiStrip.scrollLeft > 4;
        var canRight = hasOverflow && dom.kpiStrip.scrollLeft < maxScroll - 4;

        dom.kpiStrip.classList.toggle("has-overflow-left", canLeft);
        dom.kpiStrip.classList.toggle("has-overflow-right", canRight);
        if (dom.kpiScrollLeft) {
            dom.kpiScrollLeft.classList.toggle("is-visible", canLeft);
            dom.kpiScrollLeft.setAttribute("aria-hidden", String(!canLeft));
        }
        if (dom.kpiScrollRight) {
            dom.kpiScrollRight.classList.toggle("is-visible", canRight);
            dom.kpiScrollRight.setAttribute("aria-hidden", String(!canRight));
        }
    }

    function scheduleKpiOverflowSync() {
        if (kpiOverflowRaf) return;
        kpiOverflowRaf = requestAnimationFrame(syncKpiOverflowUI);
    }

    function snapDevicePx(val) {
        var dpr = global.devicePixelRatio || 1;
        return Math.round(val * dpr) / dpr;
    }

    function clearElFlipState(el) {
        if (!el) return;
        if (el._flipTimer) {
            clearTimeout(el._flipTimer);
            el._flipTimer = 0;
        }
        if (el._flipOnEnd) {
            el.removeEventListener("transitionend", el._flipOnEnd);
            el._flipOnEnd = null;
        }
        el.style.transition = "";
        el.style.transform = "";
    }

    function captureFlipRects(nodes) {
        var map = new Map();
        for (var i = 0; i < nodes.length; i++) {
            var r = nodes[i].getBoundingClientRect();
            map.set(nodes[i], { left: r.left, top: r.top });
        }
        return map;
    }

    function playFlipAnimation(container, beforeRects, nodes, excludeEl, durationMs) {
        var dur = durationMs || 260;
        var reduced = sh().util.prefersReducedMotion();
        for (var i = 0; i < nodes.length; i++) {
            var el = nodes[i];
            if (el === excludeEl) continue;
            clearElFlipState(el);
            el.style.transition = "none";
            el.style.transform = "";
        }
        var afterRects = new Map();
        var moved = [];
        for (var j = 0; j < nodes.length; j++) {
            var node = nodes[j];
            var after = node.getBoundingClientRect();
            afterRects.set(node, after);
            if (reduced || node === excludeEl) continue;
            var before = beforeRects.get(node);
            if (!before) continue;
            var dx = before.left - after.left;
            var dy = before.top - after.top;
            if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
                node.style.transform = "translate3d(" + snapDevicePx(dx) + "px, " + snapDevicePx(dy) + "px, 0)";
                moved.push(node);
            } else {
                node.style.transition = "";
            }
        }
        if (moved.length && container) {
            void container.offsetWidth;
            for (var m = 0; m < moved.length; m++) {
                (function (target) {
                    var done = function (ev) {
                        if (ev && (ev.target !== target || ev.propertyName !== "transform")) return;
                        clearElFlipState(target);
                    };
                    target._flipOnEnd = done;
                    target.addEventListener("transitionend", done);
                    target._flipTimer = setTimeout(function () { done(null); }, dur + 70);
                    target.style.transition = "transform " + dur + "ms var(--hig-spring-soft)";
                    target.style.transform = "translate3d(0, 0, 0)";
                })(moved[m]);
            }
        } else {
            for (var k = 0; k < nodes.length; k++) {
                if (nodes[k] !== excludeEl) nodes[k].style.transition = "";
            }
        }
        return afterRects;
    }

    function finalizeActiveKpiDrop() {
        if (!activeKpiSettle) return;
        var s = activeKpiSettle;
        activeKpiSettle = null;
        if (s.timer) clearTimeout(s.timer);
        if (s.ghost && s.onEnd) s.ghost.removeEventListener("transitionend", s.onEnd);
        if (s.ghost && s.ghost.parentNode) s.ghost.parentNode.removeChild(s.ghost);
        if (s.card) s.card.classList.remove("is-drag-placeholder");
        if (dom.kpiStrip) dom.kpiStrip.classList.remove("is-reordering");
        document.body.classList.remove("scd-kpi-dragging");
        if (typeof s.onComplete === "function") s.onComplete();
    }

    function finalizeActiveKpiListDrop() {
        if (!activeKpiListSettle) return;
        var s = activeKpiListSettle;
        activeKpiListSettle = null;
        if (s.timer) clearTimeout(s.timer);
        if (s.ghost && s.onEnd) s.ghost.removeEventListener("transitionend", s.onEnd);
        if (s.ghost && s.ghost.parentNode) s.ghost.parentNode.removeChild(s.ghost);
        if (s.row) s.row.classList.remove("is-drag-placeholder");
        if (s.group) s.group.classList.remove("is-reordering");
        document.body.classList.remove("scd-kpi-dragging");
        if (typeof s.onComplete === "function") s.onComplete();
    }

    function syncKpiPrefsFromDomOrder() {
        if (!dom.kpiStrip) return false;
        ensureCustomKpiItems();
        var domIds = Array.prototype.slice.call(dom.kpiStrip.querySelectorAll(".scd-kpi-card[data-kpi-id]")).map(function (c) {
            return c.getAttribute("data-kpi-id");
        });
        var visCursor = 0;
        var changed = false;
        var nextItems = kpiPrefs.items.map(function (id) {
            if (!isKpiItemModuleEnabled(id)) return id;
            var nextId = domIds[visCursor++];
            if (nextId !== id) changed = true;
            return nextId || id;
        });
        if (!changed) return false;
        kpiPrefs.items = nextItems;
        saveKpiPrefs();
        return true;
    }

    function mirrorCardStateToGhost(srcCard, ghostCard) {
        if (!srcCard || !ghostCard) return;
        var stateCls = ["is-empty", "is-standby", "is-text-val", "is-ok", "is-warn", "is-crit"];
        for (var i = 0; i < stateCls.length; i++) {
            ghostCard.classList.toggle(stateCls[i], srcCard.classList.contains(stateCls[i]));
        }
        var srcVal = srcCard.querySelector("[data-kpi-val]");
        var dstVal = ghostCard.querySelector("[data-kpi-val]");
        if (srcVal && dstVal) {
            if (dstVal.textContent !== srcVal.textContent) dstVal.textContent = srcVal.textContent;
            for (var t = 0; t < KPI_TONE_CLASSES.length; t++) {
                dstVal.classList.toggle(KPI_TONE_CLASSES[t], srcVal.classList.contains(KPI_TONE_CLASSES[t]));
            }
        }
        var srcFault = srcCard.querySelector("[data-kpi-fault]");
        var dstFault = ghostCard.querySelector("[data-kpi-fault]");
        if (srcFault && dstFault) {
            dstFault.classList.toggle("hidden", srcFault.classList.contains("hidden"));
        }
    }

    function renderKpiStrip() {
        if (!dom.kpiStrip || !cfg) return;
        finalizeActiveKpiDrop();
        if (dom.kpiShell) {
            dom.kpiShell.setAttribute("data-kpi-layout", kpiPrefs.layout === "grid" ? "grid" : "ribbon");
        }
        var visibleIds = getActiveKpiIds().filter(isKpiItemModuleEnabled);
        if (visibleIds.length === 0) {
            dom.kpiStrip.innerHTML =
                '<button type="button" class="hit-44 scd-kpi-empty-btn" data-kpi-open-customizer="1">' +
                    ICO_PLUS +
                    "<span>" + esc(tr("kpiEmptyCta")) + "</span>" +
                "</button>";
            scheduleKpiOverflowSync();
            return;
        }
        dom.kpiStrip.innerHTML = visibleIds.map(function (id) {
            var meta = getKpiItemMeta(id);
            if (!meta) return "";
            return '<button type="button" role="listitem" class="scd-kpi-card" data-kpi-id="' + esc(meta.id) + '">' +
                '<span class="scd-kpi-head">' +
                    '<span class="scd-kpi-lbl" data-hud-if-truncated="1" data-apple-hud-raw="' + esc(meta.fullHudTitle) + '">' + esc(meta.shortLabel) + "</span>" +
                    '<span class="scd-kpi-fault-dot hidden" data-kpi-fault aria-hidden="true"></span>' +
                "</span>" +
                '<span class="scd-kpi-val-row">' +
                    '<span class="scd-kpi-val" data-kpi-val="' + esc(meta.id) + '" data-hud-if-truncated="1">—</span>' +
                    (meta.hasUnit ? ('<span class="scd-kpi-unit">' + esc(meta.unit) + "</span>") : "") +
                "</span>" +
            "</button>";
        }).join("");
        updateKpiStripValues();
        scheduleKpiOverflowSync();
    }

    function updateKpiStripValues() {
        if (!dom.kpiStrip) return;
        dom.kpiStrip.querySelectorAll(".scd-kpi-card[data-kpi-id]").forEach(function (card) {
            var id = card.getAttribute("data-kpi-id");
            var meta = getKpiItemMeta(id);
            var valEl = card.querySelector("[data-kpi-val]");
            if (!meta || !valEl) return;
            var disp = evaluateKpiItemDisplay(meta);

            if (valEl.textContent !== disp.text) valEl.textContent = disp.text;
            if (disp.fullText && disp.fullText !== disp.text) {
                valEl.setAttribute("data-apple-hud-raw", disp.fullText);
            } else {
                valEl.removeAttribute("data-apple-hud-raw");
            }

            card.classList.toggle("is-empty", disp.isEmpty);
            card.classList.toggle("is-standby", disp.isStandby);
            card.classList.toggle("is-text-val", disp.isTextVal);
            card.classList.toggle("is-ok", disp.cardState === "ok");
            card.classList.toggle("is-warn", disp.cardState === "warn");
            card.classList.toggle("is-crit", disp.cardState === "crit");

            for (var t = 0; t < KPI_TONE_CLASSES.length; t++) {
                valEl.classList.toggle(KPI_TONE_CLASSES[t], KPI_TONE_CLASSES[t] === disp.toneClass);
            }

            var faultDot = card.querySelector("[data-kpi-fault]");
            if (faultDot) faultDot.classList.toggle("hidden", !disp.hasFault);
        });

        if (kpiCardDrag && kpiCardDrag.active && kpiCardDrag.card && kpiCardDrag.ghost) {
            mirrorCardStateToGhost(kpiCardDrag.card, kpiCardDrag.ghost);
        } else if (activeKpiSettle && activeKpiSettle.card && activeKpiSettle.ghost) {
            mirrorCardStateToGhost(activeKpiSettle.card, activeKpiSettle.ghost);
        }

        if (kpiPopOpen && typeof updateKpiPopoverLiveValues === "function") {
            updateKpiPopoverLiveValues();
        }
    }

    function ensureCustomKpiItems() {
        if (!kpiPrefs.customized) {
            kpiPrefs.items = getDefaultKpiIds();
            kpiPrefs.customized = true;
        }
    }

    function toggleKpiItem(id) {
        if (!isValidKpiId(id)) return false;
        ensureCustomKpiItems();
        var idx = kpiPrefs.items.indexOf(id);
        var selected = false;
        if (idx === -1) {
            kpiPrefs.items.push(id);
            selected = true;
        } else {
            kpiPrefs.items.splice(idx, 1);
            selected = false;
        }
        saveKpiPrefs();
        renderKpiStrip();
        if (kpiPopOpen) {
            syncKpiPopoverControls();
            if (kpiPopTab === "selected" && !kpiSearch.trim()) {
                renderKpiPopoverBody(true);
            }
        }
        return selected;
    }

    function moveKpiItem(id, toIndex, opts) {
        if (!isValidKpiId(id)) return false;
        ensureCustomKpiItems();
        var fromIdx = kpiPrefs.items.indexOf(id);
        if (fromIdx === -1) return false;
        var clamped = Math.max(0, Math.min(kpiPrefs.items.length - 1, toIndex));
        if (fromIdx === clamped) return false;
        kpiPrefs.items.splice(fromIdx, 1);
        kpiPrefs.items.splice(clamped, 0, id);
        saveKpiPrefs();
        renderKpiStrip();
        if (kpiPopOpen) {
            syncKpiPopoverControls();
            renderKpiPopoverBody(true);
        }
        if (opts && opts.announce) {
            var meta = getKpiItemMeta(id);
            if (meta) announceCmdStatus(tr("kpiReorderHint", { label: meta.shortLabel, pos: clamped + 1 }));
        }
        return true;
    }

    function moveKpiItemRelative(dragId, targetId, placeAfter, opts) {
        if (!dragId || !targetId || dragId === targetId) return false;
        ensureCustomKpiItems();
        var fromIdx = kpiPrefs.items.indexOf(dragId);
        if (fromIdx === -1 || kpiPrefs.items.indexOf(targetId) === -1) return false;
        var nextItems = kpiPrefs.items.slice();
        nextItems.splice(fromIdx, 1);
        var tgtIdx = nextItems.indexOf(targetId);
        if (tgtIdx === -1) return false;
        var insertAt = tgtIdx + (placeAfter ? 1 : 0);
        if (insertAt === fromIdx) return false;
        nextItems.splice(insertAt, 0, dragId);
        kpiPrefs.items = nextItems;
        saveKpiPrefs();
        renderKpiStrip();
        if (kpiPopOpen) {
            syncKpiPopoverControls();
            renderKpiPopoverBody(true);
        }
        if (opts && opts.announce) {
            var meta = getKpiItemMeta(dragId);
            if (meta) announceCmdStatus(tr("kpiReorderHint", { label: meta.shortLabel, pos: insertAt + 1 }));
        }
        return true;
    }

    function syncKpiStripOrderWithFlip() {
        if (!dom.kpiStrip) return;
        finalizeActiveKpiDrop();
        var visIds = getActiveKpiIds().filter(isKpiItemModuleEnabled);
        var cards = Array.prototype.slice.call(dom.kpiStrip.querySelectorAll(".scd-kpi-card[data-kpi-id]"));
        if (cards.length !== visIds.length) {
            renderKpiStrip();
            return;
        }
        var byId = Object.create(null);
        for (var i = 0; i < cards.length; i++) byId[cards[i].getAttribute("data-kpi-id")] = cards[i];
        for (var j = 0; j < visIds.length; j++) {
            if (!byId[visIds[j]]) { renderKpiStrip(); return; }
        }
        var before = captureFlipRects(cards);
        for (var k = 0; k < visIds.length; k++) {
            dom.kpiStrip.appendChild(byId[visIds[k]]);
        }
        playFlipAnimation(dom.kpiStrip, before, cards, null, 240);
        scheduleKpiOverflowSync();
    }

    function moveKpiVisibleStep(id, delta) {
        if (!isValidKpiId(id) || !delta || !dom.kpiStrip) return false;
        finalizeActiveKpiDrop();
        ensureCustomKpiItems();
        var cards = Array.prototype.slice.call(dom.kpiStrip.querySelectorAll(".scd-kpi-card[data-kpi-id]"));
        var card = dom.kpiStrip.querySelector('.scd-kpi-card[data-kpi-id="' + id + '"]');
        var visIdx = cards.indexOf(card);
        var nextVisIdx = visIdx + delta;
        if (!card || visIdx === -1 || nextVisIdx < 0 || nextVisIdx >= cards.length) return false;

        var targetCard = cards[nextVisIdx];
        var before = captureFlipRects(cards);
        dom.kpiStrip.insertBefore(card, delta > 0 ? targetCard.nextSibling : targetCard);
        syncKpiPrefsFromDomOrder();
        playFlipAnimation(dom.kpiStrip, before, cards, null, 240);
        scheduleKpiOverflowSync();
        if (kpiPopOpen) {
            syncKpiPopoverControls();
            renderKpiPopoverBody(true);
        }
        var meta = getKpiItemMeta(id);
        if (meta) announceCmdStatus(tr("kpiReorderHint", { label: meta.shortLabel, pos: nextVisIdx + 1 }));
        card.focus({ preventScroll: true });
        if (typeof card.scrollIntoView === "function") {
            card.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
        return true;
    }

    function setKpiLayout(nextLayout) {
        var normalized = nextLayout === "grid" ? "grid" : "ribbon";
        if (kpiPrefs.layout === normalized) return;
        kpiPrefs.layout = normalized;
        saveKpiPrefs();
        renderKpiStrip();
        if (kpiPopOpen) {
            syncKpiPopoverControls();
            requestAnimationFrame(positionKpiPopover);
        }
    }

    function resetKpiPrefs() {
        kpiPrefs = { v: 1, customized: false, layout: "ribbon", items: getDefaultKpiIds() };
        saveKpiPrefs();
        renderKpiStrip();
        if (kpiPopOpen) {
            syncKpiPopoverControls();
            renderKpiPopoverBody(false);
            requestAnimationFrame(positionKpiPopover);
        }
        var msg = tr("kpiResetToast");
        sh().toast.success(msg);
        announceCmdStatus(msg);
    }

    function formatKpiPreviewInfo(meta) {
        var disp = evaluateKpiItemDisplay(meta);
        var text = (disp.isStandby || disp.isTextVal || !meta.hasUnit)
            ? disp.text
            : (disp.text + " " + meta.unit);
        return { text: text, isOffline: Boolean(disp.isEmpty) };
    }

    function syncKpiPopoverControls() {
        if (!dom.kpiPop || !cfg) return;
        var activeIds = getActiveKpiIds();
        if (dom.kpiPopCount) dom.kpiPopCount.textContent = String(activeIds.length);
        if (dom.kpiResetBtn) dom.kpiResetBtn.classList.toggle("hidden", !isKpiPrefsModified());
        if (dom.kpiSearchClear) dom.kpiSearchClear.classList.toggle("hidden", !kpiSearch.trim());
        if (dom.kpiLayoutSeg) {
            dom.kpiLayoutSeg.querySelectorAll("[data-kpi-layout-opt]").forEach(function (btn) {
                var act = btn.getAttribute("data-kpi-layout-opt") === kpiPrefs.layout;
                btn.setAttribute("aria-pressed", String(act));
            });
        }
        if (dom.kpiTabCntSel) dom.kpiTabCntSel.textContent = String(activeIds.length);
        if (dom.kpiTabCntDrv) dom.kpiTabCntDrv.textContent = String((cfg.derivedMetrics || []).length);
        if (dom.kpiTabCntReg) dom.kpiTabCntReg.textContent = String((cfg.registers || []).length);
        if (dom.kpiPopTabs) {
            var searching = kpiSearch.trim().length > 0;
            var tabIdx = kpiPopTab === "derived" ? 1 : (kpiPopTab === "registers" ? 2 : 0);
            dom.kpiPopTabs.style.setProperty("--kpi-tab-idx", String(tabIdx));
            dom.kpiPopTabs.classList.toggle("is-searching", searching);
            dom.kpiPopTabs.querySelectorAll("[data-kpi-tab]").forEach(function (btn) {
                var act = !searching && btn.getAttribute("data-kpi-tab") === kpiPopTab;
                btn.setAttribute("aria-selected", String(act));
            });
        }
    }

    function buildKpiCatalogRowHtml(meta, isSelected) {
        var prev = formatKpiPreviewInfo(meta);
        var subParts = "";
        if (meta.kind === "drv") {
            subParts += '<span class="scd-kpi-pop-badge is-calc">' + esc(tr("kpiTypeDerived")) + "</span>";
            if (meta.hasUnit) subParts += '<span class="scd-kpi-pop-code">' + esc(meta.unit) + "</span>";
        } else {
            var metaLine = meta.addrCode + (meta.hasUnit ? (" · " + meta.unit) : "");
            subParts += '<span class="scd-kpi-pop-code">' + esc(metaLine) + "</span>";
            if (meta.item.access === "RW") subParts += '<span class="scd-kpi-pop-badge is-calc">RW</span>';
        }
        if (!meta.moduleEnabled) {
            subParts += '<span class="scd-kpi-pop-badge is-mod-off">' + esc(tr("rwModuleDisabled")) + "</span>";
        }
        return '<button type="button" role="checkbox" aria-checked="' + String(isSelected) + '" class="scd-kpi-pop-row' + (isSelected ? " is-selected" : "") + (!meta.moduleEnabled ? " is-module-off" : "") + '" data-kpi-toggle="' + esc(meta.id) + '">' +
            '<span class="scd-kpi-pop-check" aria-hidden="true">' + ICO_CHECK_SM + "</span>" +
            '<span class="scd-kpi-pop-info">' +
                '<span class="scd-kpi-pop-name" data-hud-if-truncated="1" data-apple-hud-raw="' + esc(meta.label) + '">' + esc(meta.label) + "</span>" +
                '<span class="scd-kpi-pop-sub">' + subParts + "</span>" +
            "</span>" +
            '<span class="scd-kpi-pop-preview' + (prev.isOffline ? " is-offline" : "") + '" data-kpi-pop-val="' + esc(meta.id) + '">' + esc(prev.text) + "</span>" +
        "</button>";
    }

    function wrapKpiSectionHtml(title, count, rowsHtml) {
        return '<section class="scd-kpi-pop-section">' +
            '<div class="scd-kpi-pop-sec-head"><span>' + esc(title) + '</span><span class="scd-kpi-pop-sec-cnt">' + esc(count) + "</span></div>" +
            '<div class="scd-kpi-pop-group">' + rowsHtml + "</div>" +
        "</section>";
    }

    function renderKpiPopoverBody(preserveScroll) {
        if (!dom.kpiPopBody || !cfg) return;
        var prevScroll = preserveScroll ? dom.kpiPopBody.scrollTop : 0;
        var activeIds = getActiveKpiIds();
        var activeSet = Object.create(null);
        for (var a = 0; a < activeIds.length; a++) activeSet[activeIds[a]] = true;

        var q = kpiSearch.trim().toLowerCase();
        var html = "";

        if (q) {
            var matchedDrvs = [];
            var drvsAll = cfg.derivedMetrics || [];
            for (var d = 0; d < drvsAll.length; d++) {
                var dm = getKpiItemMeta(drvsAll[d].id);
                if (!dm) continue;
                var dHay = (dm.id + " " + dm.label + " " + dm.shortLabel + " " + dm.unit + " " + (dm.item.formula || "")).toLowerCase();
                if (dHay.indexOf(q) !== -1) matchedDrvs.push(dm);
            }
            var matchedRegs = [];
            var regsAll = cfg.registers || [];
            for (var r = 0; r < regsAll.length; r++) {
                var rm = getKpiItemMeta(regsAll[r].id);
                if (!rm) continue;
                var rHay = (rm.id + " R" + rm.item.addr + " " + rm.item.addr + " " + (rm.item.hmiCode || "") + " " + rm.label + " " + rm.shortLabel + " " + rm.unit).toLowerCase();
                if (rHay.indexOf(q) !== -1) matchedRegs.push(rm);
            }
            if (!matchedDrvs.length && !matchedRegs.length) {
                html = '<div class="scd-kpi-pop-empty">' + esc(tr("kpiNoMatch")) + "</div>";
            } else {
                if (matchedDrvs.length) {
                    html += wrapKpiSectionHtml(
                        tr("kpiTabDerived"),
                        matchedDrvs.length,
                        matchedDrvs.map(function (m) { return buildKpiCatalogRowHtml(m, Boolean(activeSet[m.id])); }).join("")
                    );
                }
                if (matchedRegs.length) {
                    var srGroups = new Map((cfg.groups || []).slice().sort(function (x, y) { return x.order - y.order; }).map(function (g) {
                        return [g.id, { label: i18n().resolveGroupLabel(g), rows: [] }];
                    }));
                    matchedRegs.forEach(function (m) {
                        var gid = m.item.group;
                        if (!srGroups.has(gid)) srGroups.set(gid, { label: gid, rows: [] });
                        srGroups.get(gid).rows.push(m);
                    });
                    srGroups.forEach(function (grp) {
                        if (!grp.rows.length) return;
                        html += wrapKpiSectionHtml(
                            grp.label,
                            grp.rows.length,
                            grp.rows.map(function (m) { return buildKpiCatalogRowHtml(m, Boolean(activeSet[m.id])); }).join("")
                        );
                    });
                }
            }
        } else if (kpiPopTab === "selected") {
            if (!activeIds.length) {
                html = '<div class="scd-kpi-pop-empty">' + esc(tr("kpiNoSelected")) + "</div>";
            } else {
                var selRows = activeIds.map(function (id, idx) {
                    var meta = getKpiItemMeta(id);
                    if (!meta) return "";
                    var prev = formatKpiPreviewInfo(meta);
                    var subHtml = meta.kind === "drv"
                        ? ('<span class="scd-kpi-pop-badge is-calc">' + esc(tr("kpiTypeDerived")) + "</span>" + (meta.hasUnit ? ('<span class="scd-kpi-pop-code">' + esc(meta.unit) + "</span>") : ""))
                        : ('<span class="scd-kpi-pop-code">' + esc(meta.addrCode + (meta.hasUnit ? (" · " + meta.unit) : "")) + "</span>");
                    if (!meta.moduleEnabled) {
                        subHtml += '<span class="scd-kpi-pop-badge is-mod-off">' + esc(tr("rwModuleDisabled")) + "</span>";
                    }
                    return '<div class="scd-kpi-sel-row' + (!meta.moduleEnabled ? " is-module-off" : "") + '" data-kpi-sel-id="' + esc(meta.id) + '">' +
                        '<span class="scd-kpi-drag-handle" data-kpi-drag-handle="' + esc(meta.id) + '" data-apple-hud="kpiDragReorder" aria-hidden="true">' + ICO_GRIP + "</span>" +
                        '<div class="scd-kpi-pop-info">' +
                            '<span class="scd-kpi-pop-name" data-hud-if-truncated="1" data-apple-hud-raw="' + esc(meta.label) + '">' + esc(meta.shortLabel) + "</span>" +
                            '<span class="scd-kpi-pop-sub">' + subHtml + "</span>" +
                        "</div>" +
                        '<span class="scd-kpi-pop-preview' + (prev.isOffline ? " is-offline" : "") + '" data-kpi-pop-val="' + esc(meta.id) + '">' + esc(prev.text) + "</span>" +
                        '<div class="scd-kpi-sel-actions">' +
                            '<button type="button" class="scd-kpi-mini-btn" data-kpi-move-up="' + esc(meta.id) + '" aria-label="' + esc(tr("kpiMoveUp")) + '" data-apple-hud="kpiMoveUp"' + (idx === 0 ? " disabled" : "") + ">" + ICO_ARROW_UP + "</button>" +
                            '<button type="button" class="scd-kpi-mini-btn" data-kpi-move-down="' + esc(meta.id) + '" aria-label="' + esc(tr("kpiMoveDown")) + '" data-apple-hud="kpiMoveDown"' + (idx === activeIds.length - 1 ? " disabled" : "") + ">" + ICO_ARROW_DOWN + "</button>" +
                            '<button type="button" class="scd-kpi-mini-btn is-remove" data-kpi-remove="' + esc(meta.id) + '" aria-label="' + esc(tr("kpiRemove")) + '" data-apple-hud="kpiRemove">' + ICO_CLOSE + "</button>" +
                        "</div>" +
                    "</div>";
                }).join("");
                html = '<div class="scd-kpi-pop-group">' + selRows + "</div>";
            }
        } else if (kpiPopTab === "derived") {
            var drvs = cfg.derivedMetrics || [];
            var drvRows = drvs.map(function (d) {
                var meta = getKpiItemMeta(d.id);
                return meta ? buildKpiCatalogRowHtml(meta, Boolean(activeSet[meta.id])) : "";
            }).join("");
            html = '<div class="scd-kpi-pop-group">' + drvRows + "</div>";
        } else {
            var rGroups = new Map((cfg.groups || []).slice().sort(function (x, y) { return x.order - y.order; }).map(function (g) {
                return [g.id, { label: i18n().resolveGroupLabel(g), rows: [] }];
            }));
            (cfg.registers || []).forEach(function (reg) {
                var meta = getKpiItemMeta(reg.id);
                if (!meta) return;
                if (!rGroups.has(reg.group)) rGroups.set(reg.group, { label: reg.group, rows: [] });
                rGroups.get(reg.group).rows.push(meta);
            });
            rGroups.forEach(function (grp) {
                if (!grp.rows.length) return;
                html += wrapKpiSectionHtml(
                    grp.label,
                    grp.rows.length,
                    grp.rows.map(function (m) { return buildKpiCatalogRowHtml(m, Boolean(activeSet[m.id])); }).join("")
                );
            });
        }

        dom.kpiPopBody.innerHTML = html;
        dom.kpiPopBody.scrollTop = prevScroll;
    }

    function updateKpiPopoverLiveValues() {
        if (!kpiPopOpen || !dom.kpiPopBody) return;
        dom.kpiPopBody.querySelectorAll("[data-kpi-pop-val]").forEach(function (el) {
            var meta = getKpiItemMeta(el.getAttribute("data-kpi-pop-val"));
            if (!meta) return;
            var prev = formatKpiPreviewInfo(meta);
            if (el.textContent !== prev.text) el.textContent = prev.text;
            el.classList.toggle("is-offline", prev.isOffline);
        });
    }

    function positionKpiPopover() {
        if (!dom.kpiPop) return;
        var popW = dom.kpiPop.offsetWidth || Math.min(384, global.innerWidth - 16);
        var safeRight = global.innerWidth - 8;
        if (cmdPanelOpen && dom.cmdPanel) {
            var panelRect = dom.cmdPanel.getBoundingClientRect();
            if (panelRect && panelRect.width > 0 && panelRect.left > 120) {
                safeRight = Math.min(safeRight, Math.round(panelRect.left - 8));
            }
        }
        var anchorRect = dom.kpiEditBtn ? dom.kpiEditBtn.getBoundingClientRect() : null;
        var anchorX = kpiAnchorPoint ? kpiAnchorPoint.x : (anchorRect ? anchorRect.right : safeRight);
        var anchorBottom = kpiAnchorPoint ? kpiAnchorPoint.y : (anchorRect ? anchorRect.bottom : 120);
        var anchorTop = kpiAnchorPoint ? kpiAnchorPoint.y : (anchorRect ? anchorRect.top : 120);

        var preferredLeft = kpiAnchorPoint ? (anchorX - popW * 0.5) : (anchorX - popW);
        var maxLeft = Math.max(8, safeRight - popW);
        var left = Math.max(8, Math.min(maxLeft, preferredLeft));

        var spaceBelow = global.innerHeight - anchorBottom - 12;
        var spaceAbove = anchorTop - 12;
        var dropUp = spaceBelow < 240 && spaceAbove > spaceBelow;
        var availH = Math.max(180, Math.min(520, Math.round(dropUp ? spaceAbove : spaceBelow)));
        var top = dropUp
            ? Math.max(8, Math.round(anchorTop - Math.min(dom.kpiPop.scrollHeight || 400, availH) - 6))
            : Math.max(8, Math.round(anchorBottom + 6));

        dom.kpiPop.classList.toggle("is-dropup", dropUp);
        dom.kpiPop.style.left = Math.round(left) + "px";
        dom.kpiPop.style.top = Math.round(top) + "px";
        dom.kpiPop.style.maxHeight = availH + "px";
    }

    function toggleKpiPopover(forceClose, anchorPoint) {
        if (!dom.kpiPop || !dom.kpiEditBtn) return;
        var open = forceClose ? false : !kpiPopOpen;
        if (!open) {
            if (!kpiPopOpen) return;
            finalizeActiveKpiListDrop();
            kpiPopOpen = false;
            kpiAnchorPoint = null;
            dom.kpiEditBtn.setAttribute("aria-expanded", "false");
            dom.kpiPop.setAttribute("aria-hidden", "true");
            if (dom.kpiPop.contains(document.activeElement)) {
                dom.kpiEditBtn.focus({ preventScroll: true });
            }
            dom.kpiPop.classList.remove("is-open", "is-dropup");
            syncCmdEdgeTabUI();
            return;
        }

        if (profilePopOpen) toggleProfilePopover(true);
        closeActivePopup(false);
        if (global.ClivetScadaSynoptic) global.ClivetScadaSynoptic.hideSmartHud();
        if (sh() && sh().hud) sh().hud.hide(true);
        if (cmdPanelOpen && !isEffectivelyDocked()) closeCmdPanel(false);

        kpiPopOpen = true;
        kpiAnchorPoint = (anchorPoint && typeof anchorPoint.x === "number") ? anchorPoint : null;
        dom.kpiEditBtn.setAttribute("aria-expanded", "true");
        dom.kpiPop.setAttribute("aria-hidden", "false");
        syncCmdEdgeTabUI();
        syncKpiPopoverControls();
        renderKpiPopoverBody(false);
        positionKpiPopover();
        void dom.kpiPop.offsetWidth;
        dom.kpiPop.classList.add("is-open");
        requestAnimationFrame(function () {
            if (!kpiPopOpen) return;
            if (dom.kpiSearch) dom.kpiSearch.focus({ preventScroll: true });
        });
    }

    function announceCmdStatus(msg) {
        if (!dom.cmdLiveStatus) return;
        dom.cmdLiveStatus.textContent = "";
        requestAnimationFrame(function () {
            if (dom.cmdLiveStatus) dom.cmdLiveStatus.textContent = String(msg || "");
        });
    }

    function getRegUnitDisplay(reg) {
        if (!reg || !reg.unit || reg.unit === "enu" || reg.unit === "bitmap") return "";
        return i18n().displayUnit(reg.unit);
    }

    function getRwKind(reg) {
        if (!reg) return "numeric";
        if (reg.limits && reg.limits.isMomentaryPulse) return "pulse";
        if (reg.enumMap) return "enum";
        return "numeric";
    }

    function getRegNumericBounds(reg) {
        var lim = (reg && reg.limits) ? reg.limits : {};
        var minV = (lim.min !== null && lim.min !== undefined) ? Number(lim.min)
            : (lim.uiGuardMin !== null && lim.uiGuardMin !== undefined ? Number(lim.uiGuardMin) : null);
        var maxV = (lim.max !== null && lim.max !== undefined) ? Number(lim.max)
            : (lim.uiGuardMax !== null && lim.uiGuardMax !== undefined ? Number(lim.uiGuardMax) : null);
        var step = (reg && typeof reg.scale === "number" && reg.scale > 0) ? reg.scale : 1;
        var decimals = (reg && typeof reg.decimals === "number") ? reg.decimals : (step < 1 ? 1 : 0);
        return { min: minV, max: maxV, step: step, decimals: decimals, dynamic: Boolean(lim.dynamic) };
    }

    function formatRegValueCell(reg, val) {
        var unit = getRegUnitDisplay(reg);
        if (val === null || val === undefined || !Number.isFinite(val)) {
            return '<span class="scd-reg-val-wrap"><span class="scd-reg-val is-offline">—</span>' +
                (unit ? ('<span class="scd-reg-unit is-offline">' + esc(unit) + "</span>") : "") +
                "</span>";
        }
        if (reg.isBitmap) {
            return '<span class="scd-reg-val-wrap"><span class="scd-reg-val">0x' + ((val & 0xFFFF).toString(16).toUpperCase().padStart(4, "0")) + "</span></span>";
        }
        if (reg.enumMap) {
            var e = i18n().resolveEnumText(reg, val);
            return '<span data-hud-if-truncated="1" class="scd-tone-pill tone-' + esc(e.tone) + '">' + esc(e.label) + "</span>";
        }
        var dec = typeof reg.decimals === "number" ? reg.decimals : 1;
        return '<span class="scd-reg-val-wrap"><span class="scd-reg-val">' + esc(Number(val).toFixed(dec)) + "</span>" +
            (unit ? ('<span class="scd-reg-unit">' + esc(unit) + "</span>") : "") +
            "</span>";
    }

    // A single draft per register. Views contain only controls, never their own copy of the state.
    function getOrInitDraft(reg) {
        if (!rwDrafts[reg.id]) {
            rwDrafts[reg.id] = {
                draftVal: null, dirty: false, invalid: false, writing: false,
                armed: false, armTimer: 0, verified: false, verifiedTimer: 0
            };
        }
        return rwDrafts[reg.id];
    }

    function buildStagedRwControlHtml(reg, context) {
        var id = esc(reg.id);
        var label = esc(i18n().resolveRegisterText(reg).label);
        var kind = getRwKind(reg);
        var unit = getRegUnitDisplay(reg);
        var control;
        if (kind === "pulse") {
            control = '<div class="scd-pulse-ctl" data-pulse-ctl="' + id + '">' +
                '<button type="button" class="scd-pulse-btn" data-pulse-exec="' + id + '">' +
                    '<span class="scd-pulse-ico">' + ICO_BOLT + ICO_CHECK_SM + '</span><span data-pulse-label></span>' +
                '</button><div class="scd-pulse-cancel-wrap"><div class="scd-pulse-cancel-inner">' +
                    '<button type="button" class="hit-44 scd-pulse-cancel" data-pulse-cancel="' + id + '" aria-label="' + esc(tr("hudCancel")) + '">' + ICO_CLOSE + '</button>' +
                '</div></div></div>';
        } else if (kind === "numeric") {
            control = '<div class="scd-rw-stepper">' +
                '<button type="button" class="hit-44 scd-rw-step-btn" data-rw-step="-1" data-rw-id="' + id + '" aria-label="' + esc(tr("rwDecAria")) + '">' + ICO_MINUS + '</button>' +
                '<input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" class="scd-rw-num-input" data-rw-input="' + id + '" aria-label="' + label + (unit ? " (" + esc(unit) + ")" : "") + '">' +
                (unit ? '<span class="scd-rw-unit-tag">' + esc(unit) + '</span>' : "") +
                '<button type="button" class="hit-44 scd-rw-step-btn" data-rw-step="1" data-rw-id="' + id + '" aria-label="' + esc(tr("rwIncAria")) + '">' + ICO_PLUS + '</button></div>';
        } else {
            var keys = Object.keys(reg.enumMap);
            if (keys.length <= 3) {
                control = '<div class="scd-rw-seg" role="radiogroup" style="--seg-count:' + keys.length + '" aria-label="' + label + '">' +
                    '<span class="scd-rw-seg-pill" aria-hidden="true"></span>' +
                    keys.map(function (key) {
                        var text = i18n().resolveEnumShortText(reg, Number(key)).label;
                        return '<button type="button" role="radio" class="scd-rw-seg-opt" data-rw-enum-opt="' + id + '" data-rw-val="' + esc(key) + '" aria-label="' + esc(text) + '">' +
                            '<span data-hud-if-truncated="1">' + esc(text) + '</span></button>';
                    }).join("") + '</div>';
            } else {
                control = '<button type="button" class="scd-popup-btn scd-rw-enum-popup-btn" data-rw-enum-popup="' + id + '" aria-haspopup="listbox" aria-controls="scd-popup-menu" aria-expanded="false">' +
                    '<span class="scd-rw-enum-left"><span class="scd-enum-dot" aria-hidden="true"></span>' +
                    '<span class="scd-popup-val" data-hud-if-truncated="1"></span></span>' + ICO_CHEVRON_DOWN + '</button>';
            }
        }

        var meta = "";
        if (context === "panel") {
            var bounds = getRegNumericBounds(reg);
            var range = kind === "numeric" && bounds.min !== null && bounds.max !== null
                ? " · " + bounds.min + "–" + bounds.max + " " + unit : "";
            meta = '<div class="scd-cmd-card-meta">' + esc("R" + reg.addr + (reg.wordCount === 2 ? "–" + (reg.addr + 1) : "") +
                (reg.hmiCode ? " · " + reg.hmiCode : "") + (reg.wordCount === 2 || reg.fcWrite === 16 ? " · FC16" : " · FC06") + range) + '</div>';
        }
        var commit = kind === "pulse" ? "" :
            '<div class="scd-rw-inline-commit"><div class="scd-rw-inline-commit-inner">' +
                '<button type="button" class="hit-44 scd-rw-inline-cancel" data-rw-cancel="' + id + '" aria-label="' + esc(tr("hudCancel")) + '">' + ICO_CLOSE + '</button>' +
                '<button type="button" class="hit-44 scd-rw-inline-apply" data-rw-apply="' + id + '">' + ICO_CHECK_SM + '<span></span></button>' +
            '</div></div>';
        return meta + '<div class="scd-reg-rw-ctrl" tabindex="-1" data-rw-editor="' + id + '" role="group" aria-label="' + label + '">' + control + commit + '</div>';
    }

    function syncPulseControlUi(editor, d) {
        var ctl = editor.querySelector(".scd-pulse-ctl");
        var btn = ctl.querySelector("[data-pulse-exec]");
        var cancel = ctl.querySelector("[data-pulse-cancel]");
        var label = tr(d.writing ? "rwApplying" : d.verified ? "rwPulseSent" : d.armed ? "rwPulseConfirm" : "hudPulse");
        ctl.classList.toggle("is-armed", d.armed);
        ctl.setAttribute("aria-busy", String(d.writing));
        btn.classList.toggle("is-confirm", d.armed);
        btn.classList.toggle("is-writing", d.writing);
        btn.classList.toggle("is-verified", d.verified);
        btn.querySelector("[data-pulse-label]").textContent = label;
        btn.setAttribute("aria-label", label);
        btn.disabled = d.writing || d.verified;
        cancel.disabled = !d.armed;
        cancel.setAttribute("aria-hidden", String(!d.armed));
    }

    function syncRwEditorUi(regId, target, polling) {
        var reg = regById[regId];
        var d = getOrInitDraft(reg);
        if (!target) {
            document.querySelectorAll('[data-rw-editor="' + regId + '"]').forEach(function (editor) {
                syncRwEditorUi(regId, editor, false);
            });
            syncCmdEdgeTabUI();
            return;
        }
        var host = target.closest(".scd-reg-item, .scd-cmd-card");
        host.classList.toggle("is-fault", Boolean(activeFaultByRegId[regId]));
        var live = latestRegVals[regId];
        var kind = getRwKind(reg);
        if (polling) {
            var focused = document.activeElement;
            if (d.dirty || d.writing || d.armed || d.verified || host.contains(focused) ||
                (focused && focused.dataset.rwInput === regId) || (activePopup && activePopup.regId === regId) ||
                kind === "pulse" || target._rwLive === live) return;
            d.draftVal = null;
        }
        // NaN forces a refresh after a clean but unformatted edit loses focus.
        target._rwLive = kind === "numeric" && d.draftVal !== null ? NaN : live;
        [host, target].forEach(function (el) {
            el.classList.toggle("is-dirty", d.dirty);
            el.classList.toggle("is-writing", d.writing);
            el.classList.toggle("is-verified", d.verified);
        });
        target.setAttribute("aria-busy", String(d.writing));
        if (kind === "pulse") {
            syncPulseControlUi(target, d);
            return;
        }

        var value = d.dirty ? d.draftVal : live;
        var input = target.querySelector("[data-rw-input]");
        var seg = target.querySelector(".scd-rw-seg");
        if (input) {
            var b = getRegNumericBounds(reg);
            // Keep even a numerically unchanged edit ("22." vs 22) verbatim in both views.
            var raw = d.draftVal !== null ? d.draftVal : Number.isFinite(live) ? live.toFixed(b.decimals) : "";
            var num = parseRwNumber(raw);
            if (input.value !== raw) input.value = raw;
            input.readOnly = d.writing;
            input.setAttribute("aria-invalid", String(d.invalid));
            input.parentNode.classList.toggle("is-invalid", d.invalid);
            if (d.invalid) {
                var msg = tr("rwOutOfRange", { min: b.min, max: b.max }) + " " + getRegUnitDisplay(reg) + " · " + tr("rwStep", { step: b.step });
                input.setAttribute("data-err-msg", msg);
                input.setAttribute("aria-description", msg);
                if (document.activeElement === input) sh().hud.showFor(input, { instant: true });
            } else if (input.hasAttribute("data-err-msg")) {
                input.removeAttribute("data-err-msg");
                input.removeAttribute("aria-description");
                sh().hud.refresh(input);
            }
            target.querySelector('[data-rw-step="-1"]').disabled = d.writing || (b.min !== null && num <= b.min);
            target.querySelector('[data-rw-step="1"]').disabled = d.writing || (b.max !== null && num >= b.max);
        } else if (seg) {
            var idx = Object.keys(reg.enumMap).indexOf(String(value));
            seg.classList.toggle("is-empty-sel", idx < 0);
            seg.classList.toggle("is-draft", d.dirty);
            seg.style.setProperty("--seg-idx", Math.max(0, idx));
            seg.querySelectorAll("[role=radio]").forEach(function (opt, i) {
                opt.classList.toggle("is-selected", i === idx);
                opt.classList.toggle("is-draft", i === idx && d.dirty);
                opt.setAttribute("aria-checked", String(i === idx));
                opt.tabIndex = i === Math.max(0, idx) ? 0 : -1;
                opt.disabled = d.writing;
            });
        } else {
            var btn = target.querySelector("[data-rw-enum-popup]");
            var state = Number.isFinite(value) ? i18n().resolveEnumShortText(reg, value) : { label: "—", tone: "neutral" };
            btn.querySelector(".scd-enum-dot").className = "scd-enum-dot tone-" + state.tone;
            btn.querySelector(".scd-popup-val").textContent = state.label;
            btn.classList.toggle("is-filtered", d.dirty);
            btn.disabled = d.writing;
        }
        var apply = target.querySelector("[data-rw-apply]");
        var label = tr(d.writing ? "rwApplying" : d.verified ? "rwVerified" : "rwApply");
        apply.disabled = !d.dirty || d.writing || d.invalid;
        apply.setAttribute("aria-label", label);
        if (d.dirty && !global.ClivetModbus.getState().isActive) apply.setAttribute("data-apple-hud-raw", tr("rwOfflineHint"));
        else apply.removeAttribute("data-apple-hud-raw");
        apply.querySelector("span").textContent = label;
        target.querySelector("[data-rw-cancel]").disabled = !d.dirty || d.writing;
    }

    function syncRenderedEditors(root) {
        root.querySelectorAll("[data-rw-editor]").forEach(function (editor) {
            syncRwEditorUi(editor.dataset.rwEditor, editor);
        });
    }

    function parseRwNumber(raw) {
        var str = String(raw).trim().replace(",", ".");
        return /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(str) ? Number(str) : NaN;
    }

    function stageNumericDraft(reg, raw) {
        var d = getOrInitDraft(reg);
        if (d.writing || !isRegModuleEnabled(reg)) return;
        var b = getRegNumericBounds(reg);
        var num = parseRwNumber(raw);
        clearTimeout(d.verifiedTimer);
        d.verified = false;
        d.draftVal = raw;
        d.invalid = !Number.isFinite(num) || (b.min !== null && num < b.min) || (b.max !== null && num > b.max) ||
            Math.abs(num / b.step - Math.round(num / b.step)) > 1e-7;
        d.dirty = d.invalid || !Number.isFinite(latestRegVals[reg.id]) || Math.abs(num - latestRegVals[reg.id]) > 1e-7;
        syncRwEditorUi(reg.id);
    }

    function stepNumericDraft(reg, deltaSteps, input) {
        var b = getRegNumericBounds(reg);
        var base = parseRwNumber(input.value);
        if (!Number.isFinite(base)) base = latestRegVals[reg.id];
        if (!Number.isFinite(base)) base = b.min === null ? 0 : Math.max(0, b.min);
        var next = (Math.round(base / b.step) + deltaSteps) * b.step;
        if (b.min !== null) next = Math.max(b.min, next);
        if (b.max !== null) next = Math.min(b.max, next);
        input.value = next.toFixed(b.decimals);
        stageNumericDraft(reg, input.value);
    }

    function stageEnumDraft(reg, rawVal) {
        var d = getOrInitDraft(reg);
        if (d.writing || !isRegModuleEnabled(reg) || !reg.enumMap[rawVal]) return;
        clearTimeout(d.verifiedTimer);
        d.verified = false;
        d.draftVal = Number(rawVal);
        d.dirty = d.draftVal !== latestRegVals[reg.id];
        syncRwEditorUi(reg.id);
    }

    function revertRwDraft(regId) {
        var d = rwDrafts[regId];
        if (!d || d.writing) return;
        clearTimeout(d.armTimer);
        clearTimeout(d.verifiedTimer);
        d.armed = d.dirty = d.invalid = d.verified = false;
        d.draftVal = null;
        syncRwEditorUi(regId);
    }

    // Timers belong to the register, never to a detached row or panel card.
    function resetPulseFeedback(root) {
        root.querySelectorAll("[data-pulse-ctl]").forEach(function (ctl) {
            var id = ctl.dataset.pulseCtl;
            var d = rwDrafts[id];
            if (d && (d.armed || d.verified)) revertRwDraft(id);
        });
    }

    function handlePulseButtonClick(regId) {
        var reg = regById[regId];
        if (!reg || !isRegModuleEnabled(reg)) return;
        var d = getOrInitDraft(reg);
        if (d.writing || d.verified) return;
        if (!global.ClivetModbus.getState().isActive) {
            revertRwDraft(regId);
            global.ClivetModbus.openConnectionModal();
        } else if (d.armed) {
            applyRwDraft(regId);
        } else {
            d.armed = true;
            d.armTimer = setTimeout(function () { revertRwDraft(regId); }, 4000);
            syncRwEditorUi(regId);
        }
    }

    async function applyRwDraft(regId) {
        var reg = regById[regId];
        if (!reg || reg.access !== "RW" || !isRegModuleEnabled(reg)) return;
        var d = getOrInitDraft(reg);
        var pulse = getRwKind(reg) === "pulse";
        if (d.writing || d.invalid || !(pulse ? d.armed : d.dirty)) return;
        if (!global.ClivetModbus.getState().isActive) {
            global.ClivetModbus.openConnectionModal();
            return;
        }

        var target = pulse ? reg.limits.pulseValue : parseRwNumber(d.draftVal);
        if (!Number.isFinite(target)) return;
        clearTimeout(d.armTimer);
        clearTimeout(d.verifiedTimer);
        d.armed = d.verified = false;
        d.writing = true;
        var origin = document.activeElement && document.activeElement.closest("[data-rw-editor]");
        if (origin && origin.dataset.rwEditor === regId && document.activeElement.matches("button")) {
            origin.focus({ preventScroll: true });
        }
        var msg;
        try {
            syncRwEditorUi(regId);
            var result = await global.ClivetModbus.writeRegister(reg, target);
            // The bus emits its snapshot before resolving. Momentary commands may already be reset.
            var rb = result && result.readBack && result.readBack.value;
            if (!result || !result.ok || !Number.isFinite(rb) || (!(pulse && rb === 0) && Math.abs(rb - target) > 1e-7)) {
                throw new Error(tr("rwReadbackMismatch"));
            }
            d.draftVal = null;
            d.dirty = false;
            d.verified = true;
            d.verifiedTimer = setTimeout(function () {
                d.verified = false;
                syncRwEditorUi(regId);
            }, 1800);
            msg = tr("regWriteSuccess") + " (" + (reg.hmiCode || ("R" + reg.addr)) + ")";
            sh().toast.success(msg);
        } catch (err) {
            msg = tr("regWriteFail") + (err && err.message ? " · " + err.message : "");
            sh().toast.error(msg);
        } finally {
            d.writing = false;
            syncRwEditorUi(regId);
            if (origin && document.activeElement === origin) focusRwControl(origin);
        }
        announceCmdStatus(msg);
    }

    /* ========================================================================
     * SHARED APPLE POP-UP LISTBOX (GROUP FILTER & RW ENUM SELECTOR)
     * ======================================================================== */
    function isPopupOpen() {
        return Boolean(activePopup && dom.popupMenu && dom.popupMenu.classList.contains("is-open"));
    }

    function closeActivePopup(restoreFocus) {
        if (!dom.popupMenu) return;
        var prev = activePopup;
        activePopup = null;
        dom.popupMenu.classList.remove("is-open");
        if (dom.popupMenu.contains(document.activeElement)) document.activeElement.blur();
        dom.popupMenu.setAttribute("aria-hidden", "true");
        if (prev && prev.trigger) {
            prev.trigger.setAttribute("aria-expanded", "false");
            if (restoreFocus && prev.trigger.isConnected) {
                prev.trigger.focus({ preventScroll: true });
            }
        }
    }

    function positionPopupMenu(triggerEl) {
        if (!dom.popupMenu || !triggerEl) return;
        var rect = triggerEl.getBoundingClientRect();
        var maxW = Math.min(320, global.innerWidth - 16);
        dom.popupMenu.style.minWidth = Math.min(maxW, Math.max(184, rect.width)) + "px";
        dom.popupMenu.style.left = "8px";
        var menuW = dom.popupMenu.offsetWidth;
        var naturalH = Math.min(dom.popupMenu.scrollHeight + 2, 296);
        var spaceBelow = global.innerHeight - rect.bottom - 14;
        var spaceAbove = rect.top - 14;
        var dropUp = spaceBelow < naturalH && spaceAbove > spaceBelow;
        var availH = Math.min(global.innerHeight - 16, Math.max(44, Math.min(296, dropUp ? spaceAbove : spaceBelow)));
        var left = Math.max(8, Math.min(global.innerWidth - menuW - 8, rect.left));
        var height = Math.min(naturalH, availH);
        var top = Math.max(8, Math.min(global.innerHeight - height - 8, dropUp ? rect.top - height - 6 : rect.bottom + 6));
        dom.popupMenu.classList.toggle("is-dropup", dropUp);
        dom.popupMenu.style.left = Math.round(left) + "px";
        dom.popupMenu.style.top = Math.round(top) + "px";
        dom.popupMenu.style.maxHeight = Math.round(availH) + "px";
    }

    function openPopupMenu(triggerEl, spec) {
        if (!dom.popupMenu || !triggerEl || !spec) return;
        var sameTrigger = activePopup && activePopup.trigger === triggerEl;
        closeActivePopup(false);
        if (sameTrigger) return;

        if (sh() && sh().hud) sh().hud.hide(true);
        activePopup = Object.assign({ trigger: triggerEl }, spec);
        dom.popupMenu.classList.toggle("scd-rw-enum-popup", spec.kind === "enum");
        dom.popupMenu.setAttribute("aria-label", spec.regId ? i18n().resolveRegisterText(regById[spec.regId]).label : tr("regAllGroups"));
        dom.popupMenu.innerHTML = spec.items.map(function (it) {
            var isSel = String(it.val) === String(spec.selectedVal);
            return '<li role="option" tabindex="-1" class="scd-popup-opt' + (isSel ? " is-selected" : "") + '" aria-selected="' + String(isSel) + '" data-popup-val="' + esc(it.val) + '">' +
                '<span class="scd-popup-opt-left">' +
                    (it.isLive ? '<span class="scd-popup-live-dot" aria-hidden="true"></span>' : "") +
                    '<span class="scd-popup-opt-lbl">' + esc(it.label) + "</span>" +
                "</span>" +
                '<span class="scd-popup-opt-right">' +
                    (it.count !== undefined ? ('<span class="scd-popup-opt-count">' + esc(it.count) + "</span>") : "") +
                    ICO_CHECK +
                "</span>" +
            "</li>";
        }).join("");

        triggerEl.setAttribute("aria-expanded", "true");
        dom.popupMenu.setAttribute("aria-hidden", "false");
        positionPopupMenu(triggerEl);
        void dom.popupMenu.offsetWidth;
        dom.popupMenu.classList.add("is-open");

        var focusOpt = dom.popupMenu.querySelector(".scd-popup-opt.is-selected") || dom.popupMenu.querySelector(".scd-popup-opt");
        if (focusOpt) {
            focusOpt.focus({ preventScroll: true });
            if (typeof focusOpt.scrollIntoView === "function") focusOpt.scrollIntoView({ block: "nearest" });
        }
    }

    function openGroupFilterPopup() {
        if (!dom.regGroupBtn || !cfg) return;
        var regs = (cfg.registers || []).filter(isRegModuleEnabled);
        var countsByGroup = Object.create(null);
        for (var i = 0; i < regs.length; i++) {
            var r = regs[i];
            if (regOnlyRw && r.access !== "RW") continue;
            if (regOnlyPinned && !isRegPinned(r.id)) continue;
            countsByGroup[r.group] = (countsByGroup[r.group] || 0) + 1;
        }
        var total = Object.keys(countsByGroup).reduce(function (acc, k) { return acc + countsByGroup[k]; }, 0);
        var items = [{ val: "all", label: tr("regAllGroups"), count: total }];
        var groups = (cfg.groups || []).slice().sort(function (a, b) { return a.order - b.order; });
        for (var g = 0; g < groups.length; g++) {
            var grp = groups[g];
            var c = countsByGroup[grp.id] || 0;
            if (c === 0 && regGroupFilter !== grp.id) continue;
            items.push({ val: grp.id, label: i18n().resolveGroupLabel(grp), count: c });
        }
        openPopupMenu(dom.regGroupBtn, {
            kind: "group",
            selectedVal: regGroupFilter,
            items: items,
            onSelect: function (val) {
                regGroupFilter = val;
                syncRegisterFilters();
                renderRegistersList();
            }
        });
    }

    function openEnumRegPopup(triggerEl, reg) {
        if (!triggerEl || !reg || !reg.enumMap) return;
        var d = getOrInitDraft(reg);
        var liveVal = latestRegVals[reg.id];
        var selected = d.dirty ? d.draftVal : liveVal;
        var keys = Object.keys(reg.enumMap);
        var items = keys.map(function (k) {
            var kv = Number(k);
            return {
                val: k,
                label: i18n().resolveEnumText(reg, kv).label,
                isLive: Number.isFinite(liveVal) && Number(liveVal) === kv
            };
        });
        openPopupMenu(triggerEl, {
            kind: "enum",
            regId: reg.id,
            selectedVal: selected,
            items: items,
            onSelect: function (val) {
                stageEnumDraft(reg, val);
            }
        });
    }

    /* ========================================================================
     * REGISTERS TOOLBAR, W3C ROWS & INLINE QUICK-EDITOR
     * ======================================================================== */
    function togglePinReg(regId, silentToast) {
        var reg = regById[regId];
        if (!reg || reg.access !== "RW") return false;
        var idx = pinnedRwIds.indexOf(regId);
        var pinned = false;
        if (idx === -1) {
            pinnedRwIds.push(regId);
            pinned = true;
            if (tempCmdRegId === regId) tempCmdRegId = null;
        } else {
            pinnedRwIds.splice(idx, 1);
            pinned = false;
        }
        savePinnedRwIds();
        syncRegisterFilters();

        if (dom.regScroll) {
            dom.regScroll.querySelectorAll('[data-reg-pin-toggle="' + regId + '"]').forEach(function (btn) {
                btn.setAttribute("aria-pressed", String(pinned));
                var tip = pinned ? tr("regPinRemove") : tr("regPinAdd");
                btn.setAttribute("aria-label", tip);
                btn.setAttribute("data-apple-hud-raw", tip);
                btn.classList.remove("is-pin-pop");
                if (!sh().util.prefersReducedMotion()) {
                    void btn.offsetWidth;
                    btn.classList.add("is-pin-pop");
                }
                sh().hud.refresh(btn);
                var item = btn.closest(".scd-reg-item");
                if (item) item.classList.toggle("is-pinned", pinned);
            });
            if (activeView === "registers" && regOnlyPinned && !pinned) {
                renderRegistersList();
            }
        }

        syncPinnedCmdCard(reg, pinned);
        syncCmdEdgeTabUI();
        if (!silentToast) {
            var tag = reg.hmiCode || ("R" + reg.addr);
            var msg = (pinned ? tr("regPinAddedToast") : tr("regPinRemovedToast")) + " (" + tag + ")";
            sh().toast.success(msg);
            announceCmdStatus(msg);
        }
        return pinned;
    }

    function syncRegisterFilters() {
        if (!cfg) return;
        var activeRegs = (cfg.registers || []).filter(isRegModuleEnabled);
        var rwTotal = 0;
        var pinnedActive = 0;
        for (var i = 0; i < activeRegs.length; i++) {
            if (activeRegs[i].access === "RW") {
                rwTotal++;
                if (isRegPinned(activeRegs[i].id)) pinnedActive++;
            }
        }

        if (dom.regSearchBox) {
            dom.regSearchBox.classList.toggle("has-value", regSearch.trim().length > 0);
        }
        if (dom.regPillRw) dom.regPillRw.setAttribute("aria-pressed", String(regOnlyRw));
        if (dom.regRwCount) dom.regRwCount.textContent = String(rwTotal);
        if (dom.regPillPinned) dom.regPillPinned.setAttribute("aria-pressed", String(regOnlyPinned));
        if (dom.regPinCount) dom.regPinCount.textContent = String(pinnedActive);

        if (dom.regGroupBtn && dom.regGroupVal) {
            var grpObj = regGroupFilter === "all" ? null : (cfg.groups || []).find(function (g) { return g.id === regGroupFilter; });
            dom.regGroupVal.textContent = grpObj ? i18n().resolveGroupLabel(grpObj) : tr("regAllGroups");
            dom.regGroupBtn.classList.toggle("is-filtered", regGroupFilter !== "all");
        }
        if (dom.regResetBtn) {
            var hasAnyFilter = Boolean(regSearch.trim() || regOnlyRw || regOnlyPinned || regGroupFilter !== "all");
            dom.regResetBtn.classList.toggle("hidden", !hasAnyFilter);
        }
    }

    function resetRegisterFilters() {
        regSearch = "";
        regGroupFilter = "all";
        regOnlyRw = false;
        regOnlyPinned = false;
        if (dom.regSearch) dom.regSearch.value = "";
        closeActivePopup(false);
        syncRegisterFilters();
        renderRegistersList();
    }

    function renderRegistersList(preservePulse) {
        if (!dom.regScroll || !cfg) return;
        if (activePopup && dom.regScroll.contains(activePopup.trigger)) closeActivePopup(false);
        if (preservePulse !== true) resetPulseFeedback(dom.regScroll);
        var q = regSearch.trim().toLowerCase();
        var regs = cfg.registers || [];
        var visiblePool = 0;
        var filtered = [];

        for (var i = 0; i < regs.length; i++) {
            var reg = regs[i];
            if (!isRegModuleEnabled(reg)) continue;
            visiblePool++;
            if (regOnlyRw && reg.access !== "RW") continue;
            if (regOnlyPinned && (reg.access !== "RW" || !isRegPinned(reg.id))) continue;
            if (regGroupFilter !== "all" && reg.group !== regGroupFilter) continue;
            if (q) {
                var txt = i18n().resolveRegisterText(reg);
                var hay = (reg.id + " R" + reg.addr + " " + (reg.hmiCode || "") + " " + txt.label + " " + txt.shortLabel).toLowerCase();
                if (hay.indexOf(q) === -1) continue;
            }
            filtered.push(reg);
        }

        if (dom.regCount) {
            dom.regCount.textContent = tr("regCountFmt", { shown: filtered.length, total: visiblePool });
        }
        if (filtered.length === 0) {
            var emptyTxt = (regOnlyPinned && !q) ? tr("regNoPinnedMatch") : tr("regNoMatch");
            var showReset = Boolean(q || regOnlyRw || regOnlyPinned || regGroupFilter !== "all");
            dom.regScroll.innerHTML =
                '<div class="scd-reg-empty-box">' +
                    "<span>" + esc(emptyTxt) + "</span>" +
                    (showReset ? ('<button type="button" class="hit-44 hig-btn scd-action-tint hig-btn-sm" data-reg-reset-empty="1">' + esc(tr("regResetFilters")) + "</button>") : "") +
                "</div>";
            return;
        }

        var groups = new Map((cfg.groups || []).map(function (group) {
            return [group.id, { label: i18n().resolveGroupLabel(group), rows: [] }];
        }));
        filtered.forEach(function (reg) {
            if (!groups.has(reg.group)) groups.set(reg.group, { label: reg.group, rows: [] });
            groups.get(reg.group).rows.push(reg);
        });

        var html = "";
        groups.forEach(function (group) {
            if (!group.rows.length) return;
            html += '<section><h3 class="scd-reg-group-head"><span>' + esc(group.label) + '</span><span class="scd-reg-group-count">' + group.rows.length + "</span></h3>";
            group.rows.forEach(function (reg) {
                var isRw = reg.access === "RW";
                var isPinned = isRw && isRegPinned(reg.id);
                var fault = activeFaultByRegId[reg.id];
                var label = i18n().resolveRegisterText(reg).label;
                var address = "R" + reg.addr + (reg.wordCount === 2 ? ("–" + (reg.addr + 1)) : "");
                var faultLabel = fault ? (fault.code + " · " + fault.text) : tr("hudFaultActive");

                var itemCls = "scd-reg-item" +
                    (isRw ? " is-rw" : "") +
                    (isPinned ? " is-pinned" : "") +
                    (fault ? " is-fault" : "");

                if (!isRw) {
                    html += '<div class="' + itemCls + '" data-reg-id="' + esc(reg.id) + '">' +
                        '<button type="button" class="scd-reg-ro-row" aria-haspopup="dialog" data-reg-hud-btn="' + esc(reg.id) + '">' +
                            '<span class="scd-reg-info-grid">' +
                                '<span class="scd-reg-code-col">' +
                                    '<span class="scd-reg-addr">' + esc(address) + "</span>" +
                                    (reg.hmiCode ? ('<span class="scd-reg-hmi">' + esc(reg.hmiCode) + "</span>") : "") +
                                "</span>" +
                                '<span class="scd-reg-label-col">' +
                                    '<span class="scd-reg-title-line"><span class="scd-reg-name">' + esc(label) + "</span></span>" +
                                    '<span class="scd-reg-fault" data-reg-fault-txt>' + esc(faultLabel) + "</span>" +
                                "</span>" +
                            "</span>" +
                            '<span class="scd-reg-ro-trail">' +
                                '<span data-reg-val-cell="' + esc(reg.id) + '">' + formatRegValueCell(reg, latestRegVals[reg.id]) + "</span>" +
                                ICO_CHEVRON_RIGHT +
                            "</span>" +
                        "</button>" +
                    "</div>";
                    return;
                }

                var pinTip = isPinned ? tr("regPinRemove") : tr("regPinAdd");
                var unit = getRegUnitDisplay(reg);
                var rightHtml = buildStagedRwControlHtml(reg, "inline") +
                    '<button type="button" class="hit-44 scd-pin-rw-btn" data-reg-pin-toggle="' + esc(reg.id) + '" aria-pressed="' + String(isPinned) + '" aria-label="' + esc(pinTip) + '" data-apple-hud-raw="' + esc(pinTip) + '">' +
                        ICO_PIN +
                    "</button>";

                html += '<div class="' + itemCls + '" data-reg-id="' + esc(reg.id) + '">' +
                    '<div class="scd-reg-row-main">' +
                        '<button type="button" class="scd-reg-info-btn" aria-haspopup="dialog" data-reg-hud-btn="' + esc(reg.id) + '">' +
                            '<span class="scd-reg-code-col">' +
                                '<span class="scd-reg-addr">' + esc(address) + "</span>" +
                                (reg.hmiCode ? ('<span class="scd-reg-hmi">' + esc(reg.hmiCode) + "</span>") : "") +
                                (unit ? '<span class="scd-reg-compact-unit">' + esc(unit) + "</span>" : "") +
                            "</span>" +
                            '<span class="scd-reg-label-col">' +
                                '<span class="scd-reg-title-line">' +
                                    '<span class="scd-reg-name">' + esc(label) + "</span>" +
                                    '<span class="scd-rw-badge">RW</span>' +
                                "</span>" +
                                '<span class="scd-reg-fault" data-reg-fault-txt>' + esc(faultLabel) + "</span>" +
                            "</span>" +
                        "</button>" +
                        '<div class="scd-reg-right-col">' + rightHtml + "</div>" +
                    "</div>" +
                "</div>";
            });
            html += "</section>";
        });
        dom.regScroll.innerHTML = html;
        syncRenderedEditors(dom.regScroll);
    }

    function updateRegisterRowsLive() {
        if (!dom.regScroll) return;
        dom.regScroll.querySelectorAll(".scd-reg-item[data-reg-id]").forEach(function (item) {
            var id = item.getAttribute("data-reg-id");
            var reg = regById[id];
            if (!reg) return;
            var fault = activeFaultByRegId[id];
            if (reg.access !== "RW") item.classList.toggle("is-fault", Boolean(fault));
            var faultEl = item.querySelector("[data-reg-fault-txt]");
            if (faultEl && fault) faultEl.textContent = fault.code + " · " + fault.text;

            if (reg.access === "RW") {
                syncRwEditorUi(id, item.querySelector("[data-rw-editor]"), true);
            } else if (item._lastValue !== latestRegVals[id]) {
                item._lastValue = latestRegVals[id];
                item.querySelector("[data-reg-val-cell]").innerHTML = formatRegValueCell(reg, item._lastValue);
            }
        });
    }

    function updateAlarmTabBadge() {
        var count = activeAlarms.length;
        if (dom.almBadge) {
            var tab = dom.almBadge.closest('[role="tab"]');
            var badgeText = count > 99 ? "99+" : String(count);
            var wasHidden = dom.almBadge.classList.contains("hidden");
            var willHide = count === 0;
            var changed = dom.almBadge.textContent !== badgeText || wasHidden !== willHide;
            if (dom.almBadge.textContent !== badgeText) dom.almBadge.textContent = badgeText;
            dom.almBadge.classList.toggle("hidden", willHide);
            if (tab) {
                if (count > 0) {
                    var countLabel = count === 1 ? tr("alarmsActiveOne") : tr("alarmsActiveFmt", { n: count });
                    tab.setAttribute("aria-label", tr("navAlarms") + " (" + countLabel + ")");
                } else {
                    tab.removeAttribute("aria-label");
                }
            }
            if (changed && dom.navTrack && dom.navPill) {
                var selected = dom.navTrack.querySelector('[aria-selected="true"]');
                if (selected) global.positionScadaIndicator(dom.navTrack, dom.navPill, selected, { instant: true });
            }
        }
    }

    function renderAlarmsView() {
        if (!dom.alarmsScroll || !cfg) return;
        var count = activeAlarms.length;
        if (dom.alarmsHead) {
            dom.alarmsHead.textContent = count === 0
                ? tr("alarmsNoneTitle")
                : (count === 1 ? tr("alarmsActiveOne") : tr("alarmsActiveFmt", { n: count }));
        }
        var isDemo = global.ClivetModbus && global.ClivetModbus.getState().isDemo;
        if (dom.btnDemoAlm) {
            dom.btnDemoAlm.classList.toggle("hidden", !isDemo);
            dom.btnDemoAlm.textContent = count > 0 ? tr("alarmsDemoClear") : tr("alarmsDemoInject");
        }

        var activeHtml = "";
        if (count === 0) {
            activeHtml = '<p class="scd-reg-sub">' + esc(tr("alarmsNoneDesc")) + '</p>';
        } else {
            activeHtml = '<div class="scd-active-alarms-list">' + activeAlarms.map(function (a) {
                var jumpBtn = a.relatedRegId
                    ? ('<button type="button" class="hit-44 hig-btn hig-btn-secondary hig-btn-sm" data-alm-jump="' + esc(a.relatedRegId) + '">' + esc(tr("alarmsJumpReg")) + "</button>")
                    : "";
                return '<div class="scd-alarm-card sev-' + esc(a.severity) + '">' +
                    "<div>" +
                        '<div class="scd-alarm-code">' + esc(a.code + " · " + i18n().resolveSeverityLabel(a.severity)) + "</div>" +
                        '<div class="scd-alarm-desc">' + esc(a.text) + "</div>" +
                        '<div class="scd-alarm-meta">Reg. ' + esc(a.addr) + " · Bit " + esc(a.bit) + "</div>" +
                    "</div>" +
                    jumpBtn +
                "</div>";
            }).join("") + "</div>";
        }

        var bmps = cfg.alarmBitmaps || {};
        var bmpAddrs = Object.keys(bmps).map(Number).sort(function (a, b) { return a - b; });
        var matrixHtml = '<div class="scd-pop-title">' + esc(tr("alarmsBitmapsTitle")) + '</div><div class="scd-bitmaps-grid">' + bmpAddrs.map(function (addr) {
            var bDef = bmps[addr];
            var word = (latestWords[addr] || 0) & 0xFFFF;
            var hex = "0x" + word.toString(16).toUpperCase().padStart(4, "0");
            var cells = "";
            for (var b = 0; b < 16; b++) {
                var meta = bDef.bits && bDef.bits[b];
                var isOn = Boolean(word & (1 << b));
                var tip = meta ? (meta.code + " — " + i18n().resolveAlarmBitText(meta)) : ("Reg. " + addr + " Bit " + b);
                var cls = "scd-bit-cell" + (meta ? " is-mapped" : "") + (isOn ? (" is-active sev-" + (meta ? meta.severity : "warning")) : "");
                cells += '<span class="' + cls + '" data-apple-hud-raw="' + esc(tip) + '">' + b + "</span>";
            }
            return '<div class="scd-bitmap-card">' +
                '<div class="scd-bitmap-top"><span class="scd-bitmap-title" data-hud-if-truncated="1">' + esc(i18n().resolveBitmapTitle(bDef)) + '</span><span class="scd-bitmap-hex">' + esc(hex) + "</span></div>" +
                '<div class="scd-bits-row">' + cells + "</div>" +
            "</div>";
        }).join("") + "</div>";

        dom.alarmsScroll.innerHTML = activeHtml + matrixHtml;
    }

    function syncProfileBtnMeta() {
        if (!dom.profileBtn || !cfg) return;
        var profs = cfg.topologyProfiles || [];
        var active = profs.find(function (p) { return p.id === activeProfileId; });
        var activeName = active
            ? i18n().resolveSimpleI18n(active)
            : (i18n().getLang() === "it" ? "Personalizzato" : "Custom");
        dom.profileBtn.dataset.appleHudRaw = tr("profileTitle") + " · " + activeName;
        dom.profileBtn.setAttribute("aria-label", tr("profileBtn") + " — " + activeName);
    }

    function renderProfilePopover() {
        if (!dom.profilePop || !cfg) return;
        var focusedIndex = Array.from(dom.profilePop.querySelectorAll("button")).indexOf(document.activeElement);
        var profs = cfg.topologyProfiles || [];
        var mods = cfg.optionalModules || [];
        syncProfileBtnMeta();
        var pHtml = profs.map(function (p) {
            return '<button type="button" class="scd-profile-opt' + (p.id === activeProfileId ? " is-active" : "") + '" data-prof-id="' + esc(p.id) + '">' + esc(i18n().resolveSimpleI18n(p)) + "</button>";
        }).join("");
        var mHtml = mods.map(function (m) {
            var on = enabledModules[m.id] !== false;
            return '<div class="scd-mod-row"><span>' + esc(i18n().resolveSimpleI18n(m)) + '</span><button type="button" role="switch" aria-label="' + esc(i18n().resolveSimpleI18n(m)) + '" aria-checked="' + String(on) + '" class="hit-44 clv-hig-switch" data-mod-toggle="' + esc(m.id) + '"><span class="clv-hig-switch-thumb" aria-hidden="true"></span></button></div>';
        }).join("");

        dom.profilePop.innerHTML =
            '<div class="scd-pop-sec"><div class="scd-pop-title">' + esc(tr("profileTitle")) + "</div>" + pHtml + "</div>" +
            '<div class="scd-pop-sec"><div class="scd-pop-title">' + esc(tr("modulesTitle")) + "</div>" + mHtml + "</div>";
        var previousControl = dom.profilePop.querySelectorAll("button")[focusedIndex];
        if (previousControl) previousControl.focus({ preventScroll: true });
    }

    function positionProfilePopover() {
        if (!dom.profileBtn || !dom.profilePop) return;
        var anchor = dom.profileBtn.getBoundingClientRect();
        var popW = dom.profilePop.offsetWidth || 320;
        var left = Math.max(8, Math.min(global.innerWidth - popW - 8, anchor.right - popW));
        var availBelow = Math.max(120, global.innerHeight - anchor.bottom - 14);
        dom.profilePop.style.left = Math.round(left) + "px";
        dom.profilePop.style.top = Math.round(anchor.bottom + 6) + "px";
        dom.profilePop.style.maxHeight = "min(30rem," + Math.round(availBelow) + "px)";
    }

    function toggleProfilePopover(forceClose) {
        if (!dom.profilePop || !dom.profileBtn) return;
        var open = forceClose ? false : !profilePopOpen;
        profilePopOpen = open;
        dom.profileBtn.setAttribute("aria-expanded", String(open));
        dom.profilePop.setAttribute("aria-hidden", String(!open));
        if (open) {
            if (kpiPopOpen) toggleKpiPopover(true);
            renderProfilePopover();
            positionProfilePopover();
            dom.profilePop.classList.add("is-open");
            var firstControl = dom.profilePop.querySelector("button");
            if (firstControl) firstControl.focus({preventScroll:true});
        } else {
            if (dom.profilePop.contains(document.activeElement)) dom.profileBtn.focus({preventScroll:true});
            dom.profilePop.classList.remove("is-open");
        }
    }

    /* ========================================================================
     * NON-BLOCKING RW COMMAND DISPATCHER (INLINE IN REGISTERS / SIDE PANEL)
     * ======================================================================== */
    function focusRwControl(root) {
        var ctrl = root.querySelector(".scd-rw-num-input, [role=radio][tabindex='0']:enabled, [data-rw-enum-popup]:enabled, [data-pulse-exec]:enabled");
        if (ctrl) ctrl.focus({ preventScroll: true });
        return Boolean(ctrl);
    }

    function spotlightRw(root) {
        root.scrollIntoView({ block: "nearest", behavior: sh().util.prefersReducedMotion() ? "auto" : "smooth" });
        root.classList.remove("is-spotlight");
        if (!sh().util.prefersReducedMotion()) {
            void root.offsetWidth;
            root.classList.add("is-spotlight");
        }
        return focusRwControl(root);
    }

    function handleRequestWrite(reg) {
        if (!reg || reg.access !== "RW") return;
        if (global.ClivetScadaSynoptic) global.ClivetScadaSynoptic.hideSmartHud(true);
        if (activeView === "registers" && isRegModuleEnabled(reg)) {
            var selector = '.scd-reg-item[data-reg-id="' + reg.id + '"]';
            if (!dom.regScroll.querySelector(selector)) resetRegisterFilters();
            var item = dom.regScroll.querySelector(selector);
            if (item) {
                if (cmdPanelOpen && !isEffectivelyDocked()) closeCmdPanel(false);
                spotlightRw(item);
                return;
            }
        }
        openCmdPanelForReg(reg);
    }

    function executeRegisterWrite(reg, val) {
        if (!global.ClivetModbus) return;
        var st = global.ClivetModbus.getState();
        if (!st.isActive) {
            global.ClivetModbus.openConnectionModal();
            return;
        }
        global.ClivetModbus.writeRegister(reg, val).then(function () {
            sh().toast.success(tr("regWriteSuccess") + " (" + (reg.hmiCode || ("Reg. " + reg.addr)) + ")");
        }, function (err) {
            sh().toast.error(tr("regWriteFail") + ": " + ((err && err.message) || ""));
        });
    }

    /* ========================================================================
     * LIQUID GLASS EDGE TAB & RW QUICK COMMAND SIDE PANEL (ALL 5 VIEWS)
     * ======================================================================== */
    function getCmdShortcutText() {
        return sh().util.isMacPlatform() ? "⌘J" : "Ctrl+J";
    }

    function canDockCmdPanel() {
        return activeView !== "cockpit" && (dockMql ? dockMql.matches : global.innerWidth >= 1360);
    }

    function isMobileCmdOverlay() {
        return mobilePanelMql ? mobilePanelMql.matches : (global.innerWidth < 640);
    }

    function isEffectivelyDocked() {
        return Boolean(cmdPanelOpen && cmdPanelDocked && canDockCmdPanel());
    }

    function syncCmdPanelTopOffset() {
        if (!dom.topbar) return;
        var rect = dom.topbar.getBoundingClientRect();
        var topPx = Math.max(46, Math.round(rect.bottom || 102)) + "px";
        if (topPx !== lastPanelTop) {
            lastPanelTop = topPx;
            document.documentElement.style.setProperty("--scd-panel-top", topPx);
        }
    }

    function getCmdPanelPendingCount() {
        var panelIds = pinnedRwIds.slice();
        if (tempCmdRegId && panelIds.indexOf(tempCmdRegId) === -1) panelIds.push(tempCmdRegId);
        var count = 0;
        for (var i = 0; i < panelIds.length; i++) {
            var id = panelIds[i];
            var reg = regById[id];
            var d = rwDrafts[id];
            if (reg && getRwKind(reg) !== "pulse" && isRegModuleEnabled(reg) && d && d.dirty) {
                count++;
            }
        }
        return count;
    }

    function syncCmdEdgeTabUI() {
        if (!dom.cmdEdgeTab) return;
        var pinCount = pinnedRwIds.length;
        var pendingCount = getCmdPanelPendingCount();
        var badgeNum = pinCount || pendingCount;
        var pendingTxt = pendingCount === 1
            ? tr("cmdPendingOne")
            : (pendingCount > 1 ? tr("cmdPendingFmt", { n: pendingCount }) : "");
        var statusTxt = pendingTxt || (pinCount > 0 ? tr("cmdPinnedCountFmt", { n: pinCount }) : "");

        dom.cmdEdgeTab.classList.toggle("is-hidden-edge", cmdPanelOpen || kpiPopOpen);
        dom.cmdEdgeTab.classList.toggle("has-pending", pendingCount > 0);
        dom.cmdEdgeTab.setAttribute("aria-expanded", String(cmdPanelOpen));
        dom.cmdEdgeTab.setAttribute("aria-keyshortcuts", sh().util.isMacPlatform() ? "Meta+J" : "Control+J");

        var kbd = sh().util.isPrimaryTouchDevice() ? "" : (" (" + getCmdShortcutText() + ")");
        dom.cmdEdgeTab.setAttribute("aria-label", tr("cmdPanelTitle") + (statusTxt ? (" · " + statusTxt) : "") + kbd);

        if (dom.edgeCount) {
            dom.edgeCount.textContent = String(badgeNum);
            dom.edgeCount.classList.toggle("hidden", badgeNum === 0);
        }
        if (dom.edgeWingStatus) {
            dom.edgeWingStatus.textContent = statusTxt ? ("· " + statusTxt) : "";
            dom.edgeWingStatus.classList.toggle("is-pending", pendingCount > 0);
            dom.edgeWingStatus.classList.toggle("hidden", !statusTxt);
        }
        if (dom.cmdPendingBadge) {
            dom.cmdPendingBadge.textContent = pendingCount > 0 ? tr("cmdPendingBadge", { n: pendingCount }) : "";
            dom.cmdPendingBadge.classList.toggle("hidden", pendingCount === 0);
        }
    }

    function syncCmdPanelBusStatus() {
        if (!dom.cmdBusBadge || !dom.cmdBusLbl || !global.ClivetModbus) return;
        var st = global.ClivetModbus.getState();
        dom.cmdBusBadge.classList.toggle("is-live", Boolean(st.isConnected));
        dom.cmdBusBadge.classList.toggle("is-demo", Boolean(st.isDemo));
        dom.cmdBusLbl.textContent = st.isConnected ? tr("cmdBusLive") : (st.isDemo ? tr("cmdBusDemo") : tr("cmdBusOffline"));
        Object.keys(rwDrafts).forEach(function (rid) {
            if (rwDrafts[rid] && rwDrafts[rid].dirty) syncRwEditorUi(rid);
        });
    }

    function applyCmdPanelLayoutMode() {
        if (!dom.cmdPanel) return;
        var wasDocked = document.body.classList.contains("scd-cmd-docked");
        var docked = isEffectivelyDocked();
        var mobileOverlay = Boolean(cmdPanelOpen && isMobileCmdOverlay());

        document.body.classList.toggle("scd-cmd-docked", docked);
        dom.cmdPanel.classList.toggle("is-docked", docked);
        dom.cmdPanel.setAttribute("role", mobileOverlay ? "dialog" : "region");
        dom.cmdPanel.setAttribute("aria-modal", String(mobileOverlay));

        if (dom.cmdScrim) {
            dom.cmdScrim.classList.toggle("is-visible", mobileOverlay);
            dom.cmdScrim.setAttribute("aria-hidden", String(!mobileOverlay));
        }
        if (dom.cmdDockBtn) {
            dom.cmdDockBtn.hidden = !canDockCmdPanel();
            dom.cmdDockBtn.setAttribute("aria-pressed", String(docked));
            var dockTip = cmdPanelDocked ? tr("cmdDockDisable") : tr("cmdDockEnable");
            dom.cmdDockBtn.setAttribute("aria-label", dockTip);
            dom.cmdDockBtn.setAttribute("data-apple-hud-raw", dockTip);
        }

        if (wasDocked !== docked) {
            requestAnimationFrame(function () {
                global.dispatchEvent(new Event("resize"));
            });
        }
    }

    function getOptionalModuleLabel(modId) {
        if (!modId || !cfg || !Array.isArray(cfg.optionalModules)) return "";
        var found = cfg.optionalModules.find(function (m) { return m.id === modId; });
        return found ? i18n().resolveSimpleI18n(found) : modId;
    }

    function buildCmdCardHtml(reg, isTemp) {
        var d = getOrInitDraft(reg);
        var modOff = !isRegModuleEnabled(reg);
        var label = i18n().resolveRegisterText(reg).label;
        var address = "R" + reg.addr + (reg.wordCount === 2 ? ("–" + (reg.addr + 1)) : "");
        var fcTag = (reg.wordCount === 2 || reg.fcWrite === 16) ? "FC16" : "FC06";
        var cardCls = "scd-cmd-card" +
            (isTemp ? " is-temp" : "") +
            (d.dirty ? " is-dirty" : "") +
            (d.writing ? " is-writing" : "") +
            (d.verified ? " is-verified" : "") +
            (modOff ? " is-module-disabled" : "");

        var headerBtns = "";
        if (isTemp) {
            headerBtns =
                '<button type="button" class="hit-44 hig-btn scd-action-tint hig-btn-sm" data-cmd-pin-temp="' + esc(reg.id) + '">' + ICO_PIN + "<span>" + esc(tr("cmdPinBtn")) + "</span></button>" +
                '<button type="button" class="hit-44 scd-cmd-icon-btn" data-cmd-dismiss-temp="1" aria-label="' + esc(tr("cmdDismissTemp")) + '" data-apple-hud-raw="' + esc(tr("cmdDismissTemp")) + '">' + ICO_CLOSE + "</button>";
        } else {
            var unpinTip = tr("regPinRemove");
            headerBtns =
                '<button type="button" class="hit-44 scd-pin-rw-btn" data-cmd-unpin="' + esc(reg.id) + '" aria-pressed="true" aria-label="' + esc(unpinTip) + '" data-apple-hud-raw="' + esc(unpinTip) + '">' + ICO_PIN + "</button>";
        }

        var bodyHtml = modOff
            ? ('<div class="scd-cmd-card-meta"><span>' + esc(address) + "</span>" +
                (reg.hmiCode ? ('<span>· ' + esc(reg.hmiCode) + "</span>") : "") +
                "<span>· " + esc(fcTag) + "</span></div>" +
                '<div class="scd-cmd-disabled-note">' + esc(tr("rwModuleDisabled") + (reg.optionalModule ? (" · " + getOptionalModuleLabel(reg.optionalModule)) : "")) + "</div>")
            : buildStagedRwControlHtml(reg, "panel");

        return '<article class="' + cardCls + '" data-cmd-reg-id="' + esc(reg.id) + '">' +
            '<div class="scd-cmd-card-top">' +
                '<h3 class="scd-cmd-card-title">' + esc(label) + "</h3>" +
                '<div class="scd-cmd-card-btns">' + headerBtns + "</div>" +
            "</div>" +
            bodyHtml +
        "</article>";
    }

    // Only the affected card changes on a pin toggle. Other focused controls stay mounted.
    function syncPinnedCmdCard(reg, pinned) {
        var section = dom.cmdBody.querySelector("[data-cmd-pins]");
        var card = dom.cmdBody.querySelector('[data-cmd-reg-id="' + reg.id + '"]');
        if (!pinned && card) resetPulseFeedback(card);
        if (!section || !pinnedRwIds.length) {
            renderCmdPanelBody(true);
            return;
        }
        if (card) {
            if (activePopup && card.contains(activePopup.trigger)) closeActivePopup(false);
            if (card.classList.contains("is-temp")) card.parentNode.remove();
            else card.remove();
        }
        if (pinned) {
            var before = isRegModuleEnabled(reg) && section.querySelector(".is-module-disabled");
            var html = buildCmdCardHtml(reg, false);
            if (before) before.insertAdjacentHTML("beforebegin", html);
            else section.insertAdjacentHTML("beforeend", html);
            syncRenderedEditors(before ? before.previousElementSibling : section.lastElementChild);
        }
        section.querySelector(".scd-reg-group-count").textContent = String(pinnedRwIds.length);
    }

    function renderCmdPanelBody(preservePulse) {
        if (!dom.cmdBody || !cfg) return;
        if (activePopup && dom.cmdBody.contains(activePopup.trigger)) closeActivePopup(false);
        if (preservePulse !== true && cmdPanelOpen) resetPulseFeedback(dom.cmdBody);
        var tempReg = (tempCmdRegId && !isRegPinned(tempCmdRegId)) ? regById[tempCmdRegId] : null;
        if (!tempReg || tempReg.access !== "RW") {
            tempCmdRegId = null;
            tempReg = null;
        }

        var pinnedRegs = [];
        for (var i = 0; i < pinnedRwIds.length; i++) {
            var pr = regById[pinnedRwIds[i]];
            if (pr && pr.access === "RW") pinnedRegs.push(pr);
        }

        if (!tempReg && pinnedRegs.length === 0) {
            dom.cmdBody.innerHTML =
                '<div class="scd-cmd-empty">' +
                    '<div class="scd-cmd-empty-ico" aria-hidden="true">' + ICO_CMD_SWITCH + "</div>" +
                    '<h3 class="scd-cmd-empty-title">' + esc(tr("cmdEmptyTitle")) + "</h3>" +
                    '<p class="scd-cmd-empty-desc">' + esc(tr("cmdEmptyDesc")) + "</p>" +
                    '<button id="scd-cmd-empty-cta" type="button" class="hit-44 hig-btn scd-action-tint" data-cmd-go-registers="1">' + esc(tr("cmdEmptyCta")) + "</button>" +
                "</div>";
            if (dom.cmdFooter) dom.cmdFooter.classList.add("hidden");
            return;
        }

        var html = "";
        if (tempReg) {
            html += '<section class="scd-cmd-section">' +
                '<div class="scd-cmd-section-head"><span>' + esc(tr("cmdTempSection")) + "</span></div>" +
                buildCmdCardHtml(tempReg, true) +
            "</section>";
        }
        if (pinnedRegs.length > 0) {
            var activeFirst = pinnedRegs.filter(isRegModuleEnabled).concat(pinnedRegs.filter(function (r) { return !isRegModuleEnabled(r); }));
            html += '<section class="scd-cmd-section" data-cmd-pins>' +
                '<div class="scd-cmd-section-head"><span>' + esc(tr("cmdPinnedSection")) + '</span><span class="scd-reg-group-count">' + activeFirst.length + "</span></div>" +
                activeFirst.map(function (r) { return buildCmdCardHtml(r, false); }).join("") +
            "</section>";
        }
        dom.cmdBody.innerHTML = html;
        syncRenderedEditors(dom.cmdBody);
        if (dom.cmdFooter) dom.cmdFooter.classList.remove("hidden");
    }

    function updateCmdPanelLive() {
        if (!cmdPanelOpen || !dom.cmdBody) return;
        dom.cmdBody.querySelectorAll(".scd-cmd-card[data-cmd-reg-id]").forEach(function (card) {
            var editor = card.querySelector("[data-rw-editor]");
            var id = card.dataset.cmdRegId;
            if (editor) syncRwEditorUi(id, editor, true);
        });
    }

    function openCmdPanel(opts) {
        if (!dom.cmdPanel) return;
        var options = opts || {};
        if (!cmdPanelOpen) {
            cmdReturnFocus = document.activeElement;
        }
        closeActivePopup(false);
        toggleProfilePopover(true);
        if (kpiPopOpen) toggleKpiPopover(true);
        if (sh() && sh().hud) sh().hud.hide(true);

        cmdPanelOpen = true;
        syncCmdPanelTopOffset();
        syncCmdPanelBusStatus();
        renderCmdPanelBody(true);
        dom.cmdPanel.setAttribute("aria-hidden", "false");
        dom.cmdPanel.classList.add("is-open");
        applyCmdPanelLayoutMode();
        syncCmdEdgeTabUI();

        requestAnimationFrame(function () {
            if (!cmdPanelOpen || !dom.cmdPanel) return;
            var targetCard = options.focusRegId
                ? dom.cmdBody.querySelector('.scd-cmd-card[data-cmd-reg-id="' + options.focusRegId + '"]')
                : null;
            if (targetCard && spotlightRw(targetCard)) return;
            var firstFocus = dom.cmdBody.querySelector("button:not(:disabled), input:not(:disabled)") || dom.cmdCloseBtn;
            if (firstFocus) firstFocus.focus({ preventScroll: true });
        });
    }

    function closeCmdPanel(restoreFocus) {
        if (!cmdPanelOpen || !dom.cmdPanel) return;
        if (isPopupOpen() && activePopup && activePopup.trigger && dom.cmdPanel.contains(activePopup.trigger)) {
            closeActivePopup(false);
        }
        resetPulseFeedback(dom.cmdBody);
        cmdPanelOpen = false;
        dom.cmdPanel.classList.remove("is-open");
        dom.cmdPanel.setAttribute("aria-hidden", "true");
        applyCmdPanelLayoutMode();
        syncCmdEdgeTabUI();

        if (restoreFocus) {
            var prev = cmdReturnFocus;
            cmdReturnFocus = null;
            if (prev && prev !== document.body && prev.getClientRects().length && !dom.cmdPanel.contains(prev)) {
                prev.focus({ preventScroll: true });
            } else if (dom.cmdEdgeTab) {
                dom.cmdEdgeTab.focus({ preventScroll: true });
            }
        } else {
            cmdReturnFocus = null;
        }
    }

    function toggleCmdPanel() {
        if (cmdPanelOpen) closeCmdPanel(true);
        else openCmdPanel();
    }

    function toggleCmdPanelDock() {
        if (!canDockCmdPanel()) return;
        cmdPanelDocked = !cmdPanelDocked;
        var sysId = (cfg && cfg.systemId) || "AR1";
        sh().storage.set("clivet_scada_cmd_dock_" + sysId, cmdPanelDocked ? "1" : "0");
        applyCmdPanelLayoutMode();
    }

    function openCmdPanelForReg(reg) {
        if (!reg || reg.access !== "RW") return;
        var alreadyPinned = isRegPinned(reg.id);
        if (!alreadyPinned) {
            if (tempCmdRegId && tempCmdRegId !== reg.id) {
                var prev = dom.cmdBody.querySelector(".scd-cmd-card.is-temp");
                if (prev) resetPulseFeedback(prev);
            }
            tempCmdRegId = reg.id;
        }
        openCmdPanel({ focusRegId: reg.id });
    }

    function goToRegistersRwPicker() {
        regSearch = "";
        regGroupFilter = "all";
        regOnlyPinned = false;
        regOnlyRw = true;
        if (dom.regSearch) dom.regSearch.value = "";
        if (!isEffectivelyDocked()) {
            closeCmdPanel(false);
        }
        switchView("registers");
        requestAnimationFrame(function () {
            if (dom.regSearch) dom.regSearch.focus({ preventScroll: true });
        });
    }

    /* ========================================================================
     * 5-VIEW NAVIGATION, REPARENTING, LOGGER CAPSULE & CSV REPLAY
     * ======================================================================== */
    function switchView(nextView, instantPill) {
        if (VIEWS.indexOf(nextView) === -1) return;
        if (activeView !== nextView) resetPulseFeedback(document);
        activeView = nextView;
        applyCmdPanelLayoutMode();
        saveView();
        showArchive(false);
        closeActivePopup(false);
        toggleProfilePopover(true);
        if (kpiPopOpen) toggleKpiPopover(true);
        if (global.ClivetScadaSynoptic) global.ClivetScadaSynoptic.hideSmartHud(true);

        for (var i = 0; i < VIEWS.length; i++) {
            var v = VIEWS[i];
            var sec = document.getElementById("scd-view-" + v);
            if (sec) sec.classList.toggle("hidden", v !== activeView);
        }

        if (dom.navTrack) {
            var activeBtn = null;
            dom.navTrack.querySelectorAll("[data-scd-view]").forEach(function (btn) {
                var act = btn.getAttribute("data-scd-view") === activeView;
                btn.setAttribute("aria-selected", String(act));
                btn.setAttribute("tabindex", act ? "0" : "-1");
                if (act) activeBtn = btn;
            });
            global.positionScadaIndicator(dom.navTrack, dom.navPill, activeBtn, { instant: instantPill === true });
        }

        if (activeView === "cockpit") {
            global.ClivetScadaSynoptic.reparent("scd-cockpit-synoptic-host");
            global.ClivetScadaTrend.reparent("scd-cockpit-trend-host");
            scheduleKpiOverflowSync();
        } else if (activeView === "synoptic") {
            global.ClivetScadaSynoptic.reparent("scd-full-synoptic-host");
        } else if (activeView === "trend") {
            global.ClivetScadaTrend.reparent("scd-full-trend-host");
        } else if (activeView === "registers") {
            syncRegisterFilters();
            renderRegistersList();
        } else if (activeView === "alarms") {
            renderAlarmsView();
        }
    }

    function syncProfileMenuColumnWidth() {
        if (!dom.topbarRight || !dom.menuBtn) return;
        var rect = dom.menuBtn.getBoundingClientRect();
        if (!rect || rect.width <= 0) return;
        var dpr = global.devicePixelRatio || 1;
        var snapped = (Math.round(rect.width * dpr) / dpr) + "px";
        if (snapped !== lastMenuColW) {
            lastMenuColW = snapped;
            dom.topbarRight.style.setProperty("--scd-menu-col-w", snapped);
        }
    }

    function syncTopbarHudHints() {
        var wideVisible = wideActionsMql
            ? wideActionsMql.matches
            : Boolean(global.matchMedia && global.matchMedia("(min-width: 1160px)").matches);
        if (dom.recExportBtn) {
            if (wideVisible) dom.recExportBtn.removeAttribute("data-apple-hud");
            else dom.recExportBtn.setAttribute("data-apple-hud", "recExport");
        }
        if (dom.recOpenBtn) {
            if (wideVisible) dom.recOpenBtn.removeAttribute("data-apple-hud");
            else dom.recOpenBtn.setAttribute("data-apple-hud", "recOpenCsv");
        }
        if (dom.recMeta) {
            var compactMeta = compactMetaMql
                ? compactMetaMql.matches
                : Boolean(global.matchMedia && global.matchMedia("(max-width: 420px)").matches);
            var fullMeta = dom.recMeta.dataset.fullMeta || "";
            if (compactMeta && fullMeta && !dom.recMeta.classList.contains("hidden")) {
                dom.recMeta.setAttribute("data-apple-hud-raw", fullMeta);
            } else {
                dom.recMeta.removeAttribute("data-apple-hud-raw");
            }
        }
    }

    var journal = global.ClivetScadaJournal, boot, restoredView = "cockpit", replayRequest = 0;
    var leaving = false, mounted = false, busMode = "disconnected";

    function saveView() {
        if (journal.state() === "writer" && !global.ClivetScadaTrend.isReplayMode()) {
            journal.write([["settings", [cfg.systemId, "view"], activeView]]);
        }
    }

    function startStorage() {
        var logger = global.ClivetScadaLogger, trend = global.ClivetScadaTrend;
        function flush() {
            logger.flushPending();
            trend.persist();
            saveView();
        }
        return journal.init({
            model: cfg.systemId,
            issue: function (key) { sh().toast.error(tr(key)); },
            status: function (state) {
                if (state !== "loading") leaving = false;
                logger.notifyState();
                if (state === "memory" || state === "quota") trend.ready(false);
                if (dom.archivePanel && !dom.archivePanel.hidden) showArchive(false);
            },
            flush: flush,
            hide: function () {
                leaving = true;
                ++replayRequest;
                if (logger.getState().isRecording && journal.writable()) logger.togglePause();
                flush();
                trend.leave();
                if (busMode === "demo") global.ClivetModbus.stopDemo(true);
                else if (busMode === "live" || busMode === "connecting") global.ClivetModbus.disconnect(true);
            },
            restore: async function (owner, initial) {
                await Promise.all([logger.restore(owner, initial), trend.hydrate(owner, initial),
                    journal.read(["settings"], function (tx) {
                        tx.objectStore("settings").get([cfg.systemId, "view"]).onsuccess = function (ev) {
                            if (VIEWS.includes(ev.target.result)) restoredView = ev.target.result;
                        };
                    })]);
            },
            refresh: async function () {
                await Promise.all([logger.refresh(), trend.hydrate(false, false)]);
                logger.notifyState();
            },
            ready: function (owner, initial) {
                logger.ready(owner);
                trend.ready(owner);
                if (mounted && initial && !trend.isReplayMode()) switchView(restoredView, true);
            }
        });
    }

    function showArchive(open) {
        var panel = dom.archivePanel, btn = dom.archiveBtn;
        panel.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
        if (!open) return;
        panel.replaceChildren();
        var box = btn.getBoundingClientRect();
        panel.style.top = Math.round(box.bottom + 8) + "px";
        panel.style.right = Math.max(10, Math.min(innerWidth - panel.offsetWidth - 10, innerWidth - box.right)) + "px";
        var title = document.createElement("strong");
        title.textContent = tr("storageHistory");
        panel.append(title);
        var external = document.createElement("button");
        external.type = "button";
        external.textContent = tr("recOpenCsv") + "…";
        external.onclick = function () {
            showArchive(false);
            dom.csvInput.value = "";
            dom.csvInput.click();
        };
        panel.append(external);
        var logger = global.ClivetScadaLogger;
        logger.list().forEach(function (item) {
            var row = document.createElement("div"), name = document.createElement("span");
            name.textContent = item.name + " · " + (item.rows || tr("storageLegacy"));
            row.append(name);
            var download = document.createElement("button");
            download.type = "button";
            download.textContent = tr("recExport");
            download.onclick = function () { logger.exportCsv(item.id); };
            row.append(download);
            if (item.removable) {
                var remove = document.createElement("button"), timer;
                remove.type = "button";
                remove.textContent = tr("storageArchive");
                remove.onclick = async function () {
                    if (!timer) {
                        remove.textContent = tr("storageRemove");
                        remove.classList.add("is-armed");
                        timer = setTimeout(function () {
                            timer = 0;
                            remove.classList.remove("is-armed");
                            remove.textContent = tr("storageArchive");
                        }, 6000);
                        return;
                    }
                    clearTimeout(timer);
                    remove.disabled = true;
                    await logger.archive(item.id);
                    if (!panel.hidden) showArchive(logger.list().length > 0);
                };
                row.append(remove);
            }
            panel.append(row);
        });
    }

    function syncLoggerCapsuleUI(lst) {
        if (!dom.recBtn || !lst) return;
        dom.recBtn.classList.toggle("is-recording", lst.isRecording);
        dom.recBtn.classList.toggle("is-paused", lst.isPaused);
        dom.recBtn.setAttribute("aria-pressed", String(lst.isActive));
        if (dom.recCapsule) dom.recCapsule.dataset.recState = lst.state || "STOP";
        if (dom.recLbl) {
            var nextLbl = lst.isRecording ? tr("recPause") : (lst.isPaused ? tr("recResume") : tr("recStart"));
            if (dom.recLbl.textContent !== nextLbl) dom.recLbl.textContent = nextLbl;
        }
        if (dom.recMeta) {
            if (dom.recTime && dom.recTime.textContent !== lst.elapsedFormatted) {
                dom.recTime.textContent = lst.elapsedFormatted;
            }
            var rowStr = String(lst.totalRows);
            if (dom.recRows && dom.recRows.textContent !== rowStr) {
                dom.recRows.textContent = rowStr;
            }
            dom.recMeta.dataset.fullMeta = lst.elapsedFormatted + " · " + rowStr;
            dom.recMeta.classList.toggle("hidden", !lst.isActive && !lst.hasData);
        }
        if (dom.recStopBtn) dom.recStopBtn.classList.toggle("hidden", !lst.isActive);
        dom.recBtn.disabled = !lst.canRecord && !(lst.isRecording && journal.writable());
        dom.recStopBtn.disabled = !journal.writable();
        dom.recExportBtn.disabled = !lst.hasData || lst.exporting;
        dom.archiveBtn.disabled = !lst.sessionCount;
        dom.archiveBtn.setAttribute("aria-label", tr("storageHistory"));
        dom.storage.hidden = lst.storage === "writer" || lst.storage === "loading";
        var readOnly = lst.storage === "reader";
        dom.recBtn.setAttribute("aria-label", dom.recLbl.textContent);
        dom.recBtn.title = dom.recLbl.textContent;
        dom.storage.textContent = dom.storage.hidden ? "" : tr(readOnly ? "storageReader" : "storageRam");
        dom.storage.title = dom.storage.hidden ? "" : tr(readOnly ? "storageOther" :
            lst.storage === "quota" ? "storageQuota" : "storageMemory");
        syncTopbarHudHints();
    }

    async function loadCsvFileForReplay(file, name) {
        var request = ++replayRequest;
        if (!file) dom.recOpenBtn.disabled = true;
        try {
            var ds = file ? await global.ClivetScadaLogger.parseCsvFile(file, cfg, name) :
                await global.ClivetScadaLogger.readActiveSessionAsDataset(cfg);
            if (request !== replayRequest) return;
            if (!ds || !global.ClivetScadaTrend.loadReplayDataset(ds)) throw Error("CSV");
            switchView("trend");
        } catch (_) {
            if (request === replayRequest) sh().toast.error(tr("storageReplayFailed"));
        } finally { if (!file) dom.recOpenBtn.disabled = false; }
    }

    /* ========================================================================
     * EVENT WIRING
     * ======================================================================== */
    function bindEvents() {
        dom.navTrack.addEventListener("click", function (e) {
            var btn = e.target.closest("[data-scd-view]");
            if (btn) switchView(btn.getAttribute("data-scd-view"));
        });
        dom.navTrack.addEventListener("keydown", function (e) {
            var currBtn = e.target.closest('[role="tab"][data-scd-view]');
            if (!currBtn || !dom.navTrack.contains(currBtn)) return;
            var tabs = Array.prototype.slice.call(dom.navTrack.querySelectorAll('[role="tab"][data-scd-view]'));
            var idx = tabs.indexOf(currBtn);
            if (idx === -1) return;
            var isRtl = global.getComputedStyle && global.getComputedStyle(dom.navTrack).direction === "rtl";
            var nextIdx = -1;
            if (e.key === "ArrowRight") nextIdx = (idx + (isRtl ? -1 : 1) + tabs.length) % tabs.length;
            else if (e.key === "ArrowLeft") nextIdx = (idx + (isRtl ? 1 : -1) + tabs.length) % tabs.length;
            else if (e.key === "Home") nextIdx = 0;
            else if (e.key === "End") nextIdx = tabs.length - 1;
            if (nextIdx === -1) return;
            e.preventDefault();
            var nextBtn = tabs[nextIdx];
            switchView(nextBtn.getAttribute("data-scd-view"), false);
            nextBtn.focus({ preventScroll: true });
        });
        dom.navTrack.addEventListener("keydown", function (e) {
            var currBtn = e.target.closest('[role="tab"][data-scd-view]');
            if (!currBtn || !dom.navTrack.contains(currBtn)) return;
            var tabs = Array.prototype.slice.call(dom.navTrack.querySelectorAll('[role="tab"][data-scd-view]'));
            var idx = tabs.indexOf(currBtn);
            if (idx === -1) return;
            var isRtl = global.getComputedStyle && global.getComputedStyle(dom.navTrack).direction === "rtl";
            var nextIdx = -1;
            if (e.key === "ArrowRight") nextIdx = (idx + (isRtl ? -1 : 1) + tabs.length) % tabs.length;
            else if (e.key === "ArrowLeft") nextIdx = (idx + (isRtl ? 1 : -1) + tabs.length) % tabs.length;
            else if (e.key === "Home") nextIdx = 0;
            else if (e.key === "End") nextIdx = tabs.length - 1;
            if (nextIdx === -1) return;
            e.preventDefault();
            var nextBtn = tabs[nextIdx];
            switchView(nextBtn.getAttribute("data-scd-view"), false);
            nextBtn.focus({ preventScroll: true });
        });

        /* Logger Capsule */
        dom.archiveBtn.addEventListener("click", function () {
            showArchive(dom.archivePanel.hidden);
            if (!dom.archivePanel.hidden) dom.archivePanel.querySelector("button")?.focus({ preventScroll: true });
        });
        document.addEventListener("pointerdown", function (ev) {
            if (!dom.archivePanel.hidden && !dom.archivePanel.contains(ev.target) && !dom.archiveBtn.contains(ev.target)) showArchive(false);
        }, true);
        document.addEventListener("keydown", function (ev) {
            if (ev.key === "Escape" && !dom.archivePanel.hidden) {
                showArchive(false);
                dom.archiveBtn.focus();
                ev.stopPropagation();
            }
        }, true);
        global.addEventListener("resize", function () { showArchive(false); });
        dom.recBtn.addEventListener("click", async function () {
            var st = global.ClivetScadaLogger.getState();
            if (!st.isActive) {
                var ok = await global.ClivetScadaLogger.startRecording();
                if (ok) sh().toast.success(tr("recStartedToast"));
            } else {
                await global.ClivetScadaLogger.togglePause();
            }
        });
        dom.recStopBtn.addEventListener("click", async function () {
            if (await global.ClivetScadaLogger.stopRecording()) sh().toast.success(tr("recStoppedToast"));
        });
        dom.recExportBtn.addEventListener("click", async function () {
            var ok = await global.ClivetScadaLogger.exportCsv();
            if (ok) sh().toast.success(tr("recExportedToast"));
        });
        dom.recOpenBtn.addEventListener("click", async function () {
            var lst = global.ClivetScadaLogger.getState();
            if (lst.hasData && lst.isActive) return loadCsvFileForReplay();
            if (dom.csvInput) { dom.csvInput.value = ""; dom.csvInput.click(); }
        });
        dom.csvInput.addEventListener("change", function (e) {
            if (e.target.files && e.target.files[0]) loadCsvFileForReplay(e.target.files[0]);
        });

        /* Profile & Optional Modules Popover */
        dom.profileBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            toggleProfilePopover(false);
        });
        dom.profilePop.addEventListener("click", function (e) {
            e.stopPropagation();
            var profBtn = e.target.closest("[data-prof-id]");
            if (profBtn) { applyTopologyProfile(profBtn.getAttribute("data-prof-id")); return; }
            var modSw = e.target.closest("[data-mod-toggle]");
            if (modSw) {
                var mid = modSw.getAttribute("data-mod-toggle");
                enabledModules[mid] = enabledModules[mid] === false;
                activeProfileId = "";
                saveModulesPrefs();
                renderProfilePopover();
            }
        });
        document.addEventListener("click", function (e) {
            if (profilePopOpen) toggleProfilePopover(true);
            if (kpiPopOpen && dom.kpiPop && !dom.kpiPop.contains(e.target) && !(dom.kpiEditBtn && dom.kpiEditBtn.contains(e.target))) {
                toggleKpiPopover(true);
            }
        });

        /* KPI Strip Smart HUD (DRV_* + REG_*), Ribbon Overflow Scroll & Wheel Translation */
        dom.kpiStrip.addEventListener("click", function (e) {
            if (performance.now() < suppressKpiClickUntil) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }
            var emptyBtn = e.target.closest("[data-kpi-open-customizer]");
            if (emptyBtn) {
                e.stopPropagation();
                if (typeof toggleKpiPopover === "function") toggleKpiPopover(false, dom.kpiEditBtn);
                return;
            }
            var card = e.target.closest("[data-kpi-id]");
            if (!card) return;
            e.stopPropagation();
            if (kpiPopOpen && typeof toggleKpiPopover === "function") toggleKpiPopover(true);
            var id = card.getAttribute("data-kpi-id");
            if (id === "DRV_ACTIVE_ALARMS_TOTAL") { switchView("alarms"); return; }
            var drv = drvById[id];
            if (drv) {
                global.ClivetScadaSynoptic.showSmartHud(card, { kind: "drv", id: drv.id, drv: drv });
                return;
            }
            var reg = regById[id];
            if (reg) {
                global.ClivetScadaSynoptic.showSmartHud(card, { kind: "reg", id: reg.id, reg: reg });
            }
        });
        dom.kpiStrip.addEventListener("scroll", function () {
            if (sh() && sh().hud) sh().hud.hide(true);
            scheduleKpiOverflowSync();
        }, { passive: true });
        dom.kpiStrip.addEventListener("wheel", function (e) {
            if (kpiPrefs.layout !== "ribbon") return;
            if (dom.kpiStrip.scrollWidth <= dom.kpiStrip.clientWidth + 2) return;
            if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
            e.preventDefault();
            dom.kpiStrip.scrollLeft += e.deltaY;
            scheduleKpiOverflowSync();
        }, { passive: false });
        if (dom.kpiScrollLeft) {
            dom.kpiScrollLeft.addEventListener("click", function (e) {
                e.stopPropagation();
                var step = Math.max(180, Math.round(dom.kpiStrip.clientWidth * 0.65));
                dom.kpiStrip.scrollBy({ left: -step, behavior: sh().util.prefersReducedMotion() ? "auto" : "smooth" });
            });
        }
        if (dom.kpiScrollRight) {
            dom.kpiScrollRight.addEventListener("click", function (e) {
                e.stopPropagation();
                var step = Math.max(180, Math.round(dom.kpiStrip.clientWidth * 0.65));
                dom.kpiStrip.scrollBy({ left: step, behavior: sh().util.prefersReducedMotion() ? "auto" : "smooth" });
            });
        }

        /* KPI Apple SpringBoard / Safari Tab Bar 120Hz GPU Drag Reorder & Keyboard Reorder */
        function buildKpiLayoutSlots(rectMap) {
            var strip = dom.kpiStrip;
            var cards = Array.prototype.slice.call(strip.querySelectorAll(".scd-kpi-card[data-kpi-id]"));
            var sx = strip.scrollLeft;
            var sy = strip.scrollTop;
            return cards.map(function (c, idx) {
                var r = rectMap ? rectMap.get(c) : c.getBoundingClientRect();
                if (!r) r = c.getBoundingClientRect();
                return {
                    el: c,
                    id: c.getAttribute("data-kpi-id"),
                    idx: idx,
                    left: r.left + sx,
                    right: r.right + sx,
                    top: r.top + sy,
                    bottom: r.bottom + sy,
                    cx: r.left + sx + r.width * 0.5,
                    cy: r.top + sy + r.height * 0.5,
                    width: r.width,
                    height: r.height
                };
            });
        }

        function positionKpiCardGhost(st) {
            if (!st || !st.ghost) return;
            var rawX = st.lastClientX - st.offsetX;
            var rawY = st.lastClientY - st.offsetY;
            var gx = rawX;
            var gy = rawY;
            if (kpiPrefs.layout === "ribbon" && dom.kpiViewport) {
                var vp = dom.kpiViewport.getBoundingClientRect();
                var minGx = Math.max(4, vp.left - 48);
                var maxGx = Math.min(global.innerWidth - st.width - 4, vp.right - st.width + 48);
                gx = Math.max(minGx, Math.min(maxGx, rawX));
                var dy = rawY - st.originY;
                gy = st.originY + (28 * Math.tanh(dy / 72)) - 2;
            } else {
                gx = Math.max(4, Math.min(global.innerWidth - st.width - 4, rawX));
                gy = Math.max(4, Math.min(global.innerHeight - st.height - 4, rawY - 2));
            }
            st.ghostLeft = gx;
            st.ghostRight = gx + st.width;
            st.ghostTop = gy;
            st.ghostCenterX = gx + st.width * 0.5;
            st.ghostCenterY = gy + st.height * 0.5;
            st.ghost.style.transform = "translate3d(" + snapDevicePx(gx) + "px, " + snapDevicePx(gy) + "px, 0)";
        }

        function evaluateKpiCardDragSwap(st) {
            if (!st || !st.active || !st.slots || st.slots.length < 2) return;
            var strip = dom.kpiStrip;
            var px = st.ghostCenterX + strip.scrollLeft;
            var py = st.ghostCenterY + strip.scrollTop;
            var pSlot = null;
            for (var p = 0; p < st.slots.length; p++) {
                if (st.slots[p].el === st.card) { pSlot = st.slots[p]; break; }
            }
            if (!pSlot) return;

            var targetSlot = null;
            var insertAfter = false;
            if (kpiPrefs.layout === "ribbon") {
                for (var i = 0; i < st.slots.length; i++) {
                    var s = st.slots[i];
                    if (s.el === st.card) continue;
                    if (s.idx > pSlot.idx && px > s.cx + 4) {
                        targetSlot = s;
                        insertAfter = true;
                    } else if (s.idx < pSlot.idx && px < s.cx - 4) {
                        targetSlot = s;
                        insertAfter = false;
                        break;
                    }
                }
            } else {
                for (var g = 0; g < st.slots.length; g++) {
                    var gs = st.slots[g];
                    if (gs.el === st.card) continue;
                    if (px >= gs.left + 3 && px <= gs.right - 3 && py >= gs.top + 2 && py <= gs.bottom - 2) {
                        targetSlot = gs;
                        insertAfter = gs.idx > pSlot.idx;
                        break;
                    }
                }
                if (!targetSlot) {
                    var rowSlots = [];
                    for (var r = 0; r < st.slots.length; r++) {
                        var rs = st.slots[r];
                        if (py >= rs.top - 4 && py <= rs.bottom + 4) rowSlots.push(rs);
                    }
                    if (rowSlots.length) {
                        var firstInRow = rowSlots[0];
                        var lastInRow = rowSlots[rowSlots.length - 1];
                        if (px > lastInRow.right && lastInRow.el !== st.card && lastInRow.idx > pSlot.idx) {
                            targetSlot = lastInRow;
                            insertAfter = true;
                        } else if (px < firstInRow.left && firstInRow.el !== st.card && firstInRow.idx < pSlot.idx) {
                            targetSlot = firstInRow;
                            insertAfter = false;
                        }
                    } else {
                        var lastAll = st.slots[st.slots.length - 1];
                        if (py > lastAll.bottom && lastAll.el !== st.card) {
                            targetSlot = lastAll;
                            insertAfter = true;
                        }
                    }
                }
            }

            if (!targetSlot) return;
            var allCards = Array.prototype.slice.call(strip.querySelectorAll(".scd-kpi-card[data-kpi-id]"));
            var before = captureFlipRects(allCards);
            strip.insertBefore(st.card, insertAfter ? targetSlot.el.nextSibling : targetSlot.el);
            var afterMap = playFlipAnimation(strip, before, allCards, st.card, 260);
            st.slots = buildKpiLayoutSlots(afterMap);
        }

        function computeKpiRibbonAutoScrollVelocity(st) {
            if (!st || !st.active || kpiPrefs.layout !== "ribbon" || !dom.kpiViewport) return 0;
            var strip = dom.kpiStrip;
            var maxScroll = strip.scrollWidth - strip.clientWidth;
            if (maxScroll <= 2) return 0;
            var vp = dom.kpiViewport.getBoundingClientRect();
            var edgeTrigger = 30;
            var maxRamp = 64;

            var leftPressure = Math.max((vp.left + edgeTrigger) - st.ghostLeft, (vp.left + 44) - st.lastClientX);
            if (leftPressure > 0 && strip.scrollLeft > 0) {
                var tL = Math.min(1, leftPressure / maxRamp);
                return -(160 + (tL * (0.4 + 0.6 * tL)) * 640);
            }
            var rightPressure = Math.max(st.ghostRight - (vp.right - edgeTrigger), st.lastClientX - (vp.right - 44));
            if (rightPressure > 0 && strip.scrollLeft < maxScroll) {
                var tR = Math.min(1, rightPressure / maxRamp);
                return 160 + (tR * (0.4 + 0.6 * tR)) * 640;
            }
            return 0;
        }

        function ensureKpiEdgeAutoScrollLoop(st) {
            if (!st || !st.active || st.scrollRaf) return;
            if (computeKpiRibbonAutoScrollVelocity(st) === 0) return;
            st.scrollLastTs = performance.now();
            st.scrollRaf = requestAnimationFrame(tickKpiEdgeAutoScroll);
        }

        function tickKpiEdgeAutoScroll(now) {
            if (!kpiCardDrag || !kpiCardDrag.active) return;
            var st = kpiCardDrag;
            st.scrollRaf = 0;
            var vel = computeKpiRibbonAutoScrollVelocity(st);
            if (vel === 0) return;

            var dt = Math.min(0.05, Math.max(0.001, (now - (st.scrollLastTs || now)) / 1000));
            st.scrollLastTs = now;
            var strip = dom.kpiStrip;
            var prevScroll = strip.scrollLeft;
            strip.scrollLeft = prevScroll + vel * dt;
            if (Math.abs(strip.scrollLeft - prevScroll) > 0.05) {
                scheduleKpiOverflowSync();
                evaluateKpiCardDragSwap(st);
                if (computeKpiRibbonAutoScrollVelocity(st) !== 0) {
                    st.scrollRaf = requestAnimationFrame(tickKpiEdgeAutoScroll);
                }
            }
        }

        function finishKpiCardDrag(commit) {
            if (!kpiCardDrag) return;
            var st = kpiCardDrag;
            kpiCardDrag = null;
            if (st.scrollRaf) {
                cancelAnimationFrame(st.scrollRaf);
                st.scrollRaf = 0;
            }
            if (dom.kpiStrip && typeof dom.kpiStrip.hasPointerCapture === "function" && dom.kpiStrip.hasPointerCapture(st.pointerId)) {
                try { dom.kpiStrip.releasePointerCapture(st.pointerId); } catch (err) {}
            }
            if (!st.active) return;
            suppressKpiClickUntil = performance.now() + 260;

            var strip = dom.kpiStrip;
            if (!commit) {
                var curCards = Array.prototype.slice.call(strip.querySelectorAll(".scd-kpi-card[data-kpi-id]"));
                var beforeRestore = captureFlipRects(curCards);
                var withoutCard = curCards.filter(function (c) { return c !== st.card; });
                var refNode = withoutCard[st.initialIndex] || null;
                strip.insertBefore(st.card, refNode);
                strip.scrollLeft = st.initialScrollLeft;
                playFlipAnimation(strip, beforeRestore, curCards, st.card, 240);
            }

            var didChange = commit ? syncKpiPrefsFromDomOrder() : false;
            var finalCards = Array.prototype.slice.call(strip.querySelectorAll(".scd-kpi-card[data-kpi-id]"));
            var finalIdx = finalCards.indexOf(st.card);

            var destRect = st.card.getBoundingClientRect();
            var completeSettle = function () {
                if (didChange) {
                    var meta = getKpiItemMeta(st.id);
                    if (meta) announceCmdStatus(tr("kpiReorderHint", { label: meta.shortLabel, pos: finalIdx + 1 }));
                    if (kpiPopOpen) {
                        syncKpiPopoverControls();
                        renderKpiPopoverBody(true);
                    }
                }
                scheduleKpiOverflowSync();
            };

            if (sh().util.prefersReducedMotion() || !st.ghost) {
                if (st.ghost && st.ghost.parentNode) st.ghost.parentNode.removeChild(st.ghost);
                st.card.classList.remove("is-drag-placeholder");
                strip.classList.remove("is-reordering");
                document.body.classList.remove("scd-kpi-dragging");
                completeSettle();
                return;
            }

            var ghost = st.ghost;
            ghost.classList.add("is-settling");
            void ghost.offsetWidth;
            ghost.style.transform = "translate3d(" + snapDevicePx(destRect.left) + "px, " + snapDevicePx(destRect.top) + "px, 0)";
            var onEnd = function (ev) {
                if (ev && (ev.target !== ghost || ev.propertyName !== "transform")) return;
                finalizeActiveKpiDrop();
            };
            activeKpiSettle = {
                card: st.card,
                ghost: ghost,
                onEnd: onEnd,
                timer: setTimeout(finalizeActiveKpiDrop, 230),
                onComplete: completeSettle
            };
            ghost.addEventListener("transitionend", onEnd);
        }
        dom._cancelKpiCardDrag = function () { finishKpiCardDrag(false); };

        dom.kpiStrip.addEventListener("pointerdown", function (e) {
            if (!e.isPrimary || e.button !== 0 || e.pointerType === "touch") return;
            var card = e.target.closest(".scd-kpi-card[data-kpi-id]");
            if (!card) return;
            finalizeActiveKpiDrop();
            var cards = Array.prototype.slice.call(dom.kpiStrip.querySelectorAll(".scd-kpi-card[data-kpi-id]"));
            if (cards.length < 2) return;
            kpiCardDrag = {
                id: card.getAttribute("data-kpi-id"),
                card: card,
                initialIndex: cards.indexOf(card),
                initialScrollLeft: dom.kpiStrip.scrollLeft,
                pointerId: e.pointerId,
                startX: e.clientX,
                startY: e.clientY,
                lastClientX: e.clientX,
                lastClientY: e.clientY,
                active: false,
                ghost: null,
                offsetX: 0,
                offsetY: 0,
                originX: 0,
                originY: 0,
                width: 0,
                height: 0,
                ghostLeft: 0,
                ghostRight: 0,
                ghostTop: 0,
                ghostCenterX: 0,
                ghostCenterY: 0,
                slots: null,
                scrollRaf: 0,
                scrollLastTs: 0
            };
        });
        dom.kpiStrip.addEventListener("pointermove", function (e) {
            if (!kpiCardDrag || e.pointerId !== kpiCardDrag.pointerId) return;
            var st = kpiCardDrag;
            st.lastClientX = e.clientX;
            st.lastClientY = e.clientY;
            if (!st.active) {
                if (Math.hypot(e.clientX - st.startX, e.clientY - st.startY) < 6) return;
                st.active = true;
                var rect = st.card.getBoundingClientRect();
                st.width = snapDevicePx(rect.width);
                st.height = snapDevicePx(rect.height);
                st.originX = rect.left;
                st.originY = rect.top;
                st.offsetX = st.startX - rect.left;
                st.offsetY = st.startY - rect.top;
                st.slots = buildKpiLayoutSlots(null);

                var ghost = st.card.cloneNode(true);
                ghost.removeAttribute("id");
                ghost.removeAttribute("role");
                ghost.removeAttribute("data-kpi-id");
                ghost.setAttribute("aria-hidden", "true");
                ghost.tabIndex = -1;
                ghost.classList.add("scd-kpi-drag-ghost");
                ghost.style.width = st.width + "px";
                ghost.style.height = st.height + "px";
                ghost.style.transform = "translate3d(" + snapDevicePx(rect.left) + "px, " + snapDevicePx(rect.top) + "px, 0)";
                document.body.appendChild(ghost);
                st.ghost = ghost;

                st.card.classList.add("is-drag-placeholder");
                dom.kpiStrip.classList.add("is-reordering");
                document.body.classList.add("scd-kpi-dragging");
                try { dom.kpiStrip.setPointerCapture(e.pointerId); } catch (err) {}
                if (sh() && sh().hud) sh().hud.hide(true);
                if (global.ClivetScadaSynoptic) global.ClivetScadaSynoptic.hideSmartHud();
            }
            positionKpiCardGhost(st);
            evaluateKpiCardDragSwap(st);
            ensureKpiEdgeAutoScrollLoop(st);
        });
        dom.kpiStrip.addEventListener("pointerup", function (e) {
            if (kpiCardDrag && e.pointerId === kpiCardDrag.pointerId) finishKpiCardDrag(true);
        });
        dom.kpiStrip.addEventListener("pointercancel", function (e) {
            if (kpiCardDrag && e.pointerId === kpiCardDrag.pointerId) finishKpiCardDrag(false);
        });
        dom.kpiStrip.addEventListener("lostpointercapture", function (e) {
            if (e.target === dom.kpiStrip && kpiCardDrag && kpiCardDrag.active) finishKpiCardDrag(true);
        });
        dom.kpiStrip.addEventListener("keydown", function (e) {
            var card = e.target.closest(".scd-kpi-card[data-kpi-id]");
            if (!card) return;
            var id = card.getAttribute("data-kpi-id");
            if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
                e.preventDefault();
                moveKpiVisibleStep(id, e.key === "ArrowRight" ? 1 : -1);
                return;
            }
            if (!e.altKey && !e.ctrlKey && !e.metaKey && (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End")) {
                var cards = Array.prototype.slice.call(dom.kpiStrip.querySelectorAll(".scd-kpi-card[data-kpi-id]"));
                var idx = cards.indexOf(card);
                if (idx === -1) return;
                var nextIdx = e.key === "Home" ? 0 : (e.key === "End" ? cards.length - 1 : Math.max(0, Math.min(cards.length - 1, idx + (e.key === "ArrowRight" ? 1 : -1))));
                if (nextIdx !== idx && cards[nextIdx]) {
                    e.preventDefault();
                    cards[nextIdx].focus({ preventScroll: true });
                    if (typeof cards[nextIdx].scrollIntoView === "function") {
                        cards[nextIdx].scrollIntoView({ block: "nearest", inline: "nearest" });
                    }
                }
            }
        });

        /* KPI Customizer Trigger, Right-Click Contextmenu & Popover Controls */
        if (dom.kpiEditBtn) {
            dom.kpiEditBtn.addEventListener("click", function (e) {
                e.stopPropagation();
                toggleKpiPopover(false);
            });
        }
        if (dom.kpiShell) {
            dom.kpiShell.addEventListener("contextmenu", function (e) {
                e.preventDefault();
                e.stopPropagation();
                toggleKpiPopover(false, { x: e.clientX, y: e.clientY });
            });
        }
        if (dom.kpiPop) {
            dom.kpiPop.addEventListener("click", function (e) {
                e.stopPropagation();
            });
        }
        if (dom.kpiPopClose) {
            dom.kpiPopClose.addEventListener("click", function () { toggleKpiPopover(true); });
        }
        if (dom.kpiResetBtn) {
            dom.kpiResetBtn.addEventListener("click", resetKpiPrefs);
        }
        if (dom.kpiSearch) {
            dom.kpiSearch.addEventListener("input", function () {
                kpiSearch = dom.kpiSearch.value || "";
                syncKpiPopoverControls();
                renderKpiPopoverBody(false);
            });
        }
        if (dom.kpiSearchClear) {
            dom.kpiSearchClear.addEventListener("click", function () {
                kpiSearch = "";
                if (dom.kpiSearch) {
                    dom.kpiSearch.value = "";
                    dom.kpiSearch.focus({ preventScroll: true });
                }
                syncKpiPopoverControls();
                renderKpiPopoverBody(false);
            });
        }
        if (dom.kpiLayoutSeg) {
            dom.kpiLayoutSeg.addEventListener("click", function (e) {
                var btn = e.target.closest("[data-kpi-layout-opt]");
                if (btn) setKpiLayout(btn.getAttribute("data-kpi-layout-opt"));
            });
        }
        if (dom.kpiPopTabs) {
            dom.kpiPopTabs.addEventListener("click", function (e) {
                var tab = e.target.closest("[data-kpi-tab]");
                if (!tab) return;
                kpiPopTab = tab.getAttribute("data-kpi-tab") || "selected";
                if (kpiSearch.trim()) {
                    kpiSearch = "";
                    if (dom.kpiSearch) dom.kpiSearch.value = "";
                }
                syncKpiPopoverControls();
                renderKpiPopoverBody(false);
            });
        }
        if (dom.kpiPopBody) {
            function syncPopoverSelectedBoundaryBtns(groupEl) {
                if (!groupEl) return;
                var rows = Array.prototype.slice.call(groupEl.querySelectorAll(".scd-kpi-sel-row[data-kpi-sel-id]"));
                for (var i = 0; i < rows.length; i++) {
                    var up = rows[i].querySelector("[data-kpi-move-up]");
                    var dn = rows[i].querySelector("[data-kpi-move-down]");
                    if (up) up.disabled = (i === 0);
                    if (dn) dn.disabled = (i === rows.length - 1);
                }
            }

            function movePopoverSelectedRowWithFlip(rowId, delta) {
                var groupEl = dom.kpiPopBody.querySelector(".scd-kpi-pop-group");
                if (!groupEl) return false;
                var rows = Array.prototype.slice.call(groupEl.querySelectorAll(".scd-kpi-sel-row[data-kpi-sel-id]"));
                var row = groupEl.querySelector('.scd-kpi-sel-row[data-kpi-sel-id="' + rowId + '"]');
                var curIdx = rows.indexOf(row);
                var nextIdx = curIdx + delta;
                if (!row || curIdx === -1 || nextIdx < 0 || nextIdx >= rows.length) return false;

                var before = captureFlipRects(rows);
                var targetRow = rows[nextIdx];
                groupEl.insertBefore(row, delta > 0 ? targetRow.nextSibling : targetRow);
                ensureCustomKpiItems();
                kpiPrefs.items = Array.prototype.slice.call(groupEl.querySelectorAll(".scd-kpi-sel-row[data-kpi-sel-id]")).map(function (r) {
                    return r.getAttribute("data-kpi-sel-id");
                });
                saveKpiPrefs();
                syncPopoverSelectedBoundaryBtns(groupEl);
                playFlipAnimation(groupEl, before, rows, null, 240);
                syncKpiPopoverControls();
                syncKpiStripOrderWithFlip();
                var meta = getKpiItemMeta(rowId);
                if (meta) announceCmdStatus(tr("kpiReorderHint", { label: meta.shortLabel, pos: nextIdx + 1 }));
                return true;
            }

            dom.kpiPopBody.addEventListener("click", function (e) {
                var toggleRow = e.target.closest("[data-kpi-toggle]");
                if (toggleRow) {
                    var tid = toggleRow.getAttribute("data-kpi-toggle");
                    var isNowSelected = toggleKpiItem(tid);
                    toggleRow.classList.toggle("is-selected", isNowSelected);
                    toggleRow.setAttribute("aria-checked", String(isNowSelected));
                    return;
                }
                var upBtn = e.target.closest("[data-kpi-move-up]");
                if (upBtn) {
                    var uid = upBtn.getAttribute("data-kpi-move-up");
                    if (movePopoverSelectedRowWithFlip(uid, -1)) {
                        var nextUp = dom.kpiPopBody.querySelector('[data-kpi-move-up="' + uid + '"]:not(:disabled)') ||
                            dom.kpiPopBody.querySelector('[data-kpi-move-down="' + uid + '"]:not(:disabled)');
                        if (nextUp) nextUp.focus({ preventScroll: true });
                    }
                    return;
                }
                var dnBtn = e.target.closest("[data-kpi-move-down]");
                if (dnBtn) {
                    var did = dnBtn.getAttribute("data-kpi-move-down");
                    if (movePopoverSelectedRowWithFlip(did, 1)) {
                        var nextDn = dom.kpiPopBody.querySelector('[data-kpi-move-down="' + did + '"]:not(:disabled)') ||
                            dom.kpiPopBody.querySelector('[data-kpi-move-up="' + did + '"]:not(:disabled)');
                        if (nextDn) nextDn.focus({ preventScroll: true });
                    }
                    return;
                }
                var rmBtn = e.target.closest("[data-kpi-remove]");
                if (rmBtn) {
                    var rid = rmBtn.getAttribute("data-kpi-remove");
                    var prevRows = Array.prototype.slice.call(dom.kpiPopBody.querySelectorAll("[data-kpi-remove]"));
                    var rmPos = prevRows.indexOf(rmBtn);
                    toggleKpiItem(rid);
                    var nextRemoves = dom.kpiPopBody.querySelectorAll("[data-kpi-remove]");
                    var targetFoc = nextRemoves[Math.min(rmPos, nextRemoves.length - 1)] || dom.kpiSearch;
                    if (targetFoc) targetFoc.focus({ preventScroll: true });
                }
            });

            /* Vertical 120Hz GPU FLIP Drag Reorder in Popover Selected List (Mouse + Touch) */
            function buildKpiListSlots(groupEl, rectMap) {
                var rows = Array.prototype.slice.call(groupEl.querySelectorAll(".scd-kpi-sel-row[data-kpi-sel-id]"));
                var sy = dom.kpiPopBody.scrollTop;
                return rows.map(function (r, idx) {
                    var br = rectMap ? rectMap.get(r) : r.getBoundingClientRect();
                    if (!br) br = r.getBoundingClientRect();
                    return {
                        el: r,
                        id: r.getAttribute("data-kpi-sel-id"),
                        idx: idx,
                        cy: br.top + sy + br.height * 0.5
                    };
                });
            }

            function evaluateKpiListDragSwap(st) {
                if (!st || !st.group || !st.slots || st.slots.length < 2) return;
                var py = st.ghostCenterY + dom.kpiPopBody.scrollTop;
                var pSlot = null;
                for (var p = 0; p < st.slots.length; p++) {
                    if (st.slots[p].el === st.row) { pSlot = st.slots[p]; break; }
                }
                if (!pSlot) return;
                var targetSlot = null;
                var insertAfter = false;
                for (var i = 0; i < st.slots.length; i++) {
                    var s = st.slots[i];
                    if (s.el === st.row) continue;
                    if (s.idx > pSlot.idx && py > s.cy + 3) {
                        targetSlot = s;
                        insertAfter = true;
                    } else if (s.idx < pSlot.idx && py < s.cy - 3) {
                        targetSlot = s;
                        insertAfter = false;
                        break;
                    }
                }
                if (!targetSlot) return;
                var allRows = Array.prototype.slice.call(st.group.querySelectorAll(".scd-kpi-sel-row[data-kpi-sel-id]"));
                var before = captureFlipRects(allRows);
                st.group.insertBefore(st.row, insertAfter ? targetSlot.el.nextSibling : targetSlot.el);
                var afterMap = playFlipAnimation(st.group, before, allRows, st.row, 230);
                st.slots = buildKpiListSlots(st.group, afterMap);
            }

            function computeKpiListAutoScrollVelocity(st) {
                if (!st || !dom.kpiPopBody) return 0;
                var maxScroll = dom.kpiPopBody.scrollHeight - dom.kpiPopBody.clientHeight;
                if (maxScroll <= 2) return 0;
                var br = dom.kpiPopBody.getBoundingClientRect();
                var trigger = 32;
                var ramp = 48;
                var topPressure = Math.max((br.top + trigger) - st.ghostTop, (br.top + 36) - st.lastClientY);
                if (topPressure > 0 && dom.kpiPopBody.scrollTop > 0) {
                    var tU = Math.min(1, topPressure / ramp);
                    return -(130 + (tU * (0.4 + 0.6 * tU)) * 420);
                }
                var botPressure = Math.max(st.ghostBottom - (br.bottom - trigger), st.lastClientY - (br.bottom - 36));
                if (botPressure > 0 && dom.kpiPopBody.scrollTop < maxScroll) {
                    var tD = Math.min(1, botPressure / ramp);
                    return 130 + (tD * (0.4 + 0.6 * tD)) * 420;
                }
                return 0;
            }

            function tickKpiListAutoScroll(now) {
                if (!kpiListDrag) return;
                var st = kpiListDrag;
                st.scrollRaf = 0;
                var vel = computeKpiListAutoScrollVelocity(st);
                if (vel === 0) return;
                var dt = Math.min(0.05, Math.max(0.001, (now - (st.scrollLastTs || now)) / 1000));
                st.scrollLastTs = now;
                var prev = dom.kpiPopBody.scrollTop;
                dom.kpiPopBody.scrollTop = prev + vel * dt;
                if (Math.abs(dom.kpiPopBody.scrollTop - prev) > 0.05) {
                    evaluateKpiListDragSwap(st);
                    if (computeKpiListAutoScrollVelocity(st) !== 0) {
                        st.scrollRaf = requestAnimationFrame(tickKpiListAutoScroll);
                    }
                }
            }

            function ensureKpiListAutoScrollLoop(st) {
                if (!st || st.scrollRaf) return;
                if (computeKpiListAutoScrollVelocity(st) === 0) return;
                st.scrollLastTs = performance.now();
                st.scrollRaf = requestAnimationFrame(tickKpiListAutoScroll);
            }

            function finishKpiListDrag(commit) {
                if (!kpiListDrag) return;
                var st = kpiListDrag;
                kpiListDrag = null;
                if (st.scrollRaf) {
                    cancelAnimationFrame(st.scrollRaf);
                    st.scrollRaf = 0;
                }
                if (dom.kpiPopBody && typeof dom.kpiPopBody.hasPointerCapture === "function" && dom.kpiPopBody.hasPointerCapture(st.pointerId)) {
                    try { dom.kpiPopBody.releasePointerCapture(st.pointerId); } catch (err) {}
                }
                var groupEl = st.group;
                if (!commit && groupEl) {
                    var curRows = Array.prototype.slice.call(groupEl.querySelectorAll(".scd-kpi-sel-row[data-kpi-sel-id]"));
                    var beforeBack = captureFlipRects(curRows);
                    var others = curRows.filter(function (r) { return r !== st.row; });
                    groupEl.insertBefore(st.row, others[st.initialIndex] || null);
                    dom.kpiPopBody.scrollTop = st.initialScrollTop;
                    playFlipAnimation(groupEl, beforeBack, curRows, st.row, 220);
                }

                var didChange = false;
                var finalIdx = st.initialIndex;
                if (commit && groupEl) {
                    var finalIds = Array.prototype.slice.call(groupEl.querySelectorAll(".scd-kpi-sel-row[data-kpi-sel-id]")).map(function (r) {
                        return r.getAttribute("data-kpi-sel-id");
                    });
                    finalIdx = finalIds.indexOf(st.id);
                    ensureCustomKpiItems();
                    for (var i = 0; i < finalIds.length; i++) {
                        if (kpiPrefs.items[i] !== finalIds[i]) { didChange = true; break; }
                    }
                    if (didChange) {
                        kpiPrefs.items = finalIds;
                        saveKpiPrefs();
                        syncPopoverSelectedBoundaryBtns(groupEl);
                        syncKpiPopoverControls();
                        syncKpiStripOrderWithFlip();
                    }
                }

                var onDone = function () {
                    if (didChange) {
                        var meta = getKpiItemMeta(st.id);
                        if (meta) announceCmdStatus(tr("kpiReorderHint", { label: meta.shortLabel, pos: finalIdx + 1 }));
                    }
                };
                var destRect = st.row.getBoundingClientRect();
                if (sh().util.prefersReducedMotion() || !st.ghost) {
                    if (st.ghost && st.ghost.parentNode) st.ghost.parentNode.removeChild(st.ghost);
                    st.row.classList.remove("is-drag-placeholder");
                    if (groupEl) groupEl.classList.remove("is-reordering");
                    document.body.classList.remove("scd-kpi-dragging");
                    onDone();
                    return;
                }

                var ghost = st.ghost;
                ghost.classList.add("is-settling");
                void ghost.offsetWidth;
                ghost.style.transform = "translate3d(" + snapDevicePx(destRect.left) + "px, " + snapDevicePx(destRect.top) + "px, 0)";
                var onEnd = function (ev) {
                    if (ev && (ev.target !== ghost || ev.propertyName !== "transform")) return;
                    finalizeActiveKpiListDrop();
                };
                activeKpiListSettle = {
                    row: st.row,
                    group: groupEl,
                    ghost: ghost,
                    onEnd: onEnd,
                    timer: setTimeout(finalizeActiveKpiListDrop, 220),
                    onComplete: onDone
                };
                ghost.addEventListener("transitionend", onEnd);
            }
            dom._cancelKpiListDrag = function () { finishKpiListDrag(false); };

            dom.kpiPopBody.addEventListener("pointerdown", function (e) {
                var handle = e.target.closest("[data-kpi-drag-handle]");
                if (!handle || !e.isPrimary || e.button !== 0) return;
                var row = handle.closest(".scd-kpi-sel-row[data-kpi-sel-id]");
                var groupEl = row ? row.closest(".scd-kpi-pop-group") : null;
                if (!row || !groupEl) return;
                finalizeActiveKpiListDrop();
                var rows = Array.prototype.slice.call(groupEl.querySelectorAll(".scd-kpi-sel-row[data-kpi-sel-id]"));
                if (rows.length < 2) return;
                e.preventDefault();
                if (sh() && sh().hud) sh().hud.hide(true);

                var rect = row.getBoundingClientRect();
                var ghost = row.cloneNode(true);
                ghost.removeAttribute("data-kpi-sel-id");
                ghost.setAttribute("aria-hidden", "true");
                ghost.classList.add("scd-kpi-sel-ghost");
                ghost.style.width = snapDevicePx(rect.width) + "px";
                ghost.style.height = snapDevicePx(rect.height) + "px";
                ghost.style.transform = "translate3d(" + snapDevicePx(rect.left) + "px, " + snapDevicePx(rect.top - 1) + "px, 0)";
                document.body.appendChild(ghost);

                kpiListDrag = {
                    id: row.getAttribute("data-kpi-sel-id"),
                    row: row,
                    group: groupEl,
                    ghost: ghost,
                    initialIndex: rows.indexOf(row),
                    initialScrollTop: dom.kpiPopBody.scrollTop,
                    pointerId: e.pointerId,
                    originX: rect.left,
                    offsetY: e.clientY - rect.top,
                    height: rect.height,
                    lastClientY: e.clientY,
                    ghostTop: rect.top - 1,
                    ghostBottom: rect.top - 1 + rect.height,
                    ghostCenterY: rect.top - 1 + rect.height * 0.5,
                    slots: buildKpiListSlots(groupEl, null),
                    scrollRaf: 0,
                    scrollLastTs: 0
                };
                row.classList.add("is-drag-placeholder");
                groupEl.classList.add("is-reordering");
                document.body.classList.add("scd-kpi-dragging");
                try { dom.kpiPopBody.setPointerCapture(e.pointerId); } catch (err) {}
            });
            dom.kpiPopBody.addEventListener("pointermove", function (e) {
                if (!kpiListDrag || e.pointerId !== kpiListDrag.pointerId) return;
                var st = kpiListDrag;
                st.lastClientY = e.clientY;
                var bodyRect = dom.kpiPopBody.getBoundingClientRect();
                var gy = Math.max(bodyRect.top - 10, Math.min(bodyRect.bottom - st.height + 10, e.clientY - st.offsetY));
                st.ghostTop = gy;
                st.ghostBottom = gy + st.height;
                st.ghostCenterY = gy + st.height * 0.5;
                st.ghost.style.transform = "translate3d(" + snapDevicePx(st.originX) + "px, " + snapDevicePx(gy) + "px, 0)";
                evaluateKpiListDragSwap(st);
                ensureKpiListAutoScrollLoop(st);
            });
            dom.kpiPopBody.addEventListener("pointerup", function (e) {
                if (kpiListDrag && e.pointerId === kpiListDrag.pointerId) finishKpiListDrag(true);
            });
            dom.kpiPopBody.addEventListener("pointercancel", function (e) {
                if (kpiListDrag && e.pointerId === kpiListDrag.pointerId) finishKpiListDrag(false);
            });
            dom.kpiPopBody.addEventListener("lostpointercapture", function (e) {
                if (e.target === dom.kpiPopBody && kpiListDrag) finishKpiListDrag(true);
            });
        }

        /* Resizable Split Handle */
        var dragOffset = null;
        function setSplit(percent) {
            var value = Math.max(32, Math.min(72, percent)).toFixed(1);
            dom.splitPane.style.setProperty("--scd-split-left", value + "%");
            dom.splitter.setAttribute("aria-valuenow", value);
        }
        function saveSplit() {
            sh().storage.set("clivet_scada_split_" + cfg.systemId, dom.splitPane.style.getPropertyValue("--scd-split-left"));
        }
        dom.splitter.addEventListener("pointerdown", function (e) {
            if (!e.isPrimary || e.button !== 0) return;
            dragOffset = e.clientX - dom.splitter.getBoundingClientRect().left;
            dom.splitter.classList.add("is-dragging");
            dom.splitter.setPointerCapture(e.pointerId);
        });
        dom.splitter.addEventListener("pointermove", function (e) {
            if (dragOffset === null || !dom.splitter.hasPointerCapture(e.pointerId)) return;
            var r = dom.splitPane.getBoundingClientRect();
            setSplit((e.clientX - r.left - dragOffset) * 100 / Math.max(1, r.width));
        });
        dom.splitter.addEventListener("lostpointercapture", function () {
            dragOffset = null;
            dom.splitter.classList.remove("is-dragging");
            saveSplit();
        });
        dom.splitter.addEventListener("keydown", function (event) {
            var current = Number(dom.splitter.getAttribute("aria-valuenow"));
            var positions = {ArrowLeft:current - 1, ArrowRight:current + 1, Home:32, End:72};
            if (!Object.hasOwn(positions, event.key)) return;
            event.preventDefault();
            setSplit(positions[event.key]);
            saveSplit();
        });

        /* Registers Search, 1-Click Filter Pills, Apple Pop-Up & Inline Staged RW */
        function handleStagedRwClick(e) {
            var stepBtn = e.target.closest("[data-rw-step]");
            if (stepBtn) {
                var sReg = regById[stepBtn.getAttribute("data-rw-id")];
                var dir = Number(stepBtn.getAttribute("data-rw-step")) || 0;
                if (sReg && dir) {
                    var input = stepBtn.parentNode.querySelector("input");
                    stepNumericDraft(sReg, dir * (e.shiftKey ? 10 : 1), input);
                    if (stepBtn.disabled) input.focus({ preventScroll: true });
                }
                return true;
            }
            var enumOpt = e.target.closest("[data-rw-enum-opt]");
            if (enumOpt) {
                var eReg = regById[enumOpt.getAttribute("data-rw-enum-opt")];
                if (eReg) stageEnumDraft(eReg, enumOpt.getAttribute("data-rw-val"));
                enumOpt.focus({ preventScroll: true });
                return true;
            }
            var enumPop = e.target.closest("[data-rw-enum-popup]");
            if (enumPop) {
                e.stopPropagation();
                var pReg = regById[enumPop.getAttribute("data-rw-enum-popup")];
                if (pReg) openEnumRegPopup(enumPop, pReg);
                return true;
            }
            var pulseExec = e.target.closest("[data-pulse-exec]");
            if (pulseExec) {
                e.stopPropagation();
                pulseExec.focus({ preventScroll: true });
                handlePulseButtonClick(pulseExec.getAttribute("data-pulse-exec"));
                return true;
            }
            var cancel = e.target.closest("[data-pulse-cancel], [data-rw-cancel]");
            if (cancel) {
                var editor = cancel.closest("[data-rw-editor]");
                revertRwDraft(editor.dataset.rwEditor);
                focusRwControl(editor);
                return true;
            }
            var applyBtn = e.target.closest("[data-rw-apply]");
            if (applyBtn) {
                applyRwDraft(applyBtn.getAttribute("data-rw-apply"));
                return true;
            }
            return false;
        }

        function handleStagedRwInput(e) {
            var inp = e.target.closest("[data-rw-input]");
            if (!inp) return;
            var reg = regById[inp.getAttribute("data-rw-input")];
            if (reg) stageNumericDraft(reg, inp.value);
        }

        function handleStagedRwKeydown(e) {
            var editor = e.target.closest("[data-rw-editor]");
            if (!editor || e.isComposing) return;
            var id = editor.dataset.rwEditor;
            var d = rwDrafts[id];
            if (e.repeat && e.key === "Enter") { e.preventDefault(); return; }
            if (d.writing) return;
            if (e.target.matches("[data-rw-input]") && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
                e.preventDefault();
                stepNumericDraft(regById[id], (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 10 : 1), e.target);
            } else if (e.target.matches("[role=radio]") && /^Arrow(Left|Right|Up|Down)$/.test(e.key)) {
                e.preventDefault();
                var opts = Array.from(editor.querySelectorAll("[role=radio]"));
                var delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
                var next = opts[(opts.indexOf(e.target) + delta + opts.length) % opts.length];
                stageEnumDraft(regById[id], next.dataset.rwVal);
                next.focus({ preventScroll: true });
            } else if (e.key === "Enter" && d.dirty && e.target.matches("input, [aria-checked=true], [data-rw-enum-popup], [data-rw-step]")) {
                e.preventDefault();
                if (d.invalid) focusRwControl(editor);
                else applyRwDraft(id);
            } else if (e.key === "ArrowDown" && e.target.matches("[data-rw-enum-popup]")) {
                e.preventDefault();
                openEnumRegPopup(e.target, regById[id]);
            }
        }

        document.addEventListener("animationend", function (event) {
            if (event.animationName === "scdPinPop") {
                var pin = event.target.closest(".scd-pin-rw-btn");
                if (pin) pin.classList.remove("is-pin-pop");
            } else if (event.animationName === "scdRowSpotlight" || event.animationName === "scdCardSpotlight") {
                event.target.classList.remove("is-spotlight");
            }
        });

        dom.regSearch.addEventListener("input", function () {
            regSearch = dom.regSearch.value || "";
            syncRegisterFilters();
            renderRegistersList();
        });
        dom.regSearchClear.addEventListener("click", function () {
            regSearch = "";
            dom.regSearch.value = "";
            syncRegisterFilters();
            renderRegistersList();
            dom.regSearch.focus({ preventScroll: true });
        });
        dom.regPillRw.addEventListener("click", function () {
            regOnlyRw = !regOnlyRw;
            syncRegisterFilters();
            renderRegistersList();
        });
        dom.regPillPinned.addEventListener("click", function () {
            regOnlyPinned = !regOnlyPinned;
            syncRegisterFilters();
            renderRegistersList();
        });
        dom.regGroupBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            openGroupFilterPopup();
        });
        dom.regGroupBtn.addEventListener("keydown", function (e) {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                openGroupFilterPopup();
            }
        });
        dom.regResetBtn.addEventListener("click", resetRegisterFilters);

        /* Shared Apple Pop-Up Menu Interactions */
        dom.popupMenu.addEventListener("click", function (e) {
            e.stopPropagation();
            var opt = e.target.closest("[data-popup-val]");
            if (!opt || !activePopup) return;
            var val = opt.getAttribute("data-popup-val");
            var cb = activePopup.onSelect;
            closeActivePopup(true);
            if (typeof cb === "function") cb(val);
        });
        dom.popupMenu.addEventListener("keydown", function (e) {
            if (!isPopupOpen()) return;
            var opts = Array.prototype.slice.call(dom.popupMenu.querySelectorAll("[data-popup-val]"));
            if (!opts.length) return;
            var curr = e.target.closest("[data-popup-val]");
            var idx = opts.indexOf(curr);
            if (e.key === "ArrowDown") {
                e.preventDefault();
                var nxt = opts[(idx + 1) % opts.length];
                if (nxt) { nxt.focus({ preventScroll: true }); nxt.scrollIntoView({ block: "nearest" }); }
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                var prv = opts[(idx - 1 + opts.length) % opts.length];
                if (prv) { prv.focus({ preventScroll: true }); prv.scrollIntoView({ block: "nearest" }); }
            } else if (e.key === "Home") {
                e.preventDefault();
                opts[0].focus({ preventScroll: true });
                opts[0].scrollIntoView({ block: "nearest" });
            } else if (e.key === "End") {
                e.preventDefault();
                opts[opts.length - 1].focus({ preventScroll: true });
                opts[opts.length - 1].scrollIntoView({ block: "nearest" });
            } else if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (curr && activePopup) {
                    var val = curr.getAttribute("data-popup-val");
                    var cb = activePopup.onSelect;
                    closeActivePopup(true);
                    if (typeof cb === "function") cb(val);
                }
            } else if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                closeActivePopup(true);
            } else if (e.key === "Tab") {
                closeActivePopup(true);
            }
        });
        document.addEventListener("pointerdown", function (event) {
            if (isPopupOpen() && !dom.popupMenu.contains(event.target) && !(activePopup && activePopup.trigger && activePopup.trigger.contains(event.target))) {
                closeActivePopup(false);
            }
        });

        document.addEventListener("scroll", function (event) {
            if (activePopup && event.target.contains(activePopup.trigger)) closeActivePopup(true);
        }, { capture: true, passive: true });
        dom.regScroll.addEventListener("click", function (e) {
            if (handleStagedRwClick(e)) return;
            var resetEmpty = e.target.closest("[data-reg-reset-empty]");
            if (resetEmpty) { resetRegisterFilters(); return; }
            var pinBtn = e.target.closest("[data-reg-pin-toggle]");
            if (pinBtn) {
                e.stopPropagation();
                togglePinReg(pinBtn.getAttribute("data-reg-pin-toggle"), false);
                return;
            }
            var hBtn = e.target.closest("[data-reg-hud-btn]");
            if (hBtn) {
                e.stopPropagation();
                var hr = regById[hBtn.getAttribute("data-reg-hud-btn")];
                if (hr) global.ClivetScadaSynoptic.showSmartHud(hBtn, { kind: "reg", id: hr.id, reg: hr });
            }
        });
        dom.regScroll.addEventListener("input", handleStagedRwInput);
        dom.regScroll.addEventListener("keydown", handleStagedRwKeydown);

        /* Alarms View Actions */
        dom.btnResetAlm.addEventListener("click", function () {
            var resetReg = regById.REG_93;
            if (resetReg) executeRegisterWrite(resetReg, 1);
        });
        dom.btnDemoAlm.addEventListener("click", function () {
            if (activeAlarms.length > 0) {
                global.ClivetModbus.clearDemoAlarms();
            } else {
                var sample = DEMO_ALARM_SAMPLES[demoAlarmCursor % DEMO_ALARM_SAMPLES.length];
                demoAlarmCursor++;
                global.ClivetModbus.injectDemoAlarm(sample.addr, sample.bit);
            }
        });
        dom.alarmsScroll.addEventListener("click", function (e) {
            var jBtn = e.target.closest("[data-alm-jump]");
            if (!jBtn) return;
            var rid = jBtn.getAttribute("data-alm-jump");
            var r = regById[rid];
            regGroupFilter = "all";
            regOnlyRw = false;
            regOnlyPinned = false;
            regSearch = r ? String(r.addr) : rid;
            if (dom.regSearch) dom.regSearch.value = regSearch;
            switchView("registers");
        });

        /* Global CSV Drag & Drop */
        document.body.addEventListener("dragenter", function (e) {
            if (!e.dataTransfer || Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") === -1) return;
            e.preventDefault();
            if (document.querySelector(".scd-diagram-panel.is-editing")) return;
            dropCounter++;
            if (dom.dropOverlay) dom.dropOverlay.classList.add("is-visible");
        });
        document.body.addEventListener("dragover", function (e) {
            if (!e.dataTransfer || Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") === -1) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
        });
        document.body.addEventListener("dragleave", function () {
            dropCounter = Math.max(0, dropCounter - 1);
            if (dropCounter === 0 && dom.dropOverlay) dom.dropOverlay.classList.remove("is-visible");
        });
        document.body.addEventListener("drop", function (e) {
            dropCounter = 0;
            if (dom.dropOverlay) dom.dropOverlay.classList.remove("is-visible");
            if (!e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return;
            e.preventDefault();
            var f = e.dataTransfer.files[0];
            if (f && /\.csv$/i.test(f.name || "")) {
                loadCsvFileForReplay(f);
            }
        });

        /* Liquid Glass Edge Tab & RW Quick Command Side Panel Interactions */
        if (dom.cmdEdgeTab) {
            dom.cmdEdgeTab.addEventListener("click", function () { openCmdPanel(); });
        }
        if (dom.cmdScrim) {
            dom.cmdScrim.addEventListener("click", function () { closeCmdPanel(true); });
        }
        if (dom.cmdCloseBtn) {
            dom.cmdCloseBtn.addEventListener("click", function () { closeCmdPanel(true); });
        }
        if (dom.cmdDockBtn) {
            dom.cmdDockBtn.addEventListener("click", toggleCmdPanelDock);
        }
        if (dom.cmdManageBtn) {
            dom.cmdManageBtn.addEventListener("click", goToRegistersRwPicker);
        }
        if (dom.cmdBody) {
            dom.cmdBody.addEventListener("click", function (e) {
                if (handleStagedRwClick(e)) return;
                if (e.target.closest("[data-cmd-go-registers]")) {
                    goToRegistersRwPicker();
                    return;
                }
                var pinTempBtn = e.target.closest("[data-cmd-pin-temp]");
                if (pinTempBtn) {
                    var tid = pinTempBtn.getAttribute("data-cmd-pin-temp");
                    togglePinReg(tid, false);
                    requestAnimationFrame(function () {
                        var card = dom.cmdBody.querySelector('.scd-cmd-card[data-cmd-reg-id="' + tid + '"]');
                        if (card) focusRwControl(card);
                    });
                    return;
                }
                if (e.target.closest("[data-cmd-dismiss-temp]")) {
                    tempCmdRegId = null;
                    renderCmdPanelBody();
                    syncCmdEdgeTabUI();
                    var nextFocus = dom.cmdBody.querySelector("button:not(:disabled), input:not(:disabled)") || dom.cmdCloseBtn;
                    if (nextFocus) nextFocus.focus({ preventScroll: true });
                    return;
                }
                var unpinBtn = e.target.closest("[data-cmd-unpin]");
                if (unpinBtn) {
                    var uid = unpinBtn.getAttribute("data-cmd-unpin");
                    var allUnpins = Array.prototype.slice.call(dom.cmdBody.querySelectorAll("[data-cmd-unpin]"));
                    var prevIdx = allUnpins.indexOf(unpinBtn);
                    togglePinReg(uid, false);
                    requestAnimationFrame(function () {
                        var nextUnpins = dom.cmdBody.querySelectorAll("[data-cmd-unpin]");
                        var targetFocus = nextUnpins[Math.min(prevIdx, nextUnpins.length - 1)] || dom.cmdBody.querySelector("[data-cmd-go-registers]") || dom.cmdCloseBtn;
                        if (targetFocus) targetFocus.focus({ preventScroll: true });
                    });
                }
            });
            dom.cmdBody.addEventListener("input", handleStagedRwInput);
            dom.cmdBody.addEventListener("keydown", handleStagedRwKeydown);
        }

        /* Keyboard Shortcuts (Cmd+J / Ctrl+J, 1..5 views, / & Cmd+F search, 7-level Escape chain) */
        document.addEventListener("keydown", function (e) {
            if (e.defaultPrevented || sh().modal.isOpen() || global.ClivetModbus.isAnyModalOpen()) return;

            var isMac = sh().util.isMacPlatform();
            var isCmdJ = (isMac ? (e.metaKey && !e.ctrlKey) : (e.ctrlKey && !e.metaKey)) && !e.altKey && !e.shiftKey && (e.key.toLowerCase() === "j" || e.code === "KeyJ");
            if (isCmdJ) {
                e.preventDefault();
                toggleCmdPanel();
                return;
            }

            if (cmdPanelOpen && isMobileCmdOverlay() && e.key === "Tab") {
                sh().util.trapFocusInContainer(dom.cmdPanel, e);
                return;
            }

            if (e.key === "Escape") {
                if (isPopupOpen()) { e.preventDefault(); closeActivePopup(true); return; }
                var editor = document.activeElement && document.activeElement.closest("[data-rw-editor]");
                if (editor) {
                    var draft = rwDrafts[editor.dataset.rwEditor];
                    if (draft && (draft.dirty || draft.armed || draft.writing)) {
                        e.preventDefault();
                        if (!draft.writing) {
                            revertRwDraft(editor.dataset.rwEditor);
                            focusRwControl(editor);
                        }
                        return;
                    }
                }
                if (kpiCardDrag && kpiCardDrag.active && dom._cancelKpiCardDrag) { e.preventDefault(); dom._cancelKpiCardDrag(); return; }
                if (kpiListDrag && dom._cancelKpiListDrag) { e.preventDefault(); dom._cancelKpiListDrag(); return; }
                if (profilePopOpen) { e.preventDefault(); toggleProfilePopover(true); return; }
                if (kpiPopOpen) {
                    e.preventDefault();
                    if (document.activeElement === dom.kpiSearch && kpiSearch.trim()) {
                        kpiSearch = "";
                        dom.kpiSearch.value = "";
                        syncKpiPopoverControls();
                        renderKpiPopoverBody(false);
                    } else {
                        toggleKpiPopover(true);
                    }
                    return;
                }
                var hudEl = document.getElementById("scd-smart-hud");
                if (hudEl && hudEl.classList.contains("is-visible")) {
                    e.preventDefault();
                    global.ClivetScadaSynoptic.hideSmartHud(true);
                    return;
                }
                if (cmdPanelOpen && !isEffectivelyDocked()) {
                    e.preventDefault();
                    closeCmdPanel(true);
                }
                return;
            }

            var tag = document.activeElement ? document.activeElement.tagName : "";
            var inField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
            if (!inField && activeView === "registers" && dom.regSearch) {
                var isFindCombo = (isMac ? (e.metaKey && !e.ctrlKey) : (e.ctrlKey && !e.metaKey)) && !e.altKey && !e.shiftKey && (e.key.toLowerCase() === "f" || e.code === "KeyF");
                var isSlash = !e.ctrlKey && !e.metaKey && !e.altKey && e.key === "/";
                if (isFindCombo || isSlash) {
                    e.preventDefault();
                    dom.regSearch.focus({ preventScroll: true });
                    dom.regSearch.select();
                    return;
                }
            }

            if (inField) return;
            if (!e.ctrlKey && !e.metaKey && !e.altKey && /^[1-5]$/.test(e.key)) {
                e.preventDefault();
                switchView(VIEWS[Number(e.key) - 1]);
            }
        });

        if (typeof global.observeScadaIndicator === "function" && dom.navTrack && dom.navPill) {
            global.observeScadaIndicator(dom.navTrack, dom.navPill, function () {
                return dom.navTrack.querySelector('[aria-selected="true"]');
            });
        }

        if (typeof global.matchMedia === "function") {
            wideActionsMql = global.matchMedia("(min-width: 1160px)");
            compactMetaMql = global.matchMedia("(max-width: 420px)");
            dockMql = global.matchMedia("(min-width: 1360px)");
            mobilePanelMql = global.matchMedia("(max-width: 639.98px)");
            var onTopbarMqlChange = function () {
                if (sh() && sh().hud) sh().hud.hide(true);
                syncTopbarHudHints();
                syncCmdPanelTopOffset();
                applyCmdPanelLayoutMode();
                scheduleKpiOverflowSync();
                if (profilePopOpen) positionProfilePopover();
                if (kpiPopOpen) positionKpiPopover();
            };
            [wideActionsMql, compactMetaMql, dockMql, mobilePanelMql].forEach(function (mql) {
                if (!mql) return;
                if (typeof mql.addEventListener === "function") mql.addEventListener("change", onTopbarMqlChange);
                else if (typeof mql.addListener === "function") mql.addListener(onTopbarMqlChange);
            });
        }
        syncTopbarHudHints();
        syncCmdPanelTopOffset();

        syncProfileMenuColumnWidth();
        if (typeof global.ResizeObserver === "function" && (dom.topbar || dom.menuBtn)) {
            var topbarRo = new global.ResizeObserver(function () {
                syncProfileMenuColumnWidth();
                syncCmdPanelTopOffset();
                scheduleKpiOverflowSync();
                if (profilePopOpen) positionProfilePopover();
                if (kpiPopOpen && typeof positionKpiPopover === "function") positionKpiPopover();
                if (isPopupOpen() && activePopup && activePopup.trigger) positionPopupMenu(activePopup.trigger);
            });
            if (dom.topbar) topbarRo.observe(dom.topbar);
            if (dom.menuBtn) topbarRo.observe(dom.menuBtn);
            if (dom.kpiStrip) topbarRo.observe(dom.kpiStrip);
            if (dom.kpiShell) topbarRo.observe(dom.kpiShell);
        }
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(function () {
                syncProfileMenuColumnWidth();
                syncCmdPanelTopOffset();
            });
        }

        function onViewportResize() {
            syncProfileMenuColumnWidth();
            syncCmdPanelTopOffset();
            applyCmdPanelLayoutMode();
            scheduleKpiOverflowSync();
            if (profilePopOpen) positionProfilePopover();
            if (kpiPopOpen) positionKpiPopover();
            if (isPopupOpen()) closeActivePopup(true);
            if (dom.navTrack && dom.navPill) {
                var act = dom.navTrack.querySelector('[aria-selected="true"]');
                global.positionScadaIndicator(dom.navTrack, dom.navPill, act, { instant: true });
            }
        }
        global.addEventListener("resize", onViewportResize, { passive: true });
        global.addEventListener("orientationchange", onViewportResize, { passive: true });
    }

    function syncAllLanguages() {
        closeActivePopup(false);
        updateAlarmTabBadge();
        if (global.ClivetModbus) global.ClivetModbus.syncLanguage();
        if (global.ClivetScadaSynoptic) global.ClivetScadaSynoptic.syncLanguage();
        if (global.ClivetScadaTrend) global.ClivetScadaTrend.syncLanguage();

        var setTxt = function (id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; };
        setTxt("scd-drop-t", tr("dropCsvTitle"));
        setTxt("scd-drop-s", tr("dropCsvSub"));
        setTxt("scd-btn-reset-alm", tr("alarmsResetBtn"));
        if (dom.regSearch) {
            dom.regSearch.placeholder = tr("regSearchPh");
            dom.regSearch.setAttribute("aria-label", tr("regSearchPh"));
        }
        if (dom.kpiSearch) {
            dom.kpiSearch.placeholder = tr("kpiSearchPh");
            dom.kpiSearch.setAttribute("aria-label", tr("kpiSearchPh"));
        }
        if (dom.kpiPopClose) {
            dom.kpiPopClose.setAttribute("aria-label", sh().i18n.t("closePanel"));
        }
        if (dom.splitter) {
            dom.splitter.setAttribute("aria-label", i18n().getLang() === "it" ? "Ridimensiona pannelli" : "Resize panels");
        }
        if (dom.cmdCloseBtn) {
            dom.cmdCloseBtn.setAttribute("aria-label", tr("cmdPanelClose"));
        }

        syncProfileBtnMeta();
        syncProfileMenuColumnWidth();
        syncCmdPanelTopOffset();
        syncLoggerCapsuleUI(global.ClivetScadaLogger.getState());
        renderKpiStrip();
        if (kpiPopOpen) {
            syncKpiPopoverControls();
            renderKpiPopoverBody(true);
            positionKpiPopover();
        }
        syncRegisterFilters();
        if (activeView === "registers") renderRegistersList(true);
        if (activeView === "alarms") renderAlarmsView();
        if (profilePopOpen) renderProfilePopover();

        syncCmdPanelBusStatus();
        applyCmdPanelLayoutMode();
        renderCmdPanelBody(true);
        syncCmdEdgeTabUI();

        if (dom.navTrack && dom.navPill) {
            var act = dom.navTrack.querySelector('[aria-selected="true"]');
            if (act) global.positionScadaIndicator(dom.navTrack, dom.navPill, act, { instant: true });
        }
    }

    function init(config) {
        cfg = config || null;
        if (!cfg || !sh()) return null;

        regById = Object.create(null);
        (cfg.registers || []).forEach(function (r) { regById[r.id] = r; });
        drvById = Object.create(null);
        (cfg.derivedMetrics || []).forEach(function (d) { drvById[d.id] = d; });

        loadModulesPrefs();
        loadRwCmdPrefs();
        loadKpiPrefs();

        sh().init({
            source: "scada-" + cfg.systemId,
            toolId: "live-scada-telemetry",
            backHref: "scada-hub.html",
            appMeta: {
                version: (cfg.meta && cfg.meta.version) || "v1.0.0",
                date: (cfg.meta && cfg.meta.releaseDate) || "2026-12",
                titleKey: "appTitle",
                subtitleKey: "appSubtitle",
                extraSupportInfo: function () { return cfg.meta.title + " · " + cfg.meta.manualReference; }
            },
            toolDict: i18n().getToolDictForShell(),
            autoReveal: false,
            isExternalModalOpen: function () {
                return Boolean(global.ClivetModbus && global.ClivetModbus.isAnyModalOpen());
            },
            onBeforeOpenModal: function () {
                if (kpiPopOpen && typeof toggleKpiPopover === "function") toggleKpiPopover(true);
                if (cmdPanelOpen && isMobileCmdOverlay()) closeCmdPanel(false);
            },
            onStorageChange: syncKpiFromStorageEvent,
            onLangChange: syncAllLanguages,
            onThemeChange: function () {
                if (global.ClivetScadaTrend) global.ClivetScadaTrend.syncTheme();
            },
            onHandoffFile: function (record) {
                if (record && record.blob) {
                    queueMicrotask(function () {
                        boot.then(function () { loadCsvFileForReplay(record.blob, record.name || "Handoff.csv"); });
                    });
                }
            }
        });

        buildAppDom();

        var savedSplit = sh().storage.get("clivet_scada_split_" + cfg.systemId);
        var splitPercent = parseFloat(savedSplit);
        if (Number.isFinite(splitPercent) && dom.splitPane) {
            splitPercent = Math.min(72, Math.max(32, splitPercent));
            dom.splitPane.style.setProperty("--scd-split-left", splitPercent + "%");
            dom.splitter.setAttribute("aria-valuenow", String(splitPercent));
        }

        global.ClivetScadaLogger.init({
            config: cfg,
            onStateChange: syncLoggerCapsuleUI
        });

        global.ClivetScadaTrend.init({
            config: cfg,
            hostEl: "scd-cockpit-trend-host",
            onReplayChange: function (event) {
                if (!event.active) { ++replayRequest; saveView(); }
            }
        });

        global.ClivetScadaSynoptic.init({
            config: cfg,
            hostEl: "scd-cockpit-synoptic-host",
            onRequestWrite: handleRequestWrite
        });
        global.ClivetScadaSynoptic.setEnabledModules(enabledModules);

        boot = startStorage().then(mount);
        return ClivetScadaEngine;
    }

    function mount() {
        mounted = true;
        global.ClivetModbus.init({
            config: cfg,
            headerSlot: "scada-header-slot",
            shouldPollCluster: shouldPollCluster,
            onPollData: handlePollSnapshot,
            onWriteComplete: function () { pendingReadback = null; },
            onSettingsChange: function (settings) { global.ClivetScadaTrend.setPollSettings(settings); },
            onStateChange: function (state) {
                polledClusters.clear();
                busMode = state.mode;
                if (!leaving) global.ClivetScadaTrend.setConnection(state.mode, state.settings);
                if (state.mode !== "live" && state.mode !== "demo") {
                    resetPulseFeedback(document);
                    latestRegVals = {}; latestDrvVals = {}; latestWords = {}; activeFaultByRegId = {}; activeAlarms = [];
                    updateAlarmTabBadge();
                    global.ClivetScadaSynoptic.updateState({}, {}, {}, {});
                    updateKpiStripValues(); updateRegisterRowsLive();
                }
                syncCmdPanelBusStatus();
                updateCmdPanelLive();
                if (activeView === "alarms") renderAlarmsView();
            }
        });

        renderProfilePopover();
        renderKpiStrip();
        syncRegisterFilters();
        bindEvents();
        syncCmdPanelBusStatus();
        renderCmdPanelBody();
        syncCmdEdgeTabUI();
        switchView(restoredView, true);
        sh().reveal();
        return ClivetScadaEngine;
    }

    var ClivetScadaEngine = Object.freeze({
        init: init,
        switchView: switchView
    });

    global.ClivetScadaEngine = ClivetScadaEngine;
})(typeof window !== "undefined" ? window : globalThis);
