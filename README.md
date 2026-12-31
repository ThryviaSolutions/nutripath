<p align="center">
  <img src="logo.png" alt="NutriPath — Coaching &amp; Clinical Platform" width="620">
</p>

<h1 align="center">NutriPath DEMO — Coaching &amp; Clinical Platform</h1>

<p align="center">
  <strong>Italiano</strong> · <a href="#english">English</a><br>
  <a href="https://thryviasolutions.github.io/nutripath/"><strong>▶ Apri la DEMO web / Open the web DEMO</strong></a> ·
  <a href="NutriPath-Setup.exe"><strong>💻 Scarica NutriPath-Setup.exe / Download the installer</strong></a>
</p>

<p align="center">
  <img src="social-preview.png" alt="NutriPath DEMO" width="760">
</p>

---

## Italiano

**NutriPath** è una piattaforma per nutrizionisti sportivi e professionisti della nutrizione: raccoglie in un unico posto cartelle cliente, misurazioni corporee, piani alimentari, calcoli energetici, percorso e fasi, moduli, report, agenda, libreria e fatturazione locale. L'interfaccia è disponibile in **italiano e inglese** (selettore IT/EN dentro l'app, scelta salvata).

### ▶ NutriPath DEMO (versione web, senza login)

**[https://thryviasolutions.github.io/nutripath/](https://thryviasolutions.github.io/nutripath/)**

La versione web è una **DEMO**: si apre subito, **senza login e senza registrazione**, con clienti e dati di esempio completamente fittizi per esplorare tutte le funzioni. I dati della DEMO restano solo nella memoria locale di quel browser e **non va usata per clienti reali**. Da *Impostazioni DEMO* puoi ripristinare i dati di esempio in qualsiasi momento.

### 💻 NutriPath installabile (Windows) — la versione vera

Scarica **[NutriPath-Setup.exe](NutriPath-Setup.exe)** e fai doppio clic: l'installer chiede i permessi di amministratore (UAC) e installa NutriPath in `C:\Programmi\NutriPath` con collegamenti su Desktop e menu Start e disinstallazione da *Impostazioni Windows*.

Al primo avvio **crei tu il tuo account** (nome utente e password scelti da te); a ogni avvio ti verranno chiesti. Lo studio parte vuoto, senza dati di esempio. I dati stanno in file (`dati\nutripath-dati.json`) con backup automatici datati in `backup\`, e l'app si aggiorna da sola da questa repository a ogni avvio. Reinstallando o aggiornando, dati e backup esistenti vengono conservati.

In alternativa resta disponibile lo zip **[NutriPath-installazione.zip](NutriPath-installazione.zip)** (cartella portable con `Installa-in-Programmi.bat`).

Istruzioni complete per entrambe le versioni: **[ISTRUZIONI-INSTALLAZIONE.md](ISTRUZIONI-INSTALLAZIONE.md)**

### Cosa fa NutriPath

- **Dashboard** con agenda del giorno, follow-up e scadenze
- **Clienti**: anagrafica con autocompilazione da codice fiscale (data e luogo di nascita, sesso, età, validazione e generazione del codice), obiettivo, allergie, esclusioni, file, appuntamenti e fatture collegate; il nuovo cliente viene creato solo premendo **Salva cliente** (con messaggio «Cliente salvato con successo»), le modifiche con **Salva modifiche**
- **Misurazioni corporee** per cliente: peso, altezza, BMI automatico, massa grassa/magra, acqua, circonferenze complete, pliche, pressione e frequenza facoltative; storico per data, grafici peso/BF/vita, confronto prima/ultima rilevazione e variazioni
- **Piani alimentari**: giornate multiple indipendenti (allenamento, riposo, turni; una nuova giornata nasce vuota), copia alimenti tra pasti e giornate, alternative nominate per ogni pasto a schede (quella attiva conta nei totali), gruppi e pasti ricorrenti, modelli, suggeritore e Bilancia Smart verso obiettivo kcal/macro
- **Alimenti**: database locale con ricerca, alimenti personalizzati e segnalazione automatica delle esclusioni del cliente
- **Calcoli**: BMR (Mifflin-St Jeor, Harris-Benedict, Katch-McArdle, Cunningham), TDEE, composizione corporea, attività e disponibilità energetica
- **Fasi e percorso**, **moduli** compilati in studio, **report** con grafici e foto progressi, **agenda** locale, **libreria**, **fatture** locali con stampa, **stampa/PDF** dei piani, tema chiaro/scuro, interfaccia **italiano/inglese**
- **Installabile**: registrazione al primo avvio, login a ogni avvio, dati in file con backup automatici, export/import JSON, reset di fabbrica
- **Web DEMO**: nessun login, dati di esempio fittizi solo nel browser, ripristino dati demo da Impostazioni

### Contenuto della repository

- `index.html` — l'applicazione completa in un unico file (versione web DEMO e sorgente degli aggiornamenti automatici della versione installabile), con anteprima social Open Graph/Twitter
- `NutriPath-Setup.exe` — installer Windows (modo principale di installazione)
- `NutriPath-installazione.zip` — pacchetto alternativo portable/installabile
- `logo.png` — logo NutriPath
- `social-preview.png` — immagine di anteprima 1280×640 per link e GitHub
- `ISTRUZIONI-INSTALLAZIONE.md` — istruzioni versione installabile e web DEMO

---

## English

**NutriPath** is a platform for sports nutritionists and nutrition professionals: it brings client records, body measurements, meal plans, energy calculations, phases and pathways, forms, reports, scheduling, a document library and local invoicing together in one place. The interface is available in **Italian and English** (IT/EN selector inside the app, your choice is saved).

### ▶ NutriPath DEMO (web version, no login)

**[https://thryviasolutions.github.io/nutripath/](https://thryviasolutions.github.io/nutripath/)**

The web version is a **DEMO**: it opens immediately, **with no login and no registration**, with completely fictional sample clients and data so you can explore every feature. DEMO data stays only in that browser's local storage and **must not be used for real clients**. You can restore the sample data at any time from *DEMO Settings*.

### 💻 NutriPath installable (Windows) — the real version

Download **[NutriPath-Setup.exe](NutriPath-Setup.exe)** and double-click it: the installer asks for administrator permission (UAC) and installs NutriPath in `C:\Programmi\NutriPath` with Desktop and Start menu shortcuts and uninstallation from *Windows Settings*.

On first launch **you create your own account** (username and password of your choice); you will be asked for them at every launch. The practice starts empty, with no sample data. Data is stored in files (`dati\nutripath-dati.json`) with dated automatic backups in `backup\`, and the app updates itself from this repository at every launch. Reinstalling or updating preserves existing data and backups.

A zip alternative is also available: **[NutriPath-installazione.zip](NutriPath-installazione.zip)** (portable folder with `Installa-in-Programmi.bat`).

Full instructions for both versions (in Italian): **[ISTRUZIONI-INSTALLAZIONE.md](ISTRUZIONI-INSTALLAZIONE.md)**

### What NutriPath does

- **Dashboard** with today's schedule, follow-ups and deadlines
- **Clients**: records with Italian tax-code (codice fiscale) auto-fill (date and place of birth, sex, age, validation and code generation), goals, allergies, exclusions, files, linked appointments and invoices; a new client is created only when you press **Save client** (with a “Client saved successfully” message), edits with **Save changes**
- **Body measurements** per client: weight, height, automatic BMI, fat/lean mass, body water, full circumferences, skinfolds, optional blood pressure and heart rate; dated history, weight/body-fat/waist charts, first-vs-last comparison and changes
- **Meal plans**: independent day types (training, rest, shifts; a new day starts empty), copy foods between meals and days, named alternatives for every meal as tabs (the active one counts in the totals), recurring groups and meals, templates, a suggester and Smart Scale towards kcal/macro targets
- **Foods**: local database with search, custom foods and automatic flagging of each client's exclusions
- **Calculations**: BMR (Mifflin-St Jeor, Harris-Benedict, Katch-McArdle, Cunningham), TDEE, body composition, activity and energy availability
- **Phases and pathway**, in-practice **forms**, **reports** with charts and progress photos, local **schedule**, **library**, local **invoices** with printing, plan **print/PDF**, light/dark theme, **Italian/English** interface
- **Installable**: first-launch registration, login at every launch, file data with automatic backups, JSON export/import, factory reset
- **Web DEMO**: no login, fictional sample data in the browser only, demo data reset from Settings

### Repository contents

- `index.html` — the complete application in a single file (web DEMO and source of the installable version's automatic updates), with Open Graph/Twitter social preview metadata
- `NutriPath-Setup.exe` — Windows installer (main installation method)
- `NutriPath-installazione.zip` — alternative portable/installable package
- `logo.png` — NutriPath logo
- `social-preview.png` — 1280×640 preview image for links and GitHub
- `ISTRUZIONI-INSTALLAZIONE.md` — installable and web DEMO instructions
