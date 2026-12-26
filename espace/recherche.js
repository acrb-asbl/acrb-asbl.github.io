/* Recherche de Gestion (demande 149, lot 7, D8) : un bouton « Rechercher » dans la barre du haut (ou la touche « / »), une liste de
   résultats par famille (membres, fiches, factures, réunions) selon le rôle, chacun avec son geste vers l'écran qui a ses propres droits.
   Tout se décide dans la base : acrb_recherche (bce/invitations_lot.sql). Aucun montant, aucun GSM dans les résultats. */
(function(){
if(window.RECHERCHE)return;
var SB="https://movoukcjirtjnqjgwndw.supabase.co",KEY="sb_publishable_jVXX4nAfC5F0wzj_FedaAQ_WhzzN_O6";
var ROLES=["admin","ca","tresorier","benevole_admin","benevole_terrain","marketing","mainteneur","fondateur"];
var FAM={membre:["Membres","Ouvre le registre des membres."],fiche:["Fiches","Ouvre les fiches des commerces."],facture:["Factures","Ouvre les factures."],reunion:["Réunions","Ouvre les réunions et procès-verbaux."]};
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function session(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-[a-z0-9]+-auth-token$/.test(k)){var s=JSON.parse(localStorage.getItem(k));if(s&&s.access_token)return s;}}}catch(e){}return null;}
function rpc(nom,args){var s=session();if(!s)return Promise.resolve({error:{message:"Session absente"}});
  return fetch(SB+"/rest/v1/rpc/"+nom,{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+s.access_token,"Content-Type":"application/json"},body:JSON.stringify(args||{})})
    .then(function(r){return r.json().catch(function(){return null;}).then(function(d){return r.ok?{data:d}:{error:{message:(d&&d.message)||"Erreur "+r.status}};});})
    .catch(function(){return {error:{message:"Réseau indisponible"}};});}
var CSS='#rc_ouvrir{display:inline-flex;align-items:center;min-height:44px;padding:6px 12px;margin-left:10px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid #c6ccd6;background:#fff;color:#14233c;cursor:pointer}'+
 '#rc_pan{position:fixed;z-index:60;left:0;right:0;top:0;max-height:100vh;overflow:auto;background:#fff;border-bottom:3px solid #14233c;box-shadow:0 8px 24px rgba(15,23,42,.25);padding:12px 14px 14px;font-family:"Source Sans 3","Segoe UI",Arial,sans-serif;color:#14233c;box-sizing:border-box}'+
 '#rc_pan *{box-sizing:border-box}#rc_pan .rc_h{display:flex;gap:8px;align-items:center;max-width:760px;margin:0 auto}#rc_q{flex:1 1 auto;min-width:0;min-height:48px;padding:8px 12px;font:17px "Source Sans 3",Arial,sans-serif;border:2px solid #14233c}'+
 '#rc_pan button.rc_f{flex:none;min-height:48px;min-width:48px;padding:6px 12px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid #14233c;background:#fff;color:#14233c;cursor:pointer}'+
 '#rc_res{max-width:760px;margin:10px auto 0}#rc_res h3{margin:12px 0 4px;font:800 13px "Libre Franklin",Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#af4057}'+
 '#rc_res a{display:flex;flex-direction:column;justify-content:center;min-height:48px;padding:6px 10px;border:1px solid #dfe3ea;margin-bottom:6px;color:#14233c;text-decoration:none;overflow-wrap:anywhere}#rc_res a:focus,#rc_res a:hover{border-color:#14233c;background:#f5f7fa}#rc_res a b{font-size:16px}#rc_res a small{font-size:13.5px;color:#5f6675}'+
 '#rc_msg{max-width:760px;margin:10px auto 0;font-size:15px;color:#5f6675}#rc_msg.bad{color:#b23a2b;font-weight:600}';
var st={roles:null,t:null,seq:0,ouvert:false};
function rendre(d){
  var r=$("rc_res"),m=$("rc_msg");if(!r)return;
  var L=(d&&d.resultats)||[];
  if(!L.length){r.innerHTML="";m.className="";m.textContent=d&&d.q&&d.q.length>=2?"Aucun résultat pour « "+d.q+" » dans ce que votre rôle peut voir.":"Tapez au moins deux lettres : un nom, un numéro de facture, une réunion.";return;}
  m.textContent=L.length+" résultat"+(L.length>1?"s":"")+".";m.className="";
  var h="";["membre","fiche","facture","reunion"].forEach(function(t){var l=L.filter(function(x){return x.type===t;});if(!l.length)return;
    h+='<h3>'+esc(FAM[t][0])+'</h3>'+l.map(function(x){return '<a href="'+esc(x.geste)+'" data-rc="go" title="'+esc(FAM[t][1])+'" data-aide="'+esc(FAM[t][1])+'"><b>'+esc(x.titre||"—")+'</b>'+(x.detail?'<small>'+esc(x.detail)+'</small>':"")+'</a>';}).join("");});
  r.innerHTML=h;
}
function chercher(q){var n=++st.seq;
  if(q.trim().length<2){rendre({q:q.trim(),resultats:[]});return;}
  rpc("acrb_recherche",{q:q}).then(function(x){if(n!==st.seq)return;
    if(x.error){var m=$("rc_msg");$("rc_res").innerHTML="";m.className="bad";m.textContent="La recherche n’a pas abouti : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);return;}
    rendre(x.data);});}
function fermer(){var p=$("rc_pan");if(p)p.remove();st.ouvert=false;var b=$("rc_ouvrir");if(b)b.focus();}
function ouvrir(){
  if(st.ouvert){var q0=$("rc_q");if(q0)q0.focus();return;}
  st.ouvert=true;
  var p=document.createElement("div");p.id="rc_pan";p.setAttribute("role","dialog");p.setAttribute("aria-label","Recherche dans Gestion");
  p.innerHTML='<div class="rc_h"><input id="rc_q" type="search" autocomplete="off" enterkeyhint="search" placeholder="Rechercher : membre, fiche, facture, réunion" aria-label="Rechercher dans Gestion" title="Tapez un nom, une société, un numéro de facture ou de réunion." data-aide="Tapez un nom, une société, un numéro de facture ou de réunion : les résultats dépendent de votre rôle.">'+
    '<button type="button" class="rc_f" data-rc="fermer" title="Ferme la recherche (touche Échap)." data-aide="Ferme la recherche (touche Échap).">Fermer</button></div><div id="rc_msg" role="status" aria-live="polite">Tapez au moins deux lettres : un nom, un numéro de facture, une réunion.</div><div id="rc_res"></div>';
  document.body.appendChild(p);
  var q=$("rc_q");q.focus();
  q.addEventListener("input",function(){clearTimeout(st.t);var v=q.value;st.t=setTimeout(function(){chercher(v);},250);});
  p.addEventListener("click",function(e){var b=e.target.closest("[data-rc]");if(!b)return;if(b.getAttribute("data-rc")==="fermer")fermer();else{setTimeout(fermer,0);}});
}
function poser(){
  var h=document.querySelector(".top");if(!h||$("rc_ouvrir"))return;
  var b=document.createElement("button");b.type="button";b.id="rc_ouvrir";b.textContent="Rechercher";b.title="Cherche un membre, une fiche, une facture ou une réunion (touche /).";
  b.setAttribute("data-aide","Cherche un membre, une fiche, une facture ou une réunion (touche /). Les résultats dépendent de votre rôle.");b.onclick=ouvrir;h.appendChild(b);
}
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&st.ouvert){fermer();return;}
  if(e.key==="/"&&!st.ouvert&&$("rc_ouvrir")&&!/^(input|textarea|select)$/i.test((e.target.tagName||""))&&!e.target.isContentEditable&&!e.ctrlKey&&!e.metaKey){e.preventDefault();ouvrir();}
});
function demarrer(){
  var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);var essais=0;
  (function attendre(){
    if(!session()){if(++essais<200)setTimeout(attendre,500);return;}
    rpc("acrb_mes_roles").then(function(x){var r=(x&&x.data)||[];
      if(!Array.isArray(r)||!r.some(function(a){return ROLES.indexOf(a)>=0;})){if(++essais<8)setTimeout(attendre,1500);return;}
      st.roles=r;poser();});})();
}
window.RECHERCHE={ouvrir:ouvrir,fermer:fermer};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",demarrer);else demarrer();
})();
