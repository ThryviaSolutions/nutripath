/* ============ NutriPath: logo e accesso locale ============ */
var LOGO_SRC="__NUTRIPATH_LOGO_DATA_URI__";
function applyLogos(){var imgs=document.querySelectorAll("img[data-logo]");for(var i=0;i<imgs.length;i++)imgs[i].src=LOGO_SRC}
function sha256Hex(str){
  var K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  function rr(x,n){return (x>>>n)|(x<<(32-n))}
  var bytes=[],utf=unescape(encodeURIComponent(str)),i,j;
  for(i=0;i<utf.length;i++)bytes.push(utf.charCodeAt(i)&255);
  var bitLen=bytes.length*8;
  bytes.push(0x80);
  while(bytes.length%64!==56)bytes.push(0);
  for(i=7;i>=0;i--)bytes.push(Math.floor(bitLen/Math.pow(2,i*8))&255);
  var w=new Array(64);
  for(j=0;j<bytes.length;j+=64){
    for(i=0;i<16;i++)w[i]=(bytes[j+i*4]<<24)|(bytes[j+i*4+1]<<16)|(bytes[j+i*4+2]<<8)|bytes[j+i*4+3];
    for(i=16;i<64;i++){
      var s0=rr(w[i-15],7)^rr(w[i-15],18)^(w[i-15]>>>3);
      var s1=rr(w[i-2],17)^rr(w[i-2],19)^(w[i-2]>>>10);
      w[i]=(w[i-16]+s0+w[i-7]+s1)|0;
    }
    var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
    for(i=0;i<64;i++){
      var S1=rr(e,6)^rr(e,11)^rr(e,25),ch=(e&f)^(~e&g);
      var t1=(h+S1+ch+K[i]+w[i])|0;
      var S0=rr(a,2)^rr(a,13)^rr(a,22),mj=(a&b)^(a&c)^(b&c);
      var t2=(S0+mj)|0;
      h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;
    }
    H[0]=(H[0]+a)|0;H[1]=(H[1]+b)|0;H[2]=(H[2]+c)|0;H[3]=(H[3]+d)|0;
    H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0;
  }
  return H.map(function(x){return ("00000000"+(x>>>0).toString(16)).slice(-8)}).join("");
}
var AUTH_SALT="NutriPath::auth::v1::";
var AUTH_KEY="nutripathAuthV1";
/* Modalità DEMO: solo versione web pubblica (*.github.io) o ?demo=1 per test.
   In demo niente login/registrazione e dati esempio in chiave separata.
   Installabile (127.0.0.1/localhost/file) invariata: registrazione + login. */
var NP_DEMO=(/(^|\.)github\.io$/i.test(location.hostname)||/[?&]demo=1(&|$)/.test(location.search));
function demoBadge(){return NP_DEMO?' <span class="demobadge">DEMO</span>':""}
function demoBannerHtml(){
  return NP_DEMO?'<div class="demobanner" role="note"><span class="demobadge">DEMO</span>'
    +'VERSIONE DEMO — senza login, con dati di esempio fittizi. I dati sono salvati solo in questo browser: '
    +'non usarla per clienti reali. Per il lavoro vero usa la versione installabile NutriPath per Windows '
    +'(registrazione, login e dati nella cartella di installazione).</div>':"";
}

/* Bridge dati locale v2: se NutriPath è servita dall'eseguibile locale,
   stato e credenziali (hash) vivono nel file dati/nutripath-dati.json
   della cartella di installazione (endpoint /api/data su 127.0.0.1).
   Il file è la fonte principale; localStorage resta cache/fallback.
   Ogni salvataggio dichiara la revisione letta: se un'altra finestra ha
   già salvato, il server risponde 409 invece di sovrascrivere in silenzio.
   Aperta come file:// o senza endpoint: comportamento classico nel browser. */
var NP_BRIDGE={active:false,loading:false,timer:null,path:"",revision:null,conflict:false};
var NP_FILE_STATE=null,NP_FILE_AUTH=null;
function npParse(raw){try{return raw?JSON.parse(raw):null}catch(e){return null}}
function npLocalState(){return npParse(localStorage.getItem("nutripathV1"))}
function npLocalAuth(){var r=npParse(localStorage.getItem(AUTH_KEY));return (r&&r.u&&r.p)?r:null}
function npPayload(){
  var st=(typeof S!=="undefined"&&S)?S:(NP_FILE_STATE||npLocalState());
  var au=NP_FILE_AUTH||npLocalAuth();
  return {
    format:"nutripath-data",
    version:2,
    schemaVersion:(st&&st.schemaVersion)||1,
    savedAt:new Date().toISOString(),
    baseRevision:NP_BRIDGE.revision,
    state:st||null,
    auth:au||null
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
  if(NP_DEMO)return "VERSIONE DEMO: dati di esempio salvati solo in questo browser (chiave demo separata). Non usare per clienti reali: per il lavoro vero usa la versione installabile con login.";
  return NP_BRIDGE.active
    ? "Dati salvati in: cartella dati dell'installazione (dati/nutripath-dati.json, con backup automatici in backup/). Il browser ne conserva solo una copia di riserva."
    : "Dati salvati in: browser (memoria locale di questo browser). Avvia NutriPath dall'exe installato per salvarli in file nella cartella di installazione.";
}
function bridgeInit(){
  if(NP_DEMO)return Promise.resolve(false);
  var host=location.hostname;
  if(!/^https?:$/.test(location.protocol)||(host!=="127.0.0.1"&&host!=="localhost"&&host!=="::1")){
    return Promise.resolve(false);
  }
  NP_BRIDGE.loading=true;
  var btn=$("login-btn");var btnTxt=btn?btn.textContent:"";
  var rbtn=$("reg-btn");var rbtnTxt=rbtn?rbtn.textContent:"";
  if(btn){btn.disabled=true;btn.textContent=npTranslateText("Caricamento dati…")}
  if(rbtn){rbtn.disabled=true;rbtn.textContent=npTranslateText("Caricamento dati…")}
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
      var fileAuth=(data&&data.auth&&data.auth.u&&data.auth.p)?data.auth:null;
      var localState=npLocalState(),localAuth=npLocalAuth();
      /* Migrazione: il file vince se presente; ciò che manca nel file
         viene recuperato dal browser e scritto nel file. */
      NP_FILE_STATE=fileState||localState||null;
      NP_FILE_AUTH=fileAuth||localAuth||null;
      try{
        if(NP_FILE_STATE)localStorage.setItem("nutripathV1",JSON.stringify(NP_FILE_STATE));
        if(NP_FILE_AUTH)localStorage.setItem(AUTH_KEY,JSON.stringify(NP_FILE_AUTH));
      }catch(e){}
      if((!fileState&&localState)||(!fileAuth&&localAuth))npPersistNow();
      return true;
    })
    .catch(function(){NP_BRIDGE.active=false;return false})
    .then(function(ok){
      NP_BRIDGE.loading=false;
      if(btn){btn.disabled=false;btn.textContent=btnTxt||"Accedi"}
      if(rbtn){rbtn.disabled=false;rbtn.textContent=rbtnTxt||"Crea account e inizia"}
      return ok;
    });
}
function saveAuthRecord(rec){
  NP_FILE_AUTH=rec;
  try{localStorage.setItem(AUTH_KEY,JSON.stringify(rec))}catch(e){}
  npSchedulePersist();
}
function authRecord(){
  if(NP_FILE_AUTH&&NP_FILE_AUTH.u&&NP_FILE_AUTH.p)return NP_FILE_AUTH;
  try{var r=JSON.parse(localStorage.getItem(AUTH_KEY)||"null");if(r&&r.u&&r.p)return r}catch(e){}
  return null;
}
/* Account locale: registrazione al primo avvio, poi sempre login.
   Nessuna credenziale predefinita. Solo hash SHA-256 con salt. */
var NP_SESSION=false;
function hasAccount(){var r=authRecord();return !!(r&&r.u&&r.p)}
function authError(id,msg){var e=$(id);if(e){e.textContent=npTranslateText(msg);e.classList.add("show")}}
function showAuthForms(){
  var has=hasAccount();
  var lf=$("login-form"),rf=$("register-form");
  if(lf)lf.style.display=has?"":"none";
  if(rf)rf.style.display=has?"none":"";
  var f=has?$("login-user"):$("reg-user");
  if(f)f.focus();
}
function doRegister(ev){
  if(ev)ev.preventDefault();
  if(NP_BRIDGE.loading)return false;
  if(hasAccount()){showAuthForms();return false}
  var name=$("reg-name").value.trim();
  var user=$("reg-user").value.trim().toLowerCase();
  var pass=$("reg-pass").value,conf=$("reg-conf").value;
  if(user.length<3){authError("reg-error","Scegli un nome utente di almeno 3 caratteri.");return false}
  if(!/^[a-z0-9._-]+$/.test(user)){authError("reg-error","Nome utente: usa solo lettere, numeri, punto, trattino o underscore.");return false}
  if(pass.length<8){authError("reg-error","La password deve avere almeno 8 caratteri.");return false}
  if(pass!==conf){authError("reg-error","La conferma non coincide con la password.");return false}
  saveAuthRecord({u:sha256Hex(AUTH_SALT+"user:"+user),p:sha256Hex(AUTH_SALT+"pass:"+pass),name:name,createdAt:new Date().toISOString()});
  NP_SESSION=true;
  $("reg-pass").value="";$("reg-conf").value="";
  startApp();
  toast("Account creato: benvenuto in NutriPath");
  return false;
}
function changeUsername(){
  var cur=$("acct-cur2").value,nw=$("acct-newuser").value.trim().toLowerCase();
  var rec=authRecord();if(!rec)return;
  if(sha256Hex(AUTH_SALT+"pass:"+cur)!==rec.p){toast("La password attuale non è corretta");return}
  if(nw.length<3||!/^[a-z0-9._-]+$/.test(nw)){toast("Nome utente non valido (minimo 3 caratteri: lettere, numeri, . _ -)");return}
  rec.u=sha256Hex(AUTH_SALT+"user:"+nw);
  saveAuthRecord(rec);
  $("acct-cur2").value="";$("acct-newuser").value="";
  toast("Nome utente aggiornato: usalo dal prossimo accesso");
}
function factoryReset(){
  askConfirm("RESET DI FABBRICA: verranno cancellati account, clienti, piani, misure, agenda, fatture e ogni altro dato di NutriPath su questo dispositivo. L'operazione non è reversibile. Esporta prima un backup JSON se ti serve conservarli. Continuare?",function(){
    askConfirm("Ultima conferma: cancellare davvero TUTTO e tornare alla registrazione iniziale?",function(){
      var theme=S?S.theme:"light";
      NP_FILE_AUTH=null;NP_FILE_STATE=null;
      try{localStorage.removeItem(AUTH_KEY);localStorage.removeItem(LS_KEY)}catch(e){}
      S=emptyState();S.theme=theme;
      if(NP_BRIDGE.active){
        fetch("/api/data",{method:"POST",keepalive:true,
          headers:{"Content-Type":"application/json","X-NutriPath-Bridge":"1"},
          body:JSON.stringify({format:"nutripath-data",version:2,schemaVersion:NP_SCHEMA_VERSION,savedAt:new Date().toISOString(),baseRevision:NP_BRIDGE.revision,state:null,auth:null})})
          .catch(function(){});
      }
      NP_SESSION=false;
      document.body.classList.remove("authed");
      $("main").innerHTML="";$("side").innerHTML="";
      showAuthForms();
      toast("NutriPath azzerata: crea il tuo account");
    });
  });
}
function isAuthed(){return NP_DEMO||NP_SESSION===true}
function togglePw(id,btn){
  var inp=$(id);if(!inp)return;
  var show=inp.type==="password";inp.type=show?"text":"password";
  if(btn)btn.textContent=npTranslateText(show?"Nascondi":"Mostra");
}
function loginError(msg){
  var e=$("login-error");e.textContent=npTranslateText(msg);e.classList.add("show");
}
function doLogin(ev){
  if(ev)ev.preventDefault();
  if(NP_BRIDGE.loading)return false;
  var user=$("login-user").value.trim().toLowerCase();
  var pass=$("login-pass").value;
  var rec=authRecord();
  if(!rec){showAuthForms();return false}
  var okUser=sha256Hex(AUTH_SALT+"user:"+user)===rec.u;
  var okPass=sha256Hex(AUTH_SALT+"pass:"+pass)===rec.p;
  if(!okUser||!okPass){
    loginError("Credenziali non corrette: controlla utente e password e riprova.");
    $("login-pass").value="";$("login-pass").focus();
    return false;
  }
  NP_SESSION=true;
  $("login-error").classList.remove("show");$("login-pass").value="";
  startApp();
  toast("Benvenuto in NutriPath");
  return false;
}
function doLogout(){
  if(NP_DEMO){toast("Versione DEMO senza login: non c'è una sessione da chiudere");return}
  NP_SESSION=false;
  document.body.classList.remove("authed");
  $("main").innerHTML="";$("side").innerHTML="";$("printarea").innerHTML="";
  closeModal();
  showAuthForms();
  toast("Sessione chiusa");
}
function changePassword(){
  var cur=$("acct-cur").value,nw=$("acct-new").value,cf=$("acct-conf").value;
  var rec=authRecord();
  if(sha256Hex(AUTH_SALT+"pass:"+cur)!==rec.p){toast("La password attuale non è corretta");return}
  if(nw.length<8){toast("La nuova password deve avere almeno 8 caratteri");return}
  if(nw!==cf){toast("La conferma non coincide con la nuova password");return}
  if(nw===cur){toast("La nuova password è uguale a quella attuale");return}
  rec.p=sha256Hex(AUTH_SALT+"pass:"+nw);
  saveAuthRecord(rec);
  $("acct-cur").value="";$("acct-new").value="";$("acct-conf").value="";
  toast("Password aggiornata: dal prossimo accesso usa la nuova");
}
function viewAccount(){
  if(NP_DEMO)return viewAccountDemo();
  var rec=authRecord()||{};
  return '<div class="pagehead"><div><h1>Impostazioni e account</h1><p class="muted">Profilo, sicurezza, dati e backup.</p></div></div>'
    +'<div class="grid g2">'
    +'<section class="card"><h2>Account</h2>'
    +'<p class="small">Professionista: <strong>'+esc(rec.name||"—")+'</strong>'
    +(rec.createdAt?'<br><span class="muted">Account creato il '+fmtDate(rec.createdAt.slice(0,10))+'</span>':"")+'</p>'
    +'<p class="small muted">Nome utente e password sono conservati solo come hash (impronta SHA-256 con salt), mai in chiaro e mai inviati online. A ogni nuovo avvio NutriPath chiede nome utente e password.</p>'
    +'<h3 style="margin-top:16px">Cambia nome utente</h3>'
    +fld("Nuovo nome utente",'<input id="acct-newuser" autocapitalize="none" spellcheck="false">')
    +fld("Password attuale",'<div class="pwwrap"><input id="acct-cur2" type="password" autocomplete="current-password"><button type="button" onclick="togglePw(\'acct-cur2\',this)">Mostra</button></div>')
    +'<button class="btn soft" onclick="changeUsername()">Aggiorna nome utente</button>'
    +'<h3 style="margin-top:20px">Cambia password</h3>'
    +fld("Password attuale",'<div class="pwwrap"><input id="acct-cur" type="password" autocomplete="current-password"><button type="button" onclick="togglePw(\'acct-cur\',this)">Mostra</button></div>')
    +fld("Nuova password (minimo 8 caratteri)",'<div class="pwwrap"><input id="acct-new" type="password" autocomplete="new-password"><button type="button" onclick="togglePw(\'acct-new\',this)">Mostra</button></div>')
    +fld("Conferma nuova password",'<div class="pwwrap"><input id="acct-conf" type="password" autocomplete="new-password"><button type="button" onclick="togglePw(\'acct-conf\',this)">Mostra</button></div>')
    +'<button class="btn" onclick="changePassword()">Aggiorna password</button></section>'
    +'<section class="card"><h2>Dati e backup</h2>'
    +'<p class="small"><strong>'+esc(npStorageLabel())+'</strong></p>'
    +'<div class="row"><button class="btn soft" onclick="exportJSON()">Esporta backup JSON</button>'
    +'<button class="btn soft" onclick="document.getElementById(\'importfile\').click()">Importa backup JSON</button>'
    +'<button class="btn soft" onclick="toggleTheme()">'+(S.theme==="dark"?"Tema chiaro":"Tema scuro")+'</button></div>'
    +'<h3 style="margin-top:20px">Sessione</h3>'
    +'<p class="small muted">La sessione vive solo in memoria: chiudendo o ricaricando la pagina, NutriPath chiede di nuovo nome utente e password.</p>'
    +'<button class="btn" onclick="doLogout()">Esci</button>'
    +'<h3 style="margin-top:20px">Password dimenticata</h3>'
    +'<p class="small muted">Non esiste recupero password né credenziale di emergenza. Se sei fuori, le sole strade sono ripristinare un backup JSON su una installazione azzerata oppure il reset di fabbrica, che cancella account e dati.</p>'
    +'<h3 style="margin-top:20px">Zona pericolosa</h3>'
    +'<p class="small muted">Il reset di fabbrica cancella account e tutti i dati su questo dispositivo e riporta alla registrazione iniziale.</p>'
    +'<button class="btn danger" onclick="factoryReset()">Reset di fabbrica</button>'
    +'</section>'+langCardHtml()+'</div>';
}
