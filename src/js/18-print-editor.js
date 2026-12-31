/* ============ editor di stampa ============ */
function printPlansForClient(clientId){
  return S.plans.filter(function(p){return !p.isTemplate&&p.clientId===clientId});
}
function printClientObj(){
  var client=byId(S.clients,UI.printClientId);
  if(client)return client;
  var active=activePlanObj();
  client=active?byId(S.clients,active.clientId):null;
  if(!client)client=S.clients.find(function(c){return printPlansForClient(c.id).length})||S.clients[0]||null;
  UI.printClientId=client?client.id:null;
  return client;
}
function selectPrintClient(name){
  var q=String(name||"").trim().toLowerCase();
  var client=S.clients.find(function(c){return String(c.name||"").trim().toLowerCase()===q});
  if(!client)return;
  UI.printClientId=client.id;
  var plans=printPlansForClient(client.id);
  UI.activePlan=plans.length?plans[0].id:null;
  if(UI.activePlan&&UI.openPlans.indexOf(UI.activePlan)<0)UI.openPlans.push(UI.activePlan);
  render();
}
function savePrintDefaults(){
  var name=document.getElementById("print-studio-name");
  var logo=document.getElementById("print-studio-logo");
  var orientation=document.getElementById("print-orientation");
  var layout=document.getElementById("print-layout");
  var color=document.getElementById("print-color");
  if(name)S.studio.name=name.value.trim()||"NutriPath";
  if(logo)S.studio.logo=logo.value.trim()||"NP";
  if(orientation)S.printSettings.orientation=orientation.value;
  if(layout)S.printSettings.layout=layout.value;
  if(color){S.printSettings.color=color.value;S.studio.color=color.value}
  save();render();toast("Impostazioni di stampa salvate come predefinite");
}
function viewPrint(){
  var ps=S.printSettings;
  var client=printClientObj();
  var clientPlans=client?printPlansForClient(client.id):[];
  var plan=clientPlans.find(function(p){return p.id===UI.activePlan})||clientPlans[0]||null;
  if(plan){UI.activePlan=plan.id;if(UI.openPlans.indexOf(plan.id)<0)UI.openPlans.push(plan.id)}
  var h="<h1>Editor di stampa</h1><p class=\"muted\">Prepara il piano da stampare o salvare in PDF dalla finestra di stampa del browser (destinazione: Salva come PDF).</p>"
    +'<section class="card"><div class="grid g3">'
    +fld("Cliente",'<input list="print-clients" value="'+esc(client?client.name:"")+'" placeholder="Cerca cliente…" autocomplete="off" oninput="selectPrintClient(this.value)" onchange="selectPrintClient(this.value)">'
      +'<datalist id="print-clients">'+S.clients.map(function(c){return '<option value="'+esc(c.name)+'"></option>'}).join("")+'</datalist>')
    +fld("Piano da stampare",'<select onchange="openPlanSilent(this.value)"'+(clientPlans.length?"":" disabled")+'>'
      +(clientPlans.length?clientPlans.map(function(p){return '<option value="'+p.id+'"'+(plan&&p.id===plan.id?" selected":"")+">"+esc(p.name)+"</option>"}).join(""):'<option>Nessun piano per questo cliente</option>')+"</select>")
    +fld("Nome studio (intestazione)",'<input id="print-studio-name" value="'+esc(S.studio.name)+'" onchange="S.studio.name=this.value;save();render()">')
    +fld("Logo testuale (sigla)",'<input id="print-studio-logo" value="'+esc(S.studio.logo)+'" maxlength="4" onchange="S.studio.logo=this.value;save();render()">')
    +fld("Orientamento",'<select id="print-orientation" onchange="S.printSettings.orientation=this.value;save();render()">'
      +'<option value="portrait"'+(ps.orientation==="portrait"?" selected":"")+'>Verticale (A4)</option>'
      +'<option value="landscape"'+(ps.orientation==="landscape"?" selected":"")+">Orizzontale (A4)</option></select>")
    +fld("Impaginazione",'<select id="print-layout" onchange="S.printSettings.layout=this.value;save();render()">'
      +'<option value="griglia"'+(ps.layout==="griglia"?" selected":"")+'>Griglia (pasti affiancati)</option>'
      +'<option value="tabella"'+(ps.layout==="tabella"?" selected":"")+">Tabella (elenco completo)</option></select>")
    +fld("Colore principale",'<input id="print-color" type="color" value="'+esc(ps.color)+'" onchange="S.printSettings.color=this.value;S.studio.color=this.value;save();render()">')
    +'</div><button class="btn soft" onclick="savePrintDefaults()">Salva come predefiniti</button> <button class="btn" onclick="printPlan()"'+(plan?"":" disabled")+'>Stampa / salva PDF</button> '
    +'<span class="small muted">Anteprima qui sotto, esattamente come verrà stampata.</span></section>';
  h+='<section class="card" style="margin-top:14px"><h2>Anteprima</h2><div style="border:1px solid var(--line);border-radius:12px;padding:18px;background:#fff;color:#111">'
    +(plan?planPrintHtml(plan):'<p>Nessun piano per questo cliente.</p>')+"</div></section>";
  return h;
}
function openPlanSilent(id){
  if(UI.openPlans.indexOf(id)<0)UI.openPlans.push(id);
  UI.activePlan=id;render();
}
function planPrintHtml(plan){
  var ps=S.printSettings,client=byId(S.clients,plan.clientId);
  var h='<div style="display:flex;align-items:center;gap:12px;border-bottom:3px solid '+esc(ps.color)+';padding-bottom:10px;margin-bottom:14px">'
    +'<img src="'+LOGO_SRC+'" alt="NutriPath" style="height:56px;width:auto;max-width:240px;object-fit:contain">' 
    +"<div><div style=\"font-size:20px;font-weight:800\">"+esc(S.studio.name)+(NP_DEMO?' <span style="background:#d98e2b;color:#231600;border-radius:6px;padding:1px 8px;font-size:13px;letter-spacing:.12em">DEMO</span>':"")+"</div>"
    +(NP_DEMO?'<div style="color:#8a5a00;font-weight:700">VERSIONE DEMO — piano di esempio, dati fittizi, non usare per clienti reali</div>':"")
    +'<div style="color:#555">'+esc(plan.name)+(client?" · "+esc(client.name):"")+" · "+fmtDate(todayISO())+"</div></div></div>";
  plan.days.forEach(function(day){
    var dtRange=dayTotalsRange(day);
    var weekTxt=DOW.filter(function(d,i){return day.week[i]}).join(", ");
    h+='<h2 style="color:'+esc(ps.color)+'">'+esc(day.name)+' <span style="font-size:13px;color:#555">('+esc(day.type)+(weekTxt?" · "+weekTxt:"")+") — "+esc(totalsRangeLine(dtRange))+" a seconda delle combinazioni scelte</span></h2>";
    if(ps.layout==="griglia"){
      h+='<div class="pgrid" style="display:grid;grid-template-columns:1fr 1fr;gap:14px">';
      day.meals.forEach(function(m){
        h+='<div class="pmeal" style="border:1px solid #ccc;border-radius:10px;padding:10px;margin-bottom:12px"><strong>'+esc(m.name)+"</strong> "
          +'<span style="color:#555;font-size:12px">'+esc(totalsRangeLine(mealTotalsRange(m)))+"</span>"
          +mealPrintItems(m)+"</div>";
      });
      h+="</div>";
    }else{
      h+='<table style="width:100%;border-collapse:collapse;margin-bottom:16px"><tr><th style="text-align:left;border-bottom:2px solid #999;padding:6px">Pasto</th><th style="text-align:left;border-bottom:2px solid #999;padding:6px">Alimento</th><th style="text-align:right;border-bottom:2px solid #999;padding:6px">Quantità</th><th style="text-align:right;border-bottom:2px solid #999;padding:6px">Kcal</th></tr>';
      day.meals.forEach(function(m){
        mealSets(m).forEach(function(set){
          h+='<tr><td style="border-bottom:1px solid #bbb;padding:7px 6px;background:#f3f7f5" colspan="4">'
            +'<strong>'+esc(m.name)+(set.isMain?"":" — "+esc(mealSetLabel(set)))+'</strong> '
            +'<span style="color:#555">'+totalsLine(sumItems(set.items))+'</span></td></tr>';
          if(!set.items.length){
            h+='<tr><td style="border-bottom:1px solid #ddd;padding:6px;color:#555" colspan="4">Nessun alimento inserito.</td></tr>';
          }
          set.items.forEach(function(it){
            var f=foodById(it.foodId);if(!f)return;
            h+="<tr><td style=\"border-bottom:1px solid #ddd;padding:6px\"></td>"
              +'<td style="border-bottom:1px solid #ddd;padding:6px">'+esc(f.name)+"</td>"
              +'<td style="border-bottom:1px solid #ddd;padding:6px;text-align:right">'+it.grams+" g</td>"
              +'<td style="border-bottom:1px solid #ddd;padding:6px;text-align:right">'+fmt(itemTotals(it).kcal)+"</td></tr>";
          });
        });
      });
      h+="</table>";
    }
  });
  h+='<p style="color:#666;font-size:12px;margin-top:10px">Quantità riferite all\'alimento crudo salvo diversa indicazione. In caso di dubbi o sintomi, contatta lo studio.</p>';
  return h;
}
function mealPrintItems(m){
  function rows(items){
    if(!items.length)return '<p style="color:#555;font-size:12.5px;margin:6px 0">Nessun alimento inserito.</p>';
    var h='<table style="width:100%;border-collapse:collapse">';
    items.forEach(function(it){
      var f=foodById(it.foodId);if(!f)return;
      h+='<tr><td style="border-bottom:1px solid #e2e2e2;padding:5px">'+esc(f.name)+'</td>'
        +'<td style="border-bottom:1px solid #e2e2e2;padding:5px;text-align:right;white-space:nowrap">'+it.grams+' g</td></tr>';
    });
    return h+'</table>';
  }
  var h="";
  mealSets(m).forEach(function(set){
    if(set.isMain){
      h+=rows(set.items);
    }else{
      h+='<div style="border:1px dashed #b9cdc2;border-radius:9px;padding:9px;margin:10px 0 0;background:#fbfdfc">'
        +'<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:6px">'
        +'<strong>'+esc(mealSetLabel(set))+'</strong>'
        +'<span style="color:#555;font-size:12px">'+totalsLine(sumItems(set.items))+'</span></div>'
        +rows(set.items)+'</div>';
    }
  });
  return h;
}
function doPrint(html){
  html=npTranslateHtml(html);
  var ps=S.printSettings;
  var style=document.createElement("style");
  style.id="page-style";
  style.textContent="@page{size:A4 "+ps.orientation+";margin:14mm}";
  var old=$("page-style");if(old)old.remove();
  document.head.appendChild(style);
  $("printarea").innerHTML=html;
  if(window.self!==window.top){
    var doc="<!DOCTYPE html><html lang=\""+NP_LANG+"\"><head><meta charset=\"utf-8\"><title>"+npTranslateText("Stampa NutriPath")+"</title>"
      +"<style>@page{size:A4 "+ps.orientation+";margin:14mm}body{font-family:Arial,sans-serif;color:#111;font-size:13px}"
      +"table{width:100%}th,td{padding:6px}</style></head><body>"+html
      +"<script>window.onload=function(){window.print()}<\/script></body></html>";
    var blob=new Blob([doc],{type:"text/html"});
    var a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download=npTranslateText("stampa-nutripath.html");a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
    toast("File di stampa scaricato: aprilo e stampa o salva in PDF");
    return;
  }
  window.print();
}
function printPlan(){
  var client=printClientObj();
  var plans=client?printPlansForClient(client.id):[];
  var plan=plans.find(function(p){return p.id===UI.activePlan})||plans[0]||null;
  if(!plan){toast("Nessun piano da stampare");return}
  doPrint(planPrintHtml(plan));
}
