# NutriPath

**Coaching & Clinical Platform** — piattaforma locale per nutrizionisti sportivi:
cartelle cliente, misurazioni corporee, piani alimentari, calcoli, agenda,
report e fatturazione locale. Nessun dato cliente viene inviato online.

## ▶ Apri NutriPath (versione web)

**[https://sciascillo.github.io/nutripath/](https://sciascillo.github.io/nutripath/)**

Al primo avvio crei il tuo account (nome utente e password scelti da te);
a ogni accesso ti verranno chiesti. Nella versione web i dati restano nella
memoria locale di quel browser: esporta regolarmente il backup JSON da
*Impostazioni e account*.

## 💻 Versione installabile (Windows)

Scarica **[NutriPath-installazione.zip](NutriPath-installazione.zip)**, estrailo e lancia
**`Installa-in-Programmi.bat`**: installa NutriPath in
`C:\Programmi\NutriPath` con collegamenti Desktop e menu Start.
I dati stanno in file (`dati\nutripath-dati.json`) con backup automatici
datati in `backup\`, e l'app si aggiorna da sola da questa repository
a ogni avvio.

Istruzioni complete per entrambe le versioni:
**[ISTRUZIONI-INSTALLAZIONE.md](ISTRUZIONI-INSTALLAZIONE.md)**

## Funzioni

- **Dashboard** con onboarding guidato e studio vuoto al primo avvio
- **Clienti**: anagrafica con autocompilazione da codice fiscale, obiettivo,
  allergie, esclusioni, file, appuntamenti e fatture collegate
- **Misurazioni corporee** per cliente: peso, altezza, BMI automatico, massa
  grassa/magra, acqua, circonferenze complete, pliche, pressione e frequenza
  facoltative; storico per data, grafici peso/BF/vita, confronto
  prima/ultima rilevazione e variazioni
- **Piani alimentari**: giornate multiple (allenamento, riposo, turni),
  alternative a ogni livello, gruppi e pasti ricorrenti, modelli,
  suggeritore e Bilancia Smart verso obiettivo kcal/macro
- **Alimenti**: database locale con ricerca, alimenti personalizzati e
  segnalazione automatica delle esclusioni del cliente
- **Calcoli**: BMR (Mifflin-St Jeor, Harris-Benedict, Katch-McArdle,
  Cunningham), TDEE, composizione corporea, attività e disponibilità energetica
- **Fasi e percorso**, **moduli** compilati in studio, **report** con grafici
  e foto progressi, **agenda** locale, **libreria**, **fatture** locali con
  stampa, **stampa/PDF** dei piani, tema chiaro/scuro
- **Account locale**: registrazione al primo avvio, login a ogni avvio,
  cambio nome utente/password, export/import backup JSON, reset di fabbrica

## Contenuto della repository

- `index.html` — l'applicazione completa in un unico file (versione web e
  sorgente degli aggiornamenti automatici della versione installabile)
- `logo.png` — logo NutriPath
- `ISTRUZIONI-INSTALLAZIONE.md` — istruzioni versione installabile e web
- `NutriPath-installazione.zip` — pacchetto installabile Windows (exe con logo, installer per C:\Programmi\NutriPath, cartelle dati/backup/app/log)
