/* ============ dati di esempio SOLO per la versione web DEMO ============ */
function demoState(){
  var st=emptyState();
  st.studio.name="NutriPath DEMO";
  var c1={id:"demo-c1",name:"Giulia Esempio (DEMO)",codiceFiscale:"",luogoNascita:"",provinciaNascita:"",regioneNascita:"",
    email:"giulia.esempio@demo.invalid",phone:"",birth:"1994-05-12",sex:"F",height:168,weight:64.2,bf:23.5,
    sport:"Corsa (DEMO)",goal:"Ricomposizione corporea (esempio)",allergies:"",exclusions:"lattosio",
    notes:"Cliente fittizio della versione DEMO: esplora cartella, misurazioni e piano, poi ripristina i dati demo da Impostazioni.",
    files:[],followUp:addDays(todayISO(),5),programEnd:addDays(todayISO(),60)};
  var c2={id:"demo-c2",name:"Marco Esempio (DEMO)",codiceFiscale:"",luogoNascita:"",provinciaNascita:"",regioneNascita:"",
    email:"marco.esempio@demo.invalid",phone:"",birth:"1989-10-03",sex:"M",height:180,weight:82.4,bf:16.8,
    sport:"Palestra (DEMO)",goal:"Aumento massa magra (esempio)",allergies:"",exclusions:"",
    notes:"Cliente fittizio della versione DEMO.",files:[],followUp:addDays(todayISO(),12),programEnd:addDays(todayISO(),75)};
  st.clients=[c1,c2];
  function meas(cid,daysAgo,w,bf,waist,extra){
    var m={id:uid(),clientId:cid,date:addDays(todayISO(),-daysAgo),weight:w,height:cid==="demo-c1"?168:180,
      bf:bf,water:cid==="demo-c1"?52.1:58.4,neck:cid==="demo-c1"?32:39,shoulders:cid==="demo-c1"?102:118,
      chest:cid==="demo-c1"?88:102,waist:waist,abdomen:waist+3,hips:cid==="demo-c1"?96:98,
      armR:cid==="demo-c1"?27:36,armL:cid==="demo-c1"?26.6:35.4,forearmR:cid==="demo-c1"?23:29,forearmL:cid==="demo-c1"?22.7:28.6,
      thighR:cid==="demo-c1"?54:60,thighL:cid==="demo-c1"?53.4:59.2,calfR:cid==="demo-c1"?35:39,calfL:cid==="demo-c1"?34.6:38.5,
      skinfold:cid==="demo-c1"?72:58,bpSys:118,bpDia:76,hr:62,notes:"Rilevazione di esempio (DEMO)"};
    if(extra)Object.keys(extra).forEach(function(k){m[k]=extra[k]});
    return m;
  }
  st.measurements=[
    meas("demo-c1",90,68.0,26.4,78),meas("demo-c1",60,66.8,25.6,76.2),
    meas("demo-c1",30,65.4,24.5,74.1),meas("demo-c1",2,64.2,23.5,72.4),
    meas("demo-c2",75,80.1,18.2,86),meas("demo-c2",40,81.3,17.4,84.6),
    meas("demo-c2",5,82.4,16.8,83.8)
  ];
  st.plans=[{id:"demo-p1",name:"Piano di esempio (DEMO) — Giulia",clientId:"demo-c1",isTemplate:false,updated:todayISO(),days:[
    {id:uid(),name:"Giornata allenamento",type:"allenamento",week:[true,false,true,false,true,false,false],meals:[
      meal("Colazione",[item("Avena (fiocchi)",60),item("Yogurt greco 0%",170),item("Banana",100),item("Mandorle",15)]),
      meal("Pranzo",[item("Pasta di semola (cruda)",90),item("Petto di pollo",150),item("Zucchine",200),item("Olio extravergine d'oliva",10)]),
      meal("Spuntino",[item("Skyr",150),item("Mela",150)]),
      meal("Cena",[item("Salmone",150),item("Patate",250),item("Broccoli",200),item("Olio extravergine d'oliva",10)])
    ]},
    {id:uid(),name:"Giornata riposo",type:"riposo",week:[false,true,false,true,false,true,true],meals:[
      meal("Colazione",[item("Pane integrale",60),item("Uova intere",100),item("Arancia",150)]),
      meal("Pranzo",[item("Riso basmati (crudo)",80),item("Tonno al naturale",120),item("Insalata mista",150),item("Olio extravergine d'oliva",10)]),
      meal("Cena",[item("Tofu",150),item("Quinoa (cruda)",70),item("Spinaci",200)])
    ]}
  ]}];
  st.appointments=[
    {id:uid(),clientId:"demo-c1",date:todayISO(),time:"10:00",type:"Controllo",duration:45,notes:"Appuntamento di esempio (DEMO)"},
    {id:uid(),clientId:"demo-c2",date:addDays(todayISO(),3),time:"17:30",type:"Misure antropometriche",duration:30,notes:"Esempio DEMO"}
  ];
  st.invoices=[{id:uid(),number:"DEMO-001",clientId:"demo-c1",date:addDays(todayISO(),-7),
    items:[{desc:"Consulenza nutrizionale (esempio DEMO, non valida)",qty:1,price:60}],iva:0,status:"emessa"}];
  st.phases=[{id:uid(),clientId:"demo-c1",name:"Fase di esempio (DEMO)",from:addDays(todayISO(),-30),to:addDays(todayISO(),30),
    kcal:2100,p:140,c:240,g:65,water:2.2,salt:5,expenditure:2350,color:"#087f5b",notes:"Fase fittizia della DEMO"}];
  return st;
}
function resetDemoData(){
  if(!NP_DEMO)return;
  askConfirm("Ripristinare i dati di esempio della DEMO? Le modifiche fatte in questa demo verranno sostituite dai dati fittizi iniziali.",function(){
    var theme=S?S.theme:"light";
    S=demoState();ensureStateShape();S.theme=theme;save();
    UI.view="dashboard";UI.clientId=null;UI.openPlans=["demo-p1"];UI.activePlan="demo-p1";UI.invoiceId=null;UI.moduleFill=null;UI.measEditId=null;
    render();toast("Dati DEMO ripristinati");
  });
}
function viewAccountDemo(){
  return '<div class="pagehead"><div><h1>Impostazioni DEMO'+demoBadge()+'</h1>'
    +'<p class="muted">Versione web di prova, senza login.</p></div></div>'
    +'<div class="grid g2">'
    +'<section class="card"><h2>Versione DEMO</h2>'
    +'<p class="small">Questa è la <strong>versione DEMO</strong> di NutriPath: entra senza account, con clienti e dati '
    +'di esempio completamente fittizi. Serve a esplorare l\'interfaccia e le funzioni.</p>'
    +'<p class="small"><strong>Non usarla per clienti reali</strong>: i dati restano solo in questo browser, '
    +'senza login e senza backup automatici, e possono sparire cancellando i dati di navigazione.</p>'
    +'<p class="small muted">La versione vera è quella <strong>installabile per Windows</strong>: registrazione al primo avvio, '
    +'login a ogni avvio e dati in file nella cartella di installazione, con backup automatici.</p>'
    +'<div class="row"><button class="btn" onclick="resetDemoData()">Ripristina dati demo</button>'
    +'<button class="btn soft" onclick="toggleTheme()">'+(S.theme==="dark"?"Tema chiaro":"Tema scuro")+'</button></div></section>'
    +'<section class="card"><h2>Dati e backup DEMO</h2>'
    +'<p class="small"><strong>'+esc(npStorageLabel())+'</strong></p>'
    +'<div class="row"><button class="btn soft" onclick="exportJSON()">Esporta backup JSON DEMO</button>'
    +'<button class="btn soft" onclick="document.getElementById(\'importfile\').click()">Importa backup JSON</button></div>'
    +'<p class="small muted" style="margin-top:12px">Nessun account, nessuna password: in DEMO non c\'è nulla da proteggere. '
    +'Per azzerare le prove usa “Ripristina dati demo”.</p>'
    +'</section>'+langCardHtml()+'</div>';
}
function save(){if(S&&S.meta)S.meta.updatedAt=new Date().toISOString();try{localStorage.setItem(LS_KEY,JSON.stringify(S))}catch(e){if(!NP_BRIDGE.active)toast("Salvataggio non riuscito: spazio locale pieno (foto troppo grandi?)")}npSchedulePersist()}
function load(){
  if(NP_FILE_STATE){S=NP_FILE_STATE;ensureStateShape();migrateClients();migrateBranding();return}
  try{
    var raw=localStorage.getItem(LS_KEY);
    if(raw){S=JSON.parse(raw);ensureStateShape();migrateClients();migrateBranding();return}
  }catch(e){}
  S=NP_DEMO?demoState():emptyState();ensureStateShape();save();
}
function migrateBranding(){
  if(S.studio){
    if(S.studio.color==="#1e7a4f")S.studio.color="#087f5b";
    if(S.studio.logo==="SN")S.studio.logo="NP";
  }
  if(S.printSettings&&S.printSettings.color==="#1e7a4f")S.printSettings.color="#087f5b";
}
