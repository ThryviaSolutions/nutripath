/* ============ misurazioni corporee ============ */
var MEAS_FIELDS=[
  ["weight","Peso (kg)",0.1],["height","Altezza (cm)",0.5],
  ["bf","Massa grassa BF (%)",0.1],["water","Acqua corporea (%)",0.1],
  ["neck","Collo (cm)",0.5],["shoulders","Spalle (cm)",0.5],["chest","Petto (cm)",0.5],
  ["waist","Vita (cm)",0.5],["abdomen","Addome (cm)",0.5],["hips","Fianchi (cm)",0.5],
  ["armR","Braccio dx (cm)",0.5],["armL","Braccio sx (cm)",0.5],
  ["forearmR","Avambraccio dx (cm)",0.5],["forearmL","Avambraccio sx (cm)",0.5],
  ["thighR","Coscia dx (cm)",0.5],["thighL","Coscia sx (cm)",0.5],
  ["calfR","Polpaccio dx (cm)",0.5],["calfL","Polpaccio sx (cm)",0.5],
  ["skinfold","Pliche totali (mm)",0.5],
  ["bpSys","Pressione sistolica",1],["bpDia","Pressione diastolica",1],["hr","Frequenza a riposo (bpm)",1]
];
function clientMeasurements(cid){
  return S.measurements.filter(function(m){return m.clientId===cid})
    .sort(function(a,b){return a.date<b.date?-1:(a.date>b.date?1:0)});
}
function measBMI(m,c){
  var h=m.height||(c&&c.height)||0;
  return (m.weight>0&&h>0)?m.weight/Math.pow(h/100,2):0;
}
function measFatKg(m){return (m.weight>0&&m.bf>0)?m.weight*m.bf/100:0}
function measLeanKg(m){return (m.weight>0&&m.bf>0)?m.weight*(1-m.bf/100):0}
function syncClientFromMeasurements(cid){
  var c=byId(S.clients,cid);if(!c)return;
  var meas=clientMeasurements(cid);if(!meas.length)return;
  var last=meas[meas.length-1];
  if(last.weight>0)c.weight=last.weight;
  if(last.bf>0)c.bf=last.bf;
  if(last.height>0)c.height=last.height;
}
function deltaTxt(cur,prev,unit){
  if(!(cur>0)||!(prev>0))return "—";
  var d=cur-prev;
  return (d>0?"+":"")+r1(d)+" "+unit;
}
function measurementsSection(cid){
  var c=byId(S.clients,cid);if(!c)return "";
  var meas=clientMeasurements(cid);
  var first=meas[0],last=meas[meas.length-1];
  var edit=UI.measEditId?byId(S.measurements,UI.measEditId):null;
  if(edit&&edit.clientId!==cid)edit=null;
  var h='<section class="card" style="margin-top:14px" id="misurazioni">'
    +'<div class="row between"><h2>Misurazioni corporee</h2>'
    +'<span class="chip">'+meas.length+' rilevazioni</span></div>';
  if(last){
    h+='<div class="grid g4">'
      +'<div><div class="kpilabel">Peso</div><div class="kpi">'+last.weight+' kg</div><div class="small muted">'+fmtDate(last.date)+(first!==last?' · '+deltaTxt(last.weight,first.weight,"kg")+' dall\'inizio':'')+'</div></div>'
      +'<div><div class="kpilabel">BMI</div><div class="kpi">'+(measBMI(last,c)?r1(measBMI(last,c)):"—")+'</div><div class="small muted">altezza '+(last.height||c.height||"—")+' cm</div></div>'
      +'<div><div class="kpilabel">Massa grassa</div><div class="kpi">'+(last.bf?last.bf+"%":"—")+'</div><div class="small muted">'+(measFatKg(last)?r1(measFatKg(last))+" kg":"")+(first!==last&&last.bf&&first.bf?' · '+deltaTxt(last.bf,first.bf,"punti"):'')+'</div></div>'
      +'<div><div class="kpilabel">Massa magra</div><div class="kpi">'+(measLeanKg(last)?r1(measLeanKg(last))+" kg":"—")+'</div><div class="small muted">vita '+(last.waist?last.waist+" cm":"—")+(first!==last&&last.waist&&first.waist?' · '+deltaTxt(last.waist,first.waist,"cm"):'')+'</div></div>'
      +'</div>';
    if(meas.length>1){
      h+='<h3 style="margin-top:16px">Andamento</h3>'+lineChart([
        {label:"Peso (kg)",color:"#12b07c",points:meas.filter(function(m){return m.weight>0}).map(function(m){return{x:m.date,y:m.weight}})},
        {label:"BF%",color:"#d98e2b",points:meas.filter(function(m){return m.bf>0}).map(function(m){return{x:m.date,y:m.bf}})},
        {label:"Vita (cm)",color:"#24507e",points:meas.filter(function(m){return m.waist>0}).map(function(m){return{x:m.date,y:m.waist}})}
      ]);
      h+='<h3 style="margin-top:16px">Confronto prima / ultima rilevazione</h3>'
        +'<div class="tblwrap"><table><tr><th>Misura</th><th class="num">'+fmtDate(first.date)+'</th><th class="num">'+fmtDate(last.date)+'</th><th class="num">Variazione</th></tr>'
        +MEAS_FIELDS.filter(function(f){return first[f[0]]>0||last[f[0]]>0}).map(function(f){
            var a=first[f[0]],b=last[f[0]];
            return '<tr><td>'+f[1]+'</td><td class="num">'+(a>0?a:"—")+'</td><td class="num">'+(b>0?b:"—")+'</td><td class="num">'+deltaTxt(b,a,"")+'</td></tr>';
          }).join("")
        +'<tr><td>BMI</td><td class="num">'+(measBMI(first,c)?r1(measBMI(first,c)):"—")+'</td><td class="num">'+(measBMI(last,c)?r1(measBMI(last,c)):"—")+'</td><td class="num">'+deltaTxt(measBMI(last,c),measBMI(first,c),"")+'</td></tr>'
        +'</table></div>';
    }
  }else{
    h+='<div class="empty"><div class="big">Nessuna misurazione</div>Registra la prima rilevazione qui sotto: peso, composizione e circonferenze resteranno nello storico del cliente.</div>';
  }
  h+='<h3 style="margin-top:18px">'+(edit?"Modifica rilevazione del "+fmtDate(edit.date):"Nuova rilevazione")+'</h3>'
    +'<div class="grid g4">'
    +fld("Data",'<input id="meas-date" type="date" value="'+(edit?edit.date:todayISO())+'">')
    +MEAS_FIELDS.map(function(f){
        var v=edit&&edit[f[0]]>0?edit[f[0]]:(f[0]==="height"&&c.height?c.height:"");
        return fld(f[1],'<input id="meas-'+f[0]+'" type="number" step="'+f[2]+'" min="0" value="'+v+'">');
      }).join("")
    +'</div>'
    +fld("Note rilevazione",'<input id="meas-notes" value="'+esc(edit?edit.notes||"":"")+'" placeholder="Es. a digiuno, post allenamento, strumento usato…">')
    +'<div class="row"><button class="btn" onclick="saveMeasurement(\''+cid+'\')">'+(edit?"Salva modifiche":"Registra misurazione")+'</button>'
    +(edit?'<button class="btn soft" onclick="UI.measEditId=null;render()">Annulla modifica</button>':"")
    +'<span class="small muted">Servono almeno data e peso; gli altri campi sono facoltativi. Peso, BF% e altezza aggiornano la cartella e i calcoli.</span></div>';
  if(meas.length){
    h+='<h3 style="margin-top:18px">Storico</h3><div class="tblwrap"><table>'
      +'<tr><th>Data</th><th class="num">Peso</th><th class="num">BMI</th><th class="num">BF%</th><th class="num">Massa magra</th><th class="num">Vita</th><th class="num">Fianchi</th><th>Note</th><th></th></tr>'
      +meas.slice().reverse().map(function(m){
        return '<tr><td>'+fmtDate(m.date)+'</td><td class="num">'+m.weight+' kg</td>'
          +'<td class="num">'+(measBMI(m,c)?r1(measBMI(m,c)):"—")+'</td>'
          +'<td class="num">'+(m.bf?m.bf+"%":"—")+'</td>'
          +'<td class="num">'+(measLeanKg(m)?r1(measLeanKg(m))+" kg":"—")+'</td>'
          +'<td class="num">'+(m.waist?m.waist+" cm":"—")+'</td>'
          +'<td class="num">'+(m.hips?m.hips+" cm":"—")+'</td>'
          +'<td class="small muted">'+esc(m.notes||"")+'</td>'
          +'<td class="num"><button class="iconbtn" title="Modifica" onclick="UI.measEditId=\''+m.id+'\';render()">✎</button> '
          +'<button class="iconbtn" title="Elimina" onclick="delMeasurement(\''+m.id+'\')">×</button></td></tr>';
      }).join("")
      +'</table></div>';
  }
  h+='</section>';
  return h;
}
function saveMeasurement(cid){
  var date=$("meas-date").value;
  var m={id:UI.measEditId||uid(),clientId:cid,date:date,notes:$("meas-notes").value.trim()};
  MEAS_FIELDS.forEach(function(f){m[f[0]]=num($("meas-"+f[0]).value,0)});
  if(!date||!(m.weight>0)){toast("Inserisci almeno data e peso");return}
  if(UI.measEditId){
    var i=S.measurements.findIndex(function(x){return x.id===UI.measEditId});
    if(i>=0)S.measurements[i]=m;else S.measurements.push(m);
  }else S.measurements.push(m);
  UI.measEditId=null;
  syncClientFromMeasurements(cid);
  save();render();toast("Misurazione salvata");
}
function delMeasurement(id){
  askConfirm("Eliminare questa rilevazione dallo storico?",function(){
    var m=byId(S.measurements,id);
    S.measurements=S.measurements.filter(function(x){return x.id!==id});
    if(UI.measEditId===id)UI.measEditId=null;
    if(m)syncClientFromMeasurements(m.clientId);
    save();render();toast("Rilevazione eliminata");
  });
}
