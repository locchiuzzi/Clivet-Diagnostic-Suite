/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — SHARED CONTROL SYSTEMS HARDWARE CATALOG
 * File: config/control-systems-catalog.js
 * Single Source of Truth for Clivet control system hardware metadata
 * (units, series, models, sizes, categories, keywords) across all Suite Hubs.
 * 100% Offline, file:// + https:// Compatible, Zero-CORS, Classic IIFE
 * Exposes: window.CLIVET_CONTROL_SYSTEMS (deep-frozen)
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

    var CATEGORIES = [
        {
            id: "air",
            order: 1,
            tone: "blue",
            icon: "air",
            i18nKey: "catAir",
            titleKey: "catAirTitle"
        },
        {
            id: "water",
            order: 2,
            tone: "cyan",
            icon: "water",
            i18nKey: "catWater",
            titleKey: "catWaterTitle"
        }
    ];

    var SYSTEMS = [
        /* === AIR UNITS (4) === */
        {
            id: "AR1",
            title: "Siemens AR1",
            vendor: "Siemens",
            category: "air",
            tone: "blue",
            keywords: ["rooftop", "clivetpack3", "pack3"],
            featuredModels: ["CSRN-Y", "AA9V"],
            supportedUnits: [
                { series: "AA9V", model: "CSRN-Y", sizes: "60.4 - 120.4" }
            ]
        },
        {
            id: "AZ1",
            title: "Siemens AZ1",
            vendor: "Siemens",
            category: "air",
            tone: "blue",
            keywords: ["zephir", "zephir4", "inverter", "fresh air"],
            featuredModels: ["CPAN-iY", "AA5O"],
            supportedUnits: [
                { series: "AA5O", model: "CPAN-iY", sizes: "1 (S1) - 4 (S4)" }
            ]
        },
        {
            id: "A00",
            title: "Siemens A00",
            vendor: "Siemens",
            category: "air",
            tone: "blue",
            keywords: ["rooftop", "clivetpack2", "pack2"],
            featuredModels: ["CSRN-XHE2", "CRH-XHE"],
            supportedUnits: [
                { series: "AA6S", model: "CRH-XHE", sizes: "102 - 302" },
                { series: "AB6S", model: "CRH-XHE", sizes: "122 - 262" },
                { series: "AA7W", model: "CRH-XHE2", sizes: "49.4 - 110.4" },
                { series: "AB6T", model: "CSNX-XHE", sizes: "82 - 402" },
                { series: "AA6U", model: "CSNX-XHE-H", sizes: "82" },
                { series: "AB7X", model: "CSNX-XHE2", sizes: "12.3 - 44.4" },
                { series: "AB6R", model: "CSRN-XHE", sizes: "82 - 302" },
                { series: "AA7V", model: "CSRN-XHE2", sizes: "49.4 - 110.4" },
                { series: "AA8F", model: "CSRN-XHE2", sizes: "15.2 - 44.4" },
                { series: "AA6Q", model: "CSRT-XHE", sizes: "82 - 302" },
                { series: "AA7U", model: "CSRT-XHE2", sizes: "49.4 - 110.4" }
            ]
        },
        {
            id: "A01",
            title: "Siemens A01",
            vendor: "Siemens",
            category: "air",
            tone: "blue",
            keywords: ["zephir", "zephir3", "fresh air"],
            featuredModels: ["CPAN-XHE3", "AA5G"],
            supportedUnits: [
                { series: "AA5G", model: "CPAN-XHE3 Zephir3", sizes: "1 - 6" }
            ]
        },

        /* === WATER UNITS (10) === */
        {
            id: "W02",
            title: "Siemens W02",
            vendor: "Siemens",
            category: "water",
            tone: "cyan",
            keywords: ["chiller", "hp", "heat pump", "pdc", "inverter", "scroll"],
            featuredModels: ["WSAN-XIN", "WSAT-XIN"],
            supportedUnits: [
                { series: "AAM1, ABM1, ACM1", model: "WSAN-XIN", sizes: "18.2 - 45.2" },
                { series: "AAM2, ABM2, ACM2", model: "WSAT-XIN", sizes: "18.2 - 45.2" }
            ]
        },
        {
            id: "W01",
            title: "Siemens W01",
            vendor: "Siemens",
            category: "water",
            tone: "cyan",
            keywords: ["chiller", "hp", "heat pump", "pdc", "water-source", "water-to-water", "acqua-acqua", "scroll"],
            featuredModels: ["WSHN-XEE2", "WSH-XEE2"],
            supportedUnits: [
                { series: "AA8U, AB8U", model: "WSHN-XEE2", sizes: "10.2 - 120.2" },
                { series: "AA8P, AB8P", model: "WSH-XEE2", sizes: "10.2 - 120.2" },
                { series: "AAHT", model: "WSHH-LEE1", sizes: "19.2 - 80.2" }
            ]
        },
        {
            id: "W03",
            title: "Siemens W03",
            vendor: "Siemens",
            category: "water",
            tone: "cyan",
            keywords: ["chiller", "hp", "heat pump", "pdc", "scroll"],
            featuredModels: ["WSAN-XSC3", "WSAT-XSC3"],
            supportedUnits: [
                { series: "AA8N, AB8N", model: "WSAN-XSC3", sizes: "90.4 - 240.4" },
                { series: "AA8T, AB8T", model: "WSAT-XSC3", sizes: "90.4 - 240.4" }
            ]
        },
        {
            id: "W04",
            title: "Siemens W04",
            vendor: "Siemens",
            category: "water",
            tone: "cyan",
            keywords: ["chiller", "hp", "heat pump", "pdc", "scroll"],
            featuredModels: ["WSAN-XEM", "WSAT-XEM"],
            supportedUnits: [
                { series: "AAL1", model: "WSAN-XEM", sizes: "50.4 - 120.4" },
                { series: "AAL2", model: "WSAT-XEM", sizes: "50.4 - 120.4" },
                { series: "AAL5", model: "WSAN-XEM HW", sizes: "35.4 - 70.4" }
            ]
        },
        {
            id: "W05",
            title: "Siemens W05",
            vendor: "Siemens",
            category: "water",
            tone: "cyan",
            keywords: ["chiller", "hp", "heat pump", "pdc", "scroll"],
            featuredModels: ["WSAT-YSC4", "WSAN-YSC4"],
            supportedUnits: [
                { series: "AAT4", model: "WSAT-YSC4", sizes: "80.3 - 240.6" },
                { series: "AAN4 (Single Box)", model: "WSAN-YSC4", sizes: "80.3 - 240.6" },
                { series: "AAN4 (Double Box)", model: "WSAN-YSC4", sizes: "260.8 - 450.12" }
            ]
        },
        {
            id: "W00",
            title: "Siemens W00",
            vendor: "Siemens",
            category: "water",
            tone: "cyan",
            keywords: ["chiller", "hp", "heat pump", "pdc", "screw", "vite", "scroll", "water-source", "water-to-water"],
            featuredModels: ["WDAT-SL3", "WSAT-XEE"],
            supportedUnits: [
                { series: "AA4Z", model: "WDAT-iL3", sizes: "250.2 - 580.2" },
                { series: "AA4J", model: "MDE-SL3", sizes: "120.1 - 580.2" },
                { series: "AA8D", model: "WDAT-SL2", sizes: "2.160 - 2.600" },
                { series: "AA8E", model: "WDAT-SL3", sizes: "200.2 - 580.2" },
                { series: "AA7M", model: "WDAT-XTR", sizes: "2.240 - 2.600" },
                { series: "AA1M", model: "WDH-SL3", sizes: "120.1 - 580.2" },
                { series: "AA1Y", model: "WDH-SL2", sizes: "1.120 - 2.600" },
                { series: "AB9I", model: "WSAN-XEE", sizes: "352 - 802" },
                { series: "AB9H", model: "WSAT-XEE", sizes: "352 - 802" },
                { series: "AB9O", model: "WSAT-XEE", sizes: "432 - 602" },
                { series: "AB1K", model: "WSAT-XSC2", sizes: "80D - 240F" },
                { series: "AA1Z", model: "WSA-XSC2", sizes: "432 - 120D" },
                { series: "AA2T", model: "WSN-XEE", sizes: "122 - 402" }
            ]
        },
        {
            id: "W0i",
            title: "Siemens W0i",
            vendor: "Siemens",
            category: "water",
            tone: "cyan",
            keywords: ["chiller", "hp", "heat pump", "pdc", "screw", "vite", "inverter", "water-source", "water-to-water"],
            featuredModels: ["WDAT-iK4", "WDH-iK4"],
            supportedUnits: [
                { series: "AA4Z", model: "WDAT-iL3", sizes: "250.2 - 580.2" },
                { series: "AA5Z", model: "WDAT-iZ4", sizes: "120.1 - 580.2" },
                { series: "AAF5", model: "WDAT-iK4", sizes: "120.1 - 580.2" },
                { series: "AAF1", model: "WDH-iK4", sizes: "120.1 - 580.2" }
            ]
        },
        {
            id: "W0i_MF",
            title: "Siemens W0i MF",
            vendor: "Siemens",
            category: "water",
            tone: "cyan",
            keywords: ["chiller", "hp", "heat pump", "pdc", "screw", "vite", "inverter", "multifunction", "mf"],
            featuredModels: ["WDAN-iK4", "AA2A"],
            supportedUnits: [
                { series: "AA2A", model: "WDAN-iK4", sizes: "220.2 - 420.2" }
            ]
        },
        {
            id: "Wi2",
            title: "Siemens Wi2",
            vendor: "Siemens",
            category: "water",
            tone: "cyan",
            keywords: ["polyvalent", "polivalente", "pl", "inverter", "scroll"],
            featuredModels: ["WiSAN-YEE1 PL", "AAV4"],
            supportedUnits: [
                { series: "AAV4", model: "WiSAN-YEE1 PL", sizes: "20.2 - 85.4" }
            ]
        },
        {
            id: "WK2",
            title: "Siemens WK2",
            vendor: "Siemens",
            category: "water",
            tone: "cyan",
            keywords: ["polyvalent", "polivalente", "pl", "scroll"],
            featuredModels: ["WSAN-YSC4 PL", "AAY4"],
            supportedUnits: [
                { series: "AAY4", model: "WSAN-YSC4 PL", sizes: "90.4 - 265.6" },
                { series: "AAY6", model: "WSAN-YSC4 PL", sizes: "90.4 - 175.4" }
            ]
        }
    ];

    var SYSTEMS_BY_ID = {};
    for (var i = 0; i < SYSTEMS.length; i++) {
        SYSTEMS_BY_ID[SYSTEMS[i].id] = SYSTEMS[i];
    }

    var CATALOG = {
        schemaVersion: "1.0",
        categories: CATEGORIES,
        systems: SYSTEMS,
        systemsById: SYSTEMS_BY_ID
    };

    global.CLIVET_CONTROL_SYSTEMS = deepFreeze(CATALOG);
})(typeof window !== "undefined" ? window : globalThis);