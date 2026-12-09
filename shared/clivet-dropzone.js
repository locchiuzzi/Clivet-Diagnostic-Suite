/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — UNIVERSAL FILE DROPZONE & BATCH MODAL ENGINE
 * File: shared/clivet-dropzone.js
 * 100% Offline, file:// + https:// Compatible, Zero-CDN, Classic IIFE
 * 1:1 Parity with tools/flashers/swrbc-flasher.html (#dropZone + #batch-modal)
 * Exposes: window.ClivetDropzone (frozen)
 * ============================================================================ */

(function (global) {
    "use strict";

    var instanceSeq = 0;

    var DEFAULT_COPY = Object.freeze({
        uploadTitleKey: "ui_uploadTitle",
        uploadSubKey: "ui_uploadSub",
        descKey: "ui_desc",
        descTouchKey: "ui_descTouch",
        formatKey: "ui_supportedFormat",
        orKey: "ui_or",
        browseKey: "ui_btn",
        processingKey: "ui_processing",
        errWrongTypeKey: "ui_errWrongType",
        errEmptyKey: "ui_errEmpty",
        errDirectoryKey: "ui_errWrongType",
        errUnreadableKey: "invalidFile",
        globalTitleKey: "ui_dropUpdate",
        batchTitleKey: "batch_modalTitle",
        batchCancelKey: "cancel",
        batchConfirmKey: "batch_confirmOne",
        batchShelfHintKey: "batch_shelfHint",
        batchShelfHintOneKey: "batch_shelfHintOne",
        closePanelKey: "ui_closePanel"
    });

    var FALLBACK_TEXT = Object.freeze({
        ui_uploadTitle: "Load Alarm Snapshot",
        ui_uploadSub: "Load one or more snapshot files (.txt) to analyze patterns, timelines, and telemetry.",
        ui_desc: "Drag and drop AlarmSnapshot.txt here",
        ui_descTouch: "Tap to choose AlarmSnapshot.txt",
        ui_supportedFormat: "Supported format: .txt",
        ui_or: "or",
        ui_btn: "Browse .txt File",
        ui_processing: "Processing…",
        ui_errWrongType: "This file type isn't supported. Choose a .txt file.",
        ui_errEmpty: "The selected file is empty.",
        ui_dropUpdate: "Drop a new .txt file anywhere to load",
        invalidFile: "The file isn't valid or comes from an unsupported controller.",
        batch_modalTitle: "Select Snapshot to Analyze",
        batch_confirmOne: "Proceed with 1 File",
        batch_shelfHint: "The selected file opens right away; the other {count} valid files stay ready in the Snapshot Shelf.",
        batch_shelfHintOne: "The selected file opens right away; the other valid file stays ready in the Snapshot Shelf.",
        cancel: "Cancel",
        ui_closePanel: "Close panel"
    });

    /* Exact 1:1 SVGs from tools/flashers/swrbc-flasher.html */
    var SVG_DOC_34 =
        '<svg aria-hidden="true" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.65" viewBox="0 0 24 24">' +
        '<path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"></path>' +
        "</svg>";

    var SVG_DOC_16 =
        '<svg aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" viewBox="0 0 24 24">' +
        '<path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"></path>' +
        "</svg>";

    var SVG_FOLDER_18 =
        '<svg aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">' +
        '<path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z"></path>' +
        "</svg>";

    var SVG_CLOSE_14 =
        '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" viewBox="0 0 24 24">' +
        '<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path>' +
        "</svg>";

    var SVG_CHECK_12 =
        '<svg aria-hidden="true" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">' +
        '<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path>' +
        "</svg>";

    var SVG_CHECK_14_POP =
        '<svg aria-hidden="true" class="copy-check" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" viewBox="0 0 24 24">' +
        '<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path>' +
        "</svg>";

    var SVG_CHECK_16_CONFIRM =
        '<svg aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">' +
        '<path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"></path>' +
        "</svg>";

    var SVG_ERR_14 =
        '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" viewBox="0 0 24 24">' +
        '<path stroke-linecap="round" stroke-linejoin="round" d="M12 8.25v4.5m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>' +
        "</svg>";

    var SVG_WARN_14 =
        '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" viewBox="0 0 24 24">' +
        '<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"></path>' +
        "</svg>";

    var SVG_SPINNER_14 =
        '<svg aria-hidden="true" class="clv-spin" width="14" height="14" fill="none" viewBox="0 0 24 24">' +
        '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.25" stroke-width="3"></circle>' +
        '<path d="M21 12a9 9 0 00-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"></path>' +
        "</svg>";

    var SVG_INFO_15 =
        '<svg aria-hidden="true" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">' +
        '<path stroke-linecap="round" stroke-linejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"></path>' +
        "</svg>";

    /* ========================================================================
     * INTERNAL HELPERS
     * ======================================================================== */
    function resolveEl(targetOrId) {
        if (!targetOrId) return null;
        if (typeof targetOrId === "string") return document.getElementById(targetOrId);
        return targetOrId.nodeType === 1 ? targetOrId : null;
    }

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

    function prefersReducedMotion() {
        if (global.ClivetShell && global.ClivetShell.util && typeof global.ClivetShell.util.prefersReducedMotion === "function") {
            return global.ClivetShell.util.prefersReducedMotion();
        }
        try {
            return Boolean(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);
        } catch (e) {
            return false;
        }
    }

    function isPrimaryTouch() {
        if (global.ClivetShell && global.ClivetShell.util && typeof global.ClivetShell.util.isPrimaryTouchDevice === "function") {
            return global.ClivetShell.util.isPrimaryTouchDevice();
        }
        try {
            return Boolean(global.matchMedia && global.matchMedia("(hover: none) and (pointer: coarse)").matches);
        } catch (e) {
            return false;
        }
    }

    function formatFileSize(bytes) {
        var n = Number(bytes);
        if (!Number.isFinite(n) || n < 0) return "";
        var lang = (global.ClivetShell && global.ClivetShell.i18n && global.ClivetShell.i18n.getCurrentLang)
            ? global.ClivetShell.i18n.getCurrentLang()
            : (document.documentElement.lang || "en");
        var units = ["byte", "kilobyte", "megabyte", "gigabyte"];
        var val = n;
        var idx = 0;
        while (val >= 1024 && idx < units.length - 1) {
            val /= 1024;
            idx++;
        }
        try {
            return new Intl.NumberFormat(lang, {
                style: "unit",
                unit: units[idx],
                unitDisplay: "short",
                maximumFractionDigits: idx > 0 ? 1 : 0
            }).format(val);
        } catch (e) {
            if (global.ClivetShell && global.ClivetShell.util && typeof global.ClivetShell.util.formatBytes === "function") {
                return global.ClivetShell.util.formatBytes(n);
            }
            return val.toFixed(idx > 0 ? 1 : 0) + " " + ["B", "KB", "MB", "GB"][idx];
        }
    }

    function getFileExtension(filename) {
        var name = String(filename || "");
        var dot = name.lastIndexOf(".");
        return dot === -1 ? "" : name.slice(dot).toLowerCase();
    }

    function getFileSignature(file) {
        if (!file) return "";
        var name = String(file.name || "");
        var size = typeof file.size === "number" ? file.size : 0;
        var mod = typeof file.lastModified === "number" ? file.lastModified : 0;
        return name + "|" + size + "|" + mod;
    }

    function normalizeAcceptedExts(list) {
        if (!Array.isArray(list) || list.length === 0) return [".txt"];
        var out = [];
        for (var i = 0; i < list.length; i++) {
            var raw = String(list[i] || "").trim().toLowerCase();
            if (!raw) continue;
            if (raw.charAt(0) !== ".") raw = "." + raw;
            if (out.indexOf(raw) === -1) out.push(raw);
        }
        return out.length > 0 ? out : [".txt"];
    }

    function isFileDragEvent(e) {
        if (!e || !e.dataTransfer) return false;
        var types = e.dataTransfer.types;
        if (!types) return false;
        return Array.prototype.indexOf.call(types, "Files") !== -1;
    }

    function defaultTranslate(key, fallback) {
        if (!key) return fallback || "";
        if (global.ClivetShell && global.ClivetShell.i18n && typeof global.ClivetShell.i18n.t === "function") {
            var val = global.ClivetShell.i18n.t(key);
            if (val !== "") return val;
        }
        if (fallback !== undefined && fallback !== null) return String(fallback);
        return Object.prototype.hasOwnProperty.call(FALLBACK_TEXT, key) ? FALLBACK_TEXT[key] : "";
    }

    function runWithConcurrency(items, maxWorkers, workerFn) {
        return new Promise(function (resolve) {
            var list = Array.isArray(items) ? items : [];
            if (list.length === 0) {
                resolve([]);
                return;
            }
            var limit = Math.max(1, Math.min(Number(maxWorkers) || 2, list.length));
            var results = new Array(list.length);
            var cursor = 0;
            var done = 0;

            function next() {
                if (cursor >= list.length) return;
                var idx = cursor++;
                Promise.resolve().then(function () {
                    return workerFn(list[idx], idx);
                }).then(function (res) {
                    results[idx] = res;
                }, function () {
                    results[idx] = { ok: false, file: list[idx], reason: "parse", messageKey: "invalidFile", iconTone: "err" };
                }).then(function () {
                    done++;
                    if (done === list.length) resolve(results);
                    else next();
                });
            }

            for (var i = 0; i < limit; i++) next();
        });
    }

    /* ========================================================================
     * PUBLIC REUSABLE HELPERS: EXTRACT & PROBE
     * ======================================================================== */
    function extractDroppedFiles(dataTransfer) {
        var files = [];
        var sawDirectory = false;
        if (!dataTransfer) return { files: files, sawDirectory: false };

        var items = dataTransfer.items;
        if (items && items.length > 0) {
            for (var i = 0; i < items.length; i++) {
                var item = items[i];
                if (!item || item.kind !== "file") continue;
                if (typeof item.webkitGetAsEntry === "function") {
                    try {
                        var entry = item.webkitGetAsEntry();
                        if (entry && entry.isDirectory) {
                            sawDirectory = true;
                            continue;
                        }
                    } catch (err) {}
                }
                if (typeof item.getAsFile === "function") {
                    var f = item.getAsFile();
                    if (f) files.push(f);
                }
            }
        }

        if (files.length === 0 && !sawDirectory && dataTransfer.files && dataTransfer.files.length > 0) {
            for (var j = 0; j < dataTransfer.files.length; j++) {
                if (dataTransfer.files[j]) files.push(dataTransfer.files[j]);
            }
        }

        return { files: files, sawDirectory: sawDirectory };
    }

    function probeFileReadable(file) {
        return new Promise(function (resolve) {
            if (!file) {
                resolve("unreadable");
                return;
            }
            if (typeof file.size === "number" && file.size === 0) {
                resolve("empty");
                return;
            }
            try {
                var slice = typeof file.slice === "function" ? file.slice(0, 1) : file;
                if (slice && typeof slice.arrayBuffer === "function") {
                    slice.arrayBuffer().then(function (buf) {
                        resolve(buf && buf.byteLength > 0 ? "ok" : "empty");
                    }, function () {
                        resolve("unreadable");
                    });
                    return;
                }
                if (typeof FileReader === "function") {
                    var reader = new FileReader();
                    reader.onload = function () {
                        var res = reader.result;
                        resolve(res && res.byteLength > 0 ? "ok" : "empty");
                    };
                    reader.onerror = function () { resolve("unreadable"); };
                    reader.onabort = function () { resolve("unreadable"); };
                    reader.readAsArrayBuffer(slice);
                    return;
                }
                resolve("ok");
            } catch (err) {
                resolve("unreadable");
            }
        });
    }

    /* ========================================================================
     * SECONDARY DROP SURFACE BINDER
     * ======================================================================== */
    function bindDropSurface(surfaceOrId, options) {
        var el = resolveEl(surfaceOrId);
        if (!el) return null;

        var opts = (options && typeof options === "object") ? options : {};
        var activeClass = opts.activeClass || "clv-drop-surface-active";
        var canAccept = typeof opts.canAccept === "function" ? opts.canAccept : function () { return true; };
        var onFiles = typeof opts.onFiles === "function" ? opts.onFiles : null;
        var counter = 0;

        function clearActive() {
            counter = 0;
            el.classList.remove(activeClass);
        }

        function onDragEnter(e) {
            if (!isFileDragEvent(e)) return;
            e.preventDefault();
            e.stopPropagation();
            if (!canAccept()) return;
            counter++;
            el.classList.add(activeClass);
        }

        function onDragOver(e) {
            if (!isFileDragEvent(e)) return;
            e.preventDefault();
            e.stopPropagation();
            var allowed = canAccept();
            if (e.dataTransfer) e.dataTransfer.dropEffect = allowed ? "copy" : "none";
            if (!allowed) clearActive();
            else el.classList.add(activeClass);
        }

        function onDragLeave(e) {
            if (!isFileDragEvent(e)) return;
            e.stopPropagation();
            if (counter > 0) counter--;
            if (counter === 0 || (e.relatedTarget && !el.contains(e.relatedTarget))) {
                clearActive();
            }
        }

        function onDrop(e) {
            var hasFiles = isFileDragEvent(e) || Boolean(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0);
            if (!hasFiles) return;
            e.preventDefault();
            e.stopPropagation();
            clearActive();
            if (!canAccept()) return;
            var extracted = extractDroppedFiles(e.dataTransfer);
            if (onFiles) onFiles(extracted.files, { source: "drop-surface", sawDirectory: extracted.sawDirectory });
        }

        el.addEventListener("dragenter", onDragEnter);
        el.addEventListener("dragover", onDragOver);
        el.addEventListener("dragleave", onDragLeave);
        el.addEventListener("drop", onDrop);
        global.addEventListener("dragend", clearActive);
        global.addEventListener("blur", clearActive);

        return Object.freeze({
            el: el,
            clearActive: clearActive,
            destroy: function () {
                clearActive();
                el.removeEventListener("dragenter", onDragEnter);
                el.removeEventListener("dragover", onDragOver);
                el.removeEventListener("dragleave", onDragLeave);
                el.removeEventListener("drop", onDrop);
                global.removeEventListener("dragend", clearActive);
                global.removeEventListener("blur", clearActive);
            }
        });
    }

    /* ========================================================================
     * PRIMARY DROPZONE + BATCH MODAL CONTROLLER FACTORY
     * ======================================================================== */
    function create(containerOrId, options) {
        var host = resolveEl(containerOrId);
        if (!host) {
            throw new Error("ClivetDropzone.create: container element not found.");
        }

        var seq = ++instanceSeq;
        var opts = (options && typeof options === "object") ? options : {};
        var copy = Object.assign({}, DEFAULT_COPY, (opts.copy && typeof opts.copy === "object") ? opts.copy : {});
        var translate = typeof opts.translate === "function" ? opts.translate : defaultTranslate;

        var dzId = opts.id ? String(opts.id) : ("dropZone-" + seq);
        var inputId = opts.inputId ? String(opts.inputId) : ("clv-dz-input-" + seq);
        var variant = opts.variant === "compact" ? "compact" : (opts.variant === "slot" ? "slot" : "hero");
        var showHeroHead = opts.showHeroHead !== undefined ? Boolean(opts.showHeroHead) : (variant === "hero");
        var multiple = opts.multiple !== false;
        var enableBatchModal = multiple && opts.enableBatchModal !== false;
        var acceptedExts = normalizeAcceptedExts(opts.acceptedExts);
        var allowEmpty = Boolean(opts.allowEmpty);
        var probeReadability = opts.probeReadability !== false;
        var nativeAccept = opts.nativeAccept !== false;
        var enableGlobalDrop = Boolean(opts.enableGlobalDrop);
        var globalOverlayId = opts.globalOverlayId ? String(opts.globalOverlayId) : "global-drag-overlay";
        var canAcceptDrop = typeof opts.canAcceptDrop === "function" ? opts.canAcceptDrop : function () { return true; };
        var validateFile = typeof opts.validateFile === "function" ? opts.validateFile : null;
        var onSingleFile = typeof opts.onSingleFile === "function" ? opts.onSingleFile : null;
        var onFiles = typeof opts.onFiles === "function" ? opts.onFiles : null;
        var onBatchConfirm = typeof opts.onBatchConfirm === "function" ? opts.onBatchConfirm : null;
        var onBatchStateChange = typeof opts.onBatchStateChange === "function" ? opts.onBatchStateChange : null;
        var onReject = typeof opts.onReject === "function" ? opts.onReject : null;

        var touchMode = isPrimaryTouch();
        var variantClass = variant === "compact" ? " clv-dz-compact" : (variant === "slot" ? " clv-dz-slot" : "");
        var acceptAttr = nativeAccept ? (' accept="' + escapeHtml(acceptedExts.join(",")) + '"') : "";
        var multipleAttr = multiple ? " multiple" : "";

        /* Mount 1:1 Hero Upload Scroll Container + Dropzone Card */
        var scrollEl = document.createElement("div");
        scrollEl.className = "clv-upload-scroll custom-scrollbar";
        scrollEl.innerHTML =
            '<input type="file" id="' + escapeHtml(inputId) + '" class="hidden"' + acceptAttr + multipleAttr + ' tabindex="-1">' +
            '<div class="clv-upload-wrap">' +
                '<div class="clv-upload-head' + (showHeroHead ? "" : " hidden") + '">' +
                    '<h2 class="clv-upload-title"></h2>' +
                    '<p class="clv-upload-sub"></p>' +
                "</div>" +
                '<div id="' + escapeHtml(dzId) + '" role="button" tabindex="0" class="clv-dropzone' + variantClass + (touchMode ? " is-touch" : "") + '">' +
                    '<div class="clv-dropzone-inner">' +
                        '<div class="clv-dz-icon" aria-hidden="true">' + SVG_DOC_34 + "</div>" +
                        '<span class="clv-dz-desc"></span>' +
                        '<div class="clv-dz-meta">' +
                            '<p class="clv-dz-format"></p>' +
                            '<div class="clv-dz-or-row">' +
                                '<div class="clv-dz-or-line"></div>' +
                                '<span class="clv-dz-or-text"></span>' +
                                '<div class="clv-dz-or-line"></div>' +
                            "</div>" +
                        "</div>" +
                        '<div class="clv-dz-action-slot">' +
                            '<span class="hig-btn hig-btn-tinted hig-btn-lg clv-dz-browse-btn">' +
                                SVG_FOLDER_18 +
                                '<span class="clv-dz-browse-label"></span>' +
                            "</span>" +
                            '<div class="clv-dz-processing" role="status" aria-live="polite">' +
                                '<span class="clv-heartbeat-dot" aria-hidden="true"></span>' +
                                '<span class="clv-dz-processing-text"></span>' +
                            "</div>" +
                        "</div>" +
                    "</div>" +
                "</div>" +
            "</div>";

        host.innerHTML = "";
        host.appendChild(scrollEl);

        var wrapEl = scrollEl.querySelector(".clv-upload-wrap");
        var headEl = scrollEl.querySelector(".clv-upload-head");
        var uploadTitleEl = scrollEl.querySelector(".clv-upload-title");
        var uploadSubEl = scrollEl.querySelector(".clv-upload-sub");
        var dzEl = scrollEl.querySelector(".clv-dropzone");
        var inputEl = scrollEl.querySelector('input[type="file"]');
        var descEl = dzEl.querySelector(".clv-dz-desc");
        var formatEl = dzEl.querySelector(".clv-dz-format");
        var orTextEl = dzEl.querySelector(".clv-dz-or-text");
        var browseLblEl = dzEl.querySelector(".clv-dz-browse-label");
        var procTextEl = dzEl.querySelector(".clv-dz-processing-text");

        if (global.ClivetShell && global.ClivetShell.cardFX && typeof global.ClivetShell.cardFX.bind === "function" && wrapEl) {
            global.ClivetShell.cardFX.bind(wrapEl, { cardSelector: ".clv-dropzone", tilt: false });
        }

        /* Mount 1:1 Global Drag Overlay */
        var overlayEl = null;
        var ownsOverlay = false;
        var overlayTitleEl = null;

        if (enableGlobalDrop) {
            overlayEl = document.getElementById(globalOverlayId);
            if (!overlayEl && document.body) {
                overlayEl = document.createElement("div");
                overlayEl.id = globalOverlayId;
                overlayEl.className = "clv-drop-overlay";
                overlayEl.setAttribute("aria-hidden", "true");
                overlayEl.innerHTML =
                    '<div class="clv-drop-overlay-icon" aria-hidden="true">' + SVG_DOC_34 + "</div>" +
                    '<h2 class="clv-drop-overlay-title"></h2>';
                document.body.insertBefore(overlayEl, document.body.firstChild);
                ownsOverlay = true;
            }
            if (overlayEl) {
                overlayTitleEl = overlayEl.querySelector(".clv-drop-overlay-title");
            }
        }

        /* Mount 1:1 #batch-modal (swrbc-flasher.html) */
        var batchModalEl = null;
        var ownsBatchModal = false;
        var batchBgEl = null;
        var batchSheetEl = null;
        var batchTitleEl = null;
        var batchCloseBtn = null;
        var batchListEl = null;
        var batchHintEl = null;
        var batchHintTextEl = null;
        var batchCancelBtn = null;
        var batchCancelLbl = null;
        var batchConfirmBtn = null;
        var batchConfirmLbl = null;

        if (enableBatchModal && document.body) {
            batchModalEl = document.getElementById("batch-modal");
            if (!batchModalEl) {
                batchModalEl = document.createElement("div");
                batchModalEl.id = "batch-modal";
                batchModalEl.className = "hidden clv-batch-root";
                batchModalEl.setAttribute("role", "dialog");
                batchModalEl.setAttribute("aria-modal", "true");
                batchModalEl.setAttribute("aria-labelledby", "batch-modal-title");
                batchModalEl.setAttribute("aria-hidden", "true");
                batchModalEl.innerHTML =
                    '<div id="batch-modal-bg" class="clv-batch-backdrop"></div>' +
                    '<div id="batch-modal-content" class="clv-batch-sheet">' +
                        '<div class="modal-header">' +
                            '<div class="modal-header-left">' +
                                '<div class="modal-header-icon clv-modal-icon-tint" aria-hidden="true">' + SVG_DOC_16 + "</div>" +
                                '<h2 id="batch-modal-title" class="modal-title"></h2>' +
                            "</div>" +
                            '<button id="btn-batch-close" type="button" class="hit-44 hig-modal-close" aria-label="Close panel">' +
                                SVG_CLOSE_14 +
                            "</button>" +
                        "</div>" +
                        '<div class="clv-batch-body">' +
                            '<div id="batch-file-list" role="radiogroup" aria-labelledby="batch-modal-title" class="clv-inset-list custom-scrollbar"></div>' +
                            '<div id="batch-shelf-hint" class="clv-batch-hint hidden">' +
                                SVG_INFO_15 +
                                '<span id="batch-shelf-hint-text"></span>' +
                            "</div>" +
                        "</div>" +
                        '<div class="clv-batch-footer">' +
                            '<button id="btn-batch-cancel" type="button" class="hit-44 hig-btn hig-btn-secondary clv-btn-resp">' +
                                '<span id="ui-batch-cancel"></span>' +
                            "</button>" +
                            '<button id="btn-batch-confirm" type="button" disabled class="hit-44 hig-btn hig-btn-primary clv-btn-resp">' +
                                SVG_CHECK_16_CONFIRM +
                                '<span id="batch-confirm-label"></span>' +
                            "</button>" +
                        "</div>" +
                    "</div>";
                document.body.appendChild(batchModalEl);
                ownsBatchModal = true;
            }
            batchBgEl = batchModalEl.querySelector("#batch-modal-bg");
            batchSheetEl = batchModalEl.querySelector("#batch-modal-content");
            batchTitleEl = batchModalEl.querySelector("#batch-modal-title");
            batchCloseBtn = batchModalEl.querySelector("#btn-batch-close");
            batchListEl = batchModalEl.querySelector("#batch-file-list");
            batchHintEl = batchModalEl.querySelector("#batch-shelf-hint");
            batchHintTextEl = batchModalEl.querySelector("#batch-shelf-hint-text");
            batchCancelBtn = batchModalEl.querySelector("#btn-batch-cancel");
            batchCancelLbl = batchModalEl.querySelector("#ui-batch-cancel");
            batchConfirmBtn = batchModalEl.querySelector("#btn-batch-confirm");
            batchConfirmLbl = batchModalEl.querySelector("#batch-confirm-label");
        }

        var isGlobalOverlayMode = typeof opts.isGlobalOverlayMode === "function"
            ? opts.isGlobalOverlayMode
            : function () { return scrollEl.classList.contains("hidden"); };

        var processing = false;
        var exitTimer = 0;
        var dragCounter = 0;
        var localDragCounter = 0;
        var batchDragCounter = 0;
        var batchOpen = false;
        var batchState = null;
        var batchSessionSeq = 0;
        var lastBatchTrigger = null;
        var destroyed = false;

        function isVisible() {
            return !scrollEl.classList.contains("hidden") && !dzEl.classList.contains("hidden");
        }

        function isBatchOpen() {
            return Boolean(batchOpen && batchModalEl && !batchModalEl.classList.contains("hidden") && batchModalEl.dataset.closing !== "1");
        }

        function isAcceptedExt(filename) {
            if (acceptedExts.indexOf(".*") !== -1) return true;
            var ext = getFileExtension(filename);
            return Boolean(ext && acceptedExts.indexOf(ext) !== -1);
        }

        function setProcessing(flag) {
            processing = Boolean(flag);
            dzEl.classList.toggle("is-processing", processing);
            dzEl.setAttribute("aria-busy", String(processing));
        }

        function showError(info) {
            var details = (info && typeof info === "object") ? info : {};
            var msg = details.reasonKey
                ? translate(details.reasonKey, details.reasonText || FALLBACK_TEXT.invalidFile)
                : (details.reasonText || translate(copy.errUnreadableKey, FALLBACK_TEXT.invalidFile));
            if (global.ClivetShell && global.ClivetShell.toast && typeof global.ClivetShell.toast.error === "function") {
                global.ClivetShell.toast.error(msg);
            }
        }

        function clearError() {
            if (global.ClivetShell && global.ClivetShell.toast && typeof global.ClivetShell.toast.dismiss === "function") {
                global.ClivetShell.toast.dismiss("error-toast");
            }
        }

        function hide(animated, onHidden) {
            clearTimeout(exitTimer);
            if (!isVisible()) {
                if (typeof onHidden === "function") onHidden();
                return;
            }
            if (!animated || prefersReducedMotion()) {
                dzEl.classList.remove("is-exiting", "drag-over");
                scrollEl.classList.add("hidden");
                if (typeof onHidden === "function") onHidden();
                return;
            }
            dzEl.classList.add("is-exiting");
            exitTimer = setTimeout(function () {
                exitTimer = 0;
                scrollEl.classList.add("hidden");
                dzEl.classList.remove("is-exiting", "drag-over");
                if (typeof onHidden === "function") onHidden();
            }, 125);
        }

        function show() {
            clearTimeout(exitTimer);
            scrollEl.classList.remove("hidden");
            dzEl.classList.remove("hidden", "is-exiting", "drag-over");
        }

        function setVisible(flag) {
            if (flag) show();
            else hide(false);
        }

        function openPicker() {
            if (destroyed || processing || !inputEl) return;
            inputEl.value = "";
            inputEl.click();
        }

        function showGlobalOverlay() {
            if (!overlayEl) return;
            overlayEl.classList.add("is-visible");
            overlayEl.setAttribute("aria-hidden", "false");
        }

        function hideGlobalOverlay() {
            dragCounter = 0;
            localDragCounter = 0;
            dzEl.classList.remove("drag-over");
            if (!overlayEl) return;
            overlayEl.classList.remove("is-visible");
            overlayEl.setAttribute("aria-hidden", "true");
        }

        function resetBatchDragHighlight() {
            batchDragCounter = 0;
            if (batchListEl) batchListEl.classList.remove("batch-drop-active");
        }

        /* ====================================================================
         * VALIDATION PIPELINE (SINGLE + BATCH WITH BOUNDED CONCURRENCY)
         * ==================================================================== */
        function validateSingleFile(file) {
            var sig = getFileSignature(file);
            var name = file ? String(file.name || "") : "";

            if (!isAcceptedExt(name)) {
                return Promise.resolve({
                    ok: false,
                    pending: false,
                    file: file,
                    name: name,
                    sig: sig,
                    reason: "type",
                    messageKey: copy.errWrongTypeKey,
                    iconTone: "err"
                });
            }

            if (!allowEmpty && typeof file.size === "number" && file.size === 0) {
                return Promise.resolve({
                    ok: false,
                    pending: false,
                    file: file,
                    name: name,
                    sig: sig,
                    reason: "empty",
                    messageKey: copy.errEmptyKey,
                    iconTone: "err"
                });
            }

            if (validateFile) {
                return Promise.resolve().then(function () {
                    return validateFile(file);
                }).then(function (res) {
                    if (res && res.ok) {
                        return {
                            ok: true,
                            pending: false,
                            file: file,
                            name: name,
                            sig: sig,
                            data: res.data !== undefined ? res.data : null,
                            metaText: res.metaText ? String(res.metaText) : "",
                            detailText: res.detailText ? String(res.detailText) : ""
                        };
                    }
                    return {
                        ok: false,
                        pending: false,
                        file: file,
                        name: name,
                        sig: sig,
                        reason: (res && res.reason) || "parse",
                        messageKey: (res && res.messageKey) || copy.errUnreadableKey,
                        messageText: (res && res.messageText) || "",
                        iconTone: (res && res.iconTone) || "err"
                    };
                }, function () {
                    return {
                        ok: false,
                        pending: false,
                        file: file,
                        name: name,
                        sig: sig,
                        reason: "parse",
                        messageKey: copy.errUnreadableKey,
                        iconTone: "err"
                    };
                });
            }

            if (!probeReadability) {
                return Promise.resolve({
                    ok: true,
                    pending: false,
                    file: file,
                    name: name,
                    sig: sig,
                    data: null,
                    metaText: formatFileSize(file.size)
                });
            }

            return probeFileReadable(file).then(function (status) {
                if (status === "ok" || (allowEmpty && status === "empty")) {
                    return {
                        ok: true,
                        pending: false,
                        file: file,
                        name: name,
                        sig: sig,
                        data: null,
                        metaText: formatFileSize(file.size)
                    };
                }
                return {
                    ok: false,
                    pending: false,
                    file: file,
                    name: name,
                    sig: sig,
                    reason: status === "empty" ? "empty" : "unreadable",
                    messageKey: status === "empty" ? copy.errEmptyKey : copy.errUnreadableKey,
                    iconTone: "err"
                };
            });
        }

        function compareBatchItems(a, b) {
            function rank(item) {
                if (item.pending) return 1;
                if (item.ok) return 0;
                if (item.reason === "empty" || item.reason === "parse" || item.reason === "unreadable") return 2;
                return 3;
            }
            var diff = rank(a) - rank(b);
            if (diff !== 0) return diff;
            return (a.order || 0) - (b.order || 0);
        }

        function emitReject(reason, messageKey, messageText, file, source) {
            var isGlobal = source === "drop-global" || !isVisible();
            var payload = {
                reason: reason,
                messageKey: messageKey,
                messageText: messageText || "",
                file: file || null
            };
            if (onReject) {
                onReject(payload, { source: source, isGlobal: isGlobal });
            } else {
                showError({ reasonKey: messageKey, reasonText: messageText, file: file });
            }
        }

        /* ====================================================================
         * BATCH MODAL RENDERER, STATE & LIFECYCLE (1:1 SWRBC-FLASHER.HTML)
         * ==================================================================== */
        function renderBatchRows() {
            if (!batchListEl || !batchState) return;
            var items = batchState.items;
            var nameCounts = Object.create(null);
            var seenNames = Object.create(null);

            for (var c = 0; c < items.length; c++) {
                var nm = items[c].name || "";
                nameCounts[nm] = (nameCounts[nm] || 0) + 1;
            }

            var htmlParts = new Array(items.length);
            for (var i = 0; i < items.length; i++) {
                var item = items[i];
                var baseName = item.name || "";
                seenNames[baseName] = (seenNames[baseName] || 0) + 1;
                var occ = seenNames[baseName];
                var suffix = nameCounts[baseName] > 1 ? (" (" + occ + "/" + nameCounts[baseName] + ")") : "";
                var displayName = escapeHtml(baseName + suffix);

                if (item.pending) {
                    htmlParts[i] =
                        '<div aria-disabled="true" class="batch-row batch-row-disabled">' +
                            '<span class="batch-checkbox-spacer" aria-hidden="true"></span>' +
                            '<span class="batch-status-icon is-pending" aria-hidden="true">' + SVG_SPINNER_14 + "</span>" +
                            '<span class="batch-filename" data-hud-if-truncated="1" data-tip-title="' + displayName + '">' + displayName + "</span>" +
                        "</div>";
                } else if (item.ok) {
                    var isSel = item.sig === batchState.selectedSig;
                    var metaBadge = item.metaText
                        ? ('<span class="neutral-badge batch-meta-pill">' + escapeHtml(item.metaText) + "</span>")
                        : "";
                    htmlParts[i] =
                        '<div role="radio" tabindex="' + (isSel ? "0" : "-1") + '" aria-checked="' + String(isSel) + '" data-batch-idx="' + i + '" class="batch-row">' +
                            '<span class="batch-checkbox" aria-hidden="true">' + SVG_CHECK_12 + "</span>" +
                            '<span data-batch-status-icon="1" class="batch-status-icon is-valid" aria-hidden="true">' + SVG_CHECK_14_POP + "</span>" +
                            '<span class="batch-filename" data-hud-if-truncated="1" data-tip-title="' + displayName + '">' + displayName + "</span>" +
                            metaBadge +
                        "</div>";
                } else {
                    var errKey = item.messageKey || copy.errUnreadableKey;
                    var errMsg = item.messageText || translate(errKey, FALLBACK_TEXT.invalidFile);
                    var safeErr = escapeHtml(errMsg);
                    var toneClass = item.iconTone === "warn" ? "is-warn" : "is-err";
                    var errSvg = item.iconTone === "warn" ? SVG_WARN_14 : SVG_ERR_14;
                    htmlParts[i] =
                        '<div aria-disabled="true" class="batch-row batch-row-disabled">' +
                            '<span class="batch-checkbox-spacer" aria-hidden="true"></span>' +
                            '<span tabindex="0" data-batch-status-icon="1" data-err-i18n="' + escapeHtml(errKey) + '" data-err-msg="' + safeErr + '" data-tip-title="' + safeErr + '" aria-label="' + safeErr + '" class="batch-status-icon ' + toneClass + '">' +
                                errSvg +
                            "</span>" +
                            '<span class="batch-filename" data-hud-if-truncated="1" data-tip-title="' + displayName + '">' + displayName + "</span>" +
                        "</div>";
                }
            }

            batchListEl.innerHTML = htmlParts.join("");
            syncBatchControls();
        }

        function syncBatchControls() {
            if (!batchState) return;
            var items = batchState.items;
            var validCount = 0;
            var hasPending = false;
            var selectedExists = false;

            for (var i = 0; i < items.length; i++) {
                if (items[i].pending) hasPending = true;
                if (items[i].ok) {
                    validCount++;
                    if (items[i].sig === batchState.selectedSig) selectedExists = true;
                }
            }

            if (!selectedExists) {
                batchState.selectedSig = "";
                for (var j = 0; j < items.length; j++) {
                    if (items[j].ok) {
                        batchState.selectedSig = items[j].sig;
                        selectedExists = true;
                        break;
                    }
                }
            }

            if (batchListEl) {
                var rows = batchListEl.querySelectorAll("[data-batch-idx]");
                for (var r = 0; r < rows.length; r++) {
                    var idx = Number(rows[r].getAttribute("data-batch-idx"));
                    var it = items[idx];
                    var isSel = Boolean(it && it.ok && it.sig === batchState.selectedSig);
                    rows[r].setAttribute("aria-checked", String(isSel));
                    rows[r].setAttribute("tabindex", isSel ? "0" : "-1");
                }
            }

            if (batchConfirmBtn) {
                batchConfirmBtn.disabled = !selectedExists || hasPending;
            }

            if (batchHintEl && batchHintTextEl) {
                if (validCount >= 2) {
                    var others = validCount - 1;
                    var hintTpl = others === 1
                        ? translate(copy.batchShelfHintOneKey, FALLBACK_TEXT.batch_shelfHintOne)
                        : translate(copy.batchShelfHintKey, FALLBACK_TEXT.batch_shelfHint);
                    batchHintTextEl.textContent = hintTpl.replace(/\{count\}/g, String(others));
                    batchHintEl.classList.remove("hidden");
                } else {
                    batchHintEl.classList.add("hidden");
                }
            }
        }

        function setBatchModalVisible(openFlag, onSettled) {
            if (!batchModalEl) return;
            if (!openFlag && (batchModalEl.dataset.closing === "1" || batchModalEl.classList.contains("hidden"))) return;

            clearTimeout(batchModalEl._closeTimer);
            if (batchModalEl._openRaf) {
                cancelAnimationFrame(batchModalEl._openRaf);
                batchModalEl._openRaf = 0;
            }
            if (batchModalEl._onTransitionEnd && batchSheetEl) {
                batchSheetEl.removeEventListener("transitionend", batchModalEl._onTransitionEnd);
                batchModalEl._onTransitionEnd = null;
            }

            var reduced = prefersReducedMotion();

            if (openFlag) {
                if (global.ClivetShell && global.ClivetShell.hud) global.ClivetShell.hud.hide(true);
                delete batchModalEl.dataset.closing;
                batchModalEl.setAttribute("aria-hidden", "false");
                batchModalEl.classList.remove("hidden", "is-closing");
                batchOpen = true;
                if (onBatchStateChange) onBatchStateChange(true);

                if (reduced) {
                    batchModalEl.classList.add("is-open");
                    if (typeof onSettled === "function") onSettled();
                    return;
                }
                void batchModalEl.offsetWidth;
                batchModalEl._openRaf = requestAnimationFrame(function () {
                    batchModalEl._openRaf = 0;
                    if (batchModalEl.classList.contains("hidden") || batchModalEl.dataset.closing === "1") return;
                    batchModalEl.classList.add("is-open");
                    if (typeof onSettled === "function") onSettled();
                });
                return;
            }

            batchOpen = false;
            if (global.ClivetShell && global.ClivetShell.hud) global.ClivetShell.hud.hide(true);
            resetBatchDragHighlight();
            batchModalEl.setAttribute("aria-hidden", "true");

            function finishClose() {
                if (onBatchStateChange) onBatchStateChange(false);
                if (typeof onSettled === "function") onSettled();
            }

            if (reduced || !batchModalEl.classList.contains("is-open")) {
                delete batchModalEl.dataset.closing;
                batchModalEl.classList.remove("is-open", "is-closing");
                batchModalEl.classList.add("hidden");
                finishClose();
                return;
            }

            batchModalEl.dataset.closing = "1";
            batchModalEl.classList.add("is-closing");
            batchModalEl.classList.remove("is-open");

            function finalizeClose(e) {
                if (e && batchSheetEl && (e.target !== batchSheetEl || e.propertyName !== "transform")) return;
                if (batchSheetEl && batchModalEl._onTransitionEnd) {
                    batchSheetEl.removeEventListener("transitionend", batchModalEl._onTransitionEnd);
                }
                batchModalEl._onTransitionEnd = null;
                clearTimeout(batchModalEl._closeTimer);
                if (batchModalEl.classList.contains("hidden") || batchModalEl.classList.contains("is-open")) return;
                delete batchModalEl.dataset.closing;
                batchModalEl.classList.remove("is-closing");
                batchModalEl.classList.add("hidden");
                finishClose();
            }

            if (batchSheetEl) {
                batchModalEl._onTransitionEnd = finalizeClose;
                batchSheetEl.addEventListener("transitionend", finalizeClose);
            }
            batchModalEl._closeTimer = setTimeout(function () { finalizeClose(null); }, 240);
        }

        function focusFirstBatchControl() {
            if (!batchModalEl || !isBatchOpen()) return;
            var selRow = batchListEl ? batchListEl.querySelector('[data-batch-idx][aria-checked="true"]') : null;
            var firstRow = batchListEl ? batchListEl.querySelector("[data-batch-idx]") : null;
            var target = selRow || firstRow || batchCancelBtn || batchCloseBtn;
            if (target && typeof target.focus === "function") {
                target.focus({ preventScroll: true });
            }
        }

        function openBatchSession(files, meta) {
            if (!batchModalEl) return;
            var session = ++batchSessionSeq;
            var uniqueFiles = [];
            var seenSigs = Object.create(null);

            for (var i = 0; i < files.length; i++) {
                var f = files[i];
                var s = getFileSignature(f);
                if (seenSigs[s]) continue;
                seenSigs[s] = true;
                uniqueFiles.push(f);
            }

            if (uniqueFiles.length === 1) {
                handleSingleFileFlow(uniqueFiles[0], meta);
                return;
            }

            lastBatchTrigger = document.activeElement;
            batchState = {
                session: session,
                orderSeq: uniqueFiles.length,
                selectedSig: "",
                meta: meta || {},
                items: uniqueFiles.map(function (f, idx) {
                    return {
                        ok: false,
                        pending: true,
                        file: f,
                        name: String(f.name || ""),
                        sig: getFileSignature(f),
                        order: idx
                    };
                })
            };

            var openedEarly = false;
            var revealTimer = setTimeout(function () {
                if (destroyed || !batchState || batchState.session !== session || openedEarly) return;
                openedEarly = true;
                renderBatchRows();
                if (batchListEl) batchListEl.scrollTop = 0;
                setBatchModalVisible(true, focusFirstBatchControl);
            }, 55);

            runWithConcurrency(uniqueFiles, 2, function (file, idx) {
                return validateSingleFile(file).then(function (res) {
                    res.order = idx;
                    if (!destroyed && batchState && batchState.session === session) {
                        for (var k = 0; k < batchState.items.length; k++) {
                            if (batchState.items[k].sig === res.sig && batchState.items[k].pending) {
                                batchState.items[k] = res;
                                break;
                            }
                        }
                        if (openedEarly) {
                            if (!batchState.selectedSig && res.ok) batchState.selectedSig = res.sig;
                            renderBatchRows();
                        }
                    }
                    return res;
                });
            }).then(function () {
                clearTimeout(revealTimer);
                if (destroyed || !batchState || batchState.session !== session) return;

                batchState.items.sort(compareBatchItems);
                if (!batchState.selectedSig) {
                    for (var v = 0; v < batchState.items.length; v++) {
                        if (batchState.items[v].ok) {
                            batchState.selectedSig = batchState.items[v].sig;
                            break;
                        }
                    }
                }
                renderBatchRows();

                if (!openedEarly) {
                    if (batchListEl) batchListEl.scrollTop = 0;
                    setBatchModalVisible(true, focusFirstBatchControl);
                } else {
                    focusFirstBatchControl();
                }
            });
        }

        function mergeFilesIntoOpenBatch(files) {
            if (!batchState || !isBatchOpen()) return;
            var session = batchState.session;
            var existingSigs = Object.create(null);
            for (var e = 0; e < batchState.items.length; e++) {
                existingSigs[batchState.items[e].sig] = true;
            }

            var additions = [];
            for (var i = 0; i < files.length; i++) {
                var f = files[i];
                var sig = getFileSignature(f);
                if (existingSigs[sig]) continue;
                existingSigs[sig] = true;
                var ord = batchState.orderSeq++;
                additions.push({ file: f, sig: sig, order: ord });
                batchState.items.push({
                    ok: false,
                    pending: true,
                    file: f,
                    name: String(f.name || ""),
                    sig: sig,
                    order: ord
                });
            }

            if (additions.length === 0) return;

            var focusedRow = document.activeElement && document.activeElement.closest
                ? document.activeElement.closest("#batch-file-list [data-batch-idx]")
                : null;
            var focusedSig = focusedRow && batchState.items[Number(focusedRow.getAttribute("data-batch-idx"))]
                ? batchState.items[Number(focusedRow.getAttribute("data-batch-idx"))].sig
                : "";

            renderBatchRows();

            runWithConcurrency(additions, 2, function (entry) {
                return validateSingleFile(entry.file).then(function (res) {
                    res.order = entry.order;
                    if (!destroyed && batchState && batchState.session === session) {
                        for (var k = 0; k < batchState.items.length; k++) {
                            if (batchState.items[k].sig === res.sig) {
                                batchState.items[k] = res;
                                break;
                            }
                        }
                    }
                    return res;
                });
            }).then(function () {
                if (destroyed || !batchState || batchState.session !== session) return;
                batchState.items.sort(compareBatchItems);
                renderBatchRows();

                if (focusedSig && batchListEl) {
                    for (var idx = 0; idx < batchState.items.length; idx++) {
                        if (batchState.items[idx].sig === focusedSig && batchState.items[idx].ok) {
                            var rowEl = batchListEl.querySelector('[data-batch-idx="' + idx + '"]');
                            if (rowEl) rowEl.focus({ preventScroll: true });
                            break;
                        }
                    }
                }
            });
        }

        function selectBatchIndex(idx) {
            if (!batchState || !batchState.items[idx]) return;
            var item = batchState.items[idx];
            if (!item.ok || item.pending) return;
            if (batchState.selectedSig === item.sig) return;
            batchState.selectedSig = item.sig;
            syncBatchControls();
        }

        function closeBatch(restoreFocus) {
            if (!batchModalEl || !batchOpen) return;
            var trigger = restoreFocus !== false ? lastBatchTrigger : null;
            lastBatchTrigger = null;
            batchSessionSeq++;
            batchState = null;
            setBatchModalVisible(false, function () {
                if (batchListEl) batchListEl.innerHTML = "";
                if (trigger && document.contains(trigger) && typeof trigger.focus === "function") {
                    trigger.focus({ preventScroll: true });
                }
            });
        }

        function confirmBatch() {
            if (!batchState || !batchState.selectedSig) return;
            var validItems = [];
            var selectedItem = null;
            for (var i = 0; i < batchState.items.length; i++) {
                var it = batchState.items[i];
                if (it.pending) return;
                if (it.ok) {
                    validItems.push(it);
                    if (it.sig === batchState.selectedSig) selectedItem = it;
                }
            }
            if (!selectedItem) return;

            var meta = batchState.meta || {};
            lastBatchTrigger = null;
            batchSessionSeq++;
            batchState = null;

            setBatchModalVisible(false, function () {
                if (batchListEl) batchListEl.innerHTML = "";
                if (onBatchConfirm) {
                    onBatchConfirm({ selectedItem: selectedItem, validItems: validItems }, meta);
                } else if (onSingleFile) {
                    onSingleFile(selectedItem, meta);
                } else if (onFiles) {
                    onFiles([selectedItem.file], meta);
                }
            });
        }

        /* ====================================================================
         * UNIFIED INGESTION ENTRY POINT
         * ==================================================================== */
        function handleSingleFileFlow(file, meta) {
            if (destroyed || processing) return;
            setProcessing(true);
            validateSingleFile(file).then(function (res) {
                if (destroyed) return;
                setProcessing(false);
                if (!res.ok) {
                    emitReject(res.reason, res.messageKey, res.messageText, res.file, (meta && meta.source) || "picker");
                    return;
                }
                if (onSingleFile) {
                    onSingleFile(res, meta || {});
                } else if (onFiles) {
                    onFiles([res.file], meta || {});
                }
            });
        }

        function ingestFiles(rawFiles, meta) {
            if (destroyed || processing) return;
            var m = (meta && typeof meta === "object") ? meta : {};
            var source = m.source || "picker";
            var list = [];
            if (rawFiles && rawFiles.length > 0) {
                for (var i = 0; i < rawFiles.length; i++) {
                    if (rawFiles[i]) list.push(rawFiles[i]);
                }
            }

            if (list.length === 0) {
                if (m.sawDirectory) {
                    emitReject("directory", copy.errDirectoryKey || copy.errWrongTypeKey, "", null, source);
                }
                return;
            }

            if (enableBatchModal && isBatchOpen()) {
                mergeFilesIntoOpenBatch(list);
                return;
            }

            if (list.length === 1 || !enableBatchModal) {
                handleSingleFileFlow(list[0], m);
                return;
            }

            openBatchSession(list, m);
        }

        /* ====================================================================
         * I18N REFRESH (HERO + GLOBAL OVERLAY + LIVE #batch-modal)
         * ==================================================================== */
        function refreshI18n() {
            if (uploadTitleEl) {
                uploadTitleEl.textContent = translate(copy.uploadTitleKey, FALLBACK_TEXT.ui_uploadTitle);
            }
            if (uploadSubEl) {
                var subTxt = translate(copy.uploadSubKey, FALLBACK_TEXT.ui_uploadSub);
                uploadSubEl.textContent = subTxt;
                uploadSubEl.classList.toggle("hidden", !subTxt);
            }
            if (headEl && !showHeroHead) {
                headEl.classList.add("hidden");
            }

            var activeDescKey = touchMode && copy.descTouchKey ? copy.descTouchKey : copy.descKey;
            var descTxt = translate(activeDescKey, translate(copy.descKey, FALLBACK_TEXT.ui_desc));
            if (descEl) descEl.textContent = descTxt;
            dzEl.setAttribute("aria-label", descTxt);

            if (formatEl) {
                var fmtTxt = copy.formatKey ? translate(copy.formatKey, FALLBACK_TEXT.ui_supportedFormat) : "";
                formatEl.textContent = fmtTxt;
                formatEl.classList.toggle("hidden", !fmtTxt);
            }
            if (orTextEl) orTextEl.textContent = translate(copy.orKey, FALLBACK_TEXT.ui_or);
            if (browseLblEl) browseLblEl.textContent = translate(copy.browseKey, FALLBACK_TEXT.ui_btn);
            if (procTextEl) procTextEl.textContent = translate(copy.processingKey, FALLBACK_TEXT.ui_processing);

            if (overlayTitleEl) {
                overlayTitleEl.textContent = translate(copy.globalTitleKey, FALLBACK_TEXT.ui_dropUpdate);
            }

            if (batchTitleEl) {
                batchTitleEl.textContent = translate(copy.batchTitleKey, FALLBACK_TEXT.batch_modalTitle);
            }
            if (batchCloseBtn) {
                batchCloseBtn.setAttribute("aria-label", translate(copy.closePanelKey, FALLBACK_TEXT.ui_closePanel));
            }
            if (batchCancelLbl) {
                batchCancelLbl.textContent = translate(copy.batchCancelKey, FALLBACK_TEXT.cancel);
            }
            if (batchConfirmLbl) {
                batchConfirmLbl.textContent = translate(copy.batchConfirmKey, FALLBACK_TEXT.batch_confirmOne);
            }

            if (batchListEl && batchState) {
                batchListEl.querySelectorAll("[data-err-i18n]").forEach(function (el) {
                    var key = el.getAttribute("data-err-i18n");
                    if (!key) return;
                    var msg = translate(key, FALLBACK_TEXT.invalidFile);
                    el.setAttribute("data-err-msg", msg);
                    el.setAttribute("data-tip-title", msg);
                    el.setAttribute("aria-label", msg);
                });
                syncBatchControls();
            }
        }

        /* ====================================================================
         * DOM & KEYBOARD EVENT BINDINGS
         * ==================================================================== */
        function handleZoneClick(e) {
            if (processing || e.target === inputEl) return;
            openPicker();
        }

        function handleZoneKeyDown(e) {
            if (processing || !isVisible()) return;
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openPicker();
            }
        }

        function handleInputClick(e) {
            e.stopPropagation();
        }

        function handleInputChange() {
            if (!inputEl || !inputEl.files || inputEl.files.length === 0) return;
            var chosen = Array.prototype.slice.call(inputEl.files);
            inputEl.value = "";
            ingestFiles(chosen, { source: "picker", sawDirectory: false });
        }

        dzEl.addEventListener("click", handleZoneClick);
        dzEl.addEventListener("keydown", handleZoneKeyDown);
        inputEl.addEventListener("click", handleInputClick);
        inputEl.addEventListener("change", handleInputChange);

        /* Batch Modal Interactions + Live Drop-to-Merge */
        function handleBatchBgClick() { closeBatch(true); }
        function handleBatchCloseClick() { closeBatch(true); }
        function handleBatchCancelClick() { closeBatch(true); }
        function handleBatchConfirmClick() { confirmBatch(); }

        function handleBatchListClick(e) {
            if (e.target && e.target.closest && e.target.closest("[data-batch-status-icon]")) return;
            var row = e.target && e.target.closest ? e.target.closest("[data-batch-idx]") : null;
            if (row) selectBatchIndex(Number(row.getAttribute("data-batch-idx")));
        }

        function handleBatchListKeyDown(e) {
            if (!batchListEl) return;
            var rows = Array.prototype.slice.call(batchListEl.querySelectorAll("[data-batch-idx]"));
            var row = e.target && e.target.closest ? e.target.closest("[data-batch-idx]") : null;

            if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                if (rows.length === 0) return;
                e.preventDefault();
                var posNext = row ? rows.indexOf(row) : -1;
                var nextRow = rows[(posNext + 1) % rows.length];
                selectBatchIndex(Number(nextRow.getAttribute("data-batch-idx")));
                nextRow.focus({ preventScroll: true });
            } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                if (rows.length === 0) return;
                e.preventDefault();
                var posPrev = row ? rows.indexOf(row) : 0;
                var prevRow = rows[(posPrev - 1 + rows.length) % rows.length];
                selectBatchIndex(Number(prevRow.getAttribute("data-batch-idx")));
                prevRow.focus({ preventScroll: true });
            } else if (e.key === "Home" && rows.length > 0) {
                e.preventDefault();
                selectBatchIndex(Number(rows[0].getAttribute("data-batch-idx")));
                rows[0].focus({ preventScroll: true });
            } else if (e.key === "End" && rows.length > 0) {
                e.preventDefault();
                var lastRow = rows[rows.length - 1];
                selectBatchIndex(Number(lastRow.getAttribute("data-batch-idx")));
                lastRow.focus({ preventScroll: true });
            } else if ((e.key === "Enter" || e.key === " ") && row) {
                e.preventDefault();
                selectBatchIndex(Number(row.getAttribute("data-batch-idx")));
            }
        }

        function handleBatchDragEnter(e) {
            if (!isFileDragEvent(e) || !isBatchOpen()) return;
            e.preventDefault();
            e.stopPropagation();
            batchDragCounter++;
            if (batchListEl) batchListEl.classList.add("batch-drop-active");
        }

        function handleBatchDragOver(e) {
            if (!isFileDragEvent(e) || !isBatchOpen()) return;
            e.preventDefault();
            e.stopPropagation();
            if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
            if (batchListEl) batchListEl.classList.add("batch-drop-active");
        }

        function handleBatchDragLeave(e) {
            if (batchDragCounter === 0) return;
            e.stopPropagation();
            var leftViewport = e.relatedTarget === null && (
                e.clientX <= 0 || e.clientY <= 0 ||
                e.clientX >= global.innerWidth || e.clientY >= global.innerHeight
            );
            batchDragCounter = leftViewport ? 0 : Math.max(0, batchDragCounter - 1);
            if (batchDragCounter === 0 && batchListEl) {
                batchListEl.classList.remove("batch-drop-active");
            }
        }

        function handleBatchDrop(e) {
            if (!isBatchOpen()) return;
            var hasFiles = isFileDragEvent(e) || Boolean(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0);
            if (!hasFiles) return;
            e.preventDefault();
            e.stopPropagation();
            resetBatchDragHighlight();
            hideGlobalOverlay();
            var extracted = extractDroppedFiles(e.dataTransfer);
            if (extracted.files.length > 0) {
                mergeFilesIntoOpenBatch(extracted.files);
            } else if (extracted.sawDirectory) {
                emitReject("directory", copy.errDirectoryKey || copy.errWrongTypeKey, "", null, "drop-batch");
            }
        }

        function handleDocumentKeyDown(e) {
            if (!isBatchOpen()) return;
            if (e.key === "Tab" && batchSheetEl && global.ClivetShell && global.ClivetShell.util) {
                global.ClivetShell.util.trapFocusInContainer(batchSheetEl, e);
            }
        }

        if (batchModalEl) {
            if (batchBgEl) batchBgEl.addEventListener("click", handleBatchBgClick);
            if (batchCloseBtn) batchCloseBtn.addEventListener("click", handleBatchCloseClick);
            if (batchCancelBtn) batchCancelBtn.addEventListener("click", handleBatchCancelClick);
            if (batchConfirmBtn) batchConfirmBtn.addEventListener("click", handleBatchConfirmClick);
            if (batchListEl) {
                batchListEl.addEventListener("click", handleBatchListClick);
                batchListEl.addEventListener("keydown", handleBatchListKeyDown);
            }
            batchModalEl.addEventListener("dragenter", handleBatchDragEnter);
            batchModalEl.addEventListener("dragover", handleBatchDragOver);
            batchModalEl.addEventListener("dragleave", handleBatchDragLeave);
            batchModalEl.addEventListener("drop", handleBatchDrop);
            document.addEventListener("keydown", handleDocumentKeyDown);
        }

        /* Local Drag & Drop (when global drop is disabled) */
        function handleLocalDragEnter(e) {
            if (!isFileDragEvent(e)) return;
            e.preventDefault();
            e.stopPropagation();
            if (processing || !canAcceptDrop()) return;
            localDragCounter++;
            dzEl.classList.add("drag-over");
        }

        function handleLocalDragOver(e) {
            if (!isFileDragEvent(e)) return;
            e.preventDefault();
            e.stopPropagation();
            var allowed = !processing && canAcceptDrop();
            if (e.dataTransfer) e.dataTransfer.dropEffect = allowed ? "copy" : "none";
            if (!allowed) dzEl.classList.remove("drag-over");
            else dzEl.classList.add("drag-over");
        }

        function handleLocalDragLeave(e) {
            if (!isFileDragEvent(e)) return;
            e.stopPropagation();
            if (localDragCounter > 0) localDragCounter--;
            if (localDragCounter === 0 || (e.relatedTarget && !dzEl.contains(e.relatedTarget))) {
                localDragCounter = 0;
                dzEl.classList.remove("drag-over");
            }
        }

        function handleLocalDrop(e) {
            var hasFiles = isFileDragEvent(e) || Boolean(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0);
            if (!hasFiles) return;
            e.preventDefault();
            e.stopPropagation();
            localDragCounter = 0;
            dzEl.classList.remove("drag-over");
            if (processing || !canAcceptDrop()) return;
            var extracted = extractDroppedFiles(e.dataTransfer);
            ingestFiles(extracted.files, { source: "drop-local", sawDirectory: extracted.sawDirectory });
        }

        /* Global Drag & Drop (1:1 Armored Counter + Frosted Overlay) */
        function handleGlobalDragEnter(e) {
            if (!isFileDragEvent(e) || isBatchOpen()) return;
            e.preventDefault();
            if (processing || !canAcceptDrop()) return;
            if (dragCounter === 0 && global.ClivetShell && global.ClivetShell.hud) {
                global.ClivetShell.hud.hide(true);
            }
            dragCounter++;
            if (isGlobalOverlayMode()) {
                showGlobalOverlay();
            } else {
                dzEl.classList.add("drag-over");
            }
        }

        function handleGlobalDragOver(e) {
            if (!isFileDragEvent(e) || isBatchOpen()) return;
            e.preventDefault();
            var allowed = !processing && canAcceptDrop();
            if (e.dataTransfer) e.dataTransfer.dropEffect = allowed ? "copy" : "none";
            if (!allowed) {
                hideGlobalOverlay();
                return;
            }
            if (isGlobalOverlayMode()) {
                if (overlayEl && !overlayEl.classList.contains("is-visible")) {
                    dragCounter = Math.max(1, dragCounter);
                    showGlobalOverlay();
                }
            } else {
                dzEl.classList.add("drag-over");
            }
        }

        function handleGlobalDragLeave(e) {
            if (!isFileDragEvent(e) || isBatchOpen()) return;
            var overlayActive = Boolean(overlayEl && overlayEl.classList.contains("is-visible"));
            var inlineActive = dzEl.classList.contains("drag-over");
            if (dragCounter === 0 && !overlayActive && !inlineActive) return;

            var outOfViewport = e.clientX <= 0 || e.clientY <= 0 || e.clientX >= global.innerWidth || e.clientY >= global.innerHeight;
            var isEditableShadow = Boolean(e.target && e.target.nodeType === 1 && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA"));
            if (outOfViewport || (!e.relatedTarget && !isEditableShadow)) {
                hideGlobalOverlay();
                return;
            }
            dragCounter = Math.max(0, dragCounter - 1);
            if (dragCounter === 0) hideGlobalOverlay();
        }

        function handleGlobalDrop(e) {
            if (isBatchOpen()) return;
            var hasFiles = isFileDragEvent(e) || Boolean(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0);
            if (!hasFiles) return;
            e.preventDefault();
            var wasGlobalMode = isGlobalOverlayMode();
            hideGlobalOverlay();
            if (processing || !canAcceptDrop()) return;
            var extracted = extractDroppedFiles(e.dataTransfer);
            ingestFiles(extracted.files, {
                source: wasGlobalMode ? "drop-global" : "drop-local",
                sawDirectory: extracted.sawDirectory
            });
        }

        function handleDragResetAll() {
            hideGlobalOverlay();
            resetBatchDragHighlight();
        }

        if (enableGlobalDrop) {
            global.addEventListener("dragenter", handleGlobalDragEnter, false);
            global.addEventListener("dragover", handleGlobalDragOver, false);
            global.addEventListener("dragleave", handleGlobalDragLeave, false);
            global.addEventListener("drop", handleGlobalDrop, false);
            global.addEventListener("dragend", handleDragResetAll);
            global.addEventListener("blur", handleDragResetAll);
            global.addEventListener("pagehide", handleDragResetAll);
        } else {
            dzEl.addEventListener("dragenter", handleLocalDragEnter);
            dzEl.addEventListener("dragover", handleLocalDragOver);
            dzEl.addEventListener("dragleave", handleLocalDragLeave);
            dzEl.addEventListener("drop", handleLocalDrop);
            global.addEventListener("dragend", handleDragResetAll);
            global.addEventListener("blur", handleDragResetAll);
        }

        refreshI18n();

        function destroy() {
            if (destroyed) return;
            destroyed = true;
            clearTimeout(exitTimer);
            batchSessionSeq++;
            batchState = null;
            handleDragResetAll();

            dzEl.removeEventListener("click", handleZoneClick);
            dzEl.removeEventListener("keydown", handleZoneKeyDown);
            inputEl.removeEventListener("click", handleInputClick);
            inputEl.removeEventListener("change", handleInputChange);

            if (batchModalEl) {
                if (batchBgEl) batchBgEl.removeEventListener("click", handleBatchBgClick);
                if (batchCloseBtn) batchCloseBtn.removeEventListener("click", handleBatchCloseClick);
                if (batchCancelBtn) batchCancelBtn.removeEventListener("click", handleBatchCancelClick);
                if (batchConfirmBtn) batchConfirmBtn.removeEventListener("click", handleBatchConfirmClick);
                if (batchListEl) {
                    batchListEl.removeEventListener("click", handleBatchListClick);
                    batchListEl.removeEventListener("keydown", handleBatchListKeyDown);
                }
                batchModalEl.removeEventListener("dragenter", handleBatchDragEnter);
                batchModalEl.removeEventListener("dragover", handleBatchDragOver);
                batchModalEl.removeEventListener("dragleave", handleBatchDragLeave);
                batchModalEl.removeEventListener("drop", handleBatchDrop);
                document.removeEventListener("keydown", handleDocumentKeyDown);
                if (ownsBatchModal && batchModalEl.parentNode) {
                    batchModalEl.parentNode.removeChild(batchModalEl);
                }
            }

            if (enableGlobalDrop) {
                global.removeEventListener("dragenter", handleGlobalDragEnter, false);
                global.removeEventListener("dragover", handleGlobalDragOver, false);
                global.removeEventListener("dragleave", handleGlobalDragLeave, false);
                global.removeEventListener("drop", handleGlobalDrop, false);
                global.removeEventListener("dragend", handleDragResetAll);
                global.removeEventListener("blur", handleDragResetAll);
                global.removeEventListener("pagehide", handleDragResetAll);
            } else {
                dzEl.removeEventListener("dragenter", handleLocalDragEnter);
                dzEl.removeEventListener("dragover", handleLocalDragOver);
                dzEl.removeEventListener("dragleave", handleLocalDragLeave);
                dzEl.removeEventListener("drop", handleLocalDrop);
                global.removeEventListener("dragend", handleDragResetAll);
                global.removeEventListener("blur", handleDragResetAll);
            }

            if (ownsOverlay && overlayEl && overlayEl.parentNode) {
                overlayEl.parentNode.removeChild(overlayEl);
            }
            if (scrollEl.parentNode) {
                scrollEl.parentNode.removeChild(scrollEl);
            }
        }

        return Object.freeze({
            el: dzEl,
            scrollEl: scrollEl,
            inputEl: inputEl,
            overlayEl: overlayEl,
            batchModalEl: batchModalEl,
            openPicker: openPicker,
            ingestFiles: ingestFiles,
            setProcessing: setProcessing,
            showError: showError,
            clearError: clearError,
            isBatchOpen: isBatchOpen,
            closeBatch: closeBatch,
            hide: hide,
            show: show,
            setVisible: setVisible,
            isVisible: isVisible,
            hideGlobalOverlay: hideGlobalOverlay,
            refreshI18n: refreshI18n,
            destroy: destroy
        });
    }

    var ClivetDropzone = Object.freeze({
        create: create,
        bindDropSurface: bindDropSurface,
        extractDroppedFiles: extractDroppedFiles,
        probeFileReadable: probeFileReadable,
        getFileExtension: getFileExtension,
        getFileSignature: getFileSignature,
        formatFileSize: formatFileSize
    });

    global.ClivetDropzone = ClivetDropzone;
})(typeof window !== "undefined" ? window : globalThis);