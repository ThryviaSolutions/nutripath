"use strict";
/* ============ lingua interfaccia IT/EN ============ */
var NP_LANG="it";
try{NP_LANG=localStorage.getItem("nutripathLang")==="en"?"en":"it"}catch(e){}
function npLocale(){return NP_LANG==="en"?"en-GB":"it-IT"}
function langCardHtml(){return '<section class="card"><h2>Lingua</h2><p class="small muted">Interfaccia in italiano o inglese: la scelta viene salvata su questo dispositivo e non modifica i tuoi dati.</p>'+langSelectorHtml()+'</section>'}
function langSelectorHtml(){return '<label class="langsel"><span>Lingua</span><select aria-label="Seleziona lingua" onchange="setLanguage(this.value)"><option value="it"'+(NP_LANG==="it"?" selected":"")+'>Italiano</option><option value="en"'+(NP_LANG==="en"?" selected":"")+'>English</option></select></label>'}
