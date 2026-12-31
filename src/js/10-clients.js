/* ============ clienti ============ */
function viewClients(){
  var h='<div class="row between"><div><h1>Clienti</h1><p class="muted">'+S.clients.length+" cartelle in archivio locale</p></div>"
    +'<button class="btn" onclick="addClient()">Nuovo cliente</button></div>';
  if(!S.clients.length)return h+'<div class="empty"><div class="big">Nessun cliente</div>Crea la prima cartella: anagrafica, misurazioni corporee e piani vivranno lì dentro.<div style="margin-top:14px"><button class="btn" onclick="addClient()">Crea il primo cliente</button></div></div>';
  h+='<div class="grid g3">'+S.clients.map(function(c){
    var bmi=c.height?c.weight/Math.pow(c.height/100,2):0;
    return '<div class="card"><h3>'+esc(c.name)+'</h3>'
      +'<div><span class="chip">'+esc(c.sport||"Sport n.d.")+'</span>'+(c.exclusions?'<span class="chip warn">Esclude: '+esc(c.exclusions)+"</span>":"")+"</div>"
      +'<p class="small muted" style="margin:8px 0">'+esc(c.goal||"")+"</p>"
      +'<div class="small">Peso <strong>'+c.weight+" kg</strong> · BF <strong>"+c.bf+"%</strong> · BMI <strong>"+r1(bmi)+"</strong></div>"
      +'<div class="small muted">Follow-up: '+fmtDate(c.followUp)+" · Fine programma: "+fmtDate(c.programEnd)+"</div>"
      +'<div class="row" style="margin-top:10px"><button class="btn sm" onclick="openClient(\''+c.id+'\')">Apri cartella</button>'
      +'<button class="btn soft sm" onclick="newPlanFor(\''+c.id+'\')">Nuovo piano</button></div></div>';
  }).join("")+"</div>";
  return h;
}
function addClient(){
  UI.draftClient={id:uid(),name:"",codiceFiscale:"",luogoNascita:"",provinciaNascita:"",regioneNascita:"",email:"",phone:"",birth:"",sex:"M",height:175,weight:70,bf:15,sport:"",goal:"",allergies:"",exclusions:"",notes:"",files:[],followUp:addDays(todayISO(),14),programEnd:addDays(todayISO(),90)};
  UI.clientSaveError=null;UI.clientSavedMsg=null;UI.clientId="__draft__";go("clienti");
}
function cancelNewClient(){
  UI.draftClient=null;UI.clientSaveError=null;UI.clientId=null;render();toast("Creazione cliente annullata: nessun cliente salvato");
}
function flushClientForm(c){
  var els=document.querySelectorAll("[data-client-field]");
  for(var i=0;i<els.length;i++){
    var f=els[i].getAttribute("data-client-field");
    c[f]=els[i].getAttribute("data-client-num")==="1"?num(els[i].value,0):els[i].value;
  }
  if(c.codiceFiscale)c.codiceFiscale=String(c.codiceFiscale).toUpperCase().replace(/[\s\-]/g,"");
  if(c.name)c.name=String(c.name).trim();
}
function validateClient(c){
  if(!c.name||c.name==="Nuovo cliente")return "Inserisci nome e cognome del cliente prima di salvare.";
  if(c.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email))return "Controlla l'indirizzo email: non sembra valido.";
  if(c.birth&&c.birth>todayISO())return "La data di nascita non può essere nel futuro.";
  if(!(c.height>0&&c.height<300))return "Controlla l'altezza in centimetri.";
  if(!(c.weight>0&&c.weight<600))return "Controlla il peso in chilogrammi.";
  if(!(c.bf>=0&&c.bf<=80))return "Controlla la massa grassa BF%: deve essere tra 0 e 80.";
  return null;
}
function saveNewClient(){
  if(UI.savingClient||!UI.draftClient)return;
  var c=UI.draftClient;flushClientForm(c);
  var err=validateClient(c);
  if(err){UI.clientSaveError=err;render();toast(err);var n=$("client-name");if(n)n.focus();return}
  UI.savingClient=true;
  var btn=$("save-client-btn");if(btn){btn.disabled=true;btn.textContent="Salvataggio…"}
  S.clients.push(c);save();
  UI.draftClient=null;UI.clientSaveError=null;UI.savingClient=false;
  UI.clientSavedMsg="Cliente salvato con successo";UI.clientId=c.id;render();
  toast("Cliente salvato con successo");
}
function saveClientChanges(id){
  var c=byId(S.clients,id);if(!c||UI.savingClient)return;
  flushClientForm(c);
  var err=validateClient(c);
  if(err){UI.clientSaveError=err;render();toast(err);var n=$("client-name");if(n)n.focus();return}
  UI.savingClient=true;save();UI.savingClient=false;UI.clientSaveError=null;
  UI.clientSavedMsg="Modifiche salvate con successo";render();
  toast("Modifiche salvate con successo");
}
function updClient(id,field,val,isNum){
  var c=clientRef(id);if(!c)return;
  c[field]=isNum?num(val,0):val;
  if(id==="__draft__"){if(field==="birth")render();return}
  save();
  if(field==="name"||field==="exclusions"||field==="birth")render();
}
function delClient(id){
  var c=byId(S.clients,id);
  askConfirm("Eliminare la cartella di "+c.name+"? Piani, appuntamenti, misure e fatture collegati resteranno ma senza cliente.",function(){
    S.clients=S.clients.filter(function(x){return x.id!==id});save();UI.clientId=null;render();toast("Cliente eliminato");
  });
}
function fld(label,inner){return '<div class="field"><label>'+label+"</label>"+inner+"</div>"}
function viewClientDetail(id){
  var isNew=id==="__draft__";
  var c=isNew?UI.draftClient:byId(S.clients,id);
  if(!c){UI.clientId=null;return viewClients()}
  var appts=S.appointments.filter(function(a){return a.clientId===id}).sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1});
  var invs=S.invoices.filter(function(i){return i.clientId===id});
  var plans=S.plans.filter(function(p){return p.clientId===id&&!p.isTemplate});
  var meas=S.measurements.filter(function(m){return m.clientId===id}).sort(function(a,b){return a.date<b.date?-1:1});
  var last=meas[meas.length-1];
  function inp(field,type,val,step){return '<input '+(field==='name'?'id="client-name" placeholder="Nome e cognome" ':'')+'data-client-field="'+field+'" data-client-num="'+(type==='number'?1:0)+'" type="'+type+'" '+(step?'step="'+step+'"':"")+' value="'+esc(val)+'" onchange="updClient(\''+id+"','"+field+"',this.value,"+(type==="number")+")\">"}
  var h=isNew
    ?'<button class="btn soft sm" onclick="cancelNewClient()">← Annulla</button>'
      +'<div class="row between" style="margin-top:10px"><div><h1>Nuovo cliente</h1><p class="muted">Compila la scheda e premi Salva cliente: finché non salvi, nessun cliente viene creato.</p></div></div>'
    :'<button class="btn soft sm" onclick="UI.clientId=null;UI.clientSavedMsg=null;UI.clientSaveError=null;render()">← Tutti i clienti</button>'
      +'<div class="row between" style="margin-top:10px"><h1>'+esc(c.name)+'</h1><div class="row">'
      +'<button class="btn" onclick="newPlanFor(\''+id+'\')">Nuovo piano</button>'
      +'<button class="btn danger" onclick="delClient(\''+id+'\')">Elimina cliente</button></div></div>';
  if(UI.clientSavedMsg)h+='<div class="oknote" role="status" style="font-size:15px"><strong>✓ '+esc(UI.clientSavedMsg)+'</strong></div>';
  if(UI.clientSaveError)h+='<div class="note" role="alert"><strong>Salvataggio non riuscito.</strong> '+esc(UI.clientSaveError)+'</div>';
  var eta=etaDa(c.birth);
  h+='<div class="grid g2"><section class="card"><h2>Dati chiave</h2>'
    +'<div style="background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:14px">'
    +fld("Codice fiscale",'<input id="cf-input" data-client-field="codiceFiscale" value="'+esc(c.codiceFiscale||"")+'" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Es. RSSMRA80A01H501U" style="text-transform:uppercase;letter-spacing:.06em" oninput="this.value=this.value.toUpperCase()" onchange="updClient(\''+id+'\',\'codiceFiscale\',this.value.toUpperCase().replace(/[\\s\\-]/g,\'\'))" onkeydown="if(event.key===\'Enter\'){event.preventDefault();autocompilaCF(\''+id+'\')}">')
    +'<div class="row" style="flex-wrap:wrap;gap:8px">'
    +'<button class="btn sm" onclick="autocompilaCF(\''+id+'\')">Autocompila da CF</button>'
    +'<button class="btn soft sm" onclick="generaCF(\''+id+'\')">Genera CF dai dati</button>'
    +'<a class="btn ghost sm" style="display:inline-flex;align-items:center;text-decoration:none" href="https://telemanagrafici.agenziaentrate.gov.it/VerificaCF/Scegli.jsp" target="_blank" rel="noopener">Verifica ufficiale Agenzia delle Entrate</a></div>'
    +(UI.cfResult&&UI.cfResult.clientId===id?'<div class="'+(UI.cfResult.ok?"oknote":"note")+'">'+UI.cfResult.html+"</div>":"")
    +'<p class="small muted" style="margin:8px 0 0">La decodifica avviene in locale e compila data di nascita, sesso, luogo, provincia e regione: nome, cognome e residenza non sono contenuti nel codice fiscale. Il codice resta salvato solo in questo browser (e nei backup JSON che esporti tu). La verifica ufficiale si apre in una nuova scheda e richiede il captcha: questa app non invia alcun dato, il codice lo inserisci tu sul sito dell\'Agenzia. Archivio comuni/stati: Database Comuni Italiani di Garda Informatica, licenza MIT.</p>'
    +"</div>"
    +'<div class="grid g2">'
    +fld("Nome e cognome",inp("name","text",c.name))
    +fld("Email",inp("email","email",c.email))
    +fld("Telefono",inp("phone","tel",c.phone))
    +fld("Data di nascita",inp("birth","date",c.birth))
    +fld("Età calcolata",'<input value="'+(eta===null?"—":eta+" anni")+'" readonly tabindex="-1">')
    +fld("Luogo di nascita",'<input data-client-field="luogoNascita" list="belfiore-list" value="'+esc(c.luogoNascita||"")+'" placeholder="Comune o stato estero" onfocus="populateBelfioreList()" onchange="updClient(\''+id+'\',\'luogoNascita\',this.value)"><datalist id="belfiore-list"></datalist>')
    +fld("Provincia di nascita",inp("provinciaNascita","text",c.provinciaNascita||""))
    +fld("Regione di nascita",inp("regioneNascita","text",c.regioneNascita||""))
    +fld("Sesso",'<select data-client-field="sex" onchange="updClient(\''+id+'\',\'sex\',this.value)"><option value="M"'+(c.sex==="M"?" selected":"")+'>Maschio</option><option value="F"'+(c.sex==="F"?" selected":"")+">Femmina</option></select>")
    +fld("Altezza (cm)",inp("height","number",c.height))
    +fld("Peso (kg)",inp("weight","number",c.weight,"0.1"))
    +fld("Massa grassa BF%",inp("bf","number",c.bf,"0.1"))
    +fld("Sport",inp("sport","text",c.sport))
    +fld("Obiettivo",inp("goal","text",c.goal))
    +fld("Prossimo follow-up",inp("followUp","date",c.followUp))
    +fld("Fine programma",inp("programEnd","date",c.programEnd))
    +"</div>"
    +fld("Allergie (testo libero)",inp("allergies","text",c.allergies))
    +fld("Alimenti/categorie da escludere (separati da virgola: es. lattosio, glutine, frutta secca)",inp("exclusions","text",c.exclusions))
    +'<p class="small muted">Le esclusioni vengono segnalate automaticamente nell\'editor piani quando un alimento del piano le contiene.</p>'
    +fld("Note",'<textarea data-client-field="notes" onchange="updClient(\''+id+'\',\'notes\',this.value)">'+esc(c.notes)+"</textarea>")
    +"</section>";
  if(isNew){
    return h+'</div><div class="savebar"><button id="save-client-btn" class="btn" onclick="saveNewClient()">Salva cliente</button>'
      +'<button class="btn soft" onclick="cancelNewClient()">Annulla</button>'
      +'<span class="small muted">Il cliente viene creato solo premendo Salva cliente.</span></div>';
  }
  h+='<div class="grid" style="align-content:start">';
  h+='<section class="card"><h2>Stato attuale</h2>'
    +(last?'<div class="row"><div><div class="muted small">Ultima misura '+fmtDate(last.date)+'</div><div class="kpi">'+last.weight+' kg</div></div>'
      +'<div><div class="muted small">BF%</div><div class="kpi">'+last.bf+"%</div></div>"
      +'<div><div class="muted small">Vita</div><div class="kpi">'+(last.waist||"—")+" cm</div></div></div>"
      :'<p class="muted">Nessuna misura registrata.</p>')
    +'<div class="row" style="margin-top:8px"><button class="btn soft sm" onclick="UI.reportClient=\''+id+'\';go(\'report\')">Report e progressi</button>'
    +'<button class="btn soft sm" onclick="UI.calcClient=\''+id+'\';go(\'calcoli\')">Calcoli su questo cliente</button>'
    +'<button class="btn soft sm" onclick="UI.timelineClient=\''+id+'\';go(\'timeline\')">Fasi del percorso</button>'
    +'<button class="btn soft sm" onclick="document.getElementById(\'misurazioni\').scrollIntoView({behavior:\'smooth\'})">Misurazioni corporee</button></div></section>';
  h+=measurementsSection(id);
  h+='<section class="card"><div class="row between"><h2>Piani alimentari</h2><button class="btn sm" onclick="newPlanFor(\''+id+'\')">Nuovo</button></div>';
  if(!plans.length)h+='<p class="muted small">Nessun piano per questo cliente.</p>';
  plans.forEach(function(p){
    h+='<div class="row between" style="padding:7px 0;border-bottom:1px solid var(--line)"><div><strong>'+esc(p.name)+'</strong><div class="small muted">'+p.days.length+" giornate · aggiornato "+fmtDate(p.updated)+'</div></div>'
      +'<button class="btn soft sm" onclick="openPlan(\''+p.id+'\')">Apri in editor</button></div>';
  });
  h+="</section>";
  h+='<section class="card"><div class="row between"><h2>Appuntamenti</h2><button class="btn sm" onclick="go(\'agenda\')">Agenda</button></div>';
  if(!appts.length)h+='<p class="muted small">Nessun appuntamento.</p>';
  appts.slice(-6).forEach(function(a){h+='<div class="small" style="padding:6px 0;border-bottom:1px solid var(--line)"><strong>'+fmtDate(a.date)+" "+esc(a.time)+"</strong> · "+esc(a.type)+" · "+a.duration+" min</div>"});
  h+="</section>";
  h+='<section class="card"><div class="row between"><h2>Fatture</h2><button class="btn sm" onclick="newInvoice(\''+id+'\')">Nuova fattura</button></div>';
  if(!invs.length)h+='<p class="muted small">Nessuna fattura.</p>';
  invs.forEach(function(i){h+='<div class="row between small" style="padding:6px 0;border-bottom:1px solid var(--line)"><span><strong>'+esc(i.number)+"</strong> · "+fmtDate(i.date)+' · <span class="chip">'+esc(i.status)+'</span></span><strong>'+eur(invoiceTotal(i))+"</strong></div>"});
  h+="</section>";
  h+='<section class="card"><h2>File in cartella</h2>';
  if(!c.files.length)h+='<p class="muted small">Nessun file registrato.</p>';
  c.files.forEach(function(f,i){
    h+='<div class="row between small" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>'+esc(f.name)+' <span class="muted">· '+fmtDate(f.date)+'</span></span>'
      +'<button class="iconbtn" title="Rimuovi riferimento" onclick="delClientFile(\''+id+"',"+i+')">×</button></div>';
  });
  h+='<div class="row" style="margin-top:10px"><input id="newfilename" placeholder="Nome file (es. Analisi sangue.pdf)" style="flex:1">'
    +'<button class="btn soft" onclick="addClientFile(\''+id+'\')">Registra file</button></div>'
    +'<p class="small muted">In locale registri il riferimento al documento; il file vero resta dove lo conservi tu.</p></section>';
  h+='</div></div><div class="savebar"><button id="save-client-btn" class="btn" onclick="saveClientChanges(\''+id+'\')">Salva modifiche</button>'
    +'<span class="small muted">Le modifiche alla scheda vengono salvate premendo Salva modifiche.</span></div>';
  return h;
}
function addClientFile(id){
  var v=$("newfilename").value.trim();
  if(!v){toast("Scrivi il nome del file da registrare");return}
  byId(S.clients,id).files.push({id:uid(),name:v,date:todayISO()});save();render();toast("File registrato in cartella");
}
function delClientFile(id,i){byId(S.clients,id).files.splice(i,1);save();render()}
