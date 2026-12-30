# NutriPath DEMO — Coaching & Clinical Platform

Piattaforma per nutrizionisti sportivi: cartelle cliente, misurazioni
corporee, piani alimentari, calcoli, agenda, report e fatturazione locale.

## ▶ NutriPath DEMO (versione web, senza login)

**[https://sciascillo.github.io/nutripath/](https://sciascillo.github.io/nutripath/)**

La versione web è una **DEMO**: si apre subito, **senza login e senza
registrazione**, con clienti e dati di esempio completamente fittizi per
esplorare tutte le funzioni. I dati della DEMO restano solo nella memoria
locale di quel browser e **non va usata per clienti reali**. Da
*Impostazioni DEMO* puoi ripristinare i dati di esempio in qualsiasi momento.

## 💻 NutriPath installabile (Windows) — la versione vera

Scarica **[NutriPath-Setup.exe](NutriPath-Setup.exe)** e fai doppio clic:
l'installer chiede i permessi di amministratore (UAC) e installa NutriPath
in `C:\Programmi\NutriPath` con collegamenti su Desktop e menu Start e
disinstallazione da *Impostazioni Windows*.

Al primo avvio **crei tu il tuo account** (nome utente e password scelti da
te); a ogni avvio ti verranno chiesti. I dati stanno in file
(`dati\nutripath-dati.json`) con backup automatici datati in `backup\`, e
l'app si aggiorna da sola da questa repository a ogni avvio. Reinstallando
o aggiornando, dati e backup esistenti vengono conservati.

In alternativa resta disponibile lo zip
**[NutriPath-installazione.zip](NutriPath-installazione.zip)** (cartella
portable con `Installa-in-Programmi.bat`).

Istruzioni complete per entrambe le versioni:
**[ISTRUZIONI-INSTALLAZIONE.md](ISTRUZIONI-INSTALLAZIONE.md)**

## Funzioni

- **Dashboard** con agenda, follow-up e scadenze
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
- **Installabile**: registrazione al primo avvio, login a ogni avvio, dati
  in file con backup automatici, export/import JSON, reset di fabbrica
- **Web DEMO**: nessun login, dati di esempio fittizi solo nel browser,
  ripristino dati demo da Impostazioni

## Contenuto della repository

- `index.html` — l'applicazione completa in un unico file (versione web DEMO
  e sorgente degli aggiornamenti automatici della versione installabile)
- `NutriPath-Setup.exe` — installer Windows (modo principale di installazione)
- `NutriPath-installazione.zip` — pacchetto alternativo portable/installabile
- `logo.png` — logo NutriPath
- `ISTRUZIONI-INSTALLAZIONE.md` — istruzioni versione installabile e web DEMO
