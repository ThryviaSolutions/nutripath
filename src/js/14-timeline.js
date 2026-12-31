/* ============ pianificazione / timeline ============ */
function viewTimeline(){
  var cid=UI.timelineClient;
  if(!byId(S.clients,cid))cid=S.clients.length?S.clients[0].id:"";
  UI.timelineClient=cid;
  var phases=S.phases.filter(function(p){return p.clientId===cid}).sort(function(a,b){return a.from<b.from?-1:1});
  var h="<h1>Pianificazione del percorso</h1>"
    +'<div class="row"><label style="margin:0">Cliente</label><select style="width:auto" onchange="UI.timelineClient=this.value;render()">'
    +S.clients.map(function(c){return '<option value="'+c.id+'"'+(c.id===cid?" selected":"")+">"+esc(c.name)+"</option>"}).join("")
    +'</select><span class="grow"></span>'
    +'<button class="btn '+(UI.timelineMode==="elenco"?"":"soft")+'" onclick="UI.timelineMode=\'elenco\';render()">Vista elenco</button>'
    +'<button class="btn '+(UI.timelineMode==="mese"?"":"soft")+'" onclick="UI.timelineMode=\'mese\';render()">Vista mese</button>'
    +'<button class="btn ghost" onclick="addPhase()">+ Nuova fase</button></div>';
  if(!cid)return h+'<div class="empty" style="margin-top:14px"><div class="big">Nessun cliente</div>Crea un cliente per vedere report, misurazioni e progressi.<div style="margin-top:14px"><button class="btn" onclick="addClient()">Crea il primo cliente</button></div></div>';
  if(UI.timelineMode==="mese")h+=timelineMonth(phases);
  else{
    if(!phases.length)h+='<div class="empty" style="margin-top:14px">Nessuna fase per questo cliente. Aggiungi la prima (es. preparazione, carico, carb loading, gara).</div>';
    phases.forEach(function(p){h+=phaseCard(p)});
  }
  if(phases.length>1){
    h+='<section class="card" style="margin-top:14px"><h2>Confronto tra fasi (medie giornaliere)</h2><div class="tblwrap"><table>'
      +"<tr><th>Fase</th><th>Periodo</th><th class=\"num\">Kcal</th><th class=\"num\">P</th><th class=\"num\">C</th><th class=\"num\">G</th><th class=\"num\">Acqua</th><th class=\"num\">Sale</th><th class=\"num\">Bilancio</th></tr>";
    phases.forEach(function(p){
      var bal=p.kcal-p.expenditure;
      h+="<tr><td><span class=\"chip\" style=\"background:"+esc(p.color)+";color:#fff\">"+esc(p.name)+"</span></td>"
        +"<td>"+fmtDate(p.from)+" → "+fmtDate(p.to)+"</td>"
        +'<td class="num">'+fmt(p.kcal)+'</td><td class="num">'+p.p+' g</td><td class="num">'+p.c+' g</td><td class="num">'+p.g+' g</td>'
        +'<td class="num">'+p.water+' L</td><td class="num">'+p.salt+' g</td>'
        +'<td class="num"><strong style="color:'+(bal<0?"var(--danger)":"var(--brand)")+'">'+(bal>0?"+":"")+fmt(bal)+" kcal</strong></td></tr>";
    });
    h+="</table></div></section>";
  }
  return h;
}
function phaseCard(p){
  function inp(field,label,type,step){
    return fld(label,'<input type="'+(type||"number")+'" '+(step?'step="'+step+'"':"")+' value="'+esc(p[field])+'" onchange="updPhase(\''+p.id+"','"+field+"',this.value,"+(type!=="date"&&type!=="text"&&type!=="color")+")\">");
  }
  var days=Math.max(1,Math.round((new Date(p.to)-new Date(p.from))/86400000)+1);
  var bal=p.kcal-p.expenditure;
  return '<section class="card" style="margin-top:14px;border-top:5px solid '+esc(p.color)+'">'
    +'<div class="row between"><div class="row"><input value="'+esc(p.name)+'" style="font-weight:700;width:230px" onchange="updPhase(\''+p.id+'\',\'name\',this.value)">'
    +'<span class="chip">'+fmtDate(p.from)+" → "+fmtDate(p.to)+" · "+days+" giorni</span>"
    +'<span class="chip '+(bal<0?"warn":"ok")+'">Bilancio '+(bal>0?"+":"")+fmt(bal)+" kcal/giorno</span></div>"
    +'<button class="btn danger sm" onclick="delPhase(\''+p.id+'\')">Elimina fase</button></div>'
    +'<div class="grid g4" style="margin-top:10px">'
    +inp("from","Inizio","date")+inp("to","Fine","date")+inp("color","Colore","color")
    +inp("kcal","Kcal medie/giorno")+inp("p","Proteine (g)")+inp("c","Carboidrati (g)")+inp("g","Grassi (g)")
    +inp("water","Acqua (L)","number","0.1")+inp("salt","Sale (g)","number","0.5")
    +inp("expenditure","Dispendio stimato (kcal)")
    +fld("Note",'<input value="'+esc(p.notes)+'" onchange="updPhase(\''+p.id+'\',\'notes\',this.value)">')
    +"</div>"
    +'<div style="max-width:460px">'+macroBars({kcal:p.kcal,p:p.p,c:p.c,g:p.g,fib:0})+"</div>"
    +'<p class="small muted">Totale fase: circa '+fmt(p.kcal*days)+" kcal introdotte, bilancio complessivo "+(bal*days>0?"+":"")+fmt(bal*days)+" kcal.</p></section>";
}
function addPhase(){
  var last=S.phases.filter(function(p){return p.clientId===UI.timelineClient}).sort(function(a,b){return a.to<b.to?-1:1}).pop();
  var from=last?addDays(last.to,1):todayISO();
  S.phases.push({id:uid(),clientId:UI.timelineClient,name:"Nuova fase",from:from,to:addDays(from,13),kcal:2800,p:160,c:350,g:80,water:3,salt:6,expenditure:2900,color:"#24507e",notes:""});
  save();render();toast("Fase aggiunta in successione");
}
function updPhase(id,field,val,isNum){
  var p=byId(S.phases,id);p[field]=isNum?num(val,0):val;save();render();
}
function delPhase(id){
  var p=byId(S.phases,id);
  askConfirm("Eliminare la fase “"+p.name+"”?",function(){
    S.phases=S.phases.filter(function(x){return x.id!==id});save();render();
  });
}
function timelineMonth(phases){
  var ym=UI.timelineMonth.split("-"),y=+ym[0],mo=+ym[1]-1;
  var first=new Date(y,mo,1);
  var startOffset=(first.getDay()+6)%7;
  var start=new Date(y,mo,1-startOffset);
  var monthName=first.toLocaleDateString(npLocale(),{month:"long",year:"numeric"});
  var h='<section class="card" style="margin-top:14px"><div class="row between"><button class="btn soft sm" onclick="shiftMonth(-1)">← Mese prima</button>'
    +"<h2 style=\"text-transform:capitalize\">"+monthName+'</h2><button class="btn soft sm" onclick="shiftMonth(1)">Mese dopo →</button></div>'
    +'<div class="cal">'+DOW.map(function(d){return '<div class="dow">'+d+"</div>"}).join("");
  for(var i=0;i<42;i++){
    var d=new Date(start);d.setDate(start.getDate()+i);
    var iso=d.toISOString().slice(0,10);
    var inMonth=d.getMonth()===mo;
    var bars=phases.filter(function(p){return iso>=p.from&&iso<=p.to}).map(function(p){
      return '<span class="phasebar" style="background:'+esc(p.color)+'">'+esc(p.name)+"</span>"}).join("");
    var appts=S.appointments.filter(function(a){return a.date===iso&&a.clientId===UI.timelineClient}).map(function(a){
      return '<span class="phasebar" style="background:var(--muted)">'+esc(a.time)+" "+esc(a.type)+"</span>"}).join("");
    h+='<div class="cell'+(inMonth?"":" out")+'"><span class="n">'+d.getDate()+"</span>"+bars+appts+"</div>";
  }
  return h+"</div><p class=\"small muted\" style=\"margin-top:8px\">Le barre colorate sono le fasi del percorso; quelle grigie gli appuntamenti del cliente.</p></section>";
}
function shiftMonth(n){
  var ym=UI.timelineMonth.split("-"),d=new Date(+ym[0],+ym[1]-1+n,1);
  UI.timelineMonth=d.toISOString().slice(0,7);render();
}
