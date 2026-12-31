# NutriPath — struttura dei dati

## Principio

I dati reali restano sul PC del nutrizionista, dentro la directory di
installazione:

```text
NutriPath/
  NutriPath.exe
  app/
    index.html
    logo.png
  dati/
    nutripath-dati.json
  backup/
    nutripath-dati-AAAAMMGG-HHMMSS.json
  log/
    nutripath.log
```

L'eseguibile ascolta solo su `127.0.0.1`: non espone il programma alla rete
locale né a Internet. Il browser è solo l'interfaccia; la fonte principale è
il file JSON in `dati/`.

## Formato del file

```json
{
  "format": "nutripath-data",
  "version": 2,
  "schemaVersion": 2,
  "savedAt": "2026-12-30T22:45:00.000Z",
  "revision": "sha256-del-contenuto",
  "state": {
    "schemaVersion": 2,
    "meta": { "createdAt": "...", "updatedAt": "..." },
    "theme": "light",
    "studio": {},
    "clients": [],
    "foods": [],
    "plans": [],
    "mealTemplates": [],
    "groups": [],
    "appointments": [],
    "apptTypes": [],
    "phases": [],
    "modules": [],
    "responses": [],
    "measurements": [],
    "photos": [],
    "library": [],
    "invoices": [],
    "printSettings": {}
  },
  "auth": {
    "u": "hash-del-nome-utente",
    "p": "hash-della-password",
    "name": "Nome professionista",
    "createdAt": "..."
  }
}
```

`version` è la versione del contenitore usato dal bridge locale;
`schemaVersion` è la versione dello stato applicativo. Tenerle separate
permette di cambiare il trasporto senza riscrivere i dati clinici, e viceversa.

## Relazioni principali

- `measurements[].clientId`, `plans[].clientId`, `appointments[].clientId`,
  `phases[].clientId`, `photos[].clientId` e `invoices[].clientId`
  collegano i record al cliente.
- Gli alimenti nei piani usano `foodId`; i valori nutrizionali restano nel
  record di `foods`, così correggere un alimento aggiorna i totali.
- Un piano contiene `days[]`; ogni giornata contiene `meals[]`. Ogni pasto è
  un unico gruppo: `items[]` contiene i suoi alimenti e ogni elemento di
  `altMeals[]` è una combinazione “può sostituire con”, con i propri
  `items[]` anche di più alimenti. Non esistono Opzione A/B, gruppi per
  singolo alimento né una scelta del cliente registrata.
- Gli `id` sono stabili e non vanno riusati per record diversi.

## Migrazioni

Le migrazioni stanno in `src/js/04-state-schema.js`, sono ordinate e devono
essere idempotenti: eseguirle due volte non deve cambiare il risultato.

La migrazione v1 → v2 aggiunge `schemaVersion` e `meta`, normalizza le
raccolte e conserva i campi sconosciuti. Non rinomina né elimina dati.

## Salvataggio sicuro

A ogni salvataggio l'eseguibile:

1. verifica formato, versione e tipo delle raccolte;
2. controlla la revisione letta dal browser, per non sovrascrivere modifiche
   fatte in un'altra finestra;
3. copia il file precedente in `backup/` secondo la politica di rotazione;
4. scrive in un file temporaneo nella stessa cartella;
5. sincronizza e rinomina il temporaneo sul file principale.

Se il file principale è illeggibile, l'eseguibile lo mette in quarantena in
`log/` e ripristina il backup valido più recente, invece di partire da zero.

## Limiti da affrontare nella versione definitiva

- Il JSON locale non è cifrato: la protezione dipende dall'account Windows e
  dai permessi della cartella. L'installazione consigliata è per utente, non
  in `C:\Programmi` con permessi di scrittura per tutti.
- L'hash password attuale è ereditato dalla versione precedente e va
  sostituito con un algoritmo lento con salt casuale per utente.
- Foto e allegati incorporati in base64 fanno crescere il JSON. In una fase
  successiva conviene spostarli in `dati/allegati/` e conservare nel JSON solo
  riferimenti e metadati.
- Un backup nella stessa cartella protegge da errori del programma, non da
  guasto o furto del PC: serve anche una copia esterna periodica.
