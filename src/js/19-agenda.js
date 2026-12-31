/* ============ agenda ============ */
function viewAgenda(){
  var t=todayISO();
  var list=S.appointments.slice().sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1});
  if(UI.agendaFilter==="oggi")list=list.filter(function(a){return a.date===t});
  if(UI.agendaFilter==="futuri")list=list.filter(function(a){return a.date>=t});
  var h="<h1>Agenda</h1><p class=\"muted\">Appuntamenti gestiti da te in locale. La sincronizzazione con Google Calendar non è attiva nella versione locale: qui l'agenda vive solo su questo dispositivo (ricorda i backup JSON).</p>"
    +'<div class="row">'
    +[["","Tutti"],["oggi","Oggi"],["futuri","Da oggi in poi"]].map(function(f){
      return '<button class="btn '+(UI.agendaFilter===f[0]?"":"soft")+' sm" onclick="UI.agendaFilter=\''+f[0]+'\';render()">'+f[1]+"</button>"}).join("")
    +"</div>";
  h+='<section class="card" style="margin-top:12px"><h2>Nuovo appuntamento</h2><div class="grid g4">'
    +fld("Cliente",'<select id="ap-client">'+S.clients.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+"</option>"}).join("")+"</select>")
    +fld("Data",'<input id="ap-date" type="date" value="'+t+'">')
    +fld("Ora",'<input id="ap-time" type="time" value="10:00">')
    +fld("Tipo",'<select id="ap-type">'+S.apptTypes.map(function(x){return "<option>"+esc(x)+"</option>"}).join("")+"</select>")
    +fld("Durata (minuti)",'<input id="ap-duration" type="number" value="45" min="5" step="5">')
    +fld("Note",'<input id="ap-notes" placeholder="Facoltative">')
    +'</div><button class="btn" onclick="addAppointment()">Aggiungi in agenda</button></section>';
  h+='<section class="card" style="margin-top:14px"><h2>Tipi di appuntamento</h2><div class="row">'
    +S.apptTypes.map(function(x,i){return '<span class="chip">'+esc(x)+' <a href="#" onclick="event.preventDefault();delApptType('+i+')" title="Rimuovi tipo">×</a></span>'}).join("")
    +'</div><div class="row" style="margin-top:8px"><input id="newappttype" placeholder="Nuovo tipo (es. Test composizione)" style="flex:1;min-width:200px">'
    +'<button class="btn soft" onclick="addApptType()">Aggiungi tipo</button></div></section>';
  h+='<section class="card" style="margin-top:14px"><h2>Appuntamenti ('+list.length+")</h2>";
  if(!list.length)h+='<p class="muted">Nessun appuntamento in questa vista.</p>';
  list.forEach(function(a){
    var past=a.date<t;
    h+='<div class="row between" style="padding:9px 0;border-bottom:1px solid var(--line);'+(past?"opacity:.55":"")+'">'
      +"<div><strong>"+fmtDate(a.date)+" · "+esc(a.time)+"</strong> — "+esc(clientName(a.clientId))
      +'<div class="small muted">'+esc(a.type)+" · "+a.duration+" min"+(a.notes?" · "+esc(a.notes):"")+"</div></div>"
      +'<div class="row"><button class="btn soft sm" onclick="openClient(\''+a.clientId+'\')">Cartella</button>'
      +'<button class="btn danger sm" onclick="delAppointment(\''+a.id+'\')">Elimina</button></div></div>';
  });
  return h+"</section>";
}
function addAppointment(){
  var clientId=$("ap-client").value,date=$("ap-date").value,time=$("ap-time").value;
  if(!clientId){toast("Crea prima un cliente");return}
  if(!date||!time){toast("Inserisci data e ora");return}
  var clash=S.appointments.some(function(a){return a.date===date&&a.time===time});
  var doAdd=function(){
    S.appointments.push({id:uid(),clientId:clientId,date:date,time:time,type:$("ap-type").value,
      duration:Math.max(5,num($("ap-duration").value,45)),notes:$("ap-notes").value.trim()});
    save();render();toast("Appuntamento aggiunto");
  };
  if(clash)askConfirm("Hai già un appuntamento a quell'ora. Aggiungere comunque?",doAdd);
  else doAdd();
}
function delAppointment(id){
  askConfirm("Eliminare questo appuntamento?",function(){
    S.appointments=S.appointments.filter(function(a){return a.id!==id});save();render();
  });
}
function addApptType(){
  var v=$("newappttype").value.trim();
  if(!v){toast("Scrivi il nome del tipo");return}
  if(S.apptTypes.indexOf(v)>=0){toast("Tipo già presente");return}
  S.apptTypes.push(v);save();render();
}
function delApptType(i){S.apptTypes.splice(i,1);save();render()}
