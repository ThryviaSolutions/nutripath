/* ============ codice fiscale: decodifica locale e archivio Belfiore ============
   Archivio codici Belfiore (comuni attuali e cessati + stati esteri) ricavato dal
   "Database Comuni Italiani" di Garda Informatica, aggiornato 25/12/2026,
   rilasciato con licenza MIT: https://www.gardainformatica.it/database-comuni-italiani
   Formato compatto per riga: CODICE \t denominazione \t sigla provincia \t indice regione (* = comune cessato/storico).
   La decodifica avviene interamente in locale: nessun dato viene inviato online. */
var BELFIORE_REGIONS=["Abruzzo", "Basilicata", "Calabria", "Campania", "Emilia-Romagna", "Friuli-Venezia Giulia", "Lazio", "Liguria", "Lombardia", "Marche", "Molise", "Piemonte", "Puglia", "Sardegna", "Sicilia", "Toscana", "Trentino-Alto Adige/Südtirol", "Umbria", "Valle d'Aosta/Vallée d'Aoste", "Veneto", "Estero", "Estero (ex territorio italiano)"];
var BELFIORE_RAW=__NUTRIPATH_BELFIORE_JSON__;
var BELFIORE=null;
function belfioreMap(){
  if(BELFIORE)return BELFIORE;
  BELFIORE={};
  BELFIORE_RAW.split("\n").forEach(function(line){
    var p=line.split("\t");if(p.length<4)return;
    BELFIORE[p[0]]={code:p[0],name:p[1],prov:p[2],region:BELFIORE_REGIONS[parseInt(p[3],10)]||"",cessato:p[3].indexOf("*")>=0};
  });
  return BELFIORE;
}
function cfNorm(v){return String(v||"").toUpperCase().replace(/[\s\-]/g,"")}
var CF_MONTHS={A:1,B:2,C:3,D:4,E:5,H:6,L:7,M:8,P:9,R:10,S:11,T:12};
var CF_MONTH_LETTERS=["A","B","C","D","E","H","L","M","P","R","S","T"];
var CF_OMOCODIA={L:"0",M:"1",N:"2",P:"3",Q:"4",R:"5",S:"6",T:"7",U:"8",V:"9"};
function cfCIN(first15){
  var odd={0:1,1:0,2:5,3:7,4:9,5:13,6:15,7:17,8:19,9:21,A:1,B:0,C:5,D:7,E:9,F:13,G:15,H:17,I:19,J:21,K:2,L:4,M:18,N:20,O:11,P:3,Q:6,R:8,S:12,T:14,U:16,V:10,W:22,X:25,Y:24,Z:23};
  var sum=0;
  for(var i=0;i<15;i++){
    var ch=first15[i];
    if(i%2===0)sum+=odd[ch];
    else sum+=(ch>="0"&&ch<="9")?parseInt(ch,10):ch.charCodeAt(0)-65;
  }
  return String.fromCharCode(65+(sum%26));
}
function decodeCF(raw){
  var cf=cfNorm(raw);
  if(!cf)throw new Error("Inserisci un codice fiscale.");
  if(cf.length!==16)throw new Error("Il codice fiscale deve avere 16 caratteri (ne hai inseriti "+cf.length+").");
  var letterPos=[0,1,2,3,4,5,8,11,15],numPos=[6,7,9,10,12,13,14],i,ch;
  for(i=0;i<letterPos.length;i++){ch=cf[letterPos[i]];if(ch<"A"||ch>"Z")throw new Error("Formato non valido: in posizione "+(letterPos[i]+1)+" è attesa una lettera, trovato «"+ch+"».");}
  var omocodia=false,digits={};
  for(i=0;i<numPos.length;i++){
    ch=cf[numPos[i]];
    if(ch>="0"&&ch<="9")digits[numPos[i]]=ch;
    else if(CF_OMOCODIA[ch]){digits[numPos[i]]=CF_OMOCODIA[ch];omocodia=true;}
    else throw new Error("Formato non valido: in posizione "+(numPos[i]+1)+" è atteso un numero (o una lettera di omocodia), trovato «"+ch+"».");
  }
  var month=CF_MONTHS[cf[8]];
  if(!month)throw new Error("Lettera del mese non valida («"+cf[8]+"»): i mesi sono codificati con A, B, C, D, E, H, L, M, P, R, S, T.");
  var dayRaw=parseInt(digits[9]+digits[10],10),sex,day;
  if(dayRaw>=1&&dayRaw<=31){sex="M";day=dayRaw;}
  else if(dayRaw>=41&&dayRaw<=71){sex="F";day=dayRaw-40;}
  else throw new Error("Giorno di nascita impossibile («"+digits[9]+digits[10]+"»): deve essere 01–31 per i maschi, 41–71 per le femmine.");
  var cin=cfCIN(cf.slice(0,15));
  if(cf[15]!==cin)throw new Error("Carattere di controllo errato: l'ultima lettera dovrebbe essere «"+cin+"», non «"+cf[15]+"». Controlla di aver trascritto bene il codice.");
  var yy=parseInt(digits[6]+digits[7],10),now=new Date(),curYY=now.getFullYear()%100;
  var year=(yy<=curYY?2000:1900)+yy;
  function validDate(y){var d=new Date(y,month-1,day);return d.getFullYear()===y&&d.getMonth()===month-1&&d.getDate()===day;}
  if(!validDate(year)){
    if(validDate(year-100))year-=100;
    else throw new Error("Data di nascita impossibile: "+day+"/"+month+"/"+year+" non esiste nel calendario.");
  }
  var birth=year+"-"+String(month).padStart(2,"0")+"-"+String(day).padStart(2,"0");
  if(birth>todayISO()){year-=100;birth=year+"-"+String(month).padStart(2,"0")+"-"+String(day).padStart(2,"0");}
  var placeCode=cf[11]+digits[12]+digits[13]+digits[14];
  var place=belfioreMap()[placeCode]||null;
  return {cf:cf,surnameLetters:cf.slice(0,3),nameLetters:cf.slice(3,6),birth:birth,sex:sex,
    placeCode:placeCode,place:place,omocodia:omocodia,age:etaDa(birth)};
}
function etaDa(birth){
  if(!birth)return null;
  var b=new Date(birth+"T00:00:00");if(isNaN(b))return null;
  var n=new Date(),age=n.getFullYear()-b.getFullYear();
  if(n<new Date(n.getFullYear(),b.getMonth(),b.getDate()))age--;
  return age>=0?age:null;
}
function cfNameCode(text,isName){
  var s=String(text||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z]/g,"");
  var cons=s.replace(/[AEIOU]/g,""),vow=s.replace(/[^AEIOU]/g,"");
  if(isName&&cons.length>=4)return cons[0]+cons[2]+cons[3];
  return (cons+vow+"XXX").slice(0,3);
}
function cfResult(id,ok,html){UI.cfResult={clientId:id,ok:ok,html:html};render();}
function clientRef(id){if(id==="__draft__")return UI.draftClient||null;return byId(S.clients,id)}
function autocompilaCF(id){
  var c=clientRef(id);if(!c)return;
  var input=$("cf-input"),raw=input?input.value:c.codiceFiscale;
  c.codiceFiscale=cfNorm(raw);
  var d;
  try{d=decodeCF(raw);}
  catch(e){if(id!=="__draft__")save();cfResult(id,false,"<strong>Autocompilazione non riuscita.</strong> "+esc(e.message));return;}
  c.codiceFiscale=d.cf;c.birth=d.birth;c.sex=d.sex;
  var done=["data di nascita "+fmtDate(d.birth)+(d.age!==null?" ("+d.age+" anni)":""),"sesso "+(d.sex==="M"?"maschile":"femminile")];
  var warn=[];
  if(d.place){
    c.luogoNascita=d.place.name;c.provinciaNascita=d.place.prov;c.regioneNascita=d.place.region;
    done.push("luogo di nascita "+d.place.name+" ("+d.place.prov+(d.place.region?", "+d.place.region:"")+")"+(d.place.cessato?" — comune cessato/storico":""));
  }else warn.push("il codice luogo «"+d.placeCode+"» non è presente nell'archivio incorporato: luogo, provincia e regione restano da inserire a mano");
  if(d.omocodia)warn.push("è un codice con omocodia (lettere al posto di alcune cifre): decodificato correttamente");
  if(d.age!==null&&d.age>=85)warn.push("l'anno è stato interpretato come "+d.birth.slice(0,4)+": se la persona è centenaria, correggi l'anno a mano");
  var name=(c.name||"").trim();
  if(!name||name==="Nuovo cliente"){
    warn.push("nome e cognome non sono ricavabili dal codice fiscale (contiene solo le lettere «"+d.surnameLetters+" "+d.nameLetters+"»): inseriscili tu nel campo Nome e cognome");
  }else{
    var parts=name.split(/\s+/);
    if(parts.length>=2){
      var expS=cfNameCode(parts[parts.length-1],false),expN=cfNameCode(parts.slice(0,-1).join(" "),true);
      if(expS===d.surnameLetters&&expN===d.nameLetters)done.push("lettere di cognome e nome («"+d.surnameLetters+" "+d.nameLetters+"») coerenti con «"+name+"»");
      else warn.push("le lettere nel codice («"+d.surnameLetters+" "+d.nameLetters+"») non corrispondono a quelle attese per «"+name+"» («"+expS+" "+expN+"»): verifica nome, cognome o codice (con cognomi composti la verifica è solo indicativa)");
    }else warn.push("nel codice le lettere di cognome e nome sono «"+d.surnameLetters+" "+d.nameLetters+"»: completa il campo Nome e cognome per il controllo incrociato");
  }
  warn.push("residenza, email e telefono non sono contenuti nel codice fiscale e non vengono compilati");
  if(id!=="__draft__")save();
  cfResult(id,true,"<strong>Anagrafica autocompilata dal codice fiscale.</strong> Compilato: "+done.map(esc).join("; ")+".<br>Da sapere: "+warn.map(esc).join("; ")+".");
  toast("Anagrafica autocompilata da codice fiscale");
}
function generaCF(id){
  var c=clientRef(id);if(!c)return;
  var name=(c.name||"").trim(),parts=name.split(/\s+/);
  if(!name||name==="Nuovo cliente"||parts.length<2){cfResult(id,false,"<strong>Generazione non riuscita.</strong> Serve prima «Nome e cognome» completo (nome e cognome) nella cartella.");return;}
  if(!c.birth){cfResult(id,false,"<strong>Generazione non riuscita.</strong> Manca la data di nascita.");return;}
  if(!c.luogoNascita){cfResult(id,false,"<strong>Generazione non riuscita.</strong> Manca il luogo di nascita: scrivilo usando i suggerimenti dell'archivio comuni/stati.");return;}
  var target=cfNorm(c.luogoNascita.normalize("NFD").replace(/[\u0300-\u036f]/g,"")).replace(/[^A-Z]/g,"");
  var matches=Object.keys(belfioreMap()).map(function(k){return BELFIORE[k]}).filter(function(p){
    return p.name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z]/g,"")===target;
  });
  if(c.provinciaNascita)matches=matches.filter(function(p){return p.prov===String(c.provinciaNascita).toUpperCase()}).concat(matches.filter(function(p){return p.prov!==String(c.provinciaNascita).toUpperCase()}));
  if(!matches.length){cfResult(id,false,"<strong>Generazione non riuscita.</strong> «"+esc(c.luogoNascita)+"» non è stato trovato nell'archivio comuni/stati: controlla l'ortografia o scegli dai suggerimenti.");return;}
  if(matches.length>1&&(!c.provinciaNascita||matches[0].prov!==String(c.provinciaNascita).toUpperCase())){
    cfResult(id,false,"<strong>Generazione non riuscita.</strong> Esistono più luoghi chiamati «"+esc(c.luogoNascita)+"» (province: "+matches.map(function(p){return p.prov}).join(", ")+"). Indica la provincia di nascita e riprova.");return;
  }
  var place=matches[0],b=c.birth.split("-");
  var day=parseInt(b[2],10)+(c.sex==="F"?40:0);
  var first15=cfNameCode(parts[parts.length-1],false)+cfNameCode(parts.slice(0,-1).join(" "),true)
    +b[0].slice(2)+CF_MONTH_LETTERS[parseInt(b[1],10)-1]+String(day).padStart(2,"0")+place.code;
  c.codiceFiscale=first15+cfCIN(first15);
  c.luogoNascita=place.name;c.provinciaNascita=place.prov;c.regioneNascita=place.region;
  if(id!=="__draft__")save();
  cfResult(id,true,"<strong>Codice fiscale generato dai dati in cartella:</strong> "+esc(c.codiceFiscale)+". Calcolato in locale da nome, cognome (ultima parola del campo), data, sesso e luogo di nascita ("+esc(place.name)+", "+esc(place.prov)+"). In caso di omocodia il codice ufficiale rilasciato può differire in alcune cifre: per la certezza usa la verifica ufficiale.");
  toast("Codice fiscale generato");
}
function populateBelfioreList(){
  var dl=$("belfiore-list");if(!dl||dl.options.length)return;
  var map=belfioreMap();
  dl.innerHTML=Object.keys(map).sort().map(function(k){
    var p=map[k];return '<option value="'+esc(p.name)+'">'+esc(p.name+" ("+p.prov+")")+"</option>";
  }).join("");
}
function migrateClients(){
  if(!S||!Array.isArray(S.clients))return;
  S.clients.forEach(function(c){
    if(c.codiceFiscale===undefined)c.codiceFiscale="";
    if(c.luogoNascita===undefined)c.luogoNascita="";
    if(c.provinciaNascita===undefined)c.provinciaNascita="";
    if(c.regioneNascita===undefined)c.regioneNascita="";
    if(!Array.isArray(c.files))c.files=[];
  });
}
