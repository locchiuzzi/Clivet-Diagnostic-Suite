/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — ENTERPRISE SCADA CONFIGURATION & MODBUS MAP
 * File: tools/scada/config/siemens-ar1-scada.js
 * Schema Standard: Clivet SCADA Controller Config v1.0
 * Control System: Siemens AR1 — Rooftop CLIVETPack3 (CSRN-Y / Series AA9V)
 * Reference Manual: [IT]-AR1-Protocollo Modbus_v1.3 (POL902.0 / Onboard IP)
 * 100% Offline, file:// + https:// Compatible, Zero-CORS, Classic IIFE
 * Exposes: window.CLIVET_SCADA_CONFIGS.AR1 (deep-frozen)
 * ============================================================================ */

(function (global) {
    "use strict";

    function deepFreeze(target) {
        if (!target || typeof target !== "object" || Object.isFrozen(target)) {
            return target;
        }
        Object.freeze(target);
        var keys = Object.keys(target);
        for (var i = 0; i < keys.length; i++) {
            deepFreeze(target[keys[i]]);
        }
        return target;
    }

    /* ========================================================================
     * RIUTILIZZABILI: ENUMERATIVI STANDARD SIEMENS AR1
     * ======================================================================== */
    var ENUM_OFF_ON = {
        0: { key: "off", tone: "neutral", it: "Off (Disattivo)", en: "Off (Inactive)" },
        1: { key: "on",  tone: "emerald", it: "On (Attivo)",     en: "On (Active)" }
    };

    var ENUM_DISABLE_ENABLE = {
        0: { key: "disable", tone: "neutral", it: "Disable (Disabilitata)", en: "Disable" },
        1: { key: "enable",  tone: "blue",    it: "Enable (Abilitata)",     en: "Enable" }
    };

    var ENUM_UNIT_STATUS = {
        0: { key: "off",     tone: "neutral", it: "OFF — Unità spenta",                           en: "OFF — Unit stopped" },
        1: { key: "eco",     tone: "teal",    it: "ECO — Risparmio energetico attivo",            en: "ECO — Economy setback active" },
        2: { key: "on",      tone: "emerald", it: "ON — Termoregolazione attiva",                 en: "ON — Thermoregulation active" },
        3: { key: "fan",     tone: "sky",     it: "FAN — Sola ventilazione",                      en: "FAN — Ventilation only" },
        4: { key: "standby", tone: "amber",   it: "STANDBY — Attesa / Sospensione automatica",    en: "STANDBY — Automatic standby" }
    };

    var ENUM_SUPERVISOR_CMD_STATUS = {
        0: { key: "off", tone: "neutral", it: "OFF", en: "OFF" },
        1: { key: "eco", tone: "teal",    it: "ECO", en: "ECO" },
        2: { key: "on",  tone: "emerald", it: "ON",  en: "ON" },
        3: { key: "fan", tone: "sky",     it: "FAN", en: "FAN" }
    };

    var ENUM_UNIT_MODE = {
        0: { key: "cool", tone: "sky",    it: "COOL — Raffrescamento", en: "COOL — Cooling mode" },
        1: { key: "heat", tone: "orange", it: "HEAT — Riscaldamento",  en: "HEAT — Heating mode" }
    };

    var ENUM_COMPRESSOR_STATE = {
        0: {
            key: "free",
            tone: "neutral",
            it: "Libero — Spento e pronto all'avvio",
            en: "Free — Off and ready to start"
        },
        1: {
            key: "active",
            tone: "emerald",
            it: "Attivo — Compressore in marcia",
            en: "Active — Compressor running"
        },
        2: {
            key: "onon",
            tone: "amber",
            it: "OnOn — Attesa timer minimo tra due avvii consecutivi",
            en: "OnOn — Anti-short-cycle timer between consecutive starts"
        },
        3: {
            key: "onoff",
            tone: "sky",
            it: "OnOff — Marcia mantenuta per timer minimo di accensione",
            en: "OnOff — Running under minimum on-time protection timer"
        },
        4: {
            key: "offon",
            tone: "amber",
            it: "OffOn — Sosta forzata per timer minimo di spegnimento",
            en: "OffOn — Held off by minimum off-time protection timer"
        },
        5: {
            key: "ko",
            tone: "red",
            it: "KO — Bloccato per allarme / protezione intervenuta",
            en: "KO — Locked out by active fault or protection trip"
        }
    };

    var ENUM_DEFROST_STATE = {
        0: { key: "dfroff", tone: "neutral", it: "DfrOff — Funzionamento normale",   en: "DfrOff — Normal operation" },
        1: { key: "dfron",  tone: "amber",   it: "DfrOn — Sbrinamento circuito attivo", en: "DfrOn — Defrost cycle active" }
    };

    var ENUM_RESET_ALARM = {
        0: { key: "idle",  tone: "neutral", it: "- (Nessun comando)",          en: "- (Idle)" },
        1: { key: "reset", tone: "amber",   it: "Reset (Ripristina allarmi)",  en: "Reset (Clear resettable alarms)" }
    };

    var ENUM_RESET_ENERGY = {
        0: { key: "off",   tone: "neutral", it: "Off (Conteggio attivo)",          en: "Off (Counting)" },
        1: { key: "reset", tone: "amber",   it: "Reset (Azzera contatori parz.)",  en: "Reset (Zero partial counters)" }
    };

    /* ========================================================================
     * COSTRUTTORE REGISTRI SONDE MULTISENSOR (MEDIA 499..507 + SONDE 1..4 508..543)
     * Genera oggetti registro completi al 100% senza omissioni né ambiguità.
     * ======================================================================== */
    var MULTISENSOR_CHANNELS = [
        {
            offset: 0,
            key: "temp",
            manualScaleCode: 2,
            scale: 0.1,
            decimals: 1,
            unit: "°C",
            conceptKey: "ms_temp",
            nominal: { min: 16, max: 30 },
            itLabel: "Temperatura",
            enLabel: "Temperature",
            itDesc: "Temperatura aria ambiente rilevata in campo dalla rete sonde Multisensor.",
            enDesc: "Room air temperature measured by the field Multisensor probe network."
        },
        {
            offset: 1,
            key: "rh",
            manualScaleCode: 1,
            scale: 1,
            decimals: 0,
            unit: "% rH",
            conceptKey: "ms_rh",
            nominal: { min: 30, max: 70 },
            itLabel: "Umidità relativa",
            enLabel: "Relative humidity",
            itDesc: "Umidità relativa ambiente misurata per controllo termoigrometrico e comfort IAQ.",
            enDesc: "Room relative humidity measured for thermo-hygrometric and IAQ comfort control."
        },
        {
            offset: 2,
            key: "co2",
            manualScaleCode: 1,
            scale: 1,
            decimals: 0,
            unit: "ppm",
            conceptKey: "ms_co2",
            nominal: { min: 380, max: 1000 },
            itLabel: "Livello CO2",
            enLabel: "CO2 concentration",
            itDesc: "Concentrazione di anidride carbonica (CO2) in ambiente per modulazione portata aria esterna di rinnovo.",
            enDesc: "Indoor carbon dioxide (CO2) level used for demand-controlled fresh air ventilation."
        },
        {
            offset: 3,
            key: "voc",
            manualScaleCode: 1,
            scale: 1,
            decimals: 0,
            unit: "ppm",
            conceptKey: "ms_voc",
            nominal: { min: 0, max: 500 },
            itLabel: "Livello VOC",
            enLabel: "VOC level",
            itDesc: "Concentrazione composti organici volatili totali (VOC) indicativa della qualità chimica dell'aria interna.",
            enDesc: "Volatile Organic Compounds (VOC) concentration indicating indoor air chemical quality."
        },
        {
            offset: 4,
            key: "co",
            manualScaleCode: 1,
            scale: 1,
            decimals: 0,
            unit: "ppm",
            conceptKey: "ms_co",
            nominal: { min: 0, max: 9 },
            itLabel: "Livello CO",
            enLabel: "CO level",
            itDesc: "Concentrazione di monossido di carbonio (CO) rilevata in ambiente. Valori superiori a 9-25 ppm richiedono verifica ventilazione.",
            enDesc: "Indoor carbon monoxide (CO) concentration. Values above 9-25 ppm require immediate ventilation inspection."
        },
        {
            offset: 5,
            key: "noise",
            manualScaleCode: 1,
            scale: 1,
            decimals: 0,
            unit: "dB",
            conceptKey: "ms_noise",
            nominal: { min: 25, max: 65 },
            itLabel: "Livello rumore",
            enLabel: "Noise level",
            itDesc: "Livello di pressione sonora ambientale rilevato dal microfono integrato nella sonda Multisensor.",
            enDesc: "Ambient acoustic sound pressure level measured by the Multisensor probe."
        },
        {
            offset: 6,
            key: "patm",
            manualScaleCode: 1,
            scale: 1,
            decimals: 0,
            unit: "mbar",
            conceptKey: "ms_patm",
            nominal: { min: 950, max: 1050 },
            itLabel: "Pressione barometrica",
            enLabel: "Barometric pressure",
            itDesc: "Pressione atmosferica assoluta locale in mbar. Utile anche come riferimento psicrometrico e barometrico.",
            enDesc: "Local barometric atmospheric pressure in mbar, useful as psychrometric reference."
        },
        {
            offset: 7,
            key: "ch4",
            manualScaleCode: 1,
            scale: 1,
            decimals: 0,
            unit: "ppm",
            conceptKey: "ms_ch4",
            nominal: { min: 0, max: 50 },
            itLabel: "Livello CH4",
            enLabel: "CH4 level",
            itDesc: "Concentrazione di metano (CH4) rilevata in ambiente dalla sonda Multisensor.",
            enDesc: "Ambient methane (CH4) concentration measured by the Multisensor probe."
        },
        {
            offset: 8,
            key: "no2",
            manualScaleCode: 1,
            scale: 1,
            decimals: 0,
            unit: "ppb",
            conceptKey: "ms_no2",
            nominal: { min: 0, max: 100 },
            itLabel: "Livello NO2",
            enLabel: "NO2 level",
            itDesc: "Concentrazione di biossido di azoto (NO2) espressa in parti per miliardo (ppb) per monitoraggio inquinanti.",
            enDesc: "Ambient nitrogen dioxide (NO2) concentration in parts per billion (ppb)."
        }
    ];

    function pad4(num) {
        var s = String(num);
        while (s.length < 4) s = "0" + s;
        return s;
    }

    function buildMultisensorRegisters() {
        var list = [];
        // Blocco 0 = Media (499..507, S0070..S0078); Blocchi 1..4 = Sonde 1..4 (508..543, S0079..S0114)
        for (var zone = 0; zone <= 4; zone++) {
            var baseAddr = 499 + (zone * 9);
            var baseSCode = 70 + (zone * 9);
            var isAvg = zone === 0;
            var groupKey = isAvg ? "multisensor_avg" : "multisensor_zones";

            for (var c = 0; c < MULTISENSOR_CHANNELS.length; c++) {
                var ch = MULTISENSOR_CHANNELS[c];
                var addr = baseAddr + ch.offset;
                var hmiId = "S" + pad4(baseSCode + ch.offset);
                var itTitle = isAvg
                    ? (ch.itLabel + " media Multisensor")
                    : (ch.itLabel + " Multisensor " + zone);
                var enTitle = isAvg
                    ? ("Multisensor average " + ch.enLabel.toLowerCase())
                    : ("Multisensor " + zone + " " + ch.enLabel.toLowerCase());
                var itShort = isAvg
                    ? (ch.itLabel + " Media MS")
                    : (ch.itLabel + " MS" + zone);
                var enShort = isAvg
                    ? ("Avg MS " + ch.key.toUpperCase())
                    : ("MS" + zone + " " + ch.key.toUpperCase());

                list.push({
                    id: "REG_" + addr,
                    addr: addr,
                    plcAddr: addr + 1,
                    wordCount: 1,
                    hmiCode: hmiId,
                    access: "R",
                    fcRead: 3,
                    fcWrite: null,
                    dataType: "int16",
                    manualScaleCode: ch.manualScaleCode,
                    scale: ch.scale,
                    writeMultiplier: ch.scale === 0.1 ? 10 : 1,
                    decimals: ch.decimals,
                    unit: ch.unit,
                    group: groupKey,
                    optionalModule: "multisensors",
                    conceptKey: ch.conceptKey,
                    nominalRange: ch.nominal,
                    defaultTrend: false,
                    defaultLog: isAvg && (ch.key === "temp" || ch.key === "rh" || ch.key === "co2"),
                    synopticPin: (isAvg && ch.key === "co2")
                        ? { zone: "return_duct", x: 79, y: 6, priority: 3 }
                        : null,
                    i18n: {
                        it: {
                            label: itTitle,
                            shortLabel: itShort,
                            desc: ch.itDesc + (isAvg
                                ? " Valore medio calcolato dal controllore su tutte le sonde Multisensor attive."
                                : (" Lettura puntuale della sonda Multisensor di zona " + zone + "."))
                        },
                        en: {
                            label: enTitle,
                            shortLabel: enShort,
                            desc: ch.enDesc + (isAvg
                                ? " Average value computed across all active room Multisensor probes."
                                : (" Spot measurement from room Multisensor zone " + zone + "."))
                        }
                    }
                });
            }
        }
        return list;
    }

    /* ========================================================================
     * REGISTRI PRINCIPALI SIEMENS AR1 (0..247 & 549..569)
     * ======================================================================== */
    var CORE_REGISTERS = [
        /* --- STATO E COMANDI GENERALI UNITÀ (0..15) --- */
        {
            id: "REG_0",
            addr: 0,
            plcAddr: 1,
            wordCount: 1,
            hmiCode: "S0050",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_UNIT_STATUS,
            group: "unit_state",
            optionalModule: null,
            conceptKey: "unit_operating_status",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "header_kpi", x: 8, y: 8, priority: 1 },
            i18n: {
                it: {
                    label: "Stato operativo unità",
                    shortLabel: "Stato Unità",
                    desc: "Stato funzionale effettivo del Rooftop elaborato dal controllore principale: OFF (spenta), ECO (setpoint economy), ON (termoregolazione attiva), FAN (sola ventilazione) o STANDBY."
                },
                en: {
                    label: "Unit operating status",
                    shortLabel: "Unit Status",
                    desc: "Actual operating state of the Rooftop unit resolved by the main controller: OFF, ECO (economy setback), ON (active regulation), FAN (ventilation only), or STANDBY."
                }
            }
        },
        {
            id: "REG_1",
            addr: 1,
            plcAddr: 2,
            wordCount: 1,
            hmiCode: "S0051",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_UNIT_MODE,
            group: "unit_state",
            optionalModule: null,
            conceptKey: "unit_operating_mode",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "header_kpi", x: 18, y: 8, priority: 1 },
            i18n: {
                it: {
                    label: "Modo operativo unità",
                    shortLabel: "Modo Unità",
                    desc: "Regime termodinamico attivo dell'unità: COOL (raffrescamento / deumidifica estiva) oppure HEAT (riscaldamento in pompa di calore / integrazione)."
                },
                en: {
                    label: "Unit operating mode",
                    shortLabel: "Unit Mode",
                    desc: "Active thermodynamic regime of the unit: COOL (cooling / dehumidification) or HEAT (heat pump / auxiliary heating)."
                }
            }
        },
        {
            id: "REG_2",
            addr: 2,
            plcAddr: 3,
            wordCount: 1,
            hmiCode: "C0003",
            access: "RW",
            fcRead: 3,
            fcWrite: 6,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_DISABLE_ENABLE,
            limits: { min: 0, max: 1, dynamic: false },
            group: "unit_cmd",
            optionalModule: null,
            conceptKey: "cmd_clean_function",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Attivazione funzione Clean (Lavaggio aria)",
                    shortLabel: "Funz. Clean",
                    desc: "Comando RW per abilitare o disabilitare la funzione Clean (lavaggio/ricambio forzato dell'aria ambiente tramite ventilazione)."
                },
                en: {
                    label: "Clean air purge function activation",
                    shortLabel: "Clean Mode",
                    desc: "Read/Write command to enable or disable the Clean air purge function on the unit."
                }
            }
        },
        {
            id: "REG_3",
            addr: 3,
            plcAddr: 4,
            wordCount: 1,
            hmiCode: "C0011",
            access: "RW",
            fcRead: 3,
            fcWrite: 6,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_SUPERVISOR_CMD_STATUS,
            limits: { min: 0, max: 3, dynamic: false },
            group: "unit_cmd",
            optionalModule: null,
            conceptKey: "cmd_supervisor_status",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Comando stato unità da supervisore",
                    shortLabel: "Cmd Stato BMS",
                    desc: "Registro RW per impostare via Modbus lo stato operativo richiesto da supervisore esterno: 0 = OFF, 1 = ECO, 2 = ON, 3 = FAN."
                },
                en: {
                    label: "Supervisor unit state command",
                    shortLabel: "BMS State Cmd",
                    desc: "Read/Write register requesting unit operating state from supervisor/BMS: 0 = OFF, 1 = ECO, 2 = ON, 3 = FAN."
                }
            }
        },
        {
            id: "REG_4",
            addr: 4,
            plcAddr: 5,
            wordCount: 1,
            hmiCode: "C0012",
            access: "RW",
            fcRead: 3,
            fcWrite: 6,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_UNIT_MODE,
            limits: { min: 0, max: 1, dynamic: false },
            group: "unit_cmd",
            optionalModule: null,
            conceptKey: "cmd_supervisor_mode",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Comando modo unità da supervisore",
                    shortLabel: "Cmd Modo BMS",
                    desc: "Registro RW per selezionare da supervisore il modo operativo: 0 = COOL (Freddo), 1 = HEAT (Caldo)."
                },
                en: {
                    label: "Supervisor operating mode command",
                    shortLabel: "BMS Mode Cmd",
                    desc: "Read/Write register selecting operating mode from supervisor: 0 = COOL, 1 = HEAT."
                }
            }
        },
        {
            id: "REG_5",
            addr: 5,
            plcAddr: 6,
            wordCount: 1,
            hmiCode: "P0001",
            access: "RW",
            fcRead: 3,
            fcWrite: 6,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            limits: { min: null, max: null, dynamic: true, noteRef: 1, uiGuardMin: 5, uiGuardMax: 45 },
            group: "unit_cmd",
            optionalModule: null,
            conceptKey: "setpoint_thermoregulation",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Setpoint temperatura unità per termoregolazione",
                    shortLabel: "Setpoint Base",
                    desc: "Setpoint principale RW di temperatura aria (scala ×0,1 °C; in scrittura ×10). I limiti effettivi dipendono dalla configurazione unità."
                },
                en: {
                    label: "Main unit thermoregulation temperature setpoint",
                    shortLabel: "Main Setpoint",
                    desc: "Primary Read/Write air temperature setpoint (read ×0.1 °C; write ×10). Effective bounds depend on unit configuration."
                }
            }
        },
        {
            id: "REG_6",
            addr: 6,
            plcAddr: 7,
            wordCount: 1,
            hmiCode: "P0002",
            access: "RW",
            fcRead: 3,
            fcWrite: 6,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            limits: { min: null, max: null, dynamic: true, noteRef: 1, uiGuardMin: 5, uiGuardMax: 45 },
            group: "unit_cmd",
            optionalModule: null,
            conceptKey: "setpoint_eco_cool",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Setpoint temperatura ECO in modo freddo",
                    shortLabel: "Set ECO Cool",
                    desc: "Setpoint RW di temperatura utilizzato quando l'unità opera in stato ECO e modo operativo COOL."
                },
                en: {
                    label: "ECO cooling temperature setpoint",
                    shortLabel: "ECO Cool Set",
                    desc: "Read/Write temperature setpoint active when the unit is in ECO state during COOL mode."
                }
            }
        },
        {
            id: "REG_7",
            addr: 7,
            plcAddr: 8,
            wordCount: 1,
            hmiCode: "P0003",
            access: "RW",
            fcRead: 3,
            fcWrite: 6,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            limits: { min: null, max: null, dynamic: true, noteRef: 1, uiGuardMin: 5, uiGuardMax: 45 },
            group: "unit_cmd",
            optionalModule: null,
            conceptKey: "setpoint_eco_heat",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Setpoint temperatura ECO in modo caldo",
                    shortLabel: "Set ECO Heat",
                    desc: "Setpoint RW di temperatura utilizzato quando l'unità opera in stato ECO e modo operativo HEAT."
                },
                en: {
                    label: "ECO heating temperature setpoint",
                    shortLabel: "ECO Heat Set",
                    desc: "Read/Write temperature setpoint active when the unit is in ECO state during HEAT mode."
                }
            }
        },
        {
            id: "REG_8",
            addr: 8,
            plcAddr: 9,
            wordCount: 1,
            hmiCode: "P0004",
            access: "RW",
            fcRead: 3,
            fcWrite: 6,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "% rH",
            limits: { min: 0, max: 100, dynamic: false },
            group: "unit_cmd",
            optionalModule: null,
            conceptKey: "setpoint_rh_cool",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Setpoint umidità aria di ripresa in modo freddo",
                    shortLabel: "Set UR Cool",
                    desc: "Setpoint RW di umidità relativa ambiente/ripresa (0–100 % rH) per attivare la deumidifica estiva."
                },
                en: {
                    label: "Return air humidity setpoint in cooling mode",
                    shortLabel: "Cool RH Set",
                    desc: "Read/Write return air relative humidity setpoint (0–100 % rH) controlling cooling dehumidification."
                }
            }
        },
        {
            id: "REG_9",
            addr: 9,
            plcAddr: 10,
            wordCount: 1,
            hmiCode: "P0005",
            access: "RW",
            fcRead: 3,
            fcWrite: 6,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "% rH",
            limits: { min: 0, max: 100, dynamic: false },
            group: "unit_cmd",
            optionalModule: "humidifier",
            conceptKey: "setpoint_rh_heat",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Setpoint umidità aria di ripresa in modo caldo",
                    shortLabel: "Set UR Heat",
                    desc: "Setpoint RW di umidità relativa ambiente/ripresa (0–100 % rH) per il controllo dell'umidificatore in modalità riscaldamento."
                },
                en: {
                    label: "Return air humidity setpoint in heating mode",
                    shortLabel: "Heat RH Set",
                    desc: "Read/Write return air relative humidity setpoint (0–100 % rH) controlling humidification during heating."
                }
            }
        },
        {
            id: "REG_11",
            addr: 11,
            plcAddr: 12,
            wordCount: 1,
            hmiCode: "P0007",
            access: "RW",
            fcRead: 3,
            fcWrite: 6,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            limits: { min: 0, max: 100, dynamic: false },
            group: "unit_cmd",
            optionalModule: null,
            conceptKey: "setpoint_demand_limit",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Valore di limitazione potenza (Demand Limit)",
                    shortLabel: "Set Demand Lim.",
                    desc: "Soglia RW (0–100 %) inviata da supervisore per parzializzare la potenza massima assorbibile dai compressori (Demand Limit)."
                },
                en: {
                    label: "Demand Limit capacity cap command",
                    shortLabel: "Demand Limit",
                    desc: "Read/Write threshold (0–100 %) sent by BMS to cap maximum compressor power draw (Demand Limit)."
                }
            }
        },
        {
            id: "REG_12_13",
            addr: 12,
            plcAddr: 13,
            wordCount: 2,
            hmiCode: "P0021",
            access: "RW",
            fcRead: 3,
            fcWrite: 16,
            dataType: "int32_lsw",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "m3/h",
            limits: { min: null, max: null, dynamic: true, noteRef: 1, uiGuardMin: 0, uiGuardMax: 100000 },
            group: "unit_cmd",
            optionalModule: null,
            conceptKey: "setpoint_airflow_bms",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Setpoint portata aria di mandata da BMS (32-bit)",
                    shortLabel: "Set Portata BMS",
                    desc: "Setpoint RW a 32 bit (Reg. 12 = LSW primi 16 bit, Reg. 13 = MSW successivi 16 bit; scrittura FC16) della portata aria di mandata richiesta da supervisore."
                },
                en: {
                    label: "BMS supply airflow setpoint (32-bit)",
                    shortLabel: "BMS Airflow Set",
                    desc: "32-bit Read/Write supply airflow setpoint from BMS (Reg. 12 = LSW low 16 bits, Reg. 13 = MSW high 16 bits; written atomically via FC16)."
                }
            }
        },
        {
            id: "REG_14",
            addr: 14,
            plcAddr: 15,
            wordCount: 1,
            hmiCode: "P0020",
            access: "RW",
            fcRead: 3,
            fcWrite: 6,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "ppm",
            limits: { min: 0, max: 2000, dynamic: false },
            group: "unit_cmd",
            optionalModule: null,
            conceptKey: "bms_co2_input",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Valore di CO2 da BMS per funzione rinnovo aria",
                    shortLabel: "CO2 da BMS",
                    desc: "Misura di CO2 ambiente (0–2000 ppm) passata via Modbus dal BMS esterno quando la regolazione del rinnovo aria non usa una sonda locale."
                },
                en: {
                    label: "BMS indoor CO2 value for fresh air modulation",
                    shortLabel: "BMS CO2 Input",
                    desc: "Indoor CO2 reading (0–2000 ppm) written by an external BMS to drive demand-controlled fresh air damper modulation."
                }
            }
        },
        {
            id: "REG_15",
            addr: 15,
            plcAddr: 16,
            wordCount: 1,
            hmiCode: "P0284",
            access: "RW",
            fcRead: 3,
            fcWrite: 6,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "Pa",
            limits: { min: 0, max: 1000, dynamic: false },
            group: "unit_cmd",
            optionalModule: null,
            conceptKey: "setpoint_duct_pressure_bms",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Setpoint pressione statica mandata da BMS",
                    shortLabel: "Set Press. BMS",
                    desc: "Setpoint RW di pressione differenziale/prevalenza utile nel canale di mandata (0–1000 Pa) inviato dal BMS."
                },
                en: {
                    label: "BMS supply duct static pressure setpoint",
                    shortLabel: "BMS Press. Set",
                    desc: "Read/Write supply duct differential/static pressure setpoint (0–1000 Pa) requested by BMS."
                }
            }
        },

        /* --- SONDE AERAULICHE, IDRONICHE & REGOLAZIONE UNITÀ (24..63) --- */
        {
            id: "REG_24",
            addr: 24,
            plcAddr: 25,
            wordCount: 1,
            hmiCode: "S0052",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            group: "unit_state",
            optionalModule: null,
            conceptKey: "active_return_temp_setpoint",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "header_kpi", x: 30, y: 8, priority: 1 },
            i18n: {
                it: {
                    label: "Setpoint operativo temperatura di ripresa",
                    shortLabel: "Setpoint Attivo",
                    desc: "Setpoint di temperatura effettivamente in uso dal termoregolatore (comprensivo di fasce orarie, modalità ECO o compensazioni climatiche)."
                },
                en: {
                    label: "Active operating return temperature setpoint",
                    shortLabel: "Active Setpoint",
                    desc: "Effective temperature setpoint currently targeted by the thermoregulator (including scheduler, ECO mode, or outdoor compensation)."
                }
            }
        },
        {
            id: "REG_25",
            addr: 25,
            plcAddr: 26,
            wordCount: 1,
            hmiCode: "S0053",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            group: "unit_state",
            optionalModule: null,
            conceptKey: "operating_regulation_temp",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Temperatura di ripresa operativa di regolazione",
                    shortLabel: "T. Regolazione",
                    desc: "Temperatura di riferimento effettivamente usata dall'algoritmo PID di termoregolazione (da sonda di ripresa a bordo, sonda ambiente o media Multisensor)."
                },
                en: {
                    label: "Operating control return temperature",
                    shortLabel: "Control Temp.",
                    desc: "Effective reference temperature used by the unit thermoregulator (onboard return sensor, room probe, or Multisensor average)."
                }
            }
        },
        {
            id: "REG_26",
            addr: 26,
            plcAddr: 27,
            wordCount: 1,
            hmiCode: "S0500",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            nominalRange: { min: 15, max: 32 },
            faultAlarm: { reg: 97, bit: 0, code: "ee027" },
            group: "airflow",
            optionalModule: null,
            conceptKey: "return_air_temp",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "return_duct", x: 42, y: 6, priority: 1 },
            i18n: {
                it: {
                    label: "Temperatura aria di ripresa",
                    shortLabel: "T. Aria Ripresa",
                    desc: "Temperatura del flusso d'aria estratto dall'ambiente in ingresso al Rooftop (sonda S0500; eventuale avaria segnalata da allarme ee027)."
                },
                en: {
                    label: "Return air temperature",
                    shortLabel: "Return Air T.",
                    desc: "Temperature of indoor return air entering the Rooftop unit (probe S0500; probe fault flagged by alarm ee027)."
                }
            }
        },
        {
            id: "REG_27",
            addr: 27,
            plcAddr: 28,
            wordCount: 1,
            hmiCode: "S0501",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            nominalRange: { min: -20, max: 46 },
            faultAlarm: { reg: 97, bit: 2, code: "ee029" },
            group: "airflow",
            optionalModule: null,
            conceptKey: "outdoor_air_temp",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "outdoor_intake", x: 5.5, y: 31, priority: 1 },
            i18n: {
                it: {
                    label: "Temperatura aria esterna",
                    shortLabel: "T. Aria Esterna",
                    desc: "Temperatura dell'aria esterna di rinnovo e sorgente batterie condensanti/evaporanti (sonda S0501; determinante per Free-Cooling e sbrinamenti; avaria: ee029)."
                },
                en: {
                    label: "Outdoor air temperature",
                    shortLabel: "Outdoor Air T.",
                    desc: "Ambient outdoor air temperature used for fresh-air economizer/free-cooling and defrost logic (probe S0501; fault: ee029)."
                }
            }
        },
        {
            id: "REG_28",
            addr: 28,
            plcAddr: 29,
            wordCount: 1,
            hmiCode: "S0502",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            nominalRange: { min: 8, max: 45 },
            faultAlarm: { reg: 97, bit: 1, code: "ee028" },
            group: "airflow",
            optionalModule: null,
            conceptKey: "supply_air_temp",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "supply_duct", x: 94.15, y: 31, priority: 1 },
            i18n: {
                it: {
                    label: "Temperatura aria di mandata",
                    shortLabel: "T. Aria Mandata",
                    desc: "Temperatura dell'aria trattata inviata in ambiente a valle delle batterie frigorifere, integrazioni e ventilatore di mandata (sonda S0502; avaria: ee028)."
                },
                en: {
                    label: "Supply air temperature",
                    shortLabel: "Supply Air T.",
                    desc: "Treated supply air temperature leaving the unit downstream of DX coils, auxiliary stages, and supply fan (probe S0502; fault: ee028)."
                }
            }
        },
        {
            id: "REG_29",
            addr: 29,
            plcAddr: 30,
            wordCount: 1,
            hmiCode: "S0503",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "ppm",
            nominalRange: { min: 380, max: 1200 },
            faultAlarm: { reg: 97, bit: 3, code: "ee033" },
            errataNote: "Corretto da refuso manuale (Scala 2 / °C) a Scala 1 (×1) e UM ppm, coerente con Reg. 14 [P0020] e Reg. 62 [S0532].",
            group: "airflow",
            optionalModule: null,
            conceptKey: "return_air_co2",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: { zone: "return_duct", x: 54, y: 6, priority: 2 },
            i18n: {
                it: {
                    label: "Qualità / CO2 aria di ripresa",
                    shortLabel: "CO2 Ripresa",
                    desc: "Concentrazione CO2 / qualità aria misurata nel canale di ripresa in ppm (sonda S0503; guida l'apertura modulante della serranda aria esterna; avaria: ee033)."
                },
                en: {
                    label: "Return air quality / CO2 concentration",
                    shortLabel: "Return CO2",
                    desc: "Return duct air quality / CO2 concentration in ppm (probe S0503; drives fresh air damper modulation; fault: ee033)."
                }
            }
        },
        {
            id: "REG_30",
            addr: 30,
            plcAddr: 31,
            wordCount: 1,
            hmiCode: "S0506",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            faultAlarm: { reg: 97, bit: 7, code: "ee034" },
            group: "hydronic_aux",
            optionalModule: "aux_integration",
            conceptKey: "aux_water_coil_temp",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: { zone: "aux_coil", x: 54.75, y: 31, priority: 2 },
            i18n: {
                it: {
                    label: "Temperatura acqua batteria di integrazione idronica",
                    shortLabel: "T. H2O Integr.",
                    desc: "Temperatura dell'acqua in ingresso alla batteria idronica opzionale di integrazione riscaldamento (sonda S0506; avaria: ee034)."
                },
                en: {
                    label: "Auxiliary water heating coil water temperature",
                    shortLabel: "Aux H2O Temp.",
                    desc: "Entering water temperature of the optional auxiliary hydronic heating coil (probe S0506; fault: ee034)."
                }
            }
        },
        {
            id: "REG_31",
            addr: 31,
            plcAddr: 32,
            wordCount: 1,
            hmiCode: "S0509",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: {
                0: { key: "ok",    tone: "emerald", it: "Off (Rete elettrica OK)",       en: "Off (Mains phase sequence OK)" },
                1: { key: "alarm", tone: "red",     it: "On (Allarme monitore di fase)", en: "On (Phase monitor trip active)" }
            },
            faultAlarm: { reg: 95, bit: 13, code: "eE001" },
            group: "alarms",
            optionalModule: null,
            conceptKey: "phase_monitor_alarm_input",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Stato ingresso allarme monitore di fase",
                    shortLabel: "Monitore Fase",
                    desc: "Ingresso digitale del relè controllo fasi/sequenza alimentazione trifase: 0 = alimentazione corretta, 1 = anomalia sequenza/mancanza fase o squilibrio (allarme eE001)."
                },
                en: {
                    label: "Phase sequence monitor alarm input state",
                    shortLabel: "Phase Monitor",
                    desc: "Digital input from the 3-phase mains monitor relay: 0 = normal power supply, 1 = phase loss, reversal, or voltage asymmetry (alarm eE001)."
                }
            }
        },
        {
            id: "REG_32",
            addr: 32,
            plcAddr: 33,
            wordCount: 1,
            hmiCode: "S0510",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            group: "airflow",
            optionalModule: null,
            conceptKey: "supply_fan_modulation",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "supply_fan", x: 84.3, y: 31, priority: 1 },
            i18n: {
                it: {
                    label: "Segnale modulazione ventilazione di mandata",
                    shortLabel: "Vent. Mandata",
                    desc: "Segnale 0–100 % inviato ai ventilatori EC/inverter di mandata aria ambiente (protezione termica/inverter monitorata da allarme eE007)."
                },
                en: {
                    label: "Supply fan modulation signal",
                    shortLabel: "Supply Fan",
                    desc: "0–100 % speed modulation command sent to the indoor supply EC/VFD fans (fan protection monitored by alarm eE007)."
                }
            }
        },
        {
            id: "REG_33",
            addr: 33,
            plcAddr: 34,
            wordCount: 1,
            hmiCode: "S0511",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            group: "airflow",
            optionalModule: null,
            conceptKey: "outdoor_damper_modulation",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "outdoor_intake", x: 15.35, y: 31, priority: 1 },
            i18n: {
                it: {
                    label: "Segnale modulazione serranda aria esterna",
                    shortLabel: "Serranda Est.",
                    desc: "Percentuale di apertura (0–100 %) della serranda aria esterna per rinnovo igienico IAQ/CO2 e Free-Cooling / Free-Heating."
                },
                en: {
                    label: "Outdoor fresh air damper modulation",
                    shortLabel: "Outdoor Damper",
                    desc: "Opening percentage (0–100 %) of the outdoor air damper driven by IAQ/CO2 ventilation and Free-Cooling / Free-Heating."
                }
            }
        },
        {
            id: "REG_34",
            addr: 34,
            plcAddr: 35,
            wordCount: 1,
            hmiCode: "S0512",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            group: "airflow",
            optionalModule: "exhaust_recovery",
            conceptKey: "exhaust_fan_modulation",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: { zone: "exhaust_duct", x: 8, y: 6, priority: 2 },
            i18n: {
                it: {
                    label: "Segnale modulazione ventilazione di espulsione",
                    shortLabel: "Vent. Espuls.",
                    desc: "Segnale 0–100 % inviato ai ventilatori di espulsione aria esausta per bilanciare la pressione in ambiente (protezione: allarme eE009)."
                },
                en: {
                    label: "Exhaust fan modulation signal",
                    shortLabel: "Exhaust Fan",
                    desc: "0–100 % modulation command sent to the exhaust air fans balancing room pressurization (protection: alarm eE009)."
                }
            }
        },
        {
            id: "REG_35",
            addr: 35,
            plcAddr: 36,
            wordCount: 1,
            hmiCode: "S0515",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_OFF_ON,
            group: "airflow",
            optionalModule: "humidifier",
            conceptKey: "humidifier_cmd_onoff",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: { zone: "humidifier", x: 74.45, y: 31, priority: 3 },
            i18n: {
                it: {
                    label: "Stato comando umidificatore ON/OFF",
                    shortLabel: "Cmd Umidif.",
                    desc: "Stato dell'uscita digitale di attivazione umidificatore (0 = Off, 1 = On; eventuale guasto segnalato da allarme ee012)."
                },
                en: {
                    label: "Humidifier ON/OFF command state",
                    shortLabel: "Humidifier Cmd",
                    desc: "Digital activation output for the steam/water humidifier (0 = Off, 1 = On; fault monitored by alarm ee012)."
                }
            }
        },
        {
            id: "REG_36",
            addr: 36,
            plcAddr: 37,
            wordCount: 1,
            hmiCode: "S0520",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_OFF_ON,
            group: "airflow",
            optionalModule: null,
            conceptKey: "outdoor_damper_min_open_cmd",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Comando minima apertura serranda aria esterna",
                    shortLabel: "Min. Serranda",
                    desc: "Stato digitale di consenso apertura minima garantita della serranda aria esterna per ricambio igienico (0 = Off, 1 = On)."
                },
                en: {
                    label: "Outdoor damper minimum opening command",
                    shortLabel: "Damper Min Cmd",
                    desc: "Digital enable state enforcing minimum fresh-air damper opening during occupancy ventilation (0 = Off, 1 = On)."
                }
            }
        },
        {
            id: "REG_37",
            addr: 37,
            plcAddr: 38,
            wordCount: 1,
            hmiCode: "S0521",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            faultAlarm: { reg: 97, bit: 8, code: "ee038" },
            group: "hydronic_aux",
            optionalModule: "aux_integration",
            conceptKey: "aux_coil_antifreeze_temp",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Temperatura sonda antigelo batteria integrazione H2O",
                    shortLabel: "T. Antigelo Int.",
                    desc: "Sonda di sicurezza antigelo sulla batteria ad acqua di integrazione (S0521). Valori prossimi a 3–4 °C attivano la protezione antigelo ii012 (avaria sonda: ee038)."
                },
                en: {
                    label: "Auxiliary water coil antifreeze sensor temperature",
                    shortLabel: "Aux Freeze T.",
                    desc: "Freeze-protection temperature probe on the auxiliary water coil (S0521). Low temperatures trigger antifreeze alarm ii012 (probe fault: ee038)."
                }
            }
        },
        {
            id: "REG_38",
            addr: 38,
            plcAddr: 39,
            wordCount: 1,
            hmiCode: "S0522",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            faultAlarm: { reg: 97, bit: 11, code: "ee047" },
            group: "hydronic_aux",
            optionalModule: "exhaust_recovery",
            conceptKey: "recovery_coil_antifreeze_temp",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Temperatura sonda antigelo batteria recupero idronico",
                    shortLabel: "T. Antigelo Rec.",
                    desc: "Sonda di protezione antigelo sulla batteria del recupero termico idronico (S0522; intervento antigelo: ii048, avaria sonda: ee047)."
                },
                en: {
                    label: "Hydronic heat recovery coil antifreeze temperature",
                    shortLabel: "Rec. Freeze T.",
                    desc: "Freeze-protection temperature probe on the hydronic heat recovery coil (S0522; freeze alarm: ii048, probe fault: ee047)."
                }
            }
        },
        {
            id: "REG_39",
            addr: 39,
            plcAddr: 40,
            wordCount: 1,
            hmiCode: "S0523",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            group: "hydronic_aux",
            optionalModule: "exhaust_recovery",
            conceptKey: "recovery_coil_water_temp",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: { zone: "recovery_coil", x: 25.2, y: 31, priority: 2 },
            i18n: {
                it: {
                    label: "Temperatura acqua batteria di recupero idronico",
                    shortLabel: "T. H2O Recup.",
                    desc: "Temperatura del fluido vettore nel circuito della batteria di recupero idronico (S0523)."
                },
                en: {
                    label: "Hydronic recovery coil water temperature",
                    shortLabel: "Rec. H2O Temp.",
                    desc: "Water/glycol loop temperature inside the hydronic heat recovery coil (S0523)."
                }
            }
        },
        {
            id: "REG_40",
            addr: 40,
            plcAddr: 41,
            wordCount: 1,
            hmiCode: "S0524",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "% rH",
            nominalRange: { min: 15, max: 98 },
            faultAlarm: { reg: 97, bit: 10, code: "ee032" },
            group: "airflow",
            optionalModule: null,
            conceptKey: "outdoor_air_rh",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: { zone: "outdoor_intake", x: 7, y: 51, priority: 2 },
            i18n: {
                it: {
                    label: "Umidità relativa aria esterna",
                    shortLabel: "UR Aria Esterna",
                    desc: "Umidità relativa dell'aria esterna (S0524; usata per calcolo entalpico del Free-Cooling estivo; avaria sonda: ee032)."
                },
                en: {
                    label: "Outdoor air relative humidity",
                    shortLabel: "Outdoor Air RH",
                    desc: "Outdoor ambient relative humidity (S0524; used for enthalpy economizer/free-cooling control; probe fault: ee032)."
                }
            }
        },
        {
            id: "REG_41",
            addr: 41,
            plcAddr: 42,
            wordCount: 1,
            hmiCode: "S0525",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "Pa",
            faultAlarm: { reg: 98, bit: 1, code: "ee039" },
            group: "airflow",
            optionalModule: null,
            conceptKey: "supply_duct_diff_pressure",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: { zone: "supply_duct", x: 83, y: 51, priority: 2 },
            i18n: {
                it: {
                    label: "Pressione differenziale sul canale di mandata",
                    shortLabel: "ΔP Canale Mand.",
                    desc: "Pressione statica/differenziale in Pascal rilevata sul canale di mandata (S0525; utilizzata per regolazione a pressione costante VAV; avaria: ee039)."
                },
                en: {
                    label: "Supply duct differential static pressure",
                    shortLabel: "Supply Duct ΔP",
                    desc: "Differential/static pressure in Pascals measured in the supply duct (S0525; used for VAV constant-pressure fan control; fault: ee039)."
                }
            }
        },
        {
            id: "REG_42",
            addr: 42,
            plcAddr: 43,
            wordCount: 1,
            hmiCode: "S0526",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "% rH",
            nominalRange: { min: 30, max: 65 },
            faultAlarm: { reg: 97, bit: 9, code: "ee053" },
            group: "airflow",
            optionalModule: null,
            conceptKey: "return_air_rh",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "return_duct", x: 66, y: 6, priority: 1 },
            i18n: {
                it: {
                    label: "Umidità relativa aria di ripresa",
                    shortLabel: "UR Ripresa",
                    desc: "Umidità relativa dell'aria ripresa dall'ambiente (S0526). Con T. Ripresa [Reg. 26] permette il calcolo diretto del punto di rugiada e della domanda di deumidifica (avaria: ee053)."
                },
                en: {
                    label: "Return air relative humidity",
                    shortLabel: "Return Air RH",
                    desc: "Indoor return air relative humidity (S0526). Combined with Return Temp [Reg. 26], drives dew-point calculation and dehumidification/humidification control (fault: ee053)."
                }
            }
        },
        {
            id: "REG_43",
            addr: 43,
            plcAddr: 44,
            wordCount: 1,
            hmiCode: "S0527",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            group: "hydronic_aux",
            optionalModule: "aux_integration",
            conceptKey: "aux_heating_modulation",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: { zone: "aux_coil", x: 64.6, y: 31, priority: 2 },
            i18n: {
                it: {
                    label: "Segnale modulazione elemento di integrazione",
                    shortLabel: "Mod. Integraz.",
                    desc: "Richiesta 0–100 % inviata all'organo di integrazione termica (valvola batteria ad acqua calda, resistenze elettriche modulanti o modulo gas; allarmi EE010/EE011)."
                },
                en: {
                    label: "Auxiliary heating stage modulation signal",
                    shortLabel: "Aux Heat Mod.",
                    desc: "0–100 % modulation command driving the auxiliary heating element (hot water valve, electric heater, or gas module; alarms EE010/EE011)."
                }
            }
        },
        {
            id: "REG_44",
            addr: 44,
            plcAddr: 45,
            wordCount: 1,
            hmiCode: "S0528",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            group: "hydronic_aux",
            optionalModule: "exhaust_recovery",
            conceptKey: "recovery_valve_modulation",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Modulazione valvola batteria di recupero idronico",
                    shortLabel: "Valv. Recupero",
                    desc: "Percentuale di apertura (0–100 %) della valvola modulante della batteria di recupero termico idronico."
                },
                en: {
                    label: "Hydronic heat recovery valve modulation",
                    shortLabel: "Rec. Valve Mod.",
                    desc: "Opening percentage (0–100 %) of the modulating control valve on the hydronic heat recovery loop."
                }
            }
        },
        {
            id: "REG_45",
            addr: 45,
            plcAddr: 46,
            wordCount: 1,
            hmiCode: "S0529",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_OFF_ON,
            group: "hydronic_aux",
            optionalModule: "exhaust_recovery",
            conceptKey: "recovery_pump_cmd",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Comando circolatore batteria di recupero ad acqua",
                    shortLabel: "Pompa Recupero",
                    desc: "Stato di marcia del circolatore idronico dedicato alla batteria di recupero termico ad acqua (0 = Off, 1 = On)."
                },
                en: {
                    label: "Hydronic recovery loop pump command",
                    shortLabel: "Recovery Pump",
                    desc: "Run command status of the circulation pump serving the hydronic heat recovery loop (0 = Off, 1 = On)."
                }
            }
        },
        {
            id: "REG_46",
            addr: 46,
            plcAddr: 47,
            wordCount: 1,
            hmiCode: "S0007",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            group: "unit_state",
            optionalModule: null,
            conceptKey: "total_thermoregulator_demand",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "header_kpi", x: 42, y: 8, priority: 1 },
            i18n: {
                it: {
                    label: "Richiesta totale unità elaborata dal termoregolatore",
                    shortLabel: "Richiesta Term.",
                    desc: "Carico termico complessivo (0–100 %) richiesto dal regolatore principale prima della ripartizione tra Free-Cooling/Heating, compressori ed elementi di integrazione."
                },
                en: {
                    label: "Total unit capacity demand from thermoregulator",
                    shortLabel: "Total Demand",
                    desc: "Overall thermal capacity demand (0–100 %) computed by the master controller prior to staging economizer, compressors, and auxiliary heat."
                }
            }
        },
        {
            id: "REG_47",
            addr: 47,
            plcAddr: 48,
            wordCount: 1,
            hmiCode: null,
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "",
            group: "alarms",
            optionalModule: null,
            conceptKey: "service_messages_count",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Numero di messaggi service presenti",
                    shortLabel: "Msg. Service",
                    desc: "Conteggio degli avvisi di manutenzione o messaggi diagnostici service attualmente attivi sul controllore."
                },
                en: {
                    label: "Active service messages count",
                    shortLabel: "Service Msgs",
                    desc: "Number of maintenance reminders or service notifications currently active in the controller."
                }
            }
        },
        {
            id: "REG_49",
            addr: 49,
            plcAddr: 50,
            wordCount: 1,
            hmiCode: "S0009",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            group: "unit_state",
            optionalModule: null,
            conceptKey: "freecooling_freeheating_demand",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Richiesta operativa Free-Cooling / Free-Heating",
                    shortLabel: "Rich. FreeCool",
                    desc: "Quota di carico (0–100 %) soddisfatta gratuitamente tramite aria esterna favorevole attraverso la modulazione delle serrande."
                },
                en: {
                    label: "Operating Free-Cooling / Free-Heating demand",
                    shortLabel: "FreeCool Demand",
                    desc: "Percentage request (0–100 %) allocated to the outdoor air economizer (Free-Cooling / Free-Heating) resource."
                }
            }
        },
        {
            id: "REG_50",
            addr: 50,
            plcAddr: 51,
            wordCount: 1,
            hmiCode: "S0019",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "s",
            group: "unit_state",
            optionalModule: null,
            conceptKey: "time_to_regulation_start",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Tempo rimanente all'attivazione della regolazione",
                    shortLabel: "Attesa Regolaz.",
                    desc: "Conto alla rovescia in secondi durante la fase di pre-ventilazione/lavaggio canali prima dell'abilitazione della termoregolazione compressori."
                },
                en: {
                    label: "Remaining time before thermoregulation activation",
                    shortLabel: "Reg. Start Delay",
                    desc: "Countdown in seconds during initial fan startup purge before enabling active compressor/coil regulation."
                }
            }
        },
        {
            id: "REG_51",
            addr: 51,
            plcAddr: 52,
            wordCount: 1,
            hmiCode: "S0020",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "s",
            group: "unit_state",
            optionalModule: null,
            conceptKey: "time_to_supply_fan_stop",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Tempo rimanente allo stop ventilazione di mandata",
                    shortLabel: "Post-Ventilaz.",
                    desc: "Conto alla rovescia in secondi di post-ventilazione (smaltimento inerzia termica delle batterie) prima dell'arresto definitivo dei ventilatori di mandata."
                },
                en: {
                    label: "Remaining post-ventilation time before supply fan stop",
                    shortLabel: "Fan Stop Delay",
                    desc: "Post-ventilation countdown in seconds dissipating residual coil heat/cold prior to stopping the supply fans."
                }
            }
        },
        {
            id: "REG_52",
            addr: 52,
            plcAddr: 53,
            wordCount: 1,
            hmiCode: "S0029",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            group: "airflow",
            optionalModule: null,
            conceptKey: "fresh_air_modulation_demand",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Richiesta di modulazione per rinnovo aria",
                    shortLabel: "Rich. Rinnovo",
                    desc: "Apertura richiesta (0–100 %) dal regolatore di qualità aria (CO2/VOC) per garantire il ricambio igienico."
                },
                en: {
                    label: "Fresh air ventilation modulation demand",
                    shortLabel: "Fresh Air Req.",
                    desc: "Modulation demand (0–100 %) computed by the IAQ/CO2 controller for fresh outdoor air renewal."
                }
            }
        },
        {
            id: "REG_53",
            addr: 53,
            plcAddr: 54,
            wordCount: 1,
            hmiCode: "S0031",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            group: "airflow",
            optionalModule: "humidifier",
            conceptKey: "humidifier_modulation_demand",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Richiesta modulazione umidificatore",
                    shortLabel: "Mod. Umidif.",
                    desc: "Segnale analogico 0–100 % elaborato dal regolatore igrometrico per l'umidificatore modulante."
                },
                en: {
                    label: "Humidifier modulation demand",
                    shortLabel: "Humid. Mod. %",
                    desc: "0–100 % modulating output request calculated by the humidity controller for the modulating humidifier."
                }
            }
        },
        {
            id: "REG_54",
            addr: 54,
            plcAddr: 55,
            wordCount: 1,
            hmiCode: "S0032",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_OFF_ON,
            group: "airflow",
            optionalModule: "humidifier",
            conceptKey: "modulating_humidifier_enable",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Comando abilitazione umidificatore modulante",
                    shortLabel: "Abil. Umid. Mod.",
                    desc: "Consenso digitale di marcia associato all'umidificatore di tipo modulante (0 = Off, 1 = On)."
                },
                en: {
                    label: "Modulating humidifier enable command",
                    shortLabel: "Mod. Humid. Cmd",
                    desc: "Digital run enable command associated with the modulating humidifier (0 = Off, 1 = On)."
                }
            }
        },
        {
            id: "REG_55",
            addr: 55,
            plcAddr: 56,
            wordCount: 1,
            hmiCode: "S0034",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            group: "unit_state",
            optionalModule: null,
            conceptKey: "dehumidification_comp_demand",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Potenza richiesta ai compressori per deumidifica",
                    shortLabel: "Rich. Deumidif.",
                    desc: "Richiesta frigorifera (0–100 %) forzata sui compressori per abbattere il carico latente (umidità) con eventuale apertura delle valvole di post-riscaldamento a gas caldo [Reg. 114 / 214]."
                },
                en: {
                    label: "Compressor capacity demand for dehumidification",
                    shortLabel: "Dehumid. Req.",
                    desc: "Cooling capacity demand (0–100 %) requested from compressors to remove latent humidity load, optionally paired with hot-gas reheat valves [Reg. 114 / 214]."
                }
            }
        },
        {
            id: "REG_57_58",
            addr: 57,
            plcAddr: 58,
            wordCount: 2,
            hmiCode: "S0048",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int32_lsw",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "m3/h",
            group: "airflow",
            optionalModule: null,
            conceptKey: "operating_supply_airflow_setpoint",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Setpoint operativo portata aria di mandata (32-bit)",
                    shortLabel: "Set Portata Att.",
                    desc: "Obiettivo istantaneo di portata aria di mandata in m³/h elaborato dall'unità (Reg. 57 = LSW, Reg. 58 = MSW)."
                },
                en: {
                    label: "Active operating supply airflow setpoint (32-bit)",
                    shortLabel: "Airflow Target",
                    desc: "Active supply airflow target in m³/h resolved by the unit airflow controller (Reg. 57 = LSW, Reg. 58 = MSW)."
                }
            }
        },
        {
            id: "REG_59_60",
            addr: 59,
            plcAddr: 60,
            wordCount: 2,
            hmiCode: "S0049",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int32_lsw",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "m3/h",
            faultAlarm: { reg: 97, bit: 5, code: "ee035" },
            group: "airflow",
            optionalModule: null,
            conceptKey: "calculated_supply_airflow",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "supply_fan", x: 73, y: 51, priority: 1 },
            i18n: {
                it: {
                    label: "Portata aria di mandata calcolata (32-bit)",
                    shortLabel: "Portata Mand.",
                    desc: "Portata volumetrica d'aria di mandata in m³/h (Reg. 59 = LSW, Reg. 60 = MSW) ricavata tramite il sensore differenziale BPM sul bocchello ventilatori (avaria sensore BPM: ee035)."
                },
                en: {
                    label: "Calculated supply air volumetric flow rate (32-bit)",
                    shortLabel: "Supply Airflow",
                    desc: "Calculated supply airflow in m³/h (Reg. 59 = LSW, Reg. 60 = MSW) derived from the BPM fan-inlet differential pressure transducer (BPM fault: ee035)."
                }
            }
        },
        {
            id: "REG_61",
            addr: 61,
            plcAddr: 62,
            wordCount: 1,
            hmiCode: "S0058",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            group: "unit_state",
            optionalModule: null,
            conceptKey: "operating_demand_limit",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Valore operativo Demand Limit attivo",
                    shortLabel: "Demand Lim. Att.",
                    desc: "Tetto massimo operativo di capacità attualmente applicato all'unità per funzione Demand Limit (100 % = nessuna limitazione)."
                },
                en: {
                    label: "Active operating Demand Limit threshold",
                    shortLabel: "Active Dem. Lim.",
                    desc: "Currently enforced Demand Limit capacity ceiling on the unit (100 % = unrestricted capacity)."
                }
            }
        },
        {
            id: "REG_62",
            addr: 62,
            plcAddr: 63,
            wordCount: 1,
            hmiCode: "S0532",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "ppm",
            faultAlarm: { reg: 97, bit: 15, code: "ee054" },
            group: "airflow",
            optionalModule: null,
            conceptKey: "outdoor_air_co2",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Qualità / CO2 aria esterna",
                    shortLabel: "CO2 Esterna",
                    desc: "Concentrazione di CO2 / qualità dell'aria esterna rilevata in ppm (sonda S0532; avaria sonda: ee054)."
                },
                en: {
                    label: "Outdoor air quality / CO2 concentration",
                    shortLabel: "Outdoor CO2",
                    desc: "Outdoor fresh air CO2 / air quality reading in ppm (probe S0532; probe fault: ee054)."
                }
            }
        },
        {
            id: "REG_63",
            addr: 63,
            plcAddr: 64,
            wordCount: 1,
            hmiCode: "S0531",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "% rH",
            faultAlarm: { reg: 98, bit: 0, code: "ee055" },
            group: "airflow",
            optionalModule: null,
            conceptKey: "supply_air_rh",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: { zone: "supply_duct", x: 93, y: 51, priority: 2 },
            i18n: {
                it: {
                    label: "Umidità relativa aria di mandata",
                    shortLabel: "UR Mandata",
                    desc: "Umidità relativa del flusso d'aria immesso nel canale di mandata (sonda S0531; utile per controllo limite di condensazione in canale e calcolo potenza entalpica; avaria: ee055)."
                },
                en: {
                    label: "Supply air relative humidity",
                    shortLabel: "Supply Air RH",
                    desc: "Relative humidity of treated air in the supply duct (probe S0531; used for high-limit humidity protection and enthalpy capacity calculation; fault: ee055)."
                }
            }
        },

        /* --- ALLARMI GENERALI E RESET (93..98) --- */
        {
            id: "REG_93",
            addr: 93,
            plcAddr: 94,
            wordCount: 1,
            hmiCode: null,
            access: "RW",
            fcRead: 3,
            fcWrite: 6,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_RESET_ALARM,
            limits: { min: 0, max: 1, dynamic: false, isMomentaryPulse: true, pulseValue: 1 },
            group: "alarms",
            optionalModule: null,
            conceptKey: "cmd_alarm_reset",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Comando reset allarmi",
                    shortLabel: "Reset Allarmi",
                    desc: "Comando RW (scrivere 1 = Reset) per ripristinare da remoto gli allarmi a riarmo manuale le cui condizioni fisiche di anomalia sono rientrate."
                },
                en: {
                    label: "Remote alarm reset command",
                    shortLabel: "Alarm Reset",
                    desc: "Read/Write command (write 1 = Reset) clearing manual-reset alarms whose underlying fault condition has returned to normal."
                }
            }
        },
        {
            id: "REG_94",
            addr: 94,
            plcAddr: 95,
            wordCount: 1,
            hmiCode: "S0513",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: {
                0: { key: "off",   tone: "emerald", it: "Off (Nessun allarme generale)", en: "Off (No cumulative alarm)" },
                1: { key: "alarm", tone: "red",     it: "On (Allarme cumulativo attivo)", en: "On (Cumulative alarm active)" }
            },
            group: "alarms",
            optionalModule: null,
            conceptKey: "cumulative_alarm_status",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "header_kpi", x: 54, y: 8, priority: 1 },
            i18n: {
                it: {
                    label: "Stato comando allarme cumulativo",
                    shortLabel: "Allarme Cumul.",
                    desc: "Stato dell'uscita cumulativa di allarme unità (S0513): 1 indica almeno un allarme bloccante o avviso rilevante attivo nelle bitmap 95..98, 145..147 o 245..247."
                },
                en: {
                    label: "Cumulative alarm output status",
                    shortLabel: "Global Alarm",
                    desc: "Cumulative unit alarm status output (S0513): 1 indicates one or more active alarms across bitmaps 95..98, 145..147, or 245..247."
                }
            }
        },
        {
            id: "REG_95",
            addr: 95,
            plcAddr: 96,
            wordCount: 1,
            hmiCode: null,
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "uint16",
            isBitmap: true,
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "bitmap",
            group: "alarms",
            optionalModule: null,
            conceptKey: "alarm_bitmap_gen_1",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Bitmap allarmi 1 generale",
                    shortLabel: "Bitmap Gen. 1",
                    desc: "Registro bitmap a 16 bit senza segno (bit 0..15): protezioni ventilatori, incendio AA003, vani aperti, filtri, antigelo batterie H2O, perdita refrigerante FF001 e monitore di fase eE001."
                },
                en: {
                    label: "General alarm bitmap 1",
                    shortLabel: "Gen. Bitmap 1",
                    desc: "16-bit unsigned alarm word (bits 0..15): fan protections, fire alarm AA003, panel doors, filters, water antifreeze, refrigerant leak FF001, and phase monitor eE001."
                }
            }
        },
        {
            id: "REG_96",
            addr: 96,
            plcAddr: 97,
            wordCount: 1,
            hmiCode: null,
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "uint16",
            isBitmap: true,
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "bitmap",
            group: "alarms",
            optionalModule: null,
            conceptKey: "alarm_bitmap_gen_2",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Bitmap allarmi 2 generale",
                    shortLabel: "Bitmap Gen. 2",
                    desc: "Registro bitmap a 16 bit senza segno: EE013 (guasto grave filtri), EE015 (guasto ruota recupero) ed ee014 (guasto resistenze carter)."
                },
                en: {
                    label: "General alarm bitmap 2",
                    shortLabel: "Gen. Bitmap 2",
                    desc: "16-bit unsigned alarm word: EE013 (severe filter fault), EE015 (heat recovery wheel fault), and ee014 (crankcase heater fault)."
                }
            }
        },
        {
            id: "REG_97",
            addr: 97,
            plcAddr: 98,
            wordCount: 1,
            hmiCode: null,
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "uint16",
            isBitmap: true,
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "bitmap",
            group: "alarms",
            optionalModule: null,
            conceptKey: "alarm_bitmap_gen_3",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Bitmap allarmi 3 generale (Sonde & Ingressi AI)",
                    shortLabel: "Bitmap Gen. 3",
                    desc: "Registro bitmap a 16 bit senza segno dedicato alla diagnostica delle sonde di temperatura, umidità, qualità aria e trasduttori differenziali BPM (portata mandata) e BPA (calibrazione SetPAmb)."
                },
                en: {
                    label: "General alarm bitmap 3 (Probes & Analog Inputs)",
                    shortLabel: "Gen. Bitmap 3",
                    desc: "16-bit unsigned alarm word monitoring air/water temperature, humidity, IAQ sensors, and differential pressure sensors BPM (airflow) and BPA (SetPAmb calibration)."
                }
            }
        },
        {
            id: "REG_98",
            addr: 98,
            plcAddr: 99,
            wordCount: 1,
            hmiCode: null,
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "uint16",
            isBitmap: true,
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "bitmap",
            group: "alarms",
            optionalModule: null,
            conceptKey: "alarm_bitmap_gen_4",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Bitmap allarmi 4 generale (Moduli I/O & Sonde Mandata)",
                    shortLabel: "Bitmap Gen. 4",
                    desc: "Registro bitmap a 16 bit senza segno: avaria sonda UR mandata (ee055), pressostato/trasduttore canale mandata (ee039) e stato offline moduli espansione I/O [Addr.1..4]."
                },
                en: {
                    label: "General alarm bitmap 4 (I/O Modules & Supply Probes)",
                    shortLabel: "Gen. Bitmap 4",
                    desc: "16-bit unsigned alarm word: supply RH sensor fault (ee055), supply duct pressure fault (ee039), and I/O expansion module offline alarms [Addr.1..4]."
                }
            }
        },

        /* --- CIRCUITO FRIGORIFERO 1 (99..114, 145, 147) --- */
        {
            id: "REG_99",
            addr: 99,
            plcAddr: 100,
            wordCount: 1,
            hmiCode: "S1100",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "",
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "comp_starts_count",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Numero spunti compressore 1 (Circuito 1)",
                    shortLabel: "Spunti C1-Cmp1",
                    desc: "Contatore storico di avviamenti del compressore 1 sul Circuito 1. Un rapporto spunti/ore elevato (> 8–10 avvii/ora) segnala pendolazioni di carico."
                },
                en: {
                    label: "Compressor 1 start count (Circuit 1)",
                    shortLabel: "C1-Cmp1 Starts",
                    desc: "Cumulative start counter for Compressor 1 on Circuit 1. Excessive starts per running hour indicate short-cycling."
                }
            }
        },
        {
            id: "REG_100",
            addr: 100,
            plcAddr: 101,
            wordCount: 1,
            hmiCode: "S1101",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "",
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "comp_starts_count",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Numero spunti compressore 2 (Circuito 1)",
                    shortLabel: "Spunti C1-Cmp2",
                    desc: "Contatore storico di avviamenti del compressore 2 in tandem sul Circuito 1."
                },
                en: {
                    label: "Compressor 2 start count (Circuit 1)",
                    shortLabel: "C1-Cmp2 Starts",
                    desc: "Cumulative start counter for tandem Compressor 2 on Circuit 1."
                }
            }
        },
        {
            id: "REG_101",
            addr: 101,
            plcAddr: 102,
            wordCount: 1,
            hmiCode: "S1105",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "h",
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "comp_run_hours",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Ore funzionamento compressore 1 (Circuito 1)",
                    shortLabel: "Ore C1-Cmp1",
                    desc: "Ore totali accumulate di marcia del compressore 1 (Circuito 1), utilizzate dalla logica di rotazione/bilanciamento usura."
                },
                en: {
                    label: "Compressor 1 operating hours (Circuit 1)",
                    shortLabel: "C1-Cmp1 Hours",
                    desc: "Total operating hours accumulated by Compressor 1 (Circuit 1), used for wear-balancing rotation."
                }
            }
        },
        {
            id: "REG_102",
            addr: 102,
            plcAddr: 103,
            wordCount: 1,
            hmiCode: "S1106",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "h",
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "comp_run_hours",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Ore funzionamento compressore 2 (Circuito 1)",
                    shortLabel: "Ore C1-Cmp2",
                    desc: "Ore totali accumulate di marcia del compressore 2 (Circuito 1)."
                },
                en: {
                    label: "Compressor 2 operating hours (Circuit 1)",
                    shortLabel: "C1-Cmp2 Hours",
                    desc: "Total operating hours accumulated by Compressor 2 (Circuit 1)."
                }
            }
        },
        {
            id: "REG_103",
            addr: 103,
            plcAddr: 104,
            wordCount: 1,
            hmiCode: "S1111",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_COMPRESSOR_STATE,
            faultAlarm: { reg: 145, bit: 0, code: "EE106" },
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "compressor_detailed_state",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: { zone: "c1_compressors", x: 5.5, y: 62, priority: 1 },
            i18n: {
                it: {
                    label: "Stato compressore 1 (Circuito 1)",
                    shortLabel: "Stato C1-Cmp1",
                    desc: "Stato macchina a stati del compressore 1 (C1): 0 = Libero, 1 = Attivo, 2 = OnOn (timer tra due avvii), 3 = OnOff (minima marcia), 4 = OffOn (minima sosta), 5 = KO (blocco protezione EE106)."
                },
                en: {
                    label: "Compressor 1 state machine (Circuit 1)",
                    shortLabel: "C1-Cmp1 State",
                    desc: "Detailed state of Compressor 1 (C1): 0 = Free, 1 = Active, 2 = OnOn (start-to-start timer), 3 = OnOff (min run timer), 4 = OffOn (min off timer), 5 = KO (fault EE106)."
                }
            }
        },
        {
            id: "REG_104",
            addr: 104,
            plcAddr: 105,
            wordCount: 1,
            hmiCode: "S1112",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_COMPRESSOR_STATE,
            faultAlarm: { reg: 145, bit: 1, code: "EE107" },
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "compressor_detailed_state",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: { zone: "c1_compressors", x: 15.35, y: 62, priority: 1 },
            i18n: {
                it: {
                    label: "Stato compressore 2 (Circuito 1)",
                    shortLabel: "Stato C1-Cmp2",
                    desc: "Stato macchina a stati del compressore 2 (C1): 0 = Libero, 1 = Attivo, 2 = OnOn, 3 = OnOff, 4 = OffOn, 5 = KO (blocco protezione EE107)."
                },
                en: {
                    label: "Compressor 2 state machine (Circuit 1)",
                    shortLabel: "C1-Cmp2 State",
                    desc: "Detailed state of Compressor 2 (C1): 0 = Free, 1 = Active, 2 = OnOn, 3 = OnOff, 4 = OffOn, 5 = KO (fault EE107)."
                }
            }
        },
        {
            id: "REG_105",
            addr: 105,
            plcAddr: 106,
            wordCount: 1,
            hmiCode: "S1114",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            errataNote: "Corretto da refuso manuale (UM: enu) a percentuale 0–100 %.",
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "circuit_engaged_capacity",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "c1_header", x: 25.2, y: 62, priority: 1 },
            i18n: {
                it: {
                    label: "Capacità frigorifera impegnata (Circuito 1)",
                    shortLabel: "Capacità C1",
                    desc: "Percentuale di potenza frigorifera/termica (0–100 %) attualmente erogata dal Circuito 1."
                },
                en: {
                    label: "Circuit 1 engaged capacity",
                    shortLabel: "C1 Capacity",
                    desc: "Percentage of refrigeration/heating capacity (0–100 %) currently engaged on Circuit 1."
                }
            }
        },
        {
            id: "REG_106",
            addr: 106,
            plcAddr: 107,
            wordCount: 1,
            hmiCode: "S1119",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_DEFROST_STATE,
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "circuit_defrost_state",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: { zone: "c1_source", x: 35.05, y: 62, priority: 2 },
            i18n: {
                it: {
                    label: "Stato sbrinamento (Circuito 1)",
                    shortLabel: "Sbrinamento C1",
                    desc: "Indica se sul Circuito 1 è in corso un ciclo di sbrinamento della batteria esterna per inversione di ciclo (0 = DfrOff, 1 = DfrOn; blocco per Demand Limit: FF136)."
                },
                en: {
                    label: "Defrost status (Circuit 1)",
                    shortLabel: "C1 Defrost",
                    desc: "Indicates whether an outdoor coil reverse-cycle defrost is active on Circuit 1 (0 = DfrOff, 1 = DfrOn; Demand Limit inhibit: FF136)."
                }
            }
        },
        {
            id: "REG_107",
            addr: 107,
            plcAddr: 108,
            wordCount: 1,
            hmiCode: "S1500",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            nominalRange: { min: 35, max: 115 },
            faultAlarm: { reg: 147, bit: 1, code: "ee122" },
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "circuit_discharge_temp",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "c1_discharge", x: 7, y: 94, priority: 1 },
            i18n: {
                it: {
                    label: "Temperatura scarico comune compressori (Circuito 1)",
                    shortLabel: "T. Scarico C1",
                    desc: "Temperatura di mandata gas caldo R32 sul collettore comune di scarico dei compressori C1 (S1500). Fondamentale per verificare il surriscaldamento allo scarico e prevenire allarme FF134 (avaria sonda: ee122)."
                },
                en: {
                    label: "Common compressor discharge gas temperature (Circuit 1)",
                    shortLabel: "C1 Disch. T.",
                    desc: "Hot-gas R32 discharge manifold temperature for Circuit 1 compressors (S1500). Critical for monitoring discharge superheat and envelope alarm FF134 (probe fault: ee122)."
                }
            }
        },
        {
            id: "REG_108",
            addr: 108,
            plcAddr: 109,
            wordCount: 1,
            hmiCode: "S1501",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            nominalRange: { min: -25, max: 25 },
            faultAlarm: { reg: 147, bit: 0, code: "ee127" },
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "circuit_suction_temp",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "c1_suction", x: 31, y: 94, priority: 1 },
            i18n: {
                it: {
                    label: "Temperatura di aspirazione (Circuito 1)",
                    shortLabel: "T. Aspiraz. C1",
                    desc: "Temperatura del gas R32 aspirato dai compressori C1 (S1501). Confrontata con la temperatura satura di P. Aspirazione [Reg. 110] determina il Surriscaldamento Aspirazione C1 (avaria sonda: ee127)."
                },
                en: {
                    label: "Suction gas temperature (Circuit 1)",
                    shortLabel: "C1 Suction T.",
                    desc: "R32 suction line gas temperature entering Circuit 1 compressors (S1501). Paired with Suction Pressure [Reg. 110] to compute C1 Suction Superheat (probe fault: ee127)."
                }
            }
        },
        {
            id: "REG_109",
            addr: 109,
            plcAddr: 110,
            wordCount: 1,
            hmiCode: "S1502",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "bar",
            pressureBasis: "barg",
            nominalRange: { min: 12, max: 39 },
            faultAlarm: { reg: 147, bit: 2, code: "ee128" },
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "circuit_discharge_pressure",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "c1_discharge", x: 18, y: 94, priority: 1 },
            i18n: {
                it: {
                    label: "Pressione di scarico / Alta Pressione (Circuito 1)",
                    shortLabel: "P. Scarico C1",
                    desc: "Alta pressione manometrica (barg) del refrigerante R32 sul ramo di scarico C1 (S1502). Determina la temperatura satura di condensazione; allarmi alta pressione: fF113/fF115 (avaria trasduttore: ee128)."
                },
                en: {
                    label: "Discharge / High Pressure (Circuit 1)",
                    shortLabel: "C1 High Press.",
                    desc: "R32 high-side gauge pressure (barg) on Circuit 1 discharge line (S1502). Determines saturated condensing temperature; high-pressure trips: fF113/fF115 (sensor fault: ee128)."
                }
            }
        },
        {
            id: "REG_110",
            addr: 110,
            plcAddr: 111,
            wordCount: 1,
            hmiCode: "S1503",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "bar",
            pressureBasis: "barg",
            nominalRange: { min: 3.5, max: 13.5 },
            faultAlarm: { reg: 147, bit: 3, code: "ee129" },
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "circuit_suction_pressure",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "c1_suction", x: 42, y: 94, priority: 1 },
            i18n: {
                it: {
                    label: "Pressione di aspirazione / Bassa Pressione (Circuito 1)",
                    shortLabel: "P. Aspiraz. C1",
                    desc: "Bassa pressione manometrica (barg) del refrigerante R32 sul ramo di aspirazione C1 (S1503). Determina la temperatura satura di evaporazione; allarmi bassa pressione: fF112/FF146 (avaria trasduttore: ee129)."
                },
                en: {
                    label: "Suction / Low Pressure (Circuit 1)",
                    shortLabel: "C1 Low Press.",
                    desc: "R32 low-side gauge pressure (barg) on Circuit 1 suction line (S1503). Determines saturated evaporating temperature; low-pressure trips: fF112/FF146 (sensor fault: ee129)."
                }
            }
        },
        {
            id: "REG_111",
            addr: 111,
            plcAddr: 112,
            wordCount: 1,
            hmiCode: "S1504",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            faultAlarm: { reg: 145, bit: 10, code: "EE118" },
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "circuit_source_fan_modulation",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "c1_source", x: 44.9, y: 62, priority: 1 },
            i18n: {
                it: {
                    label: "Modulazione ventilazione sorgente esterna (Circuito 1)",
                    shortLabel: "Vent. Sorg. C1",
                    desc: "Segnale 0–100 % inviato ai ventilatori assiali della batteria esterna di sorgente C1 per il controllo di condensazione/evaporazione (protezione: EE118)."
                },
                en: {
                    label: "Outdoor source fan modulation (Circuit 1)",
                    shortLabel: "C1 Source Fan",
                    desc: "0–100 % speed command driving Circuit 1 outdoor source axial fans for condensing/evaporating pressure control (protection: EE118)."
                }
            }
        },
        {
            id: "REG_112",
            addr: 112,
            plcAddr: 113,
            wordCount: 1,
            hmiCode: "S1505",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_OFF_ON,
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "compressor_output_cmd",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Comando uscita marcia compressore 1 (Circuito 1)",
                    shortLabel: "Cmd C1-Cmp1",
                    desc: "Stato dell'uscita digitale di comando contattore del compressore 1 sul Circuito 1 (0 = Off, 1 = On)."
                },
                en: {
                    label: "Compressor 1 run output command (Circuit 1)",
                    shortLabel: "C1-Cmp1 Cmd",
                    desc: "Digital contactor output state commanding Compressor 1 on Circuit 1 (0 = Off, 1 = On)."
                }
            }
        },
        {
            id: "REG_113",
            addr: 113,
            plcAddr: 114,
            wordCount: 1,
            hmiCode: "S1506",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_OFF_ON,
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "compressor_output_cmd",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Comando uscita marcia compressore 2 (Circuito 1)",
                    shortLabel: "Cmd C1-Cmp2",
                    desc: "Stato dell'uscita digitale di comando contattore del compressore 2 sul Circuito 1 (0 = Off, 1 = On)."
                },
                en: {
                    label: "Compressor 2 run output command (Circuit 1)",
                    shortLabel: "C1-Cmp2 Cmd",
                    desc: "Digital contactor output state commanding Compressor 2 on Circuit 1 (0 = Off, 1 = On)."
                }
            }
        },
        {
            id: "REG_114",
            addr: 114,
            plcAddr: 115,
            wordCount: 1,
            hmiCode: "S1510",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_OFF_ON,
            group: "circuit_1",
            optionalModule: null,
            conceptKey: "hot_gas_reheat_valve_cmd",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: { zone: "c1_reheat", x: 35.05, y: 31, priority: 2 },
            i18n: {
                it: {
                    label: "Comando valvola post-riscaldamento (Circuito 1)",
                    shortLabel: "Post-Risc. C1",
                    desc: "Stato della valvola di post-riscaldamento a recupero di condensazione (gas caldo) del Circuito 1 per deumidifica isotermica senza raffreddare eccessivamente la mandata."
                },
                en: {
                    label: "Hot-gas reheat valve command (Circuit 1)",
                    shortLabel: "C1 Reheat Vlv",
                    desc: "Digital command state of Circuit 1 hot-gas reheat valve used during neutral-temperature dehumidification."
                }
            }
        },
        {
            id: "REG_145",
            addr: 145,
            plcAddr: 146,
            wordCount: 1,
            hmiCode: null,
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "uint16",
            isBitmap: true,
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "bitmap",
            group: "alarms",
            optionalModule: null,
            conceptKey: "alarm_bitmap_c1_1",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Bitmap allarmi 1 Circuito 1",
                    shortLabel: "Bitmap C1-1",
                    desc: "Registro bitmap a 16 bit senza segno delle protezioni termodinamiche ed elettriche del Circuito 1 (compressori, AP/BP, rapporto di compressione, ventilatori sorgente, EEV, basso surriscaldamento)."
                },
                en: {
                    label: "Circuit 1 alarm bitmap 1",
                    shortLabel: "C1 Bitmap 1",
                    desc: "16-bit unsigned alarm word for Circuit 1 protections (compressors, HP/LP, compression ratio envelope, source fans, EEV lock, low superheat)."
                }
            }
        },
        {
            id: "REG_147",
            addr: 147,
            plcAddr: 148,
            wordCount: 1,
            hmiCode: null,
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "uint16",
            isBitmap: true,
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "bitmap",
            group: "alarms",
            optionalModule: null,
            conceptKey: "alarm_bitmap_c1_3",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Bitmap allarmi 3 Circuito 1 (Sonde Frigo C1)",
                    shortLabel: "Bitmap C1-3",
                    desc: "Registro bitmap a 16 bit senza segno dedicato ai guasti sonda del Circuito 1: ee127 (T. aspirazione), ee122 (T. scarico), ee128 (P. scarico), ee129 (P. aspirazione)."
                },
                en: {
                    label: "Circuit 1 alarm bitmap 3 (C1 Probes)",
                    shortLabel: "C1 Bitmap 3",
                    desc: "16-bit unsigned probe fault word for Circuit 1: ee127 (suction T), ee122 (discharge T), ee128 (discharge P), ee129 (suction P)."
                }
            }
        },

        /* --- CIRCUITO FRIGORIFERO 2 (199..214, 245, 247) --- */
        {
            id: "REG_199",
            addr: 199,
            plcAddr: 200,
            wordCount: 1,
            hmiCode: "S2100",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "",
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "comp_starts_count",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Numero spunti compressore 1 (Circuito 2)",
                    shortLabel: "Spunti C2-Cmp1",
                    desc: "Contatore storico di avviamenti del compressore 1 sul Circuito 2."
                },
                en: {
                    label: "Compressor 1 start count (Circuit 2)",
                    shortLabel: "C2-Cmp1 Starts",
                    desc: "Cumulative start counter for Compressor 1 on Circuit 2."
                }
            }
        },
        {
            id: "REG_200",
            addr: 200,
            plcAddr: 201,
            wordCount: 1,
            hmiCode: "S2101",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "",
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "comp_starts_count",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Numero spunti compressore 2 (Circuito 2)",
                    shortLabel: "Spunti C2-Cmp2",
                    desc: "Contatore storico di avviamenti del compressore 2 in tandem sul Circuito 2."
                },
                en: {
                    label: "Compressor 2 start count (Circuit 2)",
                    shortLabel: "C2-Cmp2 Starts",
                    desc: "Cumulative start counter for tandem Compressor 2 on Circuit 2."
                }
            }
        },
        {
            id: "REG_201",
            addr: 201,
            plcAddr: 202,
            wordCount: 1,
            hmiCode: "S2105",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "h",
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "comp_run_hours",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Ore funzionamento compressore 1 (Circuito 2)",
                    shortLabel: "Ore C2-Cmp1",
                    desc: "Ore totali accumulate di marcia del compressore 1 (Circuito 2)."
                },
                en: {
                    label: "Compressor 1 operating hours (Circuit 2)",
                    shortLabel: "C2-Cmp1 Hours",
                    desc: "Total operating hours accumulated by Compressor 1 (Circuit 2)."
                }
            }
        },
        {
            id: "REG_202",
            addr: 202,
            plcAddr: 203,
            wordCount: 1,
            hmiCode: "S2106",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "h",
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "comp_run_hours",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Ore funzionamento compressore 2 (Circuito 2)",
                    shortLabel: "Ore C2-Cmp2",
                    desc: "Ore totali accumulate di marcia del compressore 2 (Circuito 2)."
                },
                en: {
                    label: "Compressor 2 operating hours (Circuit 2)",
                    shortLabel: "C2-Cmp2 Hours",
                    desc: "Total operating hours accumulated by Compressor 2 (Circuit 2)."
                }
            }
        },
        {
            id: "REG_203",
            addr: 203,
            plcAddr: 204,
            wordCount: 1,
            hmiCode: "S2111",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_COMPRESSOR_STATE,
            faultAlarm: { reg: 245, bit: 0, code: "EE206" },
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "compressor_detailed_state",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: { zone: "c2_compressors", x: 54.75, y: 62, priority: 1 },
            i18n: {
                it: {
                    label: "Stato compressore 1 (Circuito 2)",
                    shortLabel: "Stato C2-Cmp1",
                    desc: "Stato macchina a stati del compressore 1 (C2): 0 = Libero, 1 = Attivo, 2 = OnOn (timer tra due avvii), 3 = OnOff (minima marcia), 4 = OffOn (minima sosta), 5 = KO (blocco protezione EE206)."
                },
                en: {
                    label: "Compressor 1 state machine (Circuit 2)",
                    shortLabel: "C2-Cmp1 State",
                    desc: "Detailed state of Compressor 1 (C2): 0 = Free, 1 = Active, 2 = OnOn, 3 = OnOff, 4 = OffOn, 5 = KO (fault EE206)."
                }
            }
        },
        {
            id: "REG_204",
            addr: 204,
            plcAddr: 205,
            wordCount: 1,
            hmiCode: "S2112",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_COMPRESSOR_STATE,
            faultAlarm: { reg: 245, bit: 1, code: "EE207" },
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "compressor_detailed_state",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: { zone: "c2_compressors", x: 64.6, y: 62, priority: 1 },
            i18n: {
                it: {
                    label: "Stato compressore 2 (Circuito 2)",
                    shortLabel: "Stato C2-Cmp2",
                    desc: "Stato macchina a stati del compressore 2 (C2): 0 = Libero, 1 = Attivo, 2 = OnOn, 3 = OnOff, 4 = OffOn, 5 = KO (blocco protezione EE207)."
                },
                en: {
                    label: "Compressor 2 state machine (Circuit 2)",
                    shortLabel: "C2-Cmp2 State",
                    desc: "Detailed state of Compressor 2 (C2): 0 = Free, 1 = Active, 2 = OnOn, 3 = OnOff, 4 = OffOn, 5 = KO (fault EE207)."
                }
            }
        },
        {
            id: "REG_205",
            addr: 205,
            plcAddr: 206,
            wordCount: 1,
            hmiCode: "S2114",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            errataNote: "Corretto da refuso manuale (UM: enu) a percentuale 0–100 %.",
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "circuit_engaged_capacity",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "c2_header", x: 74.45, y: 62, priority: 1 },
            i18n: {
                it: {
                    label: "Capacità frigorifera impegnata (Circuito 2)",
                    shortLabel: "Capacità C2",
                    desc: "Percentuale di potenza frigorifera/termica (0–100 %) attualmente erogata dal Circuito 2."
                },
                en: {
                    label: "Circuit 2 engaged capacity",
                    shortLabel: "C2 Capacity",
                    desc: "Percentage of refrigeration/heating capacity (0–100 %) currently engaged on Circuit 2."
                }
            }
        },
        {
            id: "REG_206",
            addr: 206,
            plcAddr: 207,
            wordCount: 1,
            hmiCode: "S2119",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_DEFROST_STATE,
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "circuit_defrost_state",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: { zone: "c2_source", x: 84.3, y: 62, priority: 2 },
            i18n: {
                it: {
                    label: "Stato sbrinamento (Circuito 2)",
                    shortLabel: "Sbrinamento C2",
                    desc: "Indica se sul Circuito 2 è attivo un ciclo di sbrinamento della batteria esterna (0 = DfrOff, 1 = DfrOn; blocco per Demand Limit: FF236)."
                },
                en: {
                    label: "Defrost status (Circuit 2)",
                    shortLabel: "C2 Defrost",
                    desc: "Indicates whether an outdoor coil reverse-cycle defrost is active on Circuit 2 (0 = DfrOff, 1 = DfrOn; Demand Limit inhibit: FF236)."
                }
            }
        },
        {
            id: "REG_207",
            addr: 207,
            plcAddr: 208,
            wordCount: 1,
            hmiCode: "S2500",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            nominalRange: { min: 35, max: 115 },
            faultAlarm: { reg: 247, bit: 1, code: "ee222" },
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "circuit_discharge_temp",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "c2_discharge", x: 57, y: 94, priority: 1 },
            i18n: {
                it: {
                    label: "Temperatura scarico comune compressori (Circuito 2)",
                    shortLabel: "T. Scarico C2",
                    desc: "Temperatura di mandata gas caldo R32 sul collettore comune di scarico dei compressori C2 (S2500; allarme scarico: FF234, avaria sonda: ee222)."
                },
                en: {
                    label: "Common compressor discharge gas temperature (Circuit 2)",
                    shortLabel: "C2 Disch. T.",
                    desc: "Hot-gas R32 discharge manifold temperature for Circuit 2 compressors (S2500; envelope alarm: FF234, probe fault: ee222)."
                }
            }
        },
        {
            id: "REG_208",
            addr: 208,
            plcAddr: 209,
            wordCount: 1,
            hmiCode: "S2501",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "°C",
            nominalRange: { min: -25, max: 25 },
            faultAlarm: { reg: 247, bit: 0, code: "ee227" },
            errataNote: "Corretto da refuso descrizione manuale ('Pressione di scarico') a 'Temperatura di aspirazione (circuito 2)' [S2501] in °C.",
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "circuit_suction_temp",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "c2_suction", x: 81, y: 94, priority: 1 },
            i18n: {
                it: {
                    label: "Temperatura di aspirazione (Circuito 2)",
                    shortLabel: "T. Aspiraz. C2",
                    desc: "Temperatura del gas R32 aspirato dai compressori C2 (S2501). Confrontata con la temperatura satura di P. Aspirazione [Reg. 210] determina il Surriscaldamento Aspirazione C2 (avaria sonda: ee227)."
                },
                en: {
                    label: "Suction gas temperature (Circuit 2)",
                    shortLabel: "C2 Suction T.",
                    desc: "R32 suction line gas temperature entering Circuit 2 compressors (S2501). Paired with Suction Pressure [Reg. 210] to compute C2 Suction Superheat (probe fault: ee227)."
                }
            }
        },
        {
            id: "REG_209",
            addr: 209,
            plcAddr: 210,
            wordCount: 1,
            hmiCode: "S2502",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "bar",
            pressureBasis: "barg",
            nominalRange: { min: 12, max: 39 },
            faultAlarm: { reg: 247, bit: 2, code: "ee228" },
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "circuit_discharge_pressure",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "c2_discharge", x: 68, y: 94, priority: 1 },
            i18n: {
                it: {
                    label: "Pressione di scarico / Alta Pressione (Circuito 2)",
                    shortLabel: "P. Scarico C2",
                    desc: "Alta pressione manometrica (barg) del refrigerante R32 sul ramo di scarico C2 (S2502; allarmi AP: fF213/fF215, avaria trasduttore: ee228)."
                },
                en: {
                    label: "Discharge / High Pressure (Circuit 2)",
                    shortLabel: "C2 High Press.",
                    desc: "R32 high-side gauge pressure (barg) on Circuit 2 discharge line (S2502; HP trips: fF213/fF215, sensor fault: ee228)."
                }
            }
        },
        {
            id: "REG_210",
            addr: 210,
            plcAddr: 211,
            wordCount: 1,
            hmiCode: "S2503",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "bar",
            pressureBasis: "barg",
            nominalRange: { min: 3.5, max: 13.5 },
            faultAlarm: { reg: 247, bit: 3, code: "ee229" },
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "circuit_suction_pressure",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "c2_suction", x: 92, y: 94, priority: 1 },
            i18n: {
                it: {
                    label: "Pressione di aspirazione / Bassa Pressione (Circuito 2)",
                    shortLabel: "P. Aspiraz. C2",
                    desc: "Bassa pressione manometrica (barg) del refrigerante R32 sul ramo di aspirazione C2 (S2503; allarmi BP: fF212/FF246, avaria trasduttore: ee229)."
                },
                en: {
                    label: "Suction / Low Pressure (Circuit 2)",
                    shortLabel: "C2 Low Press.",
                    desc: "R32 low-side gauge pressure (barg) on Circuit 2 suction line (S2503; LP trips: fF212/FF246, sensor fault: ee229)."
                }
            }
        },
        {
            id: "REG_211",
            addr: 211,
            plcAddr: 212,
            wordCount: 1,
            hmiCode: "S2504",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "%",
            nominalRange: { min: 0, max: 100 },
            faultAlarm: { reg: 245, bit: 10, code: "EE218" },
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "circuit_source_fan_modulation",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "c2_source", x: 94.15, y: 62, priority: 1 },
            i18n: {
                it: {
                    label: "Modulazione ventilazione sorgente esterna (Circuito 2)",
                    shortLabel: "Vent. Sorg. C2",
                    desc: "Segnale 0–100 % inviato ai ventilatori assiali della batteria esterna di sorgente C2 (protezione: EE218)."
                },
                en: {
                    label: "Outdoor source fan modulation (Circuit 2)",
                    shortLabel: "C2 Source Fan",
                    desc: "0–100 % speed command driving Circuit 2 outdoor source axial fans (protection: EE218)."
                }
            }
        },
        {
            id: "REG_212",
            addr: 212,
            plcAddr: 213,
            wordCount: 1,
            hmiCode: "S2505",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_OFF_ON,
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "compressor_output_cmd",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Comando uscita marcia compressore 1 (Circuito 2)",
                    shortLabel: "Cmd C2-Cmp1",
                    desc: "Stato dell'uscita digitale di comando contattore del compressore 1 sul Circuito 2 (0 = Off, 1 = On)."
                },
                en: {
                    label: "Compressor 1 run output command (Circuit 2)",
                    shortLabel: "C2-Cmp1 Cmd",
                    desc: "Digital contactor output state commanding Compressor 1 on Circuit 2 (0 = Off, 1 = On)."
                }
            }
        },
        {
            id: "REG_213",
            addr: 213,
            plcAddr: 214,
            wordCount: 1,
            hmiCode: "S2506",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_OFF_ON,
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "compressor_output_cmd",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Comando uscita marcia compressore 2 (Circuito 2)",
                    shortLabel: "Cmd C2-Cmp2",
                    desc: "Stato dell'uscita digitale di comando contattore del compressore 2 sul Circuito 2 (0 = Off, 1 = On)."
                },
                en: {
                    label: "Compressor 2 run output command (Circuit 2)",
                    shortLabel: "C2-Cmp2 Cmd",
                    desc: "Digital contactor output state commanding Compressor 2 on Circuit 2 (0 = Off, 1 = On)."
                }
            }
        },
        {
            id: "REG_214",
            addr: 214,
            plcAddr: 215,
            wordCount: 1,
            hmiCode: "S2510",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_OFF_ON,
            group: "circuit_2",
            optionalModule: null,
            conceptKey: "hot_gas_reheat_valve_cmd",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: { zone: "c2_reheat", x: 44.9, y: 31, priority: 2 },
            i18n: {
                it: {
                    label: "Comando valvola post-riscaldamento (Circuito 2)",
                    shortLabel: "Post-Risc. C2",
                    desc: "Stato della valvola di post-riscaldamento a gas caldo del Circuito 2 durante la deumidifica estiva."
                },
                en: {
                    label: "Hot-gas reheat valve command (Circuit 2)",
                    shortLabel: "C2 Reheat Vlv",
                    desc: "Digital command state of Circuit 2 hot-gas reheat valve during dehumidification."
                }
            }
        },
        {
            id: "REG_245",
            addr: 245,
            plcAddr: 246,
            wordCount: 1,
            hmiCode: null,
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "uint16",
            isBitmap: true,
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "bitmap",
            group: "alarms",
            optionalModule: null,
            conceptKey: "alarm_bitmap_c2_1",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Bitmap allarmi 1 Circuito 2",
                    shortLabel: "Bitmap C2-1",
                    desc: "Registro bitmap a 16 bit senza segno delle protezioni termodinamiche ed elettriche del Circuito 2."
                },
                en: {
                    label: "Circuit 2 alarm bitmap 1",
                    shortLabel: "C2 Bitmap 1",
                    desc: "16-bit unsigned alarm word for Circuit 2 thermodynamic and electrical protections."
                }
            }
        },
        {
            id: "REG_247",
            addr: 247,
            plcAddr: 248,
            wordCount: 1,
            hmiCode: null,
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "uint16",
            isBitmap: true,
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "bitmap",
            errataNote: "Corretto da refuso tabella registri ('circuito 1') a 'Bitmap allarmi 3 Circuito 2', coerente con sezione 6.1 Indirizzo 247.",
            group: "alarms",
            optionalModule: null,
            conceptKey: "alarm_bitmap_c2_3",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Bitmap allarmi 3 Circuito 2 (Sonde Frigo C2)",
                    shortLabel: "Bitmap C2-3",
                    desc: "Registro bitmap a 16 bit senza segno dedicato ai guasti sonda del Circuito 2: ee227 (T. aspirazione), ee222 (T. scarico), ee228 (P. scarico), ee229 (P. aspirazione)."
                },
                en: {
                    label: "Circuit 2 alarm bitmap 3 (C2 Probes)",
                    shortLabel: "C2 Bitmap 3",
                    desc: "16-bit unsigned probe fault word for Circuit 2: ee227 (suction T), ee222 (discharge T), ee228 (discharge P), ee229 (suction P)."
                }
            }
        }
    ];

    /* --- MISURATORE ELETTRICO & BILANCIO ENTALPICO (549..569) --- */
    var ENERGY_REGISTERS = [
        {
            id: "REG_549",
            addr: 549,
            plcAddr: 550,
            wordCount: 1,
            hmiCode: "S0300",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "A",
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "phase_current_l1",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Corrente istantanea Fase 1 (Misuratore elettrico)",
                    shortLabel: "Corrente L1",
                    desc: "Corrente elettrica RMS assorbita sulla fase L1 dell'unità (S0300)."
                },
                en: {
                    label: "Phase 1 instantaneous current (Power meter)",
                    shortLabel: "Current L1",
                    desc: "Instantaneous RMS current drawn on mains Phase L1 (S0300)."
                }
            }
        },
        {
            id: "REG_550",
            addr: 550,
            plcAddr: 551,
            wordCount: 1,
            hmiCode: "S0301",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "A",
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "phase_current_l2",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Corrente istantanea Fase 2 (Misuratore elettrico)",
                    shortLabel: "Corrente L2",
                    desc: "Corrente elettrica RMS assorbita sulla fase L2 dell'unità (S0301)."
                },
                en: {
                    label: "Phase 2 instantaneous current (Power meter)",
                    shortLabel: "Current L2",
                    desc: "Instantaneous RMS current drawn on mains Phase L2 (S0301)."
                }
            }
        },
        {
            id: "REG_551",
            addr: 551,
            plcAddr: 552,
            wordCount: 1,
            hmiCode: "S0302",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "A",
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "phase_current_l3",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Corrente istantanea Fase 3 (Misuratore elettrico)",
                    shortLabel: "Corrente L3",
                    desc: "Corrente elettrica RMS assorbita sulla fase L3 dell'unità (S0302)."
                },
                en: {
                    label: "Phase 3 instantaneous current (Power meter)",
                    shortLabel: "Current L3",
                    desc: "Instantaneous RMS current drawn on mains Phase L3 (S0302)."
                }
            }
        },
        {
            id: "REG_552",
            addr: 552,
            plcAddr: 553,
            wordCount: 1,
            hmiCode: "S0303",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "V",
            nominalRange: { min: 360, max: 440 },
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "phase_voltage_l1",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Tensione Fase 1 (Misuratore elettrico)",
                    shortLabel: "Tensione L1",
                    desc: "Tensione di alimentazione rilevata sulla fase 1 dal misuratore elettrico di bordo (S0303)."
                },
                en: {
                    label: "Phase 1 voltage (Power meter)",
                    shortLabel: "Voltage L1",
                    desc: "Mains supply voltage measured on Phase 1 by the onboard power meter (S0303)."
                }
            }
        },
        {
            id: "REG_553",
            addr: 553,
            plcAddr: 554,
            wordCount: 1,
            hmiCode: "S0304",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "V",
            nominalRange: { min: 360, max: 440 },
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "phase_voltage_l2",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Tensione Fase 2 (Misuratore elettrico)",
                    shortLabel: "Tensione L2",
                    desc: "Tensione di alimentazione rilevata sulla fase 2 dal misuratore elettrico di bordo (S0304)."
                },
                en: {
                    label: "Phase 2 voltage (Power meter)",
                    shortLabel: "Voltage L2",
                    desc: "Mains supply voltage measured on Phase 2 by the onboard power meter (S0304)."
                }
            }
        },
        {
            id: "REG_554",
            addr: 554,
            plcAddr: 555,
            wordCount: 1,
            hmiCode: "S0305",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "V",
            nominalRange: { min: 360, max: 440 },
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "phase_voltage_l3",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Tensione Fase 3 (Misuratore elettrico)",
                    shortLabel: "Tensione L3",
                    desc: "Tensione di alimentazione rilevata sulla fase 3 dal misuratore elettrico di bordo (S0305)."
                },
                en: {
                    label: "Phase 3 voltage (Power meter)",
                    shortLabel: "Voltage L3",
                    desc: "Mains supply voltage measured on Phase 3 by the onboard power meter (S0305)."
                }
            }
        },
        {
            id: "REG_555",
            addr: 555,
            plcAddr: 556,
            wordCount: 1,
            hmiCode: "S0306",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "Hz",
            nominalRange: { min: 49, max: 51 },
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "mains_frequency",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Frequenza di rete (Misuratore elettrico)",
                    shortLabel: "Frequenza",
                    desc: "Frequenza della rete di alimentazione elettrica in Hz (S0306; valore nominale 50 Hz)."
                },
                en: {
                    label: "Mains frequency (Power meter)",
                    shortLabel: "Frequency",
                    desc: "Electrical mains supply frequency in Hz (S0306; nominal 50 Hz)."
                }
            }
        },
        {
            id: "REG_556",
            addr: 556,
            plcAddr: 557,
            wordCount: 1,
            hmiCode: "S0307",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 3,
            scale: 0.01,
            writeMultiplier: 100,
            decimals: 2,
            unit: "cosφ",
            nominalRange: { min: 0.75, max: 1.0 },
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "power_factor",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Fattore di potenza (Misuratore elettrico)",
                    shortLabel: "Fattore Pot.",
                    desc: "Fattore di potenza totale dell'unità (scala ×0,01; 2 cifre decimali, S0307)."
                },
                en: {
                    label: "Electrical power factor (Power meter)",
                    shortLabel: "Power Factor",
                    desc: "Total unit electrical power factor (scale ×0.01; 2 decimal places, S0307)."
                }
            }
        },
        {
            id: "REG_557",
            addr: 557,
            plcAddr: 558,
            wordCount: 1,
            hmiCode: "S0308",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "kW",
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "active_electrical_power",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "header_kpi", x: 76, y: 8, priority: 2 },
            i18n: {
                it: {
                    label: "Potenza elettrica attiva assorbita (Misuratore elettrico)",
                    shortLabel: "Pot. Elettrica",
                    desc: "Potenza elettrica attiva istantanea assorbita dall'intera unità in kW (scala ×0,1; S0308). Utilizzata con la Potenza Entalpica [Reg. 567] per il calcolo live di EER/COP."
                },
                en: {
                    label: "Active electrical power draw (Power meter)",
                    shortLabel: "Elec. Power",
                    desc: "Instantaneous total active electrical power consumed by the unit in kW (scale ×0.1; S0308). Combined with Enthalpy Capacity [Reg. 567] to compute live EER/COP."
                }
            }
        },
        {
            id: "REG_558",
            addr: 558,
            plcAddr: 559,
            wordCount: 1,
            hmiCode: "S0309",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "kVAR",
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "reactive_electrical_power",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Potenza elettrica reattiva (Misuratore elettrico)",
                    shortLabel: "Pot. Reattiva",
                    desc: "Potenza elettrica reattiva istantanea dell'unità in kVAR (scala ×0,1; S0309)."
                },
                en: {
                    label: "Reactive electrical power (Power meter)",
                    shortLabel: "React. Power",
                    desc: "Instantaneous reactive electrical power in kVAR (scale ×0.1; S0309)."
                }
            }
        },
        {
            id: "REG_559_560",
            addr: 559,
            plcAddr: 560,
            wordCount: 2,
            hmiCode: "S0310",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int32_lsw",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "kWh",
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "total_active_energy",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Energia elettrica attiva totale (32-bit)",
                    shortLabel: "Energia Tot.",
                    desc: "Contatore cumulativo a 32 bit non azzerabile dell'energia elettrica attiva assorbita in kWh (Reg. 559 = LSW, Reg. 560 = MSW; scala ×0,1; S0310)."
                },
                en: {
                    label: "Total active electrical energy (32-bit)",
                    shortLabel: "Total kWh",
                    desc: "Non-resettable 32-bit cumulative active electrical energy counter in kWh (Reg. 559 = LSW, Reg. 560 = MSW; scale ×0.1; S0310)."
                }
            }
        },
        {
            id: "REG_561_562",
            addr: 561,
            plcAddr: 562,
            wordCount: 2,
            hmiCode: "S0311",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int32_lsw",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "kVARh",
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "total_reactive_energy",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Energia elettrica reattiva totale (32-bit)",
                    shortLabel: "En. Reatt. Tot.",
                    desc: "Contatore cumulativo a 32 bit dell'energia elettrica reattiva totale in kVARh (Reg. 561 = LSW, Reg. 562 = MSW; scala ×0,1; S0311)."
                },
                en: {
                    label: "Total reactive electrical energy (32-bit)",
                    shortLabel: "Total kVARh",
                    desc: "32-bit cumulative reactive electrical energy counter in kVARh (Reg. 561 = LSW, Reg. 562 = MSW; scale ×0.1; S0311)."
                }
            }
        },
        {
            id: "REG_563_564",
            addr: 563,
            plcAddr: 564,
            wordCount: 2,
            hmiCode: "S0312",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int32_lsw",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "kWh",
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "partial_active_energy",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Contatore energia elettrica attiva parziale (32-bit)",
                    shortLabel: "En. Att. Parz.",
                    desc: "Contatore parziale azzerabile [tramite Reg. 569] dell'energia elettrica attiva in kWh (Reg. 563 = LSW, Reg. 564 = MSW; scala ×0,1; S0312)."
                },
                en: {
                    label: "Partial active electrical energy counter (32-bit)",
                    shortLabel: "Partial kWh",
                    desc: "Resettable [via Reg. 569] 32-bit partial active electrical energy counter in kWh (Reg. 563 = LSW, Reg. 564 = MSW; scale ×0.1; S0312)."
                }
            }
        },
        {
            id: "REG_565_566",
            addr: 565,
            plcAddr: 566,
            wordCount: 2,
            hmiCode: "S0313",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int32_lsw",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "kVARh",
            errataNote: "Corretto da refuso descrizione manuale ('attiva parziale') a 'Contatore energia elettrica reattiva parziale' [S0313] in kVARh.",
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "partial_reactive_energy",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Contatore energia elettrica reattiva parziale (32-bit)",
                    shortLabel: "En. Reatt. Parz.",
                    desc: "Contatore parziale azzerabile [tramite Reg. 569] dell'energia elettrica reattiva in kVARh (Reg. 565 = LSW, Reg. 566 = MSW; scala ×0,1; S0313)."
                },
                en: {
                    label: "Partial reactive electrical energy counter (32-bit)",
                    shortLabel: "Partial kVARh",
                    desc: "Resettable [via Reg. 569] 32-bit partial reactive electrical energy counter in kVARh (Reg. 565 = LSW, Reg. 566 = MSW; scale ×0.1; S0313)."
                }
            }
        },
        {
            id: "REG_567",
            addr: 567,
            plcAddr: 568,
            wordCount: 1,
            hmiCode: "S0314",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "kW",
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "total_enthalpy_thermal_power",
            defaultTrend: true,
            defaultLog: true,
            synopticPin: { zone: "header_kpi", x: 88, y: 8, priority: 2 },
            i18n: {
                it: {
                    label: "Potenza termica/frigorifera totale fornita (su entalpia)",
                    shortLabel: "Pot. Tot. Ent.",
                    desc: "Potenza totale (sensibile + latente) fornita dall'unità all'aria trattata in kW, calcolata dal controllore su portata e differenza entalpica mandata/ripresa (S0314)."
                },
                en: {
                    label: "Total thermal/cooling capacity delivered (enthalpy-based)",
                    shortLabel: "Total Cap. kW",
                    desc: "Total (sensible + latent) capacity delivered to treated air in kW, calculated by the controller from airflow and enthalpy delta (S0314)."
                }
            }
        },
        {
            id: "REG_568",
            addr: 568,
            plcAddr: 569,
            wordCount: 1,
            hmiCode: "S0315",
            access: "R",
            fcRead: 3,
            fcWrite: null,
            dataType: "int16",
            manualScaleCode: 2,
            scale: 0.1,
            writeMultiplier: 10,
            decimals: 1,
            unit: "kW",
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "sensible_enthalpy_thermal_power",
            defaultTrend: false,
            defaultLog: true,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Potenza sensibile fornita dall'unità (su entalpia)",
                    shortLabel: "Pot. Sensibile",
                    desc: "Quota di potenza termica/frigorifera puramente sensibile fornita all'aria in kW (scala ×0,1; S0315)."
                },
                en: {
                    label: "Sensible thermal/cooling capacity delivered",
                    shortLabel: "Sensible kW",
                    desc: "Sensible-only thermal/cooling capacity delivered to the airstream in kW (scale ×0.1; S0315)."
                }
            }
        },
        {
            id: "REG_569",
            addr: 569,
            plcAddr: 570,
            wordCount: 1,
            hmiCode: "C0022",
            access: "RW",
            fcRead: 3,
            fcWrite: 6,
            dataType: "int16",
            manualScaleCode: 1,
            scale: 1,
            writeMultiplier: 1,
            decimals: 0,
            unit: "enu",
            enumMap: ENUM_RESET_ENERGY,
            limits: { min: 0, max: 1, dynamic: false, isMomentaryPulse: true, pulseValue: 1 },
            group: "energy_enthalpy",
            optionalModule: "energy_enthalpy",
            conceptKey: "cmd_reset_partial_energy",
            defaultTrend: false,
            defaultLog: false,
            synopticPin: null,
            i18n: {
                it: {
                    label: "Reset contatori energia elettrica parziale",
                    shortLabel: "Reset En. Parz.",
                    desc: "Comando RW [C0022] (scrivere 1 = Reset) per azzerare i contatori parziali di energia elettrica attiva [Reg. 563-564] e reattiva [Reg. 565-566]."
                },
                en: {
                    label: "Reset partial electrical energy counters",
                    shortLabel: "Reset Part. kWh",
                    desc: "Read/Write command [C0022] (write 1 = Reset) zeroing partial active [Reg. 563-564] and reactive [Reg. 565-566] energy counters."
                }
            }
        }
    ];

    var ALL_REGISTERS = CORE_REGISTERS
        .concat(buildMultisensorRegisters())
        .concat(ENERGY_REGISTERS)
        .sort(function (a, b) { return a.addr - b.addr; });

    /* ========================================================================
     * CONFIGURAZIONE COMPLETA SIEMENS AR1
     * ======================================================================== */
    var AR1_CONFIG = {
        schemaVersion: "1.0",
        systemId: "AR1",
        meta: {
            title: "Siemens AR1",
            family: "CLIVETPack3",
            category: "air",
            tone: "blue",
            version: "v1.0.0",
            releaseDate: "2026-12",
            manualReference: "[IT]-AR1-Protocollo Modbus_v1.3",
            supportedUnits: [
                { series: "AA9V", model: "CSRN-Y", sizes: "60.4 - 120.4" }
            ],
            i18n: {
                en: { subtitle: "Real-time telemetry", slogan: "Real-time telemetry" },
                it: { subtitle: "Telemetria in tempo reale", slogan: "Telemetria in tempo reale" },
                de: { subtitle: "Echtzeittelemetrie", slogan: "Echtzeittelemetrie" },
                fr: { subtitle: "Télémétrie en temps réel", slogan: "Télémétrie en temps réel" },
                es: { subtitle: "Telemetría en tiempo real", slogan: "Telemetría en tiempo real" },
                zh: { subtitle: "实时遥测", slogan: "实时遥测" },
                pt: { subtitle: "Telemetria em tempo real", slogan: "Telemetria em tempo real" },
                ru: { subtitle: "Телеметрия в реальном времени", slogan: "Телеметрия в реальном времени" },
                ja: { subtitle: "リアルタイムテレメトリ", slogan: "リアルタイムテレメトリ" },
                ko: { subtitle: "실시간 텔레메트리", slogan: "실시간 텔레메트리" },
                tr: { subtitle: "Gerçek zamanlı telemetri", slogan: "Gerçek zamanlı telemetri" },
                pl: { subtitle: "Telemetria w czasie rzeczywistym", slogan: "Telemetria w czasie rzeczywistym" },
                nl: { subtitle: "Realtime telemetrie", slogan: "Realtime telemetrie" },
                sv: { subtitle: "Realtidstelemetri", slogan: "Realtidstelemetri" },
                da: { subtitle: "Telemetri i realtid", slogan: "Telemetri i realtid" },
                fi: { subtitle: "Reaaliaikainen telemetria", slogan: "Reaaliaikainen telemetria" }
            }
        },

        errataCorrige: [
            {
                target: "Reg. 29 [S0503]",
                manualText: "SCALA: 2 (×0,1) | UM: °C | Qualità/CO2 dell'aria di ripresa",
                appliedFix: "SCALA: 1 (×1) | UM: ppm (coerente con Reg. 14 [P0020] e Reg. 62 [S0532])"
            },
            {
                target: "Reg. 105 [S1114] & Reg. 205 [S2114]",
                manualText: "SCALA: 1 | UM: enu | Capacità impegnata nel circuito (1 / 2)",
                appliedFix: "SCALA: 1 (×1) | UM: % (range 0–100 %)"
            },
            {
                target: "Reg. 208 [S2501]",
                manualText: "SCALA: 2 | UM: °C | Pressione di scarico (circuito 2)",
                appliedFix: "Temperatura di aspirazione (circuito 2) in °C (simmetrico a Reg. 108 [S1501] e allarme ee227)"
            },
            {
                target: "Reg. 247",
                manualText: "Bitmap allarmi 3 circuito 1 (nella tabella indirizzi a pag. 20)",
                appliedFix: "Bitmap allarmi 3 Circuito 2 (coerente con sezione 6.1 Indirizzo 247)"
            },
            {
                target: "Reg. 565-566 * [S0313]",
                manualText: "UM: kVARh | Contatore energia elettrica attiva parziale",
                appliedFix: "Contatore energia elettrica reattiva parziale in kVARh"
            },
            {
                target: "Parametro HMI P0446",
                manualText: "Terminazione Bus T2: Attivazione terminazione sulla porta T1",
                appliedFix: "Attivazione della terminazione di rete sulla porta T2"
            }
        ],

        protocol: {
            transport: "modbus-rtu",
            cacheKey: "clivet_scada_serial_AR1",
            persistChangesInCache: true,
            defaults: {
                baudRate: 9600,
                dataBits: 8,
                parity: "none",
                stopBits: 1,
                slaveId: 1,
                pollIntervalMs: 1000,
                blockRead: true
            },
            supportedFunctions: {
                readHolding: 3,
                writeSingle: 6,
                writeMultiple: 16
            },
            addressing: {
                zeroBased: true,
                plcDisplayOffset: 1,
                safeUnmappedReadBelowAddr: 2000,
                wordOrder32: "lsw_first",
                maxBlockWords: 32,
                maxGapWords: 12
            },
            valuePolicy: {
                faithfulRawDisplay: true,
                useSentinelMasking: false,
                crossLinkAlarmBitmaps: true,
                allowDirectWrite: true,
                requireWriteAuthPin: false
            },
            pollClusters: [
                { id: "core_0_31",     fc: 3, start: 0,   count: 32, priority: "high",   optionalModule: null },
                { id: "core_32_63",    fc: 3, start: 32,  count: 32, priority: "high",   optionalModule: null },
                { id: "alm_c1_93_114", fc: 3, start: 93,  count: 22, priority: "high",   optionalModule: null },
                { id: "c1_bmp_145",    fc: 3, start: 145, count: 3,  priority: "high",   optionalModule: null },
                { id: "c2_199_214",    fc: 3, start: 199, count: 16, priority: "high",   optionalModule: null },
                { id: "c2_bmp_245",    fc: 3, start: 245, count: 3,  priority: "high",   optionalModule: null },
                { id: "ms_499_525",    fc: 3, start: 499, count: 27, priority: "low",    optionalModule: "multisensors" },
                { id: "ms_526_543",    fc: 3, start: 526, count: 18, priority: "low",    optionalModule: "multisensors" },
                { id: "nrg_549_569",   fc: 3, start: 549, count: 21, priority: "normal", optionalModule: "energy_enthalpy" }
            ]
        },

        hardwareGuide: {
            moduleModel: "Siemens POL902.0",
            portsSpec: "2 porte RS-485 indipendenti galvanicamente isolate (Terminali: + / - / REF)",
            terminationSpec: "Integrata via software (680 Ω / 120 Ω / 680 Ω) — attivare solo sull'ultimo nodo del bus (P0445 / P0446)",
            bootTimeNoteSec: 25,
            requiresControllerRebootOnCfgChange: true,
            hmiMenuPath: {
                it: "Main Menu → Impostazioni Unità → Comunicazione Seriale → Modbus (modulo) [PIN Installatore] · Verificare P0444: Mappatura Modbus = BMS",
                en: "Main Menu → Unit Settings → Serial Communication → Modbus module [Installer PIN] · Verify P0444: Modbus Mapping = BMS"
            },
            parameters: [
                { code: "P0440 / P0447", it: "Baudrate porta T1 / porta T2", en: "Port T1 / T2 Baudrate" },
                { code: "P0441 / P0448", it: "Parità porta T1 / porta T2", en: "Port T1 / T2 Parity" },
                { code: "P0442 / P0449", it: "Bit di stop porta T1 / porta T2", en: "Port T1 / T2 Stop bits" },
                { code: "P0443 / P0455", it: "Indirizzo Slave porta T1 / porta T2", en: "Port T1 / T2 Slave ID" },
                { code: "P0445 / P0446", it: "Terminazione Bus software porta T1 / porta T2 (Disable / Enable)", en: "Software Bus Termination T1 / T2" },
                { code: "P0444",         it: "Mappatura Modbus (deve essere impostata su BMS)", en: "Modbus Mapping (must be set to BMS)" },
                { code: "S0750",         it: "Versione BIOS modulo di comunicazione POL902", en: "POL902 communication module BIOS version" }
            ],
            ledDiagnostics: [
                {
                    led: "BSP",
                    stateIt: "Verde fisso",
                    stateEn: "Solid Green",
                    tone: "emerald",
                    it: "Modulo POL902 connesso correttamente al controllore principale e funzionante.",
                    en: "POL902 module connected to main controller and operating normally."
                },
                {
                    led: "BSP",
                    stateIt: "Arancione fisso (~15s all'avvio)",
                    stateEn: "Solid Orange (~15s at boot)",
                    tone: "amber",
                    it: "Fase di avviamento; se permane fisso verificare l'innesto board-to-board a sinistra del controllore.",
                    en: "Booting; if stuck solid orange, check left board-to-board connector seating."
                },
                {
                    led: "BSP",
                    stateIt: "Rosso intermittente / fisso",
                    stateEn: "Blinking / Solid Red",
                    tone: "red",
                    it: "Lampeggiante: nessuna comunicazione col controllore o BIOS incompatibile. Fisso: guasto hardware modulo.",
                    en: "Blinking: lost controller link or incompatible BIOS. Solid: hardware fault."
                },
                {
                    led: "BUS",
                    stateIt: "Rosso fisso durante TX Master",
                    stateEn: "Solid Red during Master TX",
                    tone: "red",
                    it: "Polarità +/- invertita, parametri seriali (baud/parità/ID) non coincidenti o riflessioni di linea (verificare terminazione P0445/P0446).",
                    en: "Inverted +/- wiring, mismatched serial settings, or bus reflections (check P0445/P0446 termination)."
                }
            ]
        },

        /* ====================================================================
         * PROPRIETÀ TERMODINAMICHE R32 (P-T NIST Saturation Table in bar_a)
         * Pressioni lette dai registri 109, 110, 209, 210 sono relative (barg):
         * P_abs = P_barg + P_atm (1.01325 bar standard, o Reg.505 / 1000 se valido)
         * ==================================================================== */
        refrigerantSpec: {
            code: "R32",
            safetyClass: "A2L",
            glideK: 0,
            pressureBasis: "barg",
            stdAtmosphericBar: 1.01325,
            ambientPressureRegId: "REG_505",
            criticalTempC: 78.11,
            criticalPressureBarA: 57.82,
            // Coppie [Temperatura_C, Pressione_Assoluta_bar_a] da -50 °C a +70 °C (passo 2 °C)
            ptTableBarA: [
                [-50, 1.10], [-48, 1.22], [-46, 1.34], [-44, 1.47], [-42, 1.62],
                [-40, 1.77], [-38, 1.94], [-36, 2.12], [-34, 2.31], [-32, 2.52],
                [-30, 2.74], [-28, 2.97], [-26, 3.22], [-24, 3.48], [-22, 3.76],
                [-20, 4.06], [-18, 4.37], [-16, 4.70], [-14, 5.05], [-12, 5.42],
                [-10, 5.82], [ -8, 6.23], [ -6, 6.67], [ -4, 7.13], [ -2, 7.62],
                [  0, 8.13], [  2, 8.66], [  4, 9.22], [  6, 9.81], [  8, 10.43],
                [ 10, 11.07], [12, 11.74], [14, 12.44], [16, 13.18], [18, 13.94],
                [ 20, 14.74], [22, 15.58], [24, 16.45], [26, 17.35], [28, 18.30],
                [ 30, 19.28], [32, 20.30], [34, 21.36], [36, 22.46], [38, 23.60],
                [ 40, 24.78], [42, 26.01], [44, 27.29], [46, 28.61], [48, 29.98],
                [ 50, 31.40], [52, 32.88], [54, 34.41], [56, 35.98], [58, 37.62],
                [ 60, 39.30], [62, 41.05], [64, 42.86], [66, 44.74], [68, 46.69],
                [ 70, 48.72]
            ]
        },

        groups: [
            { id: "unit_state",       order: 1,  tone: "blue",    it: "Stato & Termoregolazione",      en: "Unit Status & Regulation" },
            { id: "unit_cmd",         order: 2,  tone: "indigo",  it: "Comandi & Setpoint (RW)",       en: "Commands & Setpoints (RW)" },
            { id: "airflow",          order: 3,  tone: "sky",     it: "Aeraulica, Serrande & Portata", en: "Airflow, Dampers & Fans" },
            { id: "circuit_1",        order: 4,  tone: "cyan",    it: "Circuito Frigo 1 (C1)",         en: "Refrigerant Circuit 1 (C1)" },
            { id: "circuit_2",        order: 5,  tone: "teal",    it: "Circuito Frigo 2 (C2)",         en: "Refrigerant Circuit 2 (C2)" },
            { id: "hydronic_aux",     order: 6,  tone: "orange",  it: "Recupero & Integrazione H2O",   en: "Hydronic Recovery & Aux Heat" },
            { id: "energy_enthalpy",  order: 7,  tone: "emerald", it: "Energia & Potenza Entalpica",   en: "Power Meter & Enthalpy" },
            { id: "multisensor_avg",  order: 8,  tone: "purple",  it: "Multisensor IAQ (Media)",       en: "Multisensor IAQ (Average)" },
            { id: "multisensor_zones",order: 9,  tone: "purple",  it: "Multisensor IAQ (Sonde 1–4)",   en: "Multisensor IAQ (Zones 1–4)" },
            { id: "alarms",           order: 10, tone: "rose",    it: "Allarmi & Bitmap Diagnostiche", en: "Alarms & Diagnostic Bitmaps" }
        ],

        optionalModules: [
            {
                id: "exhaust_recovery",
                defaultEnabled: true,
                it: "Espulsione & Recupero Idronico",
                en: "Exhaust & Hydronic Recovery"
            },
            {
                id: "aux_integration",
                defaultEnabled: true,
                it: "Integrazione Termica / Acqua",
                en: "Auxiliary Heating / Water Coil"
            },
            {
                id: "humidifier",
                defaultEnabled: true,
                it: "Umidificatore",
                en: "Humidifier"
            },
            {
                id: "energy_enthalpy",
                defaultEnabled: true,
                it: "Misuratore Elettrico & Entalpia",
                en: "Electrical Meter & Enthalpy"
            },
            {
                id: "multisensors",
                defaultEnabled: false,
                it: "Rete Sonde Multisensor (1–4)",
                en: "Multisensor Probe Network (1–4)"
            }
        ],

        topologyProfiles: [
            {
                id: "ar1_full",
                isDefault: true,
                circuits: [1, 2],
                enabledModules: ["exhaust_recovery", "aux_integration", "humidifier", "energy_enthalpy", "multisensors"],
                it: "CSRN-Y Completo (2 Circuiti + Recupero/Int. + Energy/IAQ)",
                en: "CSRN-Y Full Configuration (2 Circuits + Rec./Aux + Energy/IAQ)"
            },
            {
                id: "ar1_std_2c",
                isDefault: false,
                circuits: [1, 2],
                enabledModules: ["energy_enthalpy"],
                it: "CSRN-Y Standard (Aeraulica + 2 Circuiti Frigo + Energy)",
                en: "CSRN-Y Standard (Airflow + Dual DX Circuits + Energy)"
            },
            {
                id: "ar1_rec_aux",
                isDefault: false,
                circuits: [1, 2],
                enabledModules: ["exhaust_recovery", "aux_integration", "humidifier"],
                it: "CSRN-Y Trattamento Aria Completo (Recupero + Integrazione + Umidif.)",
                en: "CSRN-Y Full Air Treatment (Recovery + Aux Heat + Humidifier)"
            }
        ],

        registers: ALL_REGISTERS,

        /* ====================================================================
         * GRANDEZZE DERIVATE TERMODINAMICHE, PSICROMETRICHE ED ENERGETICHE
         * ==================================================================== */
        derivedMetrics: [
            {
                id: "DRV_AIR_DT",
                formula: "diff",
                inputs: ["REG_28", "REG_26"],
                unit: "K",
                decimals: 1,
                group: "airflow",
                showInKpiStrip: true,
                defaultTrend: true,
                nominalRange: { cool: { min: -14, max: -5 }, heat: { min: 6, max: 20 } },
                i18n: {
                    it: {
                        label: "ΔT Aria Mandata – Ripresa",
                        shortLabel: "ΔT Aria",
                        desc: "Differenza tra Temperatura Aria Mandata [Reg. 28] e Ripresa [Reg. 26]. Valori negativi (-6..-12 K) indicano raffrescamento attivo; positivi (+8..+18 K) indicano riscaldamento."
                    },
                    en: {
                        label: "Supply – Return Air ΔT",
                        shortLabel: "Air ΔT",
                        desc: "Temperature difference between Supply Air [Reg. 28] and Return Air [Reg. 26]. Negative (-6..-12 K) during active cooling; positive (+8..+18 K) during heating."
                    }
                }
            },
            {
                id: "DRV_RETURN_DEWPOINT",
                formula: "psychro_dewpoint",
                inputs: ["REG_26", "REG_42"],
                unit: "°C",
                decimals: 1,
                group: "airflow",
                showInKpiStrip: true,
                defaultTrend: false,
                i18n: {
                    it: {
                        label: "Punto di Rugiada Aria di Ripresa",
                        shortLabel: "T. Rugiada Rip.",
                        desc: "Temperatura di rugiada calcolata con formula di Magnus-Tetens da T. Ripresa [Reg. 26] e UR Ripresa [Reg. 42]. Per deumidificare efficacemente, la temperatura satura di evaporazione R32 deve stare sotto questo valore."
                    },
                    en: {
                        label: "Return Air Dew Point",
                        shortLabel: "Return Dew Pt",
                        desc: "Dew-point temperature computed via Magnus-Tetens from Return Air T [Reg. 26] and RH [Reg. 42]. Effective dehumidification requires R32 evaporating temperature below this threshold."
                    }
                }
            },
            {
                id: "DRV_AIRFLOW_DELTA",
                formula: "diff",
                inputs: ["REG_59_60", "REG_57_58"],
                unit: "m3/h",
                decimals: 0,
                group: "airflow",
                showInKpiStrip: false,
                defaultTrend: false,
                i18n: {
                    it: {
                        label: "Scostamento Portata Aria (Calcolata – Setpoint)",
                        shortLabel: "Δ Portata",
                        desc: "Differenza tra portata aria effettiva misurata dal sensore BPM [Reg. 59-60] e setpoint operativo [Reg. 57-58]. Uno scostamento negativo persistente con ventilatore al 100 % indica filtri intasati (aa004) o perdite di carico eccessive nei canali."
                    },
                    en: {
                        label: "Supply Airflow Tracking Error (Actual – Setpoint)",
                        shortLabel: "Airflow Δ",
                        desc: "Difference between BPM-measured supply airflow [Reg. 59-60] and active setpoint [Reg. 57-58]. Persistent negative error at 100 % fan speed indicates clogged filters (aa004) or high duct static resistance."
                    }
                }
            },
            {
                id: "DRV_C1_TSAT_SUCTION",
                formula: "r32_tsat_from_barg",
                inputs: ["REG_110", "REG_505"],
                unit: "°C",
                decimals: 1,
                group: "circuit_1",
                showInKpiStrip: false,
                defaultTrend: true,
                i18n: {
                    it: {
                        label: "Temperatura Satura Aspirazione C1 (R32)",
                        shortLabel: "T.Sat Asp. C1",
                        desc: "Temperatura di evaporazione satura del gas R32 corrispondente alla Pressione di Aspirazione C1 [Reg. 110 + P_atm]."
                    },
                    en: {
                        label: "C1 Saturated Suction Temperature (R32)",
                        shortLabel: "C1 Evap T.Sat",
                        desc: "R32 saturated evaporating temperature derived from Circuit 1 Suction Pressure [Reg. 110 + P_atm]."
                    }
                }
            },
            {
                id: "DRV_C1_TSAT_DISCHARGE",
                formula: "r32_tsat_from_barg",
                inputs: ["REG_109", "REG_505"],
                unit: "°C",
                decimals: 1,
                group: "circuit_1",
                showInKpiStrip: false,
                defaultTrend: true,
                i18n: {
                    it: {
                        label: "Temperatura Satura Scarico C1 (R32)",
                        shortLabel: "T.Sat Scar. C1",
                        desc: "Temperatura di condensazione satura del gas R32 corrispondente alla Pressione di Scarico C1 [Reg. 109 + P_atm]."
                    },
                    en: {
                        label: "C1 Saturated Discharge Temperature (R32)",
                        shortLabel: "C1 Cond T.Sat",
                        desc: "R32 saturated condensing temperature derived from Circuit 1 Discharge Pressure [Reg. 109 + P_atm]."
                    }
                }
            },
            {
                id: "DRV_C1_SH_SUCTION",
                formula: "superheat_suction",
                inputs: ["REG_108", "REG_110", "REG_505"],
                activeWhenAnyNonZero: ["REG_112", "REG_113"],
                unit: "K",
                decimals: 1,
                group: "circuit_1",
                showInKpiStrip: true,
                defaultTrend: true,
                nominalRange: { min: 4.0, max: 12.0, warnLow: 2.5, warnHigh: 16.0 },
                i18n: {
                    it: {
                        label: "Surriscaldamento Aspirazione Circuito 1",
                        shortLabel: "SH Aspiraz. C1",
                        desc: "T. Aspirazione C1 [Reg. 108] − T. Satura Evaporazione R32 [da Reg. 110]. Range ottimale a regime: 5–10 K. Valori minori di 3 K segnalano rischio ritorno di liquido ai compressori (allarme ff120); valori maggiori di 15 K indicano scarsa alimentazione EEV o carenza carica R32."
                    },
                    en: {
                        label: "Circuit 1 Suction Superheat",
                        shortLabel: "C1 Suction SH",
                        desc: "C1 Suction Temp [Reg. 108] − R32 Saturated Evap Temp [from Reg. 110]. Healthy steady-state window: 5–10 K. Below 3 K risks liquid floodback (alarm ff120); above 15 K indicates EEV starvation or low R32 charge."
                    }
                }
            },
            {
                id: "DRV_C1_SH_DISCHARGE",
                formula: "superheat_discharge",
                inputs: ["REG_107", "REG_109", "REG_505"],
                activeWhenAnyNonZero: ["REG_112", "REG_113"],
                unit: "K",
                decimals: 1,
                group: "circuit_1",
                showInKpiStrip: true,
                defaultTrend: false,
                nominalRange: { min: 15.0, max: 55.0, warnLow: 10.0, warnHigh: 65.0 },
                i18n: {
                    it: {
                        label: "Surriscaldamento Scarico Circuito 1",
                        shortLabel: "SH Scarico C1",
                        desc: "T. Scarico Comune C1 [Reg. 107] − T. Satura Condensazione R32 [da Reg. 109]. Con refrigerante R32 è tipicamente compreso tra 20 e 50 K: sotto 10 K indica trascinamento di liquido/diluizione olio; oltre 60–65 K indica stress termico allo scarico."
                    },
                    en: {
                        label: "Circuit 1 Discharge Superheat",
                        shortLabel: "C1 Disch. SH",
                        desc: "C1 Discharge Temp [Reg. 107] − R32 Saturated Condensing Temp [from Reg. 109]. Typical R32 healthy range is 20–50 K: below 10 K warns of wet compression/oil dilution; above 60–65 K indicates high thermal stress."
                    }
                }
            },
            {
                id: "DRV_C1_COMP_RATIO",
                formula: "compression_ratio_barg",
                inputs: ["REG_109", "REG_110", "REG_505"],
                activeWhenAnyNonZero: ["REG_112", "REG_113"],
                unit: "",
                decimals: 2,
                group: "circuit_1",
                showInKpiStrip: false,
                defaultTrend: false,
                nominalRange: { min: 1.8, max: 5.5, warnLow: 1.5, warnHigh: 6.5 },
                i18n: {
                    it: {
                        label: "Rapporto di Compressione Assoluto C1",
                        shortLabel: "Rapp. Comp. C1",
                        desc: "Rapporto tra pressioni assolute (P. Scarico + P_atm) / (P. Aspirazione + P_atm) sul Circuito 1. Monitora direttamente il rispetto dell'inviluppo scroll rispetto agli allarmi fF117 (minimo rapporto) e FF119 (massimo rapporto)."
                    },
                    en: {
                        label: "Circuit 1 Absolute Compression Ratio",
                        shortLabel: "C1 Comp. Ratio",
                        desc: "Absolute pressure ratio (P_disch + P_atm) / (P_suct + P_atm) on Circuit 1. Tracks scroll compressor operating envelope against alarms fF117 (min ratio) and FF119 (max ratio)."
                    }
                }
            },
            {
                id: "DRV_C2_TSAT_SUCTION",
                formula: "r32_tsat_from_barg",
                inputs: ["REG_210", "REG_505"],
                unit: "°C",
                decimals: 1,
                group: "circuit_2",
                showInKpiStrip: false,
                defaultTrend: true,
                i18n: {
                    it: {
                        label: "Temperatura Satura Aspirazione C2 (R32)",
                        shortLabel: "T.Sat Asp. C2",
                        desc: "Temperatura di evaporazione satura del gas R32 corrispondente alla Pressione di Aspirazione C2 [Reg. 210 + P_atm]."
                    },
                    en: {
                        label: "C2 Saturated Suction Temperature (R32)",
                        shortLabel: "C2 Evap T.Sat",
                        desc: "R32 saturated evaporating temperature derived from Circuit 2 Suction Pressure [Reg. 210 + P_atm]."
                    }
                }
            },
            {
                id: "DRV_C2_TSAT_DISCHARGE",
                formula: "r32_tsat_from_barg",
                inputs: ["REG_209", "REG_505"],
                unit: "°C",
                decimals: 1,
                group: "circuit_2",
                showInKpiStrip: false,
                defaultTrend: true,
                i18n: {
                    it: {
                        label: "Temperatura Satura Scarico C2 (R32)",
                        shortLabel: "T.Sat Scar. C2",
                        desc: "Temperatura di condensazione satura del gas R32 corrispondente alla Pressione di Scarico C2 [Reg. 209 + P_atm]."
                    },
                    en: {
                        label: "C2 Saturated Discharge Temperature (R32)",
                        shortLabel: "C2 Cond T.Sat",
                        desc: "R32 saturated condensing temperature derived from Circuit 2 Discharge Pressure [Reg. 209 + P_atm]."
                    }
                }
            },
            {
                id: "DRV_C2_SH_SUCTION",
                formula: "superheat_suction",
                inputs: ["REG_208", "REG_210", "REG_505"],
                activeWhenAnyNonZero: ["REG_212", "REG_213"],
                unit: "K",
                decimals: 1,
                group: "circuit_2",
                showInKpiStrip: true,
                defaultTrend: true,
                nominalRange: { min: 4.0, max: 12.0, warnLow: 2.5, warnHigh: 16.0 },
                i18n: {
                    it: {
                        label: "Surriscaldamento Aspirazione Circuito 2",
                        shortLabel: "SH Aspiraz. C2",
                        desc: "T. Aspirazione C2 [Reg. 208] − T. Satura Evaporazione R32 [da Reg. 210]. Range ottimale a regime: 5–10 K (allarme basso surriscaldamento: ff220)."
                    },
                    en: {
                        label: "Circuit 2 Suction Superheat",
                        shortLabel: "C2 Suction SH",
                        desc: "C2 Suction Temp [Reg. 208] − R32 Saturated Evap Temp [from Reg. 210]. Healthy steady-state window: 5–10 K (low superheat alarm: ff220)."
                    }
                }
            },
            {
                id: "DRV_C2_SH_DISCHARGE",
                formula: "superheat_discharge",
                inputs: ["REG_207", "REG_209", "REG_505"],
                activeWhenAnyNonZero: ["REG_212", "REG_213"],
                unit: "K",
                decimals: 1,
                group: "circuit_2",
                showInKpiStrip: true,
                defaultTrend: false,
                nominalRange: { min: 15.0, max: 55.0, warnLow: 10.0, warnHigh: 65.0 },
                i18n: {
                    it: {
                        label: "Surriscaldamento Scarico Circuito 2",
                        shortLabel: "SH Scarico C2",
                        desc: "T. Scarico Comune C2 [Reg. 207] − T. Satura Condensazione R32 [da Reg. 209]. Range ottimale R32: 20–50 K."
                    },
                    en: {
                        label: "Circuit 2 Discharge Superheat",
                        shortLabel: "C2 Disch. SH",
                        desc: "C2 Discharge Temp [Reg. 207] − R32 Saturated Condensing Temp [from Reg. 209]. Typical R32 healthy range: 20–50 K."
                    }
                }
            },
            {
                id: "DRV_C2_COMP_RATIO",
                formula: "compression_ratio_barg",
                inputs: ["REG_209", "REG_210", "REG_505"],
                activeWhenAnyNonZero: ["REG_212", "REG_213"],
                unit: "",
                decimals: 2,
                group: "circuit_2",
                showInKpiStrip: false,
                defaultTrend: false,
                nominalRange: { min: 1.8, max: 5.5, warnLow: 1.5, warnHigh: 6.5 },
                i18n: {
                    it: {
                        label: "Rapporto di Compressione Assoluto C2",
                        shortLabel: "Rapp. Comp. C2",
                        desc: "Rapporto tra pressioni assolute (P. Scarico + P_atm) / (P. Aspirazione + P_atm) sul Circuito 2 (allarmi inviluppo: fF217 / FF219)."
                    },
                    en: {
                        label: "Circuit 2 Absolute Compression Ratio",
                        shortLabel: "C2 Comp. Ratio",
                        desc: "Absolute pressure ratio (P_disch + P_atm) / (P_suct + P_atm) on Circuit 2 (envelope alarms: fF217 / FF219)."
                    }
                }
            },
            {
                id: "DRV_LATENT_CAPACITY",
                formula: "diff_abs_nonneg",
                inputs: ["REG_567", "REG_568"],
                optionalModule: "energy_enthalpy",
                unit: "kW",
                decimals: 1,
                group: "energy_enthalpy",
                showInKpiStrip: false,
                defaultTrend: false,
                i18n: {
                    it: {
                        label: "Potenza Latente Fornita (Deumidifica)",
                        shortLabel: "Pot. Latente",
                        desc: "Quota di potenza frigorifera impegnata nell'abbattimento dell'umidità dell'aria, ricavata per differenza tra Potenza Totale Entalpica [Reg. 567] e Potenza Sensibile [Reg. 568]."
                    },
                    en: {
                        label: "Latent Capacity (Dehumidification Power)",
                        shortLabel: "Latent Cap.",
                        desc: "Latent moisture-removal capacity derived from Total Enthalpy Capacity [Reg. 567] minus Sensible Capacity [Reg. 568]."
                    }
                }
            },
            {
                id: "DRV_SENSIBLE_HEAT_RATIO",
                formula: "ratio_clamped_0_1",
                inputs: ["REG_568", "REG_567"],
                optionalModule: "energy_enthalpy",
                unit: "SHR",
                decimals: 2,
                group: "energy_enthalpy",
                showInKpiStrip: false,
                defaultTrend: false,
                i18n: {
                    it: {
                        label: "Fattore di Calore Sensibile (SHR)",
                        shortLabel: "SHR",
                        desc: "Rapporto Potenza Sensibile / Potenza Totale (0,00..1,00). Un SHR prossimo a 1,00 indica trattamento puramente sensibile; valori 0,65..0,80 indicano intensa deumidifica attiva."
                    },
                    en: {
                        label: "Sensible Heat Ratio (SHR)",
                        shortLabel: "SHR",
                        desc: "Ratio of Sensible Capacity to Total Enthalpy Capacity (0.00..1.00). Values near 1.00 indicate sensible-only cooling; 0.65..0.80 indicate active latent dehumidification."
                    }
                }
            },
            {
                id: "DRV_INSTANT_COP_EER",
                formula: "efficiency_eer_cop",
                inputs: ["REG_567", "REG_557"],
                optionalModule: "energy_enthalpy",
                minDenominatorKw: 0.5,
                unit: "W/W",
                decimals: 2,
                group: "energy_enthalpy",
                showInKpiStrip: true,
                defaultTrend: true,
                nominalRange: { min: 2.2, max: 6.5 },
                i18n: {
                    it: {
                        label: "Efficienza Energetica Istantanea (EER / COP)",
                        shortLabel: "EER / COP Live",
                        desc: "Rapporto istantaneo tra Potenza Totale Fornita su Entalpia |Reg. 567| e Potenza Elettrica Attiva Assorbita [Reg. 557] (calcolato per assorbimenti ≥ 0,5 kW)."
                    },
                    en: {
                        label: "Instantaneous Energy Efficiency (EER / COP)",
                        shortLabel: "Live EER / COP",
                        desc: "Real-time ratio between Total Delivered Enthalpy Capacity |Reg. 567| and Active Electrical Power Draw [Reg. 557] (evaluated when electrical input ≥ 0.5 kW)."
                    }
                }
            },
            {
                id: "DRV_ACTIVE_ALARMS_TOTAL",
                formula: "bitmap_popcount_sum",
                inputs: ["REG_95", "REG_96", "REG_97", "REG_98", "REG_145", "REG_147", "REG_245", "REG_247"],
                unit: "",
                decimals: 0,
                group: "alarms",
                showInKpiStrip: true,
                defaultTrend: false,
                i18n: {
                    it: {
                        label: "Allarmi Attivi Decodificati",
                        shortLabel: "Allarmi Attivi",
                        desc: "Numero totale di bit di allarme attualmente alti (= 1) sulle 8 word diagnostiche dell'unità (generali + Circuito 1 + Circuito 2)."
                    },
                    en: {
                        label: "Total Active Decoded Alarms",
                        shortLabel: "Active Alarms",
                        desc: "Total number of active alarm bits (= 1) across all 8 diagnostic bitmap words (general + Circuit 1 + Circuit 2)."
                    }
                }
            }
        ],

        /* ====================================================================
         * CODIFICA COMPLETA BITMAP ALLARMI (CAPITOLO 6.1 MANUALE v1.3)
         * ==================================================================== */
        alarmBitmaps: {
            95: {
                titleIt: "Generale — Bitmap Allarmi 1 (Indirizzo 95)",
                titleEn: "General — Alarm Bitmap 1 (Address 95)",
                bits: {
                    0:  { code: "eE007", severity: "critical", it: "Protezione Ventilatori Mandata",              en: "Supply Fans Protection Trip" },
                    1:  { code: "EE011", severity: "critical", it: "Termico Integrazioni",                        en: "Auxiliary Heating Thermal Overload" },
                    2:  { code: "EE010", severity: "critical", it: "Alta Temperatura Integrazioni",               en: "Auxiliary Heating High Temperature" },
                    3:  { code: "ii048", severity: "warning",  it: "Antigelo Batteria Recupero H2O",              en: "Hydronic Recovery Coil Antifreeze" },
                    4:  { code: "AA003", severity: "critical", it: "Allarme Incendio",                            en: "Fire / Smoke Safety Alarm" },
                    5:  { code: "EE002", severity: "critical", it: "Apertura Vani Quadro / Unità",                en: "Access Panels Open Interlock" },
                    6:  { code: "EE005", severity: "critical", it: "Allarme Filtri Elettrostatici",               en: "Electrostatic Filters Fault" },
                    7:  { code: "FF136", severity: "warning",  it: "Sbrinamento C1 non disp. per Demand Limit",   en: "C1 Defrost Inhibited by Demand Limit" },
                    8:  { code: "FF236", severity: "warning",  it: "Sbrinamento C2 non disp. per Demand Limit",   en: "C2 Defrost Inhibited by Demand Limit" },
                    9:  { code: "ee020", severity: "warning",  it: "Terminale Remoto POL822 Offline",             en: "POL822 Room HMI Offline" },
                    10: { code: "ee012", severity: "warning",  it: "Guasto Umidificatore",                        en: "Humidifier Fault" },
                    11: { code: "eE009", severity: "critical", it: "Protezione Ventilatori Espulsione",           en: "Exhaust Fans Protection Trip" },
                    12: { code: "FF001", severity: "critical", it: "Perdita Refrigerante Rilevata",               en: "Refrigerant Leak Detected" },
                    13: { code: "eE001", severity: "critical", it: "Allarme Monitore di Fase",                    en: "Mains Phase Sequence / Loss Monitor" },
                    14: { code: "aa004", severity: "info",     it: "Segnalazione Filtri Aria Sporchi",            en: "Clogged Air Filters Maintenance Warning" },
                    15: { code: "ii012", severity: "warning",  it: "Antigelo Batteria Integrazione H2O",          en: "Auxiliary Water Coil Antifreeze" }
                }
            },
            96: {
                titleIt: "Generale — Bitmap Allarmi 2 (Indirizzo 96)",
                titleEn: "General — Alarm Bitmap 2 (Address 96)",
                bits: {
                    0: { code: "EE013", severity: "critical", it: "Guasto Grave Filtri Aria",        en: "Severe Air Filter Differential Fault" },
                    1: { code: "EE015", severity: "critical", it: "Guasto Ruota di Recupero Entalpico", en: "Rotary Heat Recovery Wheel Fault" },
                    2: { code: "ee014", severity: "warning",  it: "Guasto Resistenze Carter Compressori", en: "Compressor Crankcase Heaters Fault" }
                }
            },
            97: {
                titleIt: "Generale — Bitmap Allarmi 3 Sonde & AI (Indirizzo 97)",
                titleEn: "General — Alarm Bitmap 3 Probes & AI (Address 97)",
                bits: {
                    0:  { code: "ee027", severity: "probe", relatedRegId: "REG_26",    it: "Avaria Sonda Temperatura Aria Ripresa",                          en: "Return Air Temperature Probe Fault" },
                    1:  { code: "ee028", severity: "probe", relatedRegId: "REG_28",    it: "Avaria Sonda Temperatura Aria Mandata",                          en: "Supply Air Temperature Probe Fault" },
                    2:  { code: "ee029", severity: "probe", relatedRegId: "REG_27",    it: "Avaria Sonda Temperatura Aria Esterna",                          en: "Outdoor Air Temperature Probe Fault" },
                    3:  { code: "ee033", severity: "probe", relatedRegId: "REG_29",    it: "Avaria Sonda Qualità/CO2 Aria Ripresa",                          en: "Return Air Quality / CO2 Probe Fault" },
                    4:  { code: "ee037", severity: "probe", relatedRegId: null,        it: "Avaria Ingresso AI Modulazione Rinnovo",                         en: "Fresh Air Modulation Analog Input Fault" },
                    5:  { code: "ee035", severity: "probe", relatedRegId: "REG_59_60", it: "Avaria Sensore Pressione Diff. BPM (Calcolo Portata Mandata)",   en: "BPM Differential Pressure Sensor Fault (Supply Airflow Calc)" },
                    6:  { code: "ee036", severity: "probe", relatedRegId: null,        it: "Avaria Sensore Pressione Diff. BPA (Calibrazione Auto SetPAmb)", en: "BPA Differential Pressure Sensor Fault (Auto SetPAmb Calibration)" },
                    7:  { code: "ee034", severity: "probe", relatedRegId: "REG_30",    it: "Avaria Sonda T. Ingresso Acqua Integrazione H2O",                en: "Auxiliary Water Coil Entering Temp Probe Fault" },
                    8:  { code: "ee038", severity: "probe", relatedRegId: "REG_37",    it: "Avaria Sonda Antigelo Batteria Integrazione H2O",                en: "Auxiliary Water Coil Antifreeze Probe Fault" },
                    9:  { code: "ee053", severity: "probe", relatedRegId: "REG_42",    it: "Avaria Sonda Umidità Relativa Aria Ripresa",                     en: "Return Air Relative Humidity Probe Fault" },
                    10: { code: "ee032", severity: "probe", relatedRegId: "REG_40",    it: "Avaria Sonda Umidità Relativa Aria Esterna",                     en: "Outdoor Air Relative Humidity Probe Fault" },
                    11: { code: "ee047", severity: "probe", relatedRegId: "REG_38",    it: "Avaria Sonda Antigelo Batteria Recupero H2O",                    en: "Hydronic Recovery Coil Antifreeze Probe Fault" },
                    12: { code: "ee048", severity: "probe", relatedRegId: null,        it: "Avaria Ingresso AI Setpoint Portata Variabile (Qset)",           en: "Variable Airflow Setpoint (Qset) AI Fault" },
                    13: { code: "ee049", severity: "probe", relatedRegId: null,        it: "Avaria Ingresso AI Modulazione ExFlow",                          en: "ExFlow Modulation Analog Input Fault" },
                    14: { code: "ee050", severity: "probe", relatedRegId: null,        it: "Avaria Sonda Temperatura Quadro Elettrico",                      en: "Electrical Panel Temperature Probe Fault" },
                    15: { code: "ee054", severity: "probe", relatedRegId: "REG_62",    it: "Avaria Sonda Qualità/CO2 Aria Esterna",                          en: "Outdoor Air Quality / CO2 Probe Fault" }
                }
            },
            98: {
                titleIt: "Generale — Bitmap Allarmi 4 Moduli I/O & Mandata (Indirizzo 98)",
                titleEn: "General — Alarm Bitmap 4 I/O Modules & Supply (Address 98)",
                bits: {
                    0: { code: "ee055", severity: "probe",    relatedRegId: "REG_63", it: "Avaria Sonda Umidità Relativa Mandata",        en: "Supply Air Relative Humidity Probe Fault" },
                    1: { code: "ee039", severity: "probe",    relatedRegId: "REG_41", it: "Avaria Sonda Pressione Canale di Mandata",     en: "Supply Duct Differential Pressure Probe Fault" },
                    3: { code: "ee101", severity: "critical", relatedRegId: null,     it: "Modulo Espansione I/O Offline [Addr. 1]",      en: "I/O Expansion Module Offline [Addr. 1]" },
                    4: { code: "ee006", severity: "critical", relatedRegId: null,     it: "Modulo Espansione I/O Offline [Addr. 2]",      en: "I/O Expansion Module Offline [Addr. 2]" },
                    5: { code: "ee008", severity: "critical", relatedRegId: null,     it: "Modulo Espansione I/O Offline [Addr. 3]",      en: "I/O Expansion Module Offline [Addr. 3]" },
                    6: { code: "ee044", severity: "critical", relatedRegId: null,     it: "Modulo Espansione I/O Offline [Addr. 4]",      en: "I/O Expansion Module Offline [Addr. 4]" }
                }
            },
            145: {
                titleIt: "Circuito 1 — Bitmap Allarmi 1 Protezioni (Indirizzo 145)",
                titleEn: "Circuit 1 — Alarm Bitmap 1 Protections (Address 145)",
                bits: {
                    0:  { code: "EE106", severity: "critical", relatedRegId: "REG_103", it: "Protezione Compressore 1 (C1)",                               en: "C1 Compressor 1 Protection Trip" },
                    1:  { code: "EE107", severity: "critical", relatedRegId: "REG_104", it: "Protezione Compressore 2 (C1)",                               en: "C1 Compressor 2 Protection Trip" },
                    4:  { code: "fF112", severity: "critical", relatedRegId: "REG_110", it: "Bassa Pressione da Trasduttore AI (C1)",                      en: "C1 Low Suction Pressure (Transducer AI)" },
                    5:  { code: "fF113", severity: "critical", relatedRegId: "REG_109", it: "Alta Pressione da Pressostato DI (C1)",                       en: "C1 High Discharge Pressure (Switch DI)" },
                    7:  { code: "fF115", severity: "critical", relatedRegId: "REG_109", it: "Alta Pressione da Trasduttore AI (C1)",                       en: "C1 High Discharge Pressure (Transducer AI)" },
                    9:  { code: "fF117", severity: "critical", relatedRegId: null,      it: "Minimo Rapporto di Compressione C1 (ripristino manuale)",     en: "C1 Minimum Compression Ratio Lockout" },
                    10: { code: "EE118", severity: "critical", relatedRegId: "REG_111", it: "Protezione Ventilatori Sorgente Esterna (C1)",                en: "C1 Outdoor Source Fans Protection Trip" },
                    11: { code: "FF119", severity: "critical", relatedRegId: null,      it: "Massimo Rapporto di Compressione (C1)",                       en: "C1 Maximum Compression Ratio Trip" },
                    12: { code: "FF134", severity: "critical", relatedRegId: "REG_107", it: "Allarme Alta Temperatura Circuito di Scarico (C1)",           en: "C1 High Discharge Gas Temperature Trip" },
                    13: { code: "FF146", severity: "warning",  relatedRegId: "REG_110", it: "Limite Bassa Pressione Operativo (C1)",                       en: "C1 Low Pressure Operating Limit" },
                    14: { code: "ee104", severity: "critical", relatedRegId: null,      it: "Blocco / Errore Valvola Espansione Elettronica EEV (C1)",     en: "C1 Electronic Expansion Valve (EEV) Fault" },
                    15: { code: "ff120", severity: "warning",  relatedRegId: "REG_108", it: "Minimo Surriscaldamento Aspirazione (C1)",                    en: "C1 Minimum Suction Superheat Warning" }
                }
            },
            147: {
                titleIt: "Circuito 1 — Bitmap Allarmi 3 Sonde (Indirizzo 147)",
                titleEn: "Circuit 1 — Alarm Bitmap 3 Probes (Address 147)",
                bits: {
                    0: { code: "ee127", severity: "probe", relatedRegId: "REG_108", it: "Avaria Sonda Temperatura Aspirazione (C1)", en: "C1 Suction Temperature Probe Fault" },
                    1: { code: "ee122", severity: "probe", relatedRegId: "REG_107", it: "Avaria Sonda Temperatura Scarico (C1)",     en: "C1 Discharge Temperature Probe Fault" },
                    2: { code: "ee128", severity: "probe", relatedRegId: "REG_109", it: "Avaria Trasduttore Pressione Scarico (C1)", en: "C1 Discharge Pressure Transducer Fault" },
                    3: { code: "ee129", severity: "probe", relatedRegId: "REG_110", it: "Avaria Trasduttore Pressione Aspirazione (C1)", en: "C1 Suction Pressure Transducer Fault" }
                }
            },
            245: {
                titleIt: "Circuito 2 — Bitmap Allarmi 1 Protezioni (Indirizzo 245)",
                titleEn: "Circuit 2 — Alarm Bitmap 1 Protections (Address 245)",
                bits: {
                    0:  { code: "EE206", severity: "critical", relatedRegId: "REG_203", it: "Protezione Compressore 1 (C2)",                               en: "C2 Compressor 1 Protection Trip" },
                    1:  { code: "EE207", severity: "critical", relatedRegId: "REG_204", it: "Protezione Compressore 2 (C2)",                               en: "C2 Compressor 2 Protection Trip" },
                    4:  { code: "fF212", severity: "critical", relatedRegId: "REG_210", it: "Bassa Pressione da Trasduttore AI (C2)",                      en: "C2 Low Suction Pressure (Transducer AI)" },
                    5:  { code: "fF213", severity: "critical", relatedRegId: "REG_209", it: "Alta Pressione da Pressostato DI (C2)",                       en: "C2 High Discharge Pressure (Switch DI)" },
                    7:  { code: "fF215", severity: "critical", relatedRegId: "REG_209", it: "Alta Pressione da Trasduttore AI (C2)",                       en: "C2 High Discharge Pressure (Transducer AI)" },
                    9:  { code: "fF217", severity: "critical", relatedRegId: null,      it: "Minimo Rapporto di Compressione C2 (ripristino manuale)",     en: "C2 Minimum Compression Ratio Lockout" },
                    10: { code: "EE218", severity: "critical", relatedRegId: "REG_211", it: "Protezione Ventilatori Sorgente Esterna (C2)",                en: "C2 Outdoor Source Fans Protection Trip" },
                    11: { code: "FF219", severity: "critical", relatedRegId: null,      it: "Massimo Rapporto di Compressione (C2)",                       en: "C2 Maximum Compression Ratio Trip" },
                    12: { code: "FF234", severity: "critical", relatedRegId: "REG_207", it: "Allarme Alta Temperatura Circuito di Scarico (C2)",           en: "C2 High Discharge Gas Temperature Trip" },
                    13: { code: "FF246", severity: "warning",  relatedRegId: "REG_210", it: "Limite Bassa Pressione Operativo (C2)",                       en: "C2 Low Pressure Operating Limit" },
                    14: { code: "ee204", severity: "critical", relatedRegId: null,      it: "Blocco / Errore Valvola Espansione Elettronica EEV (C2)",     en: "C2 Electronic Expansion Valve (EEV) Fault" },
                    15: { code: "ff220", severity: "warning",  relatedRegId: "REG_208", it: "Minimo Surriscaldamento Aspirazione (C2)",                    en: "C2 Minimum Suction Superheat Warning" }
                }
            },
            247: {
                titleIt: "Circuito 2 — Bitmap Allarmi 3 Sonde (Indirizzo 247)",
                titleEn: "Circuit 2 — Alarm Bitmap 3 Probes (Address 247)",
                bits: {
                    0: { code: "ee227", severity: "probe", relatedRegId: "REG_208", it: "Avaria Sonda Temperatura Aspirazione (C2)",     en: "C2 Suction Temperature Probe Fault" },
                    1: { code: "ee222", severity: "probe", relatedRegId: "REG_207", it: "Avaria Sonda Temperatura Scarico (C2)",         en: "C2 Discharge Temperature Probe Fault" },
                    2: { code: "ee228", severity: "probe", relatedRegId: "REG_209", it: "Avaria Trasduttore Pressione Scarico (C2)",     en: "C2 Discharge Pressure Transducer Fault" },
                    3: { code: "ee229", severity: "probe", relatedRegId: "REG_210", it: "Avaria Trasduttore Pressione Aspirazione (C2)", en: "C2 Suction Pressure Transducer Fault" }
                }
            }
        },

        /* ====================================================================
         * ARCHITETTURA SINOTTICO P&ID ROOFTOP CLIVETPACK3 (CSRN-Y)
         * ==================================================================== */
        synoptic: {
            archetype: "rooftop_dual_circuit_air",
            viewBox: "0 0 1200 620",
            sections: [
                { id: "return_exhaust",  it: "Ripresa & Espulsione",        en: "Return & Exhaust Air",      activeAlways: true },
                { id: "outdoor_mixing",  it: "Rinnovo & Serranda Esterna",  en: "Fresh Air & Mixing Damper", activeAlways: true },
                { id: "recovery_coil",   it: "Batteria Recupero H2O",       en: "Hydronic Recovery Coil",    optionalModule: "exhaust_recovery" },
                { id: "dx_coils_c1_c2",  it: "Batterie Trattamento C1/C2",  en: "DX Treatment Coils C1/C2",  activeAlways: true },
                { id: "reheat_coils",    it: "Post-Riscaldamento Gas Caldo",en: "Hot-Gas Reheat Coils",      activeAlways: true },
                { id: "aux_coil",        it: "Integrazione Termica",        en: "Auxiliary Heating Stage",   optionalModule: "aux_integration" },
                { id: "humidifier",      it: "Umidificatore",               en: "Steam Humidifier",          optionalModule: "humidifier" },
                { id: "supply_fan",      it: "Ventilazione Mandata (BPM)",  en: "Supply Fan Section (BPM)",  activeAlways: true },
                { id: "circuit_1_bay",   it: "Vano Frigo C1 (Cmp1 + Cmp2)", en: "Circuit 1 Bay (Tandem R32)",activeAlways: true },
                { id: "circuit_2_bay",   it: "Vano Frigo C2 (Cmp1 + Cmp2)", en: "Circuit 2 Bay (Tandem R32)",activeAlways: true }
            ],
            animatedFlows: [
                { id: "flow_supply_air",  triggerRegId: "REG_32", minVal: 5 },
                { id: "flow_exhaust_air", triggerRegId: "REG_34", minVal: 5 },
                { id: "flow_fresh_air",   triggerRegId: "REG_33", minVal: 5 },
                { id: "flow_c1_ref",      triggerAnyRegIds: ["REG_112", "REG_113"], minVal: 1 },
                { id: "flow_c2_ref",      triggerAnyRegIds: ["REG_212", "REG_213"], minVal: 1 },
                { id: "flow_rec_water",   triggerRegId: "REG_45", minVal: 1 }
            ]
        },

        /* ====================================================================
         * PROFILO SIMULATORE PLC REALISTICO (CSRN-Y 90.4 — R32)
         * ==================================================================== */
        simulation: {
            modelLabel: "CSRN-Y 90.4 (CLIVETPack3 · R32 Demo)",
            nominalAirflowM3h: 18500,
            nominalSupplyPressurePa: 240,
            defaultMode: 0, // 0 = COOL, 1 = HEAT
            defaultSetpointC: 22.0,
            outdoorTempCoolC: 33.5,
            outdoorRhCoolPct: 48,
            returnTempCoolC: 25.8,
            returnRhCoolPct: 54,
            c1SuctionBargCool: 9.2,   // ~7.2 °C Tsat R32
            c1DischargeBargCool: 27.9,// ~46.4 °C Tsat R32
            c2SuctionBargCool: 9.5,   // ~7.9 °C Tsat R32
            c2DischargeBargCool: 27.3 // ~45.8 °C Tsat R32
        }
    };

    global.CLIVET_SCADA_CONFIGS = global.CLIVET_SCADA_CONFIGS || {};
    global.CLIVET_SCADA_CONFIGS.AR1 = deepFreeze(AR1_CONFIG);
})(typeof window !== "undefined" ? window : globalThis);