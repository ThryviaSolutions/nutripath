/* ============ schema dei dati ============
   Lo stato applicativo è un unico documento JSON, salvato dall'eseguibile
   locale in dati/nutripath-dati.json. Le raccolte principali restano array
   di record con id stabile; i riferimenti usano clientId/foodId/planId.

   Regole di evoluzione:
   - ogni cambiamento incompatibile aumenta NP_SCHEMA_VERSION;
   - le migrazioni sono funzioni piccole, ordinate e idempotenti;
   - i campi sconosciuti vengono conservati, così un backup più recente non
     viene mutilato da una versione precedente che lo riapre;
   - i valori mancanti o del tipo sbagliato vengono normalizzati qui, non
     sparsi nelle viste. */
var NP_SCHEMA_VERSION=2;
var NP_COLLECTIONS=[
  "clients","foods","plans","mealTemplates","groups","appointments",
  "apptTypes","phases","modules","responses","measurements","photos",
  "library","invoices"
];
var LS_KEY=NP_DEMO?"nutripathDemoV1":"nutripathV1";
function fid(name){var f=FOOD_SEED.findIndex(function(x){return x[0]===name});return "f"+f}
function item(name,grams,locked){return{id:uid(),foodId:fid(name),grams:grams,locked:!!locked,alts:[]}}
function meal(name,items){return{id:uid(),name:name,items:items||[],altMeals:[],activeAltId:null}}
function emptyState(){
  var now=new Date().toISOString();
  return {
    schemaVersion:NP_SCHEMA_VERSION,
    meta:{createdAt:now,updatedAt:now},
    theme:"light", studio:{name:"NutriPath",logo:"NP",color:"#087f5b"},
    clients:[], foods:seedFoods(), plans:[],
    mealTemplates:[], groups:[], appointments:[],
    apptTypes:["Prima visita","Controllo","Controllo online","Misure antropometriche","Consulenza gara"],
    phases:[], modules:[], responses:[], measurements:[], photos:[],
    library:[], invoices:[],
    printSettings:{orientation:"portrait",layout:"griglia",color:"#087f5b"}
  };
}
function isRecord(value){return !!value&&typeof value==="object"&&!Array.isArray(value)}
function migrateStateV1ToV2(state){
  /* La v1 non aveva né schemaVersion né meta. Nessun dato viene rinominato:
     la migrazione è volutamente conservativa e reversibile a livello JSON. */
  if(!isRecord(state.meta))state.meta={};
  if(!state.meta.createdAt)state.meta.createdAt=new Date().toISOString();
  if(!state.meta.updatedAt)state.meta.updatedAt=state.meta.createdAt;
  state.schemaVersion=2;
  return state;
}
function ensureStateShape(){
  if(!isRecord(S))S=emptyState();
  var version=parseInt(S.schemaVersion,10)||1;
  if(version<2)S=migrateStateV1ToV2(S);

  var defaults=emptyState();
  Object.keys(defaults).forEach(function(key){
    if(S[key]===undefined)S[key]=defaults[key];
  });
  NP_COLLECTIONS.forEach(function(key){
    if(!Array.isArray(S[key]))S[key]=defaults[key];
  });
  if(!isRecord(S.meta))S.meta=defaults.meta;
  if(!isRecord(S.studio))S.studio=defaults.studio;
  if(!isRecord(S.printSettings))S.printSettings=defaults.printSettings;
  Object.keys(defaults.studio).forEach(function(key){
    if(S.studio[key]===undefined)S.studio[key]=defaults.studio[key];
  });
  Object.keys(defaults.printSettings).forEach(function(key){
    if(S.printSettings[key]===undefined)S.printSettings[key]=defaults.printSettings[key];
  });
  if(!S.foods.length)S.foods=seedFoods();
  normalizePlans();
  return S;
}
var S;
