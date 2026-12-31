/* ============ utilità ============ */
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function uid(){return "x"+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function r0(n){return Math.round(n)} function r1(n){return Math.round(n*10)/10}
function fmt(n){return r0(n).toLocaleString(npLocale())}
function eur(n){return n.toLocaleString(npLocale(),{style:"currency",currency:"EUR"})}
function todayISO(){var d=new Date();return d.toISOString().slice(0,10)}
function addDays(iso,n){var d=new Date(iso+"T12:00:00");d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
function fmtDate(iso){if(!iso)return"—";var p=iso.split("-");return NP_LANG==="en"?p[1]+"/"+p[2]+"/"+p[0]:p[2]+"/"+p[1]+"/"+p[0]}
var DOW=NP_LANG==="en"?["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]:["Lun","Mar","Mer","Gio","Ven","Sab","Dom"];
function toast(msg){var t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove("show")},3000)}
var _modalCb=null;
function askConfirm(msg,cb){
  _modalCb=cb;$("modal-msg").textContent=msg;$("modal").classList.add("show");
  $("modal-ok").onclick=function(){closeModal();if(_modalCb)_modalCb()};
}
function closeModal(){$("modal").classList.remove("show")}
function num(v,def){var n=parseFloat(String(v).replace(",","."));return isFinite(n)?n:(def||0)}
function clone(o){return JSON.parse(JSON.stringify(o))}
function byId(arr,id){for(var i=0;i<arr.length;i++)if(arr[i].id===id)return arr[i];return null}
