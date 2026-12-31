/* ============ libreria ============ */
function viewLibrary(){
  var types={guida:"Guida",ricetta:"Ricetta",video:"Video",link:"Link"};
  var list=S.library.filter(function(x){return !UI.libraryFilter||x.type===UI.libraryFilter||x.clientId===UI.libraryFilter});
  var h="<h1>Libreria</h1><p class=\"muted\">Archivio locale di guide, ricette, video e link utili, assegnabili a un cliente specifico o a tutti.</p>"
    +'<div class="row"><button class="btn '+(UI.libraryFilter===""?"":"soft")+' sm" onclick="UI.libraryFilter=\'\';render()">Tutto</button>'
    +Object.keys(types).map(function(t){
      return '<button class="btn '+(UI.libraryFilter===t?"":"soft")+' sm" onclick="UI.libraryFilter=\''+t+'\';render()">'+types[t]+"</button>"}).join("")
    +'<select style="width:auto" onchange="UI.libraryFilter=this.value;render()"><option value="">Per cliente…</option>'
    +S.clients.map(function(c){return '<option value="'+c.id+'"'+(UI.libraryFilter===c.id?" selected":"")+">"+esc(c.name)+"</option>"}).join("")
    +"</select></div>";
  h+='<section class="card" style="margin-top:12px"><h2>Nuovo contenuto</h2><div class="grid g3">'
    +fld("Titolo",'<input id="lib-title" placeholder="Es. Guida colazione pre-gara">')
    +fld("Tipo",'<select id="lib-type">'+Object.keys(types).map(function(t){return '<option value="'+t+'">'+types[t]+"</option>"}).join("")+"</select>")
    +fld("Assegnato a",'<select id="lib-client"><option value="">Tutti i clienti</option>'
      +S.clients.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+"</option>"}).join("")+"</select>")
    +fld("Link (facoltativo)",'<input id="lib-url" placeholder="https://…">')
    +fld("Note / contenuto",'<input id="lib-notes" placeholder="Testo breve o indicazioni">')
    +'</div><button class="btn" onclick="addLibrary()">Aggiungi in libreria</button></section>';
  if(!list.length)h+='<div class="empty" style="margin-top:14px">Nessun contenuto in questa vista.</div>';
  h+='<div class="grid g3" style="margin-top:14px">'+list.map(function(x){
    return '<div class="card"><span class="chip">'+types[x.type]+'</span> <span class="chip ok">'+(x.clientId?esc(clientName(x.clientId)):"Tutti")+"</span>"
      +"<h3 style=\"margin-top:8px\">"+esc(x.title)+"</h3>"
      +'<p class="small muted">'+esc(x.notes)+"</p>"
      +'<div class="row">'
      +(x.url?'<a class="btn soft sm" href="'+esc(x.url)+'" target="_blank" rel="noopener" style="text-decoration:none">Apri link</a>':"")
      +'<button class="btn danger sm" onclick="delLibrary(\''+x.id+'\')">Elimina</button></div></div>';
  }).join("")+"</div>";
  return h;
}
function addLibrary(){
  var title=$("lib-title").value.trim();
  if(!title){toast("Dai un titolo al contenuto");return}
  var url=$("lib-url").value.trim();
  if(url&&!/^https?:\/\//i.test(url)){toast("Il link deve iniziare con http:// o https://");return}
  S.library.push({id:uid(),title:title,type:$("lib-type").value,clientId:$("lib-client").value,url:url,notes:$("lib-notes").value.trim()});
  save();render();toast("Contenuto aggiunto in libreria");
}
function delLibrary(id){
  askConfirm("Eliminare questo contenuto dalla libreria?",function(){
    S.library=S.library.filter(function(x){return x.id!==id});save();render();
  });
}
