/* ============================================================================
 * CLIVET DIAGNOSTIC SUITE — SHARED MODBUS RTU ENGINE, SERIAL UI & SIMULATOR
 * File: shared/clivet-modbus.js
 * Dependencies: shared/clivet-shell.js, shared/clivet-modbus.css
 * 100% Offline, file:// + https:// Compatible, Zero-CORS, Classic IIFE
 * Exposes: window.ClivetModbus
 * ============================================================================ */

(function (global) {
    "use strict";

    var VALID_BAUD_RATES = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200];
    var VALID_STOP_BITS = [1, 2];
    var VALID_PARITIES = ["none", "even", "odd"];
    var VALID_POLL_MS = [500, 1000, 2000, 5000];
    var MAX_INSPECTOR_FRAMES = 400;

    var USB_UART_VENDORS = {
        0x0403: "FTDI USB-RS485",
        0x10C4: "Silicon Labs CP210x",
        0x1A86: "WCH CH340/CH341",
        0x067B: "Prolific PL2303",
        0x0483: "STMicroelectronics Virtual COM",
        0x04D8: "Microchip USB-UART",
        0x2341: "Arduino USB Serial",
        0x16C0: "V-USB Serial"
    };

    var ICON_DB9 =
        '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.75">' +
        '<path stroke-linecap="round" stroke-linejoin="round" d="M3.75 8.5A2.25 2.25 0 016 6.25h12a2.25 2.25 0 012.25 2.25l-.85 7.25a2.25 2.25 0 01-2.24 2H6.84a2.25 2.25 0 01-2.24-2L3.75 8.5z"></path>' +
        '<circle cx="7.2" cy="10.25" r="0.8" fill="currentColor" stroke="none"></circle>' +
        '<circle cx="9.6" cy="10.25" r="0.8" fill="currentColor" stroke="none"></circle>' +
        '<circle cx="12" cy="10.25" r="0.8" fill="currentColor" stroke="none"></circle>' +
        '<circle cx="14.4" cy="10.25" r="0.8" fill="currentColor" stroke="none"></circle>' +
        '<circle cx="16.8" cy="10.25" r="0.8" fill="currentColor" stroke="none"></circle>' +
        '<circle cx="8.4" cy="13.75" r="0.8" fill="currentColor" stroke="none"></circle>' +
        '<circle cx="10.8" cy="13.75" r="0.8" fill="currentColor" stroke="none"></circle>' +
        '<circle cx="13.2" cy="13.75" r="0.8" fill="currentColor" stroke="none"></circle>' +
        '<circle cx="15.6" cy="13.75" r="0.8" fill="currentColor" stroke="none"></circle>' +
        "</svg>";

    var ICON_WAVE =
        '<svg aria-hidden="true" width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M3 12h3.5l2.5-6.5 4 13 3-6.5H21"></path>' +
        "</svg>";

    var ICON_BUS =
        '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z"></path>' +
        "</svg>";

    var ICON_CHECK =
        '<svg aria-hidden="true" class="cmb-opt-check" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
        '<polyline points="5 13 9.5 17.5 19 7"></polyline></svg>';

    var ICON_CHEVRON =
        '<svg aria-hidden="true" class="cmb-select-chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">' +
        '<path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"></path></svg>';

    var ICON_PLUS =
        '<svg aria-hidden="true" width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 5v14M5 12h14"></path></svg>';

    var ICON_INFO_SM =
        '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
        '<circle cx="12" cy="12" r="9"></circle><path d="M12 8v4m0 4h.01"></path></svg>';

    var MODBUS_DICT = {
        en: {
            connTitle: "Modbus RS-485 Connection",
            statusDisconnected: "RS-485",
            statusConnected: "RS-485 Live",
            statusDemo: "Demo Live",
            statusBusy: "Connecting...",
            statusError: "Link Error",
            btnDemo: "Demo",
            btnStopDemo: "Stop Demo",
            btnInspector: "RS-485 bus frame inspector",
            btnInspectorShort: "RS-485 Bus",
            btnDisconnect: "Disconnect",
            btnConnect: "Connect",
            btnAuthorize: "Authorize New USB-RS485 Port…",
            btnCancel: "Close",
            btnResetDef: "Reset Defaults",
            activeCfg: "Active RS-485 Profile",
            authorizedPorts: "Authorized USB / Serial Ports",
            noPorts: "No authorized COM ports yet.",
            noPortsHint: "Click 'Authorize New USB-RS485 Port…' to grant access to your USB-RS485 adapter, or start Demo Mode.",
            usbDevice: "USB Serial Adapter",
            genericDevice: "Serial Port",
            portConnected: "Connected",
            portBusy: "Busy",
            webSerialMissing: "Web Serial API unavailable in this browser",
            webSerialMissingDesc: "Physical COM ports require desktop Chrome or Edge. You can still run Demo Mode or replay CSV logs offline.",
            settingsTitle: "Serial & Polling Parameters",
            baudRate: "Baudrate",
            dataBits: "Data bits",
            stopBits: "Stop bits",
            parity: "Parity",
            slaveId: "Slave ID",
            pollInterval: "Polling",
            blockRead: "Cluster Block Read (FC 03)",
            blockReadDesc: "Reads contiguous register clusters in single frames with automatic single-register fallback.",
            parityNone: "None",
            parityEven: "Even",
            parityOdd: "Odd",
            fromDefault: "Controller Default",
            customCached: "Saved Locally",
            hwGuideTitle: "Hardware & Wiring Guide",
            hwRebootNote: "Requires controller reboot after serial setting changes (~{sec}s boot time).",
            hwParamsTitle: "HMI Parameters",
            hwLedsTitle: "Module LED Diagnostics",
            inspTitle: "Modbus Bus Frame Inspector",
            inspPause: "Pause",
            inspResume: "Resume",
            inspClear: "Clear",
            inspExport: "Export (.TXT)",
            inspEmpty: "No Modbus frames captured yet. Connect a COM port or start Demo Mode.",
            inspTime: "Time",
            inspDir: "Type",
            inspAddr: "Target",
            inspLat: "Lat.",
            inspData: "Frame / Status",
            openPortErr: "Unable to open COM port. Ensure it is not in use by another application.",
            portLost: "RS-485 serial link interrupted.",
            writeOk: "Register updated and verified",
            writeErr: "Write failed",
            demoStarted: "R32 Demo Simulator active",
            demoStopped: "Demo Simulator stopped",
            connectedToast: "RS-485 connected",
            disconnectedToast: "RS-485 disconnected",
            reconfiguredToast: "Serial port reconfigured",
            exc01: "Illegal Function (0x01)",
            exc02: "Illegal Data Address (0x02)",
            exc03: "Illegal Data Value (0x03)",
            exc04: "Slave Device Failure (0x04)",
            exc06: "Slave Device Busy (0x06)",
            timeoutErr: "Response timeout",
            crcErr: "CRC mismatch"
        },
        it: {
            connTitle: "Connessione Modbus RS-485",
            statusDisconnected: "RS-485",
            statusConnected: "RS-485 Live",
            statusDemo: "Demo Live",
            statusBusy: "Connessione...",
            statusError: "Errore Bus",
            btnDemo: "Demo",
            btnStopDemo: "Ferma Demo",
            btnInspector: "Ispettore trame bus RS-485",
            btnInspectorShort: "Bus RS-485",
            btnDisconnect: "Disconnetti",
            btnConnect: "Connetti",
            btnAuthorize: "Autorizza nuova porta USB-RS485…",
            btnCancel: "Chiudi",
            btnResetDef: "Ripristina Default",
            activeCfg: "Profilo RS-485 Attivo",
            authorizedPorts: "Porte USB / Seriali Autorizzate",
            noPorts: "Nessuna porta COM autorizzata.",
            noPortsHint: "Clicca 'Autorizza nuova porta USB-RS485…' per abilitare l'adattatore USB-RS485 oppure avvia la modalità Demo.",
            usbDevice: "Adattatore USB Seriale",
            genericDevice: "Porta Seriale",
            portConnected: "Connessa",
            portBusy: "Occupata",
            webSerialMissing: "Web Serial API non disponibile in questo browser",
            webSerialMissingDesc: "Le porte COM fisiche richiedono Chrome o Edge su desktop. Puoi comunque usare la modalità Demo o il replay CSV offline.",
            settingsTitle: "Parametri Seriali & Polling",
            baudRate: "Baudrate",
            dataBits: "Bit dati",
            stopBits: "Bit stop",
            parity: "Parità",
            slaveId: "Slave ID",
            pollInterval: "Polling",
            blockRead: "Lettura a Blocchi (FC 03)",
            blockReadDesc: "Legge i cluster di registri contigui in un solo frame con fallback automatico su lettura singola.",
            parityNone: "Nessuna",
            parityEven: "Pari",
            parityOdd: "Dispari",
            fromDefault: "Predefinito",
            customCached: "Personalizzato salvato",
            hwGuideTitle: "Guida Hardware & Cablaggio",
            hwRebootNote: "Richiede riavvio del controllore dopo la modifica dei parametri seriali (~{sec}s di avvio).",
            hwParamsTitle: "Parametri HMI",
            hwLedsTitle: "Diagnostica LED Modulo",
            inspTitle: "Ispettore Frame Bus Modbus",
            inspPause: "Pausa",
            inspResume: "Riprendi",
            inspClear: "Pulisci",
            inspExport: "Esporta (.TXT)",
            inspEmpty: "Nessun frame Modbus acquisito. Connetti una porta COM o avvia la modalità Demo.",
            inspTime: "Ora",
            inspDir: "Tipo",
            inspAddr: "Target",
            inspLat: "Lat.",
            inspData: "Frame / Stato",
            openPortErr: "Impossibile aprire la porta COM. Verifica che non sia in uso da un'altra applicazione.",
            portLost: "Collegamento seriale RS-485 interrotto.",
            writeOk: "Registro scritto e verificato",
            writeErr: "Scrittura fallita",
            demoStarted: "Simulatore Demo R32 attivo",
            demoStopped: "Simulatore Demo arrestato",
            connectedToast: "RS-485 connesso",
            disconnectedToast: "RS-485 disconnesso",
            reconfiguredToast: "Porta seriale riconfigurata",
            exc01: "Funzione non supportata (0x01)",
            exc02: "Indirizzo non valido (0x02)",
            exc03: "Valore non ammesso (0x03)",
            exc04: "Errore dispositivo slave (0x04)",
            exc06: "Dispositivo occupato (0x06)",
            timeoutErr: "Timeout risposta",
            crcErr: "Errore CRC"
        },
        de: {
            connTitle: "Modbus RS-485 Verbindung", statusDisconnected: "RS-485", statusConnected: "RS-485 Live",
            statusDemo: "Demo Live", statusBusy: "Verbinden...", statusError: "Bus-Fehler", btnDemo: "Demo",
            btnStopDemo: "Demo stoppen", btnInspector: "Bus-Inspektor", btnDisconnect: "Trennen", btnConnect: "Verbinden",
            btnAuthorize: "Neuen Port autorisieren...", btnCancel: "Schließen", btnResetDef: "Standard",
            activeCfg: "Aktives RS-485-Profil", authorizedPorts: "Autorisierte USB- / COM-Ports",
            noPorts: "Keine autorisierten COM-Ports gefunden.", noPortsHint: "Klicken Sie auf 'Neuen Port autorisieren...' oder starten Sie den Demo-Modus.",
            usbDevice: "USB-Seriell-Adapter", genericDevice: "Serieller Port", portConnected: "Verbunden", portBusy: "Belegt",
            webSerialMissing: "Web Serial API nicht verfügbar", webSerialMissingDesc: "Physische COM-Ports erfordern Chrome oder Edge am Desktop. Demo-Modus und CSV-Replay funktionieren offline.",
            settingsTitle: "Serielle & Polling-Parameter", baudRate: "Baudrate", dataBits: "Datenbits", stopBits: "Stoppbits",
            parity: "Parität", slaveId: "Slave-ID", pollInterval: "Polling", blockRead: "Blocklesen (FC 03)",
            blockReadDesc: "Liest zusammenhängende Registercluster je Frame mit automatischem Einzelregister-Fallback.",
            parityNone: "Keine", parityEven: "Gerade", parityOdd: "Ungerade", fromDefault: "Standard", customCached: "Lokal gespeichert",
            hwGuideTitle: "Hardware- & Verdrahtungshilfe", hwRebootNote: "Erfordert Neustart der Steuerung nach Änderungen (~{sec}s Startzeit).",
            hwParamsTitle: "HMI-Parameter", hwLedsTitle: "LED-Diagnose", inspTitle: "Modbus-Bus-Frame-Inspektor",
            inspPause: "Pause", inspResume: "Fortsetzen", inspClear: "Leeren", inspExport: "Export (.TXT)",
            inspEmpty: "Noch keine Modbus-Frames erfasst.", inspTime: "Zeit", inspDir: "Typ", inspAddr: "Ziel", inspLat: "Lat.", inspData: "Frame / Status",
            openPortErr: "COM-Port kann nicht geöffnet werden.", portLost: "RS-485-Verbindung unterbrochen.",
            writeOk: "Register aktualisiert & verifiziert", writeErr: "Schreibfehler", demoStarted: "R32 Demo-Simulator aktiv",
            demoStopped: "Demo-Simulator gestoppt", connectedToast: "RS-485 verbunden", disconnectedToast: "RS-485 getrennt",
            reconfiguredToast: "Serieller Port neu konfiguriert", exc01: "Unzulässige Funktion (0x01)", exc02: "Unzulässige Adresse (0x02)",
            exc03: "Unzulässiger Wert (0x03)", exc04: "Gerätefehler (0x04)", exc06: "Gerät belegt (0x06)", timeoutErr: "Zeitüberschreitung", crcErr: "CRC-Fehler"
        },
        fr: {
            connTitle: "Connexion Modbus RS-485", statusDisconnected: "RS-485", statusConnected: "RS-485 Live",
            statusDemo: "Démo Live", statusBusy: "Connexion...", statusError: "Erreur Bus", btnDemo: "Démo",
            btnStopDemo: "Arrêter Démo", btnInspector: "Inspecteur Bus", btnDisconnect: "Déconnecter", btnConnect: "Connecter",
            btnAuthorize: "Autoriser un port...", btnCancel: "Fermer", btnResetDef: "Défaut",
            activeCfg: "Profil RS-485 Actif", authorizedPorts: "Ports USB / Série Autorisés",
            noPorts: "Aucun port COM autorisé.", noPortsHint: "Cliquez sur 'Autoriser un port...' ou démarrez le mode Démo.",
            usbDevice: "Adaptateur USB Série", genericDevice: "Port Série", portConnected: "Connecté", portBusy: "Occupé",
            webSerialMissing: "API Web Serial indisponible", webSerialMissingDesc: "Les ports COM physiques requièrent Chrome ou Edge sur ordinateur. Le mode Démo et la relecture CSV restent disponibles.",
            settingsTitle: "Paramètres Série & Polling", baudRate: "Baudrate", dataBits: "Bits données", stopBits: "Bits d'arrêt",
            parity: "Parité", slaveId: "Slave ID", pollInterval: "Polling", blockRead: "Lecture par blocs (FC 03)",
            blockReadDesc: "Lit les groupes de registres contigus en une trame avec repli automatique en lecture unitaire.",
            parityNone: "Aucune", parityEven: "Paire", parityOdd: "Impaire", fromDefault: "Défaut", customCached: "Enregistré",
            hwGuideTitle: "Guide Matériel & Câblage", hwRebootNote: "Redémarrage contrôleur requis après modification (~{sec}s).",
            hwParamsTitle: "Paramètres HMI", hwLedsTitle: "Diagnostic LED", inspTitle: "Inspecteur de Trames Modbus",
            inspPause: "Pause", inspResume: "Reprendre", inspClear: "Effacer", inspExport: "Exporter (.TXT)",
            inspEmpty: "Aucune trame Modbus capturée.", inspTime: "Heure", inspDir: "Type", inspAddr: "Cible", inspLat: "Lat.", inspData: "Trame / État",
            openPortErr: "Impossible d'ouvrir le port COM.", portLost: "Liaison série RS-485 interrompue.",
            writeOk: "Registre écrit et vérifié", writeErr: "Échec d'écriture", demoStarted: "Simulateur Démo R32 actif",
            demoStopped: "Simulateur Démo arrêté", connectedToast: "RS-485 connecté", disconnectedToast: "RS-485 déconnecté",
            reconfiguredToast: "Port série reconfiguré", exc01: "Fonction illégale (0x01)", exc02: "Adresse illégale (0x02)",
            exc03: "Valeur illégale (0x03)", exc04: "Défaut esclave (0x04)", exc06: "Esclave occupé (0x06)", timeoutErr: "Délai dépassé", crcErr: "Erreur CRC"
        },
        es: {
            connTitle: "Conexión Modbus RS-485", statusDisconnected: "RS-485", statusConnected: "RS-485 Live",
            statusDemo: "Demo Live", statusBusy: "Conectando...", statusError: "Error Bus", btnDemo: "Demo",
            btnStopDemo: "Parar Demo", btnInspector: "Inspector Bus", btnDisconnect: "Desconectar", btnConnect: "Conectar",
            btnAuthorize: "Autorizar nuevo puerto...", btnCancel: "Cerrar", btnResetDef: "Restablecer",
            activeCfg: "Perfil RS-485 Activo", authorizedPorts: "Puertos USB / Serie Autorizados",
            noPorts: "No hay puertos COM autorizados.", noPortsHint: "Pulsa 'Autorizar nuevo puerto...' o inicia el modo Demo.",
            usbDevice: "Adaptador USB Serie", genericDevice: "Puerto Serie", portConnected: "Conectado", portBusy: "Ocupado",
            webSerialMissing: "Web Serial API no disponible", webSerialMissingDesc: "Los puertos COM físicos requieren Chrome o Edge en escritorio. El modo Demo y el replay CSV funcionan sin conexión.",
            settingsTitle: "Parámetros Serie y Polling", baudRate: "Baudrate", dataBits: "Bits datos", stopBits: "Bits parada",
            parity: "Paridad", slaveId: "Slave ID", pollInterval: "Polling", blockRead: "Lectura en bloques (FC 03)",
            blockReadDesc: "Lee grupos contiguos de registros en una trama con respaldo automático registro a registro.",
            parityNone: "Ninguna", parityEven: "Par", parityOdd: "Impar", fromDefault: "Por defecto", customCached: "Guardado",
            hwGuideTitle: "Guía de Hardware y Cableado", hwRebootNote: "Requiere reinicio del controlador tras cambios (~{sec}s).",
            hwParamsTitle: "Parámetros HMI", hwLedsTitle: "Diagnóstico LED", inspTitle: "Inspector de Tramas Modbus",
            inspPause: "Pausa", inspResume: "Reanudar", inspClear: "Limpiar", inspExport: "Exportar (.TXT)",
            inspEmpty: "Sin tramas Modbus capturadas.", inspTime: "Hora", inspDir: "Tipo", inspAddr: "Destino", inspLat: "Lat.", inspData: "Trama / Estado",
            openPortErr: "No se pudo abrir el puerto COM.", portLost: "Enlace serie RS-485 perdido.",
            writeOk: "Registro escrito y verificado", writeErr: "Error de escritura", demoStarted: "Simulador Demo R32 activo",
            demoStopped: "Simulador Demo detenido", connectedToast: "RS-485 conectado", disconnectedToast: "RS-485 desconectado",
            reconfiguredToast: "Puerto serie reconfigurado", exc01: "Función ilegal (0x01)", exc02: "Dirección ilegal (0x02)",
            exc03: "Valor ilegal (0x03)", exc04: "Fallo esclavo (0x04)", exc06: "Esclavo ocupado (0x06)", timeoutErr: "Tiempo agotado", crcErr: "Error CRC"
        },
        zh: {
            connTitle: "Modbus RS-485 连接", statusDisconnected: "RS-485", statusConnected: "RS-485 在线",
            statusDemo: "演示模式", statusBusy: "连接中...", statusError: "总线错误", btnDemo: "演示",
            btnStopDemo: "停止演示", btnInspector: "总线监视器", btnDisconnect: "断开", btnConnect: "连接",
            btnAuthorize: "授权新端口...", btnCancel: "关闭", btnResetDef: "恢复默认",
            activeCfg: "当前 RS-485 配置", authorizedPorts: "已授权 USB / 串口",
            noPorts: "暂无已授权 COM 端口。", noPortsHint: "点击“授权新端口...”连接 USB-RS485 适配器，或启动演示模式。",
            usbDevice: "USB 串口适配器", genericDevice: "串口", portConnected: "已连接", portBusy: "占用中",
            webSerialMissing: "当前浏览器不支持 Web Serial API", webSerialMissingDesc: "物理 COM 端口需要桌面版 Chrome 或 Edge。您仍可使用演示模式或 CSV 回放。",
            settingsTitle: "串口与轮询参数", baudRate: "波特率", dataBits: "数据位", stopBits: "停止位",
            parity: "校验位", slaveId: "从站 ID", pollInterval: "轮询周期", blockRead: "分块读取 (FC 03)",
            blockReadDesc: "单帧批量读取连续寄存器簇，异常时自动回退单寄存器读取。",
            parityNone: "无", parityEven: "偶校验", parityOdd: "奇校验", fromDefault: "默认", customCached: "已保存",
            hwGuideTitle: "硬件与接线指南", hwRebootNote: "更改串口参数后需重启控制器（约 {sec} 秒启动）。",
            hwParamsTitle: "HMI 参数", hwLedsTitle: "模块 LED 诊断", inspTitle: "Modbus 总线帧监视器",
            inspPause: "暂停", inspResume: "继续", inspClear: "清空", inspExport: "导出 (.TXT)",
            inspEmpty: "尚未捕获 Modbus 帧。", inspTime: "时间", inspDir: "类型", inspAddr: "目标", inspLat: "延迟", inspData: "帧 / 状态",
            openPortErr: "无法打开 COM 端口。", portLost: "RS-485 串口连接中断。",
            writeOk: "寄存器已写入并验证", writeErr: "写入失败", demoStarted: "R32 演示模拟器已启动",
            demoStopped: "演示模拟器已停止", connectedToast: "RS-485 已连接", disconnectedToast: "RS-485 已断开",
            reconfiguredToast: "串口已重新配置", exc01: "非法功能 (0x01)", exc02: "非法地址 (0x02)",
            exc03: "非法数据值 (0x03)", exc04: "从站故障 (0x04)", exc06: "从站忙 (0x06)", timeoutErr: "响应超时", crcErr: "CRC 错误"
        },
        pt: {
            connTitle: "Ligação Modbus RS-485", statusDisconnected: "RS-485", statusConnected: "RS-485 Live",
            statusDemo: "Demo Live", statusBusy: "A ligar...", statusError: "Erro Bus", btnDemo: "Demo",
            btnStopDemo: "Parar Demo", btnInspector: "Inspetor Bus", btnDisconnect: "Desligar", btnConnect: "Ligar",
            btnAuthorize: "Autorizar nova porta...", btnCancel: "Fechar", btnResetDef: "Repor",
            activeCfg: "Perfil RS-485 Ativo", authorizedPorts: "Portas USB / Série Autorizadas",
            noPorts: "Nenhuma porta COM autorizada.", noPortsHint: "Clique em 'Autorizar nova porta...' ou inicie o modo Demo.",
            usbDevice: "Adaptador USB Série", genericDevice: "Porta Série", portConnected: "Ligada", portBusy: "Ocupada",
            webSerialMissing: "Web Serial API indisponível", webSerialMissingDesc: "Portas COM físicas requerem Chrome ou Edge no PC. O modo Demo e o replay CSV continuam disponíveis.",
            settingsTitle: "Parâmetros Série e Polling", baudRate: "Baudrate", dataBits: "Bits dados", stopBits: "Bits paragem",
            parity: "Paridade", slaveId: "Slave ID", pollInterval: "Polling", blockRead: "Leitura em blocos (FC 03)",
            blockReadDesc: "Lê blocos contíguos de registos numa trama com recurso automático a leitura individual.",
            parityNone: "Nenhuma", parityEven: "Par", parityOdd: "Ímpar", fromDefault: "Padrão", customCached: "Guardado",
            hwGuideTitle: "Guia de Hardware e Cablagem", hwRebootNote: "Requer reinício do controlador após alterações (~{sec}s).",
            hwParamsTitle: "Parâmetros HMI", hwLedsTitle: "Diagnóstico LED", inspTitle: "Inspetor de Tramas Modbus",
            inspPause: "Pausa", inspResume: "Retomar", inspClear: "Limpar", inspExport: "Exportar (.TXT)",
            inspEmpty: "Sem tramas Modbus capturadas.", inspTime: "Hora", inspDir: "Tipo", inspAddr: "Alvo", inspLat: "Lat.", inspData: "Trama / Estado",
            openPortErr: "Não foi possível abrir a porta COM.", portLost: "Ligação série RS-485 perdida.",
            writeOk: "Registo gravado e verificado", writeErr: "Falha na escrita", demoStarted: "Simulador Demo R32 ativo",
            demoStopped: "Simulador Demo parado", connectedToast: "RS-485 ligado", disconnectedToast: "RS-485 desligado",
            reconfiguredToast: "Porta série reconfigurada", exc01: "Função ilegal (0x01)", exc02: "Endereço ilegal (0x02)",
            exc03: "Valor ilegal (0x03)", exc04: "Falha escravo (0x04)", exc06: "Escravo ocupado (0x06)", timeoutErr: "Tempo esgotado", crcErr: "Erro CRC"
        },
        ru: {
            connTitle: "Подключение Modbus RS-485", statusDisconnected: "RS-485", statusConnected: "RS-485 Live",
            statusDemo: "Демо Live", statusBusy: "Подключение...", statusError: "Ошибка шины", btnDemo: "Демо",
            btnStopDemo: "Стоп Демо", btnInspector: "Инспектор шины", btnDisconnect: "Отключить", btnConnect: "Подключить",
            btnAuthorize: "Авторизовать порт...", btnCancel: "Закрыть", btnResetDef: "Сброс",
            activeCfg: "Активный профиль RS-485", authorizedPorts: "Авторизованные USB / COM порты",
            noPorts: "Нет авторизованных COM-портов.", noPortsHint: "Нажмите 'Авторизовать порт...' или запустите Демо-режим.",
            usbDevice: "USB-RS485 адаптер", genericDevice: "COM-порт", portConnected: "Подключен", portBusy: "Занят",
            webSerialMissing: "Web Serial API недоступен", webSerialMissingDesc: "Для физических COM-портов нужен Chrome или Edge. Демо-режим и CSV-повтор работают офлайн.",
            settingsTitle: "Параметры порта и опроса", baudRate: "Скорость", dataBits: "Биты данных", stopBits: "Стоп-биты",
            parity: "Четность", slaveId: "Slave ID", pollInterval: "Опрос", blockRead: "Блочное чтение (FC 03)",
            blockReadDesc: "Читает кластеры регистров одним кадром с автопереходом на одиночное чтение.",
            parityNone: "Нет", parityEven: "Четн.", parityOdd: "Нечетн.", fromDefault: "По умолч.", customCached: "Сохранено",
            hwGuideTitle: "Руководство по подключению", hwRebootNote: "После изменения настроек требуется перезагрузка контроллера (~{sec}с).",
            hwParamsTitle: "Параметры HMI", hwLedsTitle: "Диагностика LED", inspTitle: "Инспектор кадров Modbus",
            inspPause: "Пауза", inspResume: "Продолжить", inspClear: "Очистить", inspExport: "Экспорт (.TXT)",
            inspEmpty: "Кадры Modbus еще не получены.", inspTime: "Время", inspDir: "Тип", inspAddr: "Адрес", inspLat: "Зад.", inspData: "Кадр / Статус",
            openPortErr: "Не удалось открыть COM-порт.", portLost: "Связь RS-485 потеряна.",
            writeOk: "Регистр записан и проверен", writeErr: "Ошибка записи", demoStarted: "Демо-симулятор R32 активен",
            demoStopped: "Демо-симулятор остановлен", connectedToast: "RS-485 подключен", disconnectedToast: "RS-485 отключен",
            reconfiguredToast: "Параметры порта обновлены", exc01: "Неверная функция (0x01)", exc02: "Неверный адрес (0x02)",
            exc03: "Неверное значение (0x03)", exc04: "Сбой устройства (0x04)", exc06: "Устройство занято (0x06)", timeoutErr: "Таймаут", crcErr: "Ошибка CRC"
        },
        ja: {
            connTitle: "Modbus RS-485 接続", statusDisconnected: "RS-485", statusConnected: "RS-485 接続中",
            statusDemo: "デモ稼働中", statusBusy: "接続中...", statusError: "バスエラー", btnDemo: "デモ",
            btnStopDemo: "デモ停止", btnInspector: "バス監視", btnDisconnect: "切断", btnConnect: "接続",
            btnAuthorize: "新しいポートを許可...", btnCancel: "閉じる", btnResetDef: "初期値",
            activeCfg: "RS-485 設定", authorizedPorts: "許可済み USB / シリアルポート",
            noPorts: "許可済みのポートがありません。", noPortsHint: "「新しいポートを許可...」をクリックするかデモを開始してください。",
            usbDevice: "USB シリアルアダプタ", genericDevice: "シリアルポート", portConnected: "接続済み", portBusy: "使用中",
            webSerialMissing: "Web Serial API 非対応", webSerialMissingDesc: "COM ポート接続にはデスクトップ版 Chrome / Edge が必要です。デモや CSV リプレイは利用できます。",
            settingsTitle: "シリアル・ポーリング設定", baudRate: "ボーレート", dataBits: "データビット", stopBits: "ストップビット",
            parity: "パリティ", slaveId: "Slave ID", pollInterval: "ポーリング", blockRead: "ブロック読取 (FC 03)",
            blockReadDesc: "連続レジスタ群を一括読取し、拒否時は単一読取へ自動切替します。",
            parityNone: "なし", parityEven: "偶数", parityOdd: "奇数", fromDefault: "標準", customCached: "保存済み",
            hwGuideTitle: "ハードウェア・配線ガイド", hwRebootNote: "設定変更後はコントローラ再起動が必要です（起動約 {sec} 秒）。",
            hwParamsTitle: "HMI パラメータ", hwLedsTitle: "LED 診断", inspTitle: "Modbus バスフレーム監視",
            inspPause: "一時停止", inspResume: "再開", inspClear: "クリア", inspExport: "エクスポート (.TXT)",
            inspEmpty: "フレームはまだありません。", inspTime: "時刻", inspDir: "種別", inspAddr: "対象", inspLat: "遅延", inspData: "フレーム / 状態",
            openPortErr: "COM ポートを開けません。", portLost: "RS-485 接続が切断されました。",
            writeOk: "書込み・検証完了", writeErr: "書込み失敗", demoStarted: "R32 デモ稼働中",
            demoStopped: "デモ停止", connectedToast: "RS-485 接続完了", disconnectedToast: "RS-485 切断",
            reconfiguredToast: "ポートを再設定しました", exc01: "無効な機能 (0x01)", exc02: "無効なアドレス (0x02)",
            exc03: "無効な値 (0x03)", exc04: "スレーブ異常 (0x04)", exc06: "ビジー (0x06)", timeoutErr: "タイムアウト", crcErr: "CRC エラー"
        },
        ko: {
            connTitle: "Modbus RS-485 연결", statusDisconnected: "RS-485", statusConnected: "RS-485 실시간",
            statusDemo: "데모 실행 중", statusBusy: "연결 중...", statusError: "버스 오류", btnDemo: "데모",
            btnStopDemo: "데모 중지", btnInspector: "버스 검사기", btnDisconnect: "연결 해제", btnConnect: "연결",
            btnAuthorize: "새 포트 승인...", btnCancel: "닫기", btnResetDef: "기본값",
            activeCfg: "RS-485 구성", authorizedPorts: "승인된 USB / 직렬 포트",
            noPorts: "승인된 COM 포트가 없습니다.", noPortsHint: "'새 포트 승인...'을 클릭하거나 데모 모드를 시작하세요.",
            usbDevice: "USB 직렬 어댑터", genericDevice: "직렬 포트", portConnected: "연결됨", portBusy: "사용 중",
            webSerialMissing: "Web Serial API 미지원", webSerialMissingDesc: "물리 COM 포트는 데스크톱 Chrome/Edge가 필요합니다. 데모 및 CSV 재생은 오프라인으로 작동합니다.",
            settingsTitle: "직렬 및 폴링 설정", baudRate: "전송률", dataBits: "데이터 비트", stopBits: "정지 비트",
            parity: "패리티", slaveId: "Slave ID", pollInterval: "폴링", blockRead: "블록 읽기 (FC 03)",
            blockReadDesc: "연속 레지스터 블록을 단일 프레임으로 읽으며 오류 시 개별 읽기로 전환합니다.",
            parityNone: "없음", parityEven: "짝수", parityOdd: "홀수", fromDefault: "기본값", customCached: "저장됨",
            hwGuideTitle: "하드웨어 및 배선 안내", hwRebootNote: "설정 변경 후 제어기 재부팅이 필요합니다 (~{sec}초).",
            hwParamsTitle: "HMI 매개변수", hwLedsTitle: "모듈 LED 진단", inspTitle: "Modbus 버스 프레임 검사기",
            inspPause: "일시정지", inspResume: "재개", inspClear: "지우기", inspExport: "내보내기 (.TXT)",
            inspEmpty: "캡처된 프레임이 없습니다.", inspTime: "시간", inspDir: "유형", inspAddr: "대상", inspLat: "지연", inspData: "프레임 / 상태",
            openPortErr: "COM 포트를 열 수 없습니다.", portLost: "RS-485 연결이 끊어졌습니다.",
            writeOk: "레지스터 쓰기 및 검증 완료", writeErr: "쓰기 실패", demoStarted: "R32 데모 시뮬레이터 활성",
            demoStopped: "데모 중지됨", connectedToast: "RS-485 연결됨", disconnectedToast: "RS-485 연결 해제됨",
            reconfiguredToast: "직렬 포트 재구성됨", exc01: "잘못된 기능 (0x01)", exc02: "잘못된 주소 (0x02)",
            exc03: "잘못된 값 (0x03)", exc04: "슬레이브 오류 (0x04)", exc06: "장치 사용 중 (0x06)", timeoutErr: "응답 시간 초과", crcErr: "CRC 오류"
        },
        tr: {
            connTitle: "Modbus RS-485 Bağlantısı", statusDisconnected: "RS-485", statusConnected: "RS-485 Canlı",
            statusDemo: "Demo Canlı", statusBusy: "Bağlanıyor...", statusError: "Hat Hatası", btnDemo: "Demo",
            btnStopDemo: "Demoyu Durdur", btnInspector: "Bus Denetleyici", btnDisconnect: "Kes", btnConnect: "Bağlan",
            btnAuthorize: "Yeni Port Yetkilendir...", btnCancel: "Kapat", btnResetDef: "Varsayılan",
            activeCfg: "Aktif RS-485 Profili", authorizedPorts: "Yetkili USB / Seri Portlar",
            noPorts: "Yetkili COM portu yok.", noPortsHint: "'Yeni Port Yetkilendir...' düğmesine tıklayın veya Demo Modunu başlatın.",
            usbDevice: "USB Seri Adaptör", genericDevice: "Seri Port", portConnected: "Bağlı", portBusy: "Meşgul",
            webSerialMissing: "Web Serial API desteklenmiyor", webSerialMissingDesc: "Fiziksel COM portları için masaüstü Chrome/Edge gerekir. Demo ve CSV oynatma çevrimdışı çalışır.",
            settingsTitle: "Seri & Tarama Parametreleri", baudRate: "Baudrate", dataBits: "Veri bit", stopBits: "Dur bit",
            parity: "Eşlik", slaveId: "Slave ID", pollInterval: "Tarama", blockRead: "Blok Okuma (FC 03)",
            blockReadDesc: "Bitişik kayıt kümelerini tek çerçevede okur, hata halinde tekli okumaya geçer.",
            parityNone: "Yok", parityEven: "Çift", parityOdd: "Tek", fromDefault: "Varsayılan", customCached: "Kaydedildi",
            hwGuideTitle: "Donanım & Kablolama Rehberi", hwRebootNote: "Seri ayar değişikliği sonrası kontrolör yeniden başlatılmalıdır (~{sec}s).",
            hwParamsTitle: "HMI Parametreleri", hwLedsTitle: "Modül LED Tanılama", inspTitle: "Modbus Bus Çerçeve Denetleyici",
            inspPause: "Duraklat", inspResume: "Devam Et", inspClear: "Temizle", inspExport: "Dışa Aktar (.TXT)",
            inspEmpty: "Henüz Modbus çerçevesi yakalanmadı.", inspTime: "Zaman", inspDir: "Tip", inspAddr: "Hedef", inspLat: "Gec.", inspData: "Çerçeve / Durum",
            openPortErr: "COM portu açılamadı.", portLost: "RS-485 bağlantısı kesildi.",
            writeOk: "Kayıt yazıldı ve doğrulandı", writeErr: "Yazma hatası", demoStarted: "R32 Demo Simülatörü aktif",
            demoStopped: "Demo durduruldu", connectedToast: "RS-485 bağlandı", disconnectedToast: "RS-485 kesildi",
            reconfiguredToast: "Seri port güncellendi", exc01: "Geçersiz Fonksiyon (0x01)", exc02: "Geçersiz Adres (0x02)",
            exc03: "Geçersiz Değer (0x03)", exc04: "Cihaz Hatası (0x04)", exc06: "Cihaz Meşgul (0x06)", timeoutErr: "Zaman aşımı", crcErr: "CRC hatası"
        },
        pl: {
            connTitle: "Połączenie Modbus RS-485", statusDisconnected: "RS-485", statusConnected: "RS-485 Live",
            statusDemo: "Demo Live", statusBusy: "Łączenie...", statusError: "Błąd magistrali", btnDemo: "Demo",
            btnStopDemo: "Zatrzymaj Demo", btnInspector: "Inspektor Bus", btnDisconnect: "Rozłącz", btnConnect: "Połącz",
            btnAuthorize: "Autoryzuj nowy port...", btnCancel: "Zamknij", btnResetDef: "Domyślne",
            activeCfg: "Aktywny profil RS-485", authorizedPorts: "Autoryzowane porty USB / COM",
            noPorts: "Brak autoryzowanych portów COM.", noPortsHint: "Kliknij 'Autoryzuj nowy port...' lub uruchom tryb Demo.",
            usbDevice: "Adapter USB-Serial", genericDevice: "Port szeregowy", portConnected: "Połączony", portBusy: "Zajęty",
            webSerialMissing: "Brak wsparcia Web Serial API", webSerialMissingDesc: "Fizyczne porty COM wymagają Chrome lub Edge na PC. Tryb Demo i odtwarzanie CSV działają offline.",
            settingsTitle: "Parametry szeregowe i odpytywanie", baudRate: "Prędkość", dataBits: "Bity danych", stopBits: "Bity stopu",
            parity: "Parzystość", slaveId: "Slave ID", pollInterval: "Odpytywanie", blockRead: "Odczyt blokowy (FC 03)",
            blockReadDesc: "Odczytuje ciągłe grupy rejestrów jedną ramką z automatycznym przejściem na odczyt pojedynczy.",
            parityNone: "Brak", parityEven: "Parzysta", parityOdd: "Nieparzysta", fromDefault: "Domyślne", customCached: "Zapisane",
            hwGuideTitle: "Poradnik sprzętowy i okablowanie", hwRebootNote: "Wymaga restartu sterownika po zmianie ustawień (~{sec}s).",
            hwParamsTitle: "Parametry HMI", hwLedsTitle: "Diagnostyka LED", inspTitle: "Inspektor ramek Modbus",
            inspPause: "Pauza", inspResume: "Wznów", inspClear: "Wyczyść", inspExport: "Eksport (.TXT)",
            inspEmpty: "Brak przechwyconych ramek Modbus.", inspTime: "Czas", inspDir: "Typ", inspAddr: "Cel", inspLat: "Opóź.", inspData: "Ramka / Status",
            openPortErr: "Nie można otworzyć portu COM.", portLost: "Utracono połączenie RS-485.",
            writeOk: "Rejestr zapisany i zweryfikowany", writeErr: "Błąd zapisu", demoStarted: "Symulator Demo R32 aktywny",
            demoStopped: "Symulator Demo zatrzymany", connectedToast: "RS-485 połączony", disconnectedToast: "RS-485 rozłączony",
            reconfiguredToast: "Port szeregowy zaktualizowany", exc01: "Nieprawidłowa funkcja (0x01)", exc02: "Nieprawidłowy adres (0x02)",
            exc03: "Nieprawidłowa wartość (0x03)", exc04: "Awaria slave (0x04)", exc06: "Urządzenie zajęte (0x06)", timeoutErr: "Przekroczono czas", crcErr: "Błąd CRC"
        },
        nl: {
            connTitle: "Modbus RS-485 Verbinding", statusDisconnected: "RS-485", statusConnected: "RS-485 Live",
            statusDemo: "Demo Live", statusBusy: "Verbinden...", statusError: "Busfout", btnDemo: "Demo",
            btnStopDemo: "Stop Demo", btnInspector: "Bus Inspector", btnDisconnect: "Loskoppelen", btnConnect: "Verbinden",
            btnAuthorize: "Nieuwe poort autoriseren...", btnCancel: "Sluiten", btnResetDef: "Standaard",
            activeCfg: "Actief RS-485 Profiel", authorizedPorts: "Geautoriseerde USB / COM-poorten",
            noPorts: "Geen geautoriseerde COM-poorten.", noPortsHint: "Klik op 'Nieuwe poort autoriseren...' of start de Demo-modus.",
            usbDevice: "USB Seriële Adapter", genericDevice: "Seriële Poort", portConnected: "Verbonden", portBusy: "Bezet",
            webSerialMissing: "Web Serial API niet beschikbaar", webSerialMissingDesc: "Fysieke COM-poorten vereisen Chrome of Edge op desktop. Demo en CSV-weergave werken offline.",
            settingsTitle: "Seriële & Polling-instellingen", baudRate: "Baudrate", dataBits: "Databits", stopBits: "Stopbits",
            parity: "Pariteit", slaveId: "Slave ID", pollInterval: "Polling", blockRead: "Bloklezen (FC 03)",
            blockReadDesc: "Leest aaneengesloten registerclusters in één frame met automatische terugval op enkelvoudig lezen.",
            parityNone: "Geen", parityEven: "Even", parityOdd: "Oneven", fromDefault: "Standaard", customCached: "Opgeslagen",
            hwGuideTitle: "Hardware- & Bekabelingsgids", hwRebootNote: "Herstart van regelaar vereist na wijzigingen (~{sec}s).",
            hwParamsTitle: "HMI-parameters", hwLedsTitle: "LED-diagnose", inspTitle: "Modbus Bus Frame Inspector",
            inspPause: "Pauze", inspResume: "Hervat", inspClear: "Wissen", inspExport: "Exporteer (.TXT)",
            inspEmpty: "Nog geen Modbus-frames ontvangen.", inspTime: "Tijd", inspDir: "Type", inspAddr: "Doel", inspLat: "Lat.", inspData: "Frame / Status",
            openPortErr: "Kan COM-poort niet openen.", portLost: "RS-485 verbinding verbroken.",
            writeOk: "Register geschreven en geverifieerd", writeErr: "Schrijffout", demoStarted: "R32 Demo Simulator actief",
            demoStopped: "Demo gestopt", connectedToast: "RS-485 verbonden", disconnectedToast: "RS-485 losgekoppeld",
            reconfiguredToast: "Seriële poort herconfigureerd", exc01: "Ongeldige functie (0x01)", exc02: "Ongeldig adres (0x02)",
            exc03: "Ongeldige waarde (0x03)", exc04: "Apparaatfout (0x04)", exc06: "Apparaat bezet (0x06)", timeoutErr: "Time-out", crcErr: "CRC-fout"
        },
        sv: {
            connTitle: "Modbus RS-485 Anslutning", statusDisconnected: "RS-485", statusConnected: "RS-485 Live",
            statusDemo: "Demo Live", statusBusy: "Ansluter...", statusError: "Bussfel", btnDemo: "Demo",
            btnStopDemo: "Stoppa Demo", btnInspector: "Bussinspektör", btnDisconnect: "Koppla från", btnConnect: "Anslut",
            btnAuthorize: "Auktorisera ny port...", btnCancel: "Stäng", btnResetDef: "Standard",
            activeCfg: "Aktiv RS-485-profil", authorizedPorts: "Auktoriserade USB- / serieportar",
            noPorts: "Inga auktoriserade COM-portar.", noPortsHint: "Klicka på 'Auktorisera ny port...' eller starta Demo-läget.",
            usbDevice: "USB-serieadapter", genericDevice: "Serieport", portConnected: "Ansluten", portBusy: "Upptagen",
            webSerialMissing: "Web Serial API ej tillgänglig", webSerialMissingDesc: "Fysiska COM-portar kräver Chrome eller Edge på dator. Demo och CSV-uppspelning fungerar offline.",
            settingsTitle: "Seriella & Polling-inställningar", baudRate: "Baudrate", dataBits: "Databitar", stopBits: "Stoppbitar",
            parity: "Paritet", slaveId: "Slave ID", pollInterval: "Polling", blockRead: "Blockläsning (FC 03)",
            blockReadDesc: "Läser sammanhängande registerkluster i en ram med automatisk återgång till enskild läsning.",
            parityNone: "Ingen", parityEven: "Jämn", parityOdd: "Udda", fromDefault: "Standard", customCached: "Sparad",
            hwGuideTitle: "Hårdvaru- & Kabelguide", hwRebootNote: "Kräver omstart av styrenhet efter ändring (~{sec}s).",
            hwParamsTitle: "HMI-parametrar", hwLedsTitle: "LED-diagnostik", inspTitle: "Modbus Bussramsinspektör",
            inspPause: "Paus", inspResume: "Fortsätt", inspClear: "Rensa", inspExport: "Exportera (.TXT)",
            inspEmpty: "Inga Modbus-ramar fångade ännu.", inspTime: "Tid", inspDir: "Typ", inspAddr: "Mål", inspLat: "Lat.", inspData: "Ram / Status",
            openPortErr: "Kunde inte öppna COM-port.", portLost: "RS-485-anslutning bruten.",
            writeOk: "Register skrivet och verifierat", writeErr: "Skrivfel", demoStarted: "R32 Demo-simulator aktiv",
            demoStopped: "Demo stoppad", connectedToast: "RS-485 ansluten", disconnectedToast: "RS-485 frånkopplad",
            reconfiguredToast: "Serieport omkonfigurerad", exc01: "Ogiltig funktion (0x01)", exc02: "Ogiltig adress (0x02)",
            exc03: "Ogiltigt värde (0x03)", exc04: "Slavfel (0x04)", exc06: "Enhet upptagen (0x06)", timeoutErr: "Tidsgräns överskriden", crcErr: "CRC-fel"
        },
        da: {
            connTitle: "Modbus RS-485 Forbindelse", statusDisconnected: "RS-485", statusConnected: "RS-485 Live",
            statusDemo: "Demo Live", statusBusy: "Forbinder...", statusError: "Busfejl", btnDemo: "Demo",
            btnStopDemo: "Stop Demo", btnInspector: "Bus-inspektør", btnDisconnect: "Afbryd", btnConnect: "Tilslut",
            btnAuthorize: "Autoriser ny port...", btnCancel: "Luk", btnResetDef: "Standard",
            activeCfg: "Aktiv RS-485 Profil", authorizedPorts: "Autoriserede USB- / serielle porte",
            noPorts: "Ingen autoriserede COM-porte.", noPortsHint: "Klik på 'Autoriser ny port...' eller start Demo-tilstand.",
            usbDevice: "USB-seriel adapter", genericDevice: "Seriel port", portConnected: "Tilsluttet", portBusy: "Optaget",
            webSerialMissing: "Web Serial API ikke tilgængelig", webSerialMissingDesc: "Fysiske COM-porte kræver Chrome eller Edge på desktop. Demo og CSV-afspilning virker offline.",
            settingsTitle: "Serielle & Polling-indstillinger", baudRate: "Baudrate", dataBits: "Databits", stopBits: "Stopbits",
            parity: "Paritet", slaveId: "Slave ID", pollInterval: "Polling", blockRead: "Bloklæsning (FC 03)",
            blockReadDesc: "Læser sammenhængende registerklynger i én ramme med automatisk skift til enkeltlæsning.",
            parityNone: "Ingen", parityEven: "Lige", parityOdd: "Ulige", fromDefault: "Standard", customCached: "Gemt",
            hwGuideTitle: "Hardware- & Ledningsguide", hwRebootNote: "Kræver genstart af styring efter ændring (~{sec}s).",
            hwParamsTitle: "HMI-parametre", hwLedsTitle: "LED-diagnostik", inspTitle: "Modbus Bus Frame Inspector",
            inspPause: "Pause", inspResume: "Genoptag", inspClear: "Ryd", inspExport: "Eksporter (.TXT)",
            inspEmpty: "Ingen Modbus-rammer registreret endnu.", inspTime: "Tid", inspDir: "Type", inspAddr: "Mål", inspLat: "Lat.", inspData: "Ramme / Status",
            openPortErr: "Kunne ikke åbne COM-port.", portLost: "RS-485-forbindelse mistet.",
            writeOk: "Register skrevet og verificeret", writeErr: "Skrivefejl", demoStarted: "R32 Demo-simulator aktiv",
            demoStopped: "Demo stoppet", connectedToast: "RS-485 tilsluttet", disconnectedToast: "RS-485 afbrudt",
            reconfiguredToast: "Seriel port omkonfigureret", exc01: "Ugyldig funktion (0x01)", exc02: "Ugyldig adresse (0x02)",
            exc03: "Ugyldig værdi (0x03)", exc04: "Slavefejl (0x04)", exc06: "Enhed optaget (0x06)", timeoutErr: "Timeout", crcErr: "CRC-fejl"
        },
        fi: {
            connTitle: "Modbus RS-485 Yhteys", statusDisconnected: "RS-485", statusConnected: "RS-485 Live",
            statusDemo: "Demo Live", statusBusy: "Yhdistetään...", statusError: "Väylävirhe", btnDemo: "Demo",
            btnStopDemo: "Pysäytä Demo", btnInspector: "Väylätarkastaja", btnDisconnect: "Katkaise", btnConnect: "Yhdistä",
            btnAuthorize: "Valtuuta uusi portti...", btnCancel: "Sulje", btnResetDef: "Oletus",
            activeCfg: "Aktiivinen RS-485 Profiili", authorizedPorts: "Valtuutetut USB- / sarjaportit",
            noPorts: "Ei valtuutettuja COM-portteja.", noPortsHint: "Valitse 'Valtuuta uusi portti...' tai käynnistä Demo-tila.",
            usbDevice: "USB-sarjasovitin", genericDevice: "Sarjaportti", portConnected: "Yhdistetty", portBusy: "Varattu",
            webSerialMissing: "Web Serial API ei käytettävissä", webSerialMissingDesc: "Fyysiset COM-portit vaativat Chrome- tai Edge-selaimen. Demo ja CSV-toisto toimivat offline-tilassa.",
            settingsTitle: "Sarja- ja kyselyasetukset", baudRate: "Siirtonopeus", dataBits: "Databitit", stopBits: "Stop-bitit",
            parity: "Pariteetti", slaveId: "Slave ID", pollInterval: "Kyselyväli", blockRead: "Lohkoluku (FC 03)",
            blockReadDesc: "Lukee vierekkäiset rekisteriryhmät yhdellä kehyksellä ja vaihtaa tarvittaessa yksittäislukuun.",
            parityNone: "Ei", parityEven: "Parillinen", parityOdd: "Pariton", fromDefault: "Oletus", customCached: "Tallennettu",
            hwGuideTitle: "Laitteisto- ja kytkentäopas", hwRebootNote: "Vaatii ohjaimen uudelleenkäynnistyksen muutosten jälkeen (~{sec}s).",
            hwParamsTitle: "HMI-parametrit", hwLedsTitle: "LED-diagnostiikka", inspTitle: "Modbus-väyläkehystarkastaja",
            inspPause: "Tauko", inspResume: "Jatka", inspClear: "Tyhjennä", inspExport: "Vie (.TXT)",
            inspEmpty: "Modbus-kehyksiä ei ole vielä tallennettu.", inspTime: "Aika", inspDir: "Tyyppi", inspAddr: "Kohde", inspLat: "Viive", inspData: "Kehys / Tila",
            openPortErr: "COM-porttia ei voitu avata.", portLost: "RS-485-yhteys katkesi.",
            writeOk: "Rekisteri kirjoitettu ja varmennettu", writeErr: "Kirjoitusvirhe", demoStarted: "R32 Demo-simulaattori aktiivinen",
            demoStopped: "Demo pysäytetty", connectedToast: "RS-485 yhdistetty", disconnectedToast: "RS-485 katkaistu",
            reconfiguredToast: "Sarjaportti määritetty uudelleen", exc01: "Virheellinen toiminto (0x01)", exc02: "Virheellinen osoite (0x02)",
            exc03: "Virheellinen arvo (0x03)", exc04: "Laitevirhe (0x04)", exc06: "Laite varattu (0x06)", timeoutErr: "Aikakatkaisu", crcErr: "CRC-virhe"
        }
    };

    var MODBUS_UI_EXT = {
        en: { portAvailable: "Available", hwWiringTitle: "RS-485 Wiring & 120 Ω Termination", hwActionLabel: "Action", slaveDecAria: "Decrease Slave ID", slaveIncAria: "Increase Slave ID" },
        it: { portAvailable: "Disponibile", hwWiringTitle: "Cablaggio RS-485 & Terminazione 120 Ω", hwActionLabel: "Azione", slaveDecAria: "Riduci Slave ID", slaveIncAria: "Aumenta Slave ID" },
        de: { portAvailable: "Verfügbar", hwWiringTitle: "RS-485 Verdrahtung & 120 Ω Abschluss", hwActionLabel: "Maßnahme", slaveDecAria: "Slave-ID verringern", slaveIncAria: "Slave-ID erhöhen" },
        fr: { portAvailable: "Disponible", hwWiringTitle: "Câblage RS-485 & Terminaison 120 Ω", hwActionLabel: "Action", slaveDecAria: "Diminuer Slave ID", slaveIncAria: "Augmenter Slave ID" },
        es: { portAvailable: "Disponible", hwWiringTitle: "Cableado RS-485 y Terminación 120 Ω", hwActionLabel: "Acción", slaveDecAria: "Reducir Slave ID", slaveIncAria: "Aumentar Slave ID" },
        zh: { portAvailable: "可用", hwWiringTitle: "RS-485 接线与 120 Ω 终端电阻", hwActionLabel: "处理", slaveDecAria: "减小从站 ID", slaveIncAria: "增大从站 ID" },
        pt: { portAvailable: "Disponível", hwWiringTitle: "Cablagem RS-485 e Terminação 120 Ω", hwActionLabel: "Ação", slaveDecAria: "Diminuir Slave ID", slaveIncAria: "Aumentar Slave ID" },
        ru: { portAvailable: "Доступен", hwWiringTitle: "Подключение RS-485 и терминация 120 Ω", hwActionLabel: "Действие", slaveDecAria: "Уменьшить Slave ID", slaveIncAria: "Увеличить Slave ID" },
        ja: { portAvailable: "利用可能", hwWiringTitle: "RS-485 配線・120 Ω 終端抵抗", hwActionLabel: "対応", slaveDecAria: "Slave ID を減らす", slaveIncAria: "Slave ID を増やす" },
        ko: { portAvailable: "사용 가능", hwWiringTitle: "RS-485 배선 및 120 Ω 종단 저항", hwActionLabel: "조치", slaveDecAria: "Slave ID 감소", slaveIncAria: "Slave ID 증가" },
        tr: { portAvailable: "Uygun", hwWiringTitle: "RS-485 Kablolama ve 120 Ω Sonlandırma", hwActionLabel: "İşlem", slaveDecAria: "Slave ID azalt", slaveIncAria: "Slave ID artır" },
        pl: { portAvailable: "Dostępny", hwWiringTitle: "Okablowanie RS-485 i terminacja 120 Ω", hwActionLabel: "Działanie", slaveDecAria: "Zmniejsz Slave ID", slaveIncAria: "Zwiększ Slave ID" },
        nl: { portAvailable: "Beschikbaar", hwWiringTitle: "RS-485 Bekabeling & 120 Ω Afsluiting", hwActionLabel: "Actie", slaveDecAria: "Slave ID verlagen", slaveIncAria: "Slave ID verhogen" },
        sv: { portAvailable: "Tillgänglig", hwWiringTitle: "RS-485 Kablage & 120 Ω Terminering", hwActionLabel: "Åtgärd", slaveDecAria: "Minska Slave ID", slaveIncAria: "Öka Slave ID" },
        da: { portAvailable: "Tilgængelig", hwWiringTitle: "RS-485 Ledning & 120 Ω Terminering", hwActionLabel: "Handling", slaveDecAria: "Mindsk Slave ID", slaveIncAria: "Forøg Slave ID" },
        fi: { portAvailable: "Saatavilla", hwWiringTitle: "RS-485 Kytkentä & 120 Ω Päätevastus", hwActionLabel: "Toimenpide", slaveDecAria: "Pienennä Slave ID", slaveIncAria: "Kasvata Slave ID" }
    };

    var TIME_FMT = new Intl.DateTimeFormat("en-GB", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        fractionalSecondDigits: 3
    });

    function getShell() { return global.ClivetShell || null; }

    function getLang() {
        var sh = getShell();
        return (sh && sh.i18n && typeof sh.i18n.getCurrentLang === "function") ? sh.i18n.getCurrentLang() : "en";
    }

    function esc(str) {
        var sh = getShell();
        if (sh && sh.util) return sh.util.escapeHtml(str);
        return String(str === null || str === undefined ? "" : str)
            .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }

    function mt(key, vars) {
        var lang = getLang();
        var str;
        if (MODBUS_DICT[lang] && MODBUS_DICT[lang][key] !== undefined) str = MODBUS_DICT[lang][key];
        else if (MODBUS_UI_EXT[lang] && MODBUS_UI_EXT[lang][key] !== undefined) str = MODBUS_UI_EXT[lang][key];
        else if (MODBUS_DICT.en && MODBUS_DICT.en[key] !== undefined) str = MODBUS_DICT.en[key];
        else if (MODBUS_UI_EXT.en && MODBUS_UI_EXT.en[key] !== undefined) str = MODBUS_UI_EXT.en[key];
        else str = key;
        str = String(str);
        if (vars && typeof vars === "object") {
            str = str.replace(/\{([^{}]+)\}/g, function (tok, k) {
                return Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : tok;
            });
        }
        return str;
    }

    function prefersReducedMotion() {
        var sh = getShell();
        return Boolean(sh && sh.util && sh.util.prefersReducedMotion());
    }

    /* ========================================================================
     * CRC16 MODBUS, BINARY CODECS & WORD32 LSW-FIRST
     * ======================================================================== */
    function crc16(bytes) {
        var crc = 0xFFFF;
        for (var i = 0; i < bytes.length; i++) {
            crc ^= bytes[i];
            for (var b = 0; b < 8; b++) {
                crc = (crc & 0x0001) ? ((crc >> 1) ^ 0xA001) : (crc >> 1);
            }
        }
        return crc & 0xFFFF;
    }

    function toHex(bytes) {
        var out = [];
        for (var i = 0; i < bytes.length; i++) {
            out.push((bytes[i] & 0xFF).toString(16).padStart(2, "0").toUpperCase());
        }
        return out.join(" ");
    }

    function decodeRegisterValue(reg, wordMap) {
        if (!reg || !wordMap) return null;
        var w0 = wordMap[reg.addr];
        if (w0 === undefined || w0 === null) return null;

        var raw;
        if (reg.wordCount === 2 || reg.dataType === "int32_lsw") {
            var w1 = wordMap[reg.addr + 1];
            if (w1 === undefined || w1 === null) return null;
            raw = (((w1 & 0xFFFF) << 16) | (w0 & 0xFFFF)) | 0;
        } else if (reg.dataType === "uint16" || reg.isBitmap) {
            raw = w0 & 0xFFFF;
        } else {
            var u16 = w0 & 0xFFFF;
            raw = (u16 & 0x8000) ? (u16 - 0x10000) : u16;
        }

        var scale = typeof reg.scale === "number" ? reg.scale : 1;
        var scaled = scale === 1 ? raw : Number((raw * scale).toFixed(Math.max(0, reg.decimals || 2)));
        return { raw: raw, value: scaled };
    }

    function encodeRegisterValue(reg, engValue) {
        var num = Number(String(engValue).trim().replace(",", "."));
        if (!Number.isFinite(num)) throw new Error("Invalid numeric value");

        var mult = typeof reg.writeMultiplier === "number" && reg.writeMultiplier > 0
            ? reg.writeMultiplier
            : (typeof reg.scale === "number" && reg.scale > 0 ? Math.round(1 / reg.scale) : 1);

        var rawInt = Math.round(num * mult);

        if (reg.wordCount === 2 || reg.dataType === "int32_lsw") {
            if (rawInt < -2147483648 || rawInt > 2147483647) {
                throw new Error("32-bit value out of range");
            }
            var u32 = rawInt >>> 0;
            return {
                raw: rawInt,
                words: [u32 & 0xFFFF, (u32 >>> 16) & 0xFFFF]
            };
        }

        if (rawInt < -32768 || rawInt > 65535) {
            throw new Error("16-bit value out of range");
        }
        var u16 = rawInt < 0 ? (0x10000 + rawInt) : rawInt;
        return {
            raw: rawInt,
            words: [u16 & 0xFFFF]
        };
    }

    function formatExceptionCode(code) {
        if (code === 0x01) return mt("exc01");
        if (code === 0x02) return mt("exc02");
        if (code === 0x03) return mt("exc03");
        if (code === 0x04) return mt("exc04");
        if (code === 0x06) return mt("exc06");
        return "Exception 0x" + Number(code || 0).toString(16).toUpperCase().padStart(2, "0");
    }

    /* ========================================================================
     * MODULE RUNTIME STATE
     * ======================================================================== */
    var cfg = null;
    var callbacks = {
        shouldPollCluster: null,
        onPollData: null,
        onStateChange: null,
        onSettingsChange: null,
        onWriteComplete: null
    };

    var defaultSettings = {
        baudRate: 9600,
        dataBits: 8,
        stopBits: 1,
        parity: "none",
        slaveId: 1,
        pollIntervalMs: 1000,
        blockRead: true
    };
    var settings = Object.assign({}, defaultSettings);

    var mode = "disconnected"; // "disconnected" | "connecting" | "live" | "demo" | "error"
    var lastLatencyMs = null;

    /* Web Serial Port Lifecycle */
    var serialPort = null;
    var openedPortCfg = null;
    var portSequenceMap = new WeakMap();
    var lastPortSeq = 0;
    var ownedPorts = new WeakSet();
    var busyPorts = new WeakSet();
    var pendingPortOps = new WeakMap();
    var rxNeedsDrain = true;
    var comModalPorts = [];
    var comHighlightPort = null;
    var comRefreshSeq = 0;
    var isConnecting = false;
    var isDisconnecting = false;

    /* Poll & Priority Write Queue */
    var pollTimer = 0;
    var busBusy = false;
    var pollPending = false;
    var writeQueue = [];
    var needsReopenPort = false;
    var activeAbortController = null;
    var latestWordMap = Object.create(null);

    /* Bus Frame Inspector */
    var inspFrames = [];
    var inspPaused = false;
    var inspStats = { tx: 0, rx: 0, err: 0, lastMs: null };
    var inspRenderRaf = 0;

    /* Demo Simulator State */
    var simTick = 0;
    var simWords = Object.create(null);
    var simEnergyTotalTenths = 48240;   // 4824.0 kWh
    var simEnergyPartialTenths = 3125;  // 312.5 kWh
    var simReactiveTotalTenths = 12480; // 1248.0 kVARh
    var simReactivePartialTenths = 840; // 84.0 kVARh
    var simAlarmOverrides = Object.create(null);

    /* DOM References */
    var dom = {};
    var returnFocusMap = Object.create(null);
    var demoLabelMql = null;
    var eventsBound = false;
    var serialListenersBound = false;

    /* ========================================================================
     * SETTINGS LOAD / SAVE / VALIDATION
     * ======================================================================== */
    function clampSlave(v) {
        var n = parseInt(v, 10);
        return Number.isFinite(n) ? Math.min(247, Math.max(1, n)) : 1;
    }

    function normalizeSettings(raw, base) {
        var src = raw || {};
        var def = base || defaultSettings;
        var baud = parseInt(src.baudRate, 10);
        var stop = parseInt(src.stopBits, 10);
        var pty = String(src.parity || "").toLowerCase();
        var poll = parseInt(src.pollIntervalMs, 10);
        return {
            baudRate: VALID_BAUD_RATES.indexOf(baud) !== -1 ? baud : def.baudRate,
            dataBits: 8,
            stopBits: VALID_STOP_BITS.indexOf(stop) !== -1 ? stop : def.stopBits,
            parity: VALID_PARITIES.indexOf(pty) !== -1 ? pty : def.parity,
            slaveId: src.slaveId !== undefined ? clampSlave(src.slaveId) : def.slaveId,
            pollIntervalMs: VALID_POLL_MS.indexOf(poll) !== -1 ? poll : def.pollIntervalMs,
            blockRead: typeof src.blockRead === "boolean" ? src.blockRead : def.blockRead
        };
    }

    function loadSettingsFromCache() {
        var proto = (cfg && cfg.protocol) ? cfg.protocol : {};
        defaultSettings = normalizeSettings(proto.defaults, defaultSettings);
        settings = Object.assign({}, defaultSettings);
        var sh = getShell();
        if (proto.persistChangesInCache !== false && proto.cacheKey && sh && sh.storage) {
            try {
                var raw = sh.storage.get(proto.cacheKey);
                if (raw) {
                    settings = normalizeSettings(JSON.parse(raw), defaultSettings);
                }
            } catch (e) {}
        }
    }

    function persistSettings() {
        var proto = (cfg && cfg.protocol) ? cfg.protocol : {};
        var sh = getShell();
        if (proto.persistChangesInCache !== false && proto.cacheKey && sh && sh.storage) {
            sh.storage.set(proto.cacheKey, JSON.stringify(settings));
        }
    }

    function formatPollDuration(ms) {
        return ms >= 1000 ? ((ms / 1000) + " s") : (ms + " ms");
    }

    function formatCfgSummary() {
        var pty = settings.parity.charAt(0).toUpperCase();
        return settings.baudRate + " bps · 8" + pty + settings.stopBits +
            " · " + mt("slaveId") + " " + settings.slaveId +
            " · " + mt("pollInterval") + " " + formatPollDuration(settings.pollIntervalMs);
    }

    function buildSummaryHtml() {
        var pty = settings.parity.charAt(0).toUpperCase();
        var sep = '<span class="cmb-sum-sep" aria-hidden="true">·</span>';
        return '<span class="cmb-sum-item"><span class="cmb-sum-num">' + esc(settings.baudRate) + " bps</span></span>" +
            sep +
            '<span class="cmb-sum-item"><span class="cmb-sum-num">8' + esc(pty) + esc(settings.stopBits) + "</span></span>" +
            sep +
            '<span class="cmb-sum-item"><span class="cmb-sum-lbl">' + esc(mt("slaveId")) + '</span><span class="cmb-sum-num">' + esc(settings.slaveId) + "</span></span>" +
            sep +
            '<span class="cmb-sum-item"><span class="cmb-sum-lbl">' + esc(mt("pollInterval")) + '</span><span class="cmb-sum-num">' + esc(formatPollDuration(settings.pollIntervalMs)) + "</span></span>";
    }

    /* ========================================================================
     * BUS FRAME INSPECTOR LOGGING
     * ======================================================================== */
    function pushInspectorFrame(dir, target, latencyMs, payload, tone) {
        if (dir === "TX") inspStats.tx++;
        else if (dir === "RX" || dir === "SIM") inspStats.rx++;
        else if (dir === "ERR") inspStats.err++;
        if (typeof latencyMs === "number" && Number.isFinite(latencyMs)) {
            inspStats.lastMs = Math.round(latencyMs);
        }

        if (inspPaused) {
            scheduleInspectorRender();
            return;
        }
        inspFrames.unshift({
            time: TIME_FMT.format(Date.now()),
            dir: dir,
            target: String(target || "-"),
            latency: typeof latencyMs === "number" ? (Math.round(latencyMs) + " ms") : "-",
            payload: String(payload || ""),
            tone: tone || (dir === "TX" ? "is-tx" : (dir === "RX" ? "is-rx" : (dir === "SIM" ? "is-sim" : (dir === "ERR" ? "is-err" : "is-warn"))))
        });
        if (inspFrames.length > MAX_INSPECTOR_FRAMES) {
            inspFrames.length = MAX_INSPECTOR_FRAMES;
        }
        scheduleInspectorRender();
    }

    function scheduleInspectorRender() {
        if (inspRenderRaf || !isModalOpen("cmb-inspector-modal")) return;
        inspRenderRaf = requestAnimationFrame(function () {
            inspRenderRaf = 0;
            renderInspectorModal();
        });
    }

    function renderInspectorModal() {
        if (!dom.inspList) return;
        if (dom.inspStatTx) dom.inspStatTx.textContent = "TX " + inspStats.tx;
        if (dom.inspStatRx) dom.inspStatRx.textContent = "RX " + inspStats.rx;
        if (dom.inspStatErr) {
            dom.inspStatErr.textContent = "ERR " + inspStats.err;
            dom.inspStatErr.classList.toggle("is-err", inspStats.err > 0);
        }
        if (dom.inspStatLat) dom.inspStatLat.textContent = inspStats.lastMs !== null ? (inspStats.lastMs + " ms") : "-- ms";

        if (inspFrames.length === 0) {
            dom.inspList.innerHTML = '<div class="cmb-insp-empty">' + esc(mt("inspEmpty")) + "</div>";
            return;
        }
        var maxRows = Math.min(inspFrames.length, 160);
        var html = "";
        for (var i = 0; i < maxRows; i++) {
            var f = inspFrames[i];
            var payTone = f.tone === "is-err" ? " is-err" : (f.tone === "is-warn" ? " is-warn" : "");
            html += '<div class="cmb-insp-grid cmb-insp-row">' +
                "<span>" + esc(f.time) + "</span>" +
                '<span><span class="cmb-insp-badge ' + f.tone + '">' + esc(f.dir) + "</span></span>" +
                "<span>" + esc(f.target) + "</span>" +
                '<span class="cmb-insp-col-lat">' + esc(f.latency) + "</span>" +
                '<span class="cmb-insp-payload' + payTone + '">' + esc(f.payload) + "</span>" +
                "</div>";
        }
        dom.inspList.innerHTML = html;
    }

    function exportInspectorTxt() {
        if (!inspFrames.length) return;
        var sysTitle = (cfg && cfg.meta && cfg.meta.title) ? cfg.meta.title : "Clivet SCADA";
        var lines = [
            sysTitle + " — Modbus Bus Frame Inspector",
            "Exported: " + new Date().toISOString(),
            "Serial: " + formatCfgSummary(),
            "Stats: TX=" + inspStats.tx + " | RX=" + inspStats.rx + " | ERR=" + inspStats.err,
            ""
        ];
        for (var i = inspFrames.length - 1; i >= 0; i--) {
            var f = inspFrames[i];
            lines.push("[" + f.time + "] " + f.dir + " | " + f.target + " | " + f.latency + " | " + f.payload);
        }
        var blob = new Blob([lines.join("\r\n")], { type: "text/plain;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = "Modbus_Bus_Inspector_" + new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-") + ".txt";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }

    /* ========================================================================
     * WEB SERIAL TRANSPORT (CRC, DRAIN, TIMEOUT, RETRY, FC03 / FC06 / FC16)
     * ======================================================================== */
    function serialWireMs(byteCount) {
        var baud = Math.max(1200, (openedPortCfg && openedPortCfg.baudRate) || settings.baudRate || 9600);
        var bits = openedPortCfg ? (9 + openedPortCfg.stopBits + (openedPortCfg.parity !== "none" ? 1 : 0)) : 11;
        return Math.ceil((byteCount * bits * 1000) / baud);
    }

    function getInterFrameMs() {
        return Math.max(3, serialWireMs(3.5));
    }

    function calcTimeoutMs(txBytes, rxBytes, baseMs) {
        return Math.max(650, serialWireMs(txBytes + rxBytes) + (baseMs || 650));
    }

    function waitWithDeadline(promise, ms, signal) {
        return new Promise(function (resolve, reject) {
            var done = false;
            var timer = setTimeout(function () {
                if (done) return;
                done = true;
                cleanup();
                reject(new Error("TIMEOUT"));
            }, ms);
            function onAbort() {
                if (done) return;
                done = true;
                cleanup();
                reject(new Error("ABORTED"));
            }
            function cleanup() {
                clearTimeout(timer);
                if (signal) signal.removeEventListener("abort", onAbort);
            }
            if (signal) {
                if (signal.aborted) { onAbort(); return; }
                signal.addEventListener("abort", onAbort, { once: true });
            }
            promise.then(function (val) {
                if (done) return;
                done = true;
                cleanup();
                resolve(val);
            }, function (err) {
                if (done) return;
                done = true;
                cleanup();
                reject(err);
            });
        });
    }

    async function safeCancelReader(r) {
        if (!r) return;
        try { await waitWithDeadline(r.cancel().catch(function () {}), 350, null); } catch (e) {}
    }

    async function safeAbortWriter(w) {
        if (!w) return;
        try { await waitWithDeadline(w.abort().catch(function () {}), 350, null); } catch (e) {}
    }

    async function closeOwnedPort(port) {
        try {
            await port.close();
        } catch (err) {
            if (!err || err.name !== "InvalidStateError" || port.readable || port.writable) throw err;
        }
        ownedPorts.delete(port);
    }

    async function closeSerialPort(port) {
        if (!port) return;
        if (pendingPortOps.has(port)) {
            try { await waitWithDeadline(pendingPortOps.get(port), 1800, null); } catch (e) {}
        }
        if (!ownedPorts.has(port) && !port.readable && !port.writable) return;
        var closing = closeOwnedPort(port).finally(function () { pendingPortOps.delete(port); });
        pendingPortOps.set(port, closing);
        await waitWithDeadline(closing, 2000, null);
    }

    async function openPortWithRetry(port, opts) {
        for (var attempt = 0; attempt < 2; attempt++) {
            if (pendingPortOps.has(port)) {
                await waitWithDeadline(pendingPortOps.get(port), 1800, null);
            }
            var opening = Promise.resolve().then(function () { return port.open(opts); });
            pendingPortOps.set(port, opening);
            try {
                await waitWithDeadline(opening, 4000, null);
                ownedPorts.add(port);
                pendingPortOps.delete(port);
                return;
            } catch (err) {
                if (err && err.message === "TIMEOUT") {
                    var cleanup = opening.then(function () {
                        ownedPorts.add(port);
                        return closeOwnedPort(port);
                    }, function () {}).finally(function () { pendingPortOps.delete(port); });
                    pendingPortOps.set(port, cleanup);
                    cleanup.catch(function () {});
                    throw err;
                }
                pendingPortOps.delete(port);
                if (attempt === 1 || (err.name !== "NetworkError" && err.name !== "InvalidStateError")) {
                    throw err;
                }
                await new Promise(function (r) { setTimeout(r, 200); });
            }
        }
    }

    async function drainRxIfNeeded(port, signal) {
        if (!rxNeedsDrain || !port || !port.readable) return;
        var quietMs = getInterFrameMs() + 12;
        var deadline = performance.now() + 160;
        var reader = port.readable.getReader();
        try {
            while (performance.now() < deadline) {
                try {
                    var chunk = await waitWithDeadline(reader.read(), quietMs, signal);
                    if (chunk && chunk.done) throw new Error("PORT_LOST");
                } catch (err) {
                    if (err && err.message === "TIMEOUT") break;
                    throw err;
                }
            }
            rxNeedsDrain = false;
        } finally {
            try { reader.releaseLock(); } catch (e) {}
        }
    }

    async function exchangeFrame(frame, expectedLen, timeoutMs, targetLabel) {
        var port = serialPort;
        if (!port || !port.readable || !port.writable) {
            throw new Error("PORT_LOST");
        }
        var signal = activeAbortController ? activeAbortController.signal : null;
        var t0 = performance.now();

        await drainRxIfNeeded(port, signal);

        pushInspectorFrame("TX", targetLabel, null, toHex(frame), "is-tx");

        var writer = port.writable.getWriter();
        try {
            await waitWithDeadline(writer.write(new Uint8Array(frame)), calcTimeoutMs(frame.length, 0, 800), signal);
        } catch (err) {
            await safeAbortWriter(writer);
            rxNeedsDrain = true;
            throw err;
        } finally {
            try { writer.releaseLock(); } catch (e) {}
        }

        var reader = port.readable.getReader();
        var packet = [];
        var deadline = performance.now() + timeoutMs;
        var targetLen = expectedLen;
        try {
            while (packet.length < targetLen) {
                var rem = deadline - performance.now();
                if (rem <= 0) throw new Error("TIMEOUT");
                var chunk = await waitWithDeadline(reader.read(), rem, signal);
                if (!chunk || chunk.done) throw new Error("PORT_LOST");
                var val = chunk.value;
                for (var i = 0; i < val.length; i++) {
                    packet.push(val[i]);
                    if (packet.length === 2 && (packet[1] & 0x80)) {
                        targetLen = 5;
                    }
                    if (packet.length > Math.max(expectedLen, 256)) {
                        throw new Error("FRAME_OVERFLOW");
                    }
                }
            }
        } catch (err) {
            rxNeedsDrain = true;
            await safeCancelReader(reader);
            throw err;
        } finally {
            try { reader.releaseLock(); } catch (e) {}
        }

        var lat = performance.now() - t0;
        var receivedCrc = packet[targetLen - 2] | (packet[targetLen - 1] << 8);
        var calcCrc = crc16(packet.slice(0, targetLen - 2));
        if (receivedCrc !== calcCrc) {
            rxNeedsDrain = true;
            pushInspectorFrame("ERR", targetLabel, lat, mt("crcErr") + " [" + toHex(packet) + "]", "is-err");
            throw new Error("CRC_ERROR");
        }
        if (packet[0] !== frame[0] || (packet[1] & 0x7F) !== frame[1]) {
            rxNeedsDrain = true;
            pushInspectorFrame("ERR", targetLabel, lat, "Header mismatch [" + toHex(packet) + "]", "is-err");
            throw new Error("HEADER_MISMATCH");
        }
        if (packet[1] & 0x80) {
            var exCode = packet[2];
            pushInspectorFrame("ERR", targetLabel, lat, formatExceptionCode(exCode) + " [" + toHex(packet) + "]", "is-warn");
            var exErr = new Error("MODBUS_EXC");
            exErr.exCode = exCode;
            throw exErr;
        }

        lastLatencyMs = Math.round(lat);
        pushInspectorFrame("RX", targetLabel, lat, toHex(packet), "is-rx");
        return packet;
    }

    async function fc03Read(slaveId, startAddr, quantity) {
        var req = [
            slaveId & 0xFF,
            0x03,
            (startAddr >> 8) & 0xFF,
            startAddr & 0xFF,
            (quantity >> 8) & 0xFF,
            quantity & 0xFF
        ];
        var c = crc16(req);
        req.push(c & 0xFF, (c >> 8) & 0xFF);
        var expectedLen = 5 + quantity * 2;
        var lbl = quantity > 1 ? ("R " + startAddr + ".." + (startAddr + quantity - 1)) : ("R " + startAddr);
        var res = await exchangeFrame(req, expectedLen, calcTimeoutMs(req.length, expectedLen, 750), lbl);
        var byteCount = res[2];
        if (byteCount !== quantity * 2) throw new Error("BYTECOUNT_MISMATCH");
        var words = new Uint16Array(quantity);
        for (var i = 0; i < quantity; i++) {
            words[i] = ((res[3 + i * 2] << 8) | res[4 + i * 2]) & 0xFFFF;
        }
        return words;
    }

    async function fc06Write(slaveId, addr, u16) {
        var req = [
            slaveId & 0xFF,
            0x06,
            (addr >> 8) & 0xFF,
            addr & 0xFF,
            (u16 >> 8) & 0xFF,
            u16 & 0xFF
        ];
        var c = crc16(req);
        req.push(c & 0xFF, (c >> 8) & 0xFF);
        await exchangeFrame(req, 8, calcTimeoutMs(req.length, 8, 900), "W6 " + addr);
        return true;
    }

    async function fc16Write(slaveId, startAddr, words) {
        var qty = words.length;
        var req = [
            slaveId & 0xFF,
            0x10,
            (startAddr >> 8) & 0xFF,
            startAddr & 0xFF,
            (qty >> 8) & 0xFF,
            qty & 0xFF,
            (qty * 2) & 0xFF
        ];
        for (var i = 0; i < qty; i++) {
            req.push((words[i] >> 8) & 0xFF, words[i] & 0xFF);
        }
        var c = crc16(req);
        req.push(c & 0xFF, (c >> 8) & 0xFF);
        await exchangeFrame(req, 8, calcTimeoutMs(req.length, 8, 1000), "W16 " + startAddr + ".." + (startAddr + qty - 1));
        return true;
    }

    /* ========================================================================
     * R32 DEMO SIMULATOR (DRIVEN BY config.simulation & config.registers)
     * ======================================================================== */
    function setSimWord(addr, val) {
        var n = Math.round(val);
        simWords[addr] = (n < 0 ? (0x10000 + n) : n) & 0xFFFF;
    }

    function setSimInt32Lsw(addr, val) {
        var u32 = (Math.round(val) | 0) >>> 0;
        simWords[addr] = u32 & 0xFFFF;
        simWords[addr + 1] = (u32 >>> 16) & 0xFFFF;
    }

    function initSimulationState() {
        simTick = 0;
        simWords = Object.create(null);
        simAlarmOverrides = Object.create(null);
        var sim = (cfg && cfg.simulation) ? cfg.simulation : {};
        var defMode = typeof sim.defaultMode === "number" ? sim.defaultMode : 0;
        var defSp = typeof sim.defaultSetpointC === "number" ? sim.defaultSetpointC : 22.0;
        var nomFlow = typeof sim.nominalAirflowM3h === "number" ? sim.nominalAirflowM3h : 18500;
        var nomPa = typeof sim.nominalSupplyPressurePa === "number" ? sim.nominalSupplyPressurePa : 240;

        setSimWord(0, 2); // ON
        setSimWord(1, defMode);
        setSimWord(2, 0);
        setSimWord(3, 2); // BMS ON
        setSimWord(4, defMode);
        setSimWord(5, Math.round(defSp * 10));
        setSimWord(6, Math.round((defSp + 2.5) * 10));
        setSimWord(7, Math.round((defSp - 2.5) * 10));
        setSimWord(8, 55);
        setSimWord(9, 45);
        setSimWord(11, 100);
        setSimInt32Lsw(12, nomFlow);
        setSimWord(14, 720);
        setSimWord(15, nomPa);
        setSimWord(93, 0);
        setSimWord(569, 0);

        setSimWord(99, 1428);
        setSimWord(100, 1294);
        setSimWord(101, 4120);
        setSimWord(102, 3885);
        setSimWord(199, 1365);
        setSimWord(200, 1210);
        setSimWord(201, 3980);
        setSimWord(202, 3740);
    }

    function computeDemoSnapshot() {
        simTick++;
        var t = simTick * (settings.pollIntervalMs / 1000);
        var sim = (cfg && cfg.simulation) ? cfg.simulation : {};
        var cmdStatus = simWords[3] !== undefined ? simWords[3] : 2;
        var unitMode = simWords[4] !== undefined ? simWords[4] : 0; // 0=COOL, 1=HEAT
        var spC = (simWords[5] !== undefined ? simWords[5] : 220) * 0.1;
        var demandLimit = simWords[11] !== undefined ? simWords[11] : 100;
        var targetFlow = (((simWords[13] || 0) << 16) | (simWords[12] || 0)) | 0;
        if (targetFlow <= 0) targetFlow = sim.nominalAirflowM3h || 18500;

        var isOff = cmdStatus === 0;
        var isEco = cmdStatus === 1;
        var isFanOnly = cmdStatus === 3;
        var effSp = isEco ? ((unitMode === 0 ? simWords[6] : simWords[7]) * 0.1) : spC;

        var waveSlow = Math.sin(t * 0.08);
        var waveFast = Math.cos(t * 0.24);
        var jitter = (Math.sin(t * 1.13) + Math.cos(t * 0.71)) * 0.08;

        var outT = unitMode === 0
            ? ((sim.outdoorTempCoolC || 33.5) + waveSlow * 0.6 + jitter)
            : (6.4 + waveSlow * 0.5 + jitter);
        var outRh = unitMode === 0 ? Math.round((sim.outdoorRhCoolPct || 48) + waveSlow * 3) : Math.round(74 + waveSlow * 4);
        var retT = unitMode === 0
            ? (effSp + 3.2 + waveSlow * 0.7 + jitter)
            : (effSp - 2.6 + waveSlow * 0.6 + jitter);
        var retRh = Math.round((sim.returnRhCoolPct || 54) + waveFast * 2.5);

        var demandPct = 0;
        if (!isOff && !isFanOnly) {
            var rawDemand = unitMode === 0 ? ((retT - effSp) * 24) : ((effSp - retT) * 26);
            demandPct = Math.max(0, Math.min(demandLimit, Math.round(rawDemand + waveSlow * 8)));
        }

        var c1On1 = !isOff && !isFanOnly && demandPct >= 15;
        var c1On2 = !isOff && !isFanOnly && demandPct >= 62;
        var c2On1 = !isOff && !isFanOnly && demandPct >= 35;
        var c2On2 = !isOff && !isFanOnly && demandPct >= 80;
        var activeComps = (c1On1 ? 1 : 0) + (c1On2 ? 1 : 0) + (c2On1 ? 1 : 0) + (c2On2 ? 1 : 0);

        var c1Cap = (c1On1 ? 50 : 0) + (c1On2 ? 50 : 0);
        var c2Cap = (c2On1 ? 50 : 0) + (c2On2 ? 50 : 0);
        var fanMod = isOff ? 0 : (isFanOnly ? 45 : Math.max(40, Math.min(100, Math.round(52 + demandPct * 0.42 + waveFast * 2))));
        var calcFlow = isOff ? 0 : Math.round(targetFlow * (fanMod / 88));
        var ductPa = isOff ? 0 : Math.round((sim.nominalSupplyPressurePa || 240) * Math.pow(fanMod / 85, 2));

        var co2Ret = Math.round(680 + Math.sin(t * 0.05) * 140);
        var damperMod = isOff ? 0 : Math.max(15, Math.min(100, Math.round(22 + Math.max(0, co2Ret - 550) * 0.14 + (unitMode === 0 && outT < retT - 2 ? 35 : 0))));
        var exhaustMod = isOff ? 0 : Math.max(0, Math.round(damperMod * 0.85));

        var supT = retT;
        if (activeComps > 0) {
            var dtMag = 2.6 * activeComps + waveFast * 0.35;
            supT = unitMode === 0 ? (retT - dtMag) : (retT + dtMag * 1.15);
        }
        var supRh = Math.max(25, Math.min(92, Math.round(retRh + (unitMode === 0 ? 11 : -12))));

        /* R32 Thermodynamic Pressures & Temperatures (physically consistent with ptTableBarA) */
        var c1SuctP = c1On1
            ? ((unitMode === 0 ? (sim.c1SuctionBargCool || 9.2) : 6.4) + waveFast * 0.18)
            : 14.2;
        var c1DischP = c1On1
            ? ((unitMode === 0 ? (sim.c1DischargeBargCool || 27.9) : 25.4) + (c1On2 ? 1.4 : 0) + waveSlow * 0.45)
            : 14.5;
        var c1TsatEvap = unitMode === 0 ? (7.2 + waveFast * 0.4) : (-3.8 + waveFast * 0.4);
        var c1TsatCond = unitMode === 0 ? (46.4 + (c1On2 ? 1.8 : 0) + waveSlow * 0.6) : (42.8 + (c1On2 ? 1.5 : 0));
        var c1SuctT = c1On1 ? (c1TsatEvap + 7.2 + waveFast * 0.5) : (outT - 2.0);
        var c1DischT = c1On1 ? (c1TsatCond + 31.5 + (c1On2 ? 4.2 : 0) + waveSlow * 1.2) : (outT + 1.5);

        var c2SuctP = c2On1
            ? ((unitMode === 0 ? (sim.c2SuctionBargCool || 9.5) : 6.6) - waveFast * 0.16)
            : 14.3;
        var c2DischP = c2On1
            ? ((unitMode === 0 ? (sim.c2DischargeBargCool || 27.3) : 24.9) + (c2On2 ? 1.3 : 0) - waveSlow * 0.38)
            : 14.6;
        var c2TsatEvap = unitMode === 0 ? (7.9 - waveFast * 0.35) : (-3.1 - waveFast * 0.35);
        var c2TsatCond = unitMode === 0 ? (45.8 + (c2On2 ? 1.6 : 0) - waveSlow * 0.5) : (42.0 + (c2On2 ? 1.4 : 0));
        var c2SuctT = c2On1 ? (c2TsatEvap + 6.8 - waveFast * 0.45) : (outT - 1.8);
        var c2DischT = c2On1 ? (c2TsatCond + 30.2 + (c2On2 ? 3.8 : 0) - waveSlow * 1.0) : (outT + 1.2);

        /* Electrical & Enthalpy Balance */
        var elecKw = isOff ? 0.3 : (2.4 * (fanMod / 100) + activeComps * (unitMode === 0 ? 7.4 : 6.9) + Math.abs(waveFast) * 0.4);
        var totalCapKw = activeComps > 0 ? (elecKw * (unitMode === 0 ? 3.42 : 3.68) + waveSlow * 1.2) : 0;
        var sensCapKw = totalCapKw * (unitMode === 0 ? 0.78 : 0.96);
        var phaseCurr = Math.round((elecKw * 1000) / (Math.sqrt(3) * 400 * 0.91));

        var dtHours = settings.pollIntervalMs / 3600000;
        simEnergyTotalTenths += elecKw * dtHours * 10;
        simEnergyPartialTenths += elecKw * dtHours * 10;
        simReactiveTotalTenths += (elecKw * 0.28) * dtHours * 10;
        simReactivePartialTenths += (elecKw * 0.28) * dtHours * 10;

        /* Write Simulated Words */
        setSimWord(0, cmdStatus);
        setSimWord(1, unitMode);
        setSimWord(24, Math.round(effSp * 10));
        setSimWord(25, Math.round(retT * 10));
        setSimWord(26, Math.round(retT * 10));
        setSimWord(27, Math.round(outT * 10));
        setSimWord(28, Math.round(supT * 10));
        setSimWord(29, co2Ret);
        setSimWord(30, unitMode === 1 ? 485 : 225);
        setSimWord(31, (simAlarmOverrides[95] && (simAlarmOverrides[95] & (1 << 13))) ? 1 : 0);
        setSimWord(32, fanMod);
        setSimWord(33, damperMod);
        setSimWord(34, exhaustMod);
        setSimWord(35, unitMode === 1 && retRh < 42 ? 1 : 0);
        setSimWord(36, isOff ? 0 : 1);
        setSimWord(37, unitMode === 1 ? 420 : 210);
        setSimWord(38, 195);
        setSimWord(39, Math.round((retT * 0.6 + outT * 0.4) * 10));
        setSimWord(40, outRh);
        setSimWord(41, ductPa);
        setSimWord(42, retRh);
        setSimWord(43, (unitMode === 1 && demandPct > 85) ? Math.min(100, (demandPct - 85) * 6) : 0);
        setSimWord(44, damperMod > 25 ? Math.min(100, damperMod) : 0);
        setSimWord(45, (!isOff && damperMod > 25) ? 1 : 0);
        setSimWord(46, demandPct);
        setSimWord(47, 0);
        setSimWord(49, (unitMode === 0 && outT < retT - 2 && !isOff) ? 45 : 0);
        setSimWord(50, 0);
        setSimWord(51, 0);
        setSimWord(52, damperMod);
        setSimWord(53, unitMode === 1 && retRh < 42 ? 35 : 0);
        setSimWord(54, unitMode === 1 && retRh < 42 ? 1 : 0);
        setSimWord(55, (unitMode === 0 && retRh > 56 && !isOff) ? 40 : 0);
        setSimInt32Lsw(57, targetFlow);
        setSimInt32Lsw(59, calcFlow);
        setSimWord(61, demandLimit);
        setSimWord(62, 415);
        setSimWord(63, supRh);

        /* Alarms */
        var bmpAddrs = [95, 96, 97, 98, 145, 147, 245, 247];
        var anyAlarm = 0;
        for (var b = 0; b < bmpAddrs.length; b++) {
            var ba = bmpAddrs[b];
            var wVal = (simAlarmOverrides[ba] || 0) & 0xFFFF;
            setSimWord(ba, wVal);
            if (wVal !== 0) anyAlarm = 1;
        }
        setSimWord(94, anyAlarm);

        /* Circuit 1 */
        setSimWord(103, c1On1 ? 1 : 0);
        setSimWord(104, c1On2 ? 1 : 0);
        setSimWord(105, c1Cap);
        setSimWord(106, 0);
        setSimWord(107, Math.round(c1DischT * 10));
        setSimWord(108, Math.round(c1SuctT * 10));
        setSimWord(109, Math.round(c1DischP * 10));
        setSimWord(110, Math.round(c1SuctP * 10));
        setSimWord(111, c1On1 ? Math.min(100, Math.round(48 + c1Cap * 0.45 + waveSlow * 4)) : 0);
        setSimWord(112, c1On1 ? 1 : 0);
        setSimWord(113, c1On2 ? 1 : 0);
        setSimWord(114, (unitMode === 0 && retRh > 56 && c1On1) ? 1 : 0);

        /* Circuit 2 */
        setSimWord(203, c2On1 ? 1 : 0);
        setSimWord(204, c2On2 ? 1 : 0);
        setSimWord(205, c2Cap);
        setSimWord(206, 0);
        setSimWord(207, Math.round(c2DischT * 10));
        setSimWord(208, Math.round(c2SuctT * 10));
        setSimWord(209, Math.round(c2DischP * 10));
        setSimWord(210, Math.round(c2SuctP * 10));
        setSimWord(211, c2On1 ? Math.min(100, Math.round(45 + c2Cap * 0.45 - waveSlow * 4)) : 0);
        setSimWord(212, c2On1 ? 1 : 0);
        setSimWord(213, c2On2 ? 1 : 0);
        setSimWord(214, (unitMode === 0 && retRh > 58 && c2On1) ? 1 : 0);

        /* Multisensors (499..543) */
        for (var z = 0; z <= 4; z++) {
            var base = 499 + z * 9;
            var offsetT = z === 0 ? 0 : ((z - 2.5) * 0.35);
            setSimWord(base + 0, Math.round((retT + offsetT) * 10));
            setSimWord(base + 1, Math.max(20, Math.min(85, Math.round(retRh + (z - 2)))));
            setSimWord(base + 2, Math.max(400, Math.round(co2Ret + (z - 2) * 28)));
            setSimWord(base + 3, Math.round(145 + z * 12 + waveFast * 8));
            setSimWord(base + 4, 2);
            setSimWord(base + 5, Math.round(44 + z + waveFast * 2));
            setSimWord(base + 6, 1013);
            setSimWord(base + 7, 1);
            setSimWord(base + 8, 18);
        }

        /* Power Meter & Enthalpy (549..568) */
        setSimWord(549, phaseCurr);
        setSimWord(550, Math.max(0, phaseCurr - 1));
        setSimWord(551, phaseCurr + 1);
        setSimWord(552, 401);
        setSimWord(553, 399);
        setSimWord(554, 402);
        setSimWord(555, 50);
        setSimWord(556, activeComps > 0 ? 92 : 84);
        setSimWord(557, Math.round(elecKw * 10));
        setSimWord(558, Math.round(elecKw * 2.8));
        setSimInt32Lsw(559, Math.round(simEnergyTotalTenths));
        setSimInt32Lsw(561, Math.round(simReactiveTotalTenths));
        setSimInt32Lsw(563, Math.round(simEnergyPartialTenths));
        setSimInt32Lsw(565, Math.round(simReactivePartialTenths));
        setSimWord(567, Math.round(totalCapKw * 10));
        setSimWord(568, Math.round(sensCapKw * 10));

        return Object.assign(Object.create(null), simWords);
    }

    function applyDemoWrite(reg, encoded) {
        for (var i = 0; i < encoded.words.length; i++) {
            simWords[reg.addr + i] = encoded.words[i];
        }
        if (reg.addr === 93 && encoded.raw === 1) {
            simAlarmOverrides = Object.create(null);
            setSimWord(93, 0);
            setSimWord(94, 0);
        } else if (reg.addr === 569 && encoded.raw === 1) {
            simEnergyPartialTenths = 0;
            simReactivePartialTenths = 0;
            setSimInt32Lsw(563, 0);
            setSimInt32Lsw(565, 0);
            setSimWord(569, 0);
        }
        var hexWords = encoded.words.map(function (w) { return "0x" + w.toString(16).toUpperCase().padStart(4, "0"); }).join(" ");
        pushInspectorFrame("SIM", (encoded.words.length === 2 ? "W16 " : "W6 ") + reg.addr, 4, "Demo write → " + hexWords, "is-sim");
    }

    /* ========================================================================
     * POLLING SCHEDULER & PRIORITY WRITE RUNNER
     * ======================================================================== */
    function getClusterRegisters(cluster) {
        var regs = (cfg && Array.isArray(cfg.registers)) ? cfg.registers : [];
        var endAddr = cluster.start + cluster.count - 1;
        return regs.filter(function (r) {
            return r.addr >= cluster.start && (r.addr + (r.wordCount || 1) - 1) <= endAddr;
        });
    }

    async function processPriorityWrites() {
        while (writeQueue.length > 0) {
            var job = writeQueue.shift();
            try {
                var encoded = encodeRegisterValue(job.reg, job.engValue);
                if (mode === "demo") {
                    applyDemoWrite(job.reg, encoded);
                    var nextWords = computeDemoSnapshot();
                    latestWordMap = nextWords;
                    emitPollData(nextWords, 4, {});
                    job.resolve({ ok: true, encoded: encoded, readBack: decodeRegisterValue(job.reg, nextWords) });
                } else if (mode === "live" && serialPort) {
                    if (job.reg.wordCount === 2 || job.reg.fcWrite === 16 || encoded.words.length > 1) {
                        await fc16Write(settings.slaveId, job.reg.addr, encoded.words);
                    } else {
                        await fc06Write(settings.slaveId, job.reg.addr, encoded.words[0]);
                    }
                    await new Promise(function (r) { setTimeout(r, 60); });
                    var rb = await fc03Read(settings.slaveId, job.reg.addr, job.reg.wordCount || 1);
                    for (var i = 0; i < rb.length; i++) {
                        latestWordMap[job.reg.addr + i] = rb[i];
                    }
                    emitPollData(latestWordMap, lastLatencyMs, {});
                    job.resolve({ ok: true, encoded: encoded, readBack: decodeRegisterValue(job.reg, latestWordMap) });
                } else {
                    throw new Error("NOT_CONNECTED");
                }
                if (typeof callbacks.onWriteComplete === "function") {
                    callbacks.onWriteComplete({ ok: true, reg: job.reg, engValue: job.engValue });
                }
            } catch (err) {
                if (typeof callbacks.onWriteComplete === "function") {
                    callbacks.onWriteComplete({ ok: false, reg: job.reg, error: err });
                }
                job.reject(err);
                if (err && (err.message === "PORT_LOST" || err.name === "NetworkError")) {
                    await handlePortLost();
                    break;
                }
            }
        }
    }

    async function applyPendingPortReopen() {
        if (!needsReopenPort || !serialPort || mode !== "live") return;
        needsReopenPort = false;
        var target = serialPort;
        var opts = {
            baudRate: settings.baudRate,
            dataBits: 8,
            stopBits: settings.stopBits,
            parity: settings.parity
        };
        try {
            await closeSerialPort(target);
            await new Promise(function (r) { setTimeout(r, 120); });
            await openPortWithRetry(target, opts);
            openedPortCfg = Object.assign({}, opts);
            rxNeedsDrain = true;
            var sh = getShell();
            if (sh && sh.toast) sh.toast.success(mt("reconfiguredToast") + " (" + formatCfgSummary() + ")");
        } catch (err) {
            await handlePortLost();
        }
    }

    function emitPollData(wordMap, latMs, clusterErrors) {
        if (typeof callbacks.onPollData === "function") {
            callbacks.onPollData({
                ts: Date.now(),
                mode: mode,
                latencyMs: latMs,
                words: wordMap,
                clusterErrors: clusterErrors || {}
            });
        }
        syncHeaderPillUI();
    }

    async function executeBusCycle() {
        if (busBusy) {
            pollPending = true;
            return;
        }
        busBusy = true;
        try {
            if (mode === "live") {
                await applyPendingPortReopen();
            }

            await processPriorityWrites();

            if (mode === "demo") {
                var demoWords = computeDemoSnapshot();
                latestWordMap = demoWords;
                lastLatencyMs = 4;
                if (simTick % 5 === 1) {
                    pushInspectorFrame("SIM", "POLL C1..C2", 4, "Demo frame · 9 clusters synchronized", "is-sim");
                }
                emitPollData(demoWords, 4, {});
            } else if (mode === "live" && serialPort) {
                var clusters = (cfg && cfg.protocol && Array.isArray(cfg.protocol.pollClusters))
                    ? cfg.protocol.pollClusters
                    : [];
                var clusterErrors = {};
                var latSum = 0;
                var latCount = 0;

                for (var i = 0; i < clusters.length; i++) {
                    if (mode !== "live" || !serialPort) break;
                    await processPriorityWrites();
                    if (mode !== "live" || !serialPort) break;

                    var cl = clusters[i];
                    if (typeof callbacks.shouldPollCluster === "function" && callbacks.shouldPollCluster(cl) === false) {
                        continue;
                    }

                    if (settings.blockRead) {
                        try {
                            var words = await fc03Read(settings.slaveId, cl.start, cl.count);
                            for (var w = 0; w < words.length; w++) {
                                latestWordMap[cl.start + w] = words[w];
                            }
                            if (lastLatencyMs !== null) { latSum += lastLatencyMs; latCount++; }
                        } catch (err) {
                            if (err && (err.message === "PORT_LOST" || err.name === "NetworkError" || err.name === "InvalidStateError")) {
                                await handlePortLost();
                                return;
                            }
                            if (err && err.message === "ABORTED") return;

                            /* Graceful fallback to single-register reads for this cluster */
                            var clRegs = getClusterRegisters(cl);
                            var subFail = 0;
                            for (var r = 0; r < clRegs.length; r++) {
                                if (mode !== "live" || !serialPort) break;
                                var reg = clRegs[r];
                                try {
                                    var rw = await fc03Read(settings.slaveId, reg.addr, reg.wordCount || 1);
                                    for (var k = 0; k < rw.length; k++) {
                                        latestWordMap[reg.addr + k] = rw[k];
                                    }
                                    if (lastLatencyMs !== null) { latSum += lastLatencyMs; latCount++; }
                                } catch (subErr) {
                                    if (subErr && (subErr.message === "PORT_LOST" || subErr.name === "NetworkError")) {
                                        await handlePortLost();
                                        return;
                                    }
                                    subFail++;
                                }
                            }
                            if (subFail > 0) clusterErrors[cl.id] = err.message || "ERR";
                        }
                    } else {
                        var sRegs = getClusterRegisters(cl);
                        for (var sr = 0; sr < sRegs.length; sr++) {
                            if (mode !== "live" || !serialPort) break;
                            await processPriorityWrites();
                            var sReg = sRegs[sr];
                            try {
                                var sw = await fc03Read(settings.slaveId, sReg.addr, sReg.wordCount || 1);
                                for (var sk = 0; sk < sw.length; sk++) {
                                    latestWordMap[sReg.addr + sk] = sw[sk];
                                }
                                if (lastLatencyMs !== null) { latSum += lastLatencyMs; latCount++; }
                            } catch (sErr) {
                                if (sErr && (sErr.message === "PORT_LOST" || sErr.name === "NetworkError")) {
                                    await handlePortLost();
                                    return;
                                }
                                clusterErrors[cl.id] = sErr.message || "ERR";
                            }
                        }
                    }
                }

                if (mode === "live") {
                    var avgLat = latCount > 0 ? Math.round(latSum / latCount) : lastLatencyMs;
                    emitPollData(latestWordMap, avgLat, clusterErrors);
                }
            }
        } finally {
            busBusy = false;
            if (pollPending && (mode === "live" || mode === "demo")) {
                pollPending = false;
                if (writeQueue.length > 0) {
                    setTimeout(executeBusCycle, 10);
                }
            }
        }
    }

    function startPollingLoop() {
        stopPollingLoop();
        executeBusCycle();
        pollTimer = setInterval(executeBusCycle, settings.pollIntervalMs);
    }

    function stopPollingLoop() {
        if (pollTimer) {
            clearInterval(pollTimer);
            pollTimer = 0;
        }
    }

    function setMode(nextMode) {
        var prev = mode;
        mode = nextMode;
        syncHeaderPillUI();
        syncConnModalUI();
        if (prev !== nextMode && typeof callbacks.onStateChange === "function") {
            callbacks.onStateChange({ mode: mode, latencyMs: lastLatencyMs, settings: getSettings() });
        }
    }

    async function handlePortLost() {
        stopPollingLoop();
        if (activeAbortController) {
            activeAbortController.abort();
            activeAbortController = null;
        }
        var lost = serialPort;
        serialPort = null;
        openedPortCfg = null;
        lastLatencyMs = null;
        setMode("error");
        if (lost) {
            busyPorts.delete(lost);
            closeSerialPort(lost).catch(function () {});
        }
        var sh = getShell();
        if (sh && sh.toast) sh.toast.error(mt("portLost"));
        refreshPortsList();
    }

    /* ========================================================================
     * PUBLIC CONNECTION & SIMULATION ACTIONS
     * ======================================================================== */
    async function connectPort(port) {
        if (!port || isConnecting || isDisconnecting) return;
        isConnecting = true;
        if (mode === "demo") stopDemo(true);
        setMode("connecting");
        setConnModalBusy(true);

        var openOpts = {
            baudRate: settings.baudRate,
            dataBits: 8,
            stopBits: settings.stopBits,
            parity: settings.parity
        };

        try {
            if (serialPort && serialPort !== port) {
                await disconnect(true);
            }
            if (port !== serialPort || !port.readable || !port.writable) {
                if (ownedPorts.has(port)) await closeSerialPort(port);
                await openPortWithRetry(port, openOpts);
            }
            busyPorts.delete(port);
            serialPort = port;
            openedPortCfg = Object.assign({}, openOpts);
            activeAbortController = new AbortController();
            rxNeedsDrain = true;
            lastLatencyMs = null;
            setMode("live");
            closeModal("cmb-conn-modal");
            startPollingLoop();
            var sh = getShell();
            if (sh && sh.toast) sh.toast.success(mt("connectedToast") + " (" + formatCfgSummary() + ")");
        } catch (err) {
            if (err && (err.name === "NetworkError" || err.name === "InvalidStateError")) {
                busyPorts.add(port);
            }
            serialPort = null;
            openedPortCfg = null;
            setMode("disconnected");
            var sh2 = getShell();
            if (sh2 && sh2.toast) sh2.toast.error(mt("openPortErr"));
            refreshPortsList();
        } finally {
            isConnecting = false;
            setConnModalBusy(false);
        }
    }

    async function disconnect(silent) {
        if (isDisconnecting) return;
        isDisconnecting = true;
        stopPollingLoop();
        if (activeAbortController) {
            activeAbortController.abort();
            activeAbortController = null;
        }
        var target = serialPort;
        serialPort = null;
        openedPortCfg = null;
        lastLatencyMs = null;
        try {
            if (target) await closeSerialPort(target);
        } catch (e) {}
        setMode("disconnected");
        refreshPortsList();
        isDisconnecting = false;
        if (!silent) {
            var sh = getShell();
            if (sh && sh.toast) sh.toast.success(mt("disconnectedToast"));
        }
    }

    async function startDemo(silent) {
        if (mode === "live" && serialPort) {
            await disconnect(true);
        }
        initSimulationState();
        setMode("demo");
        startPollingLoop();
        if (!silent) {
            var sh = getShell();
            if (sh && sh.toast) sh.toast.success(mt("demoStarted"));
        }
    }

    function stopDemo(silent) {
        if (mode !== "demo") return;
        stopPollingLoop();
        lastLatencyMs = null;
        setMode("disconnected");
        if (!silent) {
            var sh = getShell();
            if (sh && sh.toast) sh.toast.success(mt("demoStopped"));
        }
    }

    function toggleDemo() {
        if (mode === "demo") stopDemo(false);
        else startDemo(false);
    }

    function writeRegister(reg, engValue) {
        return new Promise(function (resolve, reject) {
            if (!reg || reg.access !== "RW") {
                reject(new Error("Read-only register"));
                return;
            }
            if (mode !== "live" && mode !== "demo") {
                reject(new Error("Not connected"));
                return;
            }
            writeQueue.push({ reg: reg, engValue: engValue, resolve: resolve, reject: reject });
            if (!busBusy) {
                executeBusCycle();
            } else {
                pollPending = true;
            }
        });
    }

    function injectDemoAlarm(regAddr, bitIndex) {
        if (mode !== "demo") return false;
        var a = Number(regAddr);
        var b = Number(bitIndex);
        if (!Number.isInteger(a) || !Number.isInteger(b) || b < 0 || b > 15) return false;
        simAlarmOverrides[a] = ((simAlarmOverrides[a] || 0) | (1 << b)) & 0xFFFF;
        executeBusCycle();
        return true;
    }

    function clearDemoAlarms() {
        simAlarmOverrides = Object.create(null);
        if (mode === "demo") executeBusCycle();
    }

    /* ========================================================================
     * UI MOUNTING: HEADER PILL + CONNECTION SHEET + BUS INSPECTOR
     * ======================================================================== */
    function describePort(port) {
        if (!portSequenceMap.has(port)) portSequenceMap.set(port, ++lastPortSeq);
        var seq = portSequenceMap.get(port);
        var info = (port && typeof port.getInfo === "function") ? port.getInfo() : {};
        var hasUsb = typeof info.usbVendorId === "number" && typeof info.usbProductId === "number";
        var base = hasUsb
            ? (USB_UART_VENDORS[info.usbVendorId] || mt("usbDevice"))
            : mt("genericDevice");
        var meta = hasUsb
            ? ("VID:" + info.usbVendorId.toString(16).padStart(4, "0").toUpperCase() +
               " · PID:" + info.usbProductId.toString(16).padStart(4, "0").toUpperCase())
            : ("COM #" + seq);
        return { label: base + " #" + seq, meta: meta };
    }

    function getInspectorShortLabel() {
        var sh = getShell();
        var lang = (sh && sh.i18n) ? sh.i18n.getCurrentLang() : "en";
        if (MODBUS_DICT[lang] && MODBUS_DICT[lang].btnInspectorShort) {
            return MODBUS_DICT[lang].btnInspectorShort;
        }
        return mt("btnInspector");
    }

    function getInspectorHudLabel() {
        var sh = getShell();
        var lang = (sh && sh.i18n) ? sh.i18n.getCurrentLang() : "en";
        if (MODBUS_DICT[lang] && MODBUS_DICT[lang].btnInspectorShort) {
            return mt("btnInspector");
        }
        return mt("inspTitle");
    }

    function mountHeaderControls(slotEl) {
        if (!slotEl) return;
        var inspHud = getInspectorHudLabel();
        slotEl.innerHTML =
            '<div id="cmb-header-group" class="cmb-header-group" role="group" aria-label="' + esc(mt("connTitle")) + '">' +
                '<button id="cmb-btn-conn-pill" type="button" class="hit-44 cmb-conn-pill" aria-haspopup="dialog" aria-controls="cmb-conn-modal" aria-expanded="false">' +
                    '<span id="cmb-pill-dot" class="cmb-status-dot" aria-hidden="true"></span>' +
                    '<span id="cmb-pill-label" class="cmb-conn-label">' + esc(mt("statusDisconnected")) + "</span>" +
                    '<span id="cmb-pill-lat" class="cmb-latency-chip hidden"></span>' +
                    '<svg aria-hidden="true" class="cmb-conn-chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"></path></svg>' +
                "</button>" +
                '<span class="cmb-group-divider" aria-hidden="true"></span>' +
                '<button id="cmb-btn-demo" type="button" class="hit-44 cmb-header-icon-btn" aria-label="' + esc(mt("btnDemo")) + '" aria-pressed="false">' +
                    ICON_WAVE +
                    '<span id="cmb-btn-demo-lbl" class="cmb-btn-text-sm-hide">' + esc(mt("btnDemo")) + "</span>" +
                "</button>" +
                '<span class="cmb-group-divider" aria-hidden="true"></span>' +
                '<button id="cmb-btn-inspector" type="button" class="hit-44 cmb-header-icon-btn is-icon-only" aria-haspopup="dialog" aria-controls="cmb-inspector-modal" aria-expanded="false" data-apple-hud-raw="' + esc(inspHud) + '" aria-label="' + esc(inspHud) + '">' +
                    ICON_BUS + '<span id="cmb-btn-inspector-lbl" class="cmb-inspector-label">' + esc(getInspectorShortLabel()) + "</span>" +
                "</button>" +
            "</div>" +
            '<span class="cmb-header-sep" aria-hidden="true"></span>';

        dom.headerGroup = document.getElementById("cmb-header-group");
        dom.pillBtn = document.getElementById("cmb-btn-conn-pill");
        dom.pillDot = document.getElementById("cmb-pill-dot");
        dom.pillLabel = document.getElementById("cmb-pill-label");
        dom.pillLat = document.getElementById("cmb-pill-lat");
        dom.demoBtn = document.getElementById("cmb-btn-demo");
        dom.demoBtnLbl = document.getElementById("cmb-btn-demo-lbl");
        dom.inspBtn = document.getElementById("cmb-btn-inspector");
        dom.inspBtnLbl = document.getElementById("cmb-btn-inspector-lbl");
    }

    function buildSelectHtml(id, labelKey, items, currentVal) {
        var optsHtml = items.map(function (it) {
            var isSel = String(it.val) === String(currentVal);
            return '<li role="option" tabindex="-1" data-cmb-opt="' + id + '" data-cmb-val="' + esc(it.val) + '" aria-selected="' + String(isSel) + '" class="cmb-select-opt' + (isSel ? " is-selected" : "") + '">' +
                '<span class="cmb-opt-lbl">' + esc(it.label) + "</span>" + ICON_CHECK + "</li>";
        }).join("");
        var activeObj = items.find(function (x) { return String(x.val) === String(currentVal); }) || items[0];
        return '<div class="cmb-field" data-cmb-field="' + id + '">' +
            '<div class="cmb-field-head">' +
                '<span id="cmb-lbl-' + id + '" class="cmb-field-lbl">' + esc(mt(labelKey)) + "</span>" +
                '<span id="cmb-dot-' + id + '" class="cmb-source-dot" aria-hidden="true"></span>' +
            "</div>" +
            '<div class="cmb-select-wrap">' +
                '<button type="button" data-cmb-dd="' + id + '" aria-haspopup="listbox" aria-controls="cmb-menu-' + id + '" aria-expanded="false" aria-labelledby="cmb-lbl-' + id + " cmb-val-" + id + '" class="hit-44-y cmb-select-btn">' +
                    '<span id="cmb-val-' + id + '" class="cmb-select-val">' + esc(activeObj ? activeObj.label : "") + "</span>" +
                    ICON_CHEVRON +
                "</button>" +
                '<ul id="cmb-menu-' + id + '" role="listbox" aria-labelledby="cmb-lbl-' + id + '" aria-hidden="true" class="cmb-select-menu custom-scrollbar">' + optsHtml + "</ul>" +
            "</div>" +
        "</div>";
    }

    function buildHardwareGuideHtml() {
        var hw = (cfg && cfg.hardwareGuide) ? cfg.hardwareGuide : null;
        if (!hw) return "";
        var lang = getLang() === "it" ? "it" : "en";
        var italian = lang === "it";
        var isPol902 = hw.moduleModel === "Siemens POL902.0" || /POL902/.test(hw.moduleModel || "");
        var hmiPath = (hw.hmiMenuPath && (hw.hmiMenuPath[lang] || hw.hmiMenuPath.en)) || "";

        var pairedRows = [];
        var singleRows = [];
        if (Array.isArray(hw.parameters)) {
            hw.parameters.forEach(function (p) {
                if (!p || !p.code) return;
                var rawLabel = p[lang] || p.en || p.it || "";
                if (p.code.indexOf(" / ") !== -1) {
                    var codes = p.code.split(" / ");
                    var cleanLbl = rawLabel
                        .replace(/\s*porta\s*T1\s*\/\s*porta\s*T2\s*/gi, " ")
                        .replace(/\s*Port\s*T1\s*\/\s*T2\s*/gi, " ")
                        .replace(/\s*T1\s*\/\s*T2\s*/gi, " ")
                        .replace(/\s+/g, " ")
                        .trim();
                    pairedRows.push(
                        '<div class="cmb-hw-param-pair">' +
                            '<div class="cmb-hw-param-cell"><span class="cmb-hw-param-code">' + esc(codes[0].trim()) + '</span><span class="cmb-hw-param-desc">' + esc(cleanLbl) + "</span></div>" +
                            '<div class="cmb-hw-param-cell"><span class="cmb-hw-param-code">' + esc((codes[1] || "").trim()) + '</span><span class="cmb-hw-param-desc">' + esc(cleanLbl) + "</span></div>" +
                        "</div>"
                    );
                } else {
                    singleRows.push(
                        '<div class="cmb-hw-param-row">' +
                            '<span class="cmb-hw-param-code">' + esc(p.code) + "</span>" +
                            '<span class="cmb-hw-param-desc">' + esc(rawLabel) + "</span>" +
                        "</div>"
                    );
                }
            });
        }
        var paramsHtml = (pairedRows.length || singleRows.length)
            ? '<div class="cmb-hw-params-list">' +
                (pairedRows.length ? '<div class="cmb-hw-params-head"><span>T1</span><span>T2</span></div>' + pairedRows.join("") : "") +
                singleRows.join("") +
              "</div>"
            : "";

        var rebootHtml = hw.requiresControllerRebootOnCfgChange
            ? '<div class="cmb-hw-reboot">' + ICON_INFO_SM + "<span>" + esc(mt("hwRebootNote", { sec: hw.bootTimeNoteSec || 25 })) + "</span></div>"
            : "";

        var wiringNote = isPol902
            ? (italian
                ? "T1 P0445 · T2 P0446. Abilitare la terminazione integrata (Enable) solo sull’ultimo nodo fisico del bus, senza resistori esterni sui morsetti + / − / REF."
                : "T1 P0445 · T2 P0446. Select Enable for integrated bus termination only on the last physical node, with no external resistors across + / − / REF.")
            : [hw.portsSpec, hw.terminationSpec].filter(Boolean).join(" · ");

        var actionLbl = mt("hwActionLabel");
        var ledsHtml = Array.isArray(hw.ledDiagnostics) ? hw.ledDiagnostics.map(function (l) {
            var st = italian ? (l.stateIt || l.stateEn) : (l.stateEn || l.stateIt);
            var desc = l[lang] || l.en || l.it || "";
            var action = "";
            if (isPol902) {
                if (l.led === "BUS") action = italian ? "Verifica polarità, impostazioni T1/T2 e terminazione." : "Check polarity, T1/T2 settings and termination.";
                else if (l.tone === "emerald") action = italian ? "Nessun intervento richiesto." : "No action required.";
                else if (l.tone === "amber") action = italian ? "Attendi la fine dell’avvio. Se il LED resta arancione, verifica l’innesto." : "Wait for startup. If orange persists, check module seating.";
                else if (l.tone === "red") action = italian ? "Se lampeggia, verifica innesto e compatibilità BIOS. Se resta fisso, richiedi assistenza." : "If blinking, check seating and BIOS compatibility. If steady, request service.";
            }
            return '<div class="cmb-led-item">' +
                '<span class="cmb-led-dot ' + (l.led === "BSP" && l.tone === "red" ? "cmb-led-flash " : "") + "tone-" + esc(l.tone || "emerald") + '" aria-hidden="true"></span>' +
                "<div>" +
                    '<div class="cmb-led-title">' + esc(l.led + " · " + st) + "</div>" +
                    '<div class="cmb-led-desc">' + esc(desc) + "</div>" +
                    (action ? '<div class="cmb-led-action"><strong>' + esc(actionLbl) + "</strong> · " + esc(action) + "</div>" : "") +
                "</div>" +
            "</div>";
        }).join("") : "";

        var stepsHtml =
            (hmiPath
                ? '<li class="cmb-hw-step"><div class="cmb-hw-step-head">Display / Web HMI</div><div class="cmb-hw-step-body"><div class="cmb-hw-path">' + esc(hmiPath) + "</div></div></li>"
                : "") +
            (paramsHtml || rebootHtml
                ? '<li class="cmb-hw-step"><div class="cmb-hw-step-head">' + esc(mt("hwParamsTitle")) + '</div><div class="cmb-hw-step-body">' + paramsHtml + rebootHtml + "</div></li>"
                : "") +
            (wiringNote
                ? '<li class="cmb-hw-step"><div class="cmb-hw-step-head">' + esc(mt("hwWiringTitle")) + '</div><div class="cmb-hw-step-body"><p class="cmb-hw-note">' + esc(wiringNote) + "</p></div></li>"
                : "");

        var titleText = hw.moduleModel ? (mt("hwGuideTitle") + " · " + hw.moduleModel) : mt("hwGuideTitle");
        return '<div id="cmb-hw-card" class="cmb-hw-card">' +
            '<button id="cmb-hw-toggle" type="button" aria-expanded="false" aria-controls="cmb-hw-panel" class="hit-44 cmb-hw-toggle">' +
                '<span class="cmb-hw-toggle-left">' +
                    '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"/></svg>' +
                    '<span id="cmb-hw-title">' + esc(titleText) + "</span>" +
                "</span>" +
                '<svg aria-hidden="true" class="cmb-hw-chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"></path></svg>' +
            "</button>" +
            '<div id="cmb-hw-panel" class="cmb-accordion" aria-hidden="true">' +
                '<div class="cmb-accordion-inner">' +
                    '<div id="cmb-hw-content" class="cmb-hw-content">' +
                        (stepsHtml ? '<ol class="cmb-hw-steps">' + stepsHtml + "</ol>" : "") +
                        (ledsHtml ? '<div class="cmb-led-section"><div class="cmb-eyebrow">' + esc(mt("hwLedsTitle")) + '</div><div class="cmb-led-list">' + ledsHtml + "</div></div>" : "") +
                    "</div>" +
                "</div>" +
            "</div>" +
        "</div>";
    }

    function mountModals() {
        var existingConn = document.getElementById("cmb-conn-modal");
        if (existingConn) existingConn.remove();
        var existingInsp = document.getElementById("cmb-inspector-modal");
        if (existingInsp) existingInsp.remove();

        var hasSerial = "serial" in navigator;
        var baudItems = VALID_BAUD_RATES.map(function (b) { return { val: b, label: String(b) }; });
        var stopItems = VALID_STOP_BITS.map(function (s) { return { val: s, label: String(s) }; });
        var parityItems = [
            { val: "none", label: mt("parityNone") },
            { val: "even", label: mt("parityEven") },
            { val: "odd", label: mt("parityOdd") }
        ];
        var pollItems = VALID_POLL_MS.map(function (p) { return { val: p, label: formatPollDuration(p) }; });

        var connEl = document.createElement("div");
        connEl.id = "cmb-conn-modal";
        connEl.className = "cmb-modal-root";
        connEl.setAttribute("role", "dialog");
        connEl.setAttribute("aria-modal", "true");
        connEl.setAttribute("aria-labelledby", "cmb-conn-title");
        connEl.setAttribute("aria-hidden", "true");
        connEl.innerHTML =
            '<div id="cmb-conn-bg" class="cmb-modal-backdrop"></div>' +
            '<div id="cmb-conn-sheet" class="cmb-modal-sheet">' +
                '<div class="modal-header">' +
                    '<div class="modal-header-left">' +
                        '<div class="modal-header-icon cmb-modal-icon-tint" aria-hidden="true">' + ICON_DB9 + "</div>" +
                        '<h2 id="cmb-conn-title" class="modal-title">' + esc(mt("connTitle")) + "</h2>" +
                    "</div>" +
                    '<button id="cmb-conn-close" type="button" aria-label="' + esc(mt("btnCancel")) + '" class="hit-44 hig-modal-close">' +
                        '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>' +
                    "</button>" +
                "</div>" +
                '<div id="cmb-conn-body" class="cmb-modal-body custom-scrollbar">' +
                    '<div class="cmb-summary-card">' +
                        '<div class="cmb-summary-left">' +
                            '<span id="cmb-lbl-active-cfg" class="cmb-eyebrow">' + esc(mt("activeCfg")) + "</span>" +
                            '<div id="cmb-cfg-summary-val" class="cmb-summary-val">' + buildSummaryHtml() + "</div>" +
                        "</div>" +
                        '<div class="cmb-summary-actions">' +
                            '<button id="cmb-btn-disconnect" type="button" class="hit-44 hig-btn hig-btn-destructive hig-btn-sm hidden">' + esc(mt("btnDisconnect")) + "</button>" +
                        "</div>" +
                    "</div>" +
                    (!hasSerial
                        ? '<div class="cmb-notice-card">' +
                            '<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg>' +
                            '<div><span id="cmb-noserial-t" class="cmb-notice-title">' + esc(mt("webSerialMissing")) + '</span><span id="cmb-noserial-d">' + esc(mt("webSerialMissingDesc")) + "</span></div>" +
                          "</div>"
                        : "<div>" +
                            '<div class="cmb-section-head">' +
                                '<span id="cmb-lbl-ports" class="cmb-eyebrow">' + esc(mt("authorizedPorts")) + "</span>" +
                                '<span id="cmb-port-count" class="neutral-badge">0</span>' +
                            "</div>" +
                            '<div id="cmb-ports-card" class="cmb-ports-card is-empty">' +
                                '<div id="cmb-port-list" class="cmb-inset-list custom-scrollbar"></div>' +
                                '<div class="cmb-ports-footer">' +
                                    '<button id="cmb-btn-authorize" type="button" class="hit-44 hig-btn hig-btn-primary">' + ICON_PLUS + '<span id="cmb-lbl-auth">' + esc(mt("btnAuthorize")) + "</span></button>" +
                                "</div>" +
                            "</div>" +
                          "</div>"
                    ) +
                    '<div class="cmb-card">' +
                        '<div class="cmb-card-head">' +
                            '<span id="cmb-lbl-settings" class="cmb-eyebrow">' + esc(mt("settingsTitle")) + "</span>" +
                            '<div class="cmb-settings-actions">' +
                                '<button id="cmb-btn-reset-def" type="button" class="hit-44 hig-btn hig-btn-plain is-hidden-soft" disabled aria-hidden="true">' + esc(mt("btnResetDef")) + "</button>" +
                                '<span id="cmb-settings-badge" class="neutral-badge"></span>' +
                            "</div>" +
                        "</div>" +
                        '<div class="cmb-settings-grid">' +
                            buildSelectHtml("baud", "baudRate", baudItems, settings.baudRate) +
                            '<div class="cmb-field">' +
                                '<div class="cmb-field-head"><span id="cmb-lbl-datab" class="cmb-field-lbl">' + esc(mt("dataBits")) + "</span></div>" +
                                '<div class="cmb-static-field" aria-labelledby="cmb-lbl-datab"><span class="cmb-static-val">8</span><span class="cmb-static-tag">RTU</span></div>' +
                            "</div>" +
                            buildSelectHtml("stopb", "stopBits", stopItems, settings.stopBits) +
                            buildSelectHtml("parity", "parity", parityItems, settings.parity) +
                            '<div class="cmb-field">' +
                                '<div class="cmb-field-head"><span id="cmb-lbl-slave" class="cmb-field-lbl">' + esc(mt("slaveId")) + '</span><span id="cmb-dot-slave" class="cmb-source-dot" aria-hidden="true"></span></div>' +
                                '<div class="cmb-stepper">' +
                                    '<button id="cmb-slave-dec" type="button" aria-label="' + esc(mt("slaveDecAria")) + '" class="cmb-stepper-btn"><svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M20 12H4"/></svg></button>' +
                                    '<span id="cmb-val-slave" role="spinbutton" tabindex="0" aria-valuemin="1" aria-valuemax="247" aria-valuenow="' + settings.slaveId + '" aria-labelledby="cmb-lbl-slave" class="cmb-stepper-val">' + settings.slaveId + "</span>" +
                                    '<button id="cmb-slave-inc" type="button" aria-label="' + esc(mt("slaveIncAria")) + '" class="cmb-stepper-btn"><svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg></button>' +
                                "</div>" +
                            "</div>" +
                            buildSelectHtml("poll", "pollInterval", pollItems, settings.pollIntervalMs) +
                        "</div>" +
                        '<div class="cmb-block-row">' +
                            '<div class="cmb-block-copy">' +
                                '<span id="cmb-lbl-blk" class="cmb-block-title">' + esc(mt("blockRead")) + "</span>" +
                                '<span id="cmb-desc-blk" class="cmb-block-sub">' + esc(mt("blockReadDesc")) + "</span>" +
                            "</div>" +
                            '<button id="cmb-sw-block" type="button" role="switch" aria-checked="' + String(settings.blockRead) + '" aria-labelledby="cmb-lbl-blk" aria-describedby="cmb-desc-blk" class="hit-44 clv-hig-switch"><span class="clv-hig-switch-thumb" aria-hidden="true"></span></button>' +
                        "</div>" +
                        '<div class="cmb-settings-foot">' +
                            '<div class="cmb-legend-row">' +
                                '<span class="cmb-legend-item"><span class="cmb-source-dot" aria-hidden="true"></span><span id="cmb-leg-def">' + esc(mt("fromDefault")) + "</span></span>" +
                                '<span class="cmb-legend-item"><span class="cmb-source-dot is-custom" aria-hidden="true"></span><span id="cmb-leg-cus">' + esc(mt("customCached")) + "</span></span>" +
                            "</div>" +
                        "</div>" +
                    "</div>" +
                    '<div id="cmb-hw-host">' + buildHardwareGuideHtml() + "</div>" +
                "</div>" +
                '<div class="cmb-modal-footer cmb-modal-footer-split">' +
                    '<div class="cmb-footer-group">' +
                        '<button id="cmb-btn-demo-modal" type="button" aria-pressed="false" class="hit-44 hig-btn hig-btn-secondary">' +
                            ICON_WAVE +
                            '<span id="cmb-lbl-demo-modal">' + esc(mt("btnDemo")) + "</span>" +
                        "</button>" +
                    "</div>" +
                    '<button id="cmb-conn-cancel" type="button" class="hit-44 hig-btn hig-btn-secondary">' + esc(mt("btnCancel")) + "</button>" +
                "</div>" +
            "</div>";

        var inspEl = document.createElement("div");
        inspEl.id = "cmb-inspector-modal";
        inspEl.className = "cmb-modal-root";
        inspEl.setAttribute("role", "dialog");
        inspEl.setAttribute("aria-modal", "true");
        inspEl.setAttribute("aria-labelledby", "cmb-insp-title");
        inspEl.setAttribute("aria-hidden", "true");
        inspEl.innerHTML =
            '<div id="cmb-insp-bg" class="cmb-modal-backdrop"></div>' +
            '<div id="cmb-insp-sheet" class="cmb-modal-sheet is-wide">' +
                '<div class="modal-header">' +
                    '<div class="modal-header-left">' +
                        '<div class="modal-header-icon cmb-modal-icon-sky" aria-hidden="true">' + ICON_BUS + "</div>" +
                        '<h2 id="cmb-insp-title" class="modal-title">' + esc(mt("inspTitle")) + "</h2>" +
                    "</div>" +
                    '<button id="cmb-insp-close" type="button" aria-label="' + esc(mt("btnCancel")) + '" class="hit-44 hig-modal-close">' +
                        '<svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.1"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>' +
                    "</button>" +
                "</div>" +
                '<div class="cmb-modal-body custom-scrollbar">' +
                    '<div class="cmb-insp-toolbar">' +
                        '<div class="cmb-insp-stats">' +
                            '<span id="cmb-insp-tx" class="cmb-insp-stat">TX 0</span>' +
                            '<span id="cmb-insp-rx" class="cmb-insp-stat">RX 0</span>' +
                            '<span id="cmb-insp-err" class="cmb-insp-stat">ERR 0</span>' +
                            '<span id="cmb-insp-lat" class="cmb-insp-stat">-- ms</span>' +
                        "</div>" +
                        '<div class="cmb-insp-actions">' +
                            '<button id="cmb-insp-pause" type="button" class="hit-44 hig-btn hig-btn-secondary hig-btn-sm">' + esc(mt("inspPause")) + "</button>" +
                            '<button id="cmb-insp-clear" type="button" class="hit-44 hig-btn hig-btn-secondary hig-btn-sm">' + esc(mt("inspClear")) + "</button>" +
                            '<button id="cmb-insp-export" type="button" class="hit-44 hig-btn hig-btn-tinted hig-btn-sm">' + esc(mt("inspExport")) + "</button>" +
                        "</div>" +
                    "</div>" +
                    '<div class="cmb-insp-frame-box">' +
                        '<div class="cmb-insp-grid cmb-insp-head">' +
                            '<span id="cmb-ih-time">' + esc(mt("inspTime")) + "</span>" +
                            '<span id="cmb-ih-dir">' + esc(mt("inspDir")) + "</span>" +
                            '<span id="cmb-ih-addr">' + esc(mt("inspAddr")) + "</span>" +
                            '<span id="cmb-ih-lat" class="cmb-insp-col-lat">' + esc(mt("inspLat")) + "</span>" +
                            '<span id="cmb-ih-data">' + esc(mt("inspData")) + "</span>" +
                        "</div>" +
                        '<div id="cmb-insp-list" class="cmb-insp-list custom-scrollbar"></div>' +
                    "</div>" +
                "</div>" +
            "</div>";

        document.body.appendChild(connEl);
        document.body.appendChild(inspEl);

        dom.connModal = connEl;
        dom.connSheet = document.getElementById("cmb-conn-sheet");
        dom.connBody = document.getElementById("cmb-conn-body");
        dom.portsCard = document.getElementById("cmb-ports-card");
        dom.portList = document.getElementById("cmb-port-list");
        dom.portCount = document.getElementById("cmb-port-count");
        dom.summaryVal = document.getElementById("cmb-cfg-summary-val");
        dom.btnDisconnect = document.getElementById("cmb-btn-disconnect");
        dom.btnAuthorize = document.getElementById("cmb-btn-authorize");
        dom.btnResetDef = document.getElementById("cmb-btn-reset-def");
        dom.settingsBadge = document.getElementById("cmb-settings-badge");
        dom.slaveDec = document.getElementById("cmb-slave-dec");
        dom.slaveInc = document.getElementById("cmb-slave-inc");
        dom.btnDemoModal = document.getElementById("cmb-btn-demo-modal");
        dom.lblDemoModal = document.getElementById("cmb-lbl-demo-modal");
        dom.hwHost = document.getElementById("cmb-hw-host");
        dom.inspModal = inspEl;
        dom.inspSheet = document.getElementById("cmb-insp-sheet");
        dom.inspList = document.getElementById("cmb-insp-list");
        dom.inspStatTx = document.getElementById("cmb-insp-tx");
        dom.inspStatRx = document.getElementById("cmb-insp-rx");
        dom.inspStatErr = document.getElementById("cmb-insp-err");
        dom.inspStatLat = document.getElementById("cmb-insp-lat");
        dom.inspPauseBtn = document.getElementById("cmb-insp-pause");

        syncSettingsControlsUI();
    }

    function syncHeaderPillUI() {
        if (!dom.pillBtn || !dom.pillDot || !dom.pillLabel) return;
        dom.pillBtn.classList.remove("is-connected", "is-demo", "is-busy", "is-error");
        dom.pillDot.classList.remove("is-connected", "is-demo", "is-busy", "is-error");

        if (mode === "live") {
            dom.pillBtn.classList.add("is-connected");
            dom.pillDot.classList.add("is-connected");
            dom.pillLabel.textContent = mt("statusConnected");
            if (dom.pillLat) {
                dom.pillLat.textContent = lastLatencyMs !== null ? (lastLatencyMs + " ms") : "-- ms";
                dom.pillLat.classList.remove("hidden");
            }
        } else if (mode === "demo") {
            dom.pillBtn.classList.add("is-demo");
            dom.pillDot.classList.add("is-demo");
            dom.pillLabel.textContent = mt("statusDemo");
            if (dom.pillLat) {
                dom.pillLat.textContent = "SIM";
                dom.pillLat.classList.remove("hidden");
            }
        } else if (mode === "connecting") {
            dom.pillBtn.classList.add("is-busy");
            dom.pillDot.classList.add("is-busy");
            dom.pillLabel.textContent = mt("statusBusy");
            if (dom.pillLat) dom.pillLat.classList.add("hidden");
        } else if (mode === "error") {
            dom.pillBtn.classList.add("is-error");
            dom.pillDot.classList.add("is-error");
            dom.pillLabel.textContent = mt("statusError");
            if (dom.pillLat) dom.pillLat.classList.add("hidden");
        } else {
            dom.pillLabel.textContent = mt("statusDisconnected");
            if (dom.pillLat) dom.pillLat.classList.add("hidden");
        }

        if (dom.demoBtn) {
            var isDemo = mode === "demo";
            dom.demoBtn.classList.toggle("is-active", isDemo);
            dom.demoBtn.setAttribute("aria-pressed", String(isDemo));
            var txt = isDemo ? mt("btnStopDemo") : mt("btnDemo");
            if (dom.demoBtnLbl && dom.demoBtnLbl.textContent !== txt) dom.demoBtnLbl.textContent = txt;
        }
        syncHeaderHudHints();
    }

    function syncHeaderHudHints() {
        var demoLabelVisible = demoLabelMql
            ? demoLabelMql.matches
            : Boolean(global.matchMedia && global.matchMedia("(min-width: 640px)").matches);
        if (dom.demoBtn) {
            var demoTxt = mode === "demo" ? mt("btnStopDemo") : mt("btnDemo");
            if (dom.demoBtn.getAttribute("aria-label") !== demoTxt) {
                dom.demoBtn.setAttribute("aria-label", demoTxt);
            }
            if (demoLabelVisible) {
                if (dom.demoBtn.hasAttribute("data-apple-hud-raw")) dom.demoBtn.removeAttribute("data-apple-hud-raw");
            } else if (dom.demoBtn.getAttribute("data-apple-hud-raw") !== demoTxt) {
                dom.demoBtn.setAttribute("data-apple-hud-raw", demoTxt);
            }
        }
        if (dom.pillBtn) {
            var stTxt = dom.pillLabel ? dom.pillLabel.textContent : mt("statusDisconnected");
            var latPart = (mode === "live" && lastLatencyMs !== null) ? (" · " + lastLatencyMs + " ms") : "";
            var cfgSummary = formatCfgSummary();
            var nextHud = mt("connTitle") + " · " + cfgSummary + latPart;
            var nextAria = stTxt + latPart + " — " + cfgSummary;
            if (dom.pillBtn.getAttribute("data-apple-hud-raw") !== nextHud) {
                dom.pillBtn.setAttribute("data-apple-hud-raw", nextHud);
            }
            if (dom.pillBtn.getAttribute("aria-label") !== nextAria) {
                dom.pillBtn.setAttribute("aria-label", nextAria);
            }
        }
        if (dom.inspBtn) {
            var inspHud = getInspectorHudLabel();
            if (dom.inspBtn.getAttribute("data-apple-hud-raw") !== inspHud) {
                dom.inspBtn.setAttribute("data-apple-hud-raw", inspHud);
            }
            if (dom.inspBtn.getAttribute("aria-label") !== inspHud) {
                dom.inspBtn.setAttribute("aria-label", inspHud);
            }
            var shortLbl = getInspectorShortLabel();
            if (dom.inspBtnLbl && dom.inspBtnLbl.textContent !== shortLbl) {
                dom.inspBtnLbl.textContent = shortLbl;
            }
        }
    }

    function syncConnModalUI() {
        if (dom.summaryVal) dom.summaryVal.innerHTML = buildSummaryHtml();
        if (dom.btnDisconnect) dom.btnDisconnect.classList.toggle("hidden", mode !== "live");
        var isDemo = mode === "demo";
        if (dom.btnDemoModal) {
            dom.btnDemoModal.classList.toggle("is-demo-active", isDemo);
            dom.btnDemoModal.setAttribute("aria-pressed", String(isDemo));
        }
        if (dom.lblDemoModal) dom.lblDemoModal.textContent = isDemo ? mt("btnStopDemo") : mt("btnDemo");
        syncHeaderHudHints();
    }

    function syncSettingsControlsUI() {
        if (!dom.connModal) return;
        var setVal = function (id, txt) {
            var el = document.getElementById("cmb-val-" + id);
            if (el) el.textContent = txt;
        };
        setVal("baud", String(settings.baudRate));
        setVal("stopb", String(settings.stopBits));
        setVal("parity", mt("parity" + settings.parity.charAt(0).toUpperCase() + settings.parity.slice(1)));
        setVal("poll", formatPollDuration(settings.pollIntervalMs));
        setVal("slave", String(settings.slaveId));

        var slaveEl = document.getElementById("cmb-val-slave");
        if (slaveEl) slaveEl.setAttribute("aria-valuenow", String(settings.slaveId));
        if (dom.slaveDec) dom.slaveDec.disabled = settings.slaveId <= 1;
        if (dom.slaveInc) dom.slaveInc.disabled = settings.slaveId >= 247;

        var sw = document.getElementById("cmb-sw-block");
        if (sw) sw.setAttribute("aria-checked", String(settings.blockRead));

        var custom = Object.keys(defaultSettings).some(function (key) { return settings[key] !== defaultSettings[key]; });
        var badge = dom.settingsBadge || document.getElementById("cmb-settings-badge");
        if (badge) {
            var sysTag = (cfg && cfg.systemId) ? (" · " + cfg.systemId) : "";
            badge.textContent = custom ? mt("customCached") : (mt("fromDefault") + sysTag);
            badge.classList.toggle("is-custom", custom);
        }
        var resetBtn = dom.btnResetDef || document.getElementById("cmb-btn-reset-def");
        if (resetBtn) {
            resetBtn.classList.toggle("is-hidden-soft", !custom);
            resetBtn.disabled = !custom;
            resetBtn.setAttribute("aria-hidden", String(!custom));
        }

        var mapDots = [
            ["baud", settings.baudRate !== defaultSettings.baudRate],
            ["stopb", settings.stopBits !== defaultSettings.stopBits],
            ["parity", settings.parity !== defaultSettings.parity],
            ["slave", settings.slaveId !== defaultSettings.slaveId],
            ["poll", settings.pollIntervalMs !== defaultSettings.pollIntervalMs]
        ];
        for (var i = 0; i < mapDots.length; i++) {
            var dot = document.getElementById("cmb-dot-" + mapDots[i][0]);
            if (dot) dot.classList.toggle("is-custom", Boolean(mapDots[i][1]));
        }

        ["baud", "stopb", "parity", "poll"].forEach(function (dd) {
            var menu = document.getElementById("cmb-menu-" + dd);
            if (!menu) return;
            var cur = dd === "baud" ? settings.baudRate : (dd === "stopb" ? settings.stopBits : (dd === "parity" ? settings.parity : settings.pollIntervalMs));
            menu.querySelectorAll("[data-cmb-opt]").forEach(function (opt) {
                var sel = String(opt.getAttribute("data-cmb-val")) === String(cur);
                opt.classList.toggle("is-selected", sel);
                opt.setAttribute("aria-selected", String(sel));
                if (dd === "parity") {
                    var lbl = opt.querySelector(".cmb-opt-lbl");
                    var v = opt.getAttribute("data-cmb-val");
                    if (lbl && v) lbl.textContent = mt("parity" + v.charAt(0).toUpperCase() + v.slice(1));
                }
            });
        });

        syncConnModalUI();
    }

    function setConnModalBusy(busy) {
        if (!dom.connModal) return;
        if (dom.portList) {
            dom.portList.querySelectorAll("[data-cmb-port-idx]").forEach(function (btn) {
                btn.disabled = busy || btn.getAttribute("data-cmb-locked") === "1";
            });
        }
        if (dom.btnAuthorize) dom.btnAuthorize.disabled = busy;
    }

    function renderPortsList(ports) {
        comModalPorts = Array.isArray(ports) ? ports : [];
        if (dom.portCount) dom.portCount.textContent = String(comModalPorts.length);
        if (!dom.portList) return;

        var isEmpty = comModalPorts.length === 0;
        if (dom.portsCard) dom.portsCard.classList.toggle("is-empty", isEmpty);
        if (dom.btnAuthorize) {
            dom.btnAuthorize.classList.toggle("hig-btn-primary", isEmpty);
            dom.btnAuthorize.classList.toggle("hig-btn-tinted", !isEmpty);
        }

        if (isEmpty) {
            dom.portList.innerHTML =
                '<div class="cmb-port-empty">' +
                    '<div class="cmb-port-empty-icon" aria-hidden="true">' + ICON_DB9 + "</div>" +
                    '<p class="cmb-port-empty-title">' + esc(mt("noPorts")) + "</p>" +
                    '<p class="cmb-port-empty-hint">' + esc(mt("noPortsHint")) + "</p>" +
                "</div>";
            return;
        }

        var connLbl = esc(mt("btnConnect"));
        var stConn = esc(mt("portConnected"));
        var stBusy = esc(mt("portBusy"));
        var stAvail = esc(mt("portAvailable"));

        dom.portList.innerHTML = comModalPorts.map(function (p, idx) {
            var d = describePort(p);
            var isConn = serialPort === p && mode === "live";
            var isBusy = !isConn && (busyPorts.has(p) || pendingPortOps.has(p) || Boolean(p.readable || p.writable));
            var isNew = comHighlightPort === p;
            var isLocked = isConn || isBusy;

            var rightHtml;
            if (isConn) {
                rightHtml = '<span class="cmb-port-pill is-connected"><span class="cmb-port-pill-dot" aria-hidden="true"></span>' + stConn + "</span>";
            } else if (isBusy) {
                rightHtml = '<span class="cmb-port-pill is-busy"><span class="cmb-port-pill-dot" aria-hidden="true"></span>' + stBusy + "</span>";
            } else {
                rightHtml =
                    '<span class="cmb-port-pill is-available">' + stAvail + "</span>" +
                    '<span class="cmb-port-connect">' + connLbl + '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5"></path></svg></span>';
            }

            var rowCls = "cmb-port-row" + (isNew ? " is-new" : "") + (isConn ? " is-current" : "") + (isBusy ? " is-busy-row" : "");
            return '<button type="button" data-cmb-port-idx="' + idx + '"' +
                (isLocked ? ' data-cmb-locked="1" disabled' : "") +
                (isConn ? ' aria-current="true"' : "") +
                ' class="' + rowCls + '">' +
                '<span class="cmb-port-icon" aria-hidden="true">' + ICON_DB9 + "</span>" +
                '<span class="cmb-port-info">' +
                    '<span class="cmb-port-name" data-hud-if-truncated="1">' + esc(d.label) + "</span>" +
                    '<span class="cmb-port-meta">' + esc(d.meta) + "</span>" +
                "</span>" +
                '<span class="cmb-port-right">' + rightHtml + "</span>" +
            "</button>";
        }).join("");
    }

    async function refreshPortsList(highlightPort) {
        if (!("serial" in navigator) || !dom.portList) return;
        var seq = ++comRefreshSeq;
        if (highlightPort) comHighlightPort = highlightPort;
        try {
            var ports = await navigator.serial.getPorts();
            if (seq !== comRefreshSeq) return;
            renderPortsList(ports);
            if (isConnecting) setConnModalBusy(true);
        } catch (e) {
            if (seq === comRefreshSeq) renderPortsList([]);
        } finally {
            if (seq === comRefreshSeq) comHighlightPort = null;
        }
    }

    async function authorizeNewPort() {
        if (!("serial" in navigator) || isConnecting) return;
        try {
            var chosen = await navigator.serial.requestPort();
            if (chosen) {
                busyPorts.delete(chosen);
                await refreshPortsList(chosen);
            }
        } catch (err) {
            if (err && err.name !== "NotFoundError") {
                var sh = getShell();
                if (sh && sh.toast) sh.toast.error(mt("openPortErr"));
            }
        }
    }

    /* ========================================================================
     * MODAL OPEN / CLOSE & DROPDOWNS
     * ======================================================================== */
    function isModalOpen(id) {
        var el = document.getElementById(id);
        return Boolean(el && el.classList.contains("is-open") && el.dataset.closing !== "1");
    }

    function isAnyModalOpen() {
        return isModalOpen("cmb-conn-modal") || isModalOpen("cmb-inspector-modal");
    }

    function closeAllDropdowns(restoreTriggerFocus) {
        if (!dom.connModal) return;
        var activeTrigger = null;
        if (restoreTriggerFocus) {
            var openMenu = dom.connModal.querySelector(".cmb-select-menu.is-open");
            if (openMenu && openMenu.id) {
                var ddId = openMenu.id.replace(/^cmb-menu-/, "");
                activeTrigger = dom.connModal.querySelector('[data-cmb-dd="' + ddId + '"]');
            }
        }
        dom.connModal.querySelectorAll(".cmb-select-menu").forEach(function (menu) {
            menu.classList.remove("is-open");
            menu.setAttribute("aria-hidden", "true");
        });
        dom.connModal.querySelectorAll(".cmb-field.is-dd-open").forEach(function (field) {
            field.classList.remove("is-dd-open");
        });
        dom.connModal.querySelectorAll("[data-cmb-dd]").forEach(function (btn) {
            btn.setAttribute("aria-expanded", "false");
        });
        if (activeTrigger && typeof activeTrigger.focus === "function") {
            activeTrigger.focus({ preventScroll: true });
        }
    }

    function positionDropdownMenu(menu, btn) {
        var boundsEl = dom.connBody || dom.connSheet;
        var boundsRect = boundsEl ? boundsEl.getBoundingClientRect() : { top: 8, bottom: global.innerHeight - 8 };
        var btnRect = btn.getBoundingClientRect();
        var margin = 10;
        var spaceBelow = Math.floor(boundsRect.bottom - btnRect.bottom - margin);
        var spaceAbove = Math.floor(btnRect.top - boundsRect.top - margin);
        var naturalH = Math.min(menu.scrollHeight || 224, 224);
        var dropUp = spaceBelow < naturalH && spaceAbove > spaceBelow;
        var avail = Math.max(96, Math.min(224, dropUp ? spaceAbove : spaceBelow));
        menu.classList.toggle("is-dropup", dropUp);
        menu.style.maxHeight = avail + "px";
    }

    function toggleDropdown(id, focusTarget) {
        var menu = document.getElementById("cmb-menu-" + id);
        var btn = dom.connModal ? dom.connModal.querySelector('[data-cmb-dd="' + id + '"]') : null;
        if (!menu || !btn) return;
        var wasOpen = menu.classList.contains("is-open");
        closeAllDropdowns(false);
        if (wasOpen) return;
        positionDropdownMenu(menu, btn);
        var field = btn.closest(".cmb-field");
        if (field) field.classList.add("is-dd-open");
        menu.setAttribute("aria-hidden", "false");
        void menu.offsetWidth;
        menu.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        var opts = menu.querySelectorAll("[data-cmb-opt]");
        var targetOpt = null;
        if (focusTarget === "first") targetOpt = opts[0] || null;
        else if (focusTarget === "last") targetOpt = opts[opts.length - 1] || null;
        else targetOpt = menu.querySelector(".is-selected") || opts[0] || null;
        if (targetOpt) {
            targetOpt.focus({ preventScroll: true });
            if (typeof targetOpt.scrollIntoView === "function") {
                targetOpt.scrollIntoView({ block: "nearest" });
            }
        }
    }

    function updateSetting(key, value) {
        var prevSerialSig = settings.baudRate + ":" + settings.stopBits + ":" + settings.parity;
        if (key === "baud") settings.baudRate = parseInt(value, 10);
        else if (key === "stopb") settings.stopBits = parseInt(value, 10);
        else if (key === "parity") settings.parity = String(value).toLowerCase();
        else if (key === "slave") settings.slaveId = clampSlave(value);
        else if (key === "poll") settings.pollIntervalMs = parseInt(value, 10);
        else if (key === "block") settings.blockRead = Boolean(value);

        settings = normalizeSettings(settings, defaultSettings);
        persistSettings();
        syncSettingsControlsUI();

        var nextSerialSig = settings.baudRate + ":" + settings.stopBits + ":" + settings.parity;
        if (mode === "live" && serialPort && prevSerialSig !== nextSerialSig) {
            needsReopenPort = true;
        }
        if ((mode === "live" || mode === "demo") && key === "poll") {
            startPollingLoop();
        }
        if (typeof callbacks.onSettingsChange === "function") {
            callbacks.onSettingsChange(getSettings());
        }
    }

    function openModal(id) {
        var el = document.getElementById(id);
        if (!el) return;
        var sh = getShell();
        if (sh && sh.hud) sh.hud.hide(true);
        closeAllDropdowns();
        returnFocusMap[id] = document.activeElement;
        clearTimeout(el._closeTimer);
        delete el.dataset.closing;
        el.classList.remove("is-closing");
        el.setAttribute("aria-hidden", "false");
        el.classList.add("is-open");

        if (id === "cmb-conn-modal") {
            if (dom.pillBtn) dom.pillBtn.setAttribute("aria-expanded", "true");
            if (!isConnecting) busyPorts = new WeakSet();
            syncSettingsControlsUI();
            refreshPortsList();
        } else if (id === "cmb-inspector-modal") {
            if (dom.inspBtn) dom.inspBtn.setAttribute("aria-expanded", "true");
            renderInspectorModal();
        }

        requestAnimationFrame(function () {
            var closeBtn = el.querySelector(".hig-modal-close");
            if (closeBtn) closeBtn.focus({ preventScroll: true });
        });
    }

    function closeModal(id) {
        var el = document.getElementById(id);
        if (!el || !el.classList.contains("is-open")) return;
        closeAllDropdowns();
        clearTimeout(el._closeTimer);
        el.dataset.closing = "1";
        el.classList.add("is-closing");
        el.classList.remove("is-open");
        el.setAttribute("aria-hidden", "true");
        if (id === "cmb-conn-modal" && dom.pillBtn) dom.pillBtn.setAttribute("aria-expanded", "false");
        else if (id === "cmb-inspector-modal" && dom.inspBtn) dom.inspBtn.setAttribute("aria-expanded", "false");

        var prev = returnFocusMap[id];
        returnFocusMap[id] = null;
        if (prev && typeof prev.focus === "function" && document.contains(prev)) {
            prev.focus({ preventScroll: true });
        }

        el._closeTimer = setTimeout(function () {
            delete el.dataset.closing;
            el.classList.remove("is-closing");
        }, prefersReducedMotion() ? 0 : 210);
    }

    function syncLanguage() {
        syncHeaderPillUI();
        syncSettingsControlsUI();
        if (!dom.connModal) return;

        var setTxt = function (id, txt) {
            var el = document.getElementById(id);
            if (el) el.textContent = txt;
        };
        setTxt("cmb-conn-title", mt("connTitle"));
        setTxt("cmb-lbl-active-cfg", mt("activeCfg"));
        setTxt("cmb-btn-disconnect", mt("btnDisconnect"));
        setTxt("cmb-noserial-t", mt("webSerialMissing"));
        setTxt("cmb-noserial-d", mt("webSerialMissingDesc"));
        setTxt("cmb-lbl-ports", mt("authorizedPorts"));
        setTxt("cmb-lbl-settings", mt("settingsTitle"));
        setTxt("cmb-btn-reset-def", mt("btnResetDef"));
        setTxt("cmb-lbl-baud", mt("baudRate"));
        setTxt("cmb-lbl-datab", mt("dataBits"));
        setTxt("cmb-lbl-stopb", mt("stopBits"));
        setTxt("cmb-lbl-parity", mt("parity"));
        setTxt("cmb-lbl-slave", mt("slaveId"));
        setTxt("cmb-lbl-poll", mt("pollInterval"));
        setTxt("cmb-lbl-blk", mt("blockRead"));
        setTxt("cmb-desc-blk", mt("blockReadDesc"));
        setTxt("cmb-leg-def", mt("fromDefault"));
        setTxt("cmb-leg-cus", mt("customCached"));
        setTxt("cmb-lbl-auth", mt("btnAuthorize"));
        setTxt("cmb-conn-cancel", mt("btnCancel"));
        setTxt("cmb-insp-title", mt("inspTitle"));
        setTxt("cmb-insp-pause", inspPaused ? mt("inspResume") : mt("inspPause"));
        setTxt("cmb-insp-clear", mt("inspClear"));
        setTxt("cmb-insp-export", mt("inspExport"));
        setTxt("cmb-ih-time", mt("inspTime"));
        setTxt("cmb-ih-dir", mt("inspDir"));
        setTxt("cmb-ih-addr", mt("inspAddr"));
        setTxt("cmb-ih-lat", mt("inspLat"));
        setTxt("cmb-ih-data", mt("inspData"));

        if (dom.headerGroup) {
            dom.headerGroup.setAttribute("aria-label", mt("connTitle"));
        }
        if (dom.slaveDec) dom.slaveDec.setAttribute("aria-label", mt("slaveDecAria"));
        if (dom.slaveInc) dom.slaveInc.setAttribute("aria-label", mt("slaveIncAria"));
        var connCloseBtn = document.getElementById("cmb-conn-close");
        if (connCloseBtn) connCloseBtn.setAttribute("aria-label", mt("btnCancel"));
        var inspCloseBtn = document.getElementById("cmb-insp-close");
        if (inspCloseBtn) inspCloseBtn.setAttribute("aria-label", mt("btnCancel"));
        syncHeaderHudHints();
        if (dom.hwHost) {
            var wasExpanded = Boolean(document.getElementById("cmb-hw-panel") && document.getElementById("cmb-hw-panel").classList.contains("is-expanded"));
            dom.hwHost.innerHTML = buildHardwareGuideHtml();
            if (wasExpanded) {
                var p = document.getElementById("cmb-hw-panel");
                var tBtn = document.getElementById("cmb-hw-toggle");
                if (p) { p.classList.add("is-expanded"); p.setAttribute("aria-hidden", "false"); }
                if (tBtn) tBtn.setAttribute("aria-expanded", "true");
            }
        }
        if (isModalOpen("cmb-conn-modal")) refreshPortsList();
        if (isModalOpen("cmb-inspector-modal")) renderInspectorModal();
    }

    function bindEvents() {
        if (dom.pillBtn) dom.pillBtn.addEventListener("click", function () { openModal("cmb-conn-modal"); });
        if (dom.demoBtn) dom.demoBtn.addEventListener("click", toggleDemo);
        if (dom.inspBtn) dom.inspBtn.addEventListener("click", function () { openModal("cmb-inspector-modal"); });

        if (dom.connModal) {
            dom.connModal.addEventListener("click", function (e) {
                var target = e.target;
                if (target.id === "cmb-conn-bg" || target.closest("#cmb-conn-close, #cmb-conn-cancel")) {
                    closeModal("cmb-conn-modal");
                    return;
                }
                var ddTrigger = target.closest("[data-cmb-dd]");
                if (ddTrigger) {
                    toggleDropdown(ddTrigger.getAttribute("data-cmb-dd"));
                    return;
                }
                var opt = target.closest("[data-cmb-opt]");
                if (opt) {
                    var k = opt.getAttribute("data-cmb-opt");
                    updateSetting(k, opt.getAttribute("data-cmb-val"));
                    closeAllDropdowns(true);
                    return;
                }
                if (!target.closest(".cmb-select-menu")) closeAllDropdowns(false);

                var portBtn = target.closest("[data-cmb-port-idx]");
                if (portBtn) {
                    if (portBtn.disabled || portBtn.getAttribute("data-cmb-locked") === "1") return;
                    var idx = parseInt(portBtn.getAttribute("data-cmb-port-idx"), 10);
                    var chosenPort = comModalPorts[idx];
                    if (chosenPort && !(serialPort === chosenPort && mode === "live")) {
                        connectPort(chosenPort);
                    }
                    return;
                }
                if (target.closest("#cmb-btn-authorize")) { authorizeNewPort(); return; }
                if (target.closest("#cmb-btn-disconnect")) { disconnect(false); return; }
                if (target.closest("#cmb-btn-demo-modal")) {
                    toggleDemo();
                    if (mode === "demo") closeModal("cmb-conn-modal");
                    return;
                }
                if (target.closest("#cmb-sw-block")) {
                    updateSetting("block", !settings.blockRead);
                    return;
                }
                if (target.closest("#cmb-btn-reset-def")) {
                    var wasResetFocused = document.activeElement === dom.btnResetDef;
                    settings = Object.assign({}, defaultSettings);
                    persistSettings();
                    syncSettingsControlsUI();
                    if (wasResetFocused) {
                        var firstFieldBtn = dom.connModal.querySelector('[data-cmb-dd="baud"]');
                        if (firstFieldBtn) firstFieldBtn.focus({ preventScroll: true });
                    }
                    if (mode === "live") needsReopenPort = true;
                    if (mode === "live" || mode === "demo") startPollingLoop();
                    if (typeof callbacks.onSettingsChange === "function") callbacks.onSettingsChange(getSettings());
                    return;
                }
                if (target.closest("#cmb-slave-dec")) { updateSetting("slave", settings.slaveId - (e.shiftKey ? 10 : 1)); return; }
                if (target.closest("#cmb-slave-inc")) { updateSetting("slave", settings.slaveId + (e.shiftKey ? 10 : 1)); return; }

                var hwBtn = target.closest("#cmb-hw-toggle");
                if (hwBtn) {
                    var panel = document.getElementById("cmb-hw-panel");
                    if (panel) {
                        var next = !panel.classList.contains("is-expanded");
                        panel.classList.toggle("is-expanded", next);
                        panel.setAttribute("aria-hidden", String(!next));
                        hwBtn.setAttribute("aria-expanded", String(next));
                    }
                }
            });

            dom.connModal.addEventListener("keydown", function (e) {
                var target = e.target;
                var ddBtn = target.closest ? target.closest("[data-cmb-dd]") : null;
                if (ddBtn) {
                    if (e.key === "ArrowDown") {
                        e.preventDefault();
                        toggleDropdown(ddBtn.getAttribute("data-cmb-dd"), "selected");
                    } else if (e.key === "ArrowUp") {
                        e.preventDefault();
                        toggleDropdown(ddBtn.getAttribute("data-cmb-dd"), "last");
                    }
                    return;
                }
                var optEl = target.closest ? target.closest("[data-cmb-opt]") : null;
                if (optEl) {
                    var menu = optEl.closest(".cmb-select-menu");
                    if (!menu || !menu.classList.contains("is-open")) return;
                    var opts = Array.prototype.slice.call(menu.querySelectorAll("[data-cmb-opt]"));
                    var idx = opts.indexOf(optEl);
                    if (e.key === "ArrowDown") {
                        e.preventDefault();
                        var nextOpt = opts[(idx + 1) % opts.length];
                        if (nextOpt) { nextOpt.focus({ preventScroll: true }); nextOpt.scrollIntoView({ block: "nearest" }); }
                    } else if (e.key === "ArrowUp") {
                        e.preventDefault();
                        var prevOpt = opts[(idx - 1 + opts.length) % opts.length];
                        if (prevOpt) { prevOpt.focus({ preventScroll: true }); prevOpt.scrollIntoView({ block: "nearest" }); }
                    } else if (e.key === "Home") {
                        e.preventDefault();
                        if (opts[0]) { opts[0].focus({ preventScroll: true }); opts[0].scrollIntoView({ block: "nearest" }); }
                    } else if (e.key === "End") {
                        e.preventDefault();
                        var lastOpt = opts[opts.length - 1];
                        if (lastOpt) { lastOpt.focus({ preventScroll: true }); lastOpt.scrollIntoView({ block: "nearest" }); }
                    } else if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        updateSetting(optEl.getAttribute("data-cmb-opt"), optEl.getAttribute("data-cmb-val"));
                        closeAllDropdowns(true);
                    } else if (e.key === "Escape") {
                        e.preventDefault();
                        e.stopPropagation();
                        closeAllDropdowns(true);
                    } else if (e.key === "Tab") {
                        closeAllDropdowns(false);
                    }
                }
            });

            if (dom.connBody) {
                dom.connBody.addEventListener("scroll", function (e) {
                    if (e.target === dom.connBody && dom.connModal && dom.connModal.querySelector(".cmb-select-menu.is-open")) {
                        closeAllDropdowns(false);
                    }
                }, { passive: true });
            }

            var slaveSpin = document.getElementById("cmb-val-slave");
            if (slaveSpin) {
                slaveSpin.addEventListener("keydown", function (e) {
                    if (e.key === "ArrowUp" || e.key === "ArrowRight") { e.preventDefault(); updateSetting("slave", settings.slaveId + (e.shiftKey ? 10 : 1)); }
                    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") { e.preventDefault(); updateSetting("slave", settings.slaveId - (e.shiftKey ? 10 : 1)); }
                    else if (e.key === "PageUp") { e.preventDefault(); updateSetting("slave", settings.slaveId + 10); }
                    else if (e.key === "PageDown") { e.preventDefault(); updateSetting("slave", settings.slaveId - 10); }
                    else if (e.key === "Home") { e.preventDefault(); updateSetting("slave", 1); }
                    else if (e.key === "End") { e.preventDefault(); updateSetting("slave", 247); }
                });
            }
        }

        if (dom.inspModal) {
            dom.inspModal.addEventListener("click", function (e) {
                var target = e.target;
                if (target.id === "cmb-insp-bg" || target.closest("#cmb-insp-close")) {
                    closeModal("cmb-inspector-modal");
                    return;
                }
                if (target.closest("#cmb-insp-pause")) {
                    inspPaused = !inspPaused;
                    if (dom.inspPauseBtn) dom.inspPauseBtn.textContent = inspPaused ? mt("inspResume") : mt("inspPause");
                    if (!inspPaused) renderInspectorModal();
                    return;
                }
                if (target.closest("#cmb-insp-clear")) {
                    inspFrames = [];
                    inspStats = { tx: 0, rx: 0, err: 0, lastMs: null };
                    renderInspectorModal();
                    return;
                }
                if (target.closest("#cmb-insp-export")) {
                    exportInspectorTxt();
                }
            });
        }

        if (!eventsBound) {
            eventsBound = true;
            if (typeof global.matchMedia === "function") {
                demoLabelMql = global.matchMedia("(min-width: 640px)");
                var onHeaderMqlChange = function () {
                    var sh = getShell();
                    if (sh && sh.hud) sh.hud.hide(true);
                    syncHeaderHudHints();
                };
                if (typeof demoLabelMql.addEventListener === "function") {
                    demoLabelMql.addEventListener("change", onHeaderMqlChange);
                } else if (typeof demoLabelMql.addListener === "function") {
                    demoLabelMql.addListener(onHeaderMqlChange);
                }
            }
            document.addEventListener("keydown", function (e) {
                var openId = isModalOpen("cmb-inspector-modal")
                    ? "cmb-inspector-modal"
                    : (isModalOpen("cmb-conn-modal") ? "cmb-conn-modal" : "");
                if (!openId) return;
                if (e.key === "Escape") {
                    e.preventDefault();
                    var anyDd = dom.connModal && dom.connModal.querySelector(".cmb-select-menu.is-open");
                    if (openId === "cmb-conn-modal" && anyDd) {
                        closeAllDropdowns(true);
                        return;
                    }
                    closeModal(openId);
                    return;
                }
                if (e.key === "Tab") {
                    var sh = getShell();
                    var sheet = document.getElementById(openId === "cmb-conn-modal" ? "cmb-conn-sheet" : "cmb-insp-sheet");
                    if (sh && sh.util && sheet) sh.util.trapFocusInContainer(sheet, e);
                }
            });

            global.addEventListener("resize", function () {
                if (isModalOpen("cmb-conn-modal") && dom.connModal && dom.connModal.querySelector(".cmb-select-menu.is-open")) {
                    closeAllDropdowns(false);
                }
            }, { passive: true });

            global.addEventListener("pagehide", function () {
                stopPollingLoop();
                if (serialPort) {
                    var p = serialPort;
                    serialPort = null;
                    closeSerialPort(p).catch(function () {});
                }
            });
        }

        if ("serial" in navigator && !serialListenersBound) {
            serialListenersBound = true;
            navigator.serial.addEventListener("connect", function (ev) {
                if (ev && ev.target) busyPorts.delete(ev.target);
                if (isModalOpen("cmb-conn-modal")) refreshPortsList();
            });
            navigator.serial.addEventListener("disconnect", function (ev) {
                var p = ev && ev.target;
                if (p) busyPorts.delete(p);
                if (serialPort && p === serialPort) {
                    handlePortLost();
                } else if (isModalOpen("cmb-conn-modal")) {
                    refreshPortsList();
                }
            });
        }
    }

    function getSettings() {
        return Object.assign({}, settings);
    }

    function getState() {
        return {
            mode: mode,
            latencyMs: lastLatencyMs,
            settings: getSettings(),
            isConnected: mode === "live",
            isDemo: mode === "demo",
            isActive: mode === "live" || mode === "demo"
        };
    }

    function init(options) {
        var opts = options || {};
        cfg = opts.config || null;
        callbacks.shouldPollCluster = typeof opts.shouldPollCluster === "function" ? opts.shouldPollCluster : null;
        callbacks.onPollData = typeof opts.onPollData === "function" ? opts.onPollData : null;
        callbacks.onStateChange = typeof opts.onStateChange === "function" ? opts.onStateChange : null;
        callbacks.onSettingsChange = typeof opts.onSettingsChange === "function" ? opts.onSettingsChange : null;
        callbacks.onWriteComplete = typeof opts.onWriteComplete === "function" ? opts.onWriteComplete : null;

        loadSettingsFromCache();
        if (opts.headerSlot) {
            var slotEl = typeof opts.headerSlot === "string"
                ? document.getElementById(opts.headerSlot)
                : opts.headerSlot;
            mountHeaderControls(slotEl);
        }
        mountModals();
        bindEvents();
        syncHeaderPillUI();
        return ClivetModbus;
    }

    var ClivetModbus = Object.freeze({
        init: init,
        openConnectionModal: function () { openModal("cmb-conn-modal"); },
        closeConnectionModal: function () { closeModal("cmb-conn-modal"); },
        openBusInspector: function () { openModal("cmb-inspector-modal"); },
        closeBusInspector: function () { closeModal("cmb-inspector-modal"); },
        isAnyModalOpen: isAnyModalOpen,
        startDemo: startDemo,
        stopDemo: stopDemo,
        toggleDemo: toggleDemo,
        disconnect: disconnect,
        writeRegister: writeRegister,
        injectDemoAlarm: injectDemoAlarm,
        clearDemoAlarms: clearDemoAlarms,
        decodeRegisterValue: decodeRegisterValue,
        encodeRegisterValue: encodeRegisterValue,
        crc16: crc16,
        toHex: toHex,
        getSettings: getSettings,
        getState: getState,
        syncLanguage: syncLanguage,
        mt: mt
    });

    global.ClivetModbus = ClivetModbus;
})(typeof window !== "undefined" ? window : globalThis);
