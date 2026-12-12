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

    var ICON_PNG = '<svg aria-hidden="true" width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"/></svg>';
    var ICON_REPLAY = '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';

    var cfg = null;
    var onSeriesChange = null;
    var onReplayChange = null;

    /* Data Buffers */
    var livePoints = [];
    var replayDataset = null;
    var isReplay = false;
    var isFrozen = false;
    var frozenSlice = null;

    /* View & Zoom State */
    var layoutMode = "multiaxis"; // "multiaxis" | "lanes"
    var liveRangeSec = 300;       // 60 | 300 | 900 | 3600 | 0 (all)
    var zoomStart = 0;            // 0..1 normalized over active dataset
    var zoomEnd = 1;              // 0..1
    var isLiveFollow = true;

    /* Channels & Unit Axis Spring State */
    var channelCatalog = Object.create(null);
    var trackedIds = [];
    var mutedIds = Object.create(null);
    var unitStates = Object.create(null); // { [unitKey]: { hidden, locked, curMin, curMax, tgtMin, tgtMax, initialized } }

    /* Interaction & Rendering */
    var hoverPos = null;
    var dragSelect = null;
    var miniDrag = null;
    var plotGeom = { x: 56, y: 20, w: 400, h: 200 };
    var springRaf = 0;
    var springLastTs = 0;
    var resizeObserver = null;
    var rootEl = null;
    var dom = {};

    function tr(key, vars) {
        return global.ClivetScadaI18n ? global.ClivetScadaI18n.t(key, vars) : key;
    }

    function esc(str) {
        return (global.ClivetShell && global.ClivetShell.util)
            ? global.ClivetShell.util.escapeHtml(str)
            : String(str || "");
    }

    function prefersReducedMotion() {
        return Boolean(global.ClivetShell && global.ClivetShell.util && global.ClivetShell.util.prefersReducedMotion());
    }

    function isDark() {
        return document.documentElement.classList.contains("dark");
    }

    function getPaletteColor(index) {
        var pal = isDark() ? SERIES_PALETTE_DARK : SERIES_PALETTE;
        return pal[index % pal.length];
    }

    function readCssVar(name, fallback) {
        try {
            var val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
            return val || fallback;
        } catch (e) {
            return fallback;
        }
    }

    /* ========================================================================
     * CHANNEL CATALOG & TRACKING
     * ======================================================================== */
    function rebuildChannelCatalog() {
        channelCatalog = Object.create(null);
        var idx = 0;
        var i18n = global.ClivetScadaI18n;

        if (cfg && Array.isArray(cfg.registers)) {
            for (var r = 0; r < cfg.registers.length; r++) {
                var reg = cfg.registers[r];
                if (reg.isBitmap) continue;
                var txt = i18n ? i18n.resolveRegisterText(reg) : { shortLabel: reg.id, label: reg.id };
                channelCatalog[reg.id] = {
                    id: reg.id,
                    label: txt.shortLabel || txt.label || reg.id,
                    description: txt.desc || txt.label || reg.id,
                    unit: global.ClivetScadaI18n.displayUnit(reg.unit) || "num",
                    decimals: typeof reg.decimals === "number" ? reg.decimals : 1,
                    isEnum: reg.unit === "enu" || reg.unit === "bool" || reg.dataType === "bool",
                    colorIndex: idx++
                };
            }
        }
        if (cfg && Array.isArray(cfg.derivedMetrics)) {
            for (var d = 0; d < cfg.derivedMetrics.length; d++) {
                var dm = cfg.derivedMetrics[d];
                var dtxt = i18n ? i18n.resolveDerivedText(dm) : { shortLabel: dm.id, label: dm.id };
                channelCatalog[dm.id] = {
                    id: dm.id,
                    label: dtxt.shortLabel || dtxt.label || dm.id,
                    description: dtxt.desc || dtxt.label || dm.id,
                    unit: global.ClivetScadaI18n.displayUnit(dm.unit) || "num",
                    decimals: typeof dm.decimals === "number" ? dm.decimals : 1,
                    isEnum: false,
                    colorIndex: idx++
                };
            }
        }
        if (isReplay && replayDataset && Array.isArray(replayDataset.channels)) {
            for (var c = 0; c < replayDataset.channels.length; c++) {
                var rc = replayDataset.channels[c];
                if (!channelCatalog[rc.id]) {
                    channelCatalog[rc.id] = {
                        id: rc.id,
                        label: rc.label || rc.id,
                        unit: global.ClivetScadaI18n.displayUnit(rc.unit) || "num",
                        decimals: typeof rc.decimals === "number" ? rc.decimals : 1,
                        isEnum: Boolean(rc.isBool) || rc.unit === "bool" || rc.unit === "enu",
                        colorIndex: idx++
                    };
                }
            }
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

    function getUnitKey(ch) {
        if (!ch) return "num";
        if (ch.isEnum || ch.unit === "enu") return "STATE";
        var u = String(ch.unit || "").trim();
        return u || "num";
    }

    function ensureUnitState(unitKey) {
        if (!unitStates[unitKey]) {
            unitStates[unitKey] = {
                hidden: false,
                locked: false,
                curMin: 0,
                curMax: 100,
                tgtMin: 0,
                tgtMax: 100,
                initialized: false
            };
        }
        return unitStates[unitKey];
    }

    function getActiveGroups() {
        var map = Object.create(null);
        var order = [];
        for (var i = 0; i < trackedIds.length; i++) {
            var ch = channelCatalog[trackedIds[i]];
            if (!ch) continue;
            var uKey = getUnitKey(ch);
            if (!map[uKey]) {
                ensureUnitState(uKey);
                map[uKey] = { unitKey: uKey, isState: uKey === "STATE", color: getPaletteColor(order.length), channels: [] };
                order.push(map[uKey]);
            }
            map[uKey].channels.push(Object.assign({}, ch, { color: getPaletteColor(ch.colorIndex) }));
        }
        return order;
    }

    /* ========================================================================
     * VISIBLE SAMPLE WINDOW
     * ======================================================================== */
    function getSourcePoints() {
        if (isReplay && replayDataset && replayDataset.points) return replayDataset.points;
        if (isFrozen && frozenSlice) return frozenSlice;
        return livePoints;
    }

    function getVisibleSlice() {
        var pts = getSourcePoints();
        var n = pts.length;
        if (n === 0) return { points: [], startRatio: 0, endRatio: 1, rawCount: 0, totalCount: 0 };

        var sIdx = 0;
        var eIdx = n;

        if (!isReplay && isLiveFollow && liveRangeSec > 0) {
            var cutoffTs = pts[n - 1].ts - (liveRangeSec * 1000);
            var lo = 0;
            var hi = n - 1;
            while (lo < hi) {
                var mid = (lo + hi) >> 1;
                if (pts[mid].ts < cutoffTs) lo = mid + 1;
                else hi = mid;
            }
            sIdx = lo;
            eIdx = n;
            zoomStart = n > 1 ? (sIdx / (n - 1)) : 0;
            zoomEnd = 1;
        } else {
            sIdx = Math.max(0, Math.min(n - 1, Math.floor(zoomStart * n)));
            eIdx = Math.max(sIdx + 1, Math.min(n, Math.ceil(zoomEnd * n)));
        }

        var rawSlice = pts.slice(sIdx, eIdx);
        return { points: rawSlice, firstIndex: sIdx, startRatio: zoomStart, endRatio: zoomEnd, rawCount: rawSlice.length, totalCount: n };
    }

    /* ========================================================================
     * SPRING-DAMPED Y-AXIS BOUNDS (120HZ SMOOTH AUTO-SCALE)
     * ======================================================================== */
    function updateAxisTargets(groups, points) {
        var needsSpring = false;
        var reduced = prefersReducedMotion();

        for (var g = 0; g < groups.length; g++) {
            var grp = groups[g];
            var st = ensureUnitState(grp.unitKey);
            if (st.hidden) continue;

            if (grp.isState) {
                st.tgtMin = -0.15;
                st.tgtMax = 4.3;
                st.curMin = st.tgtMin;
                st.curMax = st.tgtMax;
                st.initialized = true;
                continue;
            }

            if (st.locked && st.initialized) continue;

            var mn = Infinity;
            var mx = -Infinity;
            for (var i = 0; i < points.length; i++) {
                var vals = points[i].values;
                for (var c = 0; c < grp.channels.length; c++) {
                    var cid = grp.channels[c].id;
                    if (mutedIds[cid]) continue;
                    var v = vals[cid];
                    if (v !== null && v !== undefined && Number.isFinite(v)) {
                        if (v < mn) mn = v;
                        if (v > mx) mx = v;
                    }
                }
            }

            if (!Number.isFinite(mn) || !Number.isFinite(mx)) {
                mn = 0; mx = 100;
            } else if (Math.abs(mx - mn) < 0.01) {
                var pad = Math.max(1, Math.abs(mx) * 0.12);
                mn -= pad; mx += pad;
            } else {
                var margin = (mx - mn) * 0.12;
                mn -= margin; mx += margin;
            }

            st.tgtMin = mn;
            st.tgtMax = mx;
            if (!st.initialized || reduced) {
                st.curMin = mn;
                st.curMax = mx;
                st.initialized = true;
            } else if (Math.abs(st.tgtMin - st.curMin) > 0.005 || Math.abs(st.tgtMax - st.curMax) > 0.005) {
                needsSpring = true;
            }
        }
        return needsSpring;
    }

    function stepSpringLoop(now) {
        springRaf = 0;
        if (!springLastTs) springLastTs = now;
        var dt = Math.min(48, Math.max(1, now - springLastTs));
        springLastTs = now;
        var factor = 1 - Math.exp(-0.016 * dt);
        var stillMoving = false;

        var keys = Object.keys(unitStates);
        for (var i = 0; i < keys.length; i++) {
            var st = unitStates[keys[i]];
            if (!st.initialized || st.locked) continue;
            var dMin = st.tgtMin - st.curMin;
            var dMax = st.tgtMax - st.curMax;
            var span = Math.max(1, Math.abs(st.tgtMax - st.tgtMin));
            if (Math.abs(dMin) / span > 0.002 || Math.abs(dMax) / span > 0.002) {
                st.curMin += dMin * factor;
                st.curMax += dMax * factor;
                stillMoving = true;
            } else {
                st.curMin = st.tgtMin;
                st.curMax = st.tgtMax;
            }
        }

        drawMainCanvas(false);
        if (stillMoving) {
            springRaf = requestAnimationFrame(stepSpringLoop);
        } else {
            springLastTs = 0;
        }
    }

    function scheduleSpringIfNeeded(needed) {
        if (needed && !springRaf && !prefersReducedMotion()) {
            springLastTs = 0;
            springRaf = requestAnimationFrame(stepSpringLoop);
        }
    }

    /* ========================================================================
     * RETINA CANVAS & 32PX MINIMAP RENDERING
     * ======================================================================== */
    function formatNum(v) {
        var abs = Math.abs(v);
        if (abs >= 1000) return v.toFixed(0);
        if (abs >= 10) return v.toFixed(1);
        return v.toFixed(2).replace(/\.00$/, ".0");
    }

    function drawMonotone(ctx, segment) {
        var count = segment.length;
        if (!count) return;
        ctx.moveTo(segment[0].x, segment[0].y);
        if (count === 1) return;
        var slopes = [], tangents = [];
        for (var i = 0; i < count-1; i++) {
            var a = segment[i], b = segment[i+1];
            slopes.push((b.y-a.y)/(b.x-a.x));
        }
        tangents[0] = slopes[0];
        for (var j = 1; j < count-1; j++) {
            tangents[j] = slopes[j-1]*slopes[j] <= 0 ? 0 : (slopes[j-1]+slopes[j])/2;
        }
        tangents[count-1] = slopes[count-2];
        for (var k = 0; k < count-1; k++) {
            if (!slopes[k]) { tangents[k] = tangents[k+1] = 0; continue; }
            var norm = Math.hypot(tangents[k]/slopes[k], tangents[k+1]/slopes[k]);
            if (norm > 3) { tangents[k] *= 3/norm; tangents[k+1] *= 3/norm; }
        }
        for (var n = 0; n < count-1; n++) {
            var start = segment[n], end = segment[n+1], third = (end.x-start.x)/3;
            ctx.bezierCurveTo(start.x+third,start.y+tangents[n]*third,end.x-third,end.y-tangents[n+1]*third,end.x,end.y);
        }
    }

    function drawSeriesLine(ctx, points, ch, xForIdx, yForVal, isStep, cursor) {
        ctx.strokeStyle = ctx.fillStyle = ch.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        var segment = [], previous = null;
        for (var i = 0; i < points.length; i++) {
            var v = points[i].values[ch.id], x = xForIdx(i);
            if (!Number.isFinite(v) || (previous && x <= previous.x)) {
                if (!isStep) drawMonotone(ctx,segment);
                segment = []; previous = null;
            }
            if (!Number.isFinite(v)) continue;
            var y = yForVal(v);
            if (isStep) {
                if (previous) { ctx.lineTo(x,previous.y); ctx.lineTo(x,y); }
                else ctx.moveTo(x,y);
            }
            previous = {x:x,y:y};
            if (!isStep) segment.push(previous);
        }
        if (!isStep) drawMonotone(ctx,segment);
        ctx.stroke();
        function dot(index,radius) {
            var value = points[index].values[ch.id];
            if (!Number.isFinite(value)) return;
            ctx.beginPath(); ctx.arc(xForIdx(index),yForVal(value),radius,0,Math.PI*2); ctx.fill();
        }
        if (points.length <= 80) for (var j=0; j<points.length; j++) dot(j,1.8);
        if (cursor >= 0) dot(cursor,4);
    }

    function renderSceneToCtx(ctx, W, H, slice, visibleGroups, isExport) {
        var bg = readCssVar("--scd-canvas-bg", isDark() ? "#121316" : "#FFFFFF");
        var laneBg = readCssVar("--scd-canvas-lane", isDark() ? "#17181C" : "#F8F9FB");
        var gridCol = readCssVar("--scd-grid-line", isDark() ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.065)");
        var axisCol = readCssVar("--scd-axis-text", isDark() ? "#A1A1A6" : "#5C5C61");
        var crossCol = readCssVar("--scd-crosshair", "#007AFF");
        var blueCol = readCssVar("--hig-blue", "#007AFF");

        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        var pts = slice.points;
        if (visibleGroups.length === 0 || pts.length === 0) {
            ctx.fillStyle = axisCol;
            ctx.font = "500 12.5px -apple-system, BlinkMacSystemFont, system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            if (isExport || pts.length) ctx.fillText(visibleGroups.length === 0 ? tr("trendNoSeries") : tr("trendWaiting"), W / 2, H / 2);
            return;
        }

        var padTop = 22;
        var padBottom = 24;
        var ticks = 4;
        var plotX = 52;
        var plotW = Math.max(40, W - 70);
        var plotH = Math.max(40, H - padTop - padBottom);

        function xForIdx(i) {
            var duration = pts[pts.length-1].ts - pts[0].ts;
            return duration > 0 ? plotX + (pts[i].ts-pts[0].ts)/duration*plotW : plotX + plotW/2;
        }

        function cursorIndex() {
            if (isExport || !hoverPos || hoverPos.x < plotX || hoverPos.x > plotX+plotW || hoverPos.y < padTop || hoverPos.y > padTop+plotH) return -1;
            var lo=0, hi=pts.length-1;
            while (lo<hi) { var mid=(lo+hi)>>1; if (xForIdx(mid)<hoverPos.x) lo=mid+1; else hi=mid; }
            return lo && hoverPos.x-xForIdx(lo-1)<xForIdx(lo)-hoverPos.x ? lo-1 : lo;
        }
        if (layoutMode === "multiaxis") {
            var leftGroups = [visibleGroups[0]];
            var rightGroups = visibleGroups.slice(1, 3);
            var colW = 48;
            var padL = Math.max(46, leftGroups.length * colW + 6);
            var padR = Math.max(18, rightGroups.length * colW + 6);
            plotX = padL;
            plotW = Math.max(40, W - padL - padR);

            ctx.strokeStyle = gridCol;
            ctx.lineWidth = 1;
            for (var t = 0; t <= ticks; t++) {
                var gy = Math.round(padTop + (t / ticks) * plotH) + 0.5;
                ctx.beginPath(); ctx.moveTo(plotX, gy); ctx.lineTo(plotX + plotW, gy); ctx.stroke();
            }

            /* Left Y Axis */
            var lg = leftGroups[0];
            var lst = unitStates[lg.unitKey];
            ctx.fillStyle = lg.color;
            ctx.font = "700 10px ui-monospace, SFMono-Regular, monospace";
            ctx.textAlign = "right";
            ctx.textBaseline = "bottom";
            ctx.fillText("[" + lg.unitKey + "]", plotX - 6, padTop - 4);

            ctx.font = "500 10px ui-monospace, SFMono-Regular, monospace";
            ctx.textBaseline = "middle";
            for (var lt = 0; lt <= ticks; lt++) {
                var ly = padTop + (lt / ticks) * plotH;
                var lval = lst.curMax - (lt / ticks) * (lst.curMax - lst.curMin);
                ctx.fillText(formatNum(lval), plotX - 6, ly);
            }

            /* Right Y Axes (up to 2) */
            for (var rgIdx = 0; rgIdx < rightGroups.length; rgIdx++) {
                var rg = rightGroups[rgIdx];
                var rst = unitStates[rg.unitKey];
                var rx = plotX + plotW + rgIdx * colW;
                ctx.fillStyle = rg.color;
                ctx.font = "700 10px ui-monospace, SFMono-Regular, monospace";
                ctx.textAlign = "left";
                ctx.textBaseline = "bottom";
                ctx.fillText("[" + rg.unitKey + "]", rx + 5, padTop - 4);

                ctx.font = "500 10px ui-monospace, SFMono-Regular, monospace";
                ctx.textBaseline = "middle";
                for (var rt = 0; rt <= ticks; rt++) {
                    var ry = padTop + (rt / ticks) * plotH;
                    var rval = rst.curMax - (rt / ticks) * (rst.curMax - rst.curMin);
                    ctx.fillText(formatNum(rval), rx + 5, ry);
                }
            }

            ctx.save();
            ctx.beginPath();
            ctx.rect(plotX, padTop, plotW, plotH);
            ctx.clip();
            for (var g = 0; g < visibleGroups.length; g++) {
                var grp = visibleGroups[g];
                var st = unitStates[grp.unitKey];
                var span = Math.max(0.0001, st.curMax - st.curMin);
                var yFn = (function (minV, sp) {
                    return function (val) { return padTop + plotH - ((val - minV) / sp) * plotH; };
                })(st.curMin, span);
                for (var c = 0; c < grp.channels.length; c++) {
                    if (mutedIds[grp.channels[c].id]) continue;
                    drawSeriesLine(ctx, pts, grp.channels[c], xForIdx, yFn, grp.isState, cursorIndex());
                }
            }
            ctx.restore();
        } else {
            /* Lanes Mode: Dedicated Vertical Lane per Unit Group */
            plotX = 54;
            plotW = Math.max(40, W - 68);
            var gap = 8;
            var laneH = Math.max(38, (plotH - gap * (visibleGroups.length - 1)) / visibleGroups.length);

            for (var li = 0; li < visibleGroups.length; li++) {
                var lGrp = visibleGroups[li];
                var lSt = unitStates[lGrp.unitKey];
                var lTop = padTop + li * (laneH + gap);

                ctx.fillStyle = laneBg;
                ctx.fillRect(plotX, lTop, plotW, laneH);
                ctx.strokeStyle = gridCol;
                ctx.lineWidth = 1;
                ctx.strokeRect(plotX + 0.5, lTop + 0.5, plotW - 1, laneH - 1);

                ctx.fillStyle = lGrp.color;
                ctx.font = "700 10px ui-monospace, SFMono-Regular, monospace";
                ctx.textAlign = "right";
                ctx.textBaseline = "middle";
                ctx.fillText(formatNum(lSt.curMax), plotX - 6, lTop + 7);
                ctx.fillText(formatNum(lSt.curMin), plotX - 6, lTop + laneH - 7);
                ctx.textAlign = "left";
                ctx.fillText("[" + lGrp.unitKey + "]", plotX + 6, lTop + 10);

                var lSpan = Math.max(0.0001, lSt.curMax - lSt.curMin);
                var lYFn = (function (topY, h, minV, sp) {
                    return function (val) { return topY + h - ((val - minV) / sp) * h; };
                })(lTop + 4, Math.max(12, laneH - 8), lSt.curMin, lSpan);

                ctx.save();
                ctx.beginPath();
                ctx.rect(plotX, lTop, plotW, laneH);
                ctx.clip();
                for (var lc = 0; lc < lGrp.channels.length; lc++) {
                    if (mutedIds[lGrp.channels[lc].id]) continue;
                    drawSeriesLine(ctx, pts, lGrp.channels[lc], xForIdx, lYFn, lGrp.isState, cursorIndex());
                }
                ctx.restore();
            }
        }

        /* X-Axis Timestamps */
        ctx.fillStyle = axisCol;
        ctx.font = "500 10px ui-monospace, SFMono-Regular, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        var xSteps = Math.min(5,Math.floor(plotW/72),pts.length-1);
        for (var xi = 0; xi <= xSteps; xi++) {
            var ratio = xSteps ? xi/xSteps : 0;
            var tickTime = pts[0].ts + (pts[pts.length-1].ts-pts[0].ts)*ratio;
            var tick = new Date(tickTime).toLocaleTimeString(undefined,{hour12:false});
            ctx.fillText(tick,plotX + (xSteps ? ratio : 0.5)*plotW,padTop+plotH+6);
        }

        if (isExport) return;

        plotGeom = { x: plotX, y: padTop, w: plotW, h: plotH };

        /* Drag-to-Zoom Selection Overlay */
        if (dragSelect && dragSelect.active) {
            var sx1 = Math.max(plotX, Math.min(plotX + plotW, dragSelect.x0));
            var sx2 = Math.max(plotX, Math.min(plotX + plotW, dragSelect.x1));
            ctx.fillStyle = isDark() ? "rgba(10, 132, 255, 0.22)" : "rgba(0, 122, 255, 0.14)";
            ctx.fillRect(Math.min(sx1, sx2), padTop, Math.abs(sx2 - sx1), plotH);
            ctx.strokeStyle = blueCol;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(Math.min(sx1, sx2), padTop, Math.abs(sx2 - sx1), plotH);
        }

        /* Crosshair + GPU Tooltip */
        var hIdx = cursorIndex();
        if (hIdx >= 0) {
            var hPt = pts[hIdx];
            updateLiveChipValues(hPt.values);
            var cx = Math.round(xForIdx(hIdx)) + 0.5;

            ctx.save();
            ctx.strokeStyle = crossCol;
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(cx, padTop);
            ctx.lineTo(cx, padTop + plotH);
            ctx.stroke();
            ctx.restore();

            ctx.fillStyle = axisCol;
            ctx.font = "500 12px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText([hPt.dateStr, hPt.timeLabel].filter(Boolean).join(" · "), plotX + plotW / 2, 12);
        }
    }

    function drawMinimap() {
        if (!dom.miniCanvas) return;
        var ctx = dom.miniCanvas.getContext("2d");
        var dpr = global.devicePixelRatio || 1;
        var W = dom.miniCanvas.width / dpr;
        var H = dom.miniCanvas.height / dpr;
        if (W <= 0 || H <= 0) return;

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, W, H);

        var pts = getSourcePoints();
        var blue = readCssVar("--hig-blue", "#007AFF");
        var firstCh = null;
        for (var i = 0; i < trackedIds.length; i++) {
            if (!mutedIds[trackedIds[i]] && channelCatalog[trackedIds[i]]) {
                firstCh = channelCatalog[trackedIds[i]];
                break;
            }
        }

        if (pts.length > 1 && firstCh) {
            var step = Math.max(1, Math.floor(pts.length / 220));
            var mn = Infinity, mx = -Infinity;
            var samples = [];
            for (var p = 0; p < pts.length; p += step) {
                var v = pts[p].values[firstCh.id];
                if (v !== null && v !== undefined && Number.isFinite(v)) {
                    if (v < mn) mn = v;
                    if (v > mx) mx = v;
                    samples.push({ x: (p / (pts.length - 1)) * W, v: v });
                }
            }
            if (samples.length > 1 && Number.isFinite(mn)) {
                var span = Math.max(0.01, mx - mn);
                ctx.strokeStyle = isDark() ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.22)";
                ctx.lineWidth = 1.25;
                ctx.beginPath();
                for (var s = 0; s < samples.length; s++) {
                    var sy = H - 5 - ((samples[s].v - mn) / span) * (H - 10);
                    if (s === 0) ctx.moveTo(samples[s].x, sy);
                    else ctx.lineTo(samples[s].x, sy);
                }
                ctx.stroke();
            }
        }

        /* Viewport Brush Window */
        var bx1 = Math.min(W, Math.max(6, zoomEnd * W));
        var bx0 = Math.max(0, Math.min(bx1 - 6, zoomStart * W));
        ctx.fillStyle = isDark() ? "rgba(10, 132, 255, 0.24)" : "rgba(0, 122, 255, 0.16)";
        ctx.fillRect(bx0, 0, bx1 - bx0, H);
        ctx.fillStyle = blue;
        ctx.fillRect(bx0, 0, 2, H);
        ctx.fillRect(bx1 - 2, 0, 2, H);
        if (pts.length > 1) {
            ctx.fillStyle = readCssVar("--text-primary","#333"); ctx.font="10px system-ui"; ctx.textAlign="left";
            ctx.fillText(pts[0].timeLabel,5,H-4); ctx.textAlign="right"; ctx.fillText(pts[pts.length-1].timeLabel,W-5,H-4);
        }
        ctx.restore();
    }

    function drawMainCanvas(recomputeTargets) {
        if (!dom.canvas) return;
        var ctx = dom.canvas.getContext("2d");
        var dpr = global.devicePixelRatio || 1;
        var W = dom.canvas.width / dpr;
        var H = dom.canvas.height / dpr;
        if (W <= 0 || H <= 0) return;

        var slice = getVisibleSlice();
        var empty = rootEl.querySelector(".scd-empty");
        empty.hidden = slice.totalCount !== 0;
        empty.querySelector("strong").textContent = tr("trendWaiting");
        var hideMini = slice.totalCount < 2;
        if (dom.miniWrap.hidden !== hideMini) { dom.miniWrap.hidden = hideMini; requestAnimationFrame(resizeCanvases); }
        var series = getSourcePoints();
        if (series.length) updateLiveChipValues(series[series.length-1].values);
        var groups = getActiveGroups().filter(function (g) {
            var st = unitStates[g.unitKey];
            if (st && st.hidden) return false;
            return g.channels.some(function (c) { return !mutedIds[c.id]; });
        });

        if (recomputeTargets !== false) {
            var needSpring = updateAxisTargets(groups, slice.points);
            scheduleSpringIfNeeded(needSpring);
        }

        ctx.save();
        ctx.scale(dpr, dpr);
        renderSceneToCtx(ctx, W, H, slice, groups, false);
        ctx.restore();
        drawMinimap();
    }

    function resizeCanvases() {
        var dpr = global.devicePixelRatio || 1;
        if (dom.canvasWrap && dom.canvas) {
            var r = dom.canvas.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
                var nw = Math.round(r.width * dpr);
                var nh = Math.round(r.height * dpr);
                if (dom.canvas.width !== nw || dom.canvas.height !== nh) {
                    dom.canvas.width = nw;
                    dom.canvas.height = nh;
                }
            }
        }
        if (dom.miniWrap && dom.miniCanvas) {
            var mr = dom.miniCanvas.getBoundingClientRect();
            if (mr.width > 0 && mr.height > 0) {
                var mnw = Math.round(mr.width * dpr);
                var mnh = Math.round(mr.height * dpr);
                if (dom.miniCanvas.width !== mnw || dom.miniCanvas.height !== mnh) {
                    dom.miniCanvas.width = mnw;
                    dom.miniCanvas.height = mnh;
                }
            }
        }
        drawMainCanvas(true);
    }

    function exportRetinaPng() {
        if (!dom.canvas) return;
        var dpr = Math.max(2, global.devicePixelRatio || 1);
        var W = 1200;
        var H = 560;
        var headerH = 54;
        var exp = document.createElement("canvas");
        exp.width = W * dpr;
        exp.height = (H + headerH) * dpr;
        var ectx = exp.getContext("2d");
        ectx.scale(dpr, dpr);

        var bg = readCssVar("--scd-canvas-bg", isDark() ? "#121316" : "#FFFFFF");
        var fg = readCssVar("--text-primary", isDark() ? "#F5F5F7" : "#1D1D1F");
        ectx.fillStyle = bg;
        ectx.fillRect(0, 0, W, H + headerH);

        var title = ((cfg && cfg.meta && cfg.meta.title) || "Clivet SCADA") +
            (isReplay && replayDataset ? (" — " + replayDataset.label) : " — Live Trend") +
            " · " + new Date().toLocaleString();
        ectx.fillStyle = fg;
        ectx.font = "700 13px -apple-system, BlinkMacSystemFont, system-ui, sans-serif";
        ectx.fillText(title, 18, 22);

        var groups = getActiveGroups().filter(function (g) {
            return !(unitStates[g.unitKey] && unitStates[g.unitKey].hidden);
        });
        var lx = 18;
        ectx.font = "600 11px -apple-system, BlinkMacSystemFont, system-ui, sans-serif";
        for (var g = 0; g < groups.length; g++) {
            for (var c = 0; c < groups[g].channels.length; c++) {
                var ch = groups[g].channels[c];
                if (mutedIds[ch.id]) continue;
                var txt = ch.label + " [" + groups[g].unitKey + "]   ";
                ectx.fillStyle = ch.color;
                ectx.fillText(txt, lx, 42);
                lx += ectx.measureText(txt).width;
            }
        }

        ectx.save();
        ectx.translate(0, headerH);
        renderSceneToCtx(ectx, W, H, getVisibleSlice(), groups, true);
        ectx.restore();

        var a = document.createElement("a");
        a.href = exp.toDataURL("image/png");
        a.download = "Clivet_SCADA_Trend_" + new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-") + ".png";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }

    /* ========================================================================
     * UNIT & SERIES BAR UI (< 1 CLICK LOCK / SOLO)
     * ======================================================================== */
    function local(it,en) { return global.ClivetScadaI18n.getLang() === "it" ? it : en; }
    function groupName(unit, channels) {
        var names = {
            "°C":local("Temperature","Temperatures"), bar:local("Pressioni","Pressures"),
            K:channels.every(function (ch) { return /^DRV_C[12]_SH_/.test(ch.id); })
                ? local("Surriscaldamento","Superheat") : local("Differenze di temperatura","Temperature differences"),
            "%":local("Modulazioni","Modulation"), "m³/h":local("Portate","Flow rates"),
            "% rH":local("Umidità relativa","Relative humidity"), A:local("Correnti","Currents"),
            V:local("Tensioni","Voltages"), Hz:local("Frequenze","Frequencies"),
            kW:local("Potenza attiva","Active power"), kWh:local("Energia attiva","Active energy"),
            kVAR:local("Potenza reattiva","Reactive power"), kVARh:local("Energia reattiva","Reactive energy"),
            "cosφ":local("Fattore di potenza","Power factor"), Pa:local("Pressioni","Pressures"),
            mbar:local("Pressioni","Pressures"), ppm:local("Concentrazioni","Concentrations"),
            ppb:local("Concentrazioni","Concentrations"), dB:local("Livelli sonori","Sound levels"),
            h:local("Durate","Durations"), s:local("Durate","Durations")
        };
        if (unit === "STATE") return local("Stati","States");
        if (unit === "num") return local("Valori numerici","Numeric values");
        return names[unit] ? names[unit] + " (" + unit + ")" : unit;
    }
    function fillPicker(query) {
        var groups = new Map();
        Object.values(channelCatalog).forEach(function (ch) {
            var key = groupName(getUnitKey(ch), [ch]);
            if (!(ch.id+" "+ch.label+" "+key).toLowerCase().includes(query.toLowerCase())) return;
            if (!groups.has(key)) groups.set(key,[]);
            groups.get(key).push('<label><input type="checkbox" data-channel="'+esc(ch.id)+'" '+(trackedIds.includes(ch.id)?"checked":"")+'> '+esc(ch.label)+' · '+esc(ch.id)+'</label>');
        });
        rootEl.querySelector(".scd-track-list").innerHTML = Array.from(groups,function (entry) {
            return '<fieldset><legend>'+esc(entry[0])+'</legend>'+entry[1].join("")+'</fieldset>';
        }).join("");
    }

    function renderUnitAndSeriesBar() {
        if (!dom.unitBar) return;
        var groups = getActiveGroups();
        var source = getSourcePoints(), latestPt = source[source.length-1];
        rootEl.querySelector(".scd-picker summary").textContent = "+ "+local("Tracce","Tracks")+" ("+trackedIds.length+")";
        var html = "";

        for (var g = 0; g < groups.length; g++) {
            var grp = groups[g];
            var st = ensureUnitState(grp.unitKey);
            html += '<section class="scd-channel-group"><button type="button" class="scd-unit-chip' + (st.hidden ? " is-hidden" : "") + '" style="--u-color:' + grp.color + '" data-scd-unit-toggle="' + esc(grp.unitKey) + '" data-apple-hud-raw="' + esc(tr("trendSoloTip")) + '">' +
                '<span class="scd-unit-dot" aria-hidden="true"></span>' +
                '<strong data-hud-if-truncated="1">' + esc(groupName(grp.unitKey, grp.channels)) + "</strong></button>" +
                (!grp.isState
                    ? '<button type="button" class="scd-unit-lock' + (st.locked ? " is-locked" : "") + '" data-scd-unit-lock="' + esc(grp.unitKey) + '" data-apple-hud-raw="' + esc(tr("trendLockTip")) + '" aria-label="' + esc(tr("trendLockTip")) + '">' + (st.locked ? local("Fissa","Fixed") : "Auto") + "</button>"
                    : ""
                );

            for (var c = 0; c < grp.channels.length; c++) {
                var ch = grp.channels[c];
                var isMuted = Boolean(mutedIds[ch.id]) || st.hidden;
                var lv = (latestPt && latestPt.values[ch.id] !== null && latestPt.values[ch.id] !== undefined)
                    ? Number(latestPt.values[ch.id]).toFixed(ch.decimals)
                    : "";
                var hint = [ch.label, ch.id, ch.description, tr("trendSoloTip")].filter(Boolean).join(" · ");
                html += '<button type="button" class="scd-series-chip ' + (isMuted ? "is-muted" : "is-active") + '" style="--s-color:' + ch.color + '" data-scd-series-toggle="' + esc(ch.id) + '" aria-pressed="' + String(!isMuted) + '" aria-description="' + esc(hint) + '">' +
                    '<span class="scd-series-dot" aria-hidden="true"></span>' +
                    '<span class="scd-series-name" data-hud-if-truncated="1">' + esc(ch.label) + "</span>" +
                    ('<span class="scd-series-val" data-scd-sval="' + esc(ch.id) + '">' + esc(lv || "—") + "</span>") +
                "</button>";
            }
            html += "</section>";
        }
        dom.unitBar.innerHTML = html;
    }

    function updateLiveChipValues(latestValues) {
        if (!dom.unitBar || !latestValues) return;
        dom.unitBar.querySelectorAll("[data-scd-sval]").forEach(function (el) {
            var id = el.getAttribute("data-scd-sval");
            var ch = channelCatalog[id];
            var v = latestValues[id];
            if (ch) el.textContent = Number.isFinite(v) ? Number(v).toFixed(ch.decimals) + (ch.isEnum || ch.unit === "num" ? "" : " "+ch.unit) : "—";
        });
    }

    function syncControlsUI() {
        if (!rootEl) return;
        rootEl.querySelectorAll("[data-scd-range]").forEach(function (btn) {
            var r = btn.getAttribute("data-scd-range");
            var act = false;
            if (r === "live") act = !isReplay && isLiveFollow && liveRangeSec === 300;
            else if (r === "all") act = (isReplay && zoomStart <= 0.001 && zoomEnd >= 0.999) || (!isReplay && liveRangeSec === 0);
            else act = !isReplay && isLiveFollow && String(liveRangeSec) === r;
            btn.classList.toggle("is-active", act);
        });
        if (dom.modeBtn) {
            dom.modeBtn.textContent = layoutMode === "lanes" ? tr("modeLanes") : tr("modeMultiAxis");
        }
        if (dom.pauseBtn) {
            dom.pauseBtn.textContent = isFrozen ? tr("trendResume") : tr("trendPause");
            dom.pauseBtn.classList.toggle("hig-btn-amber", isFrozen);
            dom.pauseBtn.classList.toggle("hig-btn-secondary", !isFrozen);
            dom.pauseBtn.classList.toggle("hidden", isReplay);
        }
        if (dom.replayBanner) {
            dom.replayBanner.classList.toggle("hidden", !isReplay);
            if (isReplay && replayDataset) {
                if (dom.replayName) dom.replayName.textContent = replayDataset.label + " (" + replayDataset.points.length + ")";
            }
        }
    }

    /* ========================================================================
     * DOM MOUNT, REPARENTING & POINTER INTERACTION (ZOOM + MINIMAP SCRUBBER)
     * ======================================================================== */
    function buildShellDom() {
        rootEl = document.createElement("div");
        rootEl.className = "scd-trend-shell";
        rootEl.innerHTML =
            '<div id="scd-replay-banner" class="scd-replay-banner hidden">' +
                '<div class="scd-replay-meta">' + ICON_REPLAY + '<span id="scd-replay-badge">' + esc(tr("trendReplayBadge")) + ':</span><strong id="scd-replay-name" class="scd-replay-name"></strong></div>' +
                '<button id="scd-btn-back-live" type="button" class="hit-44 hig-btn hig-btn-primary hig-btn-sm">' + esc(tr("trendBackLive")) + "</button>" +
            "</div>" +
            '<div class="scd-trend-controls">' +
                '<div class="scd-range-group" role="group">' +
                    '<button type="button" class="scd-range-pill" data-scd-range="60">1m</button>' +
                    '<button type="button" class="scd-range-pill is-active" data-scd-range="300">5m</button>' +
                    '<button type="button" class="scd-range-pill" data-scd-range="900">15m</button>' +
                    '<button type="button" class="scd-range-pill" data-scd-range="3600">1h</button>' +
                    '<button type="button" class="scd-range-pill" data-scd-range="all">' + esc(tr("rangeAll")) + "</button>" +
                    '<button type="button" class="scd-range-pill" data-scd-range="live">' + esc(tr("rangeLive")) + "</button>" +
                "</div>" +
                '<div class="scd-pane-tools">' +
                    '<button id="scd-btn-trend-mode" type="button" class="hit-44 hig-btn hig-btn-secondary hig-btn-sm">' + esc(tr("modeMultiAxis")) + "</button>" +
                    '<button id="scd-btn-trend-pause" type="button" class="hit-44 hig-btn hig-btn-secondary hig-btn-sm">' + esc(tr("trendPause")) + "</button>" +
                    '<button id="scd-btn-trend-png" type="button" class="hit-44 hig-btn hig-btn-tinted hig-btn-sm">' + ICON_PNG + "<span>" + esc(tr("trendExportPng")) + "</span></button>" +
                "</div>" +
            "</div>" +
            '<details class="scd-picker"><summary></summary><div class="scd-picker-pop"><label class="scd-search-field"><input type="search" aria-label="'+esc(tr("traceSearch"))+'" placeholder="'+esc(tr("traceSearch"))+'"></label><div class="scd-track-list"></div></div></details>' +
            '<div id="scd-unit-bar" class="scd-unit-bar custom-scrollbar"></div>' +
            '<div id="scd-canvas-wrap" class="scd-canvas-wrap">' +
                '<canvas id="scd-trend-canvas" class="scd-trend-canvas"></canvas>' +
                '<div class="scd-empty"><svg aria-hidden="true" width="40" height="28" viewBox="0 0 40 28" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 15h9l5-12 6 22 5-10h13"/></svg><strong>'+esc(tr("trendWaiting"))+'</strong></div>' +
            "</div>" +
            '<div id="scd-minimap-wrap" class="scd-minimap-wrap">' +
                '<canvas id="scd-minimap-canvas" class="scd-minimap-canvas"></canvas>' +
            "</div>";

        dom.replayBanner = rootEl.querySelector("#scd-replay-banner");
        dom.replayBadge = rootEl.querySelector("#scd-replay-badge");
        dom.replayName = rootEl.querySelector("#scd-replay-name");
        dom.backLiveBtn = rootEl.querySelector("#scd-btn-back-live");
        dom.modeBtn = rootEl.querySelector("#scd-btn-trend-mode");
        dom.pauseBtn = rootEl.querySelector("#scd-btn-trend-pause");
        dom.pngBtn = rootEl.querySelector("#scd-btn-trend-png");
        dom.unitBar = rootEl.querySelector("#scd-unit-bar");
        dom.canvasWrap = rootEl.querySelector("#scd-canvas-wrap");
        dom.canvas = rootEl.querySelector("#scd-trend-canvas");
        dom.miniWrap = rootEl.querySelector("#scd-minimap-wrap");
        dom.miniCanvas = rootEl.querySelector("#scd-minimap-canvas");

        var picker = rootEl.querySelector(".scd-picker");
        picker.ontoggle = function () { if (picker.open) { fillPicker(picker.querySelector("input").value); picker.querySelector("input").focus(); } };
        picker.oninput = function (e) { if (e.target.type === "search") fillPicker(e.target.value); };
        picker.onchange = function (e) { if (e.target.dataset.channel) toggleTrackedId(e.target.dataset.channel); };
        picker.onkeydown = function (e) { if (e.key === "Escape") { picker.open = false; picker.querySelector("summary").focus(); } };
        document.addEventListener("pointerdown", function (event) {
            if (picker.open && !picker.contains(event.target)) picker.open = false;
        });
        bindTrendEvents();

        if (typeof global.ResizeObserver === "function") {
            resizeObserver = new global.ResizeObserver(function () {
                resizeCanvases();
            });
            resizeObserver.observe(dom.canvasWrap);
            resizeObserver.observe(dom.miniWrap);
        }
    }

    function indexRatioAt(plotRatio) {
        var slice = getVisibleSlice(), pts = slice.points;
        if (pts.length < 2) return zoomStart;
        var target = pts[0].ts + (pts[pts.length-1].ts - pts[0].ts)*plotRatio;
        var lo=0, hi=pts.length-1;
        while (lo<hi) { var mid=(lo+hi)>>1; if (pts[mid].ts < target) lo=mid+1; else hi=mid; }
        var index = lo;
        if (lo>0 && pts[lo].ts>pts[lo-1].ts) index = lo-1+(target-pts[lo-1].ts)/(pts[lo].ts-pts[lo-1].ts);
        return (slice.firstIndex + index)/Math.max(1,slice.totalCount-1);
    }

    function applyZoomRange(s, e) {
        var minSpan = 0.004;
        var ns = Math.max(0, Math.min(1 - minSpan, s));
        var ne = Math.max(ns + minSpan, Math.min(1, e));
        zoomStart = ns;
        zoomEnd = ne;
        isLiveFollow = false;
        syncControlsUI();
        drawMainCanvas(true);
    }

    function bindTrendEvents() {
        rootEl.addEventListener("click", function (e) {
            var lockBtn = e.target.closest("[data-scd-unit-lock]");
            if (lockBtn) {
                e.stopPropagation();
                var uKey = lockBtn.getAttribute("data-scd-unit-lock");
                var st = ensureUnitState(uKey);
                st.locked = !st.locked;
                if (st.locked) {
                    st.tgtMin = st.curMin;
                    st.tgtMax = st.curMax;
                }
                renderUnitAndSeriesBar();
                drawMainCanvas(true);
                return;
            }
            var uChip = e.target.closest("[data-scd-unit-toggle]");
            if (uChip) {
                var uk = uChip.getAttribute("data-scd-unit-toggle");
                if (e.shiftKey) {
                    var allKeys = Object.keys(unitStates);
                    for (var i = 0; i < allKeys.length; i++) unitStates[allKeys[i]].hidden = allKeys[i] !== uk;
                } else {
                    var ust = ensureUnitState(uk);
                    ust.hidden = !ust.hidden;
                }
                renderUnitAndSeriesBar();
                drawMainCanvas(true);
                return;
            }
            var sChip = e.target.closest("[data-scd-series-toggle]");
            if (sChip) {
                var sid = sChip.getAttribute("data-scd-series-toggle");
                if (e.shiftKey) {
                    mutedIds = Object.create(null);
                    for (var k = 0; k < trackedIds.length; k++) {
                        if (trackedIds[k] !== sid) mutedIds[trackedIds[k]] = true;
                    }
                    Object.keys(unitStates).forEach(function (u) { unitStates[u].hidden = false; });
                } else {
                    if (mutedIds[sid]) delete mutedIds[sid];
                    else mutedIds[sid] = true;
                }
                renderUnitAndSeriesBar();
                drawMainCanvas(true);
                return;
            }
            var rangeBtn = e.target.closest("[data-scd-range]");
            if (rangeBtn) {
                var rVal = rangeBtn.getAttribute("data-scd-range");
                if (rVal === "live") {
                    if (isReplay) exitReplayMode();
                    isLiveFollow = true;
                    liveRangeSec = 300;
                    zoomEnd = 1;
                } else if (rVal === "all") {
                    isLiveFollow = !isReplay;
                    liveRangeSec = 0;
                    zoomStart = 0;
                    zoomEnd = 1;
                } else {
                    var sec = parseInt(rVal, 10) || 300;
                    if (isReplay && replayDataset && replayDataset.points.length > 1) {
                        var pts = replayDataset.points;
                        var endTs = pts[pts.length - 1].ts;
                        var startTs = endTs - sec * 1000;
                        var idx = 0;
                        for (var p = pts.length - 1; p >= 0; p--) {
                            if (pts[p].ts <= startTs) { idx = p; break; }
                        }
                        applyZoomRange(idx / (pts.length - 1), 1);
                        return;
                    }
                    isLiveFollow = true;
                    liveRangeSec = sec;
                }
                syncControlsUI();
                drawMainCanvas(true);
            }
        });

        dom.modeBtn.addEventListener("click", function () {
            layoutMode = layoutMode === "multiaxis" ? "lanes" : "multiaxis";
            syncControlsUI();
            drawMainCanvas(false);
        });

        dom.pauseBtn.addEventListener("click", function () {
            isFrozen = !isFrozen;
            frozenSlice = isFrozen ? livePoints.slice() : null;
            syncControlsUI();
            drawMainCanvas(true);
        });

        dom.pngBtn.addEventListener("click", exportRetinaPng);
        dom.backLiveBtn.addEventListener("click", exitReplayMode);

        /* Main Canvas: Crosshair, Drag-to-Zoom & Wheel Zoom */
        dom.canvas.addEventListener("pointerdown", function (e) {
            var r = dom.canvas.getBoundingClientRect();
            var x = e.clientX - r.left;
            if (x < plotGeom.x || x > plotGeom.x + plotGeom.w) return;
            dragSelect = { active: true, x0: x, x1: x };
            dom.canvas.setPointerCapture(e.pointerId);
        });

        dom.canvas.addEventListener("pointermove", function (e) {
            var r = dom.canvas.getBoundingClientRect();
            hoverPos = { x: e.clientX - r.left, y: e.clientY - r.top };
            if (dragSelect && dragSelect.active) dragSelect.x1 = hoverPos.x;
            drawMainCanvas(false);
        });

        dom.canvas.addEventListener("pointerup", function () {
            if (!dragSelect || !dragSelect.active) return;
            var x0 = Math.max(plotGeom.x, Math.min(plotGeom.x + plotGeom.w, dragSelect.x0));
            var x1 = Math.max(plotGeom.x, Math.min(plotGeom.x + plotGeom.w, dragSelect.x1));
            dragSelect = null;
            if (Math.abs(x1 - x0) >= 14 && plotGeom.w > 0) {
                var r0 = (Math.min(x0, x1) - plotGeom.x) / plotGeom.w;
                var r1 = (Math.max(x0, x1) - plotGeom.x) / plotGeom.w;
                applyZoomRange(indexRatioAt(r0), indexRatioAt(r1));
            } else {
                drawMainCanvas(false);
            }
        });

        dom.canvas.addEventListener("pointerleave", function () {
            if (!dragSelect) {
                hoverPos = null;
                drawMainCanvas(false);
            }
        });

        dom.canvas.addEventListener("dblclick", function () {
            if (isReplay) {
                applyZoomRange(0, 1);
            } else {
                isLiveFollow = true;
                liveRangeSec = 300;
                syncControlsUI();
                drawMainCanvas(true);
            }
        });

        dom.canvas.addEventListener("wheel", function (e) {
            var pts = getSourcePoints();
            if (pts.length < 4) return;
            e.preventDefault();
            var r = dom.canvas.getBoundingClientRect();
            var rx = Math.max(0, Math.min(1, (e.clientX - r.left - plotGeom.x) / Math.max(1, plotGeom.w)));
            var curSpan = zoomEnd - zoomStart;
            var factor = e.deltaY > 0 ? 1.25 : 0.78;
            var nextSpan = Math.max(0.01, Math.min(1, curSpan * factor));
            var anchor = indexRatioAt(rx);
            var ns = anchor - rx * nextSpan;
            var ne = ns + nextSpan;
            if (ns < 0) { ne -= ns; ns = 0; }
            if (ne > 1) { ns = Math.max(0, ns - (ne - 1)); ne = 1; }
            applyZoomRange(ns, ne);
        }, { passive: false });

        /* 32px Minimap Scrubber Interaction */
        dom.miniCanvas.addEventListener("pointerdown", function (e) {
            var r = dom.miniCanvas.getBoundingClientRect();
            var ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
            var edgeTol = 10 / Math.max(1, r.width);
            var modeDrag = "pan";
            if (Math.abs(ratio - zoomStart) <= edgeTol) modeDrag = "left";
            else if (Math.abs(ratio - zoomEnd) <= edgeTol) modeDrag = "right";
            else if (ratio < zoomStart || ratio > zoomEnd) {
                var half = (zoomEnd - zoomStart) / 2;
                var ns = Math.max(0, Math.min(1 - half * 2, ratio - half));
                applyZoomRange(ns, ns + half * 2);
            }
            miniDrag = { mode: modeDrag, startRatio: ratio, initS: zoomStart, initE: zoomEnd };
            dom.miniCanvas.setPointerCapture(e.pointerId);
        });

        dom.miniCanvas.addEventListener("pointermove", function (e) {
            if (!miniDrag) return;
            var r = dom.miniCanvas.getBoundingClientRect();
            var ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
            var delta = ratio - miniDrag.startRatio;
            if (miniDrag.mode === "left") {
                applyZoomRange(Math.min(miniDrag.initE - 0.01, miniDrag.initS + delta), miniDrag.initE);
            } else if (miniDrag.mode === "right") {
                applyZoomRange(miniDrag.initS, Math.max(miniDrag.initS + 0.01, miniDrag.initE + delta));
            } else {
                var span = miniDrag.initE - miniDrag.initS;
                var ns = Math.max(0, Math.min(1 - span, miniDrag.initS + delta));
                applyZoomRange(ns, ns + span);
            }
        });

        dom.miniCanvas.addEventListener("pointerup", function () { miniDrag = null; });
        dom.miniCanvas.addEventListener("pointercancel", function () { miniDrag = null; });
    }

    /* ========================================================================
     * PUBLIC API
     * ======================================================================== */
    function init(options) {
        var opts = options || {};
        cfg = opts.config || null;
        onSeriesChange = typeof opts.onSeriesChange === "function" ? opts.onSeriesChange : null;
        onReplayChange = typeof opts.onReplayChange === "function" ? opts.onReplayChange : null;

        rebuildChannelCatalog();
        initDefaultTrackedIds();
        buildShellDom();
        if (opts.hostEl) reparent(opts.hostEl);
        renderUnitAndSeriesBar();
        syncControlsUI();
        return ClivetScadaTrend;
    }

    function reparent(targetHostEl) {
        var host = typeof targetHostEl === "string" ? document.getElementById(targetHostEl) : targetHostEl;
        if (!host || !rootEl) return;
        if (rootEl.parentNode !== host) {
            host.innerHTML = "";
            host.appendChild(rootEl);
        }
        requestAnimationFrame(resizeCanvases);
    }

    function pushLiveSample(ts, regValues, derivedValues) {
        var d = new Date(ts || Date.now());
        var timeLabel = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + ":" + String(d.getSeconds()).padStart(2, "0");
        var dateStr = String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();

        var mergedVals = Object.create(null);
        if (regValues) {
            var rk = Object.keys(regValues);
            for (var i = 0; i < rk.length; i++) mergedVals[rk[i]] = regValues[rk[i]];
        }
        if (derivedValues) {
            var dk = Object.keys(derivedValues);
            for (var j = 0; j < dk.length; j++) mergedVals[dk[j]] = derivedValues[dk[j]];
        }

        livePoints.push({ ts: d.getTime(), timeLabel: timeLabel, dateStr: dateStr, values: mergedVals });
        if (livePoints.length > MAX_LIVE_POINTS) livePoints.shift();

        if (!isReplay && !isFrozen) {
            updateLiveChipValues(mergedVals);
            drawMainCanvas(true);
        }
    }

    function isolateChannel(id) {
        if (!channelCatalog[id]) return;
        if (!trackedIds.includes(id)) toggleTrackedId(id);
        trackedIds.forEach(function (other) { mutedIds[other] = other !== id; });
        ensureUnitState(getUnitKey(channelCatalog[id])).hidden = false;
        renderUnitAndSeriesBar();
        drawMainCanvas(true);
    }

    function toggleTrackedId(id) {
        if (!channelCatalog[id]) return false;
        var idx = trackedIds.indexOf(id);
        if (idx !== -1) {
            trackedIds.splice(idx, 1);
            delete mutedIds[id];
        } else {
            trackedIds.push(id);
            delete mutedIds[id];
            var uKey = getUnitKey(channelCatalog[id]);
            if (unitStates[uKey]) unitStates[uKey].hidden = false;
        }
        renderUnitAndSeriesBar();
        drawMainCanvas(true);
        if (typeof onSeriesChange === "function") onSeriesChange(trackedIds.slice());
        return trackedIds.indexOf(id) !== -1;
    }

    function loadReplayDataset(dataset) {
        if (!dataset || !Array.isArray(dataset.points) || dataset.points.length === 0) return false;
        replayDataset = dataset;
        isReplay = true;
        isFrozen = false;
        isLiveFollow = false;
        zoomStart = 0;
        zoomEnd = 1;
        mutedIds = Object.create(null);
        unitStates = Object.create(null);

        rebuildChannelCatalog();
        trackedIds = [];
        var chs = Array.isArray(dataset.channels) ? dataset.channels : [];
        for (var i = 0; i < chs.length && trackedIds.length < 8; i++) {
            if (!chs[i].isBitmap && channelCatalog[chs[i].id]) {
                trackedIds.push(chs[i].id);
            }
        }
        renderUnitAndSeriesBar();
        syncControlsUI();
        drawMainCanvas(true);
        if (typeof onReplayChange === "function") onReplayChange({ active: true, dataset: dataset });
        return true;
    }

    function exitReplayMode() {
        if (!isReplay) return;
        isReplay = false;
        replayDataset = null;
        isLiveFollow = true;
        liveRangeSec = 300;
        zoomStart = 0;
        zoomEnd = 1;
        mutedIds = Object.create(null);
        unitStates = Object.create(null);
        rebuildChannelCatalog();
        initDefaultTrackedIds();
        renderUnitAndSeriesBar();
        syncControlsUI();
        drawMainCanvas(true);
        if (typeof onReplayChange === "function") onReplayChange({ active: false, dataset: null });
    }

    function getSparklinePoints(channelId, maxSamples) {
        var pts = getSourcePoints();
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
        var search = rootEl && rootEl.querySelector("input[type=search]");
        if (search) {
            search.placeholder = tr("traceSearch");
            search.setAttribute("aria-label", search.placeholder);
        }
        rebuildChannelCatalog();
        if (dom.replayBadge) dom.replayBadge.textContent = tr("trendReplayBadge") + ":";
        if (dom.backLiveBtn) dom.backLiveBtn.textContent = tr("trendBackLive");
        if (dom.pngBtn) {
            var sp = dom.pngBtn.querySelector("span");
            if (sp) sp.textContent = tr("trendExportPng");
        }
        var allBtn = rootEl && rootEl.querySelector('[data-scd-range="all"]');
        if (allBtn) allBtn.textContent = tr("rangeAll");
        var liveBtn = rootEl && rootEl.querySelector('[data-scd-range="live"]');
        if (liveBtn) liveBtn.textContent = tr("rangeLive");
        renderUnitAndSeriesBar();
        syncControlsUI();
        drawMainCanvas(false);
    }

    var ClivetScadaTrend = Object.freeze({
        init: init,
        reparent: reparent,
        pushLiveSample: pushLiveSample,
        toggleTrackedId: toggleTrackedId,
        isolateChannel: isolateChannel,
        isTracked: function (id) { return trackedIds.indexOf(id) !== -1; },
        getTrackedIds: function () { return trackedIds.slice(); },
        loadReplayDataset: loadReplayDataset,
        exitReplayMode: exitReplayMode,
        isReplayMode: function () { return isReplay; },
        getSparklinePoints: getSparklinePoints,
        syncLanguage: syncLanguage,
        syncTheme: function () { renderUnitAndSeriesBar(); drawMainCanvas(false); },
        redraw: function () { resizeCanvases(); }
    });

    global.ClivetScadaTrend = ClivetScadaTrend;
})(typeof window !== "undefined" ? window : globalThis);
