/* ============ editor piani ============ */
function newPlanFor(clientId){
  var p={id:uid(),name:"Piano "+clientName(clientId),clientId:clientId,isTemplate:false,updated:todayISO(),days:[
    {id:uid(),name:"Giornata allenamento",type:"allenamento",week:[true,false,true,false,true,false,false],meals:[
      {id:uid(),name:"Colazione",items:[],altMeals:[]},{id:uid(),name:"Pranzo",items:[],altMeals:[]},{id:uid(),name:"Cena",items:[],altMeals:[]}]}]};
  S.plans.push(p);save();openPlan(p.id);toast("Nuovo piano creato");
}
function openPlanDblClick(event,id){
  if(UI.renamingPlanId===id)return;
  if(event.target.closest("button,input,select,textarea,a"))return;
  openPlan(id);
}
function openPlan(id){
  if(UI.openPlans.indexOf(id)<0)UI.openPlans.push(id);
  UI.activePlan=id;go("piani");
}
function closePlanTab(id){
  UI.openPlans=UI.openPlans.filter(function(x){return x!==id});
  if(UI.activePlan===id)UI.activePlan=UI.openPlans[UI.openPlans.length-1]||null;
  render();
}
function activePlanObj(){return byId(S.plans,UI.activePlan)}
function activeDayObj(plan){
  if(!plan||!plan.days.length)return null;
  var d=byId(plan.days,UI.activeDay[plan.id]);
  return d||plan.days[0];
}
function touch(plan){plan.updated=todayISO();save()}
function foodDatalist(){
  return '<datalist id="foodlist">'+S.foods.slice().sort(function(a,b){return a.name<b.name?-1:1}).map(function(f){
    return '<option value="'+esc(npTranslateText(f.name))+'">'+f.kcal+" kcal/100g</option>"}).join("")+"</datalist>";
}
function foodByName(name){
  name=(name||"").trim().toLowerCase();
  return S.foods.find(function(f){return f.name.toLowerCase()===name||npTranslateText(f.name).toLowerCase()===name})||null;
}
function plansForClient(clientId){
  return S.plans.filter(function(p){return !p.isTemplate&&p.clientId===clientId});
}
function planClientObj(){
  var client=byId(S.clients,UI.planClientId);
  if(client)return client;
  var active=activePlanObj();
  client=active&&!active.isTemplate?byId(S.clients,active.clientId):null;
  if(!client)client=S.clients.find(function(c){return plansForClient(c.id).length})||S.clients[0]||null;
  UI.planClientId=client?client.id:null;
  return client;
}
function startRenamePlan(id){
  UI.renamingPlanId=id;render();
  var input=document.getElementById("rename-plan-"+id);
  if(input){input.focus();input.select()}
}
function saveRenamePlan(id){
  var plan=byId(S.plans,id),input=document.getElementById("rename-plan-"+id);
  if(!plan||!input)return;
  var name=input.value.trim();
  if(!name){toast("Il nome del piano non può essere vuoto");input.focus();return}
  plan.name=name;plan.updated=todayISO();UI.renamingPlanId=null;save();render();toast("Piano rinominato");
}
function cancelRenamePlan(){UI.renamingPlanId=null;render()}
function planNameCell(p){
  if(UI.renamingPlanId!==p.id)return "<strong>"+esc(p.name)+"</strong>";
  return '<span class="row"><input id="rename-plan-'+esc(p.id)+'" value="'+esc(p.name)+'" style="flex:1;min-width:180px" '
    +'onkeydown="if(event.key===\'Enter\')saveRenamePlan(\''+p.id+'\');if(event.key===\'Escape\')cancelRenamePlan()">'
    +'<button class="btn sm" onclick="saveRenamePlan(\''+p.id+'\')">Salva</button>'
    +'<button class="btn soft sm" onclick="cancelRenamePlan()">Annulla</button></span>';
}
function selectPlanClient(name){
  var q=String(name||"").trim().toLowerCase();
  var client=S.clients.find(function(c){return String(c.name||"").trim().toLowerCase()===q});
  if(!client)return;
  UI.planClientId=client.id;render();
}
function viewPlans(){
  var h="<h1>Editor piani alimentari</h1>";
  h+=foodDatalist();
  /* schede aperte */
  h+='<div class="tabs">';
  UI.openPlans.forEach(function(pid){
    var p=byId(S.plans,pid);if(!p)return;
    h+='<button class="tab'+(pid===UI.activePlan?" on":"")+'" onclick="UI.activePlan=\''+pid+'\';render()">'
      +esc(p.name)+(p.isTemplate?' <span class="chip">modello</span>':"")
      +'<span class="x" title="Chiudi scheda" onclick="event.stopPropagation();closePlanTab(\''+pid+'\')">×</span></button>';
  });
  h+='<button class="tab" onclick="document.getElementById(\'planpicker\').scrollIntoView({behavior:\'smooth\'})">+ Apri piano</button></div>';
  var plan=activePlanObj();
  if(plan)h+=planEditor(plan);
  else h+='<div class="empty">Nessun piano aperto. Scegline uno dall\'elenco qui sotto o creane uno nuovo.</div>';
  /* elenco piani del cliente selezionato */
  var planClient=planClientObj();
  var clientPlans=planClient?plansForClient(planClient.id):[];
  var templates=S.plans.filter(function(p){return p.isTemplate});
  h+='<section class="card" id="planpicker" style="margin-top:18px"><div class="row between"><h2>Piani del cliente</h2>'
    +'<div class="row"><input list="plan-clients" value="'+esc(planClient?planClient.name:"")+'" placeholder="Cerca cliente…" autocomplete="off" style="width:auto;min-width:220px" oninput="selectPlanClient(this.value)" onchange="selectPlanClient(this.value)">'
    +'<datalist id="plan-clients">'+S.clients.map(function(c){return '<option value="'+esc(c.name)+'"></option>'}).join("")+'</datalist>'
    +'<button class="btn" onclick="newPlanFor(UI.planClientId)"'+(planClient?"":" disabled")+'>Nuovo piano</button>'
    +'<button class="btn ghost" onclick="newTemplate()">Nuovo modello</button></div></div>';
  if(!clientPlans.length)h+='<p class="muted">Nessun piano per questo cliente.</p>';
  else{
    h+='<div class="tblwrap"><table><tr><th>Nome</th><th class="hide-sm">Giornate</th><th class="hide-sm">Aggiornato</th><th></th></tr>';
    clientPlans.forEach(function(p){
      h+='<tr class="plan-row" title="Doppio clic per aprire" ondblclick="openPlanDblClick(event,\''+p.id+'\')"><td>'+planNameCell(p)+"</td>"
        +'<td class="hide-sm">'+p.days.length+'</td><td class="hide-sm">'+fmtDate(p.updated)+'</td>'
        +'<td class="num"><button class="btn soft sm" onclick="openPlan(\''+p.id+'\')">Apri</button> '
        +'<button class="btn soft sm" title="Rinomina piano" aria-label="Rinomina '+esc(p.name)+'" onclick="startRenamePlan(\''+p.id+'\')">✎</button> '
        +'<button class="btn soft sm" title="Duplica piano" onclick="duplicatePlan(\''+p.id+'\')">⧉</button> '
        +'<button class="btn danger sm" onclick="deletePlan(\''+p.id+'\')">Elimina</button></td></tr>';
    });
    h+="</table></div>";
  }
  if(templates.length){
    h+='<h3 style="margin-top:16px">Modelli</h3><div class="tblwrap"><table><tr><th>Nome</th><th class="hide-sm">Giornate</th><th class="hide-sm">Aggiornato</th><th></th></tr>';
    templates.forEach(function(p){
      h+='<tr class="plan-row" title="Doppio clic per aprire" ondblclick="openPlanDblClick(event,\''+p.id+'\')"><td>'+planNameCell(p)+"</td>"
        +'<td class="hide-sm">'+p.days.length+'</td><td class="hide-sm">'+fmtDate(p.updated)+'</td>'
        +'<td class="num"><button class="btn soft sm" onclick="openPlan(\''+p.id+'\')">Apri</button> '
        +'<button class="btn soft sm" title="Rinomina piano" aria-label="Rinomina '+esc(p.name)+'" onclick="startRenamePlan(\''+p.id+'\')">✎</button> '
        +'<button class="btn soft sm" title="Duplica piano" onclick="duplicatePlan(\''+p.id+'\')">⧉</button> '
        +'<button class="btn soft sm" onclick="applyTemplate(\''+p.id+'\')">Usa per cliente</button> '
        +'<button class="btn danger sm" onclick="deletePlan(\''+p.id+'\')">Elimina</button></td></tr>';
    });
    h+="</table></div>";
  }
  /* pasti ricorrenti e gruppi */
  h+='<div class="grid g2" style="margin-top:14px"><div><h3>Pasti ricorrenti salvati</h3>';
  if(!S.mealTemplates.length)h+='<p class="muted small">Nessun pasto ricorrente. Salva un pasto dall\'editor con “Salva come ricorrente”.</p>';
  S.mealTemplates.forEach(function(mt){
    h+='<div class="row between small" style="padding:6px 0;border-bottom:1px solid var(--line)"><span><strong>'+esc(mt.name)+"</strong> · "+totalsLine(mealTotals(mt.meal))+'</span>'
      +'<span><button class="btn soft sm" onclick="insertMealTemplate(\''+mt.id+'\')">Inserisci nella giornata</button> '
      +'<button class="iconbtn" title="Elimina" onclick="delMealTemplate(\''+mt.id+'\')">×</button></span></div>';
  });
  h+='</div><div><h3>Gruppi ricorrenti riusabili</h3>';
  if(!S.groups.length)h+='<p class="muted small">Nessun gruppo ricorrente. Creane uno qui sotto.</p>';
  S.groups.forEach(function(g){
    h+='<div class="row between small" style="padding:6px 0;border-bottom:1px solid var(--line)"><span><strong>'+esc(g.name)+"</strong> · "+g.items.length+" alimenti · "+totalsLine(sumItems(g.items.map(function(i){return{foodId:i.foodId,grams:i.grams}})))+'</span>'
      +'<button class="iconbtn" title="Elimina gruppo" onclick="delGroup(\''+g.id+'\')">×</button></div>';
  });
  h+='<div class="row" style="margin-top:8px"><input id="groupname" placeholder="Nome nuovo gruppo ricorrente" style="flex:1">'
    +'<button class="btn soft" onclick="createGroupFromDay()">Crea da giornata attiva</button></div>'
    +'<p class="small muted">Crea un gruppo ricorrente con gli alimenti principali dei pasti della giornata attiva; poi lo inserisci in qualsiasi pasto o combinazione “può sostituire con”.</p>'
    +"</div></div></section>";
  return h;
}
function newTemplate(){
  var p={id:uid(),name:"Nuovo modello",clientId:"",isTemplate:true,updated:todayISO(),days:[
    {id:uid(),name:"Giornata tipo",type:"allenamento",week:[true,true,true,true,true,false,false],meals:[{id:uid(),name:"Colazione",items:[],altMeals:[]}]}]};
  S.plans.push(p);save();openPlan(p.id);toast("Modello creato");
}
function duplicatePlan(id){
  var p=byId(S.plans,id);var c=reidPlan(clone(p));c.name=p.name+" (copia)";c.updated=todayISO();
  S.plans.push(c);save();render();toast("Piano duplicato");
}
function deletePlan(id){
  var p=byId(S.plans,id);
  askConfirm("Eliminare definitivamente “"+p.name+"”?",function(){
    S.plans=S.plans.filter(function(x){return x.id!==id});save();closePlanTab(id);toast("Piano eliminato");
  });
}
function applyTemplate(id){
  var client=planClientObj();if(!client){toast("Prima crea almeno un cliente");return}
  var p=byId(S.plans,id);var c=reidPlan(clone(p));c.isTemplate=false;c.clientId=client.id;
  c.name=p.name.replace(/^Modello\s*/i,"")+" — "+client.name;c.updated=todayISO();
  S.plans.push(c);save();openPlan(c.id);toast("Modello applicato a "+client.name);
}
function delMealTemplate(id){S.mealTemplates=S.mealTemplates.filter(function(m){return m.id!==id});save();render()}
function delGroup(id){S.groups=S.groups.filter(function(g){return g.id!==id});save();render()}
function createGroupFromDay(){
  var plan=activePlanObj();if(!plan){toast("Apri prima un piano");return}
  var name=$("groupname").value.trim();if(!name){toast("Dai un nome al gruppo");return}
  var day=activeDayObj(plan),items=[];
  day.meals.forEach(function(m){activeMealItems(m).forEach(function(it){
    items.push({foodId:it.foodId,grams:it.grams});
  })});
  if(!items.length){toast("La giornata attiva è vuota");return}
  S.groups.push({id:uid(),name:name,items:items});save();render();toast("Gruppo ricorrente “"+name+"” creato con "+items.length+" alimenti");
}
function insertMealTemplate(id){
  var plan=activePlanObj();if(!plan){toast("Apri prima un piano");return}
  var mt=byId(S.mealTemplates,id);var m=reidMeal(clone(mt.meal));
  activeDayObj(plan).meals.push(m);touch(plan);render();toast("Pasto ricorrente inserito");
}

function planEditor(plan){
  var client=byId(S.clients,plan.clientId);
  var day=activeDayObj(plan);
  var h='<section class="card"><div class="row">'
    +'<input value="'+esc(plan.name)+'" style="flex:1;min-width:200px;font-weight:700;font-size:17px" onchange="renamePlan(this.value)" aria-label="Nome piano">'
    +(plan.isTemplate?'<span class="chip">modello</span>'
      :'<select style="width:auto" onchange="reassignPlan(this.value)" aria-label="Cliente del piano">'
        +S.clients.map(function(c){return '<option value="'+c.id+'"'+(c.id===plan.clientId?" selected":"")+">"+esc(c.name)+"</option>"}).join("")+"</select>")
    +'<button class="btn soft" onclick="saveAsTemplate()">Salva come modello</button>'
    +'<button class="btn soft" onclick="go(\'stampa\')">Stampa / PDF</button></div>';
  if(client&&client.exclusions)h+='<div class="note">Esclusioni di '+esc(client.name)+": <strong>"+esc(client.exclusions)+"</strong>. Gli alimenti in conflitto sono evidenziati in rosso nel piano.</div>";
  /* giornate */
  h+='<div class="row" style="margin-top:6px">';
  plan.days.forEach(function(d){
    var t=dayTotalsRange(d);
    h+='<button class="btn '+(day&&d.id===day.id?"":"soft")+' sm" onclick="UI.activeDay[\''+plan.id+"']='"+d.id+"';render()\">"+esc(d.name)+" · "+esc(rangeText(t.min.kcal,t.max.kcal,function(v){return fmt(v)}))+" kcal</button>";
  });
  h+='<button class="btn ghost sm" onclick="addDay()">+ Giornata</button></div>';
  if(!day)return h+'<p class="muted">Nessuna giornata: aggiungine una.</p></section>';
  var dt=dayTotals(day),dtRange=dayTotalsRange(day);
  h+='<div class="grid g2" style="margin-top:12px"><div>'
    +fld("Nome giornata",'<input value="'+esc(day.name)+'" onchange="updDay(\'name\',this.value)">')
    +fld("Tipo",'<select onchange="updDay(\'type\',this.value)">'
      +["allenamento","riposo","turni","gara","scarico","altro"].map(function(t){return '<option'+(day.type===t?" selected":"")+">"+t+"</option>"}).join("")+"</select>")
    +'<label>Giorni della settimana assegnati</label><div class="week">'
    +DOW.map(function(d,i){return '<button class="'+(day.week[i]?"on":"")+'" onclick="toggleWeek('+i+')">'+d+"</button>"}).join("")
    +"</div>"
    +'<div class="row" style="margin-top:10px"><button class="btn soft sm" onclick="duplicateDay()">Duplica giornata</button>'
    +'<button class="btn danger sm" onclick="deleteDay()">Elimina giornata</button></div>'
    +'</div><div class="card" style="box-shadow:none"><h3>Totali giornata — '+totalsLine(dt)+"</h3>"+macroBars(dt,UI.smart.kcal?{kcal:num(UI.smart.kcal)}:null)+"</div></div>";
  /* bilancia smart */
  h+='<div class="card" style="box-shadow:none;margin-top:12px"><h3>Bilancia Smart</h3>'
    +'<p class="small muted">Imposta l\'obiettivo della giornata: l’obiettivo viene calcolato sugli alimenti principali dei pasti e le combinazioni “può sostituire con” vengono ridimensionate nella stessa proporzione. Blocca un blocco con il lucchetto per non toccarlo.</p>'
    +'<div class="grid g4">'
    +fld("Obiettivo kcal",'<input type="number" id="smart-kcal" value="'+esc(UI.smart.kcal)+'" placeholder="es. 3000">')
    +fld("Proteine (g, facoltativo)",'<input type="number" id="smart-p" value="'+esc(UI.smart.p)+'">')
    +fld("Carboidrati (g, facoltativo)",'<input type="number" id="smart-c" value="'+esc(UI.smart.c)+'">')
    +fld("Grassi (g, facoltativo)",'<input type="number" id="smart-g" value="'+esc(UI.smart.g)+'">')
    +'</div><button class="btn" onclick="smartScale()">Ridimensiona giornata</button> '
    +'<span class="small muted">Intervallo attuale: '+esc(totalsRangeLine(dtRange))+"</span></div>";
  h+="</section>";
  /* pasti */
  day.meals.forEach(function(m,mi){h+=mealHtml(plan,day,m,mi,client)});
  h+='<div class="row"><button class="btn" onclick="addMeal()">+ Aggiungi pasto</button>'
    +'<select id="mealtemplatepick" style="width:auto"><option value="">Inserisci pasto ricorrente…</option>'
    +S.mealTemplates.map(function(mt){return '<option value="'+mt.id+'">'+esc(mt.name)+"</option>"}).join("")+"</select>"
    +'<button class="btn soft" onclick="var v=document.getElementById(\'mealtemplatepick\').value;if(v)insertMealTemplate(v);else toast(\'Scegli un pasto ricorrente\')">Inserisci</button></div>';
  if(UI.suggester)h+=suggesterHtml(plan,day);
  return h;
}
function foodBlockHtml(plan,day,meal,it,ii,client,altId){
  var oid=altId||"";
  var f=foodById(it.foodId);if(!f)return "";
  var t=itemTotals(it),hit=excludedHit(client,f);
  var editing=UI.editingFoodItem&&UI.editingFoodItem.mealId===meal.id&&UI.editingFoodItem.itemId===it.id;
  var selected=typeof NP_COPY_SELECTION!=='undefined'&&NP_COPY_SELECTION&&NP_COPY_SELECTION.type==='foods'&&NP_COPY_SELECTION.mealId===meal.id&&(NP_COPY_SELECTION.altId||null)===(altId||null)&&NP_COPY_SELECTION.itemIds.indexOf(it.id)>=0;
  var h='<article class="food-block'+(selected?' copy-selected':'')+'" tabindex="0" onclick="selectCopyFood(event,\''+meal.id+'\',\''+it.id+'\',\''+oid+'\')" data-food-block="'+esc(it.id)+'" data-meal-id="'+esc(meal.id)+'" data-alt-id="'+esc(oid)+'" '
    +'ondragover="foodBlockDragOver(event,this)" ondragleave="foodBlockDragLeave(event,this)" '
    +'ondrop="dropFoodOnBlock(event,\''+meal.id+'\',\''+it.id+'\',\''+oid+'\')" aria-label="'+esc(f.name)+'">'
    +'<div class="food-block-head">'
    +'<span class="drag-handle" draggable="true" title="Trascina in un altro pasto o in una combinazione “può sostituire con”" '
    +'aria-label="Trascina '+esc(f.name)+'" ondragstart="foodDragStart(event,\''+meal.id+'\',\''+it.id+'\',\''+oid+'\')" '
    +'ondragend="foodDragEnd(event)" onpointerdown="foodHandlePointerDown(event,\''+meal.id+'\',\''+it.id+'\',\''+oid+'\')">⋮⋮</span>'
    +'<div class="food-block-title"><strong class="'+(hit?"excl":"")+'">'+esc(f.name)+'</strong>'
    +(hit?'<span class="chip danger">contiene: '+esc(hit)+'</span>':"")
    +'</div><span class="food-kcal">'+fmt(t.kcal)+' kcal</span></div>'
    +'<div class="food-macros" aria-label="Valori nutrizionali">'
    + '<span title="Proteine">P '+r1(t.p)+'</span><span title="Carboidrati">C '+r1(t.c)+'</span>'
    +'<span title="Grassi">G '+r1(t.g)+'</span><span title="Fibre">Fibre '+r1(t.fib)+'</span></div>';
  if(editing){
    h+='<div class="food-edit"><label for="editfood-'+it.id+'">Alimento</label>'
      +'<input list="foodlist" id="editfood-'+it.id+'" value="'+esc(f.name)+'" autocomplete="off">'
      +'<div class="row"><label for="editgrams-'+it.id+'" style="margin:0">Grammi</label>'
      +'<input type="number" min="0" step="5" id="editgrams-'+it.id+'" value="'+it.grams+'" style="width:92px">'
      +'<span class="grow"></span>'
      +'<button class="btn sm" onclick="saveFoodBlock(\''+meal.id+'\',\''+it.id+'\',\''+oid+'\')">Salva</button>'
      +'<button class="btn soft sm" onclick="cancelFoodBlockEdit()">Annulla</button></div></div>';
  }
  h+='<div class="food-block-controls">'
    +'<span class="grams-control"><input type="number" min="0" step="5" value="'+it.grams+'" '
    +'aria-label="Grammi di '+esc(f.name)+'" onchange="setGrams(\''+meal.id+'\',\''+it.id+'\',this.value,\''+oid+'\')">'
    +'<span class="small muted">g</span></span>'
    +'<button class="iconbtn'+(it.locked?" on":"")+'" title="'+(it.locked?"Sblocca (Bilancia Smart)":"Blocca per Bilancia Smart")+'" '
    +'aria-label="'+(it.locked?"Sblocca":"Blocca")+' '+esc(f.name)+'" onclick="toggleLock(\''+meal.id+'\',\''+it.id+'\',\''+oid+'\')">'
    +icon(it.locked?'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>':'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>')+'</button>'
    +'<button class="iconbtn" title="Sposta prima" aria-label="Sposta prima '+esc(f.name)+'" onclick="moveItem(\''+meal.id+"',"+ii+',-1,\''+oid+'\')">←</button>'
    +'<button class="iconbtn" title="Sposta dopo" aria-label="Sposta dopo '+esc(f.name)+'" onclick="moveItem(\''+meal.id+"',"+ii+',1,\''+oid+'\')">→</button>'
    +'<button class="btn soft sm" title="Duplica alimento" onclick="dupItem(\''+meal.id+'\',\''+it.id+'\',\''+oid+'\')">⧉</button>'
    +'<button class="btn soft sm" onclick="editFoodBlock(\''+meal.id+'\',\''+it.id+'\',\''+oid+'\')">✎</button>'
    +'<button class="iconbtn" title="Elimina alimento" aria-label="Elimina '+esc(f.name)+'" '
    +'onclick="delItem(\''+meal.id+'\',\''+it.id+'\',\''+oid+'\')">×</button>'
    +'</div></article>';
  return h;
}
/* Nome storico mantenuto per compatibilità con eventuali chiamate esterne. */
function itemRowHtml(plan,day,meal,it,ii,client,altId){
  return foodBlockHtml(plan,day,meal,it,ii,client,altId||"");
}
/* --- gruppo-pasto ---
   Il pasto è l'unico gruppo: il primo alimento lo crea e gli altri lo
   seguono. Non esistono alternative alle opzioni né gruppi per singolo alimento.
   Sotto "Può sostituire con" il nutrizionista può inserire combinazioni
   alternative complete, anche composte da più alimenti. */
function mealSets(m){
  var sets=[{id:null,name:"",items:m.items||[],isMain:true}];
  (m.altMeals||[]).forEach(function(am){
    sets.push({id:am.id,name:am.name||"",items:am.items||[],isMain:false});
  });
  return sets;
}
function mealSetById(m,altId){
  var sets=mealSets(m);
  for(var i=0;i<sets.length;i++)if((sets[i].id||null)===(altId||null))return sets[i];
  return sets[0];
}
function mealSetLabel(set){
  if(set.isMain)return "";
  return "Può sostituire con"+(set.name?" — "+set.name:"");
}
function selectMealSet(mid,altId){
  UI.mealVariantView[mid]=altId||null;
}
function viewedAltId(m){
  if(UI.mealVariantView&&Object.prototype.hasOwnProperty.call(UI.mealVariantView,m.id)){
    var viewed=UI.mealVariantView[m.id]||null;
    if(!viewed||byId(m.altMeals||[],viewed))return viewed;
  }
  return null;
}
function viewedMealItems(m){return variantItems(m,viewedAltId(m))}
function mealSetPanelHtml(plan,day,m,set,client){
  var oid=set.id||"",key=oid||"main",items=set.items,t=sumItems(items);
  var h='<article class="meal-option-panel'+(set.isMain?"":" meal-set-substitute")+'" data-meal-id="'+m.id+'" data-alt-id="'+oid+'" '
    +'ondragover="mealDragOver(event,this)" ondragleave="mealDragLeave(event,this)" '
    +'ondrop="dropFoodOnVariant(event,\''+m.id+'\',\''+oid+'\')" '
    +'onclick="selectCopySet(event,\''+m.id+'\',\''+oid+'\')" '
    +'aria-label="'+esc(m.name)+(set.isMain?"":", "+esc(mealSetLabel(set)))+'">'
    +'<div class="meal-option-head"><div class="meal-option-title">'
    +(set.isMain?"":'<h3>'+esc(mealSetLabel(set))+'</h3>')
    +'<span>'+totalsLine(t)+' · '+items.length+(items.length===1?" alimento":" alimenti")+'</span></div>';
  if(!set.isMain){
    h+='<input value="'+esc(set.name)+'" placeholder="Nome facoltativo, es. versione salata" '
      +'onchange="renameAltMeal(\''+m.id+'\',\''+oid+'\',this.value)" aria-label="Nome facoltativo della combinazione">';
  }
  h+='<button class="btn soft sm" title="Duplica questa combinazione come ulteriore “può sostituire con”" '
    +'onclick="duplicateMealVariant(\''+m.id+'\',\''+oid+'\')">Duplica</button>';
  if(!set.isMain){
    h+='<button class="btn danger sm" onclick="delAltMeal(\''+m.id+'\',\''+oid+'\')">Elimina</button>';
  }
  h+='</div>';
  h+='<div class="food-blocks" aria-label="Alimenti di '+esc(m.name)+(set.isMain?"":", "+esc(mealSetLabel(set)))+'" '
    +'ondragover="foodBlocksDragOver(event,this)" ondragleave="foodBlocksDragLeave(event,this)" '
    +'ondrop="dropFoodOnVariant(event,\''+m.id+'\',\''+oid+'\')">';
  if(!items.length){
    h+='<div class="food-empty">Nessun alimento.</div>';
  }
  items.forEach(function(it,ii){h+=foodBlockHtml(plan,day,m,it,ii,client,oid)});
  h+='</div>';
  h+='<div class="add-food-bar"><input list="foodlist" id="addfood-'+m.id+'-'+key+'" '
    +'placeholder="'+(set.isMain?"Aggiungi alimento…":"Aggiungi alimento…")+'" autocomplete="off">'
    +'<input type="number" id="addgrams-'+m.id+'-'+key+'" value="100" style="width:84px" aria-label="Grammi">'
    +'<button class="btn sm" onclick="addItem(\''+m.id+'\',\''+oid+'\')">Aggiungi</button>'
    +'<select id="grouppick-'+m.id+'-'+key+'" style="width:auto"><option value="">Gruppi ricorrenti…</option>'
    +S.groups.map(function(g){return '<option value="'+g.id+'">'+esc(g.name)+"</option>"}).join("")+"</select>"
    +'<button class="btn soft sm" onclick="insertGroup(\''+m.id+'\',\''+oid+'\')">Inserisci</button>'
    +'<button class="btn soft sm" onclick="suggestFor(\''+m.id+'\',\''+oid+'\')">Suggeritore</button></div>';
  h+='<details class="copybox"><summary><strong class="small">Copia in…</strong></summary>'
    +'<div class="row" style="margin-top:8px"><select id="copydest-'+m.id+'-'+key+'" style="flex:1;min-width:200px" aria-label="Destinazione copia">';
  plan.days.forEach(function(d){
    d.meals.forEach(function(dm){
      mealSets(dm).forEach(function(destSet){
        if(d.id===day.id&&dm.id===m.id&&(destSet.id||null)===(set.id||null))return;
        h+='<option value="'+d.id+"|"+dm.id+"|"+(destSet.id||"")+'">'
          +esc(d.name)+" — "+esc(dm.name)+(destSet.isMain?"":" — "+esc(mealSetLabel(destSet)))+"</option>";
      });
    });
  });
  h+='</select><select id="copymode-'+m.id+'-'+key+'" style="width:auto" aria-label="Modalità copia">'
    +'<option value="add">Aggiungi agli alimenti presenti</option>'
    +'<option value="replace">Sostituisci gli alimenti presenti</option></select>'
    +'<button class="btn soft sm" onclick="copyMealItems(\''+m.id+'\',\''+oid+'\')">Copia alimenti</button></div></details>';
  h+='</article>';
  return h;
}
function mealHtml(plan,day,m,mi,client){
  var sets=mealSets(m),range=mealTotalsRange(m);
  var mealSelected=typeof NP_COPY_SELECTION!=='undefined'&&NP_COPY_SELECTION&&NP_COPY_SELECTION.type==='meal'&&NP_COPY_SELECTION.mealId===m.id;
  var h='<section class="meal'+(mealSelected?' copy-selected':'')+'" tabindex="-1" onclick="selectCopyMeal(event,\''+m.id+'\')" data-meal-id="'+m.id+'"><header>'
    +'<input value="'+esc(m.name)+'" onchange="renameMeal(\''+m.id+'\',this.value)" aria-label="Nome pasto">'
    +'<span class="meal-range-chip">'+esc(totalsRangeLine(range))+'</span>'
    +'<span class="grow"></span>'
    +'<button class="iconbtn" title="Sposta pasto su" onclick="moveMeal('+mi+',-1)">↑</button>'
    +'<button class="iconbtn" title="Sposta pasto giù" onclick="moveMeal('+mi+',1)">↓</button>'
    +'<button class="btn soft sm" onclick="dupMeal(\''+m.id+'\')">Duplica</button>'
    +'<button class="btn soft sm" onclick="saveMealTemplate(\''+m.id+'\')">Ricorrente</button>'
    +'<button class="btn danger sm" onclick="delMeal(\''+m.id+'\')">Elimina</button>'
    +'</header><div class="body">';
  h+='<div class="meal-options-all">';
  sets.forEach(function(set){h+=mealSetPanelHtml(plan,day,m,set,client)});
  h+='<div class="meal-option-add"><h3>Può sostituire con…</h3>'
    +'<button class="btn ghost sm" onclick="addAltMeal(\''+m.id+'\',false)">+ Combinazione vuota</button>'
    +'<button class="btn ghost sm" onclick="addAltMeal(\''+m.id+'\',true)">+ Duplica pasto</button></div>';
  h+='</div></div></section>';
  return h;
}
/* Copia/incolla con Ctrl+C e Ctrl+V: ogni clic su un alimento lo aggiunge
   alla selezione; cliccandolo di nuovo lo rimuove nello stesso pasto, Maiusc+clic per un intervallo;
   clicca il pasto per copiarlo completo di "può sostituire con".
   Nei campi di testo i comandi restano quelli normali. */
var NP_COPY_SELECTION=null;
var NP_COPY_PAYLOAD=null;
function isEditableTarget(el){
  return !!(el&&el.closest&&el.closest('input,textarea,select,[contenteditable="true"]'));
}
function paintCopySelection(){
  document.querySelectorAll('.copy-selected').forEach(function(el){el.classList.remove('copy-selected')});
  if(!NP_COPY_SELECTION)return;
  var selectionMeal=findMeal(NP_COPY_SELECTION.mealId);
  if(!selectionMeal){NP_COPY_SELECTION=null;return}
  if(NP_COPY_SELECTION.type==='foods'){
    var validIds=variantItems(selectionMeal,NP_COPY_SELECTION.altId||null).map(function(it){return it.id});
    NP_COPY_SELECTION.itemIds=NP_COPY_SELECTION.itemIds.filter(function(iid){return validIds.indexOf(iid)>=0});
    if(!NP_COPY_SELECTION.itemIds.length){NP_COPY_SELECTION=null;return}
  }
  if(NP_COPY_SELECTION.type==='foods'||NP_COPY_SELECTION.type==='set'){
    if(NP_COPY_SELECTION.type==='set'){
      var panel=document.querySelector('.meal-option-panel[data-meal-id="'+NP_COPY_SELECTION.mealId+'"][data-alt-id="'+(NP_COPY_SELECTION.altId||'')+'"]');
      if(panel)panel.classList.add('copy-selected');
    }
    if(NP_COPY_SELECTION.type==='foods'){
      var scope=document.querySelector('.meal-option-panel[data-meal-id="'+NP_COPY_SELECTION.mealId+'"][data-alt-id="'+(NP_COPY_SELECTION.altId||'')+'"]')||document;
      NP_COPY_SELECTION.itemIds.forEach(function(iid){
        var el=scope.querySelector('[data-food-block="'+iid+'"]');
        if(el)el.classList.add('copy-selected');
      });
    }
    return;
  }
  var el=document.querySelector('.meal[data-meal-id="'+NP_COPY_SELECTION.mealId+'"]');
  if(el)el.classList.add('copy-selected');
}
var NP_FOOD_CLICK_CANDIDATE=null;
var NP_SUPPRESS_FOOD_CLICK=null;
function foodIsSelected(mid,iid,altId){
  return !!(NP_COPY_SELECTION&&NP_COPY_SELECTION.type==='foods'&&NP_COPY_SELECTION.mealId===mid&&(NP_COPY_SELECTION.altId||null)===(altId||null)&&NP_COPY_SELECTION.itemIds.indexOf(iid)>=0);
}
function foodSetIsSelected(mid,altId){
  return !!(NP_COPY_SELECTION&&NP_COPY_SELECTION.type==='set'&&NP_COPY_SELECTION.mealId===mid&&(NP_COPY_SELECTION.altId||null)===(altId||null));
}
/* Selezione delegata al documento, non al singolo blocco: se un campo
   grammi perde il fuoco e la scheda viene ridisegnata tra pressione e
   rilascio, il blocco originale sparisce e il normale click non arriva.
   La pressione registra soltanto il candidato; il clic completo
   (pressione + rilascio senza trascinamento) seleziona al primo
   clic e deseleziona al secondo. */
document.addEventListener('pointerdown',function(event){
  NP_SUPPRESS_FOOD_CLICK=null;
  NP_FOOD_CLICK_CANDIDATE=null;
  if(event.button!==undefined&&event.button!==0)return;
  var block=event.target&&event.target.closest?event.target.closest('.food-block'):null;
  if(!block)return;
  if(event.target.closest('button,select,textarea,a'))return;
  var mid=block.getAttribute('data-meal-id'),iid=block.getAttribute('data-food-block'),altId=block.getAttribute('data-alt-id')||null;
  var fromInput=!!event.target.closest('input');
  var wasSelected=foodIsSelected(mid,iid,altId);
  var wasSetSelected=foodSetIsSelected(mid,altId);
  NP_FOOD_CLICK_CANDIDATE={mealId:mid,itemId:iid,altId:altId,x:event.clientX||0,y:event.clientY||0,
    pointerId:event.pointerId,shiftKey:!!event.shiftKey,fromInput:fromInput,
    wasSelected:wasSelected,wasSetSelected:wasSetSelected,dragged:false,handled:false};
},true);
document.addEventListener('dragstart',function(){
  if(NP_FOOD_CLICK_CANDIDATE)NP_FOOD_CLICK_CANDIDATE.dragged=true;
},true);
document.addEventListener('pointerup',function(event){
  var c=NP_FOOD_CLICK_CANDIDATE;NP_FOOD_CLICK_CANDIDATE=null;
  if(!c)return;
  if(c.pointerId!==undefined&&event.pointerId!==undefined&&c.pointerId!==event.pointerId)return;
  var moved=Math.abs((event.clientX||0)-c.x)>24||Math.abs((event.clientY||0)-c.y)>24;
  if(!c.dragged&&!moved){
    selectCopyFood({type:'click-complete',target:event.target,shiftKey:c.shiftKey,preventDefault:function(){},stopPropagation:function(){}},c.mealId,c.itemId,c.altId,true);
    c.handled=true;
  }
  if(c.handled)NP_SUPPRESS_FOOD_CLICK={mealId:c.mealId,itemId:c.itemId,altId:c.altId};
},true);
document.addEventListener('pointercancel',function(){NP_FOOD_CLICK_CANDIDATE=null},true);
/* Il click che segue un clic alimento già gestito non deve mai arrivare
   al riquadro o al pasto, anche se nel frattempo la scheda si è ridisegnata
   e il bersaglio sotto il mouse è cambiato. */
document.addEventListener('click',function(event){
  if(!NP_SUPPRESS_FOOD_CLICK)return;
  NP_SUPPRESS_FOOD_CLICK=null;
  event.stopPropagation();
  event.preventDefault();
},true);
function selectCopyFood(event,mid,iid,altId,force){
  if(event&&event.type==='click'&&NP_SUPPRESS_FOOD_CLICK&&NP_SUPPRESS_FOOD_CLICK.mealId===mid&&NP_SUPPRESS_FOOD_CLICK.itemId===iid&&NP_SUPPRESS_FOOD_CLICK.altId===(altId||null)){
    NP_SUPPRESS_FOOD_CLICK=null;event.stopPropagation();return;
  }
  if(event&&event.stopPropagation)event.stopPropagation();
  if(!force&&event&&event.target&&event.target.closest&&event.target.closest('button,input,select,textarea,a'))return;
  altId=altId||null;
  if(NP_COPY_SELECTION&&NP_COPY_SELECTION.type==='set'&&NP_COPY_SELECTION.mealId===mid&&(NP_COPY_SELECTION.altId||null)===altId){
    var setMeal=findMeal(mid),setItems=setMeal?variantItems(setMeal,altId):[];
    var remaining=setItems.filter(function(it){return it.id!==iid}).map(function(it){return it.id});
    NP_COPY_SELECTION=remaining.length?{type:'foods',mealId:mid,altId:altId,itemIds:remaining,anchorId:iid}:null;
    paintCopySelection();return;
  }
  var sameSet=NP_COPY_SELECTION&&NP_COPY_SELECTION.type==='foods'
    &&NP_COPY_SELECTION.mealId===mid&&(NP_COPY_SELECTION.altId||null)===altId;
  if(event&&event.shiftKey&&sameSet&&NP_COPY_SELECTION.anchorId){
    if(event.preventDefault)event.preventDefault();
    var meal=findMeal(mid),items=meal?variantItems(meal,altId):[];
    var a=items.findIndex(function(it){return it.id===NP_COPY_SELECTION.anchorId});
    var b=items.findIndex(function(it){return it.id===iid});
    if(a>=0&&b>=0){
      NP_COPY_SELECTION.itemIds=items.slice(Math.min(a,b),Math.max(a,b)+1).map(function(it){return it.id});
      paintCopySelection();return;
    }
  }
  if(sameSet){
    var ids=NP_COPY_SELECTION.itemIds.slice();
    var index=ids.indexOf(iid);
    if(index>=0)ids.splice(index,1);else ids.push(iid);
    if(!ids.length){NP_COPY_SELECTION=null;paintCopySelection();return}
    NP_COPY_SELECTION.itemIds=ids;
    NP_COPY_SELECTION.anchorId=iid;
    paintCopySelection();return;
  }
  NP_COPY_SELECTION={type:'foods',mealId:mid,altId:altId,itemIds:[iid],anchorId:iid};
  paintCopySelection();
}
function selectCopySet(event,mid,altId){
  if(event)event.stopPropagation();
  if(!event||!event.target||!event.target.closest)return;
  if(event.target.closest('.food-block,button,input,select,textarea,a,summary,.add-food-bar,.copybox'))return;
  /* Regola fissa: il sottogruppo si seleziona solo dalla sua intestazione
     o dall'area vuota degli alimenti, mai dal resto del riquadro. */
  if(!event.target.closest('.meal-option-head,.food-empty')&&!event.target.classList.contains('food-blocks'))return;
  if(NP_COPY_SELECTION&&NP_COPY_SELECTION.type==='set'&&NP_COPY_SELECTION.mealId===mid&&(NP_COPY_SELECTION.altId||null)===(altId||null))NP_COPY_SELECTION=null;
  else NP_COPY_SELECTION={type:'set',mealId:mid,altId:altId||null};
  paintCopySelection();
}
function selectCopyMeal(event,mid){
  if(!event||!event.target||!event.target.closest)return;
  if(event.target.closest('button,input,select,textarea,a,summary'))return;
  /* Regola fissa: il pasto intero si seleziona solo dalla sua intestazione. */
  if(!event.target.closest('.meal > header'))return;
  if(NP_COPY_SELECTION&&NP_COPY_SELECTION.type==='meal'&&NP_COPY_SELECTION.mealId===mid)NP_COPY_SELECTION=null;
  else NP_COPY_SELECTION={type:'meal',mealId:mid};
  paintCopySelection();
}
function copyPayloadFromSelection(){
  if(!NP_COPY_SELECTION)return null;
  var meal=findMeal(NP_COPY_SELECTION.mealId);
  if(!meal)return null;
  if(NP_COPY_SELECTION.type==='meal'){
    return{kind:'nutripath-meal',meal:clone(meal)};
  }
  var items=variantItems(meal,NP_COPY_SELECTION.altId||null);
  var selected=NP_COPY_SELECTION.type==='set'?items.slice()
    :items.filter(function(it){return NP_COPY_SELECTION.itemIds.indexOf(it.id)>=0});
  if(!selected.length)return null;
  if(selected.length===1)return{kind:'nutripath-food',item:clone(selected[0])};
  return{kind:'nutripath-foods',items:clone(selected)};
}
function writeCopyPayload(payload){
  NP_COPY_PAYLOAD=clone(payload);
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText('NUTRIPATH:'+JSON.stringify(payload)).catch(function(){});
  }
}
function validCopyPayload(payload){
  return !!(payload&&((payload.kind==='nutripath-food'&&payload.item&&payload.item.foodId)
    ||(payload.kind==='nutripath-foods'&&Array.isArray(payload.items)&&payload.items.length&&payload.items.every(function(it){return it&&it.foodId}))
    ||(payload.kind==='nutripath-meal'&&payload.meal&&Array.isArray(payload.meal.items))));
}
function pasteCopyPayload(payload){
  if(!validCopyPayload(payload))return false;
  var day=curDay();if(!day)return false;
  var selectedMeal=NP_COPY_SELECTION?byId(day.meals,NP_COPY_SELECTION.mealId):null;
  if(payload.kind==='nutripath-meal'){
    var meal=reidMeal(clone(payload.meal));
    if(!Array.isArray(meal.altMeals))meal.altMeals=[];
    var index=selectedMeal?day.meals.indexOf(selectedMeal)+1:day.meals.length;
    day.meals.splice(index,0,meal);
    NP_COPY_SELECTION={type:'meal',mealId:meal.id};
    touch(activePlanObj());render();paintCopySelection();
    toast('Pasto incollato: '+meal.name);
    return true;
  }
  var sourceItems=payload.kind==='nutripath-foods'?payload.items:[payload.item];
  var newItems=sourceItems.map(function(source){
    var item=clone(source);item.id=uid();delete item.alts;delete item.groupName;return item;
  });
  if(!selectedMeal){
    selectedMeal=day.meals[day.meals.length-1];
    if(!selectedMeal){
      selectedMeal={id:uid(),name:'Nuovo pasto',items:[],altMeals:[]};
      day.meals.push(selectedMeal);
    }
    NP_COPY_SELECTION={type:'meal',mealId:selectedMeal.id};
  }
  var altId=(NP_COPY_SELECTION.type==='foods'||NP_COPY_SELECTION.type==='set')?(NP_COPY_SELECTION.altId||null):null;
  var items=variantItems(selectedMeal,altId);
  var insertAt=items.length;
  if(NP_COPY_SELECTION.type==='foods'&&NP_COPY_SELECTION.itemIds.length){
    var lastId=NP_COPY_SELECTION.itemIds[NP_COPY_SELECTION.itemIds.length-1];
    var selectedIndex=items.findIndex(function(it){return it.id===lastId});
    if(selectedIndex>=0)insertAt=selectedIndex+1;
  }
  items.splice.apply(items,[insertAt,0].concat(newItems));
  NP_COPY_SELECTION={type:'foods',mealId:selectedMeal.id,altId:altId,
    itemIds:newItems.map(function(it){return it.id}),anchorId:newItems[0].id};
  touch(activePlanObj());render();paintCopySelection();
  if(newItems.length===1){
    var food=foodById(newItems[0].foodId);
    toast('Alimento incollato'+(food?': '+food.name:''));
  }else{
    toast(newItems.length+' alimenti incollati');
  }
  return true;
}
function deleteCopySelection(){
  if(!NP_COPY_SELECTION)return false;
  var day=curDay();if(!day)return false;
  if(NP_COPY_SELECTION.type==='meal'){
    var meal=day.meals.find(function(m){return m.id===NP_COPY_SELECTION.mealId});
    if(!meal)return false;
    if(!confirm('Eliminare il pasto “'+meal.name+'”?'))return true;
    day.meals=day.meals.filter(function(m){return m.id!==meal.id});
    NP_COPY_SELECTION=null;save();render();toast('Pasto eliminato');return true;
  }
  var meal2=day.meals.find(function(m){return m.id===NP_COPY_SELECTION.mealId});
  if(!meal2)return false;
  if(NP_COPY_SELECTION.type==='set'){
    if(NP_COPY_SELECTION.altId){
      if(!confirm('Eliminare questa combinazione “può sostituire con”?'))return true;
      meal2.altMeals=(meal2.altMeals||[]).filter(function(a){return a.id!==NP_COPY_SELECTION.altId});
      NP_COPY_SELECTION=null;save();render();toast('Combinazione eliminata');return true;
    }
    if(!meal2.items.length)return false;
    if(!confirm('Eliminare tutti gli alimenti di “'+meal2.name+'”?'))return true;
    meal2.items=[];NP_COPY_SELECTION=null;save();render();toast('Alimenti eliminati');return true;
  }
  var set=mealSetById(meal2,NP_COPY_SELECTION.altId);if(!set)return false;
  var ids=NP_COPY_SELECTION.itemIds.slice();
  var before=set.items.length;
  var kept=set.items.filter(function(item){return ids.indexOf(item.id)<0});
  if(NP_COPY_SELECTION.altId){
    var alt=(meal2.altMeals||[]).find(function(a){return a.id===NP_COPY_SELECTION.altId});
    if(!alt)return false;alt.items=kept;
  }else meal2.items=kept;
  var removed=before-kept.length;
  if(!removed)return false;
  NP_COPY_SELECTION=null;save();render();
  toast(removed===1?'Alimento eliminato':removed+' alimenti eliminati');
  return true;
}
document.addEventListener('keydown',function(event){
  if((event.key==='Delete'||event.key==='Canc')&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!isEditableTarget(event.target)){
    if(deleteCopySelection())event.preventDefault();
    return;
  }
  if(event.key==='Escape'&&!isEditableTarget(event.target)){
    NP_COPY_SELECTION=null;paintCopySelection();return;
  }
  if(!(event.ctrlKey||event.metaKey)||event.altKey)return;
  var key=String(event.key||'').toLowerCase();
  if(event.code==='KeyC')key='c';
  if(event.code==='KeyV')key='v';
  if(key!=='c'&&key!=='v')return;
  if(isEditableTarget(event.target))return;
  if(key==='c'){
    var payload=copyPayloadFromSelection();
    if(!payload)return;
    event.preventDefault();
    writeCopyPayload(payload);
    toast(payload.kind==='nutripath-meal'?'Pasto copiato':payload.kind==='nutripath-foods'?payload.items.length+' alimenti copiati':'Alimento copiato');
    return;
  }
  if(!curDay())return;
  event.preventDefault();
  if(NP_COPY_PAYLOAD){pasteCopyPayload(NP_COPY_PAYLOAD);return}
  if(navigator.clipboard&&navigator.clipboard.readText){
    navigator.clipboard.readText().then(function(text){
      if(text&&text.indexOf('NUTRIPATH:')===0){
        try{pasteCopyPayload(JSON.parse(text.slice(10)))}catch(e){}
      }
    }).catch(function(){});
  }
});
/* --- operazioni piano --- */
function curDay(){var p=activePlanObj();return p?activeDayObj(p):null}
function findMeal(mid){var d=curDay();return d?byId(d.meals,mid):null}
function renamePlan(v){var p=activePlanObj();if(!v.trim()){toast("Il nome del piano non può essere vuoto");render();return}p.name=v.trim();touch(p);render()}
function reassignPlan(cid){var p=activePlanObj();p.clientId=cid;touch(p);render();toast("Piano assegnato a "+clientName(cid))}
function saveAsTemplate(){
  var p=activePlanObj();var c=reidPlan(clone(p));c.isTemplate=true;c.clientId="";
  if(!/^modello/i.test(c.name))c.name="Modello — "+c.name;
  S.plans.push(c);save();render();toast("Salvato come modello riutilizzabile");
}
function addDay(){
  var p=activePlanObj();
  var d={id:uid(),name:"Nuova giornata",type:"allenamento",week:[false,false,false,false,false,false,false],meals:["Colazione","Pranzo","Spuntino","Cena"].map(function(n){return{id:uid(),name:n,items:[],altMeals:[],activeAltId:null}})};
  p.days.push(d);UI.activeDay[p.id]=d.id;touch(p);render();toast("Nuova giornata vuota creata: è indipendente dalle altre");
}
function updDay(field,val){var d=curDay();d[field]=val;touch(activePlanObj());render()}
function toggleWeek(i){var d=curDay();d.week[i]=!d.week[i];touch(activePlanObj());render()}
function duplicateDay(){
  var p=activePlanObj(),d=reidDay(clone(curDay()));d.name+=" (copia)";
  p.days.push(d);UI.activeDay[p.id]=d.id;touch(p);render();toast("Giornata duplicata");
}
function deleteDay(){
  var p=activePlanObj(),d=curDay();
  if(p.days.length<=1){toast("Il piano deve avere almeno una giornata");return}
  askConfirm("Eliminare la giornata “"+d.name+"”?",function(){
    p.days=p.days.filter(function(x){return x.id!==d.id});UI.activeDay[p.id]=p.days[0].id;touch(p);render();
  });
}
function addMeal(){var d=curDay();d.meals.push({id:uid(),name:"Nuovo pasto",items:[],altMeals:[]});touch(activePlanObj());render()}
function renameMeal(mid,v){var m=findMeal(mid);if(v.trim())m.name=v.trim();touch(activePlanObj());render()}
function moveMeal(i,dir){
  var d=curDay(),j=i+dir;if(j<0||j>=d.meals.length)return;
  var tmp=d.meals[i];d.meals[i]=d.meals[j];d.meals[j]=tmp;touch(activePlanObj());render();
}
function dupMeal(mid){
  var d=curDay(),m=reidMeal(clone(findMeal(mid)));m.name+=" (copia)";
  d.meals.push(m);touch(activePlanObj());render();toast("Pasto duplicato");
}
function delMeal(mid){
  var d=curDay(),m=findMeal(mid);
  askConfirm("Eliminare il pasto “"+m.name+"”?",function(){
    d.meals=d.meals.filter(function(x){return x.id!==mid});touch(activePlanObj());render();
  });
}
function saveMealTemplate(mid){
  var m=clone(findMeal(mid));
  S.mealTemplates.push({id:uid(),name:m.name+" ricorrente",meal:m});save();render();
  toast("Pasto salvato tra i ricorrenti");
}
function addItem(mid,altId){
  selectMealSet(mid,altId||null);
  var key=altId||"main";
  var name=$("addfood-"+mid+"-"+key).value,f=foodByName(name);
  if(!f){toast("Alimento non trovato: scegli un nome dal database o crealo in Database alimenti");return}
  var g=num($("addgrams-"+mid+"-"+key).value,100);
  if(g<=0){toast("Inserisci grammi maggiori di zero");return}
  var items=viewedMealItems(findMeal(mid));
  var wasEmpty=!items.length&&!altId;
  items.push({id:uid(),foodId:f.id,grams:g,locked:false});
  touch(activePlanObj());render();
  if(wasEmpty)toast("Gruppo del pasto creato: gli altri alimenti lo seguiranno");
}
function insertGroup(mid,altId){
  selectMealSet(mid,altId||null);
  var gid=$("grouppick-"+mid+"-"+(altId||"main")).value;if(!gid){toast("Scegli un gruppo dal menu");return}
  var g=byId(S.groups,gid),m=findMeal(mid);
  g.items.forEach(function(i){
    var items=viewedMealItems(m);
    items.push({id:uid(),foodId:i.foodId,grams:i.grams,locked:false});
  });
  touch(activePlanObj());render();toast("Gruppo ricorrente “"+g.name+"” inserito");
}
function setGrams(mid,iid,v,altId){
  selectMealSet(mid,altId||null);
  var m=findMeal(mid),it=byId(viewedMealItems(m),iid),g=num(v,0);
  if(g<0){toast("I grammi non possono essere negativi");render();return}
  it.grams=g;touch(activePlanObj());render();
}
function toggleLock(mid,iid,altId){selectMealSet(mid,altId||null);var it=byId(viewedMealItems(findMeal(mid)),iid);it.locked=!it.locked;touch(activePlanObj());render()}
function moveItem(mid,i,dir,altId){
  selectMealSet(mid,altId||null);
  var items=viewedMealItems(findMeal(mid)),j=i+dir;if(j<0||j>=items.length)return;
  var tmp=items[i];items[i]=items[j];items[j]=tmp;touch(activePlanObj());render();
}
function dupItem(mid,iid,altId){
  selectMealSet(mid,altId||null);
  var items=viewedMealItems(findMeal(mid)),it=clone(byId(items,iid));it.id=uid();delete it.alts;delete it.groupName;
  items.splice(items.findIndex(function(x){return x.id===iid})+1,0,it);
  touch(activePlanObj());render();
}
function delItem(mid,iid,altId){
  selectMealSet(mid,altId||null);
  var m=findMeal(mid),items=viewedMealItems(m);
  var index=items.findIndex(function(x){return x.id===iid});
  if(index>=0)items.splice(index,1);
  touch(activePlanObj());render();
}
/* --- blocchi alimento: modifica e trascinamento ---
   Un blocco resta lo stesso record dati {id, foodId, grams, locked, alts}:
   cambia solo la presentazione. Spostarlo tra pasti non richiede quindi
   nessuna migrazione dello schema. */
function editFoodBlock(mid,iid,altId){
  selectMealSet(mid,altId||null);
  UI.editingFoodItem={mealId:mid,itemId:iid,altId:altId||null};
  render();
  var input=$("editfood-"+iid);
  if(input){input.focus();input.select()}
}
function cancelFoodBlockEdit(){
  UI.editingFoodItem=null;
  render();
}
function saveFoodBlock(mid,iid,altId){
  selectMealSet(mid,altId||null);
  var meal=findMeal(mid),it=byId(viewedMealItems(meal),iid);
  var food=foodByName($("editfood-"+iid).value);
  var grams=num($("editgrams-"+iid).value,0);
  if(!food){toast("Alimento non trovato: scegli un nome dal database");return}
  if(grams<=0){toast("Inserisci grammi maggiori di zero");return}
  it.foodId=food.id;
  it.grams=grams;
  UI.editingFoodItem=null;
  touch(activePlanObj());
  render();
  toast("Blocco alimento aggiornato");
}
var NP_FOOD_DRAG=null;
function foodDragStart(event,mid,iid,altId){
  NP_FOOD_DRAG={mealId:mid,itemId:iid,altId:altId||null};
  if(event.dataTransfer){
    event.dataTransfer.effectAllowed="copyMove";
    event.dataTransfer.setData("text/plain",JSON.stringify(NP_FOOD_DRAG));
    var block=event.currentTarget.closest(".food-block");
    if(block){
      block.classList.add("dragging");
      if(event.dataTransfer.setDragImage)event.dataTransfer.setDragImage(block,24,24);
    }
  }
}
function clearFoodDropMarks(){
  document.querySelectorAll(".drop-target,.drop-before,.drop-after").forEach(function(el){
    el.classList.remove("drop-target","drop-before","drop-after");
  });
}
function foodDragEnd(event){
  var block=event.currentTarget.closest(".food-block");
  if(block)block.classList.remove("dragging");
  clearFoodDropMarks();
  NP_FOOD_DRAG=null;
}
function foodDropCopy(event){
  return !!(event.ctrlKey||event.altKey||event.metaKey);
}
function allowFoodDrop(event,element){
  if(!NP_FOOD_DRAG)return false;
  event.preventDefault();
  event.stopPropagation();
  if(event.dataTransfer)event.dataTransfer.dropEffect=foodDropCopy(event)?"copy":"move";
  if(element)element.classList.add("drop-target");
  return true;
}
function mealDragOver(event,element){allowFoodDrop(event,element)}
function mealDragLeave(event,element){
  if(!element.contains(event.relatedTarget))element.classList.remove("drop-target");
}
function foodBlocksDragOver(event,element){allowFoodDrop(event,element)}
function foodBlocksDragLeave(event,element){
  if(!element.contains(event.relatedTarget))element.classList.remove("drop-target");
}
function foodBlockDragOver(event,element){
  if(!allowFoodDrop(event,null))return;
  var rect=element.getBoundingClientRect();
  var after=event.clientX>rect.left+rect.width/2;
  element.classList.toggle("drop-before",!after);
  element.classList.toggle("drop-after",after);
}
function foodBlockDragLeave(event,element){
  if(!element.contains(event.relatedTarget))element.classList.remove("drop-before","drop-after");
}
function readFoodDrag(event){
  if(NP_FOOD_DRAG)return NP_FOOD_DRAG;
  try{return JSON.parse(event.dataTransfer.getData("text/plain"))}catch(e){return null}
}
function variantItemsById(meal,altId){
  if(!altId)return meal.items;
  var alt=byId(meal.altMeals||[],altId);
  return alt?alt.items:null;
}
function performFoodDrop(event,targetMealId,targetAltId,beforeItemId,insertAfter){
  event.preventDefault();
  event.stopPropagation();
  var drag=readFoodDrag(event);
  clearFoodDropMarks();
  if(!drag){NP_FOOD_DRAG=null;return}
  var day=curDay(),plan=activePlanObj();
  var sourceMeal=byId(day.meals,drag.mealId);
  var targetMeal=byId(day.meals,targetMealId);
  if(!sourceMeal||!targetMeal){NP_FOOD_DRAG=null;return}
  var sourceItems=variantItemsById(sourceMeal,drag.altId||null);
  var targetItems=variantItemsById(targetMeal,targetAltId||null);
  if(!sourceItems||!targetItems){NP_FOOD_DRAG=null;return}
  var sourceIndex=sourceItems.findIndex(function(it){return it.id===drag.itemId});
  if(sourceIndex<0){NP_FOOD_DRAG=null;return}

  var copy=foodDropCopy(event);
  var moving=sourceItems[sourceIndex];
  var food=foodById(moving.foodId);
  var block=copy?clone(moving):moving;
  if(copy){
    block.id=uid();
    (block.alts||[]).forEach(function(alt){alt.id=uid()});
  }

  var targetIndex=targetItems.length;
  if(beforeItemId){
    targetIndex=targetItems.findIndex(function(it){return it.id===beforeItemId});
    if(targetIndex<0)targetIndex=targetItems.length;
    else if(insertAfter)targetIndex+=1;
  }
  if(!copy&&sourceItems===targetItems){
    if(sourceIndex===targetIndex||sourceIndex+1===targetIndex){
      NP_FOOD_DRAG=null;
      return;
    }
    sourceItems.splice(sourceIndex,1);
    if(sourceIndex<targetIndex)targetIndex-=1;
  }else if(!copy){
    sourceItems.splice(sourceIndex,1);
  }
  targetItems.splice(targetIndex,0,block);
  UI.editingFoodItem=null;
  NP_FOOD_DRAG=null;
  touch(plan);
  render();
  var targetSet=mealSetById(targetMeal,targetAltId||null);
  toast((copy?"Alimento duplicato in ":"Alimento spostato in ")+targetMeal.name+(targetSet.isMain?"":" — "+mealSetLabel(targetSet))+(food?": "+food.name:""));
}
function dropFoodOnMeal(event,mid){
  /* Compatibilità: senza una combinazione precisa si usano gli alimenti del pasto. */
  performFoodDrop(event,mid,null,null,false);
}
function dropFoodOnVariant(event,mid,altId){
  performFoodDrop(event,mid,altId||null,null,false);
}
function dropFoodOnBlock(event,mid,iid,altId){
  var element=event.currentTarget;
  var rect=element.getBoundingClientRect();
  var after=event.clientX>rect.left+rect.width/2;
  performFoodDrop(event,mid,altId||null,iid,after);
}

/* Trascinamento touch/penna: HTML5 drag-and-drop non funziona su touch,
   quindi la maniglia usa Pointer Events e riusa la stessa logica di drop. */
var NP_POINTER_DRAG=null;
function foodHandlePointerDown(event,mid,iid,altId){
  if(event.pointerType==="mouse")return;
  event.preventDefault();
  var block=event.currentTarget.closest(".food-block");
  NP_FOOD_DRAG={mealId:mid,itemId:iid,altId:altId||null};
  var ghost=block.cloneNode(true);
  ghost.style.cssText="position:fixed;z-index:200;pointer-events:none;opacity:.88;width:"+block.offsetWidth+"px;left:"+(event.clientX-30)+"px;top:"+(event.clientY-24)+"px;box-shadow:0 18px 40px rgba(0,0,0,.28)";
  document.body.appendChild(ghost);
  block.classList.add("dragging");
  NP_POINTER_DRAG={ghost:ghost,block:block,target:null};
  function move(ev){
    ghost.style.left=(ev.clientX-30)+"px";
    ghost.style.top=(ev.clientY-24)+"px";
    clearFoodDropMarks();
    var el=document.elementFromPoint(ev.clientX,ev.clientY);
    var blockEl=el&&el.closest?el.closest(".food-block"):null;
    var tabEl=el&&el.closest?el.closest(".meal-option-panel"):null;
    var mealEl=el&&el.closest?el.closest(".meal"):null;
    NP_POINTER_DRAG.target=null;
    if(blockEl&&blockEl!==block){
      var rect=blockEl.getBoundingClientRect();
      var after=ev.clientX>rect.left+rect.width/2;
      blockEl.classList.add(after?"drop-after":"drop-before");
      NP_POINTER_DRAG.target={kind:"block",element:blockEl,after:after};
    }else if(tabEl){
      tabEl.classList.add("drop-target");
      NP_POINTER_DRAG.target={kind:"tab",element:tabEl};
    }else if(mealEl){
      mealEl.classList.add("drop-target");
      NP_POINTER_DRAG.target={kind:"meal",element:mealEl};
    }
  }
  function up(ev){
    document.removeEventListener("pointermove",move);
    document.removeEventListener("pointerup",up);
    document.removeEventListener("pointercancel",up);
    var target=NP_POINTER_DRAG&&NP_POINTER_DRAG.target;
    ghost.remove();
    block.classList.remove("dragging");
    NP_POINTER_DRAG=null;
    if(!target){clearFoodDropMarks();NP_FOOD_DRAG=null;return}
    var fake={clientX:ev.clientX,clientY:ev.clientY,ctrlKey:ev.ctrlKey,altKey:ev.altKey,metaKey:ev.metaKey,
      preventDefault:function(){},stopPropagation:function(){},dataTransfer:null};
    if(target.kind==="block"){
      var panel=target.element.closest(".meal-option-panel");
      performFoodDrop(fake,panel.getAttribute("data-meal-id"),panel.getAttribute("data-alt-id")||null,target.element.getAttribute("data-food-block"),target.after);
    }else if(target.kind==="tab"){
      performFoodDrop(fake,target.element.getAttribute("data-meal-id"),target.element.getAttribute("data-alt-id")||null,null,false);
    }else{
      performFoodDrop(fake,target.element.getAttribute("data-meal-id"),null,null,false);
    }
  }
  document.addEventListener("pointermove",move);
  document.addEventListener("pointerup",up);
  document.addEventListener("pointercancel",up);
}
function addAltMeal(mid,fromCurrent){
  var m=findMeal(mid);m.altMeals=m.altMeals||[];
  var items=fromCurrent?reidItems(clone(m.items||[])):[];
  var am={id:uid(),name:"",items:items};
  m.altMeals.push(am);
  UI.mealVariantView[mid]=am.id;
  touch(activePlanObj());render();
  toast(fromCurrent
    ?"Combinazione “può sostituire con” creata copiando gli alimenti del pasto"
    :"Combinazione “può sostituire con” vuota creata");
}
function duplicateMealVariant(mid,altId){
  var m=findMeal(mid);m.altMeals=m.altMeals||[];
  var source=mealSetById(m,altId||null);
  var am={
    id:uid(),
    name:"",
    items:reidItems(clone(source.items))
  };
  m.altMeals.push(am);
  UI.mealVariantView[mid]=am.id;
  touch(activePlanObj());render();
  toast("Combinazione duplicata come ulteriore “può sostituire con”");
}
function renameAltMeal(mid,amid,v){
  var am=byId(findMeal(mid).altMeals,amid);
  if(v.trim())am.name=v.trim();
  touch(activePlanObj());render();
}
function delAltMeal(mid,amid){
  var m=findMeal(mid),set=mealSetById(m,amid);
  askConfirm("Eliminare questa combinazione “può sostituire con” di "+m.name+"?",function(){
    m.altMeals=m.altMeals.filter(function(a){return a.id!==amid});
    m.activeAltId=null;
    if(UI.mealVariantView[mid]===amid)UI.mealVariantView[mid]=null;
    touch(activePlanObj());render();
    toast("Combinazione eliminata");
  });
}
function copyMealItems(mid,altId){
  selectMealSet(mid,altId||null);
  var key=altId||"main";
  var plan=activePlanObj(),src=findMeal(mid),srcItems=viewedMealItems(src);
  if(!srcItems.length){toast("Nessun alimento da copiare in questa combinazione");return}
  var dest=$("copydest-"+mid+"-"+key).value.split("|"),mode=$("copymode-"+mid+"-"+key).value;
  var dDay=byId(plan.days,dest[0]),dMeal=dDay?byId(dDay.meals,dest[1]):null;
  if(!dMeal){toast("Destinazione non trovata");return}
  var destSet=mealSetById(dMeal,dest[2]||null);
  var destItems=destSet.items;
  var destLabel=dDay.name+" — "+dMeal.name+(destSet.isMain?"":" — "+mealSetLabel(destSet));
  function doCopy(){
    var copied=reidItems(clone(srcItems));
    if(mode==="replace")destItems.splice(0,destItems.length);
    copied.forEach(function(it){destItems.push(it)});
    touch(plan);render();
    toast("Alimenti copiati in "+destLabel+(mode==="replace"?" (sostituzione)":" (aggiunti)"));
  }
  if(mode==="replace"&&destItems.length)
    askConfirm("Sostituire gli alimenti presenti in "+destLabel+"? Quelli attuali verranno rimossi.",doCopy);
  else doCopy();
}
/* --- suggeritore basato sugli abbinamenti nei piani salvati --- */
function suggestFor(mid,altId){selectMealSet(mid,altId||null);UI.suggester={mealId:mid,altId:altId||null};render();
  var el=$("suggester");if(el)el.scrollIntoView({behavior:"smooth"})}
function suggesterHtml(plan,day){
  var meal=byId(day.meals,UI.suggester.mealId);
  if(!meal){UI.suggester=null;return ""}
  selectMealSet(meal.id,UI.suggester.altId||null);var suggesterAltId=UI.suggester.altId||"";
  var present={};viewedMealItems(meal).forEach(function(it){present[it.foodId]=true});
  var counts={},gramsSum={},gramsN={};
  S.plans.forEach(function(p){p.days.forEach(function(d){d.meals.forEach(function(m){
    var ids=m.items.map(function(it){return it.foodId});
    var overlap=ids.some(function(id){return present[id]});
    if(!overlap)return;
    m.items.forEach(function(it){
      if(present[it.foodId])return;
      counts[it.foodId]=(counts[it.foodId]||0)+1;
      gramsSum[it.foodId]=(gramsSum[it.foodId]||0)+it.grams;
      gramsN[it.foodId]=(gramsN[it.foodId]||0)+1;
    });
  })})});
  var ranked=Object.keys(counts).map(function(id){
    return{food:foodById(id),n:counts[id],grams:r0(gramsSum[id]/gramsN[id]/5)*5||50};
  }).filter(function(x){return x.food}).sort(function(a,b){return b.n-a.n}).slice(0,8);
  var client=byId(S.clients,plan.clientId);
  var h='<section class="card" id="suggester" style="margin-top:14px"><div class="row between"><h2>Suggeritore per “'+esc(meal.name)+'”'+(mealSetById(meal,UI.suggester.altId||null).isMain?"":" — "+esc(mealSetLabel(mealSetById(meal,UI.suggester.altId||null))))+'</h2>'
    +'<button class="iconbtn" onclick="UI.suggester=null;render()">×</button></div>'
    +'<p class="small muted">Abbinamenti più frequenti nei tuoi piani salvati insieme agli alimenti già presenti in questo pasto, con la quantità media che usi di solito.</p>';
  if(!viewedMealItems(meal).length)h+='<p class="muted">Aggiungi almeno un alimento al pasto: i suggerimenti nascono dagli abbinamenti con quello.</p>';
  else if(!ranked.length)h+='<p class="muted">Nessun abbinamento trovato nei piani salvati per questi alimenti. Più piani costruisci, più il suggeritore impara le tue combinazioni.</p>';
  ranked.forEach(function(r){
    var hit=excludedHit(client,r.food);
    h+='<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line)"><div><strong class="'+(hit?"excl":"")+'">'+esc(r.food.name)+"</strong>"
      +(hit?' <span class="chip danger">'+esc(hit)+"</span>":"")
      +'<div class="small muted">Usato '+r.n+" volte con questi alimenti · quantità media "+r.grams+" g · "+fmt(r.food.kcal*r.grams/100)+" kcal</div></div>"
      +'<button class="btn soft sm" onclick="addSuggested(\''+meal.id+"','"+r.food.id+"',"+r.grams+",'"+suggesterAltId+"')\">Aggiungi "+r.grams+" g</button></div>";
  });
  return h+"</section>";
}
function addSuggested(mid,foodId,grams,altId){
  selectMealSet(mid,altId||null);
  var items=viewedMealItems(findMeal(mid));
  items.push({id:uid(),foodId:foodId,grams:grams,locked:false});
  touch(activePlanObj());render();toast("Alimento suggerito aggiunto");
}
/* --- bilancia smart --- */
function smartScale(){
  var plan=activePlanObj(),day=curDay();
  UI.smart={kcal:$("smart-kcal").value,p:$("smart-p").value,c:$("smart-c").value,g:$("smart-g").value};
  var target={kcal:num(UI.smart.kcal,0),p:num(UI.smart.p,0),c:num(UI.smart.c,0),g:num(UI.smart.g,0)};
  if(target.kcal<=0&&target.p<=0&&target.c<=0&&target.g<=0){toast("Imposta almeno un obiettivo (kcal o macro)");return}
  var items=[],substituteItems=[];
  day.meals.forEach(function(m){
    activeMealItems(m).forEach(function(it){items.push(it)});
    (m.altMeals||[]).forEach(function(am){am.items.forEach(function(it){substituteItems.push(it)})});
  });
  var referenceKcalBefore=sumItems(items).kcal;
  var free=items.filter(function(it){return !it.locked});
  if(!free.length){toast("Tutti gli alimenti sono bloccati: sbloccane almeno uno");return}
  function totals(){return sumItems(items)}
  function error(t){
    var e=0;
    if(target.kcal>0)e+=Math.pow((t.kcal-target.kcal)/target.kcal,2)*2;
    if(target.p>0)e+=Math.pow((t.p-target.p)/target.p,2);
    if(target.c>0)e+=Math.pow((t.c-target.c)/target.c,2);
    if(target.g>0)e+=Math.pow((t.g-target.g)/target.g,2);
    return e;
  }
  /* prima passata proporzionale sulle kcal, poi rifinitura a passi */
  if(target.kcal>0){
    var lockedK=sumItems(items.filter(function(it){return it.locked})).kcal;
    var freeK=sumItems(free).kcal;
    if(freeK>0&&target.kcal>lockedK){
      var factor=(target.kcal-lockedK)/freeK;
      free.forEach(function(it){it.grams=Math.max(5,Math.round(it.grams*factor/5)*5)});
    }
  }
  for(var iter=0;iter<400;iter++){
    var cur=error(totals()),best=null;
    free.forEach(function(it){
      [5,-5].forEach(function(d){
        if(it.grams+d<5||it.grams+d>1500)return;
        it.grams+=d;var e=error(totals());it.grams-=d;
        if(e<cur-1e-9&&(!best||e<best.e))best={it:it,d:d,e:e};
      });
    });
    if(!best)break;
    best.it.grams+=best.d;
  }
  var referenceKcalAfter=sumItems(items).kcal;
  if(referenceKcalBefore>0&&referenceKcalAfter>0){
    var optionFactor=referenceKcalAfter/referenceKcalBefore;
    substituteItems.forEach(function(it){
      if(!it.locked)it.grams=Math.max(5,Math.round(it.grams*optionFactor/5)*5);
    });
  }
  touch(plan);render();
  toast("Giornata e combinazioni ridimensionate: "+totalsRangeLine(dayTotalsRange(day)));
}
