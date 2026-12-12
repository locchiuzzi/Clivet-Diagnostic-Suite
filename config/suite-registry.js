/**
 * ============================================================================
 * CLIVET DIAGNOSTIC SUITE — FIELD SERVICE HUB REGISTRY
 * File: config/suite-registry.js
 * ============================================================================
 *
 * [EN] Declarative, local-first registry loaded synchronously via <script>.
 *      Works identically over local `file://` filesystems (zero CORS errors)
 *      and `https://` servers, with zero external dependencies.
 *
 * [IT] Registro dichiarativo local-first caricato in modo sincrono via <script>.
 *      Funziona senza errori CORS sia su filesystem locale `file://` che su
 *      server `https://`, senza alcuna dipendenza esterna.
 *
 * ----------------------------------------------------------------------------
 * HOW TO ADD A NEW TOOL IN 10 SECONDS / COME AGGIUNGERE UN TOOL IN 10 SECONDI
 * ----------------------------------------------------------------------------
 * 1. [EN] Save your standalone HTML tool in `tools/<category>/<tool-name>.html`.
 *    [IT] Salva il tuo tool HTML in `tools/<category>/<tool-name>.html`.
 * 2. [EN] Copy the commented `[TEMPLATE — NEW TOOL]` block at the bottom of `tools`.
 *    [IT] Copia il blocco `[TEMPLATE — NEW TOOL]` commentato in fondo a `tools`.
 * 3. [EN] Set unique `id`, `order`, `href`, `category`, `tone`, `icon`,
 *         `protocols`, `accepts`, `keywords`, and inline `i18n` (`en`/`it`).
 *    [IT] Imposta `id` univoco, `order`, `href`, `category`, `tone`, `icon`,
 *         `protocols`, `accepts`, `keywords` e le stringhe `i18n` (`en`/`it`).
 * 4. [EN] Save & reload `Clivet-Diagnostic-Suite.html` — zero edits to `Clivet-Diagnostic-Suite.html` required.
 *    [IT] Salva e ricarica `Clivet-Diagnostic-Suite.html` — nessuna modifica a `Clivet-Diagnostic-Suite.html` richiesta.
 *
 * ----------------------------------------------------------------------------
 * ECOSYSTEM INTEGRATION CHECKLIST FOR NEW STANDALONE TOOLS
 * (Contratti condivisi con `Clivet-Diagnostic-Suite.html` — mantenerli invariati)
 * ----------------------------------------------------------------------------
 * - Theme & Language Sync:
 *     Leggi `localStorage['clivet_theme']` ('light'|'dark'|'system') e
 *     `localStorage['clivet_lang']` (codice ISO 2 lettere, es. 'en', 'it').
 *     Ascolta/invia eventi su `BroadcastChannel('clivet_suite_bus')`:
 *       `{ type: 'theme-change', theme, source }`
 *       `{ type: 'lang-change',  lang,  source }`
 *       `{ type: 'request-sync', source }`
 * - Drag & Drop File Handoff (se `accepts[]` non è vuoto):
 *     Quando un tecnico trascina sull'Hub un file con estensione presente in
 *     `accepts[]`, l'Hub salva il Blob in IndexedDB:
 *       DB: `clivet_suite_bridge` (v1) -> Store: `file_handoff` -> Key: `'latest'`
 *       Record: `{ blob, name, size, type, ext, lastModified, stagedAt }`
 *     e apre il tool con query `?handoff=latest` (+ broadcast `type: 'file-handoff'`).
 *     Al caricamento, il tool può leggere ed eliminare la chiave `'latest'`.
 * - Zero-JS / Fallback Parity (solo per manutenzione dei 3 tool core):
 *     `Clivet-Diagnostic-Suite.html` mantiene un `FALLBACK_REGISTRY` e 3 card pre-renderizzate
 *     per resilienza Zero-JS o mancato caricamento di questo file. I nuovi tool
 *     aggiunti qui NON richiedono alcuna modifica a `Clivet-Diagnostic-Suite.html`.
 * ============================================================================
 */

(function (global) {
    'use strict';

    /**
     * Recursively freezes plain objects and arrays (pre-order, cycle-safe) so
     * runtime hub code can never mutate the declarative registry source of truth.
     *
     * @template T
     * @param {T} target
     * @returns {T}
     */
    function deepFreeze(target) {
        if (target === null || typeof target !== 'object' || Object.isFrozen(target)) {
            return target;
        }
        Object.freeze(target);
        const keys = Object.keys(target);
        for (let i = 0; i < keys.length; i++) {
            deepFreeze(target[keys[i]]);
        }
        return target;
    }

    /**
     * @typedef {'blue'|'indigo'|'amber'|'teal'|'rose'|'purple'|'sky'|'emerald'|'orange'|'cyan'} SemanticTone
     * Apple HIG non-actionable semantic tint token.
     * Controls ONLY non-interactive indicators (`.tool-icon-box`, `.qa-icon-dot`,
     * `.cat-group-dot`, `.cat-overflow-dot`/`.cat-overflow-icon`).
     * Interactive actions (App Store "Open" capsule, active filters, focus rings)
     * ALWAYS use the single Apple System Tint (`--hig-blue`).
     */

    /**
     * @typedef {'analyzer'|'editor'|'flasher'|'configurator'|'calculator'|'simulator'|'scada'|'monitor'|'converter'|'utility'} IconGlyphKey
     * Supported built-in vector glyph keys resolved by `getIconSvg()` in `Clivet-Diagnostic-Suite.html`.
     * Any unrecognized key safely falls back to `'utility'`.
     */

    /**
     * @typedef {Object} BookmarkPromptConfig
     * @property {boolean} enabled     - Abilita/disabilita il modale 3D "Aggiungi ai preferiti".
     *                                   Se `false`, nasconde anche la relativa sezione di reset/test
     *                                   in Menu -> Aspetto.
     * @property {number} snoozeHours  - Ore di pausa (`localStorage['clivet_hub_bm_snooze_until']`)
     *                                   dopo chiusura/posticipo con switch "Ricordamelo più avanti" attivo.
     */

    /**
     * @typedef {Object} SuiteUiConfig
     * @property {number} maxVisibleCategories         - Numero massimo di categorie oltre a "Tutti" nel
     *                                                   Segmented Control (`#cat-segmented-track`, consigliato <= 4
     *                                                   per rispettare il limite Apple HIG di 5 segmenti totali).
     *                                                   Se le categorie attive superano questa soglia, l'ultimo slot
     *                                                   diventa il menu pull-down "Altre" (`maxVisibleCategories - 1`
     *                                                   categorie inline + pull-down).
     * @property {boolean} hideEmptyCategories         - Se `true`, nasconde le categorie con 0 tool `enabled: true`.
     * @property {number} maxVisibleChips              - Filtri rapidi preferiti massimi inline in `#quick-chips-row`
     *                                                   (personalizzabili dall'utente in `localStorage['clivet_hub_chip_favs']`).
     * @property {string[]} defaultFavoriteChips       - Elenco ordinato di `protocolChips[].id` mostrati al primo avvio.
     * @property {BookmarkPromptConfig} bookmarkPrompt - Configurazione del promemoria preferiti all'avvio.
     */

    /**
     * @typedef {Object} SuiteCategory
     * @property {string} id                      - Identificativo univoco lowercase kebab-case (usato da `tool.category`
     *                                              e dal token Spotlight `cat:<id>`).
     * @property {number} order                   - Priorità di ordinamento nel Segmented Control e nella vista Raggruppata.
     * @property {SemanticTone} tone              - Tinta semantica non-azionabile (icona, dot raggruppamento/overflow).
     * @property {IconGlyphKey} icon              - Chiave icona di fallback per il menu overflow e i tool senza `icon`.
     * @property {string} [i18nKey]               - Chiave dizionario interno in `Clivet-Diagnostic-Suite.html` (per le 10 categorie core).
     * @property {Object.<string, string>} [i18n] - Etichette inline opzionali `{ en: '...', it: '...' }` per categorie
     *                                              custom aggiunte senza modificare `Clivet-Diagnostic-Suite.html` (ha priorità su `i18nKey`).
     */

    /**
     * @typedef {Object} ProtocolChip
     * @property {string} id                 - Identificativo univoco lowercase (usato in `defaultFavoriteChips`).
     * @property {boolean} enabled           - Imposta `false` per nascondere il chip dalla toolbar e dal popover "Filtri".
     * @property {'proto'|'ext'|'tag'} type  - Dominio di match:
     *                                         - `'proto'`: confrontato con `tool.protocols[]` (alimenta anche la formattazione
     *                                           maiuscola/leggibile dei badge su card, es. `rs485` -> `RS-485`)
     *                                         - `'ext'`:   confrontato con `tool.accepts[]` (DEVE iniziare con `.`, es. `'.xml'`)
     *                                         - `'tag'`:   confrontato con `tool.keywords[]`, `protocols[]` e testo indicizzato
     * @property {string} match              - Token esatto in minuscolo (es. `'bacnet'`, `'.json'`, `'rtu'`).
     * @property {string} label              - Etichetta visibile sul chip (es. `'BACnet'`, `'.JSON'`).
     */

    /**
     * @typedef {Object} ToolLocaleStrings
     * @property {string} title - Titolo localizzato del tool (consigliato <= 34 caratteri per evitare ellissi su card).
     * @property {string} desc  - Descrizione concisa (clampata a 2 righe in Grid View e a 1 riga in List View).
     */

    /**
     * @typedef {Object} SuiteTool
     * @property {string} id                         - ID univoco kebab-case (chiave per preferiti `clivet_hub_pins`,
     *                                                 recenti `clivet_hub_recents` e animazioni View Transitions).
     * @property {boolean} enabled                   - Imposta `false` per disattivare il tool senza eliminarlo dal file.
     * @property {number} order                      - Priorità di ordinamento nel catalogo (crescente).
     * @property {string} href                       - Percorso relativo dalla root `Clivet-Diagnostic-Suite.html` (es. `'tools/...'`).
     * @property {string} category                   - Deve corrispondere a `categories[].id` (se assente viene creata
     *                                                 dinamicamente una categoria fallback).
     * @property {SemanticTone} tone                 - Tinta semantica non-azionabile dello squircle icona e Quick Access.
     * @property {IconGlyphKey} icon                 - Icona vettoriale del tool.
     * @property {string} version                    - Versione semantica del singolo tool (es. `'v1.0.0'`).
     *                                                 Per pulizia Apple HIG NON è stampata nel footer della card, ma
     *                                                 resta esposta su `data-version` ed è ricercabile via Spotlight.
     * @property {string[]} protocols                - Protocolli/domini supportati (minuscolo, match con token `proto:` e
     *                                                 chip `type: 'proto'`). Nota: `'diagnostics'` è filtrabile ma omesso
     *                                                 dai badge visivi se presenti altri protocolli/estensioni.
     * @property {string[]} accepts                  - Estensioni file accettate con punto iniziale (es. `['.xml']`).
     *                                                 Abilita il Drag & Drop File Router + Handoff `?handoff=latest`,
     *                                                 i chip `type: 'ext'` e il token Spotlight `ext:`.
     *                                                 Nota UI: le card mostrano max 3 badge (protocols + accepts); i tag
     *                                                 successivi collassano nel badge `+N` con tooltip HUD — ordina i
     *                                                 tag più rilevanti per primi.
     * @property {string[]} [keywords]               - Sinonimi tecnici bilingue IT/EN, codici modello e acronimi indicizzati
     *                                                 da Spotlight (con normalizzazione accenti e fuzzy 1-edit >= 5 char).
     * @property {string[]} platforms                - Tag di capacità indicizzati da Spotlight (es. `'desktop'`, `'mobile'`,
     *                                                 `'web-serial'`, `'offline'`).
     * @property {string} [i18nKey]                  - Solo per i 3 tool core tradotti nel dizionario interno di `Clivet-Diagnostic-Suite.html`
     *                                                 (`'analyzer'`, `'xmlEditor'`, `'flasher'`). Omettere sui nuovi tool.
     * @property {Object.<string, ToolLocaleStrings>} [i18n] - Traduzioni inline per lingua (es. `en`, `it`, `de`, ...).
     *                                                 Precedenza risoluzione: `i18n[lang]` -> `i18nKey` -> `i18n.en`
     *                                                 -> `title`/`desc` -> `id` umanizzato.
     * @property {string} [title]                    - Titolo plain di fallback opzionale se non si usa `i18n`.
     * @property {string} [desc]                     - Descrizione plain di fallback opzionale se non si usa `i18n`.
     */

    const registry = {
        /**
         * Versione schema del registro e metadati globali della Suite.
         * `suiteVersion` e `releaseDate` vengono mostrati in `Menu -> Informazioni`
         * e inclusi in "Copia Info per il Supporto" (l'header resta pulito per HIG).
         */
        schemaVersion: '1.0',
        suiteVersion: 'v1.0.0',
        releaseDate: '2026-12',

        /**
         * ====================================================================
         * CONFIGURAZIONE INTERFACCIA HUB (`uiConfig`)
         * ====================================================================
         * Controlla densità della barra tassonomia `34px`, visibilità categorie
         * vuote, filtri rapidi di default e comportamento del banner preferiti.
         * ====================================================================
         * @type {SuiteUiConfig}
         */
        uiConfig: {
            maxVisibleCategories: 4,
            hideEmptyCategories: true,
            maxVisibleChips: 5,
            defaultFavoriteChips: ['rs485', 'modbus', 'xml', 'log', 'csv'],
            bookmarkPrompt: {
                enabled: true,
                snoozeHours: 72
            }
        },

        /**
         * ====================================================================
         * CATEGORIE CATALOGO (`categories`)
         * ====================================================================
         * Le 10 categorie core hanno traduzioni complete nelle 16 lingue in
         * `Clivet-Diagnostic-Suite.html`. Per aggiungere una nuova categoria custom senza editare
         * `Clivet-Diagnostic-Suite.html`, aggiungi un oggetto con `i18n: { en: '...', it: '...' }`:
         *
         *   {
         *       id: 'reports',
         *       order: 11,
         *       tone: 'teal',
         *       icon: 'analyzer',
         *       i18n: { en: 'Reports', it: 'Report' }
         *   }
         * ====================================================================
         * @type {SuiteCategory[]}
         */
        categories: [
            { id: 'analyzers',     order: 1,  tone: 'blue',    icon: 'analyzer',     i18nKey: 'catAnalyzers' },
            { id: 'editors',       order: 2,  tone: 'indigo',  icon: 'editor',       i18nKey: 'catEditors' },
            { id: 'flashers',      order: 3,  tone: 'amber',   icon: 'flasher',      i18nKey: 'catFlashers' },
            { id: 'configurators', order: 4,  tone: 'teal',    icon: 'configurator', i18nKey: 'catConfigurators' },
            { id: 'calculators',   order: 5,  tone: 'rose',    icon: 'calculator',   i18nKey: 'catCalculators' },
            { id: 'simulators',    order: 6,  tone: 'purple',  icon: 'simulator',    i18nKey: 'catSimulators' },
            { id: 'scada',         order: 7,  tone: 'sky',     icon: 'scada',        i18nKey: 'catScada' },
            { id: 'monitors',      order: 8,  tone: 'emerald', icon: 'monitor',      i18nKey: 'catMonitors' },
            { id: 'converters',    order: 9,  tone: 'orange',  icon: 'converter',    i18nKey: 'catConverters' },
            { id: 'utilities',     order: 10, tone: 'cyan',    icon: 'utility',      i18nKey: 'catUtilities' }
        ],

        /**
         * ====================================================================
         * FILTRI RAPIDI (`protocolChips`)
         * ====================================================================
         * Ogni chip abilitato appare nel popover "Filtri" (con conteggio live
         * dei tool compatibili e stellina per fissarlo in `#quick-chips-row`).
         * I chip con `type: 'proto'` definiscono anche la formattazione dei
         * badge protocollo sulle card (es. `rs485` -> `RS-485`, `tcpip` -> `TCP/IP`).
         * ====================================================================
         * @type {ProtocolChip[]}
         */
        protocolChips: [
            { id: 'rs485',  enabled: true, type: 'proto', match: 'rs485',  label: 'RS-485' },
            { id: 'modbus', enabled: true, type: 'proto', match: 'modbus', label: 'Modbus' },
            { id: 'xml',    enabled: true, type: 'ext',   match: '.xml',   label: '.XML' },
            { id: 'log',    enabled: true, type: 'ext',   match: '.log',   label: '.LOG' },
            { id: 'csv',    enabled: true, type: 'ext',   match: '.csv',   label: '.CSV' },
            { id: 'txt',    enabled: true, type: 'ext',   match: '.txt',   label: '.TXT' },
            { id: 'bacnet', enabled: false, type: 'proto', match: 'bacnet', label: 'BACnet' },
            { id: 'tcpip',  enabled: false, type: 'proto', match: 'tcpip',  label: 'TCP/IP' },
            { id: 'json',   enabled: false, type: 'ext',   match: '.json',  label: '.JSON' }
        ],

        /**
         * ====================================================================
         * CATALOGO STRUMENTI (`tools`)
         * ====================================================================
         * - Per nascondere temporaneamente un tool in rollout/manutenzione,
         *   imposta `enabled: false` (verrà escluso da griglia, conteggi e drop).
         * - Ricorda di elencare in `protocols[]` e `accepts[]` prima i 3 tag
         *   più significativi (oltre il 3° vengono raggruppati nel badge `+N`).
         * ====================================================================
         * @type {SuiteTool[]}
         */
        tools: [
            {
                id: 'alarm-snapshot-analyzer',
                enabled: true,
                order: 1,
                href: 'tools/analyzers/alarm-analyzer-hub.html',
                category: 'analyzers',
                tone: 'blue',
                icon: 'analyzer',
                version: 'v1.0.0',
                protocols: ['diagnostics'],
                accepts: ['.log', '.csv', '.txt'],
                keywords: ['allarmi', 'storico', 'diagnostica', 'errori', 'chiller', 'pompa di calore', 'snapshot', 'history', 'alarms', 'logs', 'faults', 'troubleshooting'],
                platforms: ['desktop', 'mobile', 'offline'],
                i18nKey: 'analyzer'
            },
            {
                id: 'xml-parameter-editor',
                enabled: true,
                order: 2,
                href: 'tools/editors/xml-parameter-editor.html',
                category: 'editors',
                tone: 'indigo',
                icon: 'editor',
                version: 'v1.0.0',
                protocols: ['modbus'],
                accepts: ['.xml'],
                keywords: ['parametri', 'confronto', 'diff', 'modifica', 'lista', 'configurazione', 'parameters', 'xml', 'compare', 'edit', 'list', 'settings'],
                platforms: ['desktop', 'mobile', 'offline'],
                i18nKey: 'xmlEditor'
            },
            {
                id: 'swrbc-flasher',
                enabled: true,
                order: 3,
                href: 'tools/flashers/swrbc-flasher.html',
                category: 'flashers',
                tone: 'amber',
                icon: 'flasher',
                version: 'v1.0.0',
                protocols: ['rs485', 'modbus'],
                accepts: ['.xml'],
                keywords: ['scrittura', 'seriale', 'com', 'aggiornamento', 'upload', 'plc', 'rtu', 'flasher', 'rs485', 'modbus', 'firmware', 'serial'],
                platforms: ['desktop', 'web-serial', 'offline'],
                i18nKey: 'flasher'
            },
            {
                id: 'live-scada-telemetry',
                enabled: true,
                order: 4,
                href: 'tools/scada/scada-hub.html',
                category: 'scada',
                tone: 'sky',
                icon: 'scada',
                version: 'v1.0.0',
                protocols: ['rs485', 'modbus'],
                accepts: ['.csv'],
                keywords: ['scada', 'telemetria', 'sinottico', 'live', 'tempo reale', 'trend', 'allarmi', 'registri', 'rooftop', 'clivetpack3', 'ar1', 'r32', 'csv', 'replay', 'telemetry', 'synoptic', 'real-time', 'alarms', 'logger'],
                platforms: ['desktop', 'web-serial', 'offline'],
                i18nKey: 'scada',
                i18n: {
                    en: {
                        title: 'Live SCADA & Telemetry',
                        desc: 'Real-time Modbus RTU synoptic, live multi-axis trends, RW commands, and continuous CSV replay.'
                    },
                    it: {
                        title: 'SCADA Live & Telemetria',
                        desc: 'Sinottico Modbus RTU in tempo reale, trend multi-asse live, comandi RW e replay CSV continuo.'
                    },
                    de: {
                        title: 'Live-SCADA & Telemetrie',
                        desc: 'Echtzeit-Modbus-RTU-Synoptik, Mehrachsen-Trends, RW-Befehle und kontinuierliche CSV-Wiedergabe.'
                    },
                    fr: {
                        title: 'SCADA Live & Télémétrie',
                        desc: 'Synoptique Modbus RTU en temps réel, courbes multi-axes, commandes RW et relecture CSV continue.'
                    },
                    es: {
                        title: 'SCADA Live y Telemetría',
                        desc: 'Sinóptico Modbus RTU en tiempo real, tendencias multieje, comandos RW y reproducción CSV continua.'
                    },
                    zh: {
                        title: '实时 SCADA 与遥测',
                        desc: '实时 Modbus RTU 工艺流程图、多轴趋势曲线、RW 读写控制与连续 CSV 历史回放。'
                    },
                    pt: {
                        title: 'SCADA Live e Telemetria',
                        desc: 'Sinótico Modbus RTU em tempo real, tendências multieixo, comandos RW e reprodução CSV contínua.'
                    },
                    ru: {
                        title: 'SCADA Live и Телеметрия',
                        desc: 'Мнемосхема Modbus RTU в реальном времени, многоосевые тренды, команды RW и повтор CSV-логов.'
                    },
                    ja: {
                        title: 'ライブ SCADA & テレメトリ',
                        desc: 'リアルタイム Modbus RTU 系統図、多軸トレンド、RW 制御および連続 CSV リプレイ。'
                    },
                    ko: {
                        title: '라이브 SCADA 및 텔레메트리',
                        desc: '실시간 Modbus RTU 계통도, 다축 트렌드, RW 제어 및 연속 CSV 이력 재생.'
                    },
                    tr: {
                        title: 'Canlı SCADA ve Telemetri',
                        desc: 'Gerçek zamanlı Modbus RTU sinoptik, çok eksenli trendler, RW komutları ve sürekli CSV oynatma.'
                    },
                    pl: {
                        title: 'SCADA Live i Telemetria',
                        desc: 'Synoptyka Modbus RTU w czasie rzeczywistym, trendy wieloosiowe, komendy RW i odtwarzanie CSV.'
                    },
                    nl: {
                        title: 'Live SCADA & Telemetrie',
                        desc: 'Realtime Modbus RTU-synoptiek, meerassige trends, RW-opdrachten en continue CSV-weergave.'
                    },
                    sv: {
                        title: 'Live SCADA & Telemetri',
                        desc: 'Realtids-Modbus RTU-synoptik, fleraxliga trender, RW-kommandon och kontinuerlig CSV-uppspelning.'
                    },
                    da: {
                        title: 'Live SCADA & Telemetri',
                        desc: 'Realtids Modbus RTU-synoptik, flerakset tendensvisning, RW-kommandoer og løbende CSV-afspilning.'
                    },
                    fi: {
                        title: 'Live SCADA & Telemetria',
                        desc: 'Reaaliaikainen Modbus RTU -kaavio, moniakselitrendit, RW-komennot ja jatkuva CSV-toisto.'
                    }
                }
            }

            /* ----------------------------------------------------------------
             * [TEMPLATE — NEW TOOL]
             * Copia, decommenta e personalizza per registrare un nuovo tool
             * senza modificare `Clivet-Diagnostic-Suite.html`.
             * - Fornisci sempre almeno `i18n.en` (usato come fallback automatico
             *   per le lingue non specificate) e `i18n.it`.
             * - Non serve impostare `i18nKey` sui nuovi tool: `i18n` inline ha
             *   sempre priorità assoluta.
             * ----------------------------------------------------------------
            ,{
                id: 'modbus-live-monitor',
                enabled: true,
                order: 4,
                href: 'tools/monitors/modbus-live-monitor.html',
                category: 'monitors',
                tone: 'emerald',
                icon: 'monitor',
                version: 'v1.0.0',
                protocols: ['rs485', 'modbus'],
                accepts: ['.csv', '.log'],
                keywords: ['live', 'polling', 'telemetria', 'registri', 'telemetry', 'trend', 'registers'],
                platforms: ['desktop', 'web-serial', 'offline'],
                i18n: {
                    en: {
                        title: 'Modbus Live Register Monitor',
                        desc: 'Real-time RS-485 register polling, live trend inspection, and CSV telemetry capture.'
                    },
                    it: {
                        title: 'Monitor Live Registri Modbus',
                        desc: 'Lettura in tempo reale dei registri RS-485, analisi trend e acquisizione telemetria CSV.'
                    }
                }
            }
            */
        ]
    };

    global.CLIVET_SUITE_REGISTRY = deepFreeze(registry);
})(typeof window !== 'undefined' ? window : globalThis);