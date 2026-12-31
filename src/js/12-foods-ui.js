/* ============ database alimenti ============ */
function viewFoods(){
  var h="<h1>Database alimenti</h1><p class=\"muted\">"+S.foods.length+" alimenti con valori per 100 g. Cerca, modifica o aggiungi i tuoi alimenti personalizzati: saranno disponibili subito nell'editor piani.</p>"
    +'<div class="row"><input id="foodsearch" placeholder="Cerca alimento (es. pollo, avena, lattosio…)" value="'+esc(UI.foodSearch)+'" oninput="UI.foodSearch=this.value;document.getElementById(\'foodresults\').innerHTML=foodRows();npTranslateDOM(document.getElementById(\'foodresults\'))" style="flex:1;min-width:220px"></div>'
    +'<div id="foodresults">'+foodRows()+"</div>";
  var ef=UI.editFood?foodById(UI.editFood):null;
  h+='<section class="card" style="margin-top:16px"><h2>'+(ef?"Modifica alimento":"Aggiungi alimento personalizzato")+'</h2><div class="grid g4">'
    +fld("Nome",'<input id="nf-name" placeholder="Es. Yogurt proteico marca X" value="'+esc(ef?ef.name:"")+'">')
    +fld("Kcal /100 g",'<input id="nf-kcal" type="number" min="0" value="'+(ef?ef.kcal:"")+'">')
    +fld("Proteine (g)",'<input id="nf-p" type="number" min="0" step="0.1" value="'+(ef?ef.p:"")+'">')
    +fld("Carboidrati (g)",'<input id="nf-c" type="number" min="0" step="0.1" value="'+(ef?ef.c:"")+'">')
    +fld("Grassi (g)",'<input id="nf-g" type="number" min="0" step="0.1" value="'+(ef?ef.g:"")+'">')
    +fld("Fibre (g)",'<input id="nf-fib" type="number" min="0" step="0.1" value="'+(ef?ef.fib:"")+'">')
    +fld("Tag esclusioni (es. lattosio, glutine)",'<input id="nf-tags" placeholder="separati da virgola" value="'+esc(ef?ef.tags:"")+'">')
    +'</div><button class="btn" onclick="addFood()">'+(ef?"Salva modifiche":"Aggiungi al database")+'</button>'
    +(ef?' <button class="btn soft" onclick="UI.editFood=null;render()">Annulla modifica</button>':"")+'</section>';
  return h;
}
function foodRows(){
  var q=UI.foodSearch.trim().toLowerCase();
  var list=S.foods.filter(function(f){
    return !q||f.name.toLowerCase().indexOf(q)>=0||(f.tags||"").toLowerCase().indexOf(q)>=0||npTranslateText(f.name).toLowerCase().indexOf(q)>=0||npTranslateText(f.tags||"").toLowerCase().indexOf(q)>=0;
  }).sort(function(a,b){return a.name<b.name?-1:1});
  if(!list.length)return '<div class="empty" style="margin-top:12px">Nessun alimento trovato per “'+esc(UI.foodSearch)+'”. Puoi aggiungerlo come personalizzato qui sotto.</div>';
  var h='<div class="card tblwrap" style="margin-top:12px;padding:6px 12px"><table><tr><th>Alimento</th><th class="num">Kcal</th><th class="num">Proteine</th><th class="num">Carboidrati</th><th class="num">Grassi</th><th class="num hide-sm">Fibre</th><th class="hide-sm">Tag</th><th></th></tr>';
  list.forEach(function(f){
    h+="<tr><td><strong>"+esc(f.name)+"</strong>"+(f.custom?' <span class="chip ok">personalizzato</span>':"")+"</td>"
      +'<td class="num">'+f.kcal+'</td><td class="num">'+f.p+'</td><td class="num">'+f.c+'</td><td class="num">'+f.g+'</td><td class="num hide-sm">'+f.fib+"</td>"
      +'<td class="hide-sm">'+(f.tags?f.tags.split(",").map(function(t){return '<span class="chip warn">'+esc(t.trim())+"</span>"}).join(""):"")+"</td>"
      +'<td class="num"><button class="iconbtn" title="Modifica valori" onclick="editFood(\''+f.id+'\')">Modifica</button> '
      +'<button class="iconbtn" title="Elimina" onclick="delFood(\''+f.id+'\')">×</button></td></tr>';
  });
  return h+"</table></div>";
}
function addFood(){
  var name=$("nf-name").value.trim();
  if(!name){toast("Dai un nome all'alimento");return}
  var existing=foodByName(name);
  if(existing&&existing.id!==UI.editFood){toast("Esiste già un alimento con questo nome");return}
  var kcal=num($("nf-kcal").value,-1);
  if(kcal<0){toast("Inserisci le kcal per 100 g");return}
  var data={name:name,kcal:kcal,p:num($("nf-p").value),c:num($("nf-c").value),g:num($("nf-g").value),fib:num($("nf-fib").value),tags:$("nf-tags").value.trim(),custom:true};
  if(UI.editFood&&foodById(UI.editFood)){Object.assign(foodById(UI.editFood),data);UI.editFood=null;save();render();toast("Alimento aggiornato");return}
  data.id=uid();S.foods.push(data);
  save();render();toast("Alimento aggiunto al database");
}
function editFood(id){
  UI.editFood=id;render();
  var el=$("nf-name");if(el)el.scrollIntoView({behavior:"smooth"});
  toast("Valori caricati nel modulo qui sotto: modifica e salva");
}
function delFood(id){
  var f=foodById(id);
  var used=S.plans.some(function(p){return p.days.some(function(d){return d.meals.some(function(m){
    return m.items.some(function(it){return it.foodId===id})})})});
  askConfirm(used?"“"+f.name+"” è usato in alcuni piani: eliminandolo, quelle righe resteranno vuote. Continuare?":"Eliminare “"+f.name+"” dal database?",function(){
    S.foods=S.foods.filter(function(x){return x.id!==id});save();render();toast("Alimento eliminato");
  });
}
