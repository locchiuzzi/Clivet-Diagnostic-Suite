/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — SEMANTIC DICTIONARY (SIEMENS W0i MF)
 * File: tools/analyzers/dicts/siemens-w0i_mf-dict.js
 * 100% Offline, file:// + https:// Compatible, Zero-CDN, Classic IIFE
 * Exposes: window.CLIVET_ANALYZER_DICT (frozen)
 *
 * Resolution chain per key:
 *   1. Active UI language (en, it, de, fr, es, zh, pt, ru, ja, ko, tr, pl, nl, sv, da, fi)
 *   2. English fallback ("en")
 *   3. Original raw .txt string (unmodified, no underline, no tooltip)
 * ============================================================================ */

(function (global) {
    "use strict";

    global.CLIVET_ANALYZER_DICT = Object.freeze({
        controller: "W0i_MF",
        entries: {
            /*
            "aoCenOutPrc.ModSupplyFan.S_Ao0-10": {
                en: "Supply Fan Modulation (0–10 V)",
                it: "Modulazione ventilatore di mandata (0–10 V)",
                de: "Zuluftventilator-Modulation (0–10 V)",
                fr: "Modulation ventilateur de soufflage (0–10 V)",
                es: "Modulación ventilador de impulsión (0–10 V)",
                zh: "送风机调节 (0–10 V)",
                pt: "Modulação do ventilador de insuflação (0–10 V)",
                ru: "Модуляция приточного вентилятора (0–10 В)",
                ja: "給気ファン変調 (0–10 V)",
                ko: "급기 팬 변조 (0–10 V)",
                tr: "Üfleme Fanı Modülasyonu (0–10 V)",
                pl: "Modulacja wentylatora nawiewnego (0–10 V)",
                nl: "Toevoerventilatormodulatie (0–10 V)",
                sv: "Tilluftsfläktmodulering (0–10 V)",
                da: "Indblæsningsventilator-modulering (0–10 V)",
                fi: "Tuloilmapuhaltimen modulointi (0–10 V)"
            }
            */
        }
    });
})(typeof window !== "undefined" ? window : globalThis);