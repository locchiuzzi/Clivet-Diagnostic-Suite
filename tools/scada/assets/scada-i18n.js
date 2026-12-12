/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — LIVE SCADA 16-LANGUAGE OFFLINE I18N ENGINE
 * File: tools/scada/assets/scada-i18n.js
 * Dependencies: shared/clivet-shell.js (ClivetShell.i18n)
 * 100% Offline, Zero-CORS, Classic IIFE
 * Exposes: window.ClivetScadaI18n
 * ============================================================================ */

(function (global) {
    "use strict";

    var SCADA_UI_DICT = {
        en: {
            appTitle: "Siemens AR1 — Live SCADA",
            appSubtitle: "Real-time telemetry",
            navCockpit: "Cockpit", navSynoptic: "Synoptic", navTrend: "Trend & Replay", navRegisters: "Registers", navAlarms: "Alarms",
            recStart: "REC", recPause: "Pause", recResume: "Resume", recStop: "Stop", recExport: "Export CSV", recOpenCsv: "Open CSV",
            recStartedToast: "Continuous CSV recording started", recStoppedToast: "Recording saved and finalized",
            recExportedToast: "CSV telemetry exported", recEmptyToast: "No samples recorded yet",
            profileBtn: "Profile", profileTitle: "Topology Profile", modulesTitle: "Optional Modules",
            synopticTitle: "P&ID Live Synoptic", trendTitle: "Live Multi-Axis Trend",
            kpiStandby: "Standby", hudTrack: "Plot on Trend", hudUntrack: "Remove from Trend", hudEditRw: "Edit Value (RW)",
            hudApply: "Write", hudPulse: "Execute", hudCancel: "Cancel", hudFaultActive: "Active Probe Fault",
            hudLimits: "Range", hudNoData: "Waiting for live telemetry...",
            rangeAll: "All", rangeLive: "LIVE", modeMultiAxis: "Multi-Axis", modeLanes: "Lanes",
            trendPause: "Freeze", trendResume: "Live", trendExportPng: "PNG", trendBackLive: "Back to Live",
            trendReplayBadge: "CSV Replay", trendNoSeries: "Select one or more channels to plot",
            trendWaiting: "Waiting for telemetry",
            trendLockTip: "Lock / Auto Y-axis scale", trendSoloTip: "Click: toggle · Shift+Click: Solo",
            dropCsvTitle: "Drop CSV telemetry file for instant replay", dropCsvSub: "Supports Clivet SCADA continuous .csv recordings",
            regFilters: "Filters", regGroup: "Group", traceSearch: "Search traces",
            regSearchPh: "Name, HMI code or address", regAllGroups: "All", regOnlyRw: "RW Only",
            regWriteSuccess: "Written and verified", regWriteFail: "Write rejected", regNoMatch: "No registers match current filter",
            regCountFmt: "{shown} of {total} registers",
            alarmsNoneTitle: "No Active Alarms", alarmsNoneDesc: "All 8 Siemens AR1 diagnostic bitmaps are clear.",
            alarmsActiveFmt: "{n} Active Alarms", alarmsActiveOne: "1 Active Alarm",
            alarmsResetBtn: "Reset Alarms [Reg. 93]", alarmsDemoInject: "Simulate Fault", alarmsDemoClear: "Clear Demo Faults",
            alarmsJumpReg: "Inspect Reg.", alarmsBitmapsTitle: "Diagnostic Bitmap Matrix (8 Words)",
            sevCritical: "Critical", sevProbe: "Probe Fault", sevWarning: "Warning", sevInfo: "Info",
            grp_unit_state: "Unit Status & Regulation", grp_unit_cmd: "Commands & Setpoints (RW)",
            grp_airflow: "Airflow, Dampers & Fans", grp_circuit_1: "Refrigerant Circuit 1 (C1)",
            grp_circuit_2: "Refrigerant Circuit 2 (C2)", grp_hydronic_aux: "Hydronic Recovery & Aux Heat",
            grp_energy_enthalpy: "Power Meter & Enthalpy", grp_multisensor_avg: "Multisensor IAQ (Average)",
            grp_multisensor_zones: "Multisensor IAQ (Zones 1–4)", grp_alarms: "Alarms & Diagnostic Bitmaps",
            enum_off: "OFF", enum_on: "ON", enum_disable: "Disabled", enum_enable: "Enabled",
            enum_eco: "ECO", enum_fan: "FAN", enum_standby: "STANDBY", enum_cool: "COOL", enum_heat: "HEAT",
            enum_free: "Free", enum_active: "Active", enum_onon: "On-On Timer", enum_onoff: "Min Run",
            enum_offon: "Min Off", enum_ko: "Locked (KO)", enum_dfroff: "Normal", enum_dfron: "Defrost",
            enum_idle: "Idle", enum_reset: "Reset", enum_ok: "Normal", enum_alarm: "Alarm"
        },
        it: {
            appTitle: "Siemens AR1 — SCADA Live",
            appSubtitle: "Telemetria in tempo reale",
            navCockpit: "Cockpit", navSynoptic: "Sinottico", navTrend: "Trend & Replay", navRegisters: "Registri", navAlarms: "Allarmi",
            recStart: "REC", recPause: "Pausa", recResume: "Riprendi", recStop: "Stop", recExport: "Esporta CSV", recOpenCsv: "Apri CSV",
            recStartedToast: "Registrazione CSV continua avviata", recStoppedToast: "Registrazione salvata e consolidata",
            recExportedToast: "Telemetria CSV esportata", recEmptyToast: "Nessun campione registrato",
            profileBtn: "Profilo", profileTitle: "Profilo Topologico", modulesTitle: "Moduli Opzionali",
            synopticTitle: "Sinottico P&ID Live", trendTitle: "Trend Multi-Asse Live",
            kpiStandby: "In attesa", hudTrack: "Traccia su Trend", hudUntrack: "Rimuovi da Trend", hudEditRw: "Modifica Valore (RW)",
            hudApply: "Scrivi", hudPulse: "Esegui", hudCancel: "Annulla", hudFaultActive: "Avaria Sonda Attiva",
            hudLimits: "Limiti", hudNoData: "In attesa di telemetria live...",
            rangeAll: "Tutto", rangeLive: "LIVE", modeMultiAxis: "Multi-Asse", modeLanes: "Corsie",
            trendPause: "Congela", trendResume: "Live", trendExportPng: "PNG", trendBackLive: "Torna al Live",
            trendReplayBadge: "Replay CSV", trendNoSeries: "Seleziona almeno un canale da visualizzare",
            trendWaiting: "In attesa di telemetria",
            trendLockTip: "Blocca / Auto scala asse Y", trendSoloTip: "Click: mostra/nascondi · Shift+Click: Solo",
            dropCsvTitle: "Rilascia un file CSV per il replay istantaneo", dropCsvSub: "Supporta registrazioni continue .csv Clivet SCADA",
            regFilters: "Filtri", regGroup: "Gruppo", traceSearch: "Cerca tracce",
            regSearchPh: "Nome, codice HMI o indirizzo", regAllGroups: "Tutti", regOnlyRw: "Solo RW",
            regWriteSuccess: "Scritto e verificato", regWriteFail: "Scrittura rifiutata", regNoMatch: "Nessun registro corrisponde al filtro",
            regCountFmt: "{shown} di {total} registri",
            alarmsNoneTitle: "Nessun Allarme Attivo", alarmsNoneDesc: "Tutte le 8 bitmap diagnostiche Siemens AR1 sono regolari.",
            alarmsActiveFmt: "{n} Allarmi Attivi", alarmsActiveOne: "1 Allarme Attivo",
            alarmsResetBtn: "Reset Allarmi [Reg. 93]", alarmsDemoInject: "Simula Guasto", alarmsDemoClear: "Pulisci Guasti Demo",
            alarmsJumpReg: "Ispeziona Reg.", alarmsBitmapsTitle: "Matrice Bitmap Diagnostiche (8 Word)",
            sevCritical: "Critico", sevProbe: "Avaria Sonda", sevWarning: "Avviso", sevInfo: "Info",
            grp_unit_state: "Stato & Termoregolazione", grp_unit_cmd: "Comandi & Setpoint (RW)",
            grp_airflow: "Aeraulica, Serrande & Portata", grp_circuit_1: "Circuito Frigo 1 (C1)",
            grp_circuit_2: "Circuito Frigo 2 (C2)", grp_hydronic_aux: "Recupero & Integrazione H2O",
            grp_energy_enthalpy: "Energia & Potenza Entalpica", grp_multisensor_avg: "Multisensor IAQ (Media)",
            grp_multisensor_zones: "Multisensor IAQ (Sonde 1–4)", grp_alarms: "Allarmi & Bitmap Diagnostiche",
            enum_off: "OFF", enum_on: "ON", enum_disable: "Disabilitata", enum_enable: "Abilitata",
            enum_eco: "ECO", enum_fan: "FAN", enum_standby: "STANDBY", enum_cool: "FREDDO", enum_heat: "CALDO",
            enum_free: "Libero", enum_active: "Attivo", enum_onon: "Timer On-On", enum_onoff: "Min. Marcia",
            enum_offon: "Min. Sosta", enum_ko: "Blocco KO", enum_dfroff: "Normale", enum_dfron: "Sbrinamento",
            enum_idle: "Pronto", enum_reset: "Reset", enum_ok: "Regolare", enum_alarm: "Allarme"
        },
        de: {
            appTitle: "Siemens AR1 — Live-SCADA", appSubtitle: "Echtzeittelemetrie",
            navCockpit: "Cockpit", navSynoptic: "Synoptik", navTrend: "Trend & Replay", navRegisters: "Register", navAlarms: "Alarme",
            recStart: "REC", recPause: "Pause", recResume: "Fortsetzen", recStop: "Stopp", recExport: "CSV Export", recOpenCsv: "CSV Replay",
            recStartedToast: "Kontinuierliche CSV-Aufzeichnung gestartet", recStoppedToast: "Aufzeichnung gespeichert",
            recExportedToast: "CSV-Telemetrie exportiert", recEmptyToast: "Noch keine Messwerte aufgezeichnet",
            profileBtn: "Profil", profileTitle: "Topologieprofil", modulesTitle: "Optionale Module",
            synopticTitle: "P&ID Live-Synoptik", trendTitle: "Live Mehrachsen-Trend",
            kpiStandby: "Standby", hudTrack: "Im Trend anzeigen", hudUntrack: "Aus Trend entfernen", hudEditRw: "Wert ändern (RW)",
            hudApply: "Schreiben", hudPulse: "Ausführen", hudCancel: "Abbrechen", hudFaultActive: "Aktiver Fühlerfehler",
            hudLimits: "Bereich", hudNoData: "Warte auf Live-Daten...",
            rangeAll: "Alle", rangeLive: "LIVE", modeMultiAxis: "Mehrachsen", modeLanes: "Bahnen",
            trendPause: "Einfrieren", trendResume: "Live", trendExportPng: "PNG", trendBackLive: "Zurück zu Live",
            trendReplayBadge: "CSV Replay", trendNoSeries: "Wählen Sie mindestens einen Kanal",
            trendWaiting: "Warten auf Telemetriedaten",
            trendLockTip: "Y-Achse sperren / Auto", trendSoloTip: "Klick: Ein/Aus · Shift+Klick: Solo",
            dropCsvTitle: "CSV-Datei für sofortiges Replay ablegen", dropCsvSub: "Unterstützt Clivet SCADA .csv-Aufzeichnungen",
            regFilters: "Filter", regGroup: "Gruppe", traceSearch: "Kurven suchen",
            regSearchPh: "Name, HMI-Code oder Adresse", regAllGroups: "Alle", regOnlyRw: "Nur RW",
            regWriteSuccess: "Geschrieben & verifiziert", regWriteFail: "Schreiben abgelehnt", regNoMatch: "Keine passenden Register",
            regCountFmt: "{shown} von {total} Registern",
            alarmsNoneTitle: "Keine aktiven Alarme", alarmsNoneDesc: "Alle 8 Siemens AR1 Diagnose-Bitmaps sind frei.",
            alarmsActiveFmt: "{n} aktive Alarme", alarmsActiveOne: "1 aktiver Alarm",
            alarmsResetBtn: "Alarme rücksetzen [Reg. 93]", alarmsDemoInject: "Fehler simulieren", alarmsDemoClear: "Demo-Fehler löschen",
            alarmsJumpReg: "Register prüfen", alarmsBitmapsTitle: "Diagnose-Bitmap-Matrix (8 Wörter)",
            sevCritical: "Kritisch", sevProbe: "Fühlerfehler", sevWarning: "Warnung", sevInfo: "Info",
            grp_unit_state: "Gerätestatus & Regelung", grp_unit_cmd: "Befehle & Sollwerte (RW)",
            grp_airflow: "Luftführung, Klappen & Lüfter", grp_circuit_1: "Kältekreis 1 (C1)",
            grp_circuit_2: "Kältekreis 2 (C2)", grp_hydronic_aux: "WRG & Zusatzheizung",
            grp_energy_enthalpy: "Leistungsmesser & Enthalpie", grp_multisensor_avg: "Multisensor IAQ (Mittel)",
            grp_multisensor_zones: "Multisensor IAQ (Zonen 1–4)", grp_alarms: "Alarme & Bitmaps",
            enum_off: "AUS", enum_on: "EIN", enum_disable: "Deaktiviert", enum_enable: "Aktiviert",
            enum_eco: "ECO", enum_fan: "LÜFTER", enum_standby: "STANDBY", enum_cool: "KÜHLEN", enum_heat: "HEIZEN",
            enum_free: "Frei", enum_active: "Aktiv", enum_onon: "On-On Timer", enum_onoff: "Min. Laufzeit",
            enum_offon: "Min. Pause", enum_ko: "Sperre KO", enum_dfroff: "Normal", enum_dfron: "Abtauung",
            enum_idle: "Bereit", enum_reset: "Reset", enum_ok: "OK", enum_alarm: "Alarm"
        },
        fr: {
            appTitle: "Siemens AR1 — SCADA Live", appSubtitle: "Télémétrie en temps réel",
            navCockpit: "Cockpit", navSynoptic: "Synoptique", navTrend: "Courbes & Replay", navRegisters: "Registres", navAlarms: "Alarmes",
            recStart: "REC", recPause: "Pause", recResume: "Reprendre", recStop: "Stop", recExport: "Export CSV", recOpenCsv: "Replay CSV",
            recStartedToast: "Enregistrement CSV continu démarré", recStoppedToast: "Enregistrement sauvegardé",
            recExportedToast: "Télémétrie CSV exportée", recEmptyToast: "Aucun échantillon enregistré",
            profileBtn: "Profil", profileTitle: "Profil Topologique", modulesTitle: "Modules Optionnels",
            synopticTitle: "Synoptique P&ID Live", trendTitle: "Courbes Multi-Axes Live",
            kpiStandby: "Veille", hudTrack: "Afficher sur courbe", hudUntrack: "Retirer de la courbe", hudEditRw: "Modifier (RW)",
            hudApply: "Écrire", hudPulse: "Exécuter", hudCancel: "Annuler", hudFaultActive: "Défaut Sonde Actif",
            hudLimits: "Plage", hudNoData: "En attente de données...",
            rangeAll: "Tout", rangeLive: "LIVE", modeMultiAxis: "Multi-Axes", modeLanes: "Pistes",
            trendPause: "Figer", trendResume: "Live", trendExportPng: "PNG", trendBackLive: "Retour Live",
            trendReplayBadge: "Replay CSV", trendNoSeries: "Sélectionnez au moins une voie",
            trendWaiting: "En attente de télémétrie",
            trendLockTip: "Verrouiller / Auto axe Y", trendSoloTip: "Clic : afficher · Maj+Clic : Solo",
            dropCsvTitle: "Déposez un fichier CSV pour relecture", dropCsvSub: "Compatible avec les journaux Clivet SCADA .csv",
            regFilters: "Filtres", regGroup: "Groupe", traceSearch: "Rechercher des courbes",
            regSearchPh: "Nom, code IHM ou adresse", regAllGroups: "Tous", regOnlyRw: "RW seuls",
            regWriteSuccess: "Écrit et vérifié", regWriteFail: "Écriture refusée", regNoMatch: "Aucun registre correspondant",
            regCountFmt: "{shown} sur {total} registres",
            alarmsNoneTitle: "Aucune Alarme Active", alarmsNoneDesc: "Les 8 mots d'alarmes Siemens AR1 sont normaux.",
            alarmsActiveFmt: "{n} Alarmes Actives", alarmsActiveOne: "1 Alarme Active",
            alarmsResetBtn: "Reset Alarmes [Reg. 93]", alarmsDemoInject: "Simuler Défaut", alarmsDemoClear: "Effacer Défauts Démo",
            alarmsJumpReg: "Voir Reg.", alarmsBitmapsTitle: "Matrice Bitmaps Alarmes (8 Mots)",
            sevCritical: "Critique", sevProbe: "Défaut Sonde", sevWarning: "Avertissement", sevInfo: "Info",
            grp_unit_state: "État & Régulation", grp_unit_cmd: "Commandes & Consignes (RW)",
            grp_airflow: "Aéraulique, Registres & Ventil.", grp_circuit_1: "Circuit Frigo 1 (C1)",
            grp_circuit_2: "Circuit Frigo 2 (C2)", grp_hydronic_aux: "Récupération & Appoint",
            grp_energy_enthalpy: "Compteur Électrique & Enthalpie", grp_multisensor_avg: "Multisensor QAI (Moy.)",
            grp_multisensor_zones: "Multisensor QAI (Zones 1–4)", grp_alarms: "Alarmes & Bitmaps",
            enum_off: "ARRÊT", enum_on: "MARCHE", enum_disable: "Désactivé", enum_enable: "Activé",
            enum_eco: "ECO", enum_fan: "VENTIL", enum_standby: "VEILLE", enum_cool: "FROID", enum_heat: "CHAUD",
            enum_free: "Libre", enum_active: "Actif", enum_onon: "Tempo On-On", enum_onoff: "Marche Min.",
            enum_offon: "Arrêt Min.", enum_ko: "Verrou KO", enum_dfroff: "Normal", enum_dfron: "Dégivrage",
            enum_idle: "Prêt", enum_reset: "Reset", enum_ok: "Normal", enum_alarm: "Alarme"
        },
        es: {
            appTitle: "Siemens AR1 — SCADA Live", appSubtitle: "Telemetría en tiempo real",
            navCockpit: "Cockpit", navSynoptic: "Sinóptico", navTrend: "Tendencias y Replay", navRegisters: "Registros", navAlarms: "Alarmas",
            recStart: "REC", recPause: "Pausa", recResume: "Reanudar", recStop: "Stop", recExport: "Exportar CSV", recOpenCsv: "Replay CSV",
            recStartedToast: "Grabación CSV continua iniciada", recStoppedToast: "Grabación guardada",
            recExportedToast: "Telemetría CSV exportada", recEmptyToast: "No hay muestras grabadas",
            profileBtn: "Perfil", profileTitle: "Perfil Topológico", modulesTitle: "Módulos Opcionales",
            synopticTitle: "Sinóptico P&ID Live", trendTitle: "Tendencia Multieje Live",
            kpiStandby: "Espera", hudTrack: "Trazar en Tendencia", hudUntrack: "Quitar de Tendencia", hudEditRw: "Editar Valor (RW)",
            hudApply: "Escribir", hudPulse: "Ejecutar", hudCancel: "Cancelar", hudFaultActive: "Fallo de Sonda Activo",
            hudLimits: "Rango", hudNoData: "Esperando telemetría...",
            rangeAll: "Todo", rangeLive: "LIVE", modeMultiAxis: "Multieje", modeLanes: "Carriles",
            trendPause: "Congelar", trendResume: "Live", trendExportPng: "PNG", trendBackLive: "Volver a Live",
            trendReplayBadge: "Replay CSV", trendNoSeries: "Seleccione al menos un canal",
            trendWaiting: "Esperando telemetría",
            trendLockTip: "Bloquear / Auto eje Y", trendSoloTip: "Clic: alternar · Shift+Clic: Solo",
            dropCsvTitle: "Suelte archivo CSV para replay inmediato", dropCsvSub: "Compatible con registros .csv Clivet SCADA",
            regFilters: "Filtros", regGroup: "Grupo", traceSearch: "Buscar trazas",
            regSearchPh: "Nombre, código HMI o dirección", regAllGroups: "Todos", regOnlyRw: "Solo RW",
            regWriteSuccess: "Escrito y verificado", regWriteFail: "Escritura rechazada", regNoMatch: "Sin registros coincidentes",
            regCountFmt: "{shown} de {total} registros",
            alarmsNoneTitle: "Sin Alarmas Activas", alarmsNoneDesc: "Las 8 palabras de alarma Siemens AR1 están limpias.",
            alarmsActiveFmt: "{n} Alarmas Activas", alarmsActiveOne: "1 Alarma Activa",
            alarmsResetBtn: "Reset Alarmas [Reg. 93]", alarmsDemoInject: "Simular Fallo", alarmsDemoClear: "Limpiar Fallos Demo",
            alarmsJumpReg: "Ver Reg.", alarmsBitmapsTitle: "Matriz de Bitmaps de Alarma (8 Palabras)",
            sevCritical: "Crítico", sevProbe: "Fallo Sonda", sevWarning: "Aviso", sevInfo: "Info",
            grp_unit_state: "Estado y Regulación", grp_unit_cmd: "Comandos y Consignas (RW)",
            grp_airflow: "Flujo de Aire, Compuertas y Vent.", grp_circuit_1: "Circuito Frigo 1 (C1)",
            grp_circuit_2: "Circuito Frigo 2 (C2)", grp_hydronic_aux: "Recuperación y Apoyo H2O",
            grp_energy_enthalpy: "Medidor Eléctrico y Entalpía", grp_multisensor_avg: "Multisensor IAQ (Media)",
            grp_multisensor_zones: "Multisensor IAQ (Zonas 1–4)", grp_alarms: "Alarmas y Bitmaps",
            enum_off: "OFF", enum_on: "ON", enum_disable: "Deshab.", enum_enable: "Habilit.",
            enum_eco: "ECO", enum_fan: "VENT.", enum_standby: "ESPERA", enum_cool: "FRÍO", enum_heat: "CALOR",
            enum_free: "Libre", enum_active: "Activo", enum_onon: "Temp. On-On", enum_onoff: "Marcha Mín.",
            enum_offon: "Paro Mín.", enum_ko: "Bloqueo KO", enum_dfroff: "Normal", enum_dfron: "Desescarche",
            enum_idle: "Listo", enum_reset: "Reset", enum_ok: "Normal", enum_alarm: "Alarma"
        },
        zh: {
            appTitle: "Siemens AR1 — 实时 SCADA", appSubtitle: "实时遥测",
            navCockpit: "驾驶舱", navSynoptic: "工艺图", navTrend: "趋势与回放", navRegisters: "寄存器", navAlarms: "实时报警",
            recStart: "录制", recPause: "暂停", recResume: "继续", recStop: "停止", recExport: "导出 CSV", recOpenCsv: "回放 CSV",
            recStartedToast: "连续 CSV 记录已启动", recStoppedToast: "记录已保存完成",
            recExportedToast: "CSV 遥测已导出", recEmptyToast: "尚未记录任何样本",
            profileBtn: "配置", profileTitle: "拓扑配置", modulesTitle: "可选模块",
            synopticTitle: "P&ID 实时工艺图", trendTitle: "多轴实时趋势",
            kpiStandby: "待机", hudTrack: "加入趋势图", hudUntrack: "移出趋势图", hudEditRw: "修改数值 (RW)",
            hudApply: "写入", hudPulse: "执行", hudCancel: "取消", hudFaultActive: "传感器故障激活",
            hudLimits: "范围", hudNoData: "等待实时遥测数据...",
            rangeAll: "全部", rangeLive: "实时", modeMultiAxis: "多轴", modeLanes: "分轨",
            trendPause: "冻结", trendResume: "实时", trendExportPng: "PNG", trendBackLive: "返回实时",
            trendReplayBadge: "CSV 回放", trendNoSeries: "请选择至少一个通道",
            trendWaiting: "等待遥测数据",
            trendLockTip: "锁定 / 自动 Y 轴", trendSoloTip: "单击切换 · Shift+单击独显",
            dropCsvTitle: "拖放 CSV 遥测文件立即回放", dropCsvSub: "支持 Clivet SCADA 连续 .csv 记录",
            regFilters: "筛选", regGroup: "分组", traceSearch: "搜索曲线",
            regSearchPh: "名称、HMI 代码或地址", regAllGroups: "全部", regOnlyRw: "仅 RW",
            regWriteSuccess: "已写入并校验", regWriteFail: "写入被拒绝", regNoMatch: "无匹配寄存器",
            regCountFmt: "显示 {shown} / 共 {total} 个寄存器",
            alarmsNoneTitle: "无活动报警", alarmsNoneDesc: "所有 8 个 Siemens AR1 诊断位图正常。",
            alarmsActiveFmt: "{n} 个活动报警", alarmsActiveOne: "1 个活动报警",
            alarmsResetBtn: "复位报警 [Reg. 93]", alarmsDemoInject: "模拟故障", alarmsDemoClear: "清除演示故障",
            alarmsJumpReg: "查看寄存器", alarmsBitmapsTitle: "诊断位图矩阵 (8 字)",
            sevCritical: "严重", sevProbe: "探头故障", sevWarning: "警告", sevInfo: "提示",
            grp_unit_state: "机组状态与调节", grp_unit_cmd: "指令与设定值 (RW)",
            grp_airflow: "风路、风阀与风机", grp_circuit_1: "制冷回路 1 (C1)",
            grp_circuit_2: "制冷回路 2 (C2)", grp_hydronic_aux: "水热回收与辅助加热",
            grp_energy_enthalpy: "电表与焓差功率", grp_multisensor_avg: "多合一传感器 IAQ (均值)",
            grp_multisensor_zones: "多合一传感器 (区域 1–4)", grp_alarms: "报警与诊断位图",
            enum_off: "关", enum_on: "开", enum_disable: "禁用", enum_enable: "启用",
            enum_eco: "节能", enum_fan: "送风", enum_standby: "待机", enum_cool: "制冷", enum_heat: "制热",
            enum_free: "空闲", enum_active: "运行", enum_onon: "启停延时", enum_onoff: "最短运行",
            enum_offon: "最短停机", enum_ko: "故障锁定", enum_dfroff: "正常", enum_dfron: "除霜中",
            enum_idle: "就绪", enum_reset: "复位", enum_ok: "正常", enum_alarm: "报警"
        },
        pt: {
            appTitle: "Siemens AR1 — SCADA Live", appSubtitle: "Telemetria em tempo real",
            navCockpit: "Cockpit", navSynoptic: "Sinótico", navTrend: "Tendências & Replay", navRegisters: "Registos", navAlarms: "Alarmes",
            recStart: "REC", recPause: "Pausa", recResume: "Retomar", recStop: "Parar", recExport: "Exportar CSV", recOpenCsv: "Replay CSV",
            recStartedToast: "Gravação CSV contínua iniciada", recStoppedToast: "Gravação guardada",
            recExportedToast: "Telemetria CSV exportada", recEmptyToast: "Nenhuma amostra gravada",
            profileBtn: "Perfil", profileTitle: "Perfil Topológico", modulesTitle: "Módulos Opcionais",
            synopticTitle: "Sinótico P&ID Live", trendTitle: "Tendência Multieixo Live",
            kpiStandby: "Standby", hudTrack: "Ver na Tendência", hudUntrack: "Remover da Tendência", hudEditRw: "Editar Valor (RW)",
            hudApply: "Gravar", hudPulse: "Executar", hudCancel: "Cancelar", hudFaultActive: "Avaria de Sonda Ativa",
            hudLimits: "Limites", hudNoData: "A aguardar telemetria...",
            rangeAll: "Tudo", rangeLive: "LIVE", modeMultiAxis: "Multieixo", modeLanes: "Pistas",
            trendPause: "Congelar", trendResume: "Live", trendExportPng: "PNG", trendBackLive: "Voltar ao Live",
            trendReplayBadge: "Replay CSV", trendNoSeries: "Selecione pelo menos um canal",
            trendWaiting: "A aguardar telemetria",
            trendLockTip: "Bloquear / Auto eixo Y", trendSoloTip: "Clique: alternar · Shift+Clique: Solo",
            dropCsvTitle: "Largue ficheiro CSV para replay imediato", dropCsvSub: "Suporta registos contínuos .csv Clivet SCADA",
            regFilters: "Filtros", regGroup: "Grupo", traceSearch: "Pesquisar curvas",
            regSearchPh: "Nome, código HMI ou endereço", regAllGroups: "Todos", regOnlyRw: "Só RW",
            regWriteSuccess: "Gravado e verificado", regWriteFail: "Escrita rejeitada", regNoMatch: "Sem registos correspondentes",
            regCountFmt: "{shown} de {total} registos",
            alarmsNoneTitle: "Sem Alarmes Ativos", alarmsNoneDesc: "Todos os 8 mapas de alarme Siemens AR1 estão normais.",
            alarmsActiveFmt: "{n} Alarmes Ativos", alarmsActiveOne: "1 Alarme Ativo",
            alarmsResetBtn: "Reset Alarmes [Reg. 93]", alarmsDemoInject: "Simular Avaria", alarmsDemoClear: "Limpar Avarias Demo",
            alarmsJumpReg: "Ver Reg.", alarmsBitmapsTitle: "Matriz de Bitmaps (8 Palavras)",
            sevCritical: "Crítico", sevProbe: "Avaria Sonda", sevWarning: "Aviso", sevInfo: "Info",
            grp_unit_state: "Estado e Regulação", grp_unit_cmd: "Comandos e Setpoints (RW)",
            grp_airflow: "Fluxo de Ar e Ventiladores", grp_circuit_1: "Circuito Frigo 1 (C1)",
            grp_circuit_2: "Circuito Frigo 2 (C2)", grp_hydronic_aux: "Recuperação e Apoio H2O",
            grp_energy_enthalpy: "Medidor Elétrico e Entalpia", grp_multisensor_avg: "Multisensor IAQ (Média)",
            grp_multisensor_zones: "Multisensor IAQ (Zonas 1–4)", grp_alarms: "Alarmes e Bitmaps",
            enum_off: "OFF", enum_on: "ON", enum_disable: "Desat.", enum_enable: "Ativ.",
            enum_eco: "ECO", enum_fan: "VENT.", enum_standby: "STANDBY", enum_cool: "FRIO", enum_heat: "CALOR",
            enum_free: "Livre", enum_active: "Ativo", enum_onon: "Timer On-On", enum_onoff: "Mín. Marcha",
            enum_offon: "Mín. Pausa", enum_ko: "Bloqueado KO", enum_dfroff: "Normal", enum_dfron: "Descongel.",
            enum_idle: "Pronto", enum_reset: "Reset", enum_ok: "Normal", enum_alarm: "Alarme"
        },
        ru: {
            appTitle: "Siemens AR1 — SCADA Live", appSubtitle: "Телеметрия в реальном времени",
            navCockpit: "Кокпит", navSynoptic: "Мнемосхема", navTrend: "Тренды и Повтор", navRegisters: "Регистры", navAlarms: "Аварии",
            recStart: "ЗАП", recPause: "Пауза", recResume: "Продолж.", recStop: "Стоп", recExport: "Экспорт CSV", recOpenCsv: "Повтор CSV",
            recStartedToast: "Непрерывная запись CSV запущена", recStoppedToast: "Запись сохранена",
            recExportedToast: "CSV телеметрия экспортирована", recEmptyToast: "Нет записанных точек",
            profileBtn: "Профиль", profileTitle: "Профиль топологии", modulesTitle: "Дополнительные модули",
            synopticTitle: "Живая мнемосхема P&ID", trendTitle: "Многоосевой тренд Live",
            kpiStandby: "Ожидание", hudTrack: "На график", hudUntrack: "Убрать с графика", hudEditRw: "Изменить (RW)",
            hudApply: "Записать", hudPulse: "Выполнить", hudCancel: "Отмена", hudFaultActive: "Активен отказ датчика",
            hudLimits: "Диапазон", hudNoData: "Ожидание телеметрии...",
            rangeAll: "Все", rangeLive: "LIVE", modeMultiAxis: "Мультиось", modeLanes: "Дорожки",
            trendPause: "Пауза", trendResume: "Live", trendExportPng: "PNG", trendBackLive: "К Live",
            trendReplayBadge: "Повтор CSV", trendNoSeries: "Выберите хотя бы один канал",
            trendWaiting: "Ожидание телеметрии",
            trendLockTip: "Блок / Авто шкала Y", trendSoloTip: "Клик: вкл/выкл · Shift+Клик: Соло",
            dropCsvTitle: "Перетащите CSV для мгновенного повтора", dropCsvSub: "Поддерживаются непрерывные .csv логи Clivet SCADA",
            regFilters: "Фильтры", regGroup: "Группа", traceSearch: "Найти кривую",
            regSearchPh: "Имя, код HMI или адрес", regAllGroups: "Все", regOnlyRw: "Только RW",
            regWriteSuccess: "Записано и проверено", regWriteFail: "Ошибка записи", regNoMatch: "Регистры не найдены",
            regCountFmt: "{shown} из {total} регистров",
            alarmsNoneTitle: "Активных аварий нет", alarmsNoneDesc: "Все 8 диагностических слов Siemens AR1 чисты.",
            alarmsActiveFmt: "Активных аварий: {n}", alarmsActiveOne: "1 активная авария",
            alarmsResetBtn: "Сброс аварий [Reg. 93]", alarmsDemoInject: "Имитировать аварию", alarmsDemoClear: "Сбросить демо-аварии",
            alarmsJumpReg: "К регистру", alarmsBitmapsTitle: "Матрица битов аварий (8 слов)",
            sevCritical: "Критическая", sevProbe: "Отказ датчика", sevWarning: "Предупр.", sevInfo: "Инфо",
            grp_unit_state: "Состояние и регулирование", grp_unit_cmd: "Команды и уставки (RW)",
            grp_airflow: "Воздухопоток и вентиляторы", grp_circuit_1: "Контур 1 (C1)",
            grp_circuit_2: "Контур 2 (C2)", grp_hydronic_aux: "Рекуперация и догрев",
            grp_energy_enthalpy: "Электросчетчик и энтальпия", grp_multisensor_avg: "Multisensor IAQ (Сред.)",
            grp_multisensor_zones: "Multisensor IAQ (Зоны 1–4)", grp_alarms: "Аварии и битовые маски",
            enum_off: "ВЫКЛ", enum_on: "ВКЛ", enum_disable: "Откл.", enum_enable: "Вкл.",
            enum_eco: "ЭКО", enum_fan: "ВЕНТ", enum_standby: "ОЖИД.", enum_cool: "ОХЛ.", enum_heat: "НАГР.",
            enum_free: "Свободен", enum_active: "Работа", enum_onon: "Таймер пуска", enum_onoff: "Мин. работа",
            enum_offon: "Мин. пауза", enum_ko: "Блок KO", enum_dfroff: "Норма", enum_dfron: "Оттайка",
            enum_idle: "Готов", enum_reset: "Сброс", enum_ok: "Норма", enum_alarm: "Авария"
        },
        ja: {
            appTitle: "Siemens AR1 — ライブ SCADA", appSubtitle: "リアルタイムテレメトリ",
            navCockpit: "コックピット", navSynoptic: "系統図", navTrend: "トレンド・再生", navRegisters: "レジスタ", navAlarms: "アラーム",
            recStart: "記録", recPause: "一時停止", recResume: "再開", recStop: "停止", recExport: "CSV 出力", recOpenCsv: "CSV 再生",
            recStartedToast: "連続 CSV 記録を開始しました", recStoppedToast: "記録を保存しました",
            recExportedToast: "CSV テレメトリを出力しました", recEmptyToast: "記録データがありません",
            profileBtn: "構成", profileTitle: "構成プロファイル", modulesTitle: "オプションモジュール",
            synopticTitle: "P&ID ライブ系統図", trendTitle: "ライブ多軸トレンド",
            kpiStandby: "待機中", hudTrack: "トレンドに追加", hudUntrack: "トレンドから除外", hudEditRw: "値を編集 (RW)",
            hudApply: "書込", hudPulse: "実行", hudCancel: "キャンセル", hudFaultActive: "センサー異常発生中",
            hudLimits: "範囲", hudNoData: "テレメトリ待機中...",
            rangeAll: "すべて", rangeLive: "LIVE", modeMultiAxis: "多軸", modeLanes: "レーン",
            trendPause: "一時停止", trendResume: "Live", trendExportPng: "PNG", trendBackLive: "ライブへ戻る",
            trendReplayBadge: "CSV 再生", trendNoSeries: "表示するチャンネルを選択してください",
            trendWaiting: "テレメトリ待機中",
            trendLockTip: "Y 軸ロック / 自動", trendSoloTip: "クリック: 切替 · Shift+クリック: 単独表示",
            dropCsvTitle: "CSV ファイルをドロップして再生", dropCsvSub: "Clivet SCADA .csv 記録に対応",
            regFilters: "フィルタ", regGroup: "グループ", traceSearch: "トレースを検索",
            regSearchPh: "名前、HMI コード、アドレス", regAllGroups: "すべて", regOnlyRw: "RW のみ",
            regWriteSuccess: "書込・検証完了", regWriteFail: "書込失敗", regNoMatch: "一致するレジスタなし",
            regCountFmt: "{total} 件中 {shown} 件",
            alarmsNoneTitle: "アクティブなアラームなし", alarmsNoneDesc: "Siemens AR1 の 8 診断ビットマップは正常です。",
            alarmsActiveFmt: "{n} 件のアラーム", alarmsActiveOne: "1 件のアラーム",
            alarmsResetBtn: "アラームリセット [Reg. 93]", alarmsDemoInject: "異常シミュレーション", alarmsDemoClear: "デモ異常クリア",
            alarmsJumpReg: "レジスタ表示", alarmsBitmapsTitle: "診断ビットマップ行列 (8 ワード)",
            sevCritical: "重大", sevProbe: "センサー異常", sevWarning: "警告", sevInfo: "情報",
            grp_unit_state: "運転状態・制御", grp_unit_cmd: "コマンド・設定値 (RW)",
            grp_airflow: "風量・ダンパー・ファン", grp_circuit_1: "冷媒回路 1 (C1)",
            grp_circuit_2: "冷媒回路 2 (C2)", grp_hydronic_aux: "熱回収・補助加熱",
            grp_energy_enthalpy: "電力計・エンタルピ", grp_multisensor_avg: "マルチセンサー (平均)",
            grp_multisensor_zones: "マルチセンサー (1–4)", grp_alarms: "アラーム・ビットマップ",
            enum_off: "OFF", enum_on: "ON", enum_disable: "無効", enum_enable: "有効",
            enum_eco: "ECO", enum_fan: "送風", enum_standby: "待機", enum_cool: "冷房", enum_heat: "暖房",
            enum_free: "待機", enum_active: "運転中", enum_onon: "起動間隔", enum_onoff: "最短運転",
            enum_offon: "最短停止", enum_ko: "異常停止", enum_dfroff: "通常", enum_dfron: "除霜中",
            enum_idle: "待機", enum_reset: "リセット", enum_ok: "正常", enum_alarm: "異常"
        },
        ko: {
            appTitle: "Siemens AR1 — 라이브 SCADA", appSubtitle: "실시간 텔레메트리",
            navCockpit: "콕핏", navSynoptic: "계통도", navTrend: "트렌드 & 재생", navRegisters: "레지스터", navAlarms: "알람",
            recStart: "기록", recPause: "일시정지", recResume: "재개", recStop: "중지", recExport: "CSV 내보내기", recOpenCsv: "CSV 재생",
            recStartedToast: "연속 CSV 기록 시작됨", recStoppedToast: "기록 저장 완료",
            recExportedToast: "CSV 텔레메트리 내보냄", recEmptyToast: "기록된 샘플이 없습니다",
            profileBtn: "프로필", profileTitle: "구성 프로필", modulesTitle: "선택 모듈",
            synopticTitle: "P&ID 실시간 계통도", trendTitle: "실시간 다축 트렌드",
            kpiStandby: "대기", hudTrack: "트렌드에 표시", hudUntrack: "트렌드에서 제거", hudEditRw: "값 편집 (RW)",
            hudApply: "쓰기", hudPulse: "실행", hudCancel: "취소", hudFaultActive: "센서 오류 활성",
            hudLimits: "범위", hudNoData: "실시간 데이터 대기 중...",
            rangeAll: "전체", rangeLive: "LIVE", modeMultiAxis: "다축", modeLanes: "레인",
            trendPause: "고정", trendResume: "실시간", trendExportPng: "PNG", trendBackLive: "실시간 복귀",
            trendReplayBadge: "CSV 재생", trendNoSeries: "표시할 채널을 선택하세요",
            trendWaiting: "텔레메트리 대기 중",
            trendLockTip: "Y축 잠금 / 자동", trendSoloTip: "클릭: 토글 · Shift+클릭: 단독",
            dropCsvTitle: "즉시 재생할 CSV 파일 놓기", dropCsvSub: "Clivet SCADA 연속 .csv 기록 지원",
            regFilters: "필터", regGroup: "그룹", traceSearch: "트레이스 검색",
            regSearchPh: "이름, HMI 코드 또는 주소", regAllGroups: "전체", regOnlyRw: "RW만",
            regWriteSuccess: "쓰기 및 검증 완료", regWriteFail: "쓰기 거부됨", regNoMatch: "일치하는 레지스터 없음",
            regCountFmt: "전체 {total}개 중 {shown}개",
            alarmsNoneTitle: "활성 알람 없음", alarmsNoneDesc: "8개 Siemens AR1 진단 비트맵이 모두 정상입니다.",
            alarmsActiveFmt: "활성 알람 {n}개", alarmsActiveOne: "활성 알람 1개",
            alarmsResetBtn: "알람 리셋 [Reg. 93]", alarmsDemoInject: "오류 시뮬레이션", alarmsDemoClear: "데모 오류 지우기",
            alarmsJumpReg: "레지스터 보기", alarmsBitmapsTitle: "진단 비트맵 매트릭스 (8워드)",
            sevCritical: "심각", sevProbe: "센서 오류", sevWarning: "경고", sevInfo: "정보",
            grp_unit_state: "상태 및 제어", grp_unit_cmd: "명령 및 설정값 (RW)",
            grp_airflow: "풍량, 댐퍼 및 팬", grp_circuit_1: "냉매 회로 1 (C1)",
            grp_circuit_2: "냉매 회로 2 (C2)", grp_hydronic_aux: "열회수 및 보조 가열",
            grp_energy_enthalpy: "전력계 및 엔탈피", grp_multisensor_avg: "멀티센서 IAQ (평균)",
            grp_multisensor_zones: "멀티센서 IAQ (1–4)", grp_alarms: "알람 및 비트맵",
            enum_off: "OFF", enum_on: "ON", enum_disable: "비활성", enum_enable: "활성",
            enum_eco: "ECO", enum_fan: "송풍", enum_standby: "대기", enum_cool: "냉방", enum_heat: "난방",
            enum_free: "대기", enum_active: "운전", enum_onon: "재기동 대기", enum_onoff: "최소 운전",
            enum_offon: "최소 정지", enum_ko: "고장 잠금", enum_dfroff: "정상", enum_dfron: "제상",
            enum_idle: "대기", enum_reset: "리셋", enum_ok: "정상", enum_alarm: "알람"
        },
        tr: {
            appTitle: "Siemens AR1 — Canlı SCADA", appSubtitle: "Gerçek zamanlı telemetri",
            navCockpit: "Kokpit", navSynoptic: "Sinoptik", navTrend: "Trend & Oynat", navRegisters: "Kayıtlar", navAlarms: "Alarmlar",
            recStart: "KAYIT", recPause: "Duraklat", recResume: "Devam", recStop: "Dur", recExport: "CSV Aktar", recOpenCsv: "CSV Oynat",
            recStartedToast: "Sürekli CSV kaydı başlatıldı", recStoppedToast: "Kayıt tamamlandı",
            recExportedToast: "CSV telemetri dışa aktarıldı", recEmptyToast: "Henüz örnek kaydedilmedi",
            profileBtn: "Profil", profileTitle: "Topoloji Profili", modulesTitle: "Opsiyonel Modüller",
            synopticTitle: "Canlı P&ID Sinoptik", trendTitle: "Canlı Çok Eksenli Trend",
            kpiStandby: "Bekleme", hudTrack: "Trendde Göster", hudUntrack: "Trendden Kaldır", hudEditRw: "Değeri Düzenle (RW)",
            hudApply: "Yaz", hudPulse: "Çalıştır", hudCancel: "İptal", hudFaultActive: "Sensör Arızası Aktif",
            hudLimits: "Aralık", hudNoData: "Canlı telemetri bekleniyor...",
            rangeAll: "Tümü", rangeLive: "CANLI", modeMultiAxis: "Çok Eksen", modeLanes: "Şeritler",
            trendPause: "Dondur", trendResume: "Canlı", trendExportPng: "PNG", trendBackLive: "Canlıya Dön",
            trendReplayBadge: "CSV Oynatma", trendNoSeries: "En az bir kanal seçin",
            trendWaiting: "Telemetri bekleniyor",
            trendLockTip: "Y eksenini kilitle / Oto", trendSoloTip: "Tık: aç/kapa · Shift+Tık: Tek",
            dropCsvTitle: "Anında oynatma için CSV dosyası bırakın", dropCsvSub: "Clivet SCADA .csv kayıtlarını destekler",
            regFilters: "Filtreler", regGroup: "Grup", traceSearch: "Eğrileri ara",
            regSearchPh: "Ad, HMI kodu veya adres", regAllGroups: "Tümü", regOnlyRw: "Sadece RW",
            regWriteSuccess: "Yazıldı ve doğrulandı", regWriteFail: "Yazma reddedildi", regNoMatch: "Eşleşen kayıt yok",
            regCountFmt: "{total} kayıttan {shown} tanesi",
            alarmsNoneTitle: "Aktif Alarm Yok", alarmsNoneDesc: "Tüm 8 Siemens AR1 tanılama bit haritası temiz.",
            alarmsActiveFmt: "{n} Aktif Alarm", alarmsActiveOne: "1 Aktif Alarm",
            alarmsResetBtn: "Alarmları Sıfırla [Reg. 93]", alarmsDemoInject: "Arıza Simüle Et", alarmsDemoClear: "Demo Arızaları Temizle",
            alarmsJumpReg: "Kayda Git", alarmsBitmapsTitle: "Tanılama Bit Haritası Matrisi (8 Kelime)",
            sevCritical: "Kritik", sevProbe: "Sensör Arızası", sevWarning: "Uyarı", sevInfo: "Bilgi",
            grp_unit_state: "Ünite Durumu & Kontrol", grp_unit_cmd: "Komutlar & Ayarlar (RW)",
            grp_airflow: "Hava Akışı, Damper & Fanlar", grp_circuit_1: "Soğutma Devresi 1 (C1)",
            grp_circuit_2: "Soğutma Devresi 2 (C2)", grp_hydronic_aux: "Isı Geri Kazanım & Destek",
            grp_energy_enthalpy: "Elektrik Ölçer & Entalpi", grp_multisensor_avg: "Multisensor IAQ (Ort.)",
            grp_multisensor_zones: "Multisensor IAQ (1–4)", grp_alarms: "Alarmlar & Bit Haritaları",
            enum_off: "KAPALI", enum_on: "AÇIK", enum_disable: "Pasif", enum_enable: "Aktif",
            enum_eco: "ECO", enum_fan: "FAN", enum_standby: "BEKLEME", enum_cool: "SOĞUTMA", enum_heat: "ISITMA",
            enum_free: "Boşta", enum_active: "Aktif", enum_onon: "On-On Süresi", enum_onoff: "Min. Çalışma",
            enum_offon: "Min. Durma", enum_ko: "Kilitli KO", enum_dfroff: "Normal", enum_dfron: "Defrost",
            enum_idle: "Hazır", enum_reset: "Sıfırla", enum_ok: "Normal", enum_alarm: "Alarm"
        },
        pl: {
            appTitle: "Siemens AR1 — SCADA Live", appSubtitle: "Telemetria w czasie rzeczywistym",
            navCockpit: "Kokpit", navSynoptic: "Synoptyka", navTrend: "Trendy i Replay", navRegisters: "Rejestry", navAlarms: "Alarmy",
            recStart: "REC", recPause: "Pauza", recResume: "Wznów", recStop: "Stop", recExport: "Eksport CSV", recOpenCsv: "Replay CSV",
            recStartedToast: "Rozpoczęto ciągły zapis CSV", recStoppedToast: "Zapis zakończony",
            recExportedToast: "Wyeksportowano telemetrię CSV", recEmptyToast: "Brak zapisanych próbek",
            profileBtn: "Profil", profileTitle: "Profil topologii", modulesTitle: "Moduły opcjonalne",
            synopticTitle: "Synoptyka P&ID Live", trendTitle: "Trend wieloosiowy Live",
            kpiStandby: "Czuwanie", hudTrack: "Pokaż na wykresie", hudUntrack: "Usuń z wykresu", hudEditRw: "Edytuj (RW)",
            hudApply: "Zapisz", hudPulse: "Wykonaj", hudCancel: "Anuluj", hudFaultActive: "Aktywna awaria czujnika",
            hudLimits: "Zakres", hudNoData: "Oczekiwanie na telemetrię...",
            rangeAll: "Wszystko", rangeLive: "LIVE", modeMultiAxis: "Wieloosiowy", modeLanes: "Tory",
            trendPause: "Zatrzymaj", trendResume: "Live", trendExportPng: "PNG", trendBackLive: "Wróć do Live",
            trendReplayBadge: "Replay CSV", trendNoSeries: "Wybierz co najmniej jeden kanał",
            trendWaiting: "Oczekiwanie na telemetrię",
            trendLockTip: "Zablokuj / Auto oś Y", trendSoloTip: "Klik: przełącz · Shift+Klik: Solo",
            dropCsvTitle: "Upuść plik CSV do natychmiastowego odtworzenia", dropCsvSub: "Obsługuje ciągłe logi .csv Clivet SCADA",
            regFilters: "Filtry", regGroup: "Grupa", traceSearch: "Szukaj przebiegów",
            regSearchPh: "Nazwa, kod HMI lub adres", regAllGroups: "Wszystkie", regOnlyRw: "Tylko RW",
            regWriteSuccess: "Zapisano i zweryfikowano", regWriteFail: "Zapis odrzucony", regNoMatch: "Brak pasujących rejestrów",
            regCountFmt: "{shown} z {total} rejestrów",
            alarmsNoneTitle: "Brak aktywnych alarmów", alarmsNoneDesc: "Wszystkie 8 map bitowych Siemens AR1 są czyste.",
            alarmsActiveFmt: "Aktywne alarmy: {n}", alarmsActiveOne: "1 aktywny alarm",
            alarmsResetBtn: "Reset alarmów [Reg. 93]", alarmsDemoInject: "Symuluj awarię", alarmsDemoClear: "Wyczyść awarie Demo",
            alarmsJumpReg: "Zobacz rej.", alarmsBitmapsTitle: "Macierz map bitowych (8 słów)",
            sevCritical: "Krytyczny", sevProbe: "Awaria czujnika", sevWarning: "Ostrzeżenie", sevInfo: "Info",
            grp_unit_state: "Stan i regulacja", grp_unit_cmd: "Komendy i nastawy (RW)",
            grp_airflow: "Powietrze, przepustnice i went.", grp_circuit_1: "Obieg chłodniczy 1 (C1)",
            grp_circuit_2: "Obieg chłodniczy 2 (C2)", grp_hydronic_aux: "Odzysk i dogrzewanie H2O",
            grp_energy_enthalpy: "Licznik energii i entalpia", grp_multisensor_avg: "Multisensor IAQ (Śred.)",
            grp_multisensor_zones: "Multisensor IAQ (Strefy 1–4)", grp_alarms: "Alarmy i mapy bitowe",
            enum_off: "WYŁ", enum_on: "WŁ", enum_disable: "Wył.", enum_enable: "Wł.",
            enum_eco: "ECO", enum_fan: "WENT", enum_standby: "CZUWANIE", enum_cool: "CHŁODZ.", enum_heat: "GRZANIE",
            enum_free: "Wolny", enum_active: "Aktywny", enum_onon: "Timer On-On", enum_onoff: "Min. praca",
            enum_offon: "Min. postój", enum_ko: "Blokada KO", enum_dfroff: "Norma", enum_dfron: "Odszranianie",
            enum_idle: "Gotowy", enum_reset: "Reset", enum_ok: "Norma", enum_alarm: "Alarm"
        },
        nl: {
            appTitle: "Siemens AR1 — Live SCADA", appSubtitle: "Realtime telemetrie",
            navCockpit: "Cockpit", navSynoptic: "Synoptiek", navTrend: "Trends & Replay", navRegisters: "Registers", navAlarms: "Alarmen",
            recStart: "REC", recPause: "Pauze", recResume: "Hervat", recStop: "Stop", recExport: "Exporteer CSV", recOpenCsv: "Replay CSV",
            recStartedToast: "Continue CSV-opname gestart", recStoppedToast: "Opname opgeslagen",
            recExportedToast: "CSV-telemetrie geëxporteerd", recEmptyToast: "Nog geen monsters opgenomen",
            profileBtn: "Profiel", profileTitle: "Topologieprofiel", modulesTitle: "Optionele modules",
            synopticTitle: "Live P&ID Synoptiek", trendTitle: "Live Meerassige Trend",
            kpiStandby: "Stand-by", hudTrack: "Toon in Trend", hudUntrack: "Verwijder uit Trend", hudEditRw: "Waarde wijzigen (RW)",
            hudApply: "Schrijven", hudPulse: "Uitvoeren", hudCancel: "Annuleren", hudFaultActive: "Actieve sensorstoring",
            hudLimits: "Bereik", hudNoData: "Wachten op live telemetrie...",
            rangeAll: "Alles", rangeLive: "LIVE", modeMultiAxis: "Meerassig", modeLanes: "Banen",
            trendPause: "Bevriezen", trendResume: "Live", trendExportPng: "PNG", trendBackLive: "Terug naar Live",
            trendReplayBadge: "CSV Replay", trendNoSeries: "Selecteer minimaal één kanaal",
            trendWaiting: "Wachten op telemetrie",
            trendLockTip: "Y-as vergrendelen / Auto", trendSoloTip: "Klik: wisselen · Shift+Klik: Solo",
            dropCsvTitle: "Sleep CSV-bestand voor directe weergave", dropCsvSub: "Ondersteunt Clivet SCADA .csv-opnamen",
            regFilters: "Filters", regGroup: "Groep", traceSearch: "Zoek curves",
            regSearchPh: "Naam, HMI-code of adres", regAllGroups: "Alle", regOnlyRw: "Alleen RW",
            regWriteSuccess: "Geschreven en geverifieerd", regWriteFail: "Schrijven geweigerd", regNoMatch: "Geen overeenkomende registers",
            regCountFmt: "{shown} van {total} registers",
            alarmsNoneTitle: "Geen actieve alarmen", alarmsNoneDesc: "Alle 8 Siemens AR1 diagnose-bitmaps zijn vrij.",
            alarmsActiveFmt: "{n} actieve alarmen", alarmsActiveOne: "1 actief alarm",
            alarmsResetBtn: "Alarmen resetten [Reg. 93]", alarmsDemoInject: "Storing simuleren", alarmsDemoClear: "Demo-storingen wissen",
            alarmsJumpReg: "Bekijk reg.", alarmsBitmapsTitle: "Diagnose-bitmapmatrix (8 woorden)",
            sevCritical: "Kritiek", sevProbe: "Sensorstoring", sevWarning: "Waarschuwing", sevInfo: "Info",
            grp_unit_state: "Unitstatus & Regeling", grp_unit_cmd: "Opdrachten & Setpoints (RW)",
            grp_airflow: "Luchtstroom, Kleppen & Vent.", grp_circuit_1: "Koelcircuit 1 (C1)",
            grp_circuit_2: "Koelcircuit 2 (C2)", grp_hydronic_aux: "WTW & Naverwarming H2O",
            grp_energy_enthalpy: "Energiemeter & Enthalpie", grp_multisensor_avg: "Multisensor IAQ (Gem.)",
            grp_multisensor_zones: "Multisensor IAQ (Zones 1–4)", grp_alarms: "Alarmen & Bitmaps",
            enum_off: "UIT", enum_on: "AAN", enum_disable: "Uit", enum_enable: "Aan",
            enum_eco: "ECO", enum_fan: "VENT", enum_standby: "STANDBY", enum_cool: "KOELEN", enum_heat: "VERWARMEN",
            enum_free: "Vrij", enum_active: "Actief", enum_onon: "On-On Timer", enum_onoff: "Min. Looptijd",
            enum_offon: "Min. Rust", enum_ko: "Blokkering KO", enum_dfroff: "Normaal", enum_dfron: "Ontdooien",
            enum_idle: "Gereed", enum_reset: "Reset", enum_ok: "Normaal", enum_alarm: "Alarm"
        },
        sv: {
            appTitle: "Siemens AR1 — Live SCADA", appSubtitle: "Realtidstelemetri",
            navCockpit: "Cockpit", navSynoptic: "Synoptik", navTrend: "Trend & Replay", navRegisters: "Register", navAlarms: "Larm",
            recStart: "REC", recPause: "Paus", recResume: "Fortsätt", recStop: "Stopp", recExport: "Exportera CSV", recOpenCsv: "Spela CSV",
            recStartedToast: "Kontinuerlig CSV-inspelning startad", recStoppedToast: "Inspelning sparad",
            recExportedToast: "CSV-telemetri exporterad", recEmptyToast: "Inga mätvärden inspelade",
            profileBtn: "Profil", profileTitle: "Topologiprofil", modulesTitle: "Tillvalsmoduler",
            synopticTitle: "Live P&ID Synoptik", trendTitle: "Live Fleraxlig Trend",
            kpiStandby: "Standby", hudTrack: "Visa i Trend", hudUntrack: "Ta bort från Trend", hudEditRw: "Ändra värde (RW)",
            hudApply: "Skriv", hudPulse: "Kör", hudCancel: "Avbryt", hudFaultActive: "Aktivt givarfel",
            hudLimits: "Område", hudNoData: "Väntar på live-data...",
            rangeAll: "Alla", rangeLive: "LIVE", modeMultiAxis: "Fleraxlig", modeLanes: "Banor",
            trendPause: "Frys", trendResume: "Live", trendExportPng: "PNG", trendBackLive: "Tillbaka till Live",
            trendReplayBadge: "CSV Replay", trendNoSeries: "Välj minst en kanal",
            trendWaiting: "Väntar på telemetri",
            trendLockTip: "Lås / Auto Y-axel", trendSoloTip: "Klick: växla · Shift+Klick: Solo",
            dropCsvTitle: "Släpp CSV-fil för direkt uppspelning", dropCsvSub: "Stöder Clivet SCADA .csv-loggar",
            regFilters: "Filter", regGroup: "Grupp", traceSearch: "Sök kurvor",
            regSearchPh: "Namn, HMI-kod eller adress", regAllGroups: "Alla", regOnlyRw: "Endast RW",
            regWriteSuccess: "Skrivet och verifierat", regWriteFail: "Skrivning nekad", regNoMatch: "Inga matchande register",
            regCountFmt: "{shown} av {total} register",
            alarmsNoneTitle: "Inga aktiva larm", alarmsNoneDesc: "Alla 8 Siemens AR1 diagnostikbitmappar är normala.",
            alarmsActiveFmt: "{n} aktiva larm", alarmsActiveOne: "1 aktivt larm",
            alarmsResetBtn: "Återställ larm [Reg. 93]", alarmsDemoInject: "Simulera fel", alarmsDemoClear: "Rensa demofel",
            alarmsJumpReg: "Visa reg.", alarmsBitmapsTitle: "Diagnostikbitmappmatris (8 ord)",
            sevCritical: "Kritisk", sevProbe: "Givarfel", sevWarning: "Varning", sevInfo: "Info",
            grp_unit_state: "Enhetsstatus & Reglering", grp_unit_cmd: "Kommandon & Börvärden (RW)",
            grp_airflow: "Luftflöde, Spjäll & Fläktar", grp_circuit_1: "Kylkrets 1 (C1)",
            grp_circuit_2: "Kylkrets 2 (C2)", grp_hydronic_aux: "Återvinning & Tillskott",
            grp_energy_enthalpy: "Elmätare & Entalpi", grp_multisensor_avg: "Multisensor IAQ (Medel)",
            grp_multisensor_zones: "Multisensor IAQ (Zon 1–4)", grp_alarms: "Larm & Bitmappar",
            enum_off: "AV", enum_on: "PÅ", enum_disable: "Av", enum_enable: "På",
            enum_eco: "ECO", enum_fan: "FLÄKT", enum_standby: "STANDBY", enum_cool: "KYLA", enum_heat: "VÄRME",
            enum_free: "Ledig", enum_active: "Aktiv", enum_onon: "On-On Timer", enum_onoff: "Min. Drift",
            enum_offon: "Min. Stopp", enum_ko: "Låst KO", enum_dfroff: "Normal", enum_dfron: "Avfrostning",
            enum_idle: "Redo", enum_reset: "Återställ", enum_ok: "Normal", enum_alarm: "Larm"
        },
        da: {
            appTitle: "Siemens AR1 — Live SCADA", appSubtitle: "Telemetri i realtid",
            navCockpit: "Cockpit", navSynoptic: "Synoptik", navTrend: "Trend & Replay", navRegisters: "Registre", navAlarms: "Alarmer",
            recStart: "REC", recPause: "Pause", recResume: "Fortsæt", recStop: "Stop", recExport: "Eksporter CSV", recOpenCsv: "Afspil CSV",
            recStartedToast: "Kontinuerlig CSV-optagelse startet", recStoppedToast: "Optagelse gemt",
            recExportedToast: "CSV-telemetri eksporteret", recEmptyToast: "Ingen målinger optaget endnu",
            profileBtn: "Profil", profileTitle: "Topologiprofil", modulesTitle: "Valgfrie moduler",
            synopticTitle: "Live P&ID Synoptik", trendTitle: "Live Flerakset Trend",
            kpiStandby: "Standby", hudTrack: "Vis på Trend", hudUntrack: "Fjern fra Trend", hudEditRw: "Rediger værdi (RW)",
            hudApply: "Skriv", hudPulse: "Udfør", hudCancel: "Annuller", hudFaultActive: "Aktiv følerfejl",
            hudLimits: "Område", hudNoData: "Venter på live telemetri...",
            rangeAll: "Alle", rangeLive: "LIVE", modeMultiAxis: "Flerakset", modeLanes: "Baner",
            trendPause: "Frys", trendResume: "Live", trendExportPng: "PNG", trendBackLive: "Tilbage til Live",
            trendReplayBadge: "CSV Replay", trendNoSeries: "Vælg mindst én kanal",
            trendWaiting: "Venter på telemetri",
            trendLockTip: "Lås / Auto Y-akse", trendSoloTip: "Klik: skift · Shift+Klik: Solo",
            dropCsvTitle: "Slip CSV-fil for øjeblikkelig afspilning", dropCsvSub: "Understøtter Clivet SCADA .csv-logs",
            regFilters: "Filtre", regGroup: "Gruppe", traceSearch: "Søg kurver",
            regSearchPh: "Navn, HMI-kode eller adresse", regAllGroups: "Alle", regOnlyRw: "Kun RW",
            regWriteSuccess: "Skrevet og verificeret", regWriteFail: "Skrivning afvist", regNoMatch: "Ingen matchende registre",
            regCountFmt: "{shown} af {total} registre",
            alarmsNoneTitle: "Ingen aktive alarmer", alarmsNoneDesc: "Alle 8 Siemens AR1 diagnostik-bitmaps er normale.",
            alarmsActiveFmt: "{n} aktive alarmer", alarmsActiveOne: "1 aktiv alarm",
            alarmsResetBtn: "Nulstil alarmer [Reg. 93]", alarmsDemoInject: "Simuler fejl", alarmsDemoClear: "Ryd demofejl",
            alarmsJumpReg: "Se reg.", alarmsBitmapsTitle: "Diagnostik-bitmapmatrix (8 ord)",
            sevCritical: "Kritisk", sevProbe: "Følerfejl", sevWarning: "Advarsel", sevInfo: "Info",
            grp_unit_state: "Enhedsstatus & Regulering", grp_unit_cmd: "Kommandoer & Setpunkter (RW)",
            grp_airflow: "Luftstrøm, Spjæld & Blæsere", grp_circuit_1: "Kølekreds 1 (C1)",
            grp_circuit_2: "Kølekreds 2 (C2)", grp_hydronic_aux: "Genvinding & Tilskud",
            grp_energy_enthalpy: "Elmåler & Entalpi", grp_multisensor_avg: "Multisensor IAQ (Gns.)",
            grp_multisensor_zones: "Multisensor IAQ (Zone 1–4)", grp_alarms: "Alarmer & Bitmaps",
            enum_off: "FRA", enum_on: "TIL", enum_disable: "Deakt.", enum_enable: "Aktiv",
            enum_eco: "ECO", enum_fan: "BLÆSER", enum_standby: "STANDBY", enum_cool: "KØL", enum_heat: "VARME",
            enum_free: "Ledig", enum_active: "Aktiv", enum_onon: "On-On Timer", enum_onoff: "Min. Drift",
            enum_offon: "Min. Pause", enum_ko: "Låst KO", enum_dfroff: "Normal", enum_dfron: "Afrimning",
            enum_idle: "Klar", enum_reset: "Nulstil", enum_ok: "Normal", enum_alarm: "Alarm"
        },
        fi: {
            appTitle: "Siemens AR1 — Live SCADA", appSubtitle: "Reaaliaikainen telemetria",
            navCockpit: "Ohjaamo", navSynoptic: "Kaavio", navTrend: "Trendi & Toisto", navRegisters: "Rekisterit", navAlarms: "Hälytykset",
            recStart: "REC", recPause: "Tauko", recResume: "Jatka", recStop: "Pysäytä", recExport: "Vie CSV", recOpenCsv: "Toista CSV",
            recStartedToast: "Jatkuva CSV-tallennus käynnistetty", recStoppedToast: "Tallennus valmis",
            recExportedToast: "CSV-telemetria viety", recEmptyToast: "Ei tallennettuja näytteitä",
            profileBtn: "Profiili", profileTitle: "Topologiaprofiili", modulesTitle: "Valinnaiset moduulit",
            synopticTitle: "Live P&ID -kaavio", trendTitle: "Live Moniakselitrendi",
            kpiStandby: "Valmiustila", hudTrack: "Näytä trendissä", hudUntrack: "Poista trendistä", hudEditRw: "Muokkaa arvoa (RW)",
            hudApply: "Kirjoita", hudPulse: "Suorita", hudCancel: "Peruuta", hudFaultActive: "Aktiivinen anturivika",
            hudLimits: "Alue", hudNoData: "Odotetaan live-telemetriaa...",
            rangeAll: "Kaikki", rangeLive: "LIVE", modeMultiAxis: "Moniakseli", modeLanes: "Kaistat",
            trendPause: "Jäädytä", trendResume: "Live", trendExportPng: "PNG", trendBackLive: "Palaa Liveen",
            trendReplayBadge: "CSV Toisto", trendNoSeries: "Valitse vähintään yksi kanava",
            trendWaiting: "Odotetaan telemetriatietoja",
            trendLockTip: "Lukitse / Auto Y-akseli", trendSoloTip: "Klikkaa: vaihda · Shift+Klikkaa: Solo",
            dropCsvTitle: "Pudota CSV-tiedosto välitöntä toistoa varten", dropCsvSub: "Tukee Clivet SCADA .csv-tallenteita",
            regFilters: "Suodattimet", regGroup: "Ryhmä", traceSearch: "Hae käyriä",
            regSearchPh: "Nimi, HMI-koodi tai osoite", regAllGroups: "Kaikki", regOnlyRw: "Vain RW",
            regWriteSuccess: "Kirjoitettu ja varmistettu", regWriteFail: "Kirjoitus hylätty", regNoMatch: "Ei vastaavia rekistereitä",
            regCountFmt: "{shown} / {total} rekisteriä",
            alarmsNoneTitle: "Ei aktiivisia hälytyksiä", alarmsNoneDesc: "Kaikki 8 Siemens AR1 -diagnostiikkabittikarttaa ovat kunnossa.",
            alarmsActiveFmt: "{n} aktiivista hälytystä", alarmsActiveOne: "1 aktiivinen hälytys",
            alarmsResetBtn: "Kuittaa hälytykset [Reg. 93]", alarmsDemoInject: "Simuloi vika", alarmsDemoClear: "Poista demoviat",
            alarmsJumpReg: "Näytä rek.", alarmsBitmapsTitle: "Diagnostiikkabittikartat (8 sanaa)",
            sevCritical: "Kriittinen", sevProbe: "Anturivika", sevWarning: "Varoitus", sevInfo: "Tieto",
            grp_unit_state: "Yksikön tila ja säätö", grp_unit_cmd: "Komennot ja asetusarvot (RW)",
            grp_airflow: "Ilmavirta, pellit ja puhaltimet", grp_circuit_1: "Kylmäpiiri 1 (C1)",
            grp_circuit_2: "Kylmäpiiri 2 (C2)", grp_hydronic_aux: "LTO ja lisälämmitys",
            grp_energy_enthalpy: "Energiamittari ja entalpia", grp_multisensor_avg: "Multisensor IAQ (Ka.)",
            grp_multisensor_zones: "Multisensor IAQ (Alueet 1–4)", grp_alarms: "Hälytykset ja bittikartat",
            enum_off: "POIS", enum_on: "PÄÄLLÄ", enum_disable: "Estetty", enum_enable: "Sallittu",
            enum_eco: "ECO", enum_fan: "PUHALLUS", enum_standby: "VALMIUS", enum_cool: "JÄÄHD.", enum_heat: "LÄMM.",
            enum_free: "Vapaa", enum_active: "Käynnissä", enum_onon: "On-On Ajastin", enum_onoff: "Min. Käynti",
            enum_offon: "Min. Seis.", enum_ko: "Lukittu KO", enum_dfroff: "Normaali", enum_dfron: "Sulatus",
            enum_idle: "Valmis", enum_reset: "Nollaa", enum_ok: "Normaali", enum_alarm: "Hälytys"
        }
    };

    var SCADA_REG_CMD_DICT = {
        en: {
            regPinnedOnly: "Pinned", regClearSearch: "Clear search", regResetFilters: "Reset filters",
            regInspectHud: "Inspect register details",
            regPinAdd: "Pin to Quick Commands", regPinRemove: "Unpin from Quick Commands",
            regPinAddedToast: "Pinned to Quick Commands", regPinRemovedToast: "Removed from Quick Commands",
            regNoPinnedMatch: "No pinned RW commands match the current filter",
            rwApply: "Apply", rwApplying: "Writing…", rwVerified: "Verified",
            rwStep: "Step {step}", rwReadbackMismatch: "Readback does not match the requested value",
            rwOutOfRange: "Range: {min} .. {max}", rwOfflineHint: "Offline — Apply opens connection",
            rwModuleDisabled: "Module disabled", rwDecAria: "Decrease value", rwIncAria: "Increase value",
            cmdPanelTitle: "Quick Commands", cmdPanelClose: "Close Quick Commands",
            cmdDockEnable: "Dock side panel", cmdDockDisable: "Undock (float)",
            cmdTempSection: "Quick Command", cmdPinnedSection: "Pinned Commands",
            cmdPinBtn: "Pin", cmdDismissTemp: "Dismiss",
            cmdEmptyTitle: "No pinned commands",
            cmdEmptyDesc: "Pin any RW register from Registers to adjust setpoints and modes from any view.",
            cmdEmptyCta: "Choose RW commands in Registers", cmdManageCta: "Add from Registers",
            cmdBusOffline: "Offline", cmdBusLive: "RS-485 Live", cmdBusDemo: "Demo Live"
        },
        it: {
            regPinnedOnly: "Fissati", regClearSearch: "Pulisci ricerca", regResetFilters: "Ripristina filtri",
            regInspectHud: "Dettagli registro",
            regPinAdd: "Fissa nei Comandi Rapidi", regPinRemove: "Rimuovi dai Comandi Rapidi",
            regPinAddedToast: "Fissato nei Comandi Rapidi", regPinRemovedToast: "Rimosso dai Comandi Rapidi",
            regNoPinnedMatch: "Nessun comando RW fissato corrisponde al filtro",
            rwApply: "Applica", rwApplying: "Scrittura…", rwVerified: "Verificato",
            rwStep: "Passo {step}", rwReadbackMismatch: "Il valore riletto non corrisponde a quello richiesto",
            rwOutOfRange: "Intervallo: {min} .. {max}", rwOfflineHint: "Offline — Applica apre connessione",
            rwModuleDisabled: "Modulo disattivato", rwDecAria: "Riduci valore", rwIncAria: "Aumenta valore",
            cmdPanelTitle: "Comandi Rapidi", cmdPanelClose: "Chiudi Comandi Rapidi",
            cmdDockEnable: "Aggancia a lato", cmdDockDisable: "Sgancia (flottante)",
            cmdTempSection: "Comando Rapido", cmdPinnedSection: "Comandi Fissati",
            cmdPinBtn: "Fissa", cmdDismissTemp: "Chiudi",
            cmdEmptyTitle: "Nessun comando fissato",
            cmdEmptyDesc: "Fissa qualsiasi registro RW dalla vista Registri per regolare setpoint e modalità da ogni schermata.",
            cmdEmptyCta: "Scegli comandi RW da Registri", cmdManageCta: "Aggiungi da Registri",
            cmdBusOffline: "Offline", cmdBusLive: "RS-485 Live", cmdBusDemo: "Demo Live"
        },
        de: {
            regPinnedOnly: "Angeheftet", regClearSearch: "Suche leeren", regResetFilters: "Filter zurücksetzen",
            regInspectHud: "Registerdetails prüfen",
            regPinAdd: "An Schnellbefehle anheften", regPinRemove: "Aus Schnellbefehlen lösen",
            regPinAddedToast: "An Schnellbefehle angeheftet", regPinRemovedToast: "Aus Schnellbefehlen entfernt",
            regNoPinnedMatch: "Keine angehefteten RW-Befehle für diesen Filter",
            rwApply: "Anwenden", rwApplying: "Schreiben…", rwVerified: "Verifiziert",
            rwStep: "Schrittweite {step}", rwReadbackMismatch: "Der zurückgelesene Wert weicht vom Sollwert ab",
            rwOutOfRange: "Bereich: {min} .. {max}", rwOfflineHint: "Offline — Anwenden öffnet Verbindung",
            rwModuleDisabled: "Modul deaktiviert", rwDecAria: "Wert verringern", rwIncAria: "Wert erhöhen",
            cmdPanelTitle: "Schnellbefehle", cmdPanelClose: "Schnellbefehle schließen",
            cmdDockEnable: "Seitlich andocken", cmdDockDisable: "Abdocken (schwebend)",
            cmdTempSection: "Schnellbefehl", cmdPinnedSection: "Angeheftete Befehle",
            cmdPinBtn: "Anheften", cmdDismissTemp: "Schließen",
            cmdEmptyTitle: "Keine angehefteten Befehle",
            cmdEmptyDesc: "Heften Sie RW-Register unter Register an, um Sollwerte und Modi in jeder Ansicht zu steuern.",
            cmdEmptyCta: "RW-Befehle in Register wählen", cmdManageCta: "Aus Register hinzufügen",
            cmdBusOffline: "Offline", cmdBusLive: "RS-485 Live", cmdBusDemo: "Demo Live"
        },
        fr: {
            regPinnedOnly: "Épinglés", regClearSearch: "Effacer la recherche", regResetFilters: "Réinitialiser filtres",
            regInspectHud: "Détails du registre",
            regPinAdd: "Épingler aux Commandes Rapides", regPinRemove: "Retirer des Commandes Rapides",
            regPinAddedToast: "Épinglé aux Commandes Rapides", regPinRemovedToast: "Retiré des Commandes Rapides",
            regNoPinnedMatch: "Aucune commande RW épinglée ne correspond au filtre",
            rwApply: "Appliquer", rwApplying: "Écriture…", rwVerified: "Vérifié",
            rwStep: "Pas {step}", rwReadbackMismatch: "La valeur relue diffère de la valeur demandée",
            rwOutOfRange: "Plage : {min} .. {max}", rwOfflineHint: "Hors ligne — Appliquer ouvre la connexion",
            rwModuleDisabled: "Module désactivé", rwDecAria: "Diminuer la valeur", rwIncAria: "Augmenter la valeur",
            cmdPanelTitle: "Commandes Rapides", cmdPanelClose: "Fermer Commandes Rapides",
            cmdDockEnable: "Ancrer sur le côté", cmdDockDisable: "Détacher (flottant)",
            cmdTempSection: "Commande Rapide", cmdPinnedSection: "Commandes Épinglées",
            cmdPinBtn: "Épingler", cmdDismissTemp: "Fermer",
            cmdEmptyTitle: "Aucune commande épinglée",
            cmdEmptyDesc: "Épinglez des registres RW depuis Registres pour ajuster consignes et modes depuis toute vue.",
            cmdEmptyCta: "Choisir des commandes RW dans Registres", cmdManageCta: "Ajouter depuis Registres",
            cmdBusOffline: "Hors ligne", cmdBusLive: "RS-485 Live", cmdBusDemo: "Démo Live"
        },
        es: {
            regPinnedOnly: "Fijados", regClearSearch: "Borrar búsqueda", regResetFilters: "Restablecer filtros",
            regInspectHud: "Detalles del registro",
            regPinAdd: "Fijar en Comandos Rápidos", regPinRemove: "Quitar de Comandos Rápidos",
            regPinAddedToast: "Fijado en Comandos Rápidos", regPinRemovedToast: "Quitado de Comandos Rápidos",
            regNoPinnedMatch: "Ningún comando RW fijado coincide con el filtro",
            rwApply: "Aplicar", rwApplying: "Escribiendo…", rwVerified: "Verificado",
            rwStep: "Paso {step}", rwReadbackMismatch: "El valor leído no coincide con el solicitado",
            rwOutOfRange: "Rango: {min} .. {max}", rwOfflineHint: "Sin conexión — Aplicar abre conexión",
            rwModuleDisabled: "Módulo desactivado", rwDecAria: "Reducir valor", rwIncAria: "Aumentar valor",
            cmdPanelTitle: "Comandos Rápidos", cmdPanelClose: "Cerrar Comandos Rápidos",
            cmdDockEnable: "Acoplar al lateral", cmdDockDisable: "Desacoplar (flotante)",
            cmdTempSection: "Comando Rápido", cmdPinnedSection: "Comandos Fijados",
            cmdPinBtn: "Fijar", cmdDismissTemp: "Cerrar",
            cmdEmptyTitle: "Sin comandos fijados",
            cmdEmptyDesc: "Fija registros RW desde Registros para controlar consignas y modos desde cualquier vista.",
            cmdEmptyCta: "Elegir comandos RW en Registros", cmdManageCta: "Añadir desde Registros",
            cmdBusOffline: "Sin conexión", cmdBusLive: "RS-485 Live", cmdBusDemo: "Demo Live"
        },
        zh: {
            regPinnedOnly: "已固定", regClearSearch: "清除搜索", regResetFilters: "重置筛选",
            regInspectHud: "查看寄存器详情",
            regPinAdd: "固定到快捷指令", regPinRemove: "从快捷指令取消固定",
            regPinAddedToast: "已固定到快捷指令", regPinRemovedToast: "已从快捷指令移除",
            regNoPinnedMatch: "当前筛选下无已固定的 RW 指令",
            rwApply: "应用", rwApplying: "写入中…", rwVerified: "已校验",
            rwStep: "步长 {step}", rwReadbackMismatch: "回读值与请求值不一致",
            rwOutOfRange: "范围：{min} .. {max}", rwOfflineHint: "离线 — 点击应用将打开连接",
            rwModuleDisabled: "模块已禁用", rwDecAria: "减小数值", rwIncAria: "增大数值",
            cmdPanelTitle: "快捷指令", cmdPanelClose: "关闭快捷指令",
            cmdDockEnable: "侧边停靠", cmdDockDisable: "取消停靠（悬浮）",
            cmdTempSection: "快捷指令", cmdPinnedSection: "已固定指令",
            cmdPinBtn: "固定", cmdDismissTemp: "关闭",
            cmdEmptyTitle: "暂无固定指令",
            cmdEmptyDesc: "在“寄存器”视图中固定任意 RW 寄存器，即可在所有界面随时下发设定值与模式。",
            cmdEmptyCta: "前往寄存器选择 RW 指令", cmdManageCta: "从寄存器添加",
            cmdBusOffline: "离线", cmdBusLive: "RS-485 在线", cmdBusDemo: "演示模式"
        },
        pt: {
            regPinnedOnly: "Fixados", regClearSearch: "Limpar pesquisa", regResetFilters: "Repor filtros",
            regInspectHud: "Detalhes do registo",
            regPinAdd: "Fixar nos Comandos Rápidos", regPinRemove: "Remover dos Comandos Rápidos",
            regPinAddedToast: "Fixado nos Comandos Rápidos", regPinRemovedToast: "Removido dos Comandos Rápidos",
            regNoPinnedMatch: "Nenhum comando RW fixado corresponde ao filtro",
            rwApply: "Aplicar", rwApplying: "A gravar…", rwVerified: "Verificado",
            rwStep: "Incremento {step}", rwReadbackMismatch: "O valor lido difere do valor solicitado",
            rwOutOfRange: "Limites: {min} .. {max}", rwOfflineHint: "Offline — Aplicar abre ligação",
            rwModuleDisabled: "Módulo desativado", rwDecAria: "Diminuir valor", rwIncAria: "Aumentar valor",
            cmdPanelTitle: "Comandos Rápidos", cmdPanelClose: "Fechar Comandos Rápidos",
            cmdDockEnable: "Fixar na lateral", cmdDockDisable: "Soltar (flutuante)",
            cmdTempSection: "Comando Rápido", cmdPinnedSection: "Comandos Fixados",
            cmdPinBtn: "Fixar", cmdDismissTemp: "Fechar",
            cmdEmptyTitle: "Sem comandos fixados",
            cmdEmptyDesc: "Fixe registos RW em Registos para ajustar setpoints e modos a partir de qualquer vista.",
            cmdEmptyCta: "Escolher comandos RW em Registos", cmdManageCta: "Adicionar de Registos",
            cmdBusOffline: "Offline", cmdBusLive: "RS-485 Live", cmdBusDemo: "Demo Live"
        },
        ru: {
            regPinnedOnly: "Закрепл.", regClearSearch: "Очистить поиск", regResetFilters: "Сбросить фильтры",
            regInspectHud: "Сведения о регистре",
            regPinAdd: "Закрепить в Быстрых командах", regPinRemove: "Открепить от Быстрых команд",
            regPinAddedToast: "Закреплено в Быстрых командах", regPinRemovedToast: "Удалено из Быстрых команд",
            regNoPinnedMatch: "Нет закрепленных RW-команд по фильтру",
            rwApply: "Применить", rwApplying: "Запись…", rwVerified: "Проверено",
            rwStep: "Шаг {step}", rwReadbackMismatch: "Считанное значение отличается от заданного",
            rwOutOfRange: "Диапазон: {min} .. {max}", rwOfflineHint: "Офлайн — Применить откроет подключение",
            rwModuleDisabled: "Модуль отключен", rwDecAria: "Уменьшить значение", rwIncAria: "Увеличить значение",
            cmdPanelTitle: "Быстрые команды", cmdPanelClose: "Закрыть Быстрые команды",
            cmdDockEnable: "Закрепить сбоку", cmdDockDisable: "Открепить (плавающая)",
            cmdTempSection: "Быстрая команда", cmdPinnedSection: "Закрепленные команды",
            cmdPinBtn: "Закрепить", cmdDismissTemp: "Скрыть",
            cmdEmptyTitle: "Нет закрепленных команд",
            cmdEmptyDesc: "Закрепите любые RW-регистры во вкладке Регистры для управления из любого экрана.",
            cmdEmptyCta: "Выбрать RW-команды в Регистрах", cmdManageCta: "Добавить из Регистров",
            cmdBusOffline: "Офлайн", cmdBusLive: "RS-485 Live", cmdBusDemo: "Демо Live"
        },
        ja: {
            regPinnedOnly: "ピン留め", regClearSearch: "検索をクリア", regResetFilters: "フィルタをリセット",
            regInspectHud: "レジスタ詳細を表示",
            regPinAdd: "クイックコマンドに固定", regPinRemove: "クイックコマンドから解除",
            regPinAddedToast: "クイックコマンドに固定しました", regPinRemovedToast: "クイックコマンドから解除しました",
            regNoPinnedMatch: "条件に一致する固定 RW コマンドはありません",
            rwApply: "適用", rwApplying: "書込中…", rwVerified: "検証済",
            rwStep: "刻み幅 {step}", rwReadbackMismatch: "読み戻した値が指定値と異なります",
            rwOutOfRange: "範囲: {min} .. {max}", rwOfflineHint: "オフライン — 適用で接続画面を開きます",
            rwModuleDisabled: "モジュール無効", rwDecAria: "値を減らす", rwIncAria: "値を増やす",
            cmdPanelTitle: "クイックコマンド", cmdPanelClose: "クイックコマンドを閉じる",
            cmdDockEnable: "サイドにドック", cmdDockDisable: "フロート表示に戻す",
            cmdTempSection: "クイックコマンド", cmdPinnedSection: "固定コマンド",
            cmdPinBtn: "固定", cmdDismissTemp: "閉じる",
            cmdEmptyTitle: "固定されたコマンドなし",
            cmdEmptyDesc: "「レジスタ」画面から RW レジスタを固定すると、どの画面からでも設定値を操作できます。",
            cmdEmptyCta: "レジスタから RW コマンドを選択", cmdManageCta: "レジスタから追加",
            cmdBusOffline: "オフライン", cmdBusLive: "RS-485 接続中", cmdBusDemo: "デモ稼働中"
        },
        ko: {
            regPinnedOnly: "고정됨", regClearSearch: "검색 지우기", regResetFilters: "필터 초기화",
            regInspectHud: "레지스터 상세 보기",
            regPinAdd: "빠른 명령에 고정", regPinRemove: "빠른 명령에서 고정 해제",
            regPinAddedToast: "빠른 명령에 고정됨", regPinRemovedToast: "빠른 명령에서 제거됨",
            regNoPinnedMatch: "현재 필터와 일치하는 고정 RW 명령이 없습니다",
            rwApply: "적용", rwApplying: "쓰기 중…", rwVerified: "검증됨",
            rwStep: "증분 {step}", rwReadbackMismatch: "다시 읽은 값이 요청한 값과 다릅니다",
            rwOutOfRange: "범위: {min} .. {max}", rwOfflineHint: "오프라인 — 적용 시 연결 창 열림",
            rwModuleDisabled: "모듈 비활성화됨", rwDecAria: "값 감소", rwIncAria: "값 증가",
            cmdPanelTitle: "빠른 명령", cmdPanelClose: "빠른 명령 닫기",
            cmdDockEnable: "측면에 도킹", cmdDockDisable: "도킹 해제 (플로팅)",
            cmdTempSection: "빠른 명령", cmdPinnedSection: "고정된 명령",
            cmdPinBtn: "고정", cmdDismissTemp: "닫기",
            cmdEmptyTitle: "고정된 명령 없음",
            cmdEmptyDesc: "레지스터 화면에서 RW 레지스터를 고정하면 모든 화면에서 설정값과 모드를 제어할 수 있습니다.",
            cmdEmptyCta: "레지스터에서 RW 명령 선택", cmdManageCta: "레지스터에서 추가",
            cmdBusOffline: "오프라인", cmdBusLive: "RS-485 실시간", cmdBusDemo: "데모 실행 중"
        },
        tr: {
            regPinnedOnly: "Sabitlenen", regClearSearch: "Aramayı temizle", regResetFilters: "Filtreleri sıfırla",
            regInspectHud: "Kayıt ayrıntıları",
            regPinAdd: "Hızlı Komutlara Sabitle", regPinRemove: "Hızlı Komutlardan Kaldır",
            regPinAddedToast: "Hızlı Komutlara sabitlendi", regPinRemovedToast: "Hızlı Komutlardan kaldırıldı",
            regNoPinnedMatch: "Filtreyle eşleşen sabitlenmiş RW komutu yok",
            rwApply: "Uygula", rwApplying: "Yazılıyor…", rwVerified: "Doğrulandı",
            rwStep: "Adım {step}", rwReadbackMismatch: "Okunan değer istenen değerle eşleşmiyor",
            rwOutOfRange: "Aralık: {min} .. {max}", rwOfflineHint: "Çevrimdışı — Uygula bağlantıyı açar",
            rwModuleDisabled: "Modül devre dışı", rwDecAria: "Değeri azalt", rwIncAria: "Değeri artır",
            cmdPanelTitle: "Hızlı Komutlar", cmdPanelClose: "Hızlı Komutları Kapat",
            cmdDockEnable: "Yana sabitle", cmdDockDisable: "Ayır (yüzer)",
            cmdTempSection: "Hızlı Komut", cmdPinnedSection: "Sabitlenen Komutlar",
            cmdPinBtn: "Sabitle", cmdDismissTemp: "Kapat",
            cmdEmptyTitle: "Sabitlenmiş komut yok",
            cmdEmptyDesc: "Herhangi bir ekrandan ayar yapmak için Kayıtlar sekmesinden RW kayıtlarını sabitleyin.",
            cmdEmptyCta: "Kayıtlardan RW komutu seç", cmdManageCta: "Kayıtlardan ekle",
            cmdBusOffline: "Çevrimdışı", cmdBusLive: "RS-485 Canlı", cmdBusDemo: "Demo Canlı"
        },
        pl: {
            regPinnedOnly: "Przypięte", regClearSearch: "Wyczyść wyszukiwanie", regResetFilters: "Resetuj filtry",
            regInspectHud: "Szczegóły rejestru",
            regPinAdd: "Przypnij do Szybkich Poleceń", regPinRemove: "Odepnij z Szybkich Poleceń",
            regPinAddedToast: "Przypięto do Szybkich Poleceń", regPinRemovedToast: "Usunięto z Szybkich Poleceń",
            regNoPinnedMatch: "Brak przypiętych poleceń RW dla tego filtra",
            rwApply: "Zastosuj", rwApplying: "Zapisywanie…", rwVerified: "Zweryfikowano",
            rwStep: "Krok {step}", rwReadbackMismatch: "Odczytana wartość różni się od zadanej",
            rwOutOfRange: "Zakres: {min} .. {max}", rwOfflineHint: "Offline — Zastosuj otworzy połączenie",
            rwModuleDisabled: "Moduł wyłączony", rwDecAria: "Zmniejsz wartość", rwIncAria: "Zwiększ wartość",
            cmdPanelTitle: "Szybkie Polecenia", cmdPanelClose: "Zamknij Szybkie Polecenia",
            cmdDockEnable: "Zadokuj z boku", cmdDockDisable: "Oddokuj (pływający)",
            cmdTempSection: "Szybkie Polecenie", cmdPinnedSection: "Przypięte Polecenia",
            cmdPinBtn: "Przypnij", cmdDismissTemp: "Zamknij",
            cmdEmptyTitle: "Brak przypiętych poleceń",
            cmdEmptyDesc: "Przypnij rejestry RW w widoku Rejestry, aby sterować nastawami i trybami z dowolnego ekranu.",
            cmdEmptyCta: "Wybierz polecenia RW w Rejestrach", cmdManageCta: "Dodaj z Rejestrów",
            cmdBusOffline: "Offline", cmdBusLive: "RS-485 Live", cmdBusDemo: "Demo Live"
        },
        nl: {
            regPinnedOnly: "Vastgezet", regClearSearch: "Zoekopdracht wissen", regResetFilters: "Filters herstellen",
            regInspectHud: "Registerdetails bekijken",
            regPinAdd: "Vastzetten in Snelle Opdrachten", regPinRemove: "Losmaken uit Snelle Opdrachten",
            regPinAddedToast: "Vastgezet in Snelle Opdrachten", regPinRemovedToast: "Verwijderd uit Snelle Opdrachten",
            regNoPinnedMatch: "Geen vastgezette RW-opdrachten voor dit filter",
            rwApply: "Toepassen", rwApplying: "Schrijven…", rwVerified: "Geverifieerd",
            rwStep: "Stap {step}", rwReadbackMismatch: "De teruggelezen waarde wijkt af van de gevraagde waarde",
            rwOutOfRange: "Bereik: {min} .. {max}", rwOfflineHint: "Offline — Toepassen opent verbinding",
            rwModuleDisabled: "Module uitgeschakeld", rwDecAria: "Waarde verlagen", rwIncAria: "Waarde verhogen",
            cmdPanelTitle: "Snelle Opdrachten", cmdPanelClose: "Snelle Opdrachten sluiten",
            cmdDockEnable: "Aan zijkant docken", cmdDockDisable: "Loskoppelen (zwevend)",
            cmdTempSection: "Snelle Opdracht", cmdPinnedSection: "Vastgezette Opdrachten",
            cmdPinBtn: "Vastzetten", cmdDismissTemp: "Sluiten",
            cmdEmptyTitle: "Geen vastgezette opdrachten",
            cmdEmptyDesc: "Zet RW-registers vast via Registers om setpoints en modi vanuit elke weergave te bedienen.",
            cmdEmptyCta: "Kies RW-opdrachten in Registers", cmdManageCta: "Toevoegen uit Registers",
            cmdBusOffline: "Offline", cmdBusLive: "RS-485 Live", cmdBusDemo: "Demo Live"
        },
        sv: {
            regPinnedOnly: "Fästa", regClearSearch: "Rensa sökning", regResetFilters: "Återställ filter",
            regInspectHud: "Visa registerdetaljer",
            regPinAdd: "Fäst i Snabbkommandon", regPinRemove: "Ta bort från Snabbkommandon",
            regPinAddedToast: "Fäst i Snabbkommandon", regPinRemovedToast: "Borttagen från Snabbkommandon",
            regNoPinnedMatch: "Inga fästa RW-kommandon matchar filtret",
            rwApply: "Verkställ", rwApplying: "Skriver…", rwVerified: "Verifierad",
            rwStep: "Steg {step}", rwReadbackMismatch: "Det avlästa värdet skiljer sig från det begärda",
            rwOutOfRange: "Område: {min} .. {max}", rwOfflineHint: "Offline — Verkställ öppnar anslutning",
            rwModuleDisabled: "Modul inaktiverad", rwDecAria: "Minska värde", rwIncAria: "Öka värde",
            cmdPanelTitle: "Snabbkommandon", cmdPanelClose: "Stäng Snabbkommandon",
            cmdDockEnable: "Docka vid sidan", cmdDockDisable: "Frigör (flytande)",
            cmdTempSection: "Snabbkommando", cmdPinnedSection: "Fästa Kommandon",
            cmdPinBtn: "Fäst", cmdDismissTemp: "Stäng",
            cmdEmptyTitle: "Inga fästa kommandon",
            cmdEmptyDesc: "Fäst valfria RW-register i Register för att styra börvärden och lägen från alla vyer.",
            cmdEmptyCta: "Välj RW-kommandon i Register", cmdManageCta: "Lägg till från Register",
            cmdBusOffline: "Offline", cmdBusLive: "RS-485 Live", cmdBusDemo: "Demo Live"
        },
        da: {
            regPinnedOnly: "Fastgjort", regClearSearch: "Ryd søgning", regResetFilters: "Nulstil filtre",
            regInspectHud: "Vis registerdetaljer",
            regPinAdd: "Fastgør til Hurtigkommandoer", regPinRemove: "Fjern fra Hurtigkommandoer",
            regPinAddedToast: "Fastgjort til Hurtigkommandoer", regPinRemovedToast: "Fjernet fra Hurtigkommandoer",
            regNoPinnedMatch: "Ingen fastgjorte RW-kommandoer matcher filteret",
            rwApply: "Anvend", rwApplying: "Skriver…", rwVerified: "Verificeret",
            rwStep: "Trin {step}", rwReadbackMismatch: "Den aflæste værdi afviger fra den ønskede værdi",
            rwOutOfRange: "Område: {min} .. {max}", rwOfflineHint: "Offline — Anvend åbner forbindelse",
            rwModuleDisabled: "Modul deaktiveret", rwDecAria: "Mindsk værdi", rwIncAria: "Forøg værdi",
            cmdPanelTitle: "Hurtigkommandoer", cmdPanelClose: "Luk Hurtigkommandoer",
            cmdDockEnable: "Fastgør i siden", cmdDockDisable: "Frigør (svævende)",
            cmdTempSection: "Hurtigkommando", cmdPinnedSection: "Fastgjorte Kommandoer",
            cmdPinBtn: "Fastgør", cmdDismissTemp: "Luk",
            cmdEmptyTitle: "Ingen fastgjorte kommandoer",
            cmdEmptyDesc: "Fastgør RW-registre fra Registre for at styre setpunkter og tilstande fra enhver visning.",
            cmdEmptyCta: "Vælg RW-kommandoer i Registre", cmdManageCta: "Tilføj fra Registre",
            cmdBusOffline: "Offline", cmdBusLive: "RS-485 Live", cmdBusDemo: "Demo Live"
        },
        fi: {
            regPinnedOnly: "Kiinnitetyt", regClearSearch: "Tyhjennä haku", regResetFilters: "Nollaa suodattimet",
            regInspectHud: "Näytä rekisterin tiedot",
            regPinAdd: "Kiinnitä Pikakomentoihin", regPinRemove: "Irrota Pikakomennoista",
            regPinAddedToast: "Kiinnitetty Pikakomentoihin", regPinRemovedToast: "Poistettu Pikakomennoista",
            regNoPinnedMatch: "Suodatinta vastaavia kiinnitettyjä RW-komentoja ei ole",
            rwApply: "Käytä", rwApplying: "Kirjoitetaan…", rwVerified: "Varmennettu",
            rwStep: "Askel {step}", rwReadbackMismatch: "Luettu arvo poikkeaa pyydetystä arvosta",
            rwOutOfRange: "Alue: {min} .. {max}", rwOfflineHint: "Offline — Käytä avaa yhteyden",
            rwModuleDisabled: "Moduuli pois käytöstä", rwDecAria: "Pienennä arvoa", rwIncAria: "Kasvata arvoa",
            cmdPanelTitle: "Pikakomennot", cmdPanelClose: "Sulje Pikakomennot",
            cmdDockEnable: "Telakoi sivulle", cmdDockDisable: "Irrota (kelluva)",
            cmdTempSection: "Pikakomento", cmdPinnedSection: "Kiinnitetyt Komennot",
            cmdPinBtn: "Kiinnitä", cmdDismissTemp: "Sulje",
            cmdEmptyTitle: "Ei kiinnitettyjä komentoja",
            cmdEmptyDesc: "Kiinnitä RW-rekistereitä Rekisterit-näkymästä ohjataksesi asetusarvoja kaikista näkymistä.",
            cmdEmptyCta: "Valitse RW-komennot Rekistereistä", cmdManageCta: "Lisää Rekistereistä",
            cmdBusOffline: "Offline", cmdBusLive: "RS-485 Live", cmdBusDemo: "Demo Live"
        }
    };

    var SCADA_KPI_DICT = {
        en: {
            kpiStripAria: "Telemetry KPI strip", kpiCustomize: "Customize KPI strip", kpiPopoverTitle: "KPI Strip",
            kpiSearchPh: "Search metrics, registers, R…", kpiLayoutAria: "KPI strip layout",
            kpiLayoutRibbon: "Single row", kpiLayoutGrid: "Grid",
            kpiReset: "Reset", kpiResetToast: "KPI strip restored to defaults",
            kpiTabSelected: "Selected", kpiTabDerived: "Calculated", kpiTabRegisters: "Registers",
            kpiEmptyCta: "Customize KPI strip", kpiNoSelected: "No KPIs selected yet",
            kpiNoMatch: "No metrics or registers match",
            kpiMoveUp: "Move earlier", kpiMoveDown: "Move later", kpiRemove: "Remove from KPI strip",
            kpiDragReorder: "Drag to reorder", kpiScrollLeft: "Scroll KPIs left", kpiScrollRight: "Scroll KPIs right",
            kpiReorderHint: "Moved {label} to position {pos}", kpiTypeDerived: "Calc"
        },
        it: {
            kpiStripAria: "Barra KPI telemetria", kpiCustomize: "Personalizza barra KPI", kpiPopoverTitle: "Barra KPI",
            kpiSearchPh: "Cerca metriche, registri, R…", kpiLayoutAria: "Layout barra KPI",
            kpiLayoutRibbon: "Riga singola", kpiLayoutGrid: "Griglia",
            kpiReset: "Ripristina", kpiResetToast: "Barra KPI ripristinata ai valori predefiniti",
            kpiTabSelected: "Selezionati", kpiTabDerived: "Calcolati", kpiTabRegisters: "Registri",
            kpiEmptyCta: "Personalizza barra KPI", kpiNoSelected: "Nessun KPI selezionato",
            kpiNoMatch: "Nessuna metrica o registro trovato",
            kpiMoveUp: "Sposta prima", kpiMoveDown: "Sposta dopo", kpiRemove: "Rimuovi dalla barra KPI",
            kpiDragReorder: "Trascina per riordinare", kpiScrollLeft: "Scorri KPI a sinistra", kpiScrollRight: "Scorri KPI a destra",
            kpiReorderHint: "{label} spostato in posizione {pos}", kpiTypeDerived: "Calc."
        },
        de: {
            kpiStripAria: "Telemetrie-KPI-Leiste", kpiCustomize: "KPI-Leiste anpassen", kpiPopoverTitle: "KPI-Leiste",
            kpiSearchPh: "Messwerte, Register, R… suchen", kpiLayoutAria: "Layout der KPI-Leiste",
            kpiLayoutRibbon: "Einzeilig", kpiLayoutGrid: "Raster",
            kpiReset: "Zurücksetzen", kpiResetToast: "KPI-Leiste auf Standard zurückgesetzt",
            kpiTabSelected: "Ausgewählt", kpiTabDerived: "Berechnet", kpiTabRegisters: "Register",
            kpiEmptyCta: "KPI-Leiste anpassen", kpiNoSelected: "Noch keine KPIs ausgewählt",
            kpiNoMatch: "Keine passenden Messwerte oder Register",
            kpiMoveUp: "Nach vorne", kpiMoveDown: "Nach hinten", kpiRemove: "Aus KPI-Leiste entfernen",
            kpiDragReorder: "Zum Sortieren ziehen", kpiScrollLeft: "KPIs nach links scrollen", kpiScrollRight: "KPIs nach rechts scrollen",
            kpiReorderHint: "{label} auf Position {pos} verschoben", kpiTypeDerived: "Ber."
        },
        fr: {
            kpiStripAria: "Barre KPI de télémétrie", kpiCustomize: "Personnaliser la barre KPI", kpiPopoverTitle: "Barre KPI",
            kpiSearchPh: "Chercher mesures, registres, R…", kpiLayoutAria: "Disposition de la barre KPI",
            kpiLayoutRibbon: "Une ligne", kpiLayoutGrid: "Grille",
            kpiReset: "Réinitialiser", kpiResetToast: "Barre KPI rétablie par défaut",
            kpiTabSelected: "Sélection", kpiTabDerived: "Calculés", kpiTabRegisters: "Registres",
            kpiEmptyCta: "Personnaliser la barre KPI", kpiNoSelected: "Aucun KPI sélectionné",
            kpiNoMatch: "Aucune mesure ni registre trouvé",
            kpiMoveUp: "Déplacer avant", kpiMoveDown: "Déplacer après", kpiRemove: "Retirer de la barre KPI",
            kpiDragReorder: "Glisser pour réorganiser", kpiScrollLeft: "Défiler les KPI à gauche", kpiScrollRight: "Défiler les KPI à droite",
            kpiReorderHint: "{label} déplacé en position {pos}", kpiTypeDerived: "Calc."
        },
        es: {
            kpiStripAria: "Barra KPI de telemetría", kpiCustomize: "Personalizar barra KPI", kpiPopoverTitle: "Barra KPI",
            kpiSearchPh: "Buscar métricas, registros, R…", kpiLayoutAria: "Diseño de la barra KPI",
            kpiLayoutRibbon: "Una fila", kpiLayoutGrid: "Cuadrícula",
            kpiReset: "Restablecer", kpiResetToast: "Barra KPI restablecida a valores predeterminados",
            kpiTabSelected: "Seleccionados", kpiTabDerived: "Calculados", kpiTabRegisters: "Registros",
            kpiEmptyCta: "Personalizar barra KPI", kpiNoSelected: "Sin KPI seleccionados",
            kpiNoMatch: "No hay métricas ni registros coincidentes",
            kpiMoveUp: "Mover antes", kpiMoveDown: "Mover después", kpiRemove: "Quitar de la barra KPI",
            kpiDragReorder: "Arrastrar para reordenar", kpiScrollLeft: "Desplazar KPI a la izquierda", kpiScrollRight: "Desplazar KPI a la derecha",
            kpiReorderHint: "{label} movido a la posición {pos}", kpiTypeDerived: "Cálc."
        },
        zh: {
            kpiStripAria: "遥测 KPI 栏", kpiCustomize: "自定义 KPI 栏", kpiPopoverTitle: "KPI 栏",
            kpiSearchPh: "搜索计算值、寄存器、R…", kpiLayoutAria: "KPI 栏布局",
            kpiLayoutRibbon: "单行", kpiLayoutGrid: "网格",
            kpiReset: "重置", kpiResetToast: "KPI 栏已恢复默认设置",
            kpiTabSelected: "已选", kpiTabDerived: "计算值", kpiTabRegisters: "寄存器",
            kpiEmptyCta: "自定义 KPI 栏", kpiNoSelected: "尚未选择任何 KPI",
            kpiNoMatch: "无匹配的指标或寄存器",
            kpiMoveUp: "前移", kpiMoveDown: "后移", kpiRemove: "从 KPI 栏移除",
            kpiDragReorder: "拖动以排序", kpiScrollLeft: "向左滚动 KPI", kpiScrollRight: "向右滚动 KPI",
            kpiReorderHint: "已将 {label} 移至第 {pos} 位", kpiTypeDerived: "计算"
        },
        pt: {
            kpiStripAria: "Barra KPI de telemetria", kpiCustomize: "Personalizar barra KPI", kpiPopoverTitle: "Barra KPI",
            kpiSearchPh: "Pesquisar métricas, registos, R…", kpiLayoutAria: "Esquema da barra KPI",
            kpiLayoutRibbon: "Linha única", kpiLayoutGrid: "Grelha",
            kpiReset: "Repor", kpiResetToast: "Barra KPI reposta para os valores predefinidos",
            kpiTabSelected: "Selecionados", kpiTabDerived: "Calculados", kpiTabRegisters: "Registos",
            kpiEmptyCta: "Personalizar barra KPI", kpiNoSelected: "Nenhum KPI selecionado",
            kpiNoMatch: "Nenhuma métrica ou registo encontrado",
            kpiMoveUp: "Mover antes", kpiMoveDown: "Mover depois", kpiRemove: "Remover da barra KPI",
            kpiDragReorder: "Arrastar para reordenar", kpiScrollLeft: "Deslocar KPIs para a esquerda", kpiScrollRight: "Deslocar KPIs para a direita",
            kpiReorderHint: "{label} movido para a posição {pos}", kpiTypeDerived: "Cálc."
        },
        ru: {
            kpiStripAria: "Панель KPI телеметрии", kpiCustomize: "Настроить панель KPI", kpiPopoverTitle: "Панель KPI",
            kpiSearchPh: "Поиск метрик, регистров, R…", kpiLayoutAria: "Режим панели KPI",
            kpiLayoutRibbon: "В строку", kpiLayoutGrid: "Сетка",
            kpiReset: "Сброс", kpiResetToast: "Панель KPI сброшена к стандартной",
            kpiTabSelected: "Выбрано", kpiTabDerived: "Расчетные", kpiTabRegisters: "Регистры",
            kpiEmptyCta: "Настроить панель KPI", kpiNoSelected: "KPI еще не выбраны",
            kpiNoMatch: "Совпадающие метрики или регистры не найдены",
            kpiMoveUp: "Переместить раньше", kpiMoveDown: "Переместить позже", kpiRemove: "Удалить с панели KPI",
            kpiDragReorder: "Перетащите для сортировки", kpiScrollLeft: "Прокрутить KPI влево", kpiScrollRight: "Прокрутить KPI вправо",
            kpiReorderHint: "{label} перемещен на позицию {pos}", kpiTypeDerived: "Расч."
        },
        ja: {
            kpiStripAria: "テレメトリ KPI バー", kpiCustomize: "KPI バーをカスタマイズ", kpiPopoverTitle: "KPI バー",
            kpiSearchPh: "指標・レジスタ・R… を検索", kpiLayoutAria: "KPI バーのレイアウト",
            kpiLayoutRibbon: "1行", kpiLayoutGrid: "グリッド",
            kpiReset: "リセット", kpiResetToast: "KPI バーを初期設定に戻しました",
            kpiTabSelected: "選択済み", kpiTabDerived: "計算値", kpiTabRegisters: "レジスタ",
            kpiEmptyCta: "KPI バーをカスタマイズ", kpiNoSelected: "KPI が選択されていません",
            kpiNoMatch: "一致する指標やレジスタがありません",
            kpiMoveUp: "前へ移動", kpiMoveDown: "後ろへ移動", kpiRemove: "KPI バーから削除",
            kpiDragReorder: "ドラッグして並べ替え", kpiScrollLeft: "KPI を左へスクロール", kpiScrollRight: "KPI を右へスクロール",
            kpiReorderHint: "{label} を {pos} 番目に移動しました", kpiTypeDerived: "計算"
        },
        ko: {
            kpiStripAria: "텔레메트리 KPI 바", kpiCustomize: "KPI 바 사용자 지정", kpiPopoverTitle: "KPI 바",
            kpiSearchPh: "지표, 레지스터, R… 검색", kpiLayoutAria: "KPI 바 레이아웃",
            kpiLayoutRibbon: "한 줄", kpiLayoutGrid: "그리드",
            kpiReset: "초기화", kpiResetToast: "KPI 바가 기본값으로 복원되었습니다",
            kpiTabSelected: "선택됨", kpiTabDerived: "계산값", kpiTabRegisters: "레지스터",
            kpiEmptyCta: "KPI 바 사용자 지정", kpiNoSelected: "선택된 KPI가 없습니다",
            kpiNoMatch: "일치하는 지표 또는 레지스터가 없습니다",
            kpiMoveUp: "앞으로 이동", kpiMoveDown: "뒤로 이동", kpiRemove: "KPI 바에서 제거",
            kpiDragReorder: "드래그하여 순서 변경", kpiScrollLeft: "KPI 왼쪽으로 스크롤", kpiScrollRight: "KPI 오른쪽으로 스크롤",
            kpiReorderHint: "{label}을(를) {pos}번 위치로 이동함", kpiTypeDerived: "계산"
        },
        tr: {
            kpiStripAria: "Telemetri KPI çubuğu", kpiCustomize: "KPI çubuğunu özelleştir", kpiPopoverTitle: "KPI Çubuğu",
            kpiSearchPh: "Ölçüm, kayıt, R… ara", kpiLayoutAria: "KPI çubuğu düzeni",
            kpiLayoutRibbon: "Tek satır", kpiLayoutGrid: "Izgara",
            kpiReset: "Sıfırla", kpiResetToast: "KPI çubuğu varsayılanlara döndürüldü",
            kpiTabSelected: "Seçilenler", kpiTabDerived: "Hesaplanan", kpiTabRegisters: "Kayıtlar",
            kpiEmptyCta: "KPI çubuğunu özelleştir", kpiNoSelected: "Henüz KPI seçilmedi",
            kpiNoMatch: "Eşleşen ölçüm veya kayıt yok",
            kpiMoveUp: "Öne taşı", kpiMoveDown: "Arkaya taşı", kpiRemove: "KPI çubuğundan kaldır",
            kpiDragReorder: "Sıralamak için sürükleyin", kpiScrollLeft: "KPI'ları sola kaydır", kpiScrollRight: "KPI'ları sağa kaydır",
            kpiReorderHint: "{label} {pos}. konuma taşındı", kpiTypeDerived: "Hesap"
        },
        pl: {
            kpiStripAria: "Pasek KPI telemetrii", kpiCustomize: "Dostosuj pasek KPI", kpiPopoverTitle: "Pasek KPI",
            kpiSearchPh: "Szukaj metryk, rejestrów, R…", kpiLayoutAria: "Układ paska KPI",
            kpiLayoutRibbon: "Jeden wiersz", kpiLayoutGrid: "Siatka",
            kpiReset: "Resetuj", kpiResetToast: "Przywrócono domyślny pasek KPI",
            kpiTabSelected: "Wybrane", kpiTabDerived: "Obliczone", kpiTabRegisters: "Rejestry",
            kpiEmptyCta: "Dostosuj pasek KPI", kpiNoSelected: "Nie wybrano jeszcze żadnych KPI",
            kpiNoMatch: "Brak pasujących metryk lub rejestrów",
            kpiMoveUp: "Przesuń wcześniej", kpiMoveDown: "Przesuń później", kpiRemove: "Usuń z paska KPI",
            kpiDragReorder: "Przeciągnij, aby zmienić kolejność", kpiScrollLeft: "Przewiń KPI w lewo", kpiScrollRight: "Przewiń KPI w prawo",
            kpiReorderHint: "Przeniesiono {label} na pozycję {pos}", kpiTypeDerived: "Oblicz."
        },
        nl: {
            kpiStripAria: "Telemetrie KPI-balk", kpiCustomize: "KPI-balk aanpassen", kpiPopoverTitle: "KPI-balk",
            kpiSearchPh: "Zoek metingen, registers, R…", kpiLayoutAria: "Indeling KPI-balk",
            kpiLayoutRibbon: "Eén rij", kpiLayoutGrid: "Raster",
            kpiReset: "Herstel", kpiResetToast: "KPI-balk hersteld naar standaard",
            kpiTabSelected: "Geselecteerd", kpiTabDerived: "Berekend", kpiTabRegisters: "Registers",
            kpiEmptyCta: "KPI-balk aanpassen", kpiNoSelected: "Nog geen KPI's geselecteerd",
            kpiNoMatch: "Geen overeenkomende metingen of registers",
            kpiMoveUp: "Eerder plaatsen", kpiMoveDown: "Later plaatsen", kpiRemove: "Verwijderen uit KPI-balk",
            kpiDragReorder: "Sleep om te herschikken", kpiScrollLeft: "KPI's naar links scrollen", kpiScrollRight: "KPI's naar rechts scrollen",
            kpiReorderHint: "{label} verplaatst naar positie {pos}", kpiTypeDerived: "Berek."
        },
        sv: {
            kpiStripAria: "Telemetri KPI-rad", kpiCustomize: "Anpassa KPI-rad", kpiPopoverTitle: "KPI-rad",
            kpiSearchPh: "Sök mätvärden, register, R…", kpiLayoutAria: "Layout för KPI-rad",
            kpiLayoutRibbon: "En rad", kpiLayoutGrid: "Rutnät",
            kpiReset: "Återställ", kpiResetToast: "KPI-raden återställdes till standard",
            kpiTabSelected: "Valda", kpiTabDerived: "Beräknade", kpiTabRegisters: "Register",
            kpiEmptyCta: "Anpassa KPI-rad", kpiNoSelected: "Inga KPI:er valda än",
            kpiNoMatch: "Inga matchande mätvärden eller register",
            kpiMoveUp: "Flytta tidigare", kpiMoveDown: "Flytta senare", kpiRemove: "Ta bort från KPI-raden",
            kpiDragReorder: "Dra för att ändra ordning", kpiScrollLeft: "Bläddra KPI:er åt vänster", kpiScrollRight: "Bläddra KPI:er åt höger",
            kpiReorderHint: "Flyttade {label} till plats {pos}", kpiTypeDerived: "Ber."
        },
        da: {
            kpiStripAria: "Telemetri KPI-linje", kpiCustomize: "Tilpas KPI-linje", kpiPopoverTitle: "KPI-linje",
            kpiSearchPh: "Søg målinger, registre, R…", kpiLayoutAria: "Layout for KPI-linje",
            kpiLayoutRibbon: "Én række", kpiLayoutGrid: "Gitter",
            kpiReset: "Nulstil", kpiResetToast: "KPI-linjen blev gendannet til standard",
            kpiTabSelected: "Valgte", kpiTabDerived: "Beregnede", kpiTabRegisters: "Registre",
            kpiEmptyCta: "Tilpas KPI-linje", kpiNoSelected: "Ingen KPI'er valgt endnu",
            kpiNoMatch: "Ingen matchende målinger eller registre",
            kpiMoveUp: "Flyt frem", kpiMoveDown: "Flyt tilbage", kpiRemove: "Fjern fra KPI-linjen",
            kpiDragReorder: "Træk for at ændre rækkefølge", kpiScrollLeft: "Rul KPI'er til venstre", kpiScrollRight: "Rul KPI'er til højre",
            kpiReorderHint: "Flyttede {label} til plads {pos}", kpiTypeDerived: "Ber."
        },
        fi: {
            kpiStripAria: "Telemetrian KPI-palkki", kpiCustomize: "Mukauta KPI-palkkia", kpiPopoverTitle: "KPI-palkki",
            kpiSearchPh: "Hae suureita, rekistereitä, R…", kpiLayoutAria: "KPI-palkin asettelu",
            kpiLayoutRibbon: "Yksi rivi", kpiLayoutGrid: "Ruudukko",
            kpiReset: "Palauta", kpiResetToast: "KPI-palkki palautettiin oletusarvoihin",
            kpiTabSelected: "Valitut", kpiTabDerived: "Lasketut", kpiTabRegisters: "Rekisterit",
            kpiEmptyCta: "Mukauta KPI-palkkia", kpiNoSelected: "KPI-arvoja ei ole vielä valittu",
            kpiNoMatch: "Ei vastaavia suureita tai rekistereitä",
            kpiMoveUp: "Siirrä aiemmaksi", kpiMoveDown: "Siirrä myöhemmäksi", kpiRemove: "Poista KPI-palkista",
            kpiDragReorder: "Järjestä vetämällä", kpiScrollLeft: "Vieritä KPI-arvoja vasemmalle", kpiScrollRight: "Vieritä KPI-arvoja oikealle",
            kpiReorderHint: "{label} siirrettiin sijaintiin {pos}", kpiTypeDerived: "Lask."
        }
    };

    var SCADA_REG_UX_DICT = {
        en: { rwPulseConfirm: "Confirm?", rwPulseSent: "Sent", cmdPendingOne: "1 pending change", cmdPendingFmt: "{n} pending changes", cmdPendingBadge: "{n} pending", cmdPinnedCountFmt: "{n} pinned" },
        it: { rwPulseConfirm: "Conferma?", rwPulseSent: "Inviato", cmdPendingOne: "1 modifica da applicare", cmdPendingFmt: "{n} modifiche da applicare", cmdPendingBadge: "{n} da applicare", cmdPinnedCountFmt: "{n} fissati" },
        de: { rwPulseConfirm: "Bestätigen?", rwPulseSent: "Gesendet", cmdPendingOne: "1 offene Änderung", cmdPendingFmt: "{n} offene Änderungen", cmdPendingBadge: "{n} offen", cmdPinnedCountFmt: "{n} angeheftet" },
        fr: { rwPulseConfirm: "Confirmer ?", rwPulseSent: "Envoyé", cmdPendingOne: "1 modif. à appliquer", cmdPendingFmt: "{n} modifs à appliquer", cmdPendingBadge: "{n} à appliquer", cmdPinnedCountFmt: "{n} épinglés" },
        es: { rwPulseConfirm: "¿Confirmar?", rwPulseSent: "Enviado", cmdPendingOne: "1 cambio pendiente", cmdPendingFmt: "{n} cambios pendientes", cmdPendingBadge: "{n} pend.", cmdPinnedCountFmt: "{n} fijados" },
        zh: { rwPulseConfirm: "确认执行？", rwPulseSent: "已发送", cmdPendingOne: "1 项待应用修改", cmdPendingFmt: "{n} 项待应用修改", cmdPendingBadge: "{n} 待应用", cmdPinnedCountFmt: "已固定 {n} 项" },
        pt: { rwPulseConfirm: "Confirmar?", rwPulseSent: "Enviado", cmdPendingOne: "1 alteração pendente", cmdPendingFmt: "{n} alterações pendentes", cmdPendingBadge: "{n} pend.", cmdPinnedCountFmt: "{n} fixados" },
        ru: { rwPulseConfirm: "Подтвердить?", rwPulseSent: "Отправлено", cmdPendingOne: "1 несохр. изменение", cmdPendingFmt: "Несохр. изменений: {n}", cmdPendingBadge: "{n} ожид.", cmdPinnedCountFmt: "Закрепл.: {n}" },
        ja: { rwPulseConfirm: "実行確認？", rwPulseSent: "送信済", cmdPendingOne: "未適用の変更 1 件", cmdPendingFmt: "未適用の変更 {n} 件", cmdPendingBadge: "未適用 {n}", cmdPinnedCountFmt: "固定 {n} 件" },
        ko: { rwPulseConfirm: "확인?", rwPulseSent: "전송됨", cmdPendingOne: "적용 대기 1건", cmdPendingFmt: "적용 대기 {n}건", cmdPendingBadge: "대기 {n}", cmdPinnedCountFmt: "고정 {n}개" },
        tr: { rwPulseConfirm: "Onayla?", rwPulseSent: "Gönderildi", cmdPendingOne: "1 bekleyen değişiklik", cmdPendingFmt: "{n} bekleyen değişiklik", cmdPendingBadge: "{n} bekliyor", cmdPinnedCountFmt: "{n} sabit" },
        pl: { rwPulseConfirm: "Potwierdzić?", rwPulseSent: "Wysłano", cmdPendingOne: "1 oczekująca zmiana", cmdPendingFmt: "Oczekujące zmiany: {n}", cmdPendingBadge: "{n} oczek.", cmdPinnedCountFmt: "Przypięte: {n}" },
        nl: { rwPulseConfirm: "Bevestigen?", rwPulseSent: "Verzonden", cmdPendingOne: "1 openstaande wijziging", cmdPendingFmt: "{n} openstaande wijzigingen", cmdPendingBadge: "{n} open", cmdPinnedCountFmt: "{n} vastgezet" },
        sv: { rwPulseConfirm: "Bekräfta?", rwPulseSent: "Skickat", cmdPendingOne: "1 väntande ändring", cmdPendingFmt: "{n} väntande ändringar", cmdPendingBadge: "{n} väntar", cmdPinnedCountFmt: "{n} fästa" },
        da: { rwPulseConfirm: "Bekræft?", rwPulseSent: "Sendt", cmdPendingOne: "1 ventende ændring", cmdPendingFmt: "{n} ventende ændringer", cmdPendingBadge: "{n} venter", cmdPinnedCountFmt: "{n} fastgjort" },
        fi: { rwPulseConfirm: "Vahvista?", rwPulseSent: "Lähetetty", cmdPendingOne: "1 odottava muutos", cmdPendingFmt: "{n} odottavaa muutosta", cmdPendingBadge: "{n} odottaa", cmdPinnedCountFmt: "{n} kiinnitetty" }
    };

    Object.keys(SCADA_REG_CMD_DICT).forEach(function (lang) {
        if (SCADA_UI_DICT[lang]) Object.assign(SCADA_UI_DICT[lang], SCADA_REG_CMD_DICT[lang]);
    });
    Object.keys(SCADA_KPI_DICT).forEach(function (lang) {
        if (SCADA_UI_DICT[lang]) Object.assign(SCADA_UI_DICT[lang], SCADA_KPI_DICT[lang]);
    });
    Object.keys(SCADA_REG_UX_DICT).forEach(function (lang) {
        if (SCADA_UI_DICT[lang]) Object.assign(SCADA_UI_DICT[lang], SCADA_REG_UX_DICT[lang]);
    });

    /* ========================================================================
     * HVAC TECHNICAL CONCEPTS GLOSSARY (14 NON-IT/EN LANGUAGES)
     * Mapped directly to conceptKey values in config/siemens-ar1-scada.js.
     * IT and EN always use the authoritative strings embedded in siemens-ar1-scada.js.
     * ======================================================================== */
    var HVAC_CONCEPTS_DICT = {
        unit_operating_status: { de: "Gerätebetriebszustand", fr: "État de fonctionnement", es: "Estado operativo", zh: "机组运行状态", pt: "Estado operacional", ru: "Рабочий статус агрегата", ja: "ユニット運転状態", ko: "유닛 운전 상태", tr: "Ünite çalışma durumu", pl: "Stan pracy jednostki", nl: "Bedrijfsstatus unit", sv: "Driftstatus enhet", da: "Enhedsdriftsstatus", fi: "Yksikön käyttötila" },
        unit_operating_mode: { de: "Betriebsart (Kühlen/Heizen)", fr: "Mode de fonctionnement", es: "Modo de operación", zh: "机组运行模式", pt: "Modo operacional", ru: "Режим работы (Охл./Нагр.)", ja: "運転モード", ko: "운전 모드", tr: "Çalışma modu", pl: "Tryb pracy", nl: "Bedrijfsmodus", sv: "Driftläge", da: "Driftstilstand", fi: "Toimintatila" },
        setpoint_thermoregulation: { de: "Haupt-Temperatursollwert", fr: "Consigne température principale", es: "Consigna temperatura principal", zh: "温控主设定温度", pt: "Setpoint temperatura principal", ru: "Основная уставка температуры", ja: "主温度設定値", ko: "주 온도 설정값", tr: "Ana sıcaklık ayar noktası", pl: "Główna nastawa temperatury", nl: "Hoofd-temperatuursetpoint", sv: "Huvudbörvärde temperatur", da: "Hovedsetpunkt temperatur", fi: "Pääasetuslämpötila" },
        active_return_temp_setpoint: { de: "Aktiver Rückluft-Sollwert", fr: "Consigne reprise active", es: "Consigna activa de retorno", zh: "当前有效回风温度设定", pt: "Setpoint ativo de retorno", ru: "Активная уставка возврата", ja: "有効還気温度設定値", ko: "활성 환기 온도 설정값", tr: "Aktif dönüş sıcaklık seti", pl: "Aktywna nastawa powrotu", nl: "Actief retour-setpoint", sv: "Aktivt börvärde frånluft", da: "Aktivt retursetpunkt", fi: "Aktiivinen paluuilman asetus" },
        return_air_temp: { de: "Rücklufttemperatur", fr: "Température air de reprise", es: "Temperatura aire de retorno", zh: "回风温度", pt: "Temperatura ar de retorno", ru: "Температура возвратного воздуха", ja: "還気温度", ko: "환기 온도", tr: "Dönüş havası sıcaklığı", pl: "Temperatura powietrza powrotnego", nl: "Retourluchttemperatuur", sv: "Frånluftstemperatur", da: "Returlufttemperatur", fi: "Paluuilman lämpötila" },
        outdoor_air_temp: { de: "Außenlufttemperatur", fr: "Température air extérieur", es: "Temperatura aire exterior", zh: "室外新风温度", pt: "Temperatura ar exterior", ru: "Температура наружного воздуха", ja: "外気温度", ko: "외기 온도", tr: "Dış hava sıcaklığı", pl: "Temperatura powietrza zewnętrznego", nl: "Buitenluchttemperatuur", sv: "Uteluftstemperatur", da: "Udelufttemperatur", fi: "Ulkoilman lämpötila" },
        supply_air_temp: { de: "Zulufttemperatur", fr: "Température air soufflé", es: "Temperatura aire de impulsión", zh: "送风温度", pt: "Temperatura ar de insuflação", ru: "Температура приточного воздуха", ja: "給気温度", ko: "급기 온도", tr: "Üfleme havası sıcaklığı", pl: "Temperatura powietrza nawiewanego", nl: "Toevoerluchttemperatuur", sv: "Tilluftstemperatur", da: "Indblæsningstemperatur", fi: "Tuloilman lämpötila" },
        return_air_rh: { de: "Relative Rückluftfeuchte", fr: "Humidité relative reprise", es: "Humedad relativa retorno", zh: "回风相对湿度", pt: "Humidade relativa retorno", ru: "Отн. влажность возврата", ja: "還気相対湿度", ko: "환기 상대습도", tr: "Dönüş havası bağıl nemi", pl: "Wilgotność wzgl. powrotu", nl: "Relatieve retourvochtigheid", sv: "Rel. fuktighet frånluft", da: "Rel. fugtighed retur", fi: "Paluuilman suhteellinen kosteus" },
        outdoor_air_rh: { de: "Relative Außenluftfeuchte", fr: "Humidité relative extérieure", es: "Humedad relativa exterior", zh: "室外相对湿度", pt: "Humidade relativa exterior", ru: "Отн. влажность наружная", ja: "外気相対湿度", ko: "외기 상대습도", tr: "Dış hava bağıl nemi", pl: "Wilgotność wzgl. zewnętrzna", nl: "Relatieve buitenvochtigheid", sv: "Rel. fuktighet uteluft", da: "Rel. fugtighed ude", fi: "Ulkoilman suhteellinen kosteus" },
        supply_air_rh: { de: "Relative Zuluftfeuchte", fr: "Humidité relative soufflage", es: "Humedad relativa impulsión", zh: "送风相对湿度", pt: "Humidade relativa insuflação", ru: "Отн. влажность притока", ja: "給気相対湿度", ko: "급기 상대습도", tr: "Üfleme havası bağıl nemi", pl: "Wilgotność wzgl. nawiewu", nl: "Relatieve toevoervochtigheid", sv: "Rel. fuktighet tilluft", da: "Rel. fugtighed indblæsning", fi: "Tuloilman suhteellinen kosteus" },
        return_air_co2: { de: "CO2-Konzentration Rückluft", fr: "CO2 air de reprise", es: "CO2 aire de retorno", zh: "回风 CO2 浓度", pt: "CO2 ar de retorno", ru: "CO2 возвратного воздуха", ja: "還気 CO2 濃度", ko: "환기 CO2 농도", tr: "Dönüş havası CO2", pl: "Stężenie CO2 powrotu", nl: "CO2 retourlucht", sv: "CO2 frånluft", da: "CO2 returluft", fi: "Paluuilman CO2" },
        supply_fan_modulation: { de: "Zuluftventilator Modulation", fr: "Modulation ventilateur soufflage", es: "Modulación ventilador impulsión", zh: "送风机调速信号", pt: "Modulação ventilador insuflação", ru: "Модуляция приточного вент.", ja: "給気ファン変調", ko: "급기 팬 변조", tr: "Üfleme fanı modülasyonu", pl: "Modulacja wentylatora nawiewu", nl: "Toevoerventilator modulatie", sv: "Tilluftsfläkt modulering", da: "Indblæsningsventilator", fi: "Tuloilmapuhaltimen ohjaus" },
        outdoor_damper_modulation: { de: "Außenluftklappe Öffnung", fr: "Ouverture registre air neuf", es: "Apertura compuerta exterior", zh: "新风阀开度", pt: "Abertura registo ar exterior", ru: "Заслонка наружного воздуха", ja: "外気ダンパー開度", ko: "외기 댐퍼 개도", tr: "Dış hava damperi", pl: "Przepustnica powietrza zewn.", nl: "Buitenluchtklep opening", sv: "Uteluftsspjäll öppning", da: "Udeluftsspjæld åbning", fi: "Ulkoilmapellin asento" },
        exhaust_fan_modulation: { de: "Fortluftventilator Modulation", fr: "Modulation ventilateur extraction", es: "Modulación ventilador extracción", zh: "排风机调速信号", pt: "Modulação ventilador extração", ru: "Модуляция вытяжного вент.", ja: "排気ファン変調", ko: "배기 팬 변조", tr: "Egzoz fanı modülasyonu", pl: "Modulacja wentylatora wywiewu", nl: "Afvoerventilator modulatie", sv: "Frånluftsfläkt modulering", da: "Udsugningsventilator", fi: "Poistoilmapuhaltimen ohjaus" },
        calculated_supply_airflow: { de: "Berechneter Zuluftvolumenstrom", fr: "Débit d'air soufflé calculé", es: "Caudal de impulsión calculado", zh: "计算送风量", pt: "Caudal de insuflação calculado", ru: "Расчетный расход притока", ja: "算出給気風量", ko: "계산 급기 풍량", tr: "Hesaplanan üfleme debisi", pl: "Obliczony przepływ nawiewu", nl: "Berekend toevoerdebiet", sv: "Beräknat tilluftsflöde", da: "Beregnet indblæsningsflow", fi: "Laskettu tuloilmavirta" },
        supply_duct_diff_pressure: { de: "Differenzdruck Zuluftkanal", fr: "Pression statique gaine soufflage", es: "Presión diferencial impulsión", zh: "送风管静压差", pt: "Pressão diferencial insuflação", ru: "Перепад давления в притоке", ja: "給気ダクト差圧", ko: "급기 덕트 차압", tr: "Üfleme kanalı fark basıncı", pl: "Różnica ciśnień nawiewu", nl: "Drukverschil toevoerkanaal", sv: "Differenstryck tilluftskanal", da: "Differenstryk indblæsning", fi: "Tuloilmakanavan paine-ero" },
        total_thermoregulator_demand: { de: "Gesamtleistungsanforderung", fr: "Demande totale régulateur", es: "Demanda total regulador", zh: "温控总负荷需求", pt: "Pedido total regulador", ru: "Общий запрос нагрузки", ja: "総負荷要求", ko: "총 부하 요구", tr: "Toplam kapasite talebi", pl: "Całkowite zapotrzebowanie", nl: "Totale capaciteitsvraag", sv: "Totalt effektbehov", da: "Samlet kapacitetsbehov", fi: "Kokonaiskuormituspyyntö" },
        circuit_engaged_capacity: { de: "Abgerufene Kälteleistung", fr: "Puissance circuit engagée", es: "Capacidad circuito activa", zh: "回路投入负荷", pt: "Capacidade circuito ativa", ru: "Задействованная мощность контура", ja: "回路稼働容量", ko: "회로 가동 용량", tr: "Devre kapasitesi", pl: "Obciążenie obiegu", nl: "Ingeschakelde circuitcapaciteit", sv: "Inkopplad kretskapacitet", da: "Indkoblet kredskapacitet", fi: "Piirin kuormitus" },
        circuit_discharge_temp: { de: "Heißgas-Drucktemperatur", fr: "Température refoulement gaz", es: "Temperatura descarga gas", zh: "压缩机排气温度", pt: "Temperatura descarga gás", ru: "Температура нагнетания газа", ja: "吐出ガス温度", ko: "토출 가스 온도", tr: "Basma gazı sıcaklığı", pl: "Temperatura tłoczenia gazu", nl: "Persgastemperatuur", sv: "Hetgastemperatur", da: "Afgangsgastemperatur", fi: "Kuumakaasulämpötila" },
        circuit_suction_temp: { de: "Sauggastemperatur", fr: "Température aspiration gaz", es: "Temperatura aspiración gas", zh: "压缩机吸气温度", pt: "Temperatura aspiração gás", ru: "Температура всасывания газа", ja: "吸入ガス温度", ko: "흡입 가스 온도", tr: "Emiş gazı sıcaklığı", pl: "Temperatura ssania gazu", nl: "Zuiggastemperatuur", sv: "Suggastemperatur", da: "Sugegastemperatur", fi: "Imukaasulämpötila" },
        circuit_discharge_pressure: { de: "Hochdruck / Verflüssigungsdruck", fr: "Haute pression refoulement", es: "Alta presión descarga", zh: "排气高压", pt: "Alta pressão descarga", ru: "Высокое давление нагнетания", ja: "高圧（吐出圧力）", ko: "고압 (토출 압력)", tr: "Yüksek basınç (Basma)", pl: "Wysokie ciśnienie tłoczenia", nl: "Hogedruk / persdruk", sv: "Högtryck (kondensering)", da: "Højtryk (afgang)", fi: "Korkeapaine" },
        circuit_suction_pressure: { de: "Niederdruck / Saugdruck", fr: "Basse pression aspiration", es: "Baja presión aspiración", zh: "吸气低压", pt: "Baixa pressão aspiração", ru: "Низкое давление всасывания", ja: "低圧（吸入圧力）", ko: "저압 (흡입 압력)", tr: "Alçak basınç (Emiş)", pl: "Niskie ciśnienie ssania", nl: "Lagedruk / zuigdruk", sv: "Lågtryck (sug)", da: "Lavtryk (sug)", fi: "Matalapaine" },
        circuit_source_fan_modulation: { de: "Außenlüfter Modulation", fr: "Ventilateur source externe", es: "Ventilador fuente exterior", zh: "室外冷凝风机调速", pt: "Ventilador fonte exterior", ru: "Вентилятор наружного блока", ja: "室外ファン変調", ko: "실외 팬 변조", tr: "Dış kaynak fanı", pl: "Wentylator źródła zewn.", nl: "Buitenventilator modulatie", sv: "Utomhusfläkt modulering", da: "Udeblæser modulering", fi: "Ulkopuhaltimen ohjaus" },
        compressor_detailed_state: { de: "Verdichterstatus", fr: "État compresseur", es: "Estado compresor", zh: "压缩机状态", pt: "Estado compressor", ru: "Состояние компрессора", ja: "圧縮機状態", ko: "압축기 상태", tr: "Kompresör durumu", pl: "Stan sprężarki", nl: "Compressorstatus", sv: "Kompressorstatus", da: "Kompressorstatus", fi: "Kompressorin tila" },
        active_electrical_power: { de: "Elektrische Wirkleistung", fr: "Puissance électrique active", es: "Potencia eléctrica activa", zh: "有功电功率", pt: "Potência elétrica ativa", ru: "Активная эл. мощность", ja: "有効消費電力", ko: "유효 소비 전력", tr: "Aktif elektrik gücü", pl: "Moc elektryczna czynna", nl: "Actief elektrisch vermogen", sv: "Aktiv eleffekt", da: "Aktiv eleffekt", fi: "Pätöteho" },
        total_enthalpy_thermal_power: { de: "Thermische Gesamtleistung (Enthalpie)", fr: "Puissance thermique totale", es: "Potencia térmica total", zh: "总焓差制冷/制热量", pt: "Potência térmica total", ru: "Полная тепловая мощность", ja: "全熱能力（エンタルピ）", ko: "전열 용량 (엔탈피)", tr: "Toplam termal kapasite", pl: "Całkowita moc termiczna", nl: "Totaal thermisch vermogen", sv: "Total termisk effekt", da: "Samlet termisk ydelse", fi: "Kokonaisteho (entalpia)" },
        sensible_enthalpy_thermal_power: { de: "Sensible Leistung", fr: "Puissance sensible", es: "Potencia sensible", zh: "显热能力", pt: "Potência sensível", ru: "Явная мощность", ja: "顕熱能力", ko: "현열 용량", tr: "Duyulur kapasite", pl: "Moc jawna", nl: "Voelbaar vermogen", sv: "Sensibel effekt", da: "Sensibel ydelse", fi: "Tuntuva teho" },
        cumulative_alarm_status: { de: "Sammelalarm Status", fr: "État alarme globale", es: "Estado alarma global", zh: "综合报警状态", pt: "Estado alarme global", ru: "Суммарная авария", ja: "一括アラーム状態", ko: "종합 알람 상태", tr: "Genel alarm durumu", pl: "Alarm zbiorczy", nl: "Verzamelalarm status", sv: "Summalarm status", da: "Samlealarm status", fi: "Yhteishälytys" },
        cmd_alarm_reset: { de: "Alarm-Reset Befehl", fr: "Commande reset alarmes", es: "Comando reset alarmas", zh: "远程报警复位", pt: "Comando reset alarmes", ru: "Сброс аварий", ja: "アラームリセット指令", ko: "알람 리셋 명령", tr: "Alarm sıfırlama", pl: "Reset alarmów", nl: "Alarmreset opdracht", sv: "Larmåterställning", da: "Alarmnulstilling", fi: "Hälytysten kuittaus" }
    };

    function getLang() {
        if (global.ClivetShell && global.ClivetShell.i18n) {
            return global.ClivetShell.i18n.getCurrentLang();
        }
        return "en";
    }

    function t(key, vars) {
        var lang = getLang();
        var dict = SCADA_UI_DICT[lang] || SCADA_UI_DICT.en;
        var str = dict[key] !== undefined ? dict[key] : (SCADA_UI_DICT.en[key] !== undefined ? SCADA_UI_DICT.en[key] : "");
        if (!str && global.ClivetShell && global.ClivetShell.i18n) {
            str = global.ClivetShell.i18n.t(key, vars);
        }
        str = String(str || "");
        if (vars && typeof vars === "object") {
            str = str.replace(/\{([^{}]+)\}/g, function (tok, k) {
                return Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : tok;
            });
        }
        return str;
    }

    function resolveRegisterText(reg) {
        if (!reg) return { label: "", shortLabel: "", desc: "" };
        var lang = getLang();
        if (reg.i18n && reg.i18n[lang]) {
            return reg.i18n[lang];
        }
        var en = (reg.i18n && reg.i18n.en) ? reg.i18n.en : { label: reg.id, shortLabel: reg.id, desc: "" };
        if (lang !== "en" && lang !== "it" && reg.conceptKey && HVAC_CONCEPTS_DICT[reg.conceptKey] && HVAC_CONCEPTS_DICT[reg.conceptKey][lang]) {
            var baseLbl = HVAC_CONCEPTS_DICT[reg.conceptKey][lang];
            var suffix = "";
            if (reg.group === "circuit_1") suffix = " (C1)";
            else if (reg.group === "circuit_2") suffix = " (C2)";
            if (reg.addr === 103 || reg.addr === 203 || reg.addr === 99 || reg.addr === 199 || reg.addr === 101 || reg.addr === 201 || reg.addr === 112 || reg.addr === 212) {
                suffix = " #1" + suffix;
            } else if (reg.addr === 104 || reg.addr === 204 || reg.addr === 100 || reg.addr === 200 || reg.addr === 102 || reg.addr === 202 || reg.addr === 113 || reg.addr === 213) {
                suffix = " #2" + suffix;
            }
            return {
                label: baseLbl + suffix,
                shortLabel: (baseLbl.length > 16 ? en.shortLabel : (baseLbl + suffix)),
                desc: en.desc
            };
        }
        return en;
    }

    function resolveEnumText(reg, value) {
        if (!reg || !reg.enumMap) return { label: String(value), tone: "neutral" };
        var entry = reg.enumMap[value];
        if (!entry) return { label: String(value), tone: "neutral" };
        var lang = getLang();
        if (entry[lang]) return { label: entry[lang], tone: entry.tone || "neutral" };
        if (entry.key) {
            var translated = t("enum_" + entry.key);
            if (translated) return { label: translated, tone: entry.tone || "neutral" };
        }
        return { label: entry.en || entry.it || String(value), tone: entry.tone || "neutral" };
    }

    function resolveEnumShortText(reg, value) {
        if (!reg || !reg.enumMap) return { label: String(value), tone: "neutral" };
        var entry = reg.enumMap[value];
        if (!entry) return { label: String(value), tone: "neutral" };
        if (entry.key) {
            var translated = t("enum_" + entry.key);
            if (translated) return { label: translated, tone: entry.tone || "neutral" };
        }
        return resolveEnumText(reg, value);
    }

    function resolveGroupLabel(grp) {
        if (!grp) return "";
        var lang = getLang();
        if (grp[lang]) return grp[lang];
        var translated = t("grp_" + grp.id);
        return translated || grp.en || grp.it || grp.id;
    }

    function resolveSimpleI18n(obj) {
        if (!obj) return "";
        var lang = getLang();
        if (obj[lang]) return obj[lang];
        return obj.en || obj.it || obj.id || "";
    }

    function resolveDerivedText(drv) {
        if (!drv) return { label: "", shortLabel: "", desc: "" };
        var lang = getLang();
        if (drv.i18n && drv.i18n[lang]) return drv.i18n[lang];
        return (drv.i18n && drv.i18n.en) ? drv.i18n.en : { label: drv.id, shortLabel: drv.id, desc: "" };
    }

    function resolveAlarmBitText(bitEntry) {
        if (!bitEntry) return "";
        var lang = getLang();
        return bitEntry[lang] || bitEntry.en || bitEntry.it || bitEntry.code || "";
    }

    function resolveBitmapTitle(bmpEntry) {
        if (!bmpEntry) return "";
        var lang = getLang();
        return lang === "it" ? (bmpEntry.titleIt || bmpEntry.titleEn || "") : (bmpEntry.titleEn || bmpEntry.titleIt || "");
    }

    function resolveSeverityLabel(sev) {
        if (sev === "critical") return t("sevCritical");
        if (sev === "probe") return t("sevProbe");
        if (sev === "warning") return t("sevWarning");
        return t("sevInfo");
    }

    function getToolDictForShell() {
        return SCADA_UI_DICT;
    }

    global.ClivetScadaI18n = Object.freeze({
        t: t,
        getLang: getLang,
        displayUnit: function (unit) { return unit === "m3/h" ? "m³/h" : unit; },
        getToolDictForShell: getToolDictForShell,
        resolveRegisterText: resolveRegisterText,
        resolveEnumText: resolveEnumText,
        resolveEnumShortText: resolveEnumShortText,
        resolveGroupLabel: resolveGroupLabel,
        resolveSimpleI18n: resolveSimpleI18n,
        resolveDerivedText: resolveDerivedText,
        resolveAlarmBitText: resolveAlarmBitText,
        resolveBitmapTitle: resolveBitmapTitle,
        resolveSeverityLabel: resolveSeverityLabel
    });
})(typeof window !== "undefined" ? window : globalThis);
