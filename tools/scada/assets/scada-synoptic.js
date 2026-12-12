/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — P&ID VECTOR SYNOPTIC & SMART DIAGNOSTIC HUD
 * File: tools/scada/assets/scada-synoptic.js
 * Dependencies: shared/clivet-shell.js, tools/scada/assets/scada-i18n.js,
 *               tools/scada/assets/scada-trend.js
 * 100% Offline, Zero-CORS, 0% Blur Retina Pins, GPU translate3d HUD, Classic IIFE
 * Exposes: window.ClivetScadaSynoptic
 * ============================================================================ */

(function (global) {
    "use strict";

    var panel, ribbon, toolsBar, leaders, viewport, regionBar;
    var regionIndex = 0, regionCount = 0;
    var importVersion = 0;
    var drawing = "", imported = false, editing = false, drag = null;
    var layout = Object.create(null);
    var layoutKey = "clivet_scada_pin_layout_AR1";
    var cfg = null;
    var enabledModules = Object.create(null);
    var latestRegVals = Object.create(null);
    var latestDrvVals = Object.create(null);
    var latestWords = Object.create(null);
    var activeFaultByRegId = Object.create(null);

    var onRequestWrite = null;
    var onTrackToggle = null;

    var stageEl = null;
    var svgEl = null;
    var pinLayerEl = null;
    var pinDomMap = Object.create(null);
    var pinRegs = [];
    var resizeObserver = null;
    var layoutRaf = 0;

    /* Smart Diagnostic HUD State */
    var hudEl = null;
    var hudActiveItem = null;
    var hudAnchorEl = null;


    function tr(key, vars) {
        return global.ClivetScadaI18n ? global.ClivetScadaI18n.t(key, vars) : key;
    }

    function esc(str) {
        return (global.ClivetShell && global.ClivetShell.util)
            ? global.ClivetShell.util.escapeHtml(str)
            : String(str || "");
    }

    function snapPx(val) {
        var dpr = global.devicePixelRatio || 1;
        return Math.round(val * dpr) / dpr;
    }

    function isModuleActive(modId) {
        if (!modId) return true;
        return enabledModules[modId] !== false;
    }

    /* ========================================================================
     * EXTERNAL DRAWING AND LAYOUT EDITOR
     * ======================================================================== */
    function local(it, en) {
        return global.ClivetShell.i18n.getCurrentLang() === "it" ? it : en;
    }

    function installDrawing(source) {
        var doc = new DOMParser().parseFromString(source, "image/svg+xml");
        var root = doc.documentElement;
        if (root.localName !== "svg" || root.namespaceURI !== "http://www.w3.org/2000/svg" || doc.querySelector("parsererror")) throw Error("SVG");
        // Import static vector artwork only. Keep internal paint and symbol references.
        var elements = new Set("g path rect circle ellipse line polyline polygon text tspan defs symbol use linearGradient radialGradient stop clipPath mask pattern title desc".split(" "));
        var attrs = new Set("id class viewBox preserveAspectRatio transform d x y x1 y1 x2 y2 cx cy r rx ry width height points dx dy fill stroke opacity color fill-rule clip-rule clip-path mask fill-opacity stroke-opacity stroke-width stroke-linecap stroke-linejoin stroke-dasharray font-family font-size font-weight text-anchor dominant-baseline offset stop-color stop-opacity gradientUnits gradientTransform patternUnits patternTransform data-flow data-module data-anchor role aria-label xmlns".split(" "));
        var styles = new Set("fill stroke fill-opacity stroke-opacity stroke-width stroke-linejoin stroke-linecap font-family font-size font-weight text-anchor opacity".split(" "));
        function safeValue(v) {
            return !/[\\\\@;]/.test(v) && (!/url\s*\(/i.test(v) || /^url\(#[\w.-]+\)$/.test(v));
        }
        // Illustrator commonly exports paint as class rules. Resolve these in the
        // detached XML tree before removing stylesheet elements.
        root.querySelectorAll("style").forEach(function (style) {
            var sheet = new CSSStyleSheet();
            sheet.replaceSync(style.textContent);
            Array.from(sheet.cssRules).forEach(function (rule) {
                if (!rule.selectorText || !/^[.#\w ,_-]+$/.test(rule.selectorText)) return;
                root.querySelectorAll(rule.selectorText).forEach(function (el) {
                    styles.forEach(function (name) {
                        var value = rule.style.getPropertyValue(name).trim();
                        if (value && safeValue(value)) el.setAttribute(name,value);
                    });
                });
            });
        });
        [root].concat(Array.from(root.querySelectorAll("*"))).forEach(function (el) {
            if (el !== root && (!elements.has(el.localName) || el.namespaceURI !== root.namespaceURI)) { el.remove(); return; }
            Array.from(el.attributes).forEach(function (a) {
                if (a.name === "style") {
                    a.value.split(";").forEach(function (decl) {
                        var i = decl.indexOf(":"), key = decl.slice(0, i).trim(), val = decl.slice(i + 1).trim();
                        if (styles.has(key) && safeValue(val)) el.setAttribute(key, val);
                    });
                }
                if (a.localName === "href" && /^#[\w.-]+$/.test(a.value)) return;
                if (!attrs.has(a.name) || !safeValue(a.value)) el.removeAttributeNode(a);
            });
        });
        var next = document.importNode(root, true);
        if (!next.viewBox.baseVal.width || !next.viewBox.baseVal.height) throw Error("viewBox");
        drawing = new XMLSerializer().serializeToString(root);
        next.classList.add("scd-synoptic-svg");
        next.setAttribute("preserveAspectRatio","xMidYMid meet");
        if (svgEl) svgEl.replaceWith(next); else stageEl.prepend(next);
        svgEl = next;
        stageEl.style.aspectRatio = next.viewBox.baseVal.width + "/" + next.viewBox.baseVal.height;
        stageEl.style.setProperty("--drawing-ratio", next.viewBox.baseVal.width / next.viewBox.baseVal.height);
        leaders = document.createElementNS(root.namespaceURI, "g");
        leaders.setAttribute("class","scd-leaders");
        next.appendChild(leaders);
        next.querySelectorAll("[id]").forEach(function (el) {
            if (el.id.startsWith("mod-")) el.dataset.module = el.id.slice(4);
            if (el.id.startsWith("flow-")) el.dataset.flow = "flow_" + el.id.slice(5);
            if (el.id.startsWith("anchor-")) el.dataset.anchor = el.id.slice(7);
        });
        next.querySelectorAll("[data-flow]").forEach(function (el) { el.classList.add("scd-flow-path"); });
        updateState();
        schedulePinLayout();
    }

    async function importFile(file) {
        if (!editing || !file) return;
        var version = ++importVersion;
        try {
            if (file.size > 4 * 1024 * 1024) {
                global.ClivetShell.toast.error(local("SVG troppo grande (massimo 4 MB)", "SVG too large (4 MB maximum)"));
                return;
            }
            if (!/\.svg$/i.test(file.name)) throw Error("SVG");
            var source = await file.text();
            if (version !== importVersion || !editing) return;
            installDrawing(source);
            imported = true;
        } catch (_) { global.ClivetShell.toast.error(local("SVG non valido o viewBox mancante", "Invalid SVG or missing viewBox")); }
    }

    function layoutControls() {
        var buttons = [
            ["edit", editing ? local("Salva layout","Save layout") : local("Personalizza pin","Customize pins")],
            ["load",local("Carica SVG…","Load SVG…")], ["svg",local("Scarica SVG.js","Download SVG.js")],
            ["reset",local("Ripristina default","Restore defaults")], ["json",local("Esporta coordinate JSON","Export coordinates JSON")]
        ];
        toolsBar.replaceChildren();
        buttons.slice(0, editing ? buttons.length : 1).forEach(function (item) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "hig-btn hig-btn-secondary hig-btn-sm";
            btn.textContent = (item[0] === "edit" ? (editing ? "✓ " : "🔒 ") : "") + item[1];
            btn.dataset.action = item[0];
            if (item[0] === "edit") btn.setAttribute("aria-pressed", String(editing));
            toolsBar.appendChild(btn);
        });
        panel.classList.toggle("is-editing", editing);
    }

    function saveLayout() {
        try { localStorage.setItem(layoutKey, JSON.stringify(layout)); }
        catch (_) { global.ClivetShell.toast.error(local("Salvataggio locale non disponibile","Local storage unavailable")); }
    }

    function initEditor() {
        try {
            var saved = JSON.parse(localStorage.getItem(layoutKey)) || {};
            Object.keys(saved).forEach(function (id) {
                var p = saved[id];
                if (/^REG_[\d_]+$/.test(id) && p && [p.x,p.y].every(function (v) { return Number.isFinite(v) && v >= 0 && v <= 100; })) layout[id] = p;
            });
        } catch (_) {}
        var input = document.createElement("input");
        input.type = "file"; input.accept = ".svg"; input.hidden = true;
        panel.append(input);
        input.onchange = function () { importFile(input.files[0]); input.value = ""; };
        layoutControls();
        toolsBar.onclick = async function (event) {
            var action = event.target.dataset.action;
            if (action === "edit") { ++importVersion; editing = !editing; hideSmartHud(); layoutControls(); }
            if (action === "load") input.click();
            if (action === "reset") { layout = Object.create(null); saveLayout(); schedulePinLayout(); }
            if (action === "json") {
                var coords = {};
                pinRegs.filter(function (r) { return r.synopticPin.zone !== "header_kpi"; }).forEach(function (r) {
                    var p = layout[r.id] || r.synopticPin;
                    coords[r.id] = { x: p.x, y: p.y };
                });
                download(JSON.stringify(coords, null, 2), "siemens-ar1-layout.json");
            }
            if (action === "svg") download('(function (global) {\n    global.CLIVET_SCADA_SYNOPTICS = global.CLIVET_SCADA_SYNOPTICS || {};\n    global.CLIVET_SCADA_SYNOPTICS.AR1 = ' + JSON.stringify(drawing) + ';\n})(window);\n', "siemens-ar1.svg.js");
        };
        function download(content, name) {
            var url = URL.createObjectURL(new Blob([content], {type:"text/plain;charset=utf-8"}));
            var a = document.createElement("a"); a.href = url; a.download = name; a.click();
            setTimeout(function () { URL.revokeObjectURL(url); },1000);
        }
        ["dragover","drop","dragenter"].forEach(function (type) {
            panel.addEventListener(type,function (e) {
                if (!editing || !e.dataTransfer) return;
                e.preventDefault();
                if (type === "drop" && e.dataTransfer.files.length && /\.svg$/i.test(e.dataTransfer.files[0].name)) {
                    importFile(e.dataTransfer.files[0]);
                }
            });
        });
        pinLayerEl.onpointerdown = function (e) {
            var btn = e.target.closest("[data-pin-reg]");
            if (!editing || !btn || e.button !== 0) return;
            e.preventDefault();
            var rect = btn.getBoundingClientRect();
            drag = { id:btn.dataset.pinReg, dx:rect.left + rect.width/2 - e.clientX, dy:rect.top + rect.height/2 - e.clientY };
            btn.setPointerCapture(e.pointerId);
        };
        pinLayerEl.onpointermove = function (e) {
            if (!drag) return;
            var rect = stageEl.getBoundingClientRect(), btn = pinDomMap[drag.id].el;
            function snap(px,size,half) { return Math.round(200 * Math.max(half,Math.min(size-half,px))/size)/2; }
            var p = layout[drag.id] = {
                x:snap(e.clientX + drag.dx - rect.left,rect.width,btn.offsetWidth/2),
                y:snap(e.clientY + drag.dy - rect.top,rect.height,btn.offsetHeight/2)
            };
            ["x","y"].forEach(function (axis) {
                var nearby = pinRegs.filter(function (r) { return r.id !== drag.id && pinDomMap[r.id].el.parentNode === pinLayerEl && !pinDomMap[r.id].el.classList.contains("hidden"); })
                    .map(function (r) { return (layout[r.id] || r.synopticPin)[axis]; }).find(function (v) { return Math.abs(v-p[axis]) <= 0.6; });
                stageEl.classList.toggle("guide-"+axis,nearby !== undefined);
                if (nearby !== undefined) p[axis] = Math.round(nearby*2)/2;
                stageEl.style.setProperty("--guide-"+axis,p[axis]+"%");
            });
            schedulePinLayout();
        };
        pinLayerEl.onlostpointercapture = function () { if (drag) saveLayout(); drag = null; stageEl.classList.remove("guide-x","guide-y"); };
        document.addEventListener("visibilitychange", function () { if (document.hidden && drag) saveLayout(); });
        global.addEventListener("pagehide", function () {
            ++importVersion;
            if (drag) pinLayerEl.onlostpointercapture();
        });
    }

    function formatPinDisplay(reg, val) {
        var i18n = global.ClivetScadaI18n;
        if (val === null || val === undefined || !Number.isFinite(val)) {
            return { text: "--", unit: "", tone: "neutral" };
        }
        if (reg.enumMap) {
            var e = i18n ? i18n.resolveEnumText(reg, val) : { label: String(val), tone: "neutral" };
            var shortTxt = String(e.label).split("—")[0].trim();
            return { text: shortTxt, unit: "", tone: e.tone };
        }
        var dec = typeof reg.decimals === "number" ? reg.decimals : 1;
        return {
            text: Number(val).toFixed(dec),
            unit: reg.unit && reg.unit !== "enu" ? global.ClivetScadaI18n.displayUnit(reg.unit) : "",
            tone: "neutral"
        };
    }

    function buildPinNodes() {
        if (!pinLayerEl || !cfg) return;
        pinLayerEl.innerHTML = "";
        ribbon.replaceChildren();
        pinDomMap = Object.create(null);
        pinRegs = (cfg.registers || []).filter(function (r) { return Boolean(r.synopticPin); });
        var i18n = global.ClivetScadaI18n;

        var frag = document.createDocumentFragment();
        for (var i = 0; i < pinRegs.length; i++) {
            var reg = pinRegs[i];
            var txt = i18n ? i18n.resolveRegisterText(reg) : { shortLabel: reg.id, label: reg.id };
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "scd-pin";
            btn.setAttribute("data-pin-reg", reg.id);
            btn.innerHTML =
                '<span class="scd-pin-lbl">' + esc(txt.shortLabel || txt.label) + "</span>" +
                '<span class="scd-pin-val-row">' +
                    '<span class="scd-pin-val" data-pval>--</span>' +
                    '<span class="scd-pin-unit" data-punit></span>' +
                    '<span class="scd-pin-fault-dot hidden" data-pfault aria-hidden="true"></span>' +
                "</span>";
            pinDomMap[reg.id] = {
                el: btn,
                reg: reg,
                lblEl: btn.querySelector(".scd-pin-lbl"),
                valEl: btn.querySelector("[data-pval]"),
                unitEl: btn.querySelector("[data-punit]"),
                faultEl: btn.querySelector("[data-pfault]")
            };
            (reg.synopticPin.zone === "header_kpi" ? ribbon : frag).appendChild(btn);
        }
        pinLayerEl.appendChild(frag);
        schedulePinLayout();
    }

    // On small displays show overlapping regions of the same drawing. This keeps
    // telemetry text at its native size and leaves vertical scrolling to the page.
    function layoutRegions(width) {
        var visible = viewport.clientWidth;
        if (!visible) return;
        var count = width <= visible + 1 ? 1 : Math.ceil((width-visible)/Math.max(1,visible-width*.1))+1;
        regionIndex = Math.min(regionIndex,count-1);
        if (count !== regionCount) {
            regionCount = count;
            regionBar.replaceChildren();
            regionBar.hidden = count === 1;
            for (var i = 0; count > 1 && i < count; i++) {
                var btn = document.createElement("button");
                btn.type = "button";
                btn.dataset.region = i;
                btn.className = "hig-btn hig-btn-secondary hig-btn-sm";
                btn.textContent = i === 0 ? local("Ingresso / C1","Intake / C1") : i === count-1 ? local("Mandata / C2","Supply / C2") : "DX";
                regionBar.appendChild(btn);
            }
        }
        regionBar.querySelectorAll("button").forEach(function (b,i) { b.setAttribute("aria-pressed",String(i === regionIndex)); });
        viewport.scrollLeft = count === 1 ? 0 : (width-visible)*regionIndex/(count-1);
    }

    function layoutPinsToPhysicalPixels() {
        layoutRaf = 0;
        if (!stageEl || !pinLayerEl) return;
        if (!drag) layoutRegions(stageEl.clientWidth);
        var rect = stageEl.getBoundingClientRect();
        var sw = rect.width;
        var sh = rect.height;
        if (sw <= 10 || sh <= 10) return;

        if (!svgEl || !leaders) return;
        if (!drag) leaders.replaceChildren();
        var inverse = svgEl.getScreenCTM().inverse();
        for (var i = 0; i < pinRegs.length; i++) {
            var reg = pinRegs[i];
            var entry = pinDomMap[reg.id];
            if (!entry) continue;
            var el = entry.el;
            if (el.parentNode === ribbon || (drag && drag.id !== reg.id)) continue;
            var pin = layout[reg.id] || reg.synopticPin;
            var visible = isModuleActive(reg.optionalModule);

            el.classList.toggle("hidden", !visible);
            if (!visible) continue;
            el.classList.add("is-compact");

            var cx = sw * pin.x / 100;
            var cy = sh * pin.y / 100;
            var pw = el.offsetWidth || 72;
            var ph = el.offsetHeight || 30;
            var left = Math.max(4, Math.min(sw - pw - 4, cx - pw * 0.5));
            var top = Math.max(4, Math.min(sh - ph - 4, cy - ph * 0.5));

            el.style.left = (snapPx(rect.left + left) - rect.left) + "px";
            el.style.top = (snapPx(rect.top + top) - rect.top) + "px";
            var anchor = svgEl.querySelector('[data-anchor="' + reg.id + '"]');
            if (anchor && anchor.cx && anchor.getScreenCTM()) {
                var origin = new DOMPoint(anchor.cx.baseVal.value,anchor.cy.baseVal.value).matrixTransform(anchor.getScreenCTM());
                var inv = inverse;
                var a = origin.matrixTransform(inv), b = new DOMPoint(rect.left+left+pw/2,rect.top+top+ph/2).matrixTransform(inv);
                var leader = (drag && entry.leader) || document.createElementNS(svgEl.namespaceURI,"line");
                entry.leader = leader;
                leader.setAttribute("x1",a.x); leader.setAttribute("y1",a.y);
                leader.setAttribute("x2",b.x); leader.setAttribute("y2",b.y);
                if (leader.parentNode !== leaders) leaders.appendChild(leader);
            }
        }
    }

    function schedulePinLayout() {
        if (layoutRaf) return;
        layoutRaf = requestAnimationFrame(layoutPinsToPhysicalPixels);
    }

    /* ========================================================================
     * LIVE STATE UPDATE (FLOWS, ROTORS, COMPRESSORS, PINS & SUMMARY TEXT)
     * ======================================================================== */
    function updateState(regVals, drvVals, wordMap, faultByReg) {
        latestRegVals = regVals || latestRegVals;
        latestDrvVals = drvVals || latestDrvVals;
        latestWords = wordMap || latestWords;
        activeFaultByRegId = faultByReg || activeFaultByRegId;

        if (!stageEl) return;

        /* Update Pins */
        for (var i = 0; i < pinRegs.length; i++) {
            var reg = pinRegs[i];
            var entry = pinDomMap[reg.id];
            if (!entry) continue;
            var val = latestRegVals[reg.id];
            var disp = formatPinDisplay(reg, val);
            var hasFault = Boolean(activeFaultByRegId[reg.id]);

            entry.valEl.textContent = disp.text;
            entry.unitEl.textContent = disp.unit;
            entry.el.classList.toggle("is-fault", hasFault);
            entry.el.classList.toggle("is-warning",disp.tone === "amber" || (Number.isFinite(val) && reg.nominalRange && (val < reg.nominalRange.min || val > reg.nominalRange.max)));
            entry.el.classList.toggle("is-active-on", !hasFault && (disp.tone === "emerald" || (reg.unit === "%" && val > 5)));
            if (entry.faultEl) entry.faultEl.classList.toggle("hidden", !hasFault);
        }

        if (svgEl) {
            var v = latestRegVals;
            var supply = v.REG_32 > 0;
            var exhaust = isModuleActive("exhaust_recovery");
            var flows = { flow_supply_air:supply, flow_fresh_air:supply && v.REG_33 > 0,
                flow_exhaust_air:exhaust && v.REG_34 > 0, flow_rec_water:exhaust && v.REG_45 === 1,
                flow_c1_ref:v.REG_112 === 1 || v.REG_113 === 1, flow_c2_ref:v.REG_212 === 1 || v.REG_213 === 1 };
            svgEl.querySelectorAll("[data-module]").forEach(function (el) { el.classList.toggle("is-inactive", !isModuleActive(el.dataset.module)); });
            svgEl.querySelectorAll("[data-flow]").forEach(function (el) { el.classList.toggle("is-flowing", Boolean(flows[el.dataset.flow]) && !el.closest(".is-inactive")); });
            var devices = {supply_fan:v.REG_32,exhaust_fan:exhaust && v.REG_34,c1_fan:v.REG_111,c2_fan:v.REG_211,
                c1_cmp1:v.REG_112,c1_cmp2:v.REG_113,c2_cmp1:v.REG_212,c2_cmp2:v.REG_213,damper_ext:v.REG_33};
            Object.keys(devices).forEach(function (id) {
                var el = svgEl.querySelector("#act-"+id);
                if (!el) return;
                el.classList.toggle("is-active", devices[id] > 0);
                if (id.endsWith("_fan")) { el.classList.add("scd-fan-rotor"); el.classList.toggle("is-spinning", devices[id] > 0); }
            });
        }

        if (hudEl && hudEl.classList.contains("is-visible") && hudActiveItem) {
            renderSmartHudContent(hudActiveItem);
        }
    }

    /* ========================================================================
     * SMART DIAGNOSTIC HUD (GPU translate3d, 60s SPARKLINE, < 1 CLICK ACTIONS)
     * ======================================================================== */
    function ensureSmartHud() {
        if (hudEl && hudEl.isConnected) return hudEl;
        hudEl = document.createElement("div");
        hudEl.id = "scd-smart-hud";
        hudEl.tabIndex = -1;
        hudEl.setAttribute("role", "dialog");
        hudEl.setAttribute("aria-labelledby", "scd-detail-title");
        hudEl.setAttribute("aria-hidden", "true");
        document.body.appendChild(hudEl);

        hudEl.addEventListener("click", function (e) {
            var trackBtn = e.target.closest("[data-hud-track-id]");
            if (trackBtn) {
                var tid = trackBtn.getAttribute("data-hud-track-id");
                if (global.ClivetScadaTrend) global.ClivetScadaTrend.toggleTrackedId(tid);
                if (typeof onTrackToggle === "function") onTrackToggle(tid);
                if (hudActiveItem) renderSmartHudContent(hudActiveItem);
                return;
            }
            var soloBtn = e.target.closest("[data-hud-solo]");
            if (soloBtn) {
                global.ClivetScadaTrend.isolateChannel(soloBtn.dataset.hudSolo);
                hideSmartHud();
                global.ClivetScadaEngine.switchView("trend");
                return;
            }
            var rwBtn = e.target.closest("[data-hud-rw-id]");
            if (rwBtn && hudActiveItem && hudActiveItem.kind === "reg" && typeof onRequestWrite === "function") {
                var targetReg = hudActiveItem.reg;
                hideSmartHud();
                onRequestWrite(targetReg);
                return;
            }
            if (e.target.closest("[data-hud-close]")) {
                hideSmartHud();
            }
        });
        return hudEl;
    }

    function buildSparklineSvg(channelId) {
        var pts = (global.ClivetScadaTrend && typeof global.ClivetScadaTrend.getSparklinePoints === "function")
            ? global.ClivetScadaTrend.getSparklinePoints(channelId, 60)
            : [];
        if (pts.length < 2) {
            return '<svg class="scd-hud-spark" viewBox="0 0 96 28" aria-hidden="true"><line x1="2" y1="14" x2="94" y2="14" stroke="var(--divider-hairline)" stroke-width="1.5" stroke-dasharray="3 3"/></svg>';
        }
        var mn = Math.min.apply(null, pts);
        var mx = Math.max.apply(null, pts);
        var span = Math.max(0.01, mx - mn);
        var coords = [];
        for (var i = 0; i < pts.length; i++) {
            var x = 2 + (i / (pts.length - 1)) * 92;
            var y = 25 - ((pts[i] - mn) / span) * 22;
            coords.push(x.toFixed(1) + "," + y.toFixed(1));
        }
        return '<svg class="scd-hud-spark" viewBox="0 0 96 28" aria-hidden="true"><polyline fill="none" stroke="var(--hig-blue)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" points="' + coords.join(" ") + '"/></svg>';
    }

    function renderSmartHudContent(item) {
        var el = ensureSmartHud();
        var i18n = global.ClivetScadaI18n;
        var title = "";
        var codeBadge = "";
        var valStr = "--";
        var metaLine = "";
        var desc = "";
        var faultMsg = "";
        var canWrite = false;
        var listDetail = hudAnchorEl && hudAnchorEl.hasAttribute("data-reg-hud-btn");
        var canPlot = !(listDetail && item.reg && item.reg.isBitmap);
        var writeLabel = tr("hudEditRw");
        var isTracked = Boolean(global.ClivetScadaTrend && global.ClivetScadaTrend.isTracked(item.id));

        if (item.kind === "reg" && item.reg) {
            var reg = item.reg;
            var txt = i18n ? i18n.resolveRegisterText(reg) : { label: reg.id, desc: "" };
            title = txt.label || reg.id;
            codeBadge = reg.hmiCode || ("R" + reg.addr);
            var val = latestRegVals[reg.id];
            if (val !== null && val !== undefined && Number.isFinite(val)) {
                if (listDetail && reg.isBitmap) {
                    valStr = "0x" + (val & 0xFFFF).toString(16).toUpperCase().padStart(4, "0");
                } else if (reg.enumMap && i18n) {
                    valStr = i18n.resolveEnumText(reg, val).label;
                } else {
                    valStr = Number(val).toFixed(typeof reg.decimals === "number" ? reg.decimals : 1) + (reg.unit && reg.unit !== "enu" ? (" " + i18n.displayUnit(reg.unit)) : "");
                }
            }
            var fcStr = reg.access === "RW" ? ("FC03/FC" + (reg.wordCount === 2 ? "16" : "06") + " RW") : "FC03 R";
            metaLine = "Reg. " + reg.addr + " · PLC " + reg.plcAddr + " · " + fcStr + " · ×" + (reg.scale || 1);
            desc = txt.desc || "";
            canWrite = reg.access === "RW";
            if (listDetail && reg.limits && reg.limits.isMomentaryPulse) writeLabel = tr("hudPulse");
            if (activeFaultByRegId[reg.id]) {
                faultMsg = tr("hudFaultActive") + ": " + activeFaultByRegId[reg.id].code + " — " + activeFaultByRegId[reg.id].text;
            }
        } else if (item.kind === "drv" && item.drv) {
            var drv = item.drv;
            var dtxt = i18n ? i18n.resolveDerivedText(drv) : { label: drv.id, desc: "" };
            title = dtxt.label || drv.id;
            codeBadge = "KPI";
            var dv = latestDrvVals[drv.id];
            valStr = (dv !== null && dv !== undefined && Number.isFinite(dv))
                ? (Number(dv).toFixed(drv.decimals ?? 1) + (drv.unit ? (" " + i18n.displayUnit(drv.unit)) : ""))
                : (drv.activeWhenAnyNonZero && drv.activeWhenAnyNonZero.every(function (id) { return latestRegVals[id] === 0; }) ? tr("kpiStandby") : "--");
            metaLine = "Formula: " + drv.formula + " (" + (drv.inputs || []).join(", ") + ")";
            desc = dtxt.desc || "";
        }

        var focusedAction = el.contains(document.activeElement) ? Array.from(el.querySelectorAll("button")).indexOf(document.activeElement) : -1;
        var content =
            '<div class="scd-hud-head">' +
                '<h4 class="scd-hud-title" id="scd-detail-title">' + esc(title) + "</h4>" +
                '<span class="scd-hud-code">' + esc(codeBadge) + "</span>" +
                '<button type="button" class="scd-hud-close" data-hud-close aria-label="' + esc(global.ClivetShell.i18n.t("closePanel")) + '"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m4 4 8 8m0-8-8 8"/></svg></button>' +
            "</div>" +
            '<div class="scd-hud-val-row">' +
                '<span class="scd-hud-val">' + esc(valStr) + "</span>" +
                buildSparklineSvg(item.id) +
            "</div>" +
            '<div class="scd-hud-meta">' + esc(metaLine) + "</div>" +
            (faultMsg ? ('<div class="scd-hud-fault">' + esc(faultMsg) + "</div>") : "") +
            (desc ? ('<p class="scd-hud-desc">' + esc(desc) + "</p>") : "") +
            '<div class="scd-hud-actions">' +
                (canPlot ? '<button type="button" data-hud-track-id="' + esc(item.id) + '" class="hit-44 hig-btn ' + (isTracked ? "hig-btn-secondary" : "hig-btn-tinted") + ' hig-btn-sm">' +
                    esc(isTracked ? tr("hudUntrack") : tr("hudTrack")) +
                "</button>" +
                '<button type="button" class="hig-btn hig-btn-secondary hig-btn-sm" data-hud-solo="'+esc(item.id)+'">'+esc(local("Isola nel trend","Isolate in trend"))+"</button>" : "") +
                (canWrite ? ('<button type="button" data-hud-rw-id="' + esc(item.id) + '" class="hit-44 hig-btn hig-btn-primary hig-btn-sm">' + esc(writeLabel) + "</button>") : "") +
            "</div>";
        if (el._content !== content) {
            el.innerHTML = content;
            el._content = content;
            var action = el.querySelectorAll("button")[focusedAction];
            if (action) action.focus({preventScroll:true});
        }
    }

    function positionSmartHud(anchorEl) {
        if (!hudEl || !anchorEl) return;
        var ar = anchorEl.getBoundingClientRect();
        var hw = hudEl.offsetWidth || 300;
        var hh = hudEl.offsetHeight || 190;
        var vw = global.innerWidth;
        var vh = global.innerHeight;

        var x = ar.left + (ar.width * 0.5) - (hw * 0.5);
        x = Math.max(10, Math.min(vw - hw - 10, x));
        var y = ar.bottom + 8;
        if (y + hh > vh - 10 && ar.top - hh - 8 >= 10) {
            y = ar.top - hh - 8;
        }
        y = Math.max(10, Math.min(vh - hh - 10, y));

        hudEl.style.setProperty("--hud-x", Math.round(x) + "px");
        hudEl.style.setProperty("--hud-y", Math.round(y) + "px");
    }

    function showSmartHud(anchorEl, item) {
        if (!anchorEl || !item) return;
        if (hudAnchorEl === anchorEl) { hideSmartHud(); return; }
        if (global.ClivetShell && global.ClivetShell.hud) global.ClivetShell.hud.hide(true);
        hudAnchorEl = anchorEl;
        hudActiveItem = item;
        var el = ensureSmartHud();
        renderSmartHudContent(item);
        positionSmartHud(anchorEl);
        el.setAttribute("aria-hidden", "false");
        el.classList.add("is-visible");
        el.focus({preventScroll:true});
    }

    function hideSmartHud() {
        if (!hudEl) return;
        if (hudAnchorEl && hudEl.contains(document.activeElement)) hudAnchorEl.focus({preventScroll:true});
        hudEl.classList.remove("is-visible");
        hudEl.setAttribute("aria-hidden", "true");
        hudActiveItem = null;
        hudAnchorEl = null;
    }

    /* ========================================================================
     * MOUNTING, REPARENTING & PUBLIC API
     * ======================================================================== */
    function buildStageDom() {
        stageEl = document.createElement("div");
        stageEl.className = "scd-synoptic-stage";
        panel = document.createElement("div");
        panel.className = "scd-diagram-panel";
        panel.innerHTML = '<div class="scd-layout-tools"></div><div class="scd-status-ribbon"></div><div class="scd-regions" hidden></div><div class="scd-diagram-viewport"></div>';
        toolsBar = panel.firstElementChild; ribbon = toolsBar.nextElementSibling; viewport = panel.lastElementChild;
        regionBar = ribbon.nextElementSibling;
        regionBar.onclick = function (e) { if (e.target.dataset.region !== undefined) { regionIndex = Number(e.target.dataset.region); schedulePinLayout(); } };
        viewport.appendChild(stageEl);
        pinLayerEl = document.createElement("div"); pinLayerEl.className = "scd-pin-layer"; stageEl.appendChild(pinLayerEl);
        initEditor();
        installDrawing(global.CLIVET_SCADA_SYNOPTICS.AR1);
        if (/^https?:$/.test(location.protocol)) {
            fetch("synoptics/siemens-ar1.svg").then(function (r) { if (!r.ok) throw Error("SVG"); return r.text(); })
                .then(function (source) { if (!imported) installDrawing(source); }).catch(function () { /* Classic script already mounted. */ });
        }

        panel.addEventListener("click", function (e) {
            var btn = e.target.closest("[data-pin-reg]");
            if (!btn || editing) return;
            e.stopPropagation();
            var entry = pinDomMap[btn.getAttribute("data-pin-reg")];
            if (entry) showSmartHud(btn, { kind: "reg", id: entry.reg.id, reg: entry.reg });
        });

        document.addEventListener("click", function (e) {
            if (!hudEl || !hudEl.classList.contains("is-visible")) return;
            if (hudEl.contains(e.target) || (e.target.closest && e.target.closest("[data-pin-reg], [data-kpi-id], [data-reg-hud-btn]"))) return;
            hideSmartHud();
        });
        // Escape is handled in the engine after menus and focused RW drafts.
        global.addEventListener("resize", function () {
            if (hudAnchorEl) positionSmartHud(hudAnchorEl);
        });
        document.addEventListener("scroll", function (e) {
            if (hudAnchorEl && e.target.contains(hudAnchorEl)) positionSmartHud(hudAnchorEl);
        }, {capture:true, passive:true});

        if (typeof global.ResizeObserver === "function") {
            resizeObserver = new global.ResizeObserver(function () {
                schedulePinLayout();
            });
            resizeObserver.observe(stageEl);
            resizeObserver.observe(viewport);
        }
    }

    function init(options) {
        var opts = options || {};
        cfg = opts.config || null;
        onRequestWrite = typeof opts.onRequestWrite === "function" ? opts.onRequestWrite : null;
        onTrackToggle = typeof opts.onTrackToggle === "function" ? opts.onTrackToggle : null;

        enabledModules = Object.create(null);
        if (cfg && Array.isArray(cfg.optionalModules)) {
            for (var i = 0; i < cfg.optionalModules.length; i++) {
                enabledModules[cfg.optionalModules[i].id] = cfg.optionalModules[i].defaultEnabled !== false;
            }
        }

        buildStageDom();
        buildPinNodes();
        if (opts.hostEl) reparent(opts.hostEl);
        return ClivetScadaSynoptic;
    }

    function reparent(targetHostEl) {
        var host = typeof targetHostEl === "string" ? document.getElementById(targetHostEl) : targetHostEl;
        if (!host || !stageEl) return;
        hideSmartHud();
        if (panel.parentNode !== host) {
            host.innerHTML = "";
            host.appendChild(panel);
        }
        schedulePinLayout();
    }

    function setEnabledModules(mapObj) {
        enabledModules = Object.assign(Object.create(null), mapObj || {});
        schedulePinLayout();
        updateState(latestRegVals, latestDrvVals, latestWords, activeFaultByRegId);
    }

    function syncLanguage() {
        var i18n = global.ClivetScadaI18n;
        if (!stageEl || !cfg) return;
        layoutControls();
        regionCount = 0;
        if (svgEl && cfg.synoptic && Array.isArray(cfg.synoptic.sections)) {
            for (var i = 0; i < cfg.synoptic.sections.length; i++) {
                var s = cfg.synoptic.sections[i];
                var lblNode = svgEl.querySelector("#sec-" + s.id + " .scd-svg-label");
                if (lblNode && i18n) lblNode.textContent = i18n.resolveSimpleI18n(s);
            }
        }
        for (var p = 0; p < pinRegs.length; p++) {
            var reg = pinRegs[p];
            var entry = pinDomMap[reg.id];
            if (entry && entry.lblEl && i18n) {
                var txt = i18n.resolveRegisterText(reg);
                entry.lblEl.textContent = txt.shortLabel || txt.label;
            }
        }
        schedulePinLayout();
        updateState(latestRegVals, latestDrvVals, latestWords, activeFaultByRegId);
    }

    var ClivetScadaSynoptic = Object.freeze({
        init: init,
        reparent: reparent,
        setEnabledModules: setEnabledModules,
        updateState: updateState,
        showSmartHud: showSmartHud,
        hideSmartHud: hideSmartHud,
        syncLanguage: syncLanguage,
        relayout: schedulePinLayout
    });

    global.ClivetScadaSynoptic = ClivetScadaSynoptic;
})(typeof window !== "undefined" ? window : globalThis);
