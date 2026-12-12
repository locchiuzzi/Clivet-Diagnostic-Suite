(function (global) {
    "use strict";

    function resolveEl(target) {
        if (!target) return null;
        if (typeof target === "string") return global.document.getElementById(target);
        return target.nodeType === 1 ? target : null;
    }

    function prefersReducedMotion() {
        if (global.ClivetShell && global.ClivetShell.util) {
            return global.ClivetShell.util.prefersReducedMotion();
        }
        return Boolean(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }

    function measureGeometry(track, active) {
        if (!track || !active || !track.offsetWidth) return null;
        var box = track.getBoundingClientRect();
        var item = active.getBoundingClientRect();
        if (!box || !item || box.width <= 0 || item.width <= 0) return null;
        var scaleX = track.offsetWidth > 0 ? (box.width / track.offsetWidth) : 1;
        if (!Number.isFinite(scaleX) || scaleX <= 0) scaleX = 1;
        var dpr = global.devicePixelRatio || 1;
        var rawX = ((item.left - box.left) / scaleX) - (track.clientLeft || 0) + track.scrollLeft;
        var rawW = item.width / scaleX;
        return {
            x: Math.round(rawX * dpr) / dpr,
            w: Math.round(rawW * dpr) / dpr
        };
    }

    // Retina physical-pixel snapped pill positioning with zero forced reflow during passive resize.
    global.positionScadaIndicator = function (trackOrId, indicatorOrId, activeOrId, options) {
        var track = resolveEl(trackOrId);
        var indicator = resolveEl(indicatorOrId);
        if (!track || !indicator) return;
        var opts = (options && typeof options === "object") ? options : {};

        track.classList.add("seg-js-ready");
        if (global.ClivetShell && global.ClivetShell.segmented) {
            global.ClivetShell.segmented.updateOverflowMasks(track);
        }

        var active = resolveEl(activeOrId);
        var geom = measureGeometry(track, active);
        if (!geom || geom.w <= 0) {
            indicator.style.opacity = "0";
            indicator._segLastX = null;
            indicator._segLastW = null;
            return;
        }

        if (
            indicator._segReady &&
            indicator._segLastX === geom.x &&
            indicator._segLastW === geom.w &&
            indicator.style.opacity === "1"
        ) {
            return;
        }

        var isInstant = !indicator._segReady || opts.instant === true || prefersReducedMotion();
        if (isInstant) {
            indicator.style.transition = "none";
            indicator.style.width = geom.w + "px";
            indicator.style.transform = "translate3d(" + geom.x + "px, 0, 0)";
            indicator.style.opacity = "1";
            indicator._segReady = true;
            indicator._segInstant = true;
            indicator._segLastX = geom.x;
            indicator._segLastW = geom.w;
            return;
        }

        if (indicator._segInstant) {
            void indicator.offsetWidth;
            indicator.style.transition = "";
            indicator._segInstant = false;
        }

        indicator.style.width = geom.w + "px";
        indicator.style.transform = "translate3d(" + geom.x + "px, 0, 0)";
        indicator.style.opacity = "1";
        indicator._segReady = true;
        indicator._segLastX = geom.x;
        indicator._segLastW = geom.w;
    };

    // Keep indicator locked frame-for-frame on layout, breakpoint, badge or webfont changes.
    global.observeScadaIndicator = function (trackOrId, indicatorOrId, getActive) {
        var track = resolveEl(trackOrId);
        var indicator = resolveEl(indicatorOrId);
        if (!track || !indicator) return function () {};

        if (typeof track._scdCleanupObserver === "function") {
            track._scdCleanupObserver();
        }

        function syncInstant() {
            var active = typeof getActive === "function"
                ? getActive()
                : track.querySelector('[role="tab"][aria-selected="true"]');
            global.positionScadaIndicator(track, indicator, active, { instant: true });
        }

        var ro = null;
        if (typeof global.ResizeObserver === "function") {
            ro = new global.ResizeObserver(function () {
                syncInstant();
            });
            ro.observe(track);
            var tabs = track.querySelectorAll('[role="tab"]');
            for (var i = 0; i < tabs.length; i++) {
                ro.observe(tabs[i]);
            }
        }

        function onScroll() {
            if (global.ClivetShell && global.ClivetShell.segmented) {
                global.ClivetShell.segmented.updateOverflowMasks(track);
            }
        }
        track.addEventListener("scroll", onScroll, { passive: true });
        global.addEventListener("orientationchange", syncInstant, { passive: true });

        var activeSession = true;
        if (global.document && global.document.fonts && global.document.fonts.ready) {
            global.document.fonts.ready.then(function () {
                if (activeSession && track.isConnected) syncInstant();
            });
        }

        var cleanup = function () {
            activeSession = false;
            if (ro) {
                ro.disconnect();
                ro = null;
            }
            track.removeEventListener("scroll", onScroll);
            global.removeEventListener("orientationchange", syncInstant);
            if (track._scdCleanupObserver === cleanup) {
                track._scdCleanupObserver = null;
            }
        };
        track._scdCleanupObserver = cleanup;
        return cleanup;
    };
})(window);
