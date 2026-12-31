/* ============ stato interfaccia ============ */
var UI={view:"dashboard",measEditId:null,clientId:null,openPlans:[],activePlan:null,activeDay:{},foodSearch:"",calcClient:"",
  timelineClient:"",timelineMode:"elenco",timelineMonth:todayISO().slice(0,7),
  moduleFill:null,printClientId:null,planClientId:null,renamingPlanId:null,reportClient:"",reportField:"",agendaFilter:"",libraryFilter:"",invoiceId:null,
  suggester:null,editingFoodItem:null,mealVariantView:{},smart:{kcal:"",p:"",c:"",g:""},calc:{}};
var NP_NAV_HISTORY=[],NP_NAV_LAST=null,NP_NAV_RESTORING=false;
function navSnapshot(){
  return {view:UI.view,clientId:UI.clientId,activePlan:UI.activePlan,openPlans:UI.openPlans.slice(),
    activeDay:JSON.parse(JSON.stringify(UI.activeDay||{})),invoiceId:UI.invoiceId,
    moduleFill:UI.moduleFill?JSON.parse(JSON.stringify(UI.moduleFill)):null,
    measEditId:UI.measEditId,planClientId:UI.planClientId,printClientId:UI.printClientId};
}
function navSignature(state){return JSON.stringify(state)}
function trackNavigation(){
  var current=navSnapshot(),sig=navSignature(current);
  if(NP_NAV_LAST&&NP_NAV_LAST.sig!==sig&&!NP_NAV_RESTORING){
    NP_NAV_HISTORY.push(NP_NAV_LAST.state);
    if(NP_NAV_HISTORY.length>50)NP_NAV_HISTORY.shift();
  }
  NP_NAV_LAST={state:current,sig:sig};
}
function goBack(){
  var prev=NP_NAV_HISTORY.pop();if(!prev)return;
  NP_NAV_RESTORING=true;
  UI.view=prev.view;UI.clientId=prev.clientId;UI.activePlan=prev.activePlan;
  UI.openPlans=prev.openPlans.slice();UI.activeDay=JSON.parse(JSON.stringify(prev.activeDay||{}));
  UI.invoiceId=prev.invoiceId;UI.moduleFill=prev.moduleFill?JSON.parse(JSON.stringify(prev.moduleFill)):null;
  UI.measEditId=prev.measEditId;UI.planClientId=prev.planClientId;UI.printClientId=prev.printClientId;
  UI.editingFoodItem=null;UI.suggester=null;UI.renamingPlanId=null;
  render();window.scrollTo(0,0);NP_NAV_RESTORING=false;
}
function backButtonHtml(){
  return '<div class="backrow"><button class="backbtn" onclick="goBack()" title="Torna alla scheda precedente" aria-label="Torna alla scheda precedente"'
    +(NP_NAV_HISTORY.length?"":" disabled")+'>←</button></div>';
}
function go(view){UI.view=view;$("side").classList.remove("open");render();window.scrollTo(0,0)}
/* Pulsanti della barra laterale: tornano sempre alla scheda principale
   della sezione, chiudendo dettaglio cliente, editor piano, fattura,
   modulo in compilazione e modifiche in corso. */
function goMain(view){
  UI.clientId=null;UI.activePlan=null;UI.invoiceId=null;UI.moduleFill=null;
  UI.measEditId=null;UI.editingFoodItem=null;UI.suggester=null;
  go(view);
}
function icon(path){return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>'}
var NAV=[
 ["Principale",[["dashboard","Dashboard",'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'],
      ["clienti","Clienti",'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M17.5 15.3c2 .6 3.4 2 4 4.7"/>'],
      ["agenda","Agenda",'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>']]],
 ["Nutrizione",[["piani","Piani alimentari",'<path d="M5 3h14v18H5z"/><path d="M9 8h6M9 12h6M9 16h4"/>'],
      ["alimenti","Alimenti",'<path d="M12 3c-4 0-7 3-7 7 0 5 4 11 7 11s7-6 7-11c0-4-3-7-7-7z"/><path d="M12 3c0-1.5 1-2.5 2.5-3"/>'],
      ["stampa","Stampa e PDF",'<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>']]],
 ["Analisi",[["calcoli","Calcoli",'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>'],
      ["timeline","Fasi e percorso",'<path d="M4 5h10M4 12h16M4 19h7"/><circle cx="18" cy="5" r="2"/><circle cx="15" cy="19" r="2"/>'],
      ["moduli","Moduli",'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h6M9 16h6"/>'],
      ["report","Report e progressi",'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>']]],
 ["Gestione",[["fatture","Fatture",'<path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21z"/><path d="M9 8h6M9 12h6"/>'],
      ["libreria","Libreria e modelli",'<path d="M4 4a2 2 0 0 1 2-2h13v18H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 1 2-2h13"/>']]],
 ["Sistema",[["account","Impostazioni",'<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/>'],
      ["funzioni","Guida e FAQ",'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5A2.5 2.5 0 1 1 12 12v1M12 17h.01"/>']]]
];
function renderNav(){
  var h='<div class="logocard"><img data-logo alt="NutriPath — Coaching &amp; Clinical Platform"></div>'
    +(NP_DEMO?'<span class="demobadge">DEMO</span><div class="tag">VERSIONE DEMO · dati di esempio, solo in questo browser</div>'
             :'<div class="tag">Coaching &amp; Clinical Platform · sul tuo dispositivo</div>');
  NAV.forEach(function(sec){
    if(sec[0])h+='<div class="navsec">'+sec[0]+"</div>";
    sec[1].forEach(function(n){
      h+='<button class="navbtn'+(UI.view===n[0]?" on":"")+'" onclick="goMain(\''+n[0]+'\')">'+icon(n[2])+(NP_DEMO&&n[0]==="account"?"Impostazioni DEMO":n[1])+"</button>";
    });
  });
  h+='<div class="foot">'+langSelectorHtml()+'<a class="panzerotto-btn" href="https://buymeacoffee.com/sciascillo" target="_blank" rel="noopener">🥟 Buy me a Panzerotto</a>'
    +(NP_DEMO
      ?'<div class="acct-user"><span class="dot"></span><span><strong>DEMO</strong> · dati di esempio</span></div>':'')
    +'<button class="btn soft sm" onclick="toggleTheme()">'+(S.theme==="dark"?"Tema chiaro":"Tema scuro")+"</button>"
    +'<button class="btn soft sm" onclick="exportJSON()">Esporta dati (JSON)</button>'
    +'<button class="btn soft sm" onclick="document.getElementById(\'importfile\').click()">Importa dati (JSON)</button>'
    +(NP_DEMO?'<button class="btn sm" onclick="resetDemoData()">Ripristina dati demo</button>':'')
    +'<div class="small muted" style="padding:2px 4px">'+esc(npStorageLabel())+'</div>'
    +"</div>";
  $("side").innerHTML=h;applyLogos();
  var tb=$("themebtn-m");if(tb)tb.innerHTML=S.theme==="dark"
    ?icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.5 4.5l1.5 1.5M18 18l1.5 1.5M19.5 4.5L18 6M6 18l-1.5 1.5"/>')
    :icon('<path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5z"/>');
}
function toggleTheme(){S.theme=S.theme==="dark"?"light":"dark";save();applyTheme();renderNav()}
function applyTheme(){if(!S)return;document.body.classList.toggle("dark",S.theme==="dark")}
function exportJSON(){
  var blob=new Blob([JSON.stringify(S,null,2)],{type:"application/json"});
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);
  a.download=(NP_DEMO?"nutripath-DEMO-backup-":"nutripath-backup-")+todayISO()+".json";a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
  toast("Backup JSON scaricato");
}
function render(){
  trackNavigation();
  renderNav();
  var v=UI.view,m=$("main");
  if(v==="home")m.innerHTML=viewDashboard();
  else if(v==="dashboard")m.innerHTML=viewDashboard();
  else if(v==="clienti")m.innerHTML=UI.clientId?viewClientDetail(UI.clientId):viewClients();
  else if(v==="piani")m.innerHTML=viewPlans();
  else if(v==="alimenti")m.innerHTML=viewFoods();
  else if(v==="calcoli")m.innerHTML=viewCalc();
  else if(v==="timeline")m.innerHTML=viewTimeline();
  else if(v==="moduli")m.innerHTML=viewModules();
  else if(v==="report")m.innerHTML=viewReport();
  else if(v==="stampa")m.innerHTML=viewPrint();
  else if(v==="agenda")m.innerHTML=viewAgenda();
  else if(v==="libreria")m.innerHTML=viewLibrary();
  else if(v==="fatture")m.innerHTML=viewInvoices();
  else if(v==="account")m.innerHTML=viewAccount();
  else if(v==="funzioni")m.innerHTML=viewFaq();
  else m.innerHTML=viewDashboard();
  m.innerHTML=backButtonHtml()+m.innerHTML;
  if(NP_DEMO)m.innerHTML=demoBannerHtml()+m.innerHTML;
  applyLogos();npTranslateDOM(document.getElementById("shell"));if(typeof paintCopySelection==="function")paintCopySelection();
}
