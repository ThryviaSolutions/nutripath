/* ============ fatturazione locale ============ */
function invoiceSubtotal(inv){return inv.items.reduce(function(s,i){return s+i.qty*i.price},0)}
function invoiceTotal(inv){return invoiceSubtotal(inv)*(1+(inv.iva||0)/100)}
function viewInvoices(){
  var h="<h1>Fatturazione locale</h1><p class=\"muted\">Registro locale delle fatture: creazione, modifica, stato e stampa. È il tuo archivio personale sul dispositivo.</p>"
    +'<button class="btn" onclick="newInvoice(\'\')">Nuova fattura</button>';
  var editing=byId(S.invoices,UI.invoiceId);
  if(editing)h+=invoiceEditor(editing);
  var sorted=S.invoices.slice().sort(function(a,b){return a.date<b.date?1:-1});
  var totals={bozza:0,emessa:0,pagata:0};
  S.invoices.forEach(function(i){totals[i.status]=(totals[i.status]||0)+invoiceTotal(i)});
  h+='<div class="grid g3" style="margin-top:14px">'
    +'<div class="card"><div class="muted small">In bozza</div><div class="kpi">'+eur(totals.bozza||0)+"</div></div>"
    +'<div class="card"><div class="muted small">Emesse da incassare</div><div class="kpi">'+eur(totals.emessa||0)+"</div></div>"
    +'<div class="card"><div class="muted small">Pagate</div><div class="kpi">'+eur(totals.pagata||0)+"</div></div></div>";
  h+='<section class="card tblwrap" style="margin-top:14px"><table><tr><th>Numero</th><th>Cliente</th><th>Data</th><th>Stato</th><th class="num hide-sm">Imponibile</th><th class="num hide-sm">IVA</th><th class="num">Totale</th><th></th></tr>';
  if(!sorted.length)h+='<tr><td colspan="8" class="muted">Nessuna fattura registrata.</td></tr>';
  sorted.forEach(function(inv){
    h+="<tr><td><strong>"+esc(inv.number)+"</strong></td><td>"+esc(clientName(inv.clientId))+"</td><td>"+fmtDate(inv.date)+"</td>"
      +'<td><span class="chip '+(inv.status==="pagata"?"ok":inv.status==="emessa"?"warn":"")+'">'+esc(inv.status)+"</span></td>"
      +'<td class="num hide-sm">'+eur(invoiceSubtotal(inv))+'</td><td class="num hide-sm">'+inv.iva+'%</td><td class="num"><strong>'+eur(invoiceTotal(inv))+"</strong></td>"
      +'<td class="num"><button class="btn soft sm" onclick="UI.invoiceId=\''+inv.id+'\';render()">Modifica</button> '
      +'<button class="btn soft sm" onclick="printInvoice(\''+inv.id+'\')">Stampa</button> '
      +'<button class="btn danger sm" onclick="delInvoice(\''+inv.id+'\')">Elimina</button></td></tr>';
  });
  return h+"</table></section>";
}
function newInvoice(clientId){
  var year=new Date().getFullYear();
  var n=S.invoices.length+1;
  var inv={id:uid(),number:year+"/"+String(n).padStart(2,"0"),
    clientId:clientId||(S.clients.length?S.clients[0].id:""),date:todayISO(),
    items:[{desc:"Prestazione nutrizionale",qty:1,price:60}],iva:0,status:"bozza"};
  S.invoices.push(inv);UI.invoiceId=inv.id;save();go("fatture");toast("Fattura creata in bozza");
}
function invoiceEditor(inv){
  var h='<section class="card" style="margin-top:14px;border:2px solid var(--brand)"><div class="row between"><h2>Modifica fattura '+esc(inv.number)+'</h2>'
    +'<button class="iconbtn" onclick="UI.invoiceId=null;render()">×</button></div><div class="grid g4">'
    +fld("Numero",'<input value="'+esc(inv.number)+'" onchange="updInvoice(\''+inv.id+'\',\'number\',this.value)">')
    +fld("Cliente",'<select onchange="updInvoice(\''+inv.id+'\',\'clientId\',this.value)">'
      +S.clients.map(function(c){return '<option value="'+c.id+'"'+(c.id===inv.clientId?" selected":"")+">"+esc(c.name)+"</option>"}).join("")+"</select>")
    +fld("Data",'<input type="date" value="'+inv.date+'" onchange="updInvoice(\''+inv.id+'\',\'date\',this.value)">')
    +fld("Stato",'<select onchange="updInvoice(\''+inv.id+'\',\'status\',this.value)">'
      +["bozza","emessa","pagata"].map(function(s){return '<option'+(inv.status===s?" selected":"")+">"+s+"</option>"}).join("")+"</select>")
    +fld("IVA %",'<input type="number" min="0" step="0.5" value="'+inv.iva+'" onchange="updInvoice(\''+inv.id+'\',\'iva\',num(this.value))">')
    +"</div><h3>Voci</h3>";
  inv.items.forEach(function(it,i){
    h+='<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">'
      +'<input value="'+esc(it.desc)+'" style="flex:1;min-width:180px" onchange="updInvoiceItem(\''+inv.id+"',"+i+",'desc',this.value)\">"
      +'<input type="number" min="0" step="0.5" value="'+it.qty+'" style="width:76px" aria-label="Quantità" onchange="updInvoiceItem(\''+inv.id+"',"+i+",'qty',num(this.value))\">"
      +'<input type="number" min="0" step="0.5" value="'+it.price+'" style="width:96px" aria-label="Prezzo" onchange="updInvoiceItem(\''+inv.id+"',"+i+",'price',num(this.value))\">"
      +'<strong style="min-width:84px;text-align:right">'+eur(it.qty*it.price)+"</strong>"
      +'<button class="iconbtn" onclick="delInvoiceItem(\''+inv.id+"',"+i+')">×</button></div>';
  });
  h+='<div class="row between" style="margin-top:10px"><button class="btn soft sm" onclick="addInvoiceItem(\''+inv.id+'\')">+ Aggiungi voce</button>'
    +'<div class="small">Imponibile <strong>'+eur(invoiceSubtotal(inv))+"</strong> · IVA "+inv.iva+"% · Totale <strong style=\"font-size:17px\">"+eur(invoiceTotal(inv))+"</strong></div></div>"
    +'<div class="row" style="margin-top:10px"><button class="btn" onclick="UI.invoiceId=null;render();toast(\'Fattura salvata in locale\')">Chiudi e salva</button>'
    +'<button class="btn soft" onclick="printInvoice(\''+inv.id+'\')">Stampa fattura</button></div></section>';
  return h;
}
function updInvoice(id,field,val){byId(S.invoices,id)[field]=val;save();render()}
function updInvoiceItem(id,i,field,val){byId(S.invoices,id).items[i][field]=val;save();render()}
function addInvoiceItem(id){byId(S.invoices,id).items.push({desc:"Nuova voce",qty:1,price:0});save();render()}
function delInvoiceItem(id,i){
  var inv=byId(S.invoices,id);
  if(inv.items.length<=1){toast("La fattura deve avere almeno una voce");return}
  inv.items.splice(i,1);save();render();
}
function delInvoice(id){
  var inv=byId(S.invoices,id);
  askConfirm("Eliminare la fattura "+inv.number+" dal registro locale?",function(){
    S.invoices=S.invoices.filter(function(x){return x.id!==id});
    if(UI.invoiceId===id)UI.invoiceId=null;
    save();render();
  });
}
function printInvoice(id){
  var inv=byId(S.invoices,id),client=byId(S.clients,inv.clientId);
  var h='<div style="display:flex;justify-content:space-between;align-items:center;gap:14px;border-bottom:3px solid '+esc(S.printSettings.color)+';padding-bottom:10px">'
    +'<img src="'+LOGO_SRC+'" alt="NutriPath" style="height:52px;width:auto;max-width:220px;object-fit:contain">'
    +"<div style=\"flex:1\"><div style=\"font-size:20px;font-weight:800\">"+esc(S.studio.name)+(NP_DEMO?' <span style="background:#d98e2b;color:#231600;border-radius:6px;padding:1px 8px;font-size:13px;letter-spacing:.12em">DEMO</span>':"")+"</div>"
    +(NP_DEMO?'<div style="color:#8a5a00;font-weight:700">VERSIONE DEMO — fattura di esempio, NON valida</div>':"")
    +'<div style="color:#555">Fattura '+esc(inv.number)+" del "+fmtDate(inv.date)+"</div></div>"
    +'<div style="text-align:right"><strong>'+esc(client?client.name:"")+"</strong>"
    +(client&&client.email?'<div style="color:#555">'+esc(client.email)+"</div>":"")+"</div></div>"
    +'<table style="width:100%;border-collapse:collapse;margin-top:16px"><tr><th style="text-align:left;border-bottom:2px solid #999;padding:7px">Descrizione</th><th style="text-align:right;border-bottom:2px solid #999;padding:7px">Qtà</th><th style="text-align:right;border-bottom:2px solid #999;padding:7px">Prezzo</th><th style="text-align:right;border-bottom:2px solid #999;padding:7px">Importo</th></tr>'
    +inv.items.map(function(it){
      return '<tr><td style="border-bottom:1px solid #ddd;padding:7px">'+esc(it.desc)+'</td><td style="border-bottom:1px solid #ddd;padding:7px;text-align:right">'+it.qty+'</td><td style="border-bottom:1px solid #ddd;padding:7px;text-align:right">'+eur(it.price)+'</td><td style="border-bottom:1px solid #ddd;padding:7px;text-align:right">'+eur(it.qty*it.price)+"</td></tr>"}).join("")
    +"</table>"
    +'<div style="text-align:right;margin-top:14px">Imponibile: '+eur(invoiceSubtotal(inv))+"<br>IVA "+inv.iva+"%: "+eur(invoiceTotal(inv)-invoiceSubtotal(inv))
    +'<br><strong style="font-size:18px">Totale: '+eur(invoiceTotal(inv))+"</strong></div>"
    +'<p style="color:#666;font-size:12px;margin-top:24px">'+(NP_DEMO?"Documento DEMO di esempio, senza alcun valore fiscale. ":"")+'Documento generato dal registro locale dello studio.</p>';
  doPrint(h);
}
