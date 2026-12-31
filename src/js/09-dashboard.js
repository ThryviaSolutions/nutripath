/* ============ guida rapida ============ */
function viewHome(){return viewDashboard()}
/* ============ dashboard ============ */
function viewDashboard(){
  var t=todayISO();
  var todayAppts=S.appointments.filter(function(a){return a.date===t}).sort(function(a,b){return a.time<b.time?-1:1});
  var upcoming=S.appointments.filter(function(a){return a.date>t}).sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1}).slice(0,5);
  var expiring=S.clients.filter(function(c){return c.programEnd&&c.programEnd<=addDays(t,30)}).sort(function(a,b){return a.programEnd<b.programEnd?-1:1});
  var follow=S.clients.filter(function(c){return c.followUp&&c.followUp<=addDays(t,7)}).sort(function(a,b){return a.followUp<b.followUp?-1:1});
  var unpaid=S.invoices.filter(function(i){return i.status==="emessa"});
  var unpaidTot=unpaid.reduce(function(s,i){return s+invoiceTotal(i)},0);
  var h='<div class="pagehead"><div><h1>Dashboard</h1><p class="muted">'+fmtDate(t)+" · "+S.clients.length+" clienti · "+S.plans.filter(function(p){return !p.isTemplate}).length+" piani attivi · "+S.foods.length+' alimenti in database</p></div>'
    +'<div class="row"><button class="btn" onclick="addClient()">Nuovo cliente</button><button class="btn soft" onclick="go(\'agenda\')">Agenda</button></div></div>';
  if(!S.clients.length){
    h+='<section class="hero"><div class="logocard hero-logo"><img data-logo alt="NutriPath"></div>'
      +'<h1>Benvenuto in NutriPath'+(NP_DEMO?" DEMO":"")+'</h1><p>Il tuo studio è vuoto e pronto: crea il primo cliente, registra le misurazioni corporee e costruisci il primo piano alimentare. Nessun dato di esempio, solo il tuo lavoro.</p>'
      +'<div class="row"><button class="btn" onclick="addClient()">Crea il primo cliente</button>'
      +'<button class="btn ghost" onclick="go(\'funzioni\')">Guida rapida</button></div></section>'
      +'<div class="grid g3">'
      +'<div class="card feat" onclick="go(\'clienti\')"><h3>1 · Cartelle cliente</h3><p class="small muted">Anagrafica con codice fiscale, obiettivo, allergie, esclusioni e file.</p></div>'
      +'<div class="card feat" onclick="go(\'clienti\')"><h3>2 · Misurazioni corporee</h3><p class="small muted">Peso, BMI, massa grassa/magra, circonferenze, storico e grafici.</p></div>'
      +'<div class="card feat" onclick="go(\'piani\')"><h3>3 · Piani alimentari</h3><p class="small muted">Giornate multiple, alternative, Bilancia Smart, stampa e PDF.</p></div>'
      +'</div>';
    return h;
  }
  h+='<div class="grid g4">'
    +'<div class="card"><div class="muted small">Appuntamenti oggi</div><div class="kpi">'+todayAppts.length+'</div><button class="btn soft sm" onclick="go(\'agenda\')">Apri agenda</button></div>'
    +'<div class="card"><div class="muted small">Clienti da seguire (7 giorni)</div><div class="kpi">'+follow.length+'</div><button class="btn soft sm" onclick="go(\'clienti\')">Vedi clienti</button></div>'
    +'<div class="card"><div class="muted small">Programmi in scadenza (30 giorni)</div><div class="kpi">'+expiring.length+'</div><button class="btn soft sm" onclick="go(\'timeline\')">Pianificazione</button></div>'
    +'<div class="card"><div class="muted small">Fatture da incassare</div><div class="kpi">'+eur(unpaidTot)+'</div><button class="btn soft sm" onclick="go(\'fatture\')">Fatturazione</button></div>'
    +"</div>";
  h+='<div class="grid g2" style="margin-top:14px">';
  h+='<section class="card"><div class="row between"><h2>Agenda di oggi</h2><button class="btn sm" onclick="go(\'agenda\')">Nuovo appuntamento</button></div>';
  if(!todayAppts.length)h+='<p class="muted">Nessun appuntamento oggi.</p>';
  todayAppts.forEach(function(a){
    h+='<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line)"><div><strong>'+esc(a.time)+"</strong> · "+esc(clientName(a.clientId))+'<div class="small muted">'+esc(a.type)+" · "+a.duration+" min"+(a.notes?" · "+esc(a.notes):"")+'</div></div>'
      +'<button class="btn soft sm" onclick="openClient(\''+a.clientId+'\')">Cartella</button></div>';
  });
  if(upcoming.length){h+='<h3 style="margin-top:14px">Prossimi appuntamenti</h3>';
    upcoming.forEach(function(a){h+='<div class="small" style="padding:5px 0;border-bottom:1px solid var(--line)"><strong>'+fmtDate(a.date)+" "+esc(a.time)+"</strong> · "+esc(clientName(a.clientId))+" · "+esc(a.type)+"</div>"});}
  h+="</section>";
  h+='<section class="card"><h2>Clienti da seguire</h2>';
  if(!follow.length)h+='<p class="muted">Nessun follow-up in scadenza questa settimana.</p>';
  follow.forEach(function(c){
    var late=c.followUp<t;
    h+='<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line)"><div><strong>'+esc(c.name)+'</strong> <span class="chip '+(late?"danger":"warn")+'">'+(late?"in ritardo dal ":"entro il ")+fmtDate(c.followUp)+'</span><div class="small muted">'+esc(c.sport)+" · "+esc(c.goal)+'</div></div>'
      +'<button class="btn soft sm" onclick="openClient(\''+c.id+'\')">Apri</button></div>';
  });
  h+='<h2 style="margin-top:16px">Programmi in scadenza</h2>';
  if(!expiring.length)h+='<p class="muted">Nessun programma in scadenza nei prossimi 30 giorni.</p>';
  expiring.forEach(function(c){
    h+='<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line)"><div><strong>'+esc(c.name)+'</strong><div class="small muted">Fine programma: '+fmtDate(c.programEnd)+'</div></div>'
      +'<button class="btn soft sm" onclick="openClient(\''+c.id+'\')">Apri</button></div>';
  });
  h+="</section></div>";
  return h;
}
function openClient(id){UI.clientId=id;go("clienti")}
