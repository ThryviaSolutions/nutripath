/* ============ NutriPath: logo, modalità demo e dati locali ============ */
var LOGO_SRC="__NUTRIPATH_LOGO_DATA_URI__";
function applyLogos(){var imgs=document.querySelectorAll("img[data-logo]");for(var i=0;i<imgs.length;i++)imgs[i].src=LOGO_SRC}
/* Modalità DEMO: solo versione web pubblica (*.github.io) o ?demo=1 per test.
   In demo dati esempio in chiave separata. La versione locale si apre
   direttamente, senza registrazione né accesso. */
var NP_DEMO=(/(^|\.)github\.io$/i.test(location.hostname)||/[?&]demo=1(&|$)/.test(location.search));
function demoBadge(){return NP_DEMO?' <span class="demobadge">DEMO</span>':""}
function demoBannerHtml(){
  return NP_DEMO?'<div class="demobanner" role="note"><span class="demobadge">DEMO</span>'
    +'VERSIONE DEMO — dati di esempio fittizi salvati solo in questo browser: '
    +'non usarla per clienti reali. Per il lavoro vero usa la versione locale NutriPath per Windows, '
    +'con dati nella cartella di installazione.</div>':"";
}

/* Bridge dati locale v2: se NutriPath è servita dall'eseguibile locale,
   lo stato vive nel file dati/nutripath-dati.json
   della cartella di installazione (endpoint /api/data su 127.0.0.1).
   Il file è la fonte principale; localStorage resta cache/fallback.
   Ogni salvataggio dichiara la revisione letta: se un'altra finestra ha
   già salvato, il server risponde 409 invece di sovrascrivere in silenzio.
   Aperta come file:// o senza endpoint: comportamento classico nel browser. */
var NP_BRIDGE={active:false,loading:false,timer:null,path:"",revision:null,conflict:false};
var NP_FILE_STATE=null;
function npParse(raw){try{return raw?JSON.parse(raw):null}catch(e){return null}}
function npLocalState(){return npParse(localStorage.getItem("nutripathV1"))}
function npPayload(){
  var st=(typeof S!=="undefined"&&S)?S:(NP_FILE_STATE||npLocalState());
  return {
    format:"nutripath-data",
    version:2,
    schemaVersion:(st&&st.schemaVersion)||1,
    savedAt:new Date().toISOString(),
    baseRevision:NP_BRIDGE.revision,
    state:st||null,
    auth:null
  };
}
function npPersistNow(){
  if(!NP_BRIDGE.active||NP_BRIDGE.conflict)return Promise.resolve(false);
  return fetch("/api/data",{method:"POST",keepalive:true,
    headers:{"Content-Type":"application/json","X-NutriPath-Bridge":"1"},
    body:JSON.stringify(npPayload())})
    .then(function(r){
      if(r.status===409){
        NP_BRIDGE.conflict=true;
        toast("Dati modificati in un'altra finestra: ricarica NutriPath prima di continuare, così non sovrascrivi le modifiche più recenti.");
        return false;
      }
      if(!r.ok)return false;
      return r.json().catch(function(){return null}).then(function(data){
        if(data&&data.revision)NP_BRIDGE.revision=data.revision;
        return true;
      });
    }).catch(function(){return false});
}
function npSchedulePersist(){
  if(!NP_BRIDGE.active)return;
  if(NP_BRIDGE.timer)clearTimeout(NP_BRIDGE.timer);
  NP_BRIDGE.timer=setTimeout(function(){NP_BRIDGE.timer=null;npPersistNow()},400);
}
function npFlushPersist(){
  if(!NP_BRIDGE.active)return;
  if(NP_BRIDGE.timer){clearTimeout(NP_BRIDGE.timer);NP_BRIDGE.timer=null}
  npPersistNow();
}
try{
  window.addEventListener("pagehide",npFlushPersist);
  document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")npFlushPersist()});
}catch(e){}
function npStorageLabel(){
  if(NP_DEMO)return "VERSIONE DEMO: dati di esempio salvati solo in questo browser (chiave demo separata). Non usare per clienti reali: per il lavoro vero usa la versione locale installabile.";
  return NP_BRIDGE.active
    ? "Dati salvati in: cartella dati dell'installazione (dati/nutripath-dati.json, con backup automatici in backup/). Il browser ne conserva solo una copia di riserva."
    : "Dati salvati in: browser (memoria locale di questo browser). Avvia NutriPath dall'exe installato per salvarli in file nella cartella di installazione.";
}
function bridgeInit(){
  if(NP_DEMO)return Promise.resolve(false);
  var host=location.hostname;
  if(typeof fetch!=="function"||!/^https?:$/.test(location.protocol)||(host!=="127.0.0.1"&&host!=="localhost"&&host!=="::1")){
    return Promise.resolve(false);
  }
  NP_BRIDGE.loading=true;
  var ctrl=(typeof AbortController!=="undefined")?new AbortController():null;
  var to=ctrl?setTimeout(function(){ctrl.abort()},2500):null;
  return fetch("/api/data",{headers:{"X-NutriPath-Bridge":"1"},cache:"no-store",signal:ctrl?ctrl.signal:undefined})
    .then(function(r){
      if(to)clearTimeout(to);
      if(!r.ok||r.headers.get("X-NutriPath-Bridge")!=="1")throw new Error("no-bridge");
      return r.json();
    })
    .then(function(data){
      NP_BRIDGE.active=true;
      NP_BRIDGE.path=(data&&data.path)||"dati/nutripath-dati.json";
      NP_BRIDGE.revision=(data&&data.revision)||null;
      NP_BRIDGE.conflict=false;
      var fileState=(data&&data.state&&typeof data.state==="object")?data.state:null;
      var localState=npLocalState();
      /* Migrazione: il file vince se presente; ciò che manca nel file
         viene recuperato dal browser e scritto nel file. */
      NP_FILE_STATE=fileState||localState||null;
      try{
        if(NP_FILE_STATE)localStorage.setItem("nutripathV1",JSON.stringify(NP_FILE_STATE));
      }catch(e){}
      if(!fileState&&localState)npPersistNow();
      return true;
    })
    .catch(function(){NP_BRIDGE.active=false;return false})
    .then(function(ok){NP_BRIDGE.loading=false;return ok});
}
function factoryReset(){
  askConfirm("RESET DI FABBRICA: verranno cancellati clienti, piani, misure, agenda, fatture e ogni altro dato di NutriPath su questo dispositivo. L'operazione non è reversibile. Esporta prima un backup JSON se ti serve conservarli. Continuare?",function(){
    askConfirm("Ultima conferma: cancellare davvero TUTTI i dati?",function(){
      var theme=S?S.theme:"light";
      NP_FILE_STATE=null;
      try{localStorage.removeItem(LS_KEY)}catch(e){}
      S=emptyState();S.theme=theme;
      if(NP_BRIDGE.active){
        fetch("/api/data",{method:"POST",keepalive:true,
          headers:{"Content-Type":"application/json","X-NutriPath-Bridge":"1"},
          body:JSON.stringify({format:"nutripath-data",version:2,schemaVersion:NP_SCHEMA_VERSION,savedAt:new Date().toISOString(),baseRevision:NP_BRIDGE.revision,state:null,auth:null})})
          .catch(function(){});
      }
      UI.view="dashboard";UI.clientId=null;UI.openPlans=[];UI.activePlan=null;UI.invoiceId=null;UI.moduleFill=null;
      render();
      toast("NutriPath azzerata");
    });
  });
}
function viewAccount(){
  if(NP_DEMO)return viewAccountDemo();
  return '<div class="pagehead"><div><h1>Impostazioni</h1><p class="muted">Dati, backup e aspetto.</p></div></div>'
    +'<div class="grid g2">'
    +'<section class="card"><h2>Dati e backup</h2>'
    +'<p class="small"><strong>'+esc(npStorageLabel())+'</strong></p>'
    +'<div class="row"><button class="btn soft" onclick="exportJSON()">Esporta backup JSON</button>'
    +'<button class="btn soft" onclick="document.getElementById(\'importfile\').click()">Importa backup JSON</button>'
    +'<button class="btn soft" onclick="toggleTheme()">'+(S.theme==="dark"?"Tema chiaro":"Tema scuro")+'</button></div>'
    +'<h3 style="margin-top:20px">Zona pericolosa</h3>'
    +'<p class="small muted">Il reset di fabbrica cancella tutti i dati su questo dispositivo.</p>'
    +'<button class="btn danger" onclick="factoryReset()">Reset di fabbrica</button>'
    +'</section>'+langCardHtml()+'</div>';
}
