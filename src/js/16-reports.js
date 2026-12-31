/* ============ report e progressi ============ */
function lineChart(series,width,height){
  /* series: [{label,color,points:[{x:dateISO,y:num}]}] */
  var all=[];
  series.forEach(function(s){s.points.forEach(function(p){all.push(p)})});
  if(all.length<2)return '<p class="muted small">Servono almeno due rilevazioni per disegnare il grafico.</p>';
  var dates=all.map(function(p){return new Date(p.x).getTime()});
  var minT=Math.min.apply(null,dates),maxT=Math.max.apply(null,dates);
  if(maxT===minT)maxT=minT+86400000;
  var padL=44,padR=14,padT=14,padB=30;
  var W=width||640,H=height||240;
  function X(t){return padL+(t-minT)/(maxT-minT)*(W-padL-padR)}
  var out='<svg viewBox="0 0 '+W+" "+H+'" style="width:100%;height:auto" role="img" aria-label="Grafico andamento">';
  series.forEach(function(s){
    if(s.points.length<2)return;
    var ys=s.points.map(function(p){return p.y});
    var minY=Math.min.apply(null,ys),maxY=Math.max.apply(null,ys);
    var span=(maxY-minY)||1;minY-=span*0.15;maxY+=span*0.15;
    function Y(v){return padT+(1-(v-minY)/(maxY-minY))*(H-padT-padB)}
    for(var g=0;g<=3;g++){
      var gv=minY+(maxY-minY)*g/3,gy=Y(gv);
      out+='<line x1="'+padL+'" y1="'+gy+'" x2="'+(W-padR)+'" y2="'+gy+'" stroke="var(--line)"/>'
        +'<text x="'+(padL-6)+'" y="'+(gy+4)+'" font-size="11" fill="var(--muted)" text-anchor="end">'+r1(gv)+"</text>";
    }
    var pts=s.points.map(function(p){return X(new Date(p.x).getTime())+","+Y(p.y)}).join(" ");
    out+='<polyline points="'+pts+'" fill="none" stroke="'+s.color+'" stroke-width="2.5" stroke-linejoin="round"/>';
    s.points.forEach(function(p){
      out+='<circle cx="'+X(new Date(p.x).getTime())+'" cy="'+Y(p.y)+'" r="4" fill="'+s.color+'"><title>'+fmtDate(p.x)+": "+p.y+"</title></circle>";
    });
  });
  out+='<text x="'+padL+'" y="'+(H-8)+'" font-size="11" fill="var(--muted)">'+fmtDate(new Date(minT).toISOString().slice(0,10))+"</text>"
    +'<text x="'+(W-padR)+'" y="'+(H-8)+'" font-size="11" fill="var(--muted)" text-anchor="end">'+fmtDate(new Date(maxT).toISOString().slice(0,10))+"</text>";
  out+="</svg>";
  out+='<div class="row small">'+series.map(function(s){
    return '<span><span class="chip" style="background:'+s.color+';color:#fff">&nbsp;</span> '+esc(s.label)+"</span>"}).join("")+"</div>";
  return out;
}
function viewReport(){
  var cid=UI.reportClient;
  if(!byId(S.clients,cid))cid=S.clients.length?S.clients[0].id:"";
  UI.reportClient=cid;
  var h="<h1>Report e analisi progressi</h1>"
    +'<div class="row"><label style="margin:0">Cliente</label><select style="width:auto" onchange="UI.reportClient=this.value;UI.reportField=\'\';render()">'
    +S.clients.map(function(c){return '<option value="'+c.id+'"'+(c.id===cid?" selected":"")+">"+esc(c.name)+"</option>"}).join("")
    +"</select></div>";
  if(!cid)return h+'<div class="empty" style="margin-top:14px"><div class="big">Nessun cliente</div>Crea un cliente per vedere report, misurazioni e progressi.<div style="margin-top:14px"><button class="btn" onclick="addClient()">Crea il primo cliente</button></div></div>';
  var meas=S.measurements.filter(function(m){return m.clientId===cid}).sort(function(a,b){return a.date<b.date?-1:1});
  var first=meas[0],last=meas[meas.length-1];
  h+=measurementsSection(cid);
  /* dati moduli nel tempo */
  var numericFields={};
  S.responses.filter(function(r){return r.clientId===cid}).forEach(function(r){
    Object.keys(r.values).forEach(function(k){
      if(isFinite(parseFloat(r.values[k])))numericFields[k]=true;
    });
  });
  var fieldNames=Object.keys(numericFields);
  h+='<section class="card" style="margin-top:14px"><h2>Dati dei moduli nel tempo</h2>';
  if(!fieldNames.length)h+='<p class="muted">Nessun dato numerico dai moduli per questo cliente. Compila un modulo con campi numero (es. check settimanale).</p>';
  else{
    if(fieldNames.indexOf(UI.reportField)<0)UI.reportField=fieldNames[0];
    h+=fld("Campo da graficare",'<select style="width:auto" onchange="UI.reportField=this.value;render()">'
      +fieldNames.map(function(f){return '<option'+(f===UI.reportField?" selected":"")+">"+esc(f)+"</option>"}).join("")+"</select>");
    var pts=S.responses.filter(function(r){return r.clientId===cid&&isFinite(parseFloat(r.values[UI.reportField]))})
      .sort(function(a,b){return a.date<b.date?-1:1})
      .map(function(r){return{x:r.date,y:parseFloat(r.values[UI.reportField])}});
    if(pts.length){
      var delta=pts[pts.length-1].y-pts[0].y;
      h+='<p>Ultimo valore: <strong>'+pts[pts.length-1].y+"</strong> · variazione nel periodo: <strong>"+(delta>0?"+":"")+r1(delta)+"</strong> ("+pts.length+" rilevazioni)</p>";
    }
    h+=lineChart([{label:UI.reportField,color:"#24507e",points:pts}]);
  }
  h+="</section>";
  /* foto progressi */
  var photos=S.photos.filter(function(p){return p.clientId===cid}).sort(function(a,b){return a.date<b.date?-1:1});
  h+='<section class="card" style="margin-top:14px"><div class="row between"><h2>Confronto foto progressi</h2>'
    +'<button class="btn" onclick="pickPhoto()" '+(photos.length>=4?"disabled":"")+'>Aggiungi foto</button></div>'
    +'<p class="small muted">Fino a 4 foto affiancate. Le immagini vengono ridimensionate e salvate solo su questo dispositivo, mai inviate online. Esporta backup regolari.</p>';
  if(!photos.length)h+='<div class="empty">Nessuna foto per questo cliente.</div>';
  else h+='<div class="photos">'+photos.map(function(p){
    return '<figure><img src="'+p.data+'" alt="Foto progressi del '+fmtDate(p.date)+'"><figcaption class="row between small" style="margin-top:6px"><span>'+fmtDate(p.date)+(p.weight?" · "+p.weight+" kg":"")+'</span>'
      +'<button class="iconbtn" title="Elimina foto" onclick="delPhoto(\''+p.id+'\')">×</button></figcaption></figure>';
  }).join("")+"</div>";
  h+="</section>";
  return h;
}
function pickPhoto(){
  var input=$("photofile");
  input.onchange=function(){
    var file=input.files[0];input.value="";
    if(!file)return;
    resizeImage(file,720,function(dataUrl){
      var meas=S.measurements.filter(function(m){return m.clientId===UI.reportClient}).sort(function(a,b){return a.date<b.date?-1:1});
      S.photos.push({id:uid(),clientId:UI.reportClient,date:todayISO(),data:dataUrl,weight:meas.length?meas[meas.length-1].weight:null});
      save();render();toast("Foto progressi aggiunta (solo in locale)");
    });
  };
  input.click();
}
function delPhoto(id){S.photos=S.photos.filter(function(p){return p.id!==id});save();render()}
