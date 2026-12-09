# Audit dei 14 analizzatori Siemens di AlarmSnapshot.txt

**Clivet Diagnostic Suite · 4 dicembre 2026 · commit `d3500e80b9450dc28bb5db2bf7e0fbfcdbc2e6f7`**

Il registro corrisponde a tutti i 14 HTML. I quattro sistemi aria conservano un nome per evento. I dieci acqua distinguono il nome originale mostrato a video da quello normalizzato usato nel PDF. **W0i** rappresenta la variante UI con entrambi i nomi e la singola Insight a larghezza piena. Versione (`v1.0.0`), data (`2026-10`) e ultimo commit disponibile dei 14 percorsi (`ced5b2d`) coincidono.

In **A01** il pannello d’errore resta nascosto fuori dalla dropzone. In **WK2** `SnapC2` resta una categoria dinamica, mentre `SnapshotC2` viene classificata come circuito 2.

## 1. Percorsi, architettura e caricamento file

Copia di lavoro prima dei report, con 18 pagine HTML.

```text
.
├── .git/                         (metadati Git)
├── .vscode/
│   └── settings.json
├── index.html
├── config/
│   ├── alarm-systems-registry.js
│   └── suite-registry.js
├── shared/
│   ├── clivet-shell.css
│   └── clivet-shell.js
└── tools/
    ├── analyzers/
    │   ├── alarm-analyzer-hub.html
    │   ├── siemens-a00.html
    │   ├── siemens-a01.html
    │   ├── siemens-ar1.html
    │   ├── siemens-az1.html
    │   ├── siemens-w00.html
    │   ├── siemens-w01.html
    │   ├── siemens-w02.html
    │   ├── siemens-w03.html
    │   ├── siemens-w04.html
    │   ├── siemens-w05.html
    │   ├── siemens-w0i.html
    │   ├── siemens-w0imf.html
    │   ├── siemens-wi2.html
    │   └── siemens-wk2.html
    ├── editors/
    │   └── xml-parameter-editor.html
    └── flashers/
        └── swrbc-flasher.html
```

[index.html](index.html) usa [il registro della Suite](config/suite-registry.js) per instradare i file verso tre tool attivi. Il monitor Modbus compare soltanto in un esempio commentato. L’[hub allarmi](tools/analyzers/alarm-analyzer-hub.html) usa [il registro dei sistemi](config/alarm-systems-registry.js), un’IIFE che pubblica `CLIVET_ALARM_REGISTRY` con congelamento ricorsivo. Schema `1.0`, registro `v1.0.0`, rilascio `2026-12`, vista iniziale `grouped`, massimo quattro recenti. Le 14 ancore HTML statiche dell’hub riproducono gli stessi `href` del registro e alimentano anche il fallback. Il registro descrive famiglie, modelli e taglie. Ciascun analizzatore implementa localmente la propria logica.

| Pagina e punto di ingresso | Classi, nodi e stati | Dal gesto alla consegna del file |
|---|---|---|
| Home, `index.html` L1869, L6440, L7220 | `#global-drag-overlay.global-drop-overlay`, `.is-visible`. Superficie globale sul `body`. | Riconosce il tipo `Files`, conta ingressi/uscite, applica `dropEffect` `copy`/`none` e blocca menu o modale segnalibri. `handleDroppedFiles(files, items)` usa il primo file, controlla directory ed estensione, cerca i tool compatibili, chiama `fileBridge.stageLatestFile` e filtra il catalogo. |
| Hub, `alarm-analyzer-hub.html` L1213, L3465, L3782, L5030 | `#global-drag-overlay.global-drop-overlay`, `.is-visible` e aggiornamento di `aria-hidden`. Superficie su `window`. | Contatore, filtro `Files`, blocco con menu o scheda info aperti, reset anche a `dragend`/`blur`. `handleDroppedSnapshotFile(files, items)` esamina gli elementi, scarta le directory, ripiega su `files` nelle condizioni previste, sceglie il primo candidato ammesso e non vuoto e ne sonda la leggibilità. Il bridge salva il file e `buildSystemHref` aggiunge `?handoff=latest` ai collegamenti attivi. |
| [Flasher SWRBC](tools/flashers/swrbc-flasher.html), L2102, L2161, L5261, L6207, L8137 | `#dropZone.fl-dropzone[role=button]`, `.drag-over`, `#xmlFileInput` nascosto con `accept=".xml" multiple`, `#global-drag-overlay.fl-drop-overlay.is-visible`. `#batch-modal`, `#batch-file-list.batch-drop-active`. | Click/Invio/Spazio aprono il selettore. Il `body` gestisce drag e reset, distinguendo la vista upload dall’overlay di sostituzione. L’evidenziazione tiene conto delle modali e del flashing. Selettore, drop e modale batch passano i file a `handleFilesBatch`, che alimenta la coda e gestisce la scelta. |
| [Editor parametri XML](tools/editors/xml-parameter-editor.html), L3058, L3244, L5164, L6256, L6386 | Due `#dz-0/1.dz-card` nella `.dz-grid`, ciascuna con `#dz-trigger-0/1.dz-card-trigger` e `#file-0/1`. Stati `.dz-state-empty`, `.dz-state-loaded`, `.drag-over`. In vista editor `#col-0/1` e `#col-drop-0/1.col-drop-overlay` con `.is-visible`/`.is-target`. Batch `#batch-modal`, `#batch-file-list.batch-drop-active`. | Trigger nativi e input `.xml` con `multiple` attivato in JS. Il `body` intercetta i quattro eventi. Drop mirato su scheda o colonna → `handleFilesBatch(idx, files)`. Un drag multifile può evidenziare entrambi gli slot. Nella modale il drop confluisce in `mergeFilesIntoBatchModal`. |
| Tutti i `siemens-*.html`, W0i L302, L382, L3269, L3493 | `#dropZone` con utility Tailwind, `#txtFileInput` nascosto, `#dz-idle`/`#dz-error`, `.drag-over`, `.dz-has-error`, `.cursor-wait`, `.dropzone-exit`, `#global-drag-overlay` con `hidden`/`flex`. | Click e tastiera aprono il selettore. Quattro eventi sul `body` con `preventDefault`/`stopPropagation`, contatore e overlay quando la zona iniziale è nascosta. Il drop assegna `dataTransfer.files` all’input e passa solo `files[0]` a `processFile`. `change` fa lo stesso, `click` azzera il valore per la riselezione. Il filtro del tipo avviene in JS. |

Solo le prime quattro pagine della tabella importano [clivet-shell.css](shared/clivet-shell.css) e [clivet-shell.js](shared/clivet-shell.js). I 14 Siemens caricano Tailwind da `https://cdn.tailwindcss.com`, configurano tema e lingua con uno script in testa e includono lo stile e il motore nel singolo HTML. Le quattro pagine con shell definiscono localmente zone e overlay. Editor e flasher usano `ClivetShell.cardFX.bind` sulle proprie card con `tilt: false`.

Per un modulo comune servono superfici configurabili (pagina, scheda, colonna e modale), un solo percorso di attivazione da tastiera, una politica di selezione file e callback per validazione, stati e consegna. L’hub accetta `.txt`, `.log` e `.csv` e usa IndexedDB (`clivet_suite_bridge` → `file_handoff` → `latest`). I 14 analizzatori leggono esclusivamente un `.txt` scelto o rilasciato localmente. Nessuno legge il parametro di consegna o il record del bridge. Il passaggio dall’hub richiede quindi un secondo caricamento.

## 2. Anagrafica e corrispondenza col registro

Join per `href`, 14 ID e destinazioni univoci, tutti abilitati. Celle EN / IT in quest’ordine. `app_title` è identico nelle due lingue ed è riportato una volta. L’ultima colonna contiene `order`, `featuredModels` e il conteggio `supportedUnits`.

| Filename | Registry ID | category / tone | `<title>` | `APP_VERSION` | `APP_DATE` | `app_title` (EN / IT) | `ui_errHint` (EN / IT) | Placeholder `#snInput` | Placeholder `#modelInput` | Metadati extra |
|---|---|---|---|---|---|---|---|---|---|---|
| [siemens-a00.html](tools/analyzers/siemens-a00.html) | A00 | air / blue | Siemens A00 - Alarm Snapshot Analyzer | v1.0.0 | 2026-10 | Siemens A00 Diagnostic Suite | Make sure you're loading the AlarmSnapshot.txt file exported from the Siemens A00 controller.<br>Assicurati di caricare il file AlarmSnapshot.txt esportato dal controllore Siemens A00. | `AA7V9R9N0001` | `CSRN-XHE2 90.4` | 3 · CSRN-XHE2, CRH-XHE · 11 |
| [siemens-a01.html](tools/analyzers/siemens-a01.html) | A01 | air / blue | Siemens A01 - Alarm Snapshot Analyzer | v1.0.0 | 2026-10 | Siemens A01 Diagnostic Suite | Make sure you're loading the AlarmSnapshot.txt file exported from the Siemens A01 controller.<br>Assicurati di caricare il file AlarmSnapshot.txt esportato dal controllore Siemens A01. | `AA7V9R9N0001` | `CSRN-XHE2 90.4` | 4 · CPAN-XHE3, AA5G · 1 |
| [siemens-ar1.html](tools/analyzers/siemens-ar1.html) | AR1 | air / blue | Siemens AR1 - Alarm Snapshot Analyzer | v1.0.0 | 2026-10 | Siemens AR1 Diagnostic Suite | Make sure you're loading the AlarmSnapshot.txt file exported from the Siemens AR1 controller.<br>Assicurati di caricare il file AlarmSnapshot.txt esportato dal controllore Siemens AR1. | `AA7V9R9N0001` | `CSRN-XHE2 90.4` | 1 · CSRN-Y, AA9V · 1 |
| [siemens-az1.html](tools/analyzers/siemens-az1.html) | AZ1 | air / blue | Siemens AZ1 - Alarm Snapshot Analyzer | v1.0.0 | 2026-10 | Siemens AZ1 Diagnostic Suite | Make sure you're loading the AlarmSnapshot.txt file exported from the Siemens AZ1 controller.<br>Assicurati di caricare il file AlarmSnapshot.txt esportato dal controllore Siemens AZ1. | `AA7V9R9N0001` | `CSRN-XHE2 90.4` | 2 · CPAN-iY, AA5O · 1 |
| [siemens-w00.html](tools/analyzers/siemens-w00.html) | W00 | water / cyan | Siemens W00 - Alarm Snapshot Analyzer | v1.0.0 | 2026-10 | Siemens W00 Diagnostic Suite | Make sure you're loading the AlarmSnapshot.txt file exported from the Siemens W00 controller.<br>Assicurati di caricare il file AlarmSnapshot.txt esportato dal controllore Siemens W00. | `AA7V9R9N0001` | `CSRN-XHE2 90.4` | 10 · WDAT-SL3, WSAT-XEE · 13 |
| [siemens-w01.html](tools/analyzers/siemens-w01.html) | W01 | water / cyan | Siemens W01 - Alarm Snapshot Analyzer | v1.0.0 | 2026-10 | Siemens W01 Diagnostic Suite | Make sure you're loading the AlarmSnapshot.txt file exported from the Siemens W01 controller.<br>Assicurati di caricare il file AlarmSnapshot.txt esportato dal controllore Siemens W01. | `AA7V9R9N0001` | `CSRN-XHE2 90.4` | 6 · WSHN-XEE2, WSH-XEE2 · 3 |
| [siemens-w02.html](tools/analyzers/siemens-w02.html) | W02 | water / cyan | Siemens W02 - Alarm Snapshot Analyzer | v1.0.0 | 2026-10 | Siemens W02 Diagnostic Suite | Make sure you're loading the AlarmSnapshot.txt file exported from the Siemens W02 controller.<br>Assicurati di caricare il file AlarmSnapshot.txt esportato dal controllore Siemens W02. | `AA7V9R9N0001` | `CSRN-XHE2 90.4` | 5 · WSAN-XIN, WSAT-XIN · 2 |
| [siemens-w03.html](tools/analyzers/siemens-w03.html) | W03 | water / cyan | Siemens W03 - Alarm Snapshot Analyzer | v1.0.0 | 2026-10 | Siemens W03 Diagnostic Suite | Make sure you're loading the AlarmSnapshot.txt file exported from the Siemens W03 controller.<br>Assicurati di caricare il file AlarmSnapshot.txt esportato dal controllore Siemens W03. | `AA7V9R9N0001` | `CSRN-XHE2 90.4` | 7 · WSAN-XSC3, WSAT-XSC3 · 2 |
| [siemens-w04.html](tools/analyzers/siemens-w04.html) | W04 | water / cyan | Siemens W04 - Alarm Snapshot Analyzer | v1.0.0 | 2026-10 | Siemens W04 Diagnostic Suite | Make sure you're loading the AlarmSnapshot.txt file exported from the Siemens W04 controller.<br>Assicurati di caricare il file AlarmSnapshot.txt esportato dal controllore Siemens W04. | `AA7V9R9N0001` | `CSRN-XHE2 90.4` | 8 · WSAN-XEM, WSAT-XEM · 3 |
| [siemens-w05.html](tools/analyzers/siemens-w05.html) | W05 | water / cyan | Siemens W05 - Alarm Snapshot Analyzer | v1.0.0 | 2026-10 | Siemens W05 Diagnostic Suite | Make sure you're loading the AlarmSnapshot.txt file exported from the Siemens W05 controller.<br>Assicurati di caricare il file AlarmSnapshot.txt esportato dal controllore Siemens W05. | `AA7V9R9N0001` | `CSRN-XHE2 90.4` | 9 · WSAT-YSC4, WSAN-YSC4 · 3 |
| [siemens-w0i.html](tools/analyzers/siemens-w0i.html) | W0i | water / cyan | Siemens W0i - Alarm Snapshot Analyzer | v1.0.0 | 2026-10 | Siemens W0i Diagnostic Suite | Make sure you're loading the AlarmSnapshot.txt file exported from the Siemens W0i controller.<br>Assicurati di caricare il file AlarmSnapshot.txt esportato dal controllore Siemens W0i. | `AA7V9R9N0001` | `CSRN-XHE2 90.4` | 11 · WDAT-iK4, WDH-iK4 · 4 |
| [siemens-w0imf.html](tools/analyzers/siemens-w0imf.html) | W0i_MF | water / cyan | Siemens W0i MF - Alarm Snapshot Analyzer | v1.0.0 | 2026-10 | Siemens W0i MF Diagnostic Suite | Make sure you're loading the AlarmSnapshot.txt file exported from the Siemens W0i MF controller.<br>Assicurati di caricare il file AlarmSnapshot.txt esportato dal controllore Siemens W0i MF. | `AA7V9R9N0001` | `CSRN-XHE2 90.4` | 12 · WDAN-iK4, AA2A · 1 |
| [siemens-wi2.html](tools/analyzers/siemens-wi2.html) | Wi2 | water / cyan | Siemens Wi2 - Alarm Snapshot Analyzer | v1.0.0 | 2026-10 | Siemens Wi2 Diagnostic Suite | Make sure you're loading the AlarmSnapshot.txt file exported from the Siemens Wi2 controller.<br>Assicurati di caricare il file AlarmSnapshot.txt esportato dal controllore Siemens Wi2. | `AA7V9R9N0001` | `CSRN-XHE2 90.4` | 13 · WiSAN-YEE1 PL, AAV4 · 1 |
| [siemens-wk2.html](tools/analyzers/siemens-wk2.html) | WK2 | water / cyan | Siemens WK2 - Alarm Snapshot Analyzer | v1.0.0 | 2026-10 | Siemens WK2 Diagnostic Suite | Make sure you're loading the AlarmSnapshot.txt file exported from the Siemens WK2 controller.<br>Assicurati di caricare il file AlarmSnapshot.txt esportato dal controllore Siemens WK2. | `AA7V9R9N0001` | `CSRN-XHE2 90.4` | 14 · WSAN-YSC4 PL, AAY4 · 2 |

I due `<meta>` comuni dichiarano `charset="UTF-8"` e `name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover"`. La favicon SVG è incorporata. `app_subtitle` vale “Alarm Snapshot Analyzer” / “Analizzatore Snapshot Allarmi”. Il titolo statico visibile prima della traduzione è “Clivet Diagnostic Suite”. About espone versione, rilascio e disclaimer. `copySystemInfo` copia titolo e sottotitolo EN, versione e data. I placeholder sono esempi fissi anche per i sistemi con altri modelli a registro.

## 3. Dal testo all’evento

`processFile`, identica nei 14, richiede `.txt` (case-insensitive) e dimensione positiva. `FileReader.readAsText` alimenta `parseSnapshotAsync`. Zero eventi generano un errore. Al successo svuota le cache, imposta `window.globalAlarms` e avvia dashboard, log e ricerca. Si verifica l’intestazione, senza identificazione del modello.

### Intestazioni, date e sanitizzazione

Un’unica espressione `headerRegex` in tutti i worker, riportata letteralmente.

```js
/^(?:\+\s*)?(\d{2}\.\d{2}\.\d{4}\s\d{2}:\d{2}(?::\d{2})?)(?:\s*->\s*|\s*-\s*|\s+)(.+)$/
```

Il worker divide con `/\r?\n/`, sanitizza ciascuna riga e salta le righe vuote. Il primo gruppo conserva il timestamp così come acquisito (`DD.MM.YYYY HH:mm` oppure con secondi). Giorno e mese richiedono due cifre, l’anno quattro. Tra data e ora è ammesso un carattere `\s`. Il prefisso `+` è opzionale. Tra ora e nome sono ammessi `->`, `-` o spazio bianco. Serve almeno un carattere nel secondo gruppo. La regex verifica la forma, senza un controllo di calendario separato.

Le due copie di `sanitizeSiemensText`, worker e thread principale, hanno le stesse trasformazioni in tutti i file. Un valore falsy torna invariato. Nell’ordine, `/\^\{\\circ\}C/g` converte la sequenza letterale `^{\circ}C` in `°C`, `/\\circ/g` converte `\circ` in `°`, `/\$/g` rimuove i dollari, poi `trim()` elimina gli spazi ai bordi. Anche `rawNames` è quindi già sanitizzato.

Le due implementazioni di `parseCustomDate` sono uniformi fra controllori, ma hanno contratti diversi fra loro. Il worker usa `split(/\s+/)` e `split('.')`, imposta `00:00:00` se manca l’ora, aggiunge `:00` alle ore di cinque caratteri e restituisce `new Date(YYYY-MM-DDTHH:mm:ss).getTime()`. Il main cerca lo spazio ASCII con `indexOf(' ')`, estrae giorno, mese e anno per posizione, restituisce `new Date(NaN)` senza quello spazio e memorizza gli oggetti `Date` in `_dateCache`. Un tab fra data e ora è dunque ammesso dal worker e può produrre una data invalida in una successiva rilettura nel main thread. Entrambi costruiscono date locali senza offset esplicito.

### Nome e identità dell’evento

| Sistemi | Nome usato nella chiave della `Map` | Dati conservati |
|---|---|---|
| A00, A01, AR1, AZ1 | `headerMatch[2]` dopo la sanitizzazione della riga, senza ulteriore `trim` del gruppo né taglio sul `:` | `alarmNames: [alarmName]` |
| W01, W02, W03, W04 | Nome grezzo con `trim()`, quindi verifica del suffisso dopo il **primo** `:` (`indexOf`) | `alarmNames: [normalizedAlarmName]` e `rawNames: [rawAlarmName]` |
| W00, W05, W0i, W0i_MF, Wi2, WK2 | Stessa verifica dopo l’**ultimo** `:` (`lastIndexOf`) | Entrambi gli array come sopra |

Il suffisso viene ripulito con `trim()`. Si taglia solo se `/\d/.test(suffisso)` e `!/^-?\d+$/.test(suffisso)`. In quel caso si conserva il prefisso fino al separatore escluso, con `trim()`. Un suffisso vuoto, solo testo, `2` o `-2` conserva il nome intero. `2.5`, `2 bar` e `+2` soddisfano la condizione di taglio. Ad esempio `Flow:zone:3.2 bar` produce rispettivamente `Flow` o `Flow:zone` secondo il gruppo.

La chiave è `timestamp + "||" + nome`. Vale l’ordine d’inserimento della `Map`. Nomi diversi allo stesso istante danno chiavi distinte. A chiave ripetuta si accumulano i parametri e si conserva il primo nome. Due letture `Flow:8 bar` e `Flow:9 bar` allo stesso timestamp lasciano quindi un solo `rawNames[0]` con `Flow:8 bar` sui sistemi acqua. Forme testuali diverse dello stesso istante (con o senza `:00`) restano chiavi diverse.

### Categorie e precedenze

In 13 file l’intestazione evento azzera `currentCategoryKey`. Prima del primo evento ogni riga orfana viene scartata. Dopo il primo evento, per aprire un blocco la riga deve essere priva di `:` e corrispondere a `/^(?:\[\d+\]\s*)?(Circ.*?|General.*?|Snap.*?)$/i`. Il confronto usa il gruppo catturato in maiuscolo (`rawCat`), senza l’eventuale indice numerico tra parentesi quadre. Il titolo apre la categoria con un array, anche vuoto, e non diventa un parametro. Se nessuna regola lo classifica, la chiave dinamica è **l’intera riga sanitizzata**, indice e maiuscole originali compresi. Le righe di dati senza categoria attiva vanno in `cat_unlabeled`. Una riga priva di intestazione riconosciuta successiva a un evento segue queste stesse regole.

Le condizioni sono riportate nell’ordine dei rami `if / else if`. `=` indica uguaglianza, `∋` indica `rawCat.includes(...)`. G/C1/C2 indicano `cat_general`, `cat_circ1` e `cat_circ2`.

| Controllore | Regole nell’ordine di esecuzione | Eccezioni e conseguenze |
|---|---|---|
| A00 | G se `=SNAPC1G` o `∋GENERAL`. C1 se `=SNAPC1` o `∋CIRC01` o `∋CIRCUIT 1`. C2 se `=SNAPC2` o `∋CIRC02` o `∋CIRCUIT 2`. | Gli altri titoli ammessi restano dinamici, incluso `SnapShot1`. |
| A01 | C1 se `∋CIRC01` o `∋CIRC1`. C2 se `∋CIRC02` o `∋CIRC2`. G se `∋GENERAL`. | Il controllo sui circuiti precede quello su GENERAL. `Circuit 1` con lo spazio non contiene `CIRC1`. |
| AR1, AZ1 | G se `∋GENERAL`. C1 se `∋CIRCUIT 1`. C2 se `∋CIRCUIT 2`. | Secondo passaggio solo sulle chiavi dinamiche. Conta parametri con `startsWith('S0'/'S1'/'S2')`, case-sensitive. Un prefisso che supera strettamente la metà di **tutte** le righe riclassifica in G/C1/C2. Parità o array vuoto mantengono la chiave originale. Concatena i blocchi confluiti nella stessa chiave in ordine di enumerazione. Esclude anche `cat_unlabeled` dalla riclassificazione. |
| W00 | G se `=SNAPC1G`, `=SNAPG0` o `∋GENERAL`. C1 se `=SNAPC1`, `∋CIRC01` o `∋CIRCUIT 1`. C2 se `=SNAPC2`, `∋CIRC02` o `∋CIRCUIT 2`. | `SNAPG0` è l’alias aggiuntivo rispetto ad A00. |
| W01, W02, W03, W04, W0i_MF | G se `=SNAPSHOT1` o `∋1`. C1 se `=SNAPSHOT2` o `∋2`. C2 se `=SNAPSHOT3` o `∋3`. | Basta la cifra nel gruppo catturato, quindi `Snapshot12` seleziona G. `SnapShot1` apre G. I primi quattro file condividono l’intero worker byte per byte. MF diverge nel taglio del nome. |
| W05 | G se `=SNAPSHOTGENERAL` o `∋G`. C1 se `=SNAPSHOTC1` o `∋C1`. C2 se `=SNAPSHOTC2` o `∋C2`. | Il test ampio sulla lettera G ha precedenza. |
| Wi2 | G se `=SNAPSHOTC1` o `∋C1`. C1 se `=SNAPSHOTC2` o `∋C2`. C2 se `=SNAPSHOTC3` o `∋C3`. | Il suffisso C3 è mappato al circuito **2**. |
| WK2 | G se `=SNAPSHOTGENERAL` o `∋G`. C1 se `=SNAPSHOTC1` o `∋C1`. C2 se `=SNAPSHOTC2` o **`∋C1`**. | Il ramo precedente assorbe già `∋C1`. Solo l’uguaglianza esatta fa scattare C2 in questo ramo. |
| W0i | Ogni riga dati viene classificata autonomamente. `line === "SnapShot1"` → scarta. Poi `startsWith("S1")` → C1, `startsWith("S2")` → C2, altrimenti G. | Nessun `catRegex`. Confronti case-sensitive, anche `S10` inizia con `S1`. Una diversa grafia di `SnapShot1` o un altro titolo di blocco finisce nei parametri generali. La variabile locale di categoria oscura quella esterna. |

Risultano **11 testi di `createParsingWorker` e 10 comportamenti di parsing**. AR1/AZ1 differiscono soltanto per una riga di spaziatura interna al worker. Le regole elencate esauriscono le categorie fisse. Circuiti 3/4, pompe e recupero non hanno una chiave dedicata. Per esempio `Circuit 4` può diventare un titolo dinamico se supera il filtro del controllore e nessun ramo lo assorbe. Un titolo isolato come `Pump` non supera `catRegex`.

`sortCategories` è identica nei 14. Pesi `cat_general=1`, `cat_circ1=2`, `cat_circ2=3`, `cat_unlabeled=4`, fallback `5` (`weights[key] || 5`). Si confrontano prima i pesi per differenza, poi, a parità, `catA.localeCompare(catB)` senza locale fissato.

### Protocollo worker e reidratazione

`createParsingWorker` serializza `workerFn` in un Blob `application/javascript`, crea un object URL e restituisce `{worker, workerUrl}`. Il main invia `rawText`. Al successo il worker invia `{success: true, alarms: Array.from(alarmsMap.values())}`. Ogni voce contiene `timestamp` stringa, `parsedDateMs` numero, `alarmNames` array e `categories` oggetto che associa le chiavi ad array di righe. I dieci sistemi acqua aggiungono `rawNames` array. Su eccezione invia `{success: false, error: err.message}`.

`parseSnapshotAsync` risolve una Promise di elementi `{timestamp, parsedDate: new Date(parsedDateMs), alarmNames: new Set(alarmNames), categories}`. Nei dieci sistemi acqua trasferisce anche `rawNames: item.rawNames`, mantenendolo un array. Un messaggio di errore produce `reject(new Error(error))`, `worker.onerror` rigetta con l’errore ricevuto. Entrambi i gestori eseguono `terminate()` e `URL.revokeObjectURL(workerUrl)`. Queste sono le sole due versioni testuali di `parseSnapshotAsync`.

## 4. HTML, CSS, soglie e dizionari

**Markup.** Il solo scarto strutturale nel `body` riguarda A01. Tutti aprono `<div id="dropZone">`. Tutti ripetono sul tag, con lo stesso valore, `tabindex="0"`, `role="button"` e `aria-describedby="ui-desc"`. In A01 L419 un `</div>` chiude già la zona, L422 apre `#dz-error` come suo fratello e L439 contiene un `</label>` senza apertura corrispondente. La regola comune `#dropZone.dz-has-error #dz-error` non raggiunge quel pannello, che conserva `hidden`. Anche il click su “Choose another file” in quel pannello non risale alla dropzone. Negli altri 13 il pannello è un discendente e la zona si chiude con `</div>`. In tutti i file due listener `keydown` sulla stessa zona chiamano `fileInput.click()` per Invio/Spazio quando abilitata. Il numero di aperture visibili dipende dal browser.

Il testo statico `ui_errHint` varia per codice. Gli altri scarti nel markup riguardano il rientro della sidebar impostazioni e della sua chiusura in A01/AR1, una riga vuota aggiuntiva in AR1 e una riga vuota prima della sezione aspetto/lingua in W01/W02. Nel `head` cambiano il `<title>` e una riga di soli spazi nello stile. L’anagrafica riporta tutti i valori.

**Esportazione.** La modale ha gli stessi cinque toggle in tutti i file, `#exp-insights`, `#exp-summary`, `#exp-simult`, `#exp-log`, `#exp-params`. Quest’ultimo mostra sempre `cat_general · cat_circ1 · cat_circ2`. Default tutti `true`. Togliendo Log si disabilita Params, e deselezionando le quattro sezioni principali si disabilita il pulsante Stampa. In `buildReportHTML` con Log e Params attivi, il codice itera **tutte le categorie effettive non vuote** ordinate con `sortCategories`, comprese le categorie dinamiche e `cat_unlabeled`. La legenda della modale elenca solo le tre più comuni.

**CSS.** Stessa regola anti-sfarfallio `html:not(.i18n-ready) body` e stesso insieme di regole nello `<style id="clivet-core-styles">`. Nei dieci file acqua, subito dopo l’apertura del secondo `<style>`, compare una riga con quattro tab (W0i L31). I quattro aria la omettono. Il CSS generato da `getReportCSS` e il template `<style>` per il documento di stampa sono identici.

**Soglie.** Il testo integrale di `ANALYZER_CONFIG` è identico, compresi gli stili per urgenza.

| Percorso | Valori |
|---|---|
| `maxInsights`, `maxSummaryCards` | 4 e 5 elementi visibili prima di espandere |
| `burstDetection` | `windowMinutes=60`, `minOccurrences=5` |
| `mixedBurstDetection` | `windowMinutes=60`, `minEvents=5`, `maxReported=5` |
| `timeCluster` | `windowHours=4`, `thresholdPercent=60`, `minOccurrences=3` |
| `cyclicDetection` | `windowMinutes=30`, `minOccurrences=3`, `minDaysSpan=2` |
| `patternUrgency` | `burst=high`, `mixedBurst=high`, `cyclic=medium`, `timeCluster=info` |

**Lingue.** Confrontati i valori risolti di tutte le 189 chiavi per ciascuna delle 16 lingue e ciascun HTML (42.336 combinazioni file/lingua/chiave), inclusi oggetti plurali e array annidati. Le lingue sono `en, it, de, fr, es, zh, pt, ru, ja, ko, tr, pl, nl, sv, da, fi`. In ogni lingua differiscono esattamente **`app_title` e `ui_errHint`**. Sostituendo il solo codice visualizzato (incluso `W0i MF` con spazio), anche il sorgente completo di `analyzerDictionaries` diventa identico. Le altre 187 chiavi mantengono lo stesso valore fra i sistemi per la medesima lingua. Le chiavi categoria sono `cat_general`, `cat_circ1`, `cat_circ2`, `cat_unlabeled`. Nessuna chiave extra per circuiti, unità, pompe o recupero. Nei 14 oggetti italiani la proprietà `cfg_resetDefault` è dichiarata due volte, entrambe con “Ripristina Soglie Predefinite”. Il conteggio di 189 è quello delle chiavi effettive.

## 5. Motore UI, ricerca, drawer e stampa

Da `analyzeAlarmPatterns` a fine file coincidono **107/115 istruzioni di primo livello e 278/286 funzioni** byte per byte. Tra gli otto corpi variabili rientrano due callback annidate.

| Funzione o dichiarazione | File e differenza rispetto a W0i |
|---|---|
| `renderSummary`, inclusa la callback che costruisce le schede Insight | Solo AR1 omette `spanClass` e la sua interpolazione, oltre a spazi/rientri. Negli altri 13 una sola Insight usa `md:col-span-2` e occupa le due colonne dal breakpoint `md`. Algoritmo, urgenze, conteggi e destinazione del click coincidono. |
| `createAlarmNodeElement` | A00, A01, AR1, AZ1 usano direttamente `Array.from(alarm.alarmNames)`. I dieci acqua scelgono `rawNames` se esiste e non è vuoto, con fallback su `alarmNames`. Tutti uniscono con `' & '` e applicano `escapeHTML`. W00 aggiunge i commenti START/END e varia una riga bianca. W01 cambia l’indentazione di un commento. W02, W03, W04, W05, W0i, W0i_MF, Wi2 e WK2 condividono la stessa funzione byte per byte. |
| `switchSettingsTab` e relativa callback `forEach` | A01 e AZ1 differiscono soltanto nei rientri. Le istruzioni e le classi applicate coincidono. |
| IIFE `loadSavedAnalyzerConfig`, `window.updateAnalyzerConfig`, `window.resetAnalyzerConfigToDefault` | Differiscono solo le stringhe della chiave di storage del rispettivo controllore. |
| `EXPORT_PREFS_KEY` e `SEARCH_PREFS_KEY` | Cambia il namespace delle due costanti, con le maiuscole e l’underscore indicati nella tabella storage. |

**Nomi usati per vista**

| Percorso | Comportamento verificato |
|---|---|
| Dashboard, KPI, simultanei, `analyzeAlarmPatterns` e `analyzeMixedBursts` | Le aggregazioni usano `alarmNames` e i timestamp. I dieci sistemi acqua possono raggruppare più varianti dello stesso nome sotto una voce. Il registro eventi si costruisce separatamente da queste aggregazioni. |
| Event Log e `runSearch` | Il titolo della scheda di log viene da `createAlarmNodeElement`. `runSearch`, uguale nei 14, usa da due caratteri in su il testo renderizzato di `li, h3, .search-target-title`, lo memorizza in una cache per scheda e combina il risultato con il filtro simultanei. Nei dieci acqua il suffisso originale visualizzato è quindi ricercabile. Il record non ha due indici di ricerca separati. |
| `window.openDrillDown` e collegamento al log | Il drawer filtra con `a.alarmNames.has(alarmName)` e, se presente, con l’intervallo temporale. Il dettaglio di un solo nome usa il nome aggregato nel titolo e `hideName` sulle schede. La raffica mista conta i tipi da `alarmNames` e usa `wrapName` sulle schede costruite con `createAlarmNodeElement`, quindi mostra i nomi originali disponibili. `deepLinkToLog` e le funzioni di istogramma/zoom sono identiche. |
| PDF | `buildReportHTML` ricostruisce anche la sezione Event Log dai dati. W0i L6119 e gli altri 13 usano `Array.from(alarm.alarmNames).join(' & ')`. Il suffisso mostrato nel log a video può quindi mancare nel PDF. `buildReportDocument` crea un documento completo e `executePrint` lo stampa da un iframe `srcdoc`. Nomi file, escaping, preferenze, layout e CSS di stampa coincidono, eccetto il namespace delle preferenze. |

Prima della coda cambiano quattro istruzioni di primo livello, `ClivetI18n` (solo AZ1, una riga bianca in `translateDOM`), `analyzerDictionaries`, `createParsingWorker` e `parseSnapshotAsync`. Fuori dalle istruzioni cambiano esclusivamente righe di spazi/tab vicino ai binding della dropzone in A01, AR1 e AZ1 (ancore W0i L3267, L3269, L3286). Le altre 47 istruzioni della parte iniziale e l’intero script di bootstrap in testa coincidono.

### Chiavi di persistenza e collisioni

Per ogni analizzatore risultano sette chiavi `localStorage` e zero accessi a `sessionStorage`. Le quattro chiavi comuni hanno tutte operazioni di lettura e scrittura.

| Chiave comune | Valore e condivisione a parità di origine |
|---|---|
| `clivet_theme` | Modalità del tema, con default `system`. Stessa chiave e stessa finalità nella shell. |
| `clivet_lang` | Lingua corrente, condivisa con la shell. |
| `clivet_lang_favs` | Array JSON delle lingue recenti/preferite, fino a sei. Formato condiviso con la shell. |
| `clivet_first_run` | Flag testuale `'true'` per il banner di primo avvio offline. Il primo utilizzo di un analizzatore influisce sugli altri 13. La shell e gli altri quattro HTML non usano questa chiave. |

| Sistema | Configurazione (legge, scrive, rimuove al reset) | Export (legge, scrive) | Ricerca (legge, scrive) |
|---|---|---|---|
| A00 | `clivet_a00_analyzer_cfg` | `clivet_a00_export_prefs` | `clivet_a00_search_prefs` |
| A01 | `clivet_a01_analyzer_cfg` | `clivet_A01_export_prefs` | `clivet_A01_search_prefs` |
| AR1 | `clivet_ar1_analyzer_cfg` | `clivet_AR1_export_prefs` | `clivet_AR1_search_prefs` |
| AZ1 | `clivet_az1_analyzer_cfg` | `clivet_AZ1_export_prefs` | `clivet_AZ1_search_prefs` |
| W00 | `clivet_w00_analyzer_cfg` | `clivet_w00_export_prefs` | `clivet_w00_search_prefs` |
| W01 | `clivet_w01_analyzer_cfg` | `clivet_w01_export_prefs` | `clivet_w01_search_prefs` |
| W02 | `clivet_w02_analyzer_cfg` | `clivet_w02_export_prefs` | `clivet_w02_search_prefs` |
| W03 | `clivet_w03_analyzer_cfg` | `clivet_w03_export_prefs` | `clivet_w03_search_prefs` |
| W04 | `clivet_w04_analyzer_cfg` | `clivet_w04_export_prefs` | `clivet_w04_search_prefs` |
| W05 | `clivet_w05_analyzer_cfg` | `clivet_w05_export_prefs` | `clivet_w05_search_prefs` |
| W0i | `clivet_w0i_analyzer_cfg` | `clivet_w0i_export_prefs` | `clivet_w0i_search_prefs` |
| W0i_MF | `clivet_w0i_mf_analyzer_cfg` | `clivet_w0i_mf_export_prefs` | `clivet_w0i_mf_search_prefs` |
| Wi2 | `clivet_wi2_analyzer_cfg` | `clivet_wi2_export_prefs` | `clivet_wi2_search_prefs` |
| WK2 | `clivet_wk2_analyzer_cfg` | `clivet_wk2_export_prefs` | `clivet_wk2_search_prefs` |

Le 42 chiavi specifiche sono distinte anche da quelle della shell. In totale **46 chiavi locali distinte**. Le maiuscole di A01/AR1/AZ1 e l’underscore di W0i_MF fanno parte delle chiavi. La ricerca salva `matchCase` e `wholeWord`. L’export salva i cinque toggle, la configurazione salva `ANALYZER_CONFIG`. I valori SN e modello, la query, il contenuto del file e le altezze dei pannelli non sono salvati dagli analizzatori in Web Storage. Il resize agisce su `style.maxHeight` nel DOM. Il record `latest` dell’hub è in IndexedDB. I wrapper generici `get/set/remove` di `clivet-shell.js` accettano una chiave dal chiamante.

## 6. Copertura, estratto integrale e diff riproducibile

Un programma Node.js temporaneo ha confrontato 8.687.417 byte, 103.758 righe, 91 coppie. Per ogni coppia il diff ricostruisce entrambi gli originali, verificati integralmente, inclusi terminatori, commenti e markup. TypeScript 6.0.3 in modalità JS identifica 166 istruzioni e 385 funzioni nello script principale per file. Le 35.035 coppie di corpi confrontati includono funzioni dichiarate, assegnate, anonime, metodi e callback, abbinati per ambito e posizione. Il bootstrap comune aggiunge sette istruzioni e una callback.

Eseguiti worker e `parseSnapshotAsync` con un adattatore in memoria per Blob e messaggi. Le 70 prove (5 per file) coprono orfani, timestamp con/senza secondi, separatori multipli, interi con segno, duplicati, `SnapC2`, sanitizzazione, reidratazione e cleanup. Per DOM, PDF e handoff la verifica è statica.

### Manifesto dei sorgenti

I blocchi e i conteggi `−/+` sono relativi a W0i. I numeri di riga partono da 1. La colonna “Mappa” porta alla prima regola di smistamento per il singolo file.

| Sistema | Byte | Righe | Blocchi | Righe −/+ | Worker / Mappa (riga) | SHA-256 del file completo |
|---|---:|---:|---:|---:|---:|---|
| A00 | 619686 | 7389 | 51 | 109/89 | 3349 / 3410 | `297dea230f7392884968bc693b0d2deb09c4a94bdffa817e12d469cc43121865` |
| A01 | 619829 | 7388 | 59 | 131/110 | 3349 / 3410 | `b6dab7c7da04d9487041ea862b72c986f4046e6890b8869198ca31c803590acb` |
| AR1 | 621036 | 7424 | 64 | 117/132 | 3350 / 3412 | `25dc7050c226e64d41bb79eb2dfac72d7233ce5f410f4472058d69cd0e4309e3` |
| AZ1 | 621307 | 7427 | 61 | 122/140 | 3350 / 3412 | `4440a08be5ae67f38134b492bbf8a475364a137d5f61cd6c9d2946f9f9142744` |
| W00 | 620793 | 7415 | 52 | 98/104 | 3350 / 3429 | `1452e75806dc34a3bf1b280b0279d717dfa9569d0f149770b6a66e4bf9f1ac07` |
| W01 | 620581 | 7414 | 52 | 98/103 | 3351 / 3430 | `a6b22211ca8ae12a428afaa08ef31d56d1b856c8977a8defa3825a5fbd6ee8f0` |
| W02 | 620572 | 7414 | 51 | 97/102 | 3351 / 3430 | `2a80b81c1869b01bf522e7bca28db25e349654061be767acf6d21ea435dd687f` |
| W03 | 620570 | 7413 | 50 | 97/101 | 3350 / 3429 | `48689e80a79469b7eb164ffa62a79a13a397d6ba5993ac9863d2a2701f33964e` |
| W04 | 620570 | 7413 | 50 | 97/101 | 3350 / 3429 | `0b5257e82b6b6cb960dfe97628827985a3bd59a91db6893f356ec4770868e514` |
| W05 | 620605 | 7413 | 50 | 97/101 | 3350 / 3429 | `b70edfa547c25fe2fec8a5c6b3705248ccd604081e27591d1a5f777c714a60a7` |
| W0i | 619950 | 7409 | 0 | 0/0 | 3350 / 3425 | `cae3c179cda1c916aab205c359a10875f9694deb6c56fb77c9abd8213e727776` |
| W0i_MF | 620712 | 7413 | 50 | 97/101 | 3350 / 3429 | `0d54b15701cee9d0e140a080b93f32ad06e67dd2a07a898af683be3e66418063` |
| Wi2 | 620601 | 7413 | 50 | 97/101 | 3350 / 3429 | `ccde183ef7fab29446e3308074eda5278a74da736a03c111d313accc5e506f00` |
| WK2 | 620605 | 7413 | 50 | 97/101 | 3350 / 3429 | `92c9956331c6b2670350d1622fd8c046dbce89faf466eca7294adde289bc02b6` |

### Estratto da W0i

Le parti coprono i byte da `function analyzeAlarmPatterns` fino a `</html>`, inclusi l’indentazione iniziale e il CRLF finale. I tagli precedono funzioni di primo livello. La concatenazione in ordine numerico misura **229.827 byte** e ha SHA-256 `4e489ebdcc4cd66a22a3c3acb2a44252879420a65effb1974cccf06479ca17d2`.

| File | Righe W0i incluse | Prima funzione | Byte |
|---|---:|---|---:|
| [_audit_script_tail_part1.txt](_audit_script_tail_part1.txt) | 3842–4209 | `analyzeAlarmPatterns` | 20198 |
| [_audit_script_tail_part2.txt](_audit_script_tail_part2.txt) | 4210–4759 | `renderSummary` | 44690 |
| [_audit_script_tail_part3.txt](_audit_script_tail_part3.txt) | 4760–5422 | `createAlarmNodeElement` | 41190 |
| [_audit_script_tail_part4.txt](_audit_script_tail_part4.txt) | 5423–6051 | `closeMenuModal` | 40333 |
| [_audit_script_tail_part5.txt](_audit_script_tail_part5.txt) | 6052–6785 | `buildReportHTML` | 42208 |
| [_audit_script_tail_part6.txt](_audit_script_tail_part6.txt) | 6786–7409 | `clearSearchInput` | 41208 |

### Allegato verificabile delle 690 differenze per blocchi di righe

Il JSON Brotli/Base64 descrive ogni sostituzione rispetto a W0i. Per ogni file, `[i,d,p,s,testo]` sostituisce `d` righe a partire dall’indice `i` (base zero, terminatori inclusi). Il nuovo blocco conserva `p` unità UTF-16 iniziali e `s` finali del vecchio, con `testo` fra i due. Le altre righe restano identiche.

Il lettore Node.js verifica i 13 file dalla root. `mostra = 'wk2'` stampa anche il diff esatto per WK2, con tab e terminatori visibili nel JSON.

```js
const fs = require('node:fs');
const { brotliDecompressSync } = require('node:zlib');
const leggi = file => fs.readFileSync(file, 'utf8');
const dir = 'tools/analyzers/';
const ref = leggi(dir + 'siemens-w0i.html').match(/[^\n]*\n|[^\n]+$/g);
const md = leggi('_audit_14_analyzers.md');
const b64 = md.match(/<!-- DELTA-INIZIO -->\s*~~~text\s*([\s\S]*?)\s*~~~/)[1];
const delta = JSON.parse(brotliDecompressSync(Buffer.from(b64, 'base64')));
const mostra = '';
for (const [id, blocchi] of Object.entries(delta)) {
  let cursore = 0;
  const righe = [];
  for (const [i, d, p, s, testo] of blocchi) {
    const prima = ref.slice(i, i + d).join('');
    const dopo = prima.slice(0, p) + testo + prima.slice(prima.length - s);
    if (id === mostra) console.log(JSON.stringify({ riga: i + 1, prima, dopo }));
    righe.push(...ref.slice(cursore, i), dopo);
    cursore = i + d;
  }
  const bytes = Buffer.from(righe.join('') + ref.slice(cursore).join(''));
  if (!bytes.equals(fs.readFileSync(dir + 'siemens-' + id + '.html'))) throw Error(id);
}
console.log(Object.keys(delta).length + ' ricostruzioni identiche su 13');
```

<!-- DELTA-INIZIO -->
~~~text
G3X1RBTzAVCEDHP/b/7MX21v6QdoDPG9kmxDyszhZX45zqfHybyPgc4RtgA1QnIlOd/Jav+W3ewLz397Tans53V6QYEODUB7
9mrTGgqC1sz8mWPJVXKVW03vv4y0Xyttjv6m1IpygnZTakMhqFUYFIZcC0sABAEsj6GLjr03meDhSJkM1UxcKQPU/mLamxPw
7/t1INN0MF+tRIIJzhKWJYNlmg42yYqlCSabapoMntM4Y4dzUYoJFmjTkPhVrdhGmLELS4tHIMETQYcZnAg9nZVR5bMZHDen
hI8VJR8sm+2RYX6wWb57JmbpnIldcybGz3LolM3M83wXzqgUomq3LHjCC5lRzARELuVZztkEpG0oZwGlyKA9Z5dSAVvPREpc
JyODFL9UKIVMljIxk4hDmyh2ZUZwTxRpUpQ8iWXQxmdQ5rzBHxE5T/I0p/+Cd8M8Elm6u2c2S5DhT87SLgvTq2R5794yyxJ2
nZlTCuk8Y9Isa4a0aJzrLlix25dmyG/JKRHb656JDBaxlBF6mnL6z3k/FFlbFSCXpmfoJTYQvlHiCSWDxtkQoZGxUnv1BAs4
/WP0fr5er9br9mS93qzX4dfx+9G59s301/ffPyurvDRf595a2Z0uPv7pVJ+t/doWv/9ZQkmaUKvwYkh/GKOtggUEaXXUL+pW
q6Oy4U49xVH2mcNKt0+bMQXvAg314wtKMD/0mcPgByVb5a9kbA6w4KU8PS4YPcrUDWKIZ9bx9ZZ6B6P1r2cMr3gT15HO+aM+
qhDlsUvh9e7gCjdnhxGkkf543ZXKh16o917ZuGyiflClej6ESH+LE1gPvn9fD+CkaFNSUmmqdqUfUJ9suJLd9CDDiEAr4yq3
reO6xx5UbCnZT1lHhlNz3ltKVniJTvqg2g8yqqswhyVnOO9DdMfF40ZltDY+uJYo3MatFrS2WecAjYxq77y+Aq9vmKW3EXhG
nqYJJblUuY4ZfV7C6Of7ybY35gxfaUwNZ34DZYKC9o9vcY/9hzs9heri85ePcFN9Wl5/hNEHGTUcpdk5f/z6OUpjhtrqF+2g
VQZ22qgEOq+PEloNf/XSBC2DhlbCAzl1Xo4p/R1vFVhnQW63Wh4dSNs4L6G3sB6we+H1IAG9t85jv4yR4PVegoJOhlDAn8QY
CaFvGhWCfpAicJaoba/ORPrePBVJ0VBeLfJyS/irVyE66HobHRD9vm8vzr9WF9AcFIjJNBX0qcWpHF5fI6N2sHoy8WGObt35
v/wCPxz/hNo2pm9VGK0H8/VAhp7TqAhePp7LCAsW/hQr3Eyj+9p1yp/LoEbEC5Cco5iyxb7SYgHD2+vl7+f4eQjfv5MLcXjB
4eeP1x+r5eWQy+YwhM8ybGT8trcAd2B49gaE3YhOoO6xf8rOL6rzFIdjhLlfL+7gfAPH8MraQ95o32DKl7pD3aXuUCuvOz22
q1+DFKfjQ/Tant+m83qvrTQKOq+MepBRQitlfCIEef0ra4b//A2N816HztlW2Rep3hKZV+PWa6BdpfFtBIYtSrO9ZWgbT1Vs
kxVLrW0EJmJy6l74A4EFrDZVTU7eSiiobgKpVsey9F+d3hq5VUa1w7Mm7FGiJ067PhycQg8tGFjhCvLJWoupCzjuzVV9BI4i
Yenk7taM52yyVyq8/+tIE1biMzTSt9PGyBDctMp6UL/iJHOAiXWtAq+MfMyDl0lqeis2IvS/HriygcG5lDtutVXt0j9567AA
FRrZqS93V5ejpffyebrz7jgil5o6Mq8wnv7ptB0N4RcYjse878KTrLfME1YIVYFi8lERYgY7TFYEm39VOM49XIae6mU5x959
ltNOmN9WVszYtrj53DtOqQmzWCyaTGkvqq49x2+nrX54122x0+/RmDFkVsKu0lKltidkyBPWfa0U85ATf2v1A3Tk17ZYDw66
bZWFYzvfGtfcQ1RPcbLCtHvawM7ZONk60+b82mBkVBOeptBKfz9PQ0Sxt9VDmo8M0cvmXtv95FG3ykP3NGHQxQlCt53geuB8
fZ4TjYVdrAdH10rzLagYtd2Hb7Lr1oN3y65T0kvbKPgFLjepfXMk1skrTzeInkePhCZFSoxfMCIyIjIiMiIyIjIiMiIyIjIi
MiLmgYiMiIyIjIiMiIwmZyJlg3pMpilWuxbUqFsMQeV7T8eC+EHtqW5hgr4S7QOZwsGaWpNvWs+/Rh9WQY0zqLm6qmcvAuHF
VkMj7X6YwDAe1FF9uZC00jy/KH9+W1vXx+FmunP+o2wOI93C4t0I8/B5B9zCAlrX9EdlY69XPxr19S/hX88X7WgY5XayjXYy
hBPQrc/9APRutB1TMSglYOQpXSwgyu1Fi65eetv22mCPk11vDOyMevowb9I4E2jQ39+1d4+gozqGSaNsVB7+7EPUu+fzrGM7
Pw8UovQR9rKbYJb6cgYG3fOElszvnib88iLPEwbe9bZV7cTsgxAvYYOO2tnJaiub+32+YmOG88knjaacrDNtoO29xH85SlPY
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
~~~
<!-- DELTA-FINE -->
