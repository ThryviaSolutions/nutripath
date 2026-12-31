/* ============ avvio e importazione ============ */
$("importfile").addEventListener("change",function(){
  if(!isAuthed())return;
  var file=this.files[0];this.value="";
  if(!file)return;
  var reader=new FileReader();
  reader.onload=function(){
    try{
      var data=JSON.parse(reader.result);
      if(!data||!Array.isArray(data.clients)||!Array.isArray(data.plans)||!Array.isArray(data.foods))
        throw new Error("formato");
      askConfirm("Importare il backup? I dati attuali in locale verranno sostituiti.",function(){
        S=data;ensureStateShape();migrateClients();save();applyTheme();
        UI.view="dashboard";UI.clientId=null;UI.openPlans=[];UI.activePlan=null;UI.invoiceId=null;UI.moduleFill=null;
        render();toast("Backup importato correttamente");
      });
    }catch(e){toast("File non valido: serve un backup JSON esportato da NutriPath")}
  };
  reader.readAsText(file);
});
function startApp(){
  if(UI.view==="home")UI.view="dashboard";
  if(!S){
    load();
    var fp=S.plans.find(function(p){return !p.isTemplate})||S.plans[0];
    if(fp){UI.openPlans=[fp.id];UI.activePlan=fp.id}
  }
  applyTheme();
  document.body.classList.add("authed");
  render();
}
applyLogos();document.documentElement.lang=NP_LANG;npRefreshLangSlots();npTranslateDOM(document.getElementById("login"));npTranslateDOM(document.getElementById("modal"));npTranslateDOM(document.getElementById("topbar"));
if(NP_DEMO){
  document.title="NutriPath DEMO — Coaching & Clinical Platform";
  var badges=document.querySelectorAll("[data-demo-badge]");
  for(var bi=0;bi<badges.length;bi++)badges[bi].style.display="";
  var lb=$("logoutbtn-m");if(lb)lb.style.display="none";
  startApp();
  toast("VERSIONE DEMO senza login: dati di esempio, non usare per clienti reali");
}else{
  bridgeInit().then(function(){
    showAuthForms();npTranslateDOM(document.getElementById("login"));
  });
}
