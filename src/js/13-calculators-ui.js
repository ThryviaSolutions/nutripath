/* ============ calcoli e formule ============ */
function calcDefaults(){
  var c=byId(S.clients,UI.calcClient);
  var age=30;
  if(c&&c.birth)age=Math.floor((Date.now()-new Date(c.birth).getTime())/31557600000);
  return{sex:c?c.sex:"M",age:age,weight:c?c.weight:75,height:c?c.height:178,bf:c?c.bf:14,
    activity:1.55,neat:400,tef:10,training:600,waist:82,neck:38,hip:95,
    met:10,metMin:60,runKm:10,runMin:50,swimMin:45,bikeW:200,bikeMin:60,
    intake:3000,exercise:800};
}
function viewCalc(){
  if(!UI.calc.sex)UI.calc=calcDefaults();
  var k=UI.calc;
  function inp(field,label,step){
    return fld(label,'<input type="number" step="'+(step||"1")+'" value="'+k[field]+'" onchange="UI.calc.'+field+'=num(this.value);render()">');
  }
  var h="<h1>Calcoli e formule</h1>"
    +'<div class="row"><label style="margin:0">Carica dati da cliente</label><select style="width:auto" onchange="UI.calcClient=this.value;UI.calc={};render()">'
    +'<option value="">Valori manuali</option>'
    +S.clients.map(function(c){return '<option value="'+c.id+'"'+(UI.calcClient===c.id?" selected":"")+">"+esc(c.name)+"</option>"}).join("")
    +"</select></div>";
  h+='<section class="card" style="margin-top:12px"><h2>Dati di partenza</h2><div class="grid g4">'
    +fld("Sesso",'<select onchange="UI.calc.sex=this.value;render()"><option value="M"'+(k.sex==="M"?" selected":"")+'>Maschio</option><option value="F"'+(k.sex==="F"?" selected":"")+">Femmina</option></select>")
    +inp("age","Età (anni)")+inp("weight","Peso (kg)","0.1")+inp("height","Altezza (cm)")+inp("bf","Massa grassa BF%","0.1")
    +"</div></section>";
  var w=k.weight,ht=k.height,age=k.age,bf=k.bf;
  var ffm=w*(1-bf/100),fm=w*bf/100;
  var mifflin=10*w+6.25*ht-5*age+(k.sex==="M"?5:-161);
  var harris=k.sex==="M"?88.362+13.397*w+4.799*ht-5.677*age:447.593+9.247*w+3.098*ht-4.330*age;
  var katch=370+21.6*ffm;
  var cunningham=500+22*ffm;
  h+='<div class="grid g2" style="margin-top:14px"><section class="card"><h2>Metabolismo basale (BMR)</h2>'
    +'<div class="tblwrap"><table><tr><th>Formula</th><th class="num">kcal/giorno</th></tr>'
    +"<tr><td>Mifflin-St Jeor</td><td class=\"num\"><strong>"+fmt(mifflin)+"</strong></td></tr>"
    +"<tr><td>Harris-Benedict (rivista)</td><td class=\"num\"><strong>"+fmt(harris)+"</strong></td></tr>"
    +"<tr><td>Katch-McArdle (da massa magra)</td><td class=\"num\"><strong>"+fmt(katch)+"</strong></td></tr>"
    +"<tr><td>Cunningham (atleti)</td><td class=\"num\"><strong>"+fmt(cunningham)+"</strong></td></tr>"
    +'</table></div><p class="small muted">Media delle quattro formule: <strong>'+fmt((mifflin+harris+katch+cunningham)/4)+" kcal</strong>. Per atleti con BF% nota, Katch-McArdle e Cunningham sono di solito le più attendibili.</p></section>";
  var bmi=w/Math.pow(ht/100,2);
  var navy;
  if(k.sex==="M")navy=495/(1.0324-0.19077*Math.log10(Math.max(1,k.waist-k.neck))+0.15456*Math.log10(ht))-450;
  else navy=495/(1.29579-0.35004*Math.log10(Math.max(1,k.waist+k.hip-k.neck))+0.22100*Math.log10(ht))-450;
  h+='<section class="card"><h2>Composizione corporea</h2><div class="grid g3">'
    +inp("waist","Vita (cm)","0.5")+inp("neck","Collo (cm)","0.5")+(k.sex==="F"?inp("hip","Fianchi (cm)","0.5"):"")
    +'</div><div class="tblwrap"><table>'
    +"<tr><td>BMI</td><td class=\"num\"><strong>"+r1(bmi)+"</strong></td></tr>"
    +"<tr><td>Massa grassa</td><td class=\"num\"><strong>"+r1(fm)+" kg</strong> ("+bf+"%)</td></tr>"
    +"<tr><td>Massa magra (FFM)</td><td class=\"num\"><strong>"+r1(ffm)+" kg</strong></td></tr>"
    +"<tr><td>BF% stimata (Navy, circonferenze)</td><td class=\"num\"><strong>"+(isFinite(navy)?r1(navy):"—")+"%</strong></td></tr>"
    +"</table></div></section></div>";
  /* TDEE */
  var levels=[[1.2,"Sedentario (lavoro da scrivania, niente sport)"],[1.375,"Leggero (1-3 allenamenti/settimana)"],[1.55,"Moderato (3-5 allenamenti/settimana)"],[1.725,"Intenso (6-7 allenamenti/settimana)"],[1.9,"Atleta (doppie sedute / lavoro fisico)"]];
  var tdeeFactor=mifflin*k.activity;
  var tefKcal=(mifflin+k.neat+k.training)*k.tef/100;
  var tdeeComponents=mifflin+k.neat+k.training+tefKcal;
  h+='<section class="card" style="margin-top:14px"><h2>Fabbisogno totale (TDEE)</h2><div class="grid g2"><div>'
    +fld("Livello di attività (moltiplicatore sul BMR Mifflin)",'<select onchange="UI.calc.activity=num(this.value);render()">'
      +levels.map(function(l){return '<option value="'+l[0]+'"'+(k.activity===l[0]?" selected":"")+">"+l[0]+" — "+l[1]+"</option>"}).join("")+"</select>")
    +'<p>BMR × fattore = <strong style="font-size:20px">'+fmt(tdeeFactor)+" kcal/giorno</strong></p>"
    +'<p class="small muted">Obiettivi indicativi: dimagrimento '+(fmt(tdeeFactor-400))+"–"+fmt(tdeeFactor-250)+" kcal · mantenimento "+fmt(tdeeFactor)+" kcal · massa "+fmt(tdeeFactor+250)+"–"+fmt(tdeeFactor+400)+" kcal.</p>"
    +'</div><div><h3>Oppure per componenti</h3><div class="grid g3">'
    +inp("neat","NEAT (kcal)")+inp("training","Allenamento (kcal)")+inp("tef","TEF (%)","0.5")
    +'</div><div class="tblwrap"><table>'
    +"<tr><td>BMR (Mifflin)</td><td class=\"num\">"+fmt(mifflin)+"</td></tr>"
    +"<tr><td>NEAT (attività non sportiva)</td><td class=\"num\">"+fmt(k.neat)+"</td></tr>"
    +"<tr><td>Allenamento</td><td class=\"num\">"+fmt(k.training)+"</td></tr>"
    +"<tr><td>TEF (effetto termico del cibo, "+k.tef+"%)</td><td class=\"num\">"+fmt(tefKcal)+"</td></tr>"
    +"<tr><td><strong>TDEE per componenti</strong></td><td class=\"num\"><strong>"+fmt(tdeeComponents)+" kcal</strong></td></tr>"
    +"</table></div></div></div></section>";
  /* dispendio attività */
  var metKcal=k.met*3.5*w/200*k.metMin;
  var runKcal=w*k.runKm*1.0;
  var runPace=k.runKm>0?k.runMin/k.runKm:0;
  var swimKcal=8*3.5*w/200*k.swimMin;
  var bikeKj=k.bikeW*k.bikeMin*60/1000;
  var bikeKcal=bikeKj/4.184/0.24;
  var mets=[["Camminata veloce",4.3],["Corsa lenta 8 km/h",8.3],["Corsa 10 km/h",9.8],["Corsa 12 km/h",11.5],["Ciclismo moderato",8],["Ciclismo intenso",12],["Nuoto stile libero moderato",8.3],["CrossFit / circuiti",8],["Sollevamento pesi",6],["Calcio",10],["Yoga",3],["Canottaggio",12]];
  h+='<section class="card" style="margin-top:14px"><h2>Dispendio attività</h2><div class="grid g2"><div>'
    +fld("Attività (valore MET)",'<select onchange="UI.calc.met=num(this.value);render()">'
      +mets.map(function(m){return '<option value="'+m[1]+'"'+(k.met===m[1]?" selected":"")+">"+m[0]+" — "+m[1]+" MET</option>"}).join("")+"</select>")
    +inp("metMin","Durata (minuti)")
    +'<p>Dispendio stimato: <strong style="font-size:20px">'+fmt(metKcal)+" kcal</strong> <span class=\"small muted\">(MET × 3,5 × kg / 200 × minuti)</span></p></div>"
    +'<div><div class="grid g2">'+inp("runKm","Corsa: km","0.5")+inp("runMin","Corsa: minuti")
    +inp("swimMin","Nuoto: minuti")+inp("bikeW","Ciclismo: watt medi")+inp("bikeMin","Ciclismo: minuti")+"</div>"
    +'<div class="tblwrap"><table>'
    +"<tr><td>Corsa "+k.runKm+" km ("+(runPace?Math.floor(runPace)+":"+String(Math.round((runPace%1)*60)).padStart(2,"0")+"/km":"—")+")</td><td class=\"num\"><strong>"+fmt(runKcal)+" kcal</strong></td></tr>"
    +"<tr><td>Nuoto "+k.swimMin+" min (8 MET)</td><td class=\"num\"><strong>"+fmt(swimKcal)+" kcal</strong></td></tr>"
    +"<tr><td>Ciclismo "+k.bikeW+" W × "+k.bikeMin+" min</td><td class=\"num\"><strong>"+fmt(bikeKcal)+" kcal</strong> <span class=\"small muted\">("+fmt(bikeKj)+" kJ meccanici, efficienza 24%)</span></td></tr>"
    +"</table></div></div></div></section>";
  /* disponibilità energetica */
  var ea=ffm>0?(k.intake-k.exercise)/ffm:0;
  var eaLabel=ea>=45?["Ottimale","ok"]:ea>=30?["Ridotta: monitorare","warn"]:["Bassa: rischio RED-S","danger"];
  h+='<section class="card" style="margin-top:14px"><h2>Disponibilità energetica</h2><div class="grid g3">'
    +inp("intake","Introito energetico (kcal/giorno)")+inp("exercise","Dispendio da esercizio (kcal/giorno)")
    +'<div><label>Risultato</label><div class="kpi">'+r1(ea)+' <span class="small muted">kcal/kg FFM</span></div>'
    +'<span class="chip '+eaLabel[1]+'">'+eaLabel[0]+"</span></div></div>"
    +'<p class="small muted">(Introito − esercizio) / massa magra. Riferimenti orientativi: ≥45 ottimale per la maggior parte degli atleti, 30–45 ridotta, &lt;30 bassa con possibile impatto su salute e prestazione. Valutazione clinica sempre a carico del professionista.</p></section>';
  return h;
}
