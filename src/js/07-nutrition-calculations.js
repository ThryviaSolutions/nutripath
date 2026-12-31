/* ============ calcoli nutrizionali ============ */
function foodById(id){return byId(S.foods,id)}
function itemTotals(it){var f=foodById(it.foodId);if(!f)return{kcal:0,p:0,c:0,g:0,fib:0};var k=it.grams/100;return{kcal:f.kcal*k,p:f.p*k,c:f.c*k,g:f.g*k,fib:f.fib*k}}
function sumItems(items){var t={kcal:0,p:0,c:0,g:0,fib:0};items.forEach(function(it){var x=itemTotals(it);t.kcal+=x.kcal;t.p+=x.p;t.c+=x.c;t.g+=x.g;t.fib+=x.fib});return t}
function variantItems(m,altId){if(!altId)return m.items||[];var am=byId(m.altMeals||[],altId);return am?am.items:[]}
/* Il pasto stesso è l'unico gruppo. m.items contiene gli alimenti del
   pasto; ogni altMeals[] è una combinazione "può sostituire con", che può
   contenere più alimenti. Non esistono opzioni A/B né gruppi per alimento.
   activeAltId resta solo per compatibilità con i vecchi dati. */
function activeAltId(m){return null}
function activeMealItems(m){return m.items||[]}
function mealTotals(m){return sumItems(activeMealItems(m))}
function mealSetItemsList(m){
  return [m.items||[]].concat((m.altMeals||[]).map(function(am){return am.items||[]}));
}
function totalsRangeFromList(list){
  var min={kcal:Infinity,p:Infinity,c:Infinity,g:Infinity,fib:Infinity};
  var max={kcal:-Infinity,p:-Infinity,c:-Infinity,g:-Infinity,fib:-Infinity};
  list.forEach(function(t){
    ["kcal","p","c","g","fib"].forEach(function(k){
      min[k]=Math.min(min[k],t[k]);max[k]=Math.max(max[k],t[k]);
    });
  });
  return{min:min,max:max};
}
function itemsTotalsRange(items){
  var t=sumItems(items||[]);
  return{min:t,max:t};
}
function mealTotalsRange(m){
  return totalsRangeFromList(mealSetItemsList(m).map(sumItems));
}
function dayTotalsRange(d){
  var min={kcal:0,p:0,c:0,g:0,fib:0},max={kcal:0,p:0,c:0,g:0,fib:0};
  d.meals.forEach(function(m){
    var r=mealTotalsRange(m);
    ["kcal","p","c","g","fib"].forEach(function(k){min[k]+=r.min[k];max[k]+=r.max[k]});
  });
  return{min:min,max:max};
}
function rangeText(min,max,formatter){
  var a=formatter(min),b=formatter(max);
  return a===b?a:a+"–"+b;
}
function totalsRangeLine(range){
  return rangeText(range.min.kcal,range.max.kcal,function(v){return fmt(v)})+" kcal"
    +" · P "+rangeText(range.min.p,range.max.p,function(v){return r0(v)})
    +" · C "+rangeText(range.min.c,range.max.c,function(v){return r0(v)})
    +" · G "+rangeText(range.min.g,range.max.g,function(v){return r0(v)});
}
function reidItems(items){(items||[]).forEach(function(it){it.id=uid();delete it.alts;delete it.groupName});return items}
function reidMeal(m){m.id=uid();m.items=reidItems(m.items||[]);(m.altMeals||[]).forEach(function(am){am.id=uid();am.items=reidItems(am.items||[])});m.activeAltId=null;return m}
function reidDay(d){d.id=uid();(d.meals||[]).forEach(reidMeal);return d}
function reidPlan(pl){pl.id=uid();(pl.days||[]).forEach(reidDay);return pl}
function normalizeMealGroup(m,uniq){
  if(!Array.isArray(m.items))m.items=[];
  if(!Array.isArray(m.altMeals))m.altMeals=[];
  /* Migrazione dalle prove precedenti: le sostituzioni del singolo alimento
     diventano combinazioni complete "può sostituire con" del pasto, così
     nessuna alternativa inserita va persa. */
  var migrated=[];
  mealSetItemsList(m).forEach(function(items){
    items.forEach(function(it,index){
      (it.alts||[]).forEach(function(alt){
        var copy=items.map(function(source,i){
          return{
            id:uid(),
            foodId:i===index?alt.foodId:source.foodId,
            grams:i===index?alt.grams:source.grams,
            locked:!!source.locked
          };
        });
        migrated.push({id:uid(),name:"",items:copy});
      });
    });
  });
  m.altMeals=m.altMeals.concat(migrated);
  mealSetItemsList(m).forEach(function(items){
    items.forEach(function(it){
      uniq(it);
      delete it.alts;
      delete it.groupName;
    });
  });
  m.altMeals.forEach(function(am){
    uniq(am);
    if(!Array.isArray(am.items))am.items=[];
    if(!am.name||/^opzione\s+[a-z]$/i.test(am.name)||/^alternativa\s+\d+$/i.test(am.name))am.name="";
  });
  m.activeAltId=null;
}
function normalizePlans(){
  if(!S||!Array.isArray(S.plans))return;
  var seen={};
  function uniq(o){if(!o.id||seen[o.id])o.id=uid();seen[o.id]=1}
  S.plans.forEach(function(pl){
    uniq(pl);if(!Array.isArray(pl.days))pl.days=[];
    pl.days.forEach(function(d){
      uniq(d);if(!Array.isArray(d.week))d.week=[false,false,false,false,false,false,false];
      if(!Array.isArray(d.meals))d.meals=[];
      d.meals.forEach(function(m){uniq(m);normalizeMealGroup(m,uniq)});
    });
  });
  (S.mealTemplates||[]).forEach(function(mt){
    uniq(mt);
    if(mt.meal)normalizeMealGroup(mt.meal,uniq);
  });
  (S.groups||[]).forEach(function(g){
    uniq(g);
    (g.items||[]).forEach(function(it){delete it.alts;delete it.groupName});
  });
}
function dayTotals(d){var t={kcal:0,p:0,c:0,g:0,fib:0};d.meals.forEach(function(m){var x=mealTotals(m);t.kcal+=x.kcal;t.p+=x.p;t.c+=x.c;t.g+=x.g;t.fib+=x.fib});return t}
function clientName(id){var c=byId(S.clients,id);return c?c.name:"—"}
function excludedHit(client,food){
  if(!client||!food||!client.exclusions)return null;
  var ex=client.exclusions.toLowerCase().split(",").map(function(s){return s.trim()}).filter(Boolean);
  var tags=(food.tags||"").toLowerCase().split(",").map(function(s){return s.trim()});
  for(var i=0;i<ex.length;i++){
    if(tags.indexOf(ex[i])>=0)return ex[i];
    if(food.name.toLowerCase().indexOf(ex[i])>=0)return ex[i];
  }
  return null;
}
function macroBars(t,targets){
  var pk=t.p*4,ck=t.c*4,gk=t.g*9,tot=Math.max(1,pk+ck+gk);
  function row(lbl,cls,val,pct){return '<div class="macrobar"><span>'+lbl+'</span><div class="bar '+cls+'"><i style="width:'+Math.min(100,pct)+'%"></i></div><span class="num">'+val+'</span></div>'}
  var h=row("Proteine","p",r0(t.p)+" g · "+r0(pk/tot*100)+"%",pk/tot*100)
      +row("Carboidrati","c",r0(t.c)+" g · "+r0(ck/tot*100)+"%",ck/tot*100)
      +row("Grassi","g",r0(t.g)+" g · "+r0(gk/tot*100)+"%",gk/tot*100);
  if(targets&&targets.kcal>0){
    h+='<div class="macrobar"><span>Energia</span><div class="bar"><i style="width:'+Math.min(100,t.kcal/targets.kcal*100)+'%"></i></div><span class="num">'+fmt(t.kcal)+" / "+fmt(targets.kcal)+" kcal</span></div>";
  }
  return h;
}
function totalsLine(t){return "<strong>"+fmt(t.kcal)+" kcal</strong> · P "+r0(t.p)+" g · C "+r0(t.c)+" g · G "+r0(t.g)+" g · Fibre "+r1(t.fib)+" g"}
