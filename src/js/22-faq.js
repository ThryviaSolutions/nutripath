/* ============ funzioni e FAQ ============ */
function viewFaq(){
  var items=(NP_DEMO?[
    ["Questa è la versione DEMO","Sì: la versione web di NutriPath è una DEMO con clienti e dati di esempio fittizi salvati solo in questo browser. Non usarla per clienti reali. La versione vera è quella installabile per Windows: dati in file nella cartella di installazione con backup automatici. Da Impostazioni DEMO puoi ripristinare i dati di esempio in qualsiasi momento."]
  ]:[]).concat([
    ["Come inizio?","Crea il primo cliente dalla Dashboard o da Clienti: compila la scheda e premi “Salva cliente” (finché non salvi, nessun cliente viene creato; il messaggio “Cliente salvato con successo” conferma il salvataggio). Registra le misurazioni corporee nella sua cartella e costruisci il piano da Piani alimentari. Non ci sono dati di esempio: lo studio parte vuoto."],
    ["Dove stanno i miei dati?","Versione installabile (exe): nel file dati/nutripath-dati.json dentro la cartella di installazione di NutriPath, con backup automatici datati in backup/. Versione web: nella memoria locale di quel browser, su quel dispositivo. In entrambi i casi nessun dato cliente viene inviato online; fai comunque backup JSON regolari da Impostazioni."],
    ["Misurazioni corporee","Nella cartella di ogni cliente trovi la sezione Misurazioni corporee: peso, altezza, BMI automatico, massa grassa e magra, acqua, circonferenze complete, pliche, pressione e frequenza facoltative. Storico per data, grafico peso/BF/vita, confronto prima/ultima rilevazione e variazioni. L'ultima rilevazione aggiorna peso, BF% e altezza usati nei calcoli."],
    ["Piani, giornate, gruppo-pasto e Bilancia Smart","Ogni giornata del piano è indipendente: modificarla non tocca le altre e una nuova giornata nasce vuota. Ogni pasto è un unico gruppo: il primo alimento lo crea e gli altri lo seguono. Sotto “Può sostituire con” il nutrizionista può inserire combinazioni alternative complete, anche con più alimenti; sono tutte visibili nella scheda e riportate per intero in stampa/PDF, così il cliente può leggerle e scegliere. Il programma non registra né privilegia la scelta; i totali giornalieri sono mostrati come intervallo a seconda delle combinazioni."],
    ["Calcoli, fasi e moduli","Calcoli e formule coprono metabolismo basale (Mifflin-St Jeor, Harris-Benedict, Katch-McArdle, Cunningham), TDEE, composizione corporea e attività. Fasi e percorso pianifica periodi con bilancio energetico; i Moduli raccolgono check e diari compilati insieme al cliente, con grafici nel Report."],
    ["Agenda, fatture e libreria","Agenda locale degli appuntamenti, registro fatture locale con voci, IVA, stato e stampa, libreria di documenti e modelli. Nessuna sincronizzazione esterna e nessun invio automatico."],
    ["Stampa e PDF","Da Stampa e PDF scegli piano, orientamento e impaginazione, poi Stampa / salva PDF. Il report del cliente include misurazioni e progressi."],
    ["Backup, spostamento, reset","Esporta backup JSON da Impostazioni per spostare o proteggere i dati; Importa li ripristina. Nella versione installabile puoi anche copiare l'intera cartella di installazione. Il reset di fabbrica, in Impostazioni, cancella tutti i dati."]
  ]);
  return '<div class="pagehead"><div><h1>Guida e FAQ</h1><p class="muted">Come funziona NutriPath, in breve.</p></div></div>'
    +items.map(function(it){
      return '<details class="faq"><summary>'+esc(it[0])+'</summary><p class="small" style="margin-top:8px">'+esc(it[1])+'</p></details>';
    }).join("")
    +'<div class="card"><h2>Backup e ripristino</h2><div class="row">'
    +'<button class="btn" onclick="exportJSON()">Esporta backup JSON</button>'
    +'<button class="btn soft" onclick="document.getElementById(\'importfile\').click()">Importa backup JSON</button></div></div>';
}
