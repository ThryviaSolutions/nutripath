# NutriPath — Istruzioni di installazione e uso

NutriPath — Coaching & Clinical Platform è disponibile in due versioni con le
stesse funzioni: **installabile per Windows** e **web**. In entrambe, al primo
avvio crei tu il tuo account (nome utente e password scelti da te: non esistono
credenziali predefinite) e a ogni nuovo avvio ti vengono chiesti nome utente e
password. Lo studio parte vuoto, senza dati di esempio.

---

## 1. Versione installabile (Windows)

### Requisiti
- Windows 10 o 11 (64 bit).
- Un browser moderno (Edge, Chrome, Firefox): NutriPath si apre nel browser,
  ma gira interamente sul tuo PC.
- Permessi di amministratore solo per l'installazione in `C:\Programmi`
  (richiesta UAC una tantum). Per l'uso quotidiano non servono.
- Connessione internet facoltativa: serve solo per gli aggiornamenti
  automatici dell'app. Senza connessione NutriPath funziona offline.

### Installazione
1. Scarica `NutriPath-installazione.zip`.
2. Estrai lo zip in una cartella qualsiasi (tasto destro → *Estrai tutto*).
   Otterrai una cartella `NutriPath`.
3. Apri la cartella e fai doppio clic su **`Installa-in-Programmi.bat`**.
4. Windows chiede i permessi di amministratore (UAC): accetta.
5. Lo script copia tutto in `C:\Program Files\NutriPath` (in Windows italiano
   si vede come **`C:\Programmi\NutriPath`**), imposta i permessi di scrittura
   per gli utenti normali sulle sottocartelle `dati`, `backup`, `app` e `log`,
   e crea i collegamenti **NutriPath** sul Desktop e nel menu Start.
6. Al termine lo script ti propone di avviare subito NutriPath.

Se reinstalli o aggiorni il programma, rilancia lo script dalla nuova cartella
estratta: le cartelle `dati`, `backup`, `app` e `log` già presenti in
`C:\Programmi\NutriPath` **non vengono cancellate né sovrascritte**.

> Alternativa portable: puoi anche non installare. Tieni la cartella
> `NutriPath` dove vuoi (es. `C:\NutriPath` o una chiavetta) e avvia
> `NutriPath.exe` da lì: dati, backup, app e log restano nelle sottocartelle
> accanto all'exe.

### Primo avvio: SmartScreen e registrazione
- `NutriPath.exe` non è firmato digitalmente: al primo avvio Windows
  SmartScreen può mostrare l'avviso blu *"Windows ha protetto il PC"*.
  Clicca **Ulteriori informazioni** e poi **Esegui comunque**.
- Si apre il browser all'indirizzo locale `http://127.0.0.1:8765` con la
  schermata **Crea il tuo account**: nome professionista (facoltativo), nome
  utente scelto da te, password (minimo 8 caratteri) e conferma.
- Da quel momento, a ogni avvio NutriPath chiede **nome utente e password**.
  Non esiste recupero password: se la dimentichi potrai solo azzerare
  NutriPath perdendo i dati, oppure ripristinare un backup JSON esportato in
  precedenza. Conserva la password in un posto sicuro.
- Nome utente e password si cambiano in **Impostazioni e account**
  (serve la password attuale).

### Dove stanno i dati
```
C:\Programmi\NutriPath\
  NutriPath.exe              il programma
  Installa-in-Programmi.bat  installer
  LEGGIMI.txt / ISTRUZIONI-INSTALLAZIONE.md
  logo.png
  dati\
    nutripath-dati.json      TUTTI i dati: clienti, piani, misurazioni,
                             agenda, fatture e hash dell'account
  backup\
    nutripath-dati-AAAAMMGG-HHMMSS.json   copie automatiche datate
                             (almeno una al giorno, ultime 10)
  app\
    index.html               l'app, aggiornata automaticamente
    index-backup.html        versione precedente dell'app
    version.txt              commit GitHub dell'app installata
  log\
    nutripath.log            registro di avvio, aggiornamenti, errori
```
I dati stanno in **file**, non nel browser: cambiare browser non li perde.
Il browser ne conserva solo una copia di riserva. Se la cartella di
installazione non fosse scrivibile, l'exe ripiega su `%APPDATA%\NutriPath`
con la stessa struttura e lo scrive nel log.

### Aggiornamenti automatici
A ogni avvio l'exe controlla GitHub
(<https://github.com/sciascillo/nutripath>, repository pubblico, nessun token)
e se l'app è cambiata scarica la nuova `index.html` in `app\`. Accetta solo
versioni con salvataggio dati su file, così un aggiornamento non può mai
farti perdere i dati in cartella. Offline usa l'ultima copia in `app\` o
quella incorporata nell'exe. Si aggiorna l'app, non il binario
`NutriPath.exe`: per quello reinstalla dal nuovo zip.

### Backup, spostamento, disinstallazione
- **Backup completo:** copia l'intera cartella `C:\Programmi\NutriPath`
  (o almeno `dati\` e `backup\`) su un altro disco. In più, dall'app puoi
  esportare un backup JSON in **Impostazioni e account**.
- **Spostamento su un altro PC:** installa lo zip sul nuovo PC, poi copia la
  tua cartella `dati\` (e `backup\`) nella nuova installazione.
- **Disinstallazione:** elimina i collegamenti Desktop/menu Start e la
  cartella `C:\Programmi\NutriPath` (servono permessi di amministratore).
  Attenzione: così cancelli anche i dati, fai prima una copia di `dati\`.

---

## 2. Versione web

### Accesso
Apri **<https://sciascillo.github.io/nutripath/>** nel browser. Non serve
installare nulla. Puoi salvare la pagina tra i preferiti o come app dal menu
del browser.

### Primo avvio e accesso
- Alla prima apertura trovi **Crea il tuo account**: scegli nome utente e
  password (minimo 8 caratteri), come nella versione installabile.
- A ogni nuova sessione NutriPath chiede nome utente e password.
- Non esiste recupero password: se la dimentichi, l'unica strada è azzerare
  i dati del sito nel browser e ricominciare, oppure importare un backup
  JSON esportato in precedenza.

### Dove stanno i dati (importante)
Nella versione web i dati stanno **solo nella memoria locale di quel browser,
su quel dispositivo** (`localStorage`):
- cambiando browser o dispositivo trovi uno studio vuoto;
- cancellando i dati di navigazione del sito perdi archivio e account;
- nessun dato cliente viene inviato a server: la pagina è statica.

Per proteggerti e spostare i dati usa regolarmente
**Impostazioni e account → Esporta backup JSON** e, dove serve,
**Importa backup JSON**. Il backup JSON della versione web si importa anche
nella versione installabile e viceversa.

---

## 3. Differenze tra le due versioni

| | Installabile (Windows) | Web |
|---|---|---|
| Avvio | Collegamento Desktop / menu Start | Link nel browser |
| Dati | File `dati\nutripath-dati.json` in `C:\Programmi\NutriPath` | Memoria locale del browser |
| Backup automatici | Sì, datati in `backup\` (ultime 10) | No: esporta tu il JSON |
| Aggiornamenti app | Automatici da GitHub a ogni avvio | Sempre l'ultima versione pubblicata |
| Offline | Sì | Solo se il browser ha la pagina in cache |
| Account | Registrazione al primo avvio, login a ogni avvio | Uguale |
| Funzioni | Complete | Complete, identiche |

**Consiglio:** usa la versione installabile per il lavoro quotidiano con i
clienti (dati in file e backup automatici) e la web per consultazioni rapide
o prove, ricordando che i dati web restano in quel browser.

## 4. Funzioni principali
Dashboard con onboarding, cartelle cliente con autocompilazione da codice
fiscale, **misurazioni corporee** complete (peso, BMI, massa grassa/magra,
circonferenze, storico, grafici, confronto prima/ultima), editor piani con
giornate multiple, alternative, gruppi, modelli, suggeritore e Bilancia
Smart, database alimenti, calcoli e formule, fasi del percorso, moduli,
report e foto progressi, agenda, libreria, registro fatture locale, stampa e
PDF, tema chiaro/scuro, export/import JSON.

## 5. Privacy
NutriPath è locale: account (solo hash), clienti e dati restano sul tuo
dispositivo. L'unica connessione in uscita della versione installabile è il
controllo aggiornamenti su GitHub, che scarica solo il codice dell'app e non
invia dati. La versione web scarica la pagina statica da GitHub Pages.
