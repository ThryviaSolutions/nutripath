/* ============ moduli personalizzati ============ */
function viewModules(){
  var h="<h1>Moduli personalizzati</h1><p class=\"muted\">Costruisci schede di raccolta dati (check settimanali, diari, anamnesi) e compilale in studio insieme al cliente. Le risposte restano archiviate in locale.</p>"
    +'<button class="btn" onclick="addModule()">Nuovo modulo</button>';
  if(UI.moduleFill)h+=moduleFillHtml();
  S.modules.forEach(function(m){
    var resp=S.responses.filter(function(r){return r.moduleId===m.id}).sort(function(a,b){return a.date<b.date?1:-1});
    h+='<section class="card" style="margin-top:14px"><div class="row between"><div><h2>'+esc(m.name)+'</h2><p class="small muted">'+esc(m.desc)+"</p></div>"
      +'<div class="row"><button class="btn" onclick="startFill(\''+m.id+'\')">Compila</button>'
      +'<button class="btn danger sm" onclick="delModule(\''+m.id+'\')">Elimina modulo</button></div></div>'
      +'<div class="grid g2"><div><h3>Campi</h3>';
    m.fields.forEach(function(f,i){
      h+='<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">'
        +'<input value="'+esc(f.label)+'" style="flex:1;min-width:140px" onchange="updField(\''+m.id+"',"+i+",'label',this.value)\">"
        +'<select style="width:auto" onchange="updField(\''+m.id+"',"+i+",'type',this.value)\">"
        +[["testo","Testo"],["numero","Numero"],["scelta","Scelta multipla"],["foto","File / foto"]].map(function(t){
          return '<option value="'+t[0]+'"'+(f.type===t[0]?" selected":"")+">"+t[1]+"</option>"}).join("")
        +"</select>"
        +(f.type==="scelta"?'<input value="'+esc(f.options)+'" placeholder="Opzioni separate da virgola" style="flex:1;min-width:140px" onchange="updField(\''+m.id+"',"+i+",'options',this.value)\">":"")
        +'<button class="iconbtn" title="Elimina campo" onclick="delField(\''+m.id+"',"+i+')">×</button></div>';
    });
    h+='<button class="btn soft sm" style="margin-top:8px" onclick="addField(\''+m.id+'\')">+ Aggiungi campo</button></div>';
    h+="<div><h3>Risposte raccolte ("+resp.length+")</h3>";
    if(!resp.length)h+='<p class="muted small">Ancora nessuna risposta.</p>';
    resp.slice(0,8).forEach(function(r){
      h+='<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="row between"><strong class="small">'+esc(clientName(r.clientId))+" · "+fmtDate(r.date)+'</strong>'
        +'<button class="iconbtn" title="Elimina risposta" onclick="delResponse(\''+r.id+'\')">×</button></div>'
        +Object.keys(r.values).map(function(k){
          var v=r.values[k];
          if(typeof v==="string"&&v.indexOf("data:image")===0)return '<div class="small">'+esc(k)+': <img src="'+v+'" alt="Foto allegata" style="height:54px;border-radius:8px;vertical-align:middle"></div>';
          return '<div class="small"><span class="muted">'+esc(k)+":</span> "+esc(v)+"</div>";
        }).join("")+"</div>";
    });
    h+="</div></div></section>";
  });
  return h;
}
function addModule(){
  S.modules.push({id:uid(),name:"Nuovo modulo",desc:"",fields:[{id:uid(),label:"Campo 1",type:"testo",options:""}]});
  save();render();toast("Modulo creato: rinominalo e aggiungi i campi");
}
function delModule(id){
  var m=byId(S.modules,id);
  askConfirm("Eliminare il modulo “"+m.name+"” e le sue risposte?",function(){
    S.modules=S.modules.filter(function(x){return x.id!==id});
    S.responses=S.responses.filter(function(r){return r.moduleId!==id});
    save();render();
  });
}
function addField(mid){byId(S.modules,mid).fields.push({id:uid(),label:"Nuovo campo",type:"testo",options:""});save();render()}
function delField(mid,i){byId(S.modules,mid).fields.splice(i,1);save();render()}
function updField(mid,i,field,val){byId(S.modules,mid).fields[i][field]=val;save();render()}
function startFill(mid){
  UI.moduleFill={moduleId:mid,clientId:S.clients.length?S.clients[0].id:"",values:{}};
  render();window.scrollTo(0,0);
}
function moduleFillHtml(){
  var m=byId(S.modules,UI.moduleFill.moduleId);
  if(!m){UI.moduleFill=null;return ""}
  var h='<section class="card" style="margin-top:14px;border:2px solid var(--brand)"><div class="row between"><h2>Compila: '+esc(m.name)+'</h2>'
    +'<button class="iconbtn" onclick="UI.moduleFill=null;render()">×</button></div>'
    +fld("Cliente",'<select id="fill-client">'+S.clients.map(function(c){
      return '<option value="'+c.id+'"'+(UI.moduleFill.clientId===c.id?" selected":"")+">"+esc(c.name)+"</option>"}).join("")+"</select>");
  m.fields.forEach(function(f,i){
    var id="fill-"+i;
    if(f.type==="numero")h+=fld(f.label,'<input id="'+id+'" type="number" step="0.1">');
    else if(f.type==="scelta"){
      var opts=(f.options||"").split(",").map(function(s){return s.trim()}).filter(Boolean);
      h+=fld(f.label,'<select id="'+id+'"><option value="">— scegli —</option>'+opts.map(function(o){return "<option>"+esc(o)+"</option>"}).join("")+"</select>");
    }
    else if(f.type==="foto")h+=fld(f.label,'<div class="row"><button class="btn soft" onclick="pickModulePhoto('+i+')">Carica foto dal dispositivo</button><span id="fillphoto-'+i+'" class="small muted">Nessuna foto (verrà ridimensionata prima del salvataggio)</span></div>');
    else h+=fld(f.label,'<textarea id="'+id+'"></textarea>');
  });
  h+='<button class="btn" onclick="submitFill()">Salva risposta</button></section>';
  return h;
}
var pendingModulePhotos={};
function pickModulePhoto(i){
  var input=$("modulefile");
  input.onchange=function(){
    var file=input.files[0];input.value="";
    if(!file)return;
    resizeImage(file,800,function(dataUrl){
      pendingModulePhotos[i]=dataUrl;
      var el=$("fillphoto-"+i);
      if(el)el.innerHTML='Foto pronta: <img src="'+dataUrl+'" alt="Anteprima" style="height:44px;border-radius:8px;vertical-align:middle">';
    });
  };
  input.click();
}
function submitFill(){
  var m=byId(S.modules,UI.moduleFill.moduleId);
  var clientId=$("fill-client").value;
  if(!clientId){toast("Seleziona un cliente");return}
  var values={},missing=[];
  m.fields.forEach(function(f,i){
    if(f.type==="foto"){if(pendingModulePhotos[i])values[f.label]=pendingModulePhotos[i];return}
    var v=$("fill-"+i).value.trim();
    if(v)values[f.label]=v;else missing.push(f.label);
  });
  if(!Object.keys(values).length){toast("Compila almeno un campo");return}
  S.responses.push({id:uid(),moduleId:m.id,clientId:clientId,date:todayISO(),values:values});
  pendingModulePhotos={};UI.moduleFill=null;save();render();
  toast(missing.length?"Risposta salvata (campi vuoti: "+missing.join(", ")+")":"Risposta salvata");
}
function delResponse(id){S.responses=S.responses.filter(function(r){return r.id!==id});save();render()}
/* ridimensiona le foto prima di salvarle in locale */
function resizeImage(file,maxSide,cb){
  var reader=new FileReader();
  reader.onload=function(){
    var img=new Image();
    img.onload=function(){
      var scale=Math.min(1,maxSide/Math.max(img.width,img.height));
      var canvas=document.createElement("canvas");
      canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
      canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
      cb(canvas.toDataURL("image/jpeg",0.82));
    };
    img.onerror=function(){toast("Impossibile leggere l'immagine")};
    img.src=reader.result;
  };
  reader.readAsDataURL(file);
}
