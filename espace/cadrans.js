/* Cadrans cliquables (signalements 8 et 9 du 05/12/2026, mot du fondateur : « partout le cadran doit être cliquable »).
   Un cadran est une petite tuile chiffrée (« 12 membres effectifs »). Chaque cadran ouvre les données qu'il compte.
   Convention unique pour toute la plateforme :
     - data-cadran="#/section/rubrique"        → ouvre cette rubrique ;
     - data-cadran="nom" + CADRANS.sur("nom", fn) → appelle fn(element) (filtre la liste en dessous, ouvre un détail…) ;
     - data-cadran-aide="…" (facultatif)          → texte de l'aide au survol ; sinon une phrase générique.
   Le module rend chaque cadran focusable au clavier (Entrée, Espace), lui donne un survol visible et le petit « Voir → ».
   Un cadran actif (filtre en cours) porte la classe « on » ; un second clic sur lui annule le filtre (au module de le gérer). */
(function(){
var H={},CSS='[data-cadran]{cursor:pointer;position:relative;transition:box-shadow .12s,transform .12s,background .12s}'+
 '[data-cadran]:hover{box-shadow:0 4px 14px rgba(20,35,60,.14);transform:translateY(-1px)}'+
 '[data-cadran]:focus-visible{outline:3px solid #14233c;outline-offset:2px}'+
 '[data-cadran].on{outline:3px solid #14233c;outline-offset:-1px;background:#eef2f8!important}'+
 '[data-cadran]::after{content:"Voir \\2192";display:block;text-align:right;margin-top:4px;line-height:16px;font:700 12.5px/16px "Source Sans 3",Arial,sans-serif;color:#14233c;opacity:0;transition:opacity .12s}'+
 '[data-cadran]:hover::after,[data-cadran]:focus-visible::after,[data-cadran].on::after{opacity:.85}'+
 '[data-cadran].on::after{content:"Affiché \\2713"}[data-cadran].on.bascule::after{content:"Tout voir \\21BA"}'+
 '@media(hover:none){[data-cadran]::after{opacity:.6}}'+
 '.cad_bd{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:8px 0;padding:8px 12px;background:#eef2f8;border-left:4px solid #14233c;font-size:15px}.cad_bd[hidden]{display:none}.cad_eclair{animation:cadEcl 1.6s ease}@keyframes cadEcl{0%,40%{box-shadow:0 0 0 4px rgba(20,35,60,.35)}100%{box-shadow:0 0 0 0 rgba(20,35,60,0)}}.cad_bd button{font:700 14px "Source Sans 3",Arial,sans-serif;border:1px solid #14233c;background:#fff;padding:5px 10px;cursor:pointer}';
function prep(el){if(el._cad)return;el._cad=1;if(!/^(A|BUTTON)$/.test(el.tagName)){el.setAttribute("role","button");if(!el.hasAttribute("tabindex"))el.tabIndex=0;}
  if(!el.hasAttribute("data-aide"))el.setAttribute("data-aide",el.getAttribute("data-cadran-aide")||"Montre le détail de ce chiffre.");}
function scan(r){(r||document).querySelectorAll("[data-cadran]").forEach(prep);}
function go(el){var c=el.getAttribute("data-cadran");if(!c)return;
  if(c.charAt(0)==="#"){if(location.hash===c){window.dispatchEvent(new HashChangeEvent("hashchange"));}else location.hash=c;return;}
  if(c.charAt(0)==="="){filtrer(el,c.slice(1));return;}
  /* data-cadran="vers:sélecteur" : fait défiler jusqu’au détail chiffré (tableau, <details> qu’il ouvre) dans la même zone */
  if(c.indexOf("vers:")===0){var z=el.closest("[data-cadran-zone]")||document,t=z.querySelector(c.slice(5));if(t){if(t.tagName==="DETAILS")t.open=true;vers(t);t.classList.add("cad_eclair");setTimeout(function(){t.classList.remove("cad_eclair");},1600);}return;}
  var f=H[c];if(f)try{f(el);}catch(e){console.error(e);}}
/* Filtre générique : cadran data-cadran="=cle1,cle2" dans une zone [data-cadran-zone] ; les lignes portent data-cadran-cle="cle …".
   Clic : ne garder que les lignes qui ont l'une des clés ; second clic : tout remontrer. Un bandeau dit « N affichés — Tout voir ». */
function filtrer(el,cles){var z=el.closest("[data-cadran-zone]")||document,k=cles.split(","),deja=el.classList.contains("on");
  z.querySelectorAll("[data-cadran]").forEach(function(c){c.classList.remove("on");});
  var n=0,L=z.querySelectorAll("[data-cadran-cle]");L.forEach(function(r){var mes=(r.getAttribute("data-cadran-cle")||"").split(" "),ok=deja||k.some(function(x){return mes.indexOf(x)>=0;});r.hidden=!ok;if(ok)n++;});
  var b=z.querySelector(".cad_bd");if(!b){b=document.createElement("div");b.className="cad_bd";b.setAttribute("role","status");var t=el.parentElement;t.parentNode.insertBefore(b,t.nextSibling);}
  if(deja){b.hidden=true;return;}el.classList.add("on","bascule");var lib=(el.querySelector("span")||el).textContent.trim();
  b.hidden=false;b.innerHTML='<span>'+n+' affiché'+(n>1?"s":"")+' — '+lib.replace(/[<>&]/g,"")+'</span> <button type="button" class="cad_tout" data-aide="Retire le filtre et montre toute la liste.">Tout voir</button>';
  b.querySelector("button").onclick=function(){el.click();};if(!n)b.querySelector("span").textContent="Aucune ligne pour : "+lib;vers(b);}
document.addEventListener("click",function(e){var el=e.target.closest&&e.target.closest("[data-cadran]");if(!el)return;if(e.target.closest("a[href],button,input,select,textarea")&&e.target.closest("a[href],button,input,select,textarea")!==el)return;e.preventDefault();go(el);});
document.addEventListener("keydown",function(e){if(e.key!=="Enter"&&e.key!==" ")return;var el=e.target;if(!el.matches||!el.matches("[data-cadran]")||/^(A|BUTTON)$/.test(el.tagName))return;e.preventDefault();go(el);});
function init(){var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);scan();
  var tb=0;new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)ms[i].addedNodes.forEach(function(n){if(n.nodeType===1){if(n.matches("[data-cadran]"))prep(n);scan(n);}});
    clearTimeout(tb);tb=setTimeout(function(){document.querySelectorAll(".cad_bd:not([hidden])").forEach(function(b){var z=b.closest("[data-cadran-zone]")||document;if(!z.querySelector("[data-cadran].on"))b.hidden=true;});},60);}).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
/* Ouvre une rubrique puis exécute fn une fois la rubrique visible (ex. remplir la recherche). */
function ouvrir(hash,fn){if(location.hash!==hash)location.hash=hash;if(fn)setTimeout(fn,150);}
/* Fait défiler jusqu'à un élément en tenant compte du menu collant. */
function vers(el){if(!el)return;var nv=document.querySelector(".nv"),h=nv?nv.getBoundingClientRect().height:0;window.scrollTo({top:el.getBoundingClientRect().top+window.pageYOffset-h-12,behavior:"smooth"});}
window.CADRANS={sur:function(nom,fn){H[nom]=fn;},ouvrir:ouvrir,vers:vers,scan:scan,
  /* marque le cadran actif d'un groupe (un seul « on » par conteneur) */
  actif:function(conteneur,nom){if(!conteneur)return;conteneur.querySelectorAll("[data-cadran]").forEach(function(c){c.classList.toggle("on",!!nom&&c.getAttribute("data-cadran")===nom);});}};
})();
