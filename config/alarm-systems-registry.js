/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — ALARM SNAPSHOT ANALYZER SYSTEMS REGISTRY
 * File: config/alarm-systems-registry.js
 * 100% Offline, file:// + https:// Compatible, Zero-CORS, Classic IIFE
 * Exposes: window.CLIVET_ALARM_REGISTRY (deep-frozen)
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

    var REGISTRY = {
        meta: {
            schemaVersion: "1.0",
            version: "v1.0.0",
            releaseDate: "2026-12"
        },

uiConfig: {
            defaultView: "grouped",
            maxRecents: 4,
            acceptedDropExts: [".txt", ".log", ".csv"]
        },

        categories: [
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
        ],

systems: [
            /* === AIR UNITS (4) === */
            {
                id: "AR1",
                enabled: true,
                order: 1,
                title: "Siemens AR1",
                href: "siemens-ar1.html",
                category: "air",
                tone: "blue",
                keywords: ["rooftop", "clivetpack3", "pack3"],
                featuredModels: ["CSRN-Y", "AA9V"],
                i18nKey: "sys_AR1",
                i18n: {
                    en: "Analyze raw AlarmSnapshot.txt files for CSRN-Y Rooftop units CLIVETPack3 series.",
                    it: "Analizza i file AlarmSnapshot.txt per le unità Rooftop CSRN-Y serie CLIVETPack3.",
                    de: "Analysieren Sie AlarmSnapshot.txt-Dateien für CSRN-Y Rooftop-Einheiten der CLIVETPack3-Serie.",
                    fr: "Analysez les fichiers AlarmSnapshot.txt pour les unités Rooftop CSRN-Y de la série CLIVETPack3.",
                    es: "Analice los archivos AlarmSnapshot.txt para las unidades Rooftop CSRN-Y de la serie CLIVETPack3.",
                    zh: "分析 CLIVETPack3 系列 CSRN-Y 气冷式屋顶空调机的原始 AlarmSnapshot.txt 文件。",
                    pt: "Analisar ficheiros AlarmSnapshot.txt das unidades Rooftop CSRN-Y série CLIVETPack3.",
                    ru: "Анализ файлов AlarmSnapshot.txt для руфтопов CSRN-Y серии CLIVETPack3.",
                    ja: "CLIVETPack3 シリーズ CSRN-Y ルーフトップユニットの AlarmSnapshot.txt を分析します。",
                    ko: "CLIVETPack3 시리즈 CSRN-Y 루프탑 유닛의 AlarmSnapshot.txt 파일을 분석합니다.",
                    tr: "CLIVETPack3 serisi CSRN-Y Rooftop üniteleri için AlarmSnapshot.txt dosyalarını analiz edin.",
                    pl: "Analizuj pliki AlarmSnapshot.txt dla jednostek Rooftop CSRN-Y serii CLIVETPack3.",
                    nl: "Analyseer AlarmSnapshot.txt-bestanden voor CSRN-Y Rooftop-eenheden uit de CLIVETPack3-serie.",
                    sv: "Analysera AlarmSnapshot.txt-filer för CSRN-Y Rooftop-enheter i CLIVETPack3-serien.",
                    da: "Analyser AlarmSnapshot.txt-filer for CSRN-Y Rooftop-enheder i CLIVETPack3-serien.",
                    fi: "Analysoi AlarmSnapshot.txt-tiedostot CLIVETPack3-sarjan CSRN-Y Rooftop -yksiköille."
                },
                supportedUnits: [
                    { series: "AA9V", model: "CSRN-Y", sizes: "60.4 - 120.4" }
                ]
            },
            {
                id: "AZ1",
                enabled: true,
                order: 2,
                title: "Siemens AZ1",
                href: "siemens-az1.html",
                category: "air",
                tone: "blue",
                keywords: ["zephir", "zephir4", "inverter", "fresh air"],
                featuredModels: ["CPAN-iY", "AA5O"],
                i18nKey: "sys_AZ1",
                i18n: {
                    en: "Analyze raw AlarmSnapshot.txt files for CPAN-iY units ZEPHIR4 series.",
                    it: "Analizza i file AlarmSnapshot.txt per le unità CPAN-iY serie ZEPHIR4.",
                    de: "Analysieren Sie AlarmSnapshot.txt-Dateien für CPAN-iY-Einheiten der ZEPHIR4-Serie.",
                    fr: "Analysez les fichiers AlarmSnapshot.txt pour les unités CPAN-iY de la série ZEPHIR4.",
                    es: "Analice los archivos AlarmSnapshot.txt para las unidades CPAN-iY de la serie ZEPHIR4.",
                    zh: "分析 ZEPHIR4 系列 CPAN-iY 机组的原始 AlarmSnapshot.txt 文件。",
                    pt: "Analisar ficheiros AlarmSnapshot.txt das unidades CPAN-iY série ZEPHIR4.",
                    ru: "Анализ файлов AlarmSnapshot.txt для агрегатов CPAN-iY серии ZEPHIR4.",
                    ja: "ZEPHIR4 シリーズ CPAN-iY ユニットの AlarmSnapshot.txt を分析します。",
                    ko: "ZEPHIR4 시리즈 CPAN-iY 유닛의 AlarmSnapshot.txt 파일을 분석합니다.",
                    tr: "ZEPHIR4 serisi CPAN-iY üniteleri için AlarmSnapshot.txt dosyalarını analiz edin.",
                    pl: "Analizuj pliki AlarmSnapshot.txt dla jednostek CPAN-iY serii ZEPHIR4.",
                    nl: "Analyseer AlarmSnapshot.txt-bestanden voor CPAN-iY-eenheden uit de ZEPHIR4-serie.",
                    sv: "Analysera AlarmSnapshot.txt-filer för CPAN-iY-enheter i ZEPHIR4-serien.",
                    da: "Analyser AlarmSnapshot.txt-filer for CPAN-iY-enheder i ZEPHIR4-serien.",
                    fi: "Analysoi AlarmSnapshot.txt-tiedostot ZEPHIR4-sarjan CPAN-iY-yksiköille."
                },
                supportedUnits: [
                    { series: "AA5O", model: "CPAN-iY", sizes: "1 (S1) - 4 (S4)" }
                ]
            },
            {
                id: "A00",
                enabled: true,
                order: 3,
                title: "Siemens A00",
                href: "siemens-a00.html",
                category: "air",
                tone: "blue",
                keywords: ["rooftop", "clivetpack2", "pack2"],
                featuredModels: ["CSRN-XHE2", "CRH-XHE"],
                i18nKey: "sys_A00",
                i18n: {
                    en: "Analyze raw AlarmSnapshot.txt files for CLIVETPack2 series Rooftop units.",
                    it: "Analizza i file AlarmSnapshot.txt per le unità Rooftop serie CLIVETPack2.",
                    de: "Analysieren Sie AlarmSnapshot.txt-Dateien für Rooftop-Einheiten der CLIVETPack2-Serie.",
                    fr: "Analysez les fichiers AlarmSnapshot.txt pour les unités Rooftop de la série CLIVETPack2.",
                    es: "Analice los archivos AlarmSnapshot.txt para las unidades Rooftop de la serie CLIVETPack2.",
                    zh: "分析 CLIVETPack2 系列气冷式屋顶空调机的原始 AlarmSnapshot.txt 文件。",
                    pt: "Analisar ficheiros AlarmSnapshot.txt das unidades Rooftop série CLIVETPack2.",
                    ru: "Анализ файлов AlarmSnapshot.txt для руфтопов серии CLIVETPack2.",
                    ja: "CLIVETPack2 シリーズ ルーフトップユニットの AlarmSnapshot.txt を分析します。",
                    ko: "CLIVETPack2 시리즈 루프탑 유닛의 AlarmSnapshot.txt 파일을 분석합니다.",
                    tr: "CLIVETPack2 serisi Rooftop üniteleri için AlarmSnapshot.txt dosyalarını analiz edin.",
                    pl: "Analizuj pliki AlarmSnapshot.txt dla jednostek Rooftop serii CLIVETPack2.",
                    nl: "Analyseer AlarmSnapshot.txt-bestanden voor Rooftop-eenheden uit de CLIVETPack2-serie.",
                    sv: "Analysera AlarmSnapshot.txt-filer för Rooftop-enheter i CLIVETPack2-serien.",
                    da: "Analyser AlarmSnapshot.txt-filer for Rooftop-enheder i CLIVETPack2-serien.",
                    fi: "Analysoi AlarmSnapshot.txt-tiedostot CLIVETPack2-sarjan Rooftop-yksiköille."
                },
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
                enabled: true,
                order: 4,
                title: "Siemens A01",
                href: "siemens-a01.html",
                category: "air",
                tone: "blue",
                keywords: ["zephir", "zephir3", "fresh air"],
                featuredModels: ["CPAN-XHE3", "AA5G"],
                i18nKey: "sys_A01",
                i18n: {
                    en: "Analyze raw AlarmSnapshot.txt files for CPAN-XHE3 units ZEPHIR3 series.",
                    it: "Analizza i file AlarmSnapshot.txt per le unità CPAN-XHE3 serie ZEPHIR3.",
                    de: "Analysieren Sie AlarmSnapshot.txt-Dateien für CPAN-XHE3-Einheiten der ZEPHIR3-Serie.",
                    fr: "Analysez les fichiers AlarmSnapshot.txt pour les unités CPAN-XHE3 de la série ZEPHIR3.",
                    es: "Analice los archivos AlarmSnapshot.txt para las unidades CPAN-XHE3 de la serie ZEPHIR3.",
                    zh: "分析 ZEPHIR3 系列 CPAN-XHE3 机组的原始 AlarmSnapshot.txt 文件。",
                    pt: "Analisar ficheiros AlarmSnapshot.txt das unidades CPAN-XHE3 série ZEPHIR3.",
                    ru: "Анализ файлов AlarmSnapshot.txt для агрегатов CPAN-XHE3 серии ZEPHIR3.",
                    ja: "ZEPHIR3 シリーズ CPAN-XHE3 ユニットの AlarmSnapshot.txt を分析します。",
                    ko: "ZEPHIR3 시리즈 CPAN-XHE3 유닛의 AlarmSnapshot.txt 파일을 분석합니다.",
                    tr: "ZEPHIR3 serisi CPAN-XHE3 üniteleri için AlarmSnapshot.txt dosyalarını analiz edin.",
                    pl: "Analizuj pliki AlarmSnapshot.txt dla jednostek CPAN-XHE3 serii ZEPHIR3.",
                    nl: "Analyseer AlarmSnapshot.txt-bestanden voor CPAN-XHE3-eenheden uit de ZEPHIR3-serie.",
                    sv: "Analysera AlarmSnapshot.txt-filer för CPAN-XHE3-enheter i ZEPHIR3-serien.",
                    da: "Analyser AlarmSnapshot.txt-filer for CPAN-XHE3-enheder i ZEPHIR3-serien.",
                    fi: "Analysoi AlarmSnapshot.txt-tiedostot ZEPHIR3-sarjan CPAN-XHE3-yksiköille."
                },
                supportedUnits: [
                    { series: "AA5G", model: "CPAN-XHE3 Zephir3", sizes: "1 - 6" }
                ]
            },

            /* === WATER UNITS (10) === */
            {
                id: "W02",
                enabled: true,
                order: 5,
                title: "Siemens W02",
                href: "siemens-w02.html",
                category: "water",
                tone: "cyan",
                keywords: ["chiller", "hp", "heat pump", "pdc", "inverter", "scroll"],
                featuredModels: ["WSAN-XIN", "WSAT-XIN"],
                i18nKey: "sys_W02",
                i18n: {
                    en: "Analyze raw AlarmSnapshot.txt files for WSAN-XIN and WSAT-XIN series.",
                    it: "Analizza i file AlarmSnapshot.txt per le serie WSAN-XIN e WSAT-XIN.",
                    de: "Analysieren Sie AlarmSnapshot.txt-Dateien für die Serien WSAN-XIN und WSAT-XIN.",
                    fr: "Analysez les fichiers AlarmSnapshot.txt pour les séries WSAN-XIN et WSAT-XIN.",
                    es: "Analice los archivos AlarmSnapshot.txt para las series WSAN-XIN y WSAT-XIN.",
                    zh: "分析 WSAN-XIN 和 WSAT-XIN 系列的原始 AlarmSnapshot.txt 文件。",
                    pt: "Analisar ficheiros AlarmSnapshot.txt das séries WSAN-XIN e WSAT-XIN.",
                    ru: "Анализ файлов AlarmSnapshot.txt для серий WSAN-XIN и WSAT-XIN.",
                    ja: "WSAN-XIN および WSAT-XIN シリーズの AlarmSnapshot.txt を分析します。",
                    ko: "WSAN-XIN 및 WSAT-XIN 시리즈의 AlarmSnapshot.txt 파일을 분석합니다.",
                    tr: "WSAN-XIN ve WSAT-XIN serileri için AlarmSnapshot.txt dosyalarını analiz edin.",
                    pl: "Analizuj pliki AlarmSnapshot.txt dla serii WSAN-XIN i WSAT-XIN.",
                    nl: "Analyseer AlarmSnapshot.txt-bestanden voor de series WSAN-XIN en WSAT-XIN.",
                    sv: "Analysera AlarmSnapshot.txt-filer för serierna WSAN-XIN och WSAT-XIN.",
                    da: "Analyser AlarmSnapshot.txt-filer for serierne WSAN-XIN og WSAT-XIN.",
                    fi: "Analysoi AlarmSnapshot.txt-tiedostot sarjoille WSAN-XIN ja WSAT-XIN."
                },
                supportedUnits: [
                    { series: "AAM1, ABM1, ACM1", model: "WSAN-XIN", sizes: "18.2 - 45.2" },
                    { series: "AAM2, ABM2, ACM2", model: "WSAT-XIN", sizes: "18.2 - 45.2" }
                ]
            },
            {
                id: "W01",
                enabled: true,
                order: 6,
                title: "Siemens W01",
                href: "siemens-w01.html",
                category: "water",
                tone: "cyan",
                keywords: ["chiller", "hp", "heat pump", "pdc", "water-source", "water-to-water", "acqua-acqua", "scroll"],
                featuredModels: ["WSHN-XEE2", "WSH-XEE2"],
                i18nKey: "sys_W01",
                i18n: {
                    en: "Analyze raw AlarmSnapshot.txt files for WSHN-XEE2, WSH-XEE2, and WSHH-LEE1 series.",
                    it: "Analizza i file AlarmSnapshot.txt per le serie WSHN-XEE2, WSH-XEE2 e WSHH-LEE1.",
                    de: "Analysieren Sie AlarmSnapshot.txt-Dateien für die Serien WSHN-XEE2, WSH-XEE2 und WSHH-LEE1.",
                    fr: "Analysez les fichiers AlarmSnapshot.txt pour les séries WSHN-XEE2, WSH-XEE2 et WSHH-LEE1.",
                    es: "Analice los archivos AlarmSnapshot.txt para las series WSHN-XEE2, WSH-XEE2 y WSHH-LEE1.",
                    zh: "分析 WSHN-XEE2、WSH-XEE2 和 WSHH-LEE1 系列的原始 AlarmSnapshot.txt 文件。",
                    pt: "Analisar ficheiros AlarmSnapshot.txt das séries WSHN-XEE2, WSH-XEE2 e WSHH-LEE1.",
                    ru: "Анализ файлов AlarmSnapshot.txt для серий WSHN-XEE2, WSH-XEE2 и WSHH-LEE1.",
                    ja: "WSHN-XEE2、WSH-XEE2、WSHH-LEE1 シリーズの AlarmSnapshot.txt を分析します。",
                    ko: "WSHN-XEE2, WSH-XEE2, WSHH-LEE1 시리즈의 AlarmSnapshot.txt 파일을 분석합니다.",
                    tr: "WSHN-XEE2, WSH-XEE2 ve WSHH-LEE1 serileri için AlarmSnapshot.txt dosyalarını analiz edin.",
                    pl: "Analizuj pliki AlarmSnapshot.txt dla serii WSHN-XEE2, WSH-XEE2 i WSHH-LEE1.",
                    nl: "Analyseer AlarmSnapshot.txt-bestanden voor de series WSHN-XEE2, WSH-XEE2 en WSHH-LEE1.",
                    sv: "Analysera AlarmSnapshot.txt-filer för serierna WSHN-XEE2, WSH-XEE2 och WSHH-LEE1.",
                    da: "Analyser AlarmSnapshot.txt-filer for serierne WSHN-XEE2, WSH-XEE2 og WSHH-LEE1.",
                    fi: "Analysoi AlarmSnapshot.txt-tiedostot sarjoille WSHN-XEE2, WSH-XEE2 ja WSHH-LEE1."
                },
                supportedUnits: [
                    { series: "AA8U, AB8U", model: "WSHN-XEE2", sizes: "10.2 - 120.2" },
                    { series: "AA8P, AB8P", model: "WSH-XEE2", sizes: "10.2 - 120.2" },
                    { series: "AAHT", model: "WSHH-LEE1", sizes: "19.2 - 80.2" }
                ]
            },
            {
                id: "W03",
                enabled: true,
                order: 7,
                title: "Siemens W03",
                href: "siemens-w03.html",
                category: "water",
                tone: "cyan",
                keywords: ["chiller", "hp", "heat pump", "pdc", "scroll"],
                featuredModels: ["WSAN-XSC3", "WSAT-XSC3"],
                i18nKey: "sys_W03",
                i18n: {
                    en: "Analyze raw AlarmSnapshot.txt files for WSAN-XSC3 and WSAT-XSC3 series.",
                    it: "Analizza i file AlarmSnapshot.txt per le serie WSAN-XSC3 e WSAT-XSC3.",
                    de: "Analysieren Sie AlarmSnapshot.txt-Dateien für die Serien WSAN-XSC3 und WSAT-XSC3.",
                    fr: "Analysez les fichiers AlarmSnapshot.txt pour les séries WSAN-XSC3 et WSAT-XSC3.",
                    es: "Analice los archivos AlarmSnapshot.txt para las series WSAN-XSC3 y WSAT-XSC3.",
                    zh: "分析 WSAN-XSC3 和 WSAT-XSC3 系列的原始 AlarmSnapshot.txt 文件。",
                    pt: "Analisar ficheiros AlarmSnapshot.txt das séries WSAN-XSC3 e WSAT-XSC3.",
                    ru: "Анализ файлов AlarmSnapshot.txt для серий WSAN-XSC3 и WSAT-XSC3.",
                    ja: "WSAN-XSC3 および WSAT-XSC3 シリーズの AlarmSnapshot.txt を分析します。",
                    ko: "WSAN-XSC3 및 WSAT-XSC3 시리즈의 AlarmSnapshot.txt 파일을 분석합니다.",
                    tr: "WSAN-XSC3 ve WSAT-XSC3 serileri için AlarmSnapshot.txt dosyalarını analiz edin.",
                    pl: "Analizuj pliki AlarmSnapshot.txt dla serii WSAN-XSC3 i WSAT-XSC3.",
                    nl: "Analyseer AlarmSnapshot.txt-bestanden voor de series WSAN-XSC3 en WSAT-XSC3.",
                    sv: "Analysera AlarmSnapshot.txt-filer för serierna WSAN-XSC3 och WSAT-XSC3.",
                    da: "Analyser AlarmSnapshot.txt-filer for serierne WSAN-XSC3 og WSAT-XSC3.",
                    fi: "Analysoi AlarmSnapshot.txt-tiedostot sarjoille WSAN-XSC3 ja WSAT-XSC3."
                },
                supportedUnits: [
                    { series: "AA8N, AB8N", model: "WSAN-XSC3", sizes: "90.4 - 240.4" },
                    { series: "AA8T, AB8T", model: "WSAT-XSC3", sizes: "90.4 - 240.4" }
                ]
            },
            {
                id: "W04",
                enabled: true,
                order: 8,
                title: "Siemens W04",
                href: "siemens-w04.html",
                category: "water",
                tone: "cyan",
                keywords: ["chiller", "hp", "heat pump", "pdc", "scroll"],
                featuredModels: ["WSAN-XEM", "WSAT-XEM"],
                i18nKey: "sys_W04",
                i18n: {
                    en: "Analyze raw AlarmSnapshot.txt files for WSAN-XEM and WSAT-XEM series.",
                    it: "Analizza i file AlarmSnapshot.txt per le serie WSAN-XEM e WSAT-XEM.",
                    de: "Analysieren Sie AlarmSnapshot.txt-Dateien für die Serien WSAN-XEM und WSAT-XEM.",
                    fr: "Analysez les fichiers AlarmSnapshot.txt pour les séries WSAN-XEM et WSAT-XEM.",
                    es: "Analice los archivos AlarmSnapshot.txt para las series WSAN-XEM y WSAT-XEM.",
                    zh: "分析 WSAN-XEM 和 WSAT-XEM 系列的原始 AlarmSnapshot.txt 文件。",
                    pt: "Analisar ficheiros AlarmSnapshot.txt das séries WSAN-XEM e WSAT-XEM.",
                    ru: "Анализ файлов AlarmSnapshot.txt для серий WSAN-XEM и WSAT-XEM.",
                    ja: "WSAN-XEM および WSAT-XEM シリーズの AlarmSnapshot.txt を分析します。",
                    ko: "WSAN-XEM 및 WSAT-XEM 시리즈의 AlarmSnapshot.txt 파일을 분석합니다.",
                    tr: "WSAN-XEM ve WSAT-XEM serileri için AlarmSnapshot.txt dosyalarını analiz edin.",
                    pl: "Analizuj pliki AlarmSnapshot.txt dla serii WSAN-XEM i WSAT-XEM.",
                    nl: "Analyseer AlarmSnapshot.txt-bestanden voor de series WSAN-XEM en WSAT-XEM.",
                    sv: "Analysera AlarmSnapshot.txt-filer för serierna WSAN-XEM och WSAT-XEM.",
                    da: "Analyser AlarmSnapshot.txt-filer for serierne WSAN-XEM og WSAT-XEM.",
                    fi: "Analysoi AlarmSnapshot.txt-tiedostot sarjoille WSAN-XEM ja WSAT-XEM."
                },
                supportedUnits: [
                    { series: "AAL1", model: "WSAN-XEM", sizes: "50.4 - 120.4" },
                    { series: "AAL2", model: "WSAT-XEM", sizes: "50.4 - 120.4" },
                    { series: "AAL5", model: "WSAN-XEM HW", sizes: "35.4 - 70.4" }
                ]
            },
            {
                id: "W05",
                enabled: true,
                order: 9,
                title: "Siemens W05",
                href: "siemens-w05.html",
                category: "water",
                tone: "cyan",
                keywords: ["chiller", "hp", "heat pump", "pdc", "scroll"],
                featuredModels: ["WSAT-YSC4", "WSAN-YSC4"],
                i18nKey: "sys_W05",
                i18n: {
                    en: "Analyze raw AlarmSnapshot.txt files for WSAT-YSC4 and WSAN-YSC4 series.",
                    it: "Analizza i file AlarmSnapshot.txt per le serie WSAT-YSC4 e WSAN-YSC4.",
                    de: "Analysieren Sie AlarmSnapshot.txt-Dateien für die Serien WSAT-YSC4 und WSAN-YSC4.",
                    fr: "Analysez les fichiers AlarmSnapshot.txt pour les séries WSAT-YSC4 et WSAN-YSC4.",
                    es: "Analice los archivos AlarmSnapshot.txt para las series WSAT-YSC4 y WSAN-YSC4.",
                    zh: "分析 WSAT-YSC4 和 WSAN-YSC4 系列的原始 AlarmSnapshot.txt 文件。",
                    pt: "Analisar ficheiros AlarmSnapshot.txt das séries WSAT-YSC4 e WSAN-YSC4.",
                    ru: "Анализ файлов AlarmSnapshot.txt для серий WSAT-YSC4 и WSAN-YSC4.",
                    ja: "WSAT-YSC4 および WSAN-YSC4 シリーズの AlarmSnapshot.txt を分析します。",
                    ko: "WSAT-YSC4 및 WSAN-YSC4 시리즈의 AlarmSnapshot.txt 파일을 분석합니다.",
                    tr: "WSAT-YSC4 ve WSAN-YSC4 serileri için AlarmSnapshot.txt dosyalarını analiz edin.",
                    pl: "Analizuj pliki AlarmSnapshot.txt dla serii WSAT-YSC4 i WSAN-YSC4.",
                    nl: "Analyseer AlarmSnapshot.txt-bestanden voor de series WSAT-YSC4 en WSAN-YSC4.",
                    sv: "Analysera AlarmSnapshot.txt-filer för serierna WSAT-YSC4 och WSAN-YSC4.",
                    da: "Analyser AlarmSnapshot.txt-filer for serierne WSAT-YSC4 og WSAT-YSC4.",
                    fi: "Analysoi AlarmSnapshot.txt-tiedostot sarjoille WSAT-YSC4 ja WSAN-YSC4."
                },
                supportedUnits: [
                    { series: "AAT4", model: "WSAT-YSC4", sizes: "80.3 - 240.6" },
                    { series: "AAN4 (Single Box)", model: "WSAN-YSC4", sizes: "80.3 - 240.6" },
                    { series: "AAN4 (Double Box)", model: "WSAN-YSC4", sizes: "260.8 - 450.12" }
                ]
            },
            {
                id: "W00",
                enabled: true,
                order: 10,
                title: "Siemens W00",
                href: "siemens-w00.html",
                category: "water",
                tone: "cyan",
                keywords: ["chiller", "hp", "heat pump", "pdc", "screw", "vite", "scroll", "water-source", "water-to-water"],
                featuredModels: ["WDAT-SL3", "WSAT-XEE"],
                i18nKey: "sys_W00",
                i18n: {
                    en: "Analyze raw AlarmSnapshot.txt files for various Chiller and Heat Pump units.",
                    it: "Analizza i file AlarmSnapshot.txt per vari Chiller e Pompe di Calore.",
                    de: "Analysieren Sie AlarmSnapshot.txt-Dateien für verschiedene Kaltwassersätze und Wärmepumpen.",
                    fr: "Analysez les fichiers AlarmSnapshot.txt pour divers refroidisseurs et pompes à chaleur.",
                    es: "Analice los archivos AlarmSnapshot.txt para varias enfriadoras y bombas de calor.",
                    zh: "分析各种冷水机组和热泵机组的原始 AlarmSnapshot.txt 文件。",
                    pt: "Analisar ficheiros AlarmSnapshot.txt de vários Chillers e Bombas de Calor.",
                    ru: "Анализ файлов AlarmSnapshot.txt для различных чиллеров и тепловых насосов.",
                    ja: "各種チラーおよびヒートポンプユニットの AlarmSnapshot.txt を分析します。",
                    ko: "다양한 칠러 및 히트펌프 유닛의 AlarmSnapshot.txt 파일을 분석합니다.",
                    tr: "Çeşitli Chiller ve Isı Pompası üniteleri için AlarmSnapshot.txt dosyalarını analiz edin.",
                    pl: "Analizuj pliki AlarmSnapshot.txt dla różnych agregatów chłodniczych i pomp ciepła.",
                    nl: "Analyseer AlarmSnapshot.txt-bestanden voor diverse koelmachines en warmtepompen.",
                    sv: "Analysera AlarmSnapshot.txt-filer för olika kylmaskiner och värmepumpar.",
                    da: "Analyser AlarmSnapshot.txt-filer for forskellige kølemaskiner og varmepumper.",
                    fi: "Analysoi AlarmSnapshot.txt-tiedostot erilaisille jäähdyttimille ja lämpöpumpuille."
                },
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
                enabled: true,
                order: 11,
                title: "Siemens W0i",
                href: "siemens-w0i.html",
                category: "water",
                tone: "cyan",
                keywords: ["chiller", "hp", "heat pump", "pdc", "screw", "vite", "inverter", "water-source", "water-to-water"],
                featuredModels: ["WDAT-iK4", "WDH-iK4"],
                i18nKey: "sys_W0i",
                i18n: {
                    en: "Analyze raw AlarmSnapshot.txt files for WDAT-iL3, WDAT-iZ4, WDAT-iK4, and WDH-iK4 series.",
                    it: "Analizza i file AlarmSnapshot.txt per le serie WDAT-iL3, WDAT-iZ4, WDAT-iK4 e WDH-iK4.",
                    de: "Analysieren Sie AlarmSnapshot.txt-Dateien für die Serien WDAT-iL3, WDAT-iZ4, WDAT-iK4 und WDH-iK4.",
                    fr: "Analysez les fichiers AlarmSnapshot.txt pour les séries WDAT-iL3, WDAT-iZ4, WDAT-iK4 et WDH-iK4.",
                    es: "Analice los archivos AlarmSnapshot.txt para las series WDAT-iL3, WDAT-iZ4, WDAT-iK4 y WDH-iK4.",
                    zh: "分析 WDAT-iL3、WDAT-iZ4、WDAT-iK4 和 WDH-iK4 系列的原始 AlarmSnapshot.txt 文件。",
                    pt: "Analisar ficheiros AlarmSnapshot.txt das séries WDAT-iL3, WDAT-iZ4, WDAT-iK4 e WDH-iK4.",
                    ru: "Анализ файлов AlarmSnapshot.txt для серий WDAT-iL3, WDAT-iZ4, WDAT-iK4 и WDH-iK4.",
                    ja: "WDAT-iL3、WDAT-iZ4、WDAT-iK4、WDH-iK4 シリーズの AlarmSnapshot.txt を分析します。",
                    ko: "WDAT-iL3, WDAT-iZ4, WDAT-iK4, WDH-iK4 시리즈의 AlarmSnapshot.txt 파일을 분석합니다.",
                    tr: "WDAT-iL3, WDAT-iZ4, WDAT-iK4 ve WDH-iK4 serileri için AlarmSnapshot.txt dosyalarını analiz edin.",
                    pl: "Analizuj pliki AlarmSnapshot.txt dla serii WDAT-iL3, WDAT-iZ4, WDAT-iK4 i WDH-iK4.",
                    nl: "Analyseer AlarmSnapshot.txt-bestanden voor de series WDAT-iL3, WDAT-iZ4, WDAT-iK4 en WDH-iK4.",
                    sv: "Analysera AlarmSnapshot.txt-filer för serierna WDAT-iL3, WDAT-iZ4, WDAT-iK4 och WDH-iK4.",
                    da: "Analyser AlarmSnapshot.txt-filer for serierne WDAT-iL3, WDAT-iZ4, WDAT-iK4 og WDH-iK4.",
                    fi: "Analysoi AlarmSnapshot.txt-tiedostot sarjoille WDAT-iL3, WDAT-iZ4, WDAT-iK4 ja WDH-iK4."
                },
                supportedUnits: [
                    { series: "AA4Z", model: "WDAT-iL3", sizes: "250.2 - 580.2" },
                    { series: "AA5Z", model: "WDAT-iZ4", sizes: "120.1 - 580.2" },
                    { series: "AAF5", model: "WDAT-iK4", sizes: "120.1 - 580.2" },
                    { series: "AAF1", model: "WDH-iK4", sizes: "120.1 - 580.2" }
                ]
            },
            {
                id: "W0i_MF",
                enabled: true,
                order: 12,
                title: "Siemens W0i MF",
                href: "siemens-w0imf.html",
                category: "water",
                tone: "cyan",
                keywords: ["chiller", "hp", "heat pump", "pdc", "screw", "vite", "inverter", "multifunction", "mf"],
                featuredModels: ["WDAN-iK4", "AA2A"],
                i18nKey: "sys_W0i_MF",
                i18n: {
                    en: "Analyze raw AlarmSnapshot.txt files for WDAN-iK4 series.",
                    it: "Analizza i file AlarmSnapshot.txt per la serie WDAN-iK4.",
                    de: "Analysieren Sie AlarmSnapshot.txt-Dateien für die Serie WDAN-iK4.",
                    fr: "Analysez les fichiers AlarmSnapshot.txt pour la série WDAN-iK4.",
                    es: "Analice los archivos AlarmSnapshot.txt para la serie WDAN-iK4.",
                    zh: "分析 WDAN-iK4 系列的原始 AlarmSnapshot.txt 文件。",
                    pt: "Analisar ficheiros AlarmSnapshot.txt da série WDAN-iK4.",
                    ru: "Анализ файлов AlarmSnapshot.txt для серии WDAN-iK4.",
                    ja: "WDAN-iK4 シリーズの AlarmSnapshot.txt を分析します。",
                    ko: "WDAN-iK4 시리즈의 AlarmSnapshot.txt 파일을 분석합니다.",
                    tr: "WDAN-iK4 serisi için AlarmSnapshot.txt dosyalarını analiz edin.",
                    pl: "Analizuj pliki AlarmSnapshot.txt dla serii WDAN-iK4.",
                    nl: "Analyseer AlarmSnapshot.txt-bestanden voor de serie WDAN-iK4.",
                    sv: "Analysera AlarmSnapshot.txt-filer för serien WDAN-iK4.",
                    da: "Analyser AlarmSnapshot.txt-filer for serien WDAN-iK4.",
                    fi: "Analysoi AlarmSnapshot.txt-tiedostot sarjalle WDAN-iK4."
                },
                supportedUnits: [
                    { series: "AA2A", model: "WDAN-iK4", sizes: "220.2 - 420.2" }
                ]
            },
            {
                id: "Wi2",
                enabled: true,
                order: 13,
                title: "Siemens Wi2",
                href: "siemens-wi2.html",
                category: "water",
                tone: "cyan",
                keywords: ["polyvalent", "polivalente", "pl", "inverter", "scroll"],
                featuredModels: ["WiSAN-YEE1 PL", "AAV4"],
                i18nKey: "sys_Wi2",
                i18n: {
                    en: "Analyze raw AlarmSnapshot.txt files for WiSAN-YEE1 PL (polyvalent) series.",
                    it: "Analizza i file AlarmSnapshot.txt per la serie WiSAN-YEE1 PL (polivalente).",
                    de: "Analysieren Sie AlarmSnapshot.txt-Dateien für die Serie WiSAN-YEE1 PL (polyvalent).",
                    fr: "Analysez les fichiers AlarmSnapshot.txt pour la série WiSAN-YEE1 PL (polyvalente).",
                    es: "Analice los archivos AlarmSnapshot.txt para la serie WiSAN-YEE1 PL (polivalente).",
                    zh: "分析 WiSAN-YEE1 PL（多功能）系列的原始 AlarmSnapshot.txt 文件。",
                    pt: "Analisar ficheiros AlarmSnapshot.txt da série WiSAN-YEE1 PL (polivalente).",
                    ru: "Анализ файлов AlarmSnapshot.txt для серии WiSAN-YEE1 PL (многоцелевые).",
                    ja: "WiSAN-YEE1 PL（多目的）シリーズの AlarmSnapshot.txt を分析します。",
                    ko: "WiSAN-YEE1 PL(다목적) 시리즈의 AlarmSnapshot.txt 파일을 분석합니다.",
                    tr: "WiSAN-YEE1 PL (çok amaçlı) serisi için AlarmSnapshot.txt dosyalarını analiz edin.",
                    pl: "Analizuj pliki AlarmSnapshot.txt dla serii WiSAN-YEE1 PL (wielofunkcyjnej).",
                    nl: "Analyseer AlarmSnapshot.txt-bestanden voor de serie WiSAN-YEE1 PL (polyvalent).",
                    sv: "Analysera AlarmSnapshot.txt-filer för serien WiSAN-YEE1 PL (polyvalent).",
                    da: "Analyser AlarmSnapshot.txt-filer for serien WiSAN-YEE1 PL (polyvalent).",
                    fi: "Analysoi AlarmSnapshot.txt-tiedostot sarjalle WiSAN-YEE1 PL (monikäyttöinen)."
                },
                supportedUnits: [
                    { series: "AAV4", model: "WiSAN-YEE1 PL", sizes: "20.2 - 85.4" }
                ]
            },
            {
                id: "WK2",
                enabled: true,
                order: 14,
                title: "Siemens WK2",
                href: "siemens-wk2.html",
                category: "water",
                tone: "cyan",
                keywords: ["polyvalent", "polivalente", "pl", "scroll"],
                featuredModels: ["WSAN-YSC4 PL", "AAY4"],
                i18nKey: "sys_WK2",
                i18n: {
                    en: "Analyze raw AlarmSnapshot.txt files for WSAN-YSC4 PL (polyvalent) series.",
                    it: "Analizza i file AlarmSnapshot.txt per la serie WSAN-YSC4 PL (polivalente).",
                    de: "Analysieren Sie AlarmSnapshot.txt-Dateien für die Serie WSAN-YSC4 PL (polyvalent).",
                    fr: "Analysez les fichiers AlarmSnapshot.txt pour la série WSAN-YSC4 PL (polyvalente).",
                    es: "Analice los archivos AlarmSnapshot.txt para la serie WSAN-YSC4 PL (polivalente).",
                    zh: "分析 WSAN-YSC4 PL（多功能）系列的原始 AlarmSnapshot.txt 文件。",
                    pt: "Analisar ficheiros AlarmSnapshot.txt da série WSAN-YSC4 PL (polivalente).",
                    ru: "Анализ файлов AlarmSnapshot.txt для серии WSAN-YSC4 PL (многоцелевые).",
                    ja: "WSAN-YSC4 PL（多目的）シリーズの AlarmSnapshot.txt を分析します。",
                    ko: "WSAN-YSC4 PL(다목적) 시리즈의 AlarmSnapshot.txt 파일을 분석합니다.",
                    tr: "WSAN-YSC4 PL (çok amaçlı) serisi için AlarmSnapshot.txt dosyalarını analiz edin.",
                    pl: "Analizuj pliki AlarmSnapshot.txt dla serii WSAN-YSC4 PL (wielofunkcyjnej).",
                    nl: "Analyseer AlarmSnapshot.txt-bestanden voor de serie WSAN-YSC4 PL (polyvalent).",
                    sv: "Analysera AlarmSnapshot.txt-filer för serien WSAN-YSC4 PL (polyvalent).",
                    da: "Analyser AlarmSnapshot.txt-filer for serien WSAN-YSC4 PL (polyvalent).",
                    fi: "Analysoi AlarmSnapshot.txt-tiedostot sarjalle WSAN-YSC4 PL (monikäyttöinen)."
                },
                supportedUnits: [
                    { series: "AAY4", model: "WSAN-YSC4 PL", sizes: "90.4 - 265.6" },
                    { series: "AAY6", model: "WSAN-YSC4 PL", sizes: "90.4 - 175.4" }
                ]
            }
        ]
    };

    global.CLIVET_ALARM_REGISTRY = deepFreeze(REGISTRY);
})(typeof window !== "undefined" ? window : globalThis);