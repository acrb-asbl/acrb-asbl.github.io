/* Propositions au conseil (demande 154, 26/12/2026) : chaque proposition se lit dans Gestion de l'ACRB
   et se présente en plein écran, diapositive par diapositive. Les droits restent ceux de la base :
   acrb_propositions_liste et acrb_proposition_statut (bce/propositions.sql). */
(function(){
var box=null,sb=null,charge=false,D=null,ouvert=0,msg="";
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function dc(s){var p=String(s||"").slice(0,10).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:"";}
var ETATS={brouillon:"Brouillon",soumise:"Soumise au conseil",adoptee:"Adoptée",rejetee:"Rejetée",retiree:"Retirée"};
var CSS='#prop_box{display:grid;gap:12px;min-width:0}#prop_box>*{min-width:0}'+
'.pr_c{border:1px solid var(--line,#dfe3ea);border-left:6px solid var(--navy,#14233c);padding:14px 16px;background:#fff;min-width:0}'+
'.pr_c h3{margin:0 0 4px;font:800 20px/1.25 "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.pr_c p{margin:6px 0;overflow-wrap:anywhere}'+
'.pr_m{font-size:14px;color:var(--mute,#5b6578)}.pr_st{display:inline-block;margin-left:6px;padding:2px 8px;font:700 12px "Libre Franklin",Arial,sans-serif;border:1px solid currentColor}'+
'.pr_a{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.pr_b{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);cursor:pointer}'+
'.pr_b.p{background:var(--navy,#14233c);color:#fff}.pr_doc{border-top:1px dashed var(--line,#dfe3ea);margin-top:12px;padding-top:4px}'+
'.pr_doc section{padding:10px 0;border-bottom:1px solid var(--line,#eef0f4)}.pr_doc h4{margin:6px 0;font:800 18px/1.3 "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}'+
'.pr_doc li{margin:6px 0;line-height:1.45}.pr_n{display:flex;flex-wrap:wrap;gap:10px}.pr_n div{flex:1 1 160px;border:1px solid var(--line,#dfe3ea);padding:10px}.pr_n b{display:block;font:800 26px "Libre Franklin",Arial,sans-serif;color:var(--brick,#b23a2b)}'+
'.pr_t{width:100%;border-collapse:collapse;font-size:15px}.pr_t th,.pr_t td{border-bottom:1px solid var(--line,#dfe3ea);padding:8px 6px;text-align:left;vertical-align:top}.pr_t th{font-weight:800}.pr_t td:last-child{text-align:right}.pr_t.l td:last-child{text-align:left}'+
'.pr_msg{font-weight:600;color:var(--green,#1f8a4c)}'+
/* plein écran */
'#pr_show{position:fixed;inset:0;z-index:10000;background:#14233c;color:#fff;display:flex;flex-direction:column}#pr_show .sl{flex:1;overflow:auto;padding:clamp(20px,5vw,72px) clamp(20px,7vw,120px);display:flex;flex-direction:column;justify-content:center}'+
'#pr_show h2{margin:0 0 .5em;font:800 clamp(28px,4.6vw,64px)/1.1 "Libre Franklin",Arial,sans-serif;color:#fff}#pr_show .ss{font-size:clamp(16px,1.8vw,24px);color:#c9d3e6;margin:0 0 1em}'+
'#pr_show ul{margin:0;padding-left:1.1em}#pr_show li{font-size:clamp(18px,2.2vw,32px);line-height:1.35;margin:.45em 0}'+
'#pr_show .pr_n div{border-color:rgba(255,255,255,.25)}#pr_show .pr_n b{color:#ffb4a6;font-size:clamp(28px,4vw,56px)}#pr_show .pr_n span{font-size:clamp(15px,1.6vw,22px);color:#dfe6f3}'+
'#pr_show .pr_t{font-size:clamp(15px,1.8vw,26px)}#pr_show .pr_t th,#pr_show .pr_t td{border-color:rgba(255,255,255,.2)}#pr_show .nt{font-size:clamp(14px,1.4vw,19px);color:#c9d3e6;margin-top:1em}'+
'#pr_show .bar{display:flex;align-items:center;gap:10px;padding:10px 16px;background:#0e1a2e}#pr_show .bar span{flex:1;text-align:center;font:700 16px "Libre Franklin",Arial,sans-serif}'+
'#pr_show .bar button{min-height:48px;min-width:48px;padding:8px 16px;font:700 16px "Libre Franklin",Arial,sans-serif;background:#fff;color:#14233c;border:0;cursor:pointer}'+
'#pr_show .bar .x{background:transparent;color:#fff;border:1px solid #fff}@media print{#pr_show{display:none}}';
function contenu(d,plein){
  var h='';
  if(d.s)h+='<p class="'+(plein?'ss':'pr_m')+'">'+esc(d.s)+'</p>';
  if(d.n)h+='<div class="pr_n">'+d.n.map(function(x){return '<div><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></div>';}).join("")+'</div>';
  if(d.l)h+='<ul>'+d.l.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ul>';
  if(d.tab){var dr=/^[0-9 ,.]+ €$/.test(String(d.tab[1]&&d.tab[1][1]||""));h+='<table class="pr_t'+(dr?'':' l')+'"><tr>'+d.tab[0].map(function(c){return '<th>'+esc(c)+'</th>';}).join("")+'</tr>'+d.tab.slice(1).map(function(r){return '<tr>'+r.map(function(c){return '<td>'+esc(c)+'</td>';}).join("")+'</tr>';}).join("")+'</table>';}
  if(d.note)h+='<p class="'+(plein?'nt':'pr_m')+'">'+esc(d.note)+'</p>';
  return h;
}
function doc(p){return '<div class="pr_doc">'+(p.diapos||[]).map(function(d,i){return '<section><h4>'+(i+1)+'. '+esc(d.t)+'</h4>'+contenu(d,false)+'</section>';}).join("")+'</div>';}
function rendre(){
  if(!D){box.innerHTML='<p class="soon">Chargement…</p>';return;}
  var L=D.propositions||[];
  if(!L.length){box.innerHTML='<p class="soon">Aucune proposition pour l’instant.</p>';return;}
  box.innerHTML=(msg?'<p class="pr_msg" role="status">'+esc(msg)+'</p>':'')+L.map(function(p){
    var ch=D.peut_changer||String(p.auteur_email||"").toLowerCase()===D.moi;
    return '<div class="pr_c" data-p="'+p.id+'"><h3>'+esc(p.titre)+'</h3><p class="pr_m">'+esc(p.auteur)+' · '+dc(p.le)+' · '+(p.destinataire==="ag"?"Pour l’assemblée générale":"Pour le conseil d’administration")+'<span class="pr_st">'+esc(ETATS[p.statut]||p.statut)+'</span></p>'+
      (p.resume?'<p>'+esc(p.resume)+'</p>':'')+
      '<div class="pr_a"><button type="button" class="pr_b p" data-pr="montrer" title="Présente la proposition en plein écran, diapositive par diapositive : flèches ou touches du clavier pour avancer, Échap pour sortir." data-aide="Présente la proposition en plein écran, diapositive par diapositive : flèches ou touches du clavier pour avancer, Échap pour sortir.">Présenter en plein écran</button>'+
      '<button type="button" class="pr_b" data-pr="lire" title="Affiche ou masque le texte complet de la proposition." data-aide="Affiche ou masque le texte complet de la proposition.">'+(ouvert===p.id?"Masquer le texte":"Lire le texte")+'</button>'+
      '<button type="button" class="pr_b" data-pr="imprimer" title="Ouvre l’impression du texte complet (ou l’enregistrement en PDF)." data-aide="Ouvre l’impression du texte complet (ou l’enregistrement en PDF).">Imprimer ou PDF</button>'+
      (ch&&p.statut==="soumise"?'<button type="button" class="pr_b" data-pr="adoptee" title="Note que le conseil a adopté la proposition." data-aide="Note que le conseil a adopté la proposition.">Noter « adoptée »</button><button type="button" class="pr_b" data-pr="rejetee" title="Note que le conseil a rejeté la proposition." data-aide="Note que le conseil a rejeté la proposition.">Noter « rejetée »</button>':'')+
      (ch&&p.statut!=="soumise"?'<button type="button" class="pr_b" data-pr="soumise" title="Remet la proposition à l’état « soumise au conseil »." data-aide="Remet la proposition à l’état « soumise au conseil ».">Remettre « soumise »</button>':'')+
      '</div>'+(ouvert===p.id?doc(p):'')+'</div>';}).join("");
}
function trouver(id){return (D.propositions||[]).filter(function(p){return String(p.id)===String(id);})[0];}
function montrer(p){
  var i=0,N=(p.diapos||[]).length,o=document.createElement("div");o.id="pr_show";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label",p.titre);
  function peindre(){var d=p.diapos[i];o.innerHTML='<div class="sl" aria-live="polite"><h2>'+esc(d.t)+'</h2>'+contenu(d,true)+'</div><div class="bar"><button type="button" data-v="-1" title="Diapositive précédente" aria-label="Diapositive précédente"'+(i?'':' disabled')+'>←</button><span>'+(i+1)+' / '+N+'</span><button type="button" data-v="1" title="Diapositive suivante" aria-label="Diapositive suivante"'+(i<N-1?'':' disabled')+'>→</button><button type="button" class="x" data-v="x" title="Quitte la présentation (Échap)">Quitter</button></div>';}
  function aller(v){if(v==="x")return fin();var j=Math.max(0,Math.min(N-1,i+v));if(j!==i){i=j;peindre();}}
  function cle(e){if(["ArrowRight","PageDown"," ","Enter"].indexOf(e.key)>=0){e.preventDefault();aller(1);}else if(["ArrowLeft","PageUp","Backspace"].indexOf(e.key)>=0){e.preventDefault();aller(-1);}else if(e.key==="Escape")fin();}
  var x0=null;function td(e){x0=e.touches[0].clientX;}function tf(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50)aller(dx<0?1:-1);}
  function fin(){document.removeEventListener("keydown",cle);try{if(document.fullscreenElement)document.exitFullscreen();}catch(e){}o.remove();document.body.style.overflow="";}
  o.addEventListener("click",function(e){var b=e.target.closest("[data-v]");if(b)aller(b.dataset.v==="x"?"x":+b.dataset.v);});
  o.addEventListener("touchstart",td,{passive:true});o.addEventListener("touchend",tf);
  document.addEventListener("keydown",cle);document.body.appendChild(o);document.body.style.overflow="hidden";peindre();
  try{if(o.requestFullscreen)o.requestFullscreen().catch(function(){});}catch(e){}
  document.addEventListener("fullscreenchange",function q(){if(!document.fullscreenElement&&document.body.contains(o)){document.removeEventListener("fullscreenchange",q);}});
}
function imprimer(p){var w=window.open("","_blank");if(!w){msg="Votre navigateur a bloqué la fenêtre d’impression : autorisez les fenêtres de ce site.";rendre();return;}
  w.document.write('<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>'+esc(p.titre)+'</title><style>body{font:16px/1.5 "Source Sans 3",Arial,sans-serif;color:#14233c;max-width:820px;margin:24px auto;padding:0 16px}h1{font:800 28px "Libre Franklin",Arial,sans-serif}'+CSS.replace(/#pr_show[^}]*}/g,"")+'</style></head><body><h1>'+esc(p.titre)+'</h1><p>'+esc(p.auteur)+' · '+dc(p.le)+'</p>'+doc(p)+'<p class="pr_m">ACRB asbl — Association des Commerçants de la Rue de Brabant</p></body></html>');
  w.document.close();w.focus();setTimeout(function(){try{w.print();}catch(e){}},300);}
function clic(e){var b=e.target.closest("[data-pr]");if(!b)return;var p=trouver(b.closest("[data-p]").dataset.p),a=b.dataset.pr;if(!p)return;
  if(a==="montrer")return montrer(p);
  if(a==="lire"){ouvert=ouvert===p.id?0:p.id;msg="";return rendre();}
  if(a==="imprimer")return imprimer(p);
  b.disabled=true;sb.rpc("acrb_proposition_statut",{p_id:p.id,p_statut:a}).then(function(x){if(x.error){b.disabled=false;msg="Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);return rendre();}msg="✓ État enregistré : "+ETATS[a]+".";charger();});}
function charger(){sb.rpc("acrb_propositions_liste").then(function(x){if(x.error){box.innerHTML='<p class="soon">Chargement impossible : '+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))+'</p>';return;}D=x.data||{};rendre();});}
function sync(){
  var c=$("c_prop"),grid=$("grid");if(!c||!grid)return;
  var ro=window.MES_ROLES||[],voit=!grid.hidden&&!!window.ACRB_SB&&["admin","ca","fondateur","tresorier"].some(function(r){return ro.indexOf(r)>=0;});
  if(!voit){if(!c.hidden)c.hidden=true;if(charge){charge=false;D=null;box.innerHTML="";}return;}
  if(c.hidden)c.hidden=false;
  if(!charge){charge=true;sb=window.ACRB_SB;rendre();charger();}
}
function init(){box=$("prop_box");if(!box)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);box.addEventListener("click",clic);sync();setInterval(sync,600);}
window.PROPOSITIONS={montrer:montrer,contenu:contenu};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
