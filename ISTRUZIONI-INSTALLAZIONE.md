# NutriPath — Istruzioni di installazione e uso

NutriPath — Coaching & Clinical Platform è disponibile in due versioni:

- **Versione installabile per Windows**: la versione vera, per lavorare con
  i clienti. Registrazione al primo avvio, login a ogni avvio, dati in file
  in `C:\Programmi\NutriPath\dati` con backup automatici.
- **Versione web DEMO**: https://thryviasolutions.github.io/nutripath/ — si apre
  subito **senza login**, con dati di esempio fittizi salvati solo in quel
  browser. Serve a provare l'app: **non usarla per clienti reali**.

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

### Installazione con NutriPath-Setup.exe (modo principale)
1. Scarica **`NutriPath-Setup.exe`**.
2. Fai doppio clic sul file.
3. Windows chiede i permessi di amministratore (UAC): accetta. Se compare
   l'avviso blu di SmartScreen (*"Windows ha protetto il PC"*, perché il
   programma non è firmato digitalmente), clicca **Ulteriori informazioni**
   e poi **Esegui comunque**.
4. L'installer copia tutto in `C:\Program Files\NutriPath` (in Windows
   italiano si vede come **`C:\Programmi\NutriPath`**), imposta i permessi
   di scrittura per gli utenti normali sulle sottocartelle `dati`, `backup`,
   `app` e `log`, crea i collegamenti **NutriPath** sul Desktop e nel menu
   Start e registra la disinstallazione in *Impostazioni Windows*.
5. A fine installazione ti propone di avviare subito NutriPath.

Se reinstalli o aggiorni con un nuovo `NutriPath-Setup.exe`, le cartelle
`dati` e `backup` già presenti **non vengono cancellate né sovrascritte**:
account, clienti e backup restano quelli di prima.

> Alternativa zip: scarica `NutriPath-installazione.zip`, estrailo e lancia
> `Installa-in-Programmi.bat` dalla cartella `NutriPath`, oppure tieni la
> cartella dove vuoi (portable) e avvia `NutriPath.exe` da lì: dati, backup,
> app e log restano nelle sottocartelle accanto all'exe.

### Primo avvio: registrazione e login
- Si apre il browser all'indirizzo locale `http://127.0.0.1:8765` con la
  schermata **Crea il tuo account**: nome professionista (facoltativo), nome
  utente scelto da te, password (minimo 8 caratteri) e conferma. Non
  esistono credenziali predefinite e lo studio parte vuoto, senza dati di
  esempio.
- Da quel momento, a ogni avvio NutriPath chiede **nome utente e password**.
  Non esiste recupero password: se la dimentichi potrai solo azzerare
  NutriPath perdendo i dati, oppure ripristinare un backup JSON esportato in
  precedenza. Conserva la password in un posto sicuro.
- Nome utente e password si cambiano in **Impostazioni e account**
  (serve la password attuale). Vengono conservati solo come hash.

### Dove stanno i dati
```
C:\Programmi\NutriPath\
  NutriPath.exe              il programma
  NutriPath-Setup.exe        installer/disinstallatore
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
(<https://github.com/ThryviaSolutions/nutripath>, repository pubblico, nessun token)
e se l'app è cambiata scarica la nuova `index.html` in `app\`. Accetta solo
versioni con salvataggio dati su file, così un aggiornamento non può mai
farti perdere i dati in cartella. Offline usa l'ultima copia in `app\` o
quella incorporata nell'exe. Si aggiorna l'app, non il binario
`NutriPath.exe`: per quello reinstalla dal nuovo `NutriPath-Setup.exe`
(dati e backup vengono conservati).

### Backup, spostamento, disinstallazione
- **Backup completo:** copia l'intera cartella `C:\Programmi\NutriPath`
  (o almeno `dati\` e `backup\`) su un altro disco. In più, dall'app puoi
  esportare un backup JSON in **Impostazioni e account**.
- **Spostamento su un altro PC:** installa con `NutriPath-Setup.exe` sul
  nuovo PC, poi copia la tua cartella `dati\` (e `backup\`) nella nuova
  installazione.
- **Disinstallazione:** *Impostazioni Windows → App → NutriPath →
  Disinstalla* (oppure lancia `NutriPath-Setup.exe --uninstall` dalla
  cartella di installazione). Ti chiede se **conservare dati e backup**
  (scelta predefinita, consigliata: restano in `C:\Programmi\NutriPath\dati`
  e `backup` per una futura reinstallazione) o rimuoverli del tutto.

---

## 2. Versione web DEMO (senza login)

### Accesso
Apri **<https://thryviasolutions.github.io/nutripath/>** nel browser. Non serve
installare nulla, **non serve registrarsi e non c'è nessun login**: entri
subito nella Dashboard della **DEMO**, riconoscibile dal badge **DEMO** e
dal banner giallo presente in ogni schermata, nelle stampe e nelle fatture.

### Dati di esempio
La DEMO parte con due clienti fittizi (Giulia Esempio e Marco Esempio, con
misurazioni corporee storiche), un piano alimentare di esempio, appuntamenti
e una fattura di esempio non valida: servono a esplorare cartelle,
misurazioni, piani, report e stampa. Puoi modificare tutto e, quando vuoi
ricominciare da capo, **Impostazioni DEMO → Ripristina dati demo** ricarica
i dati di esempio iniziali.

### Dove stanno i dati della DEMO (importante)
Solo nella **memoria locale di quel browser, su quel dispositivo**, in una
chiave separata dedicata alla DEMO:
- cambiando browser o dispositivo trovi una DEMO nuova;
- cancellando i dati di navigazione del sito perdi le tue prove;
- nessun dato viene inviato a server: la pagina è statica;
- **non inserire clienti reali**: non c'è login, non ci sono backup
  automatici e i dati possono sparire.

L'export JSON della DEMO si chiama `nutripath-DEMO-backup-….json` per non
confonderlo con i backup veri.

---

## 3. Differenze tra le due versioni

| | Installabile (Windows) | Web DEMO |
|---|---|---|
| Avvio | Collegamento Desktop / menu Start | Link nel browser |
| Login | Registrazione al primo avvio, login a ogni avvio | **Nessun login** |
| Dati iniziali | Studio vuoto, nessun dato di esempio | Clienti e dati di esempio fittizi |
| Dati | File `dati\nutripath-dati.json` in `C:\Programmi\NutriPath` | Memoria locale del browser (chiave DEMO) |
| Backup automatici | Sì, datati in `backup\` (ultime 10) | No: ripristina dati demo o esporta JSON |
| Aggiornamenti app | Automatici da GitHub a ogni avvio | Sempre l'ultima versione pubblicata |
| Offline | Sì | Solo se il browser ha la pagina in cache |
| Uso | **Lavoro vero con i clienti** | **Solo prove e dimostrazione** |

**Consiglio:** usa la versione installabile per il lavoro quotidiano e la
web DEMO per mostrare NutriPath o fare prove senza toccare i dati veri.

## 4. Funzioni principali
Dashboard, cartelle cliente con autocompilazione da codice fiscale (il nuovo
cliente viene creato solo premendo **Salva cliente** in fondo alla scheda, con
messaggio «Cliente salvato con successo»; annullando non resta nessun cliente
vuoto, e le modifiche a un cliente esistente si confermano con **Salva
modifiche**),
**misurazioni corporee** complete (peso, BMI, massa grassa/magra,
circonferenze, storico, grafici, confronto prima/ultima), editor piani con
giornate multiple indipendenti (nuova giornata vuota), copia alimenti tra pasti/giornate, alternative nominate per ogni pasto, gruppi, modelli, suggeritore e Bilancia
Smart, database alimenti, calcoli e formule, fasi del percorso, moduli,
report e foto progressi, agenda, libreria, registro fatture locale, stampa e
PDF, tema chiaro/scuro, interfaccia in italiano o inglese (selettore IT/EN in alto, nella barra laterale e in Impostazioni; la scelta viene salvata e non modifica i dati), export/import JSON.

## 5. Lingua interfaccia (italiano / inglese)
NutriPath parte in italiano. Con il selettore **Lingua / Language** (schermata di accesso, barra laterale/topbar e Impostazioni) puoi passare all'inglese in qualsiasi momento: navigazione, viste, form, messaggi e stampe cambiano lingua, la scelta resta salvata su quel dispositivo/browser e i tuoi dati non vengono modificati.

## 6. Privacy
NutriPath è locale: account (solo hash, solo versione installabile), clienti
e dati restano sul tuo dispositivo. L'unica connessione in uscita della
versione installabile è il controllo aggiornamenti su GitHub, che scarica
solo il codice dell'app e non invia dati. La versione web DEMO scarica la
pagina statica da GitHub Pages e non invia nulla.
