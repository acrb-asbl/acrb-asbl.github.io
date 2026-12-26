/* « Avis du spécialiste » (demande 149, lot 5) : sur cinq écrans de Gestion (réunions, engagements, factures, fiches, newsletter),
   un bouton rejoue les règles écrites de la base (acrb_avis) sur l'élément choisi. Chaque avis cite sa règle et sa source, et dit quand
   un professionnel humain est requis. AUCUN appel d'IA : seul le champ « question libre », rempli et envoyé à la main, est consigné
   (acrb_avis_question) pour l'IA. Les droits restent ceux de la base. */
(function(){
var CIBLES=[["c_reunions","reunion","la réunion","Réunion"],["c_eng","engagement","l’engagement","Engagement de dépense"],["c_ftb","facture","la facture","Facture"],["c_fiches","fiche","la fiche","Fiche de commerce"],["c_nl","campagne","la campagne","Édition de la newsletter"]];
var DOM={juridique:"Juridique",tresorier:"Trésorier",marketing:"Marketing",secretariat:"Secrétariat"};
var NIV={bloquant:["Bloquant","cs_b"],attention:["À vérifier","cs_a"],info:["Pour information","cs_i"]};
var ST={};
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var CSS='.cs_zone{margin:6px 0 12px;min-width:0}.cs_zone *{box-sizing:border-box}.cs_zone button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);cursor:pointer;max-width:100%}'+
'.cs_zone button.p{background:var(--navy,#14233c);color:#fff}.cs_zone button:disabled{opacity:.5;cursor:default}.cs_pan{margin-top:10px;border:1px solid var(--line,#dfe3ea);border-left:6px solid var(--navy,#14233c);padding:12px 14px;display:grid;gap:10px;min-width:0}.cs_pan[hidden]{display:none}'+
'.cs_ch{display:flex;flex-wrap:wrap;gap:8px;align-items:end}.cs_ch label{display:grid;gap:4px;font:600 13.5px "Source Sans 3",sans-serif;flex:1 1 240px;min-width:0}.cs_ch select,.cs_ch input,.cs_q textarea{width:100%;max-width:100%;min-height:44px;padding:8px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff}.cs_q textarea{min-height:76px}'+
'.cs_r{font:800 16px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.cs_v{border:1px solid var(--line,#dfe3ea);border-left:5px solid #c98a00;padding:10px 12px;display:grid;gap:4px;min-width:0;overflow-wrap:anywhere}.cs_v.cs_b{border-left-color:var(--brick,#b23a2b)}.cs_v.cs_i{border-left-color:#6b7b93}'+
'.cs_v b{font:800 15px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.cs_v small{font-size:13.5px;color:var(--muted,#4d5566)}.cs_tag{display:inline-block;font:700 12px "Libre Franklin",Arial,sans-serif;padding:2px 8px;background:#eef0f4;color:var(--navy,#14233c);margin-right:6px}.cs_b .cs_tag{background:var(--brick,#b23a2b);color:#fff}'+
'.cs_pro{background:#fff6dd;border:1px solid #e3c366;padding:6px 10px;font-size:14px}.cs_conf{color:var(--brick,#b23a2b);font-weight:700}.cs_ok{font-size:13.5px;color:var(--muted,#4d5566)}.cs_ok summary{cursor:pointer;min-height:32px;display:flex;align-items:center}.cs_m{font-weight:600;font-size:14.5px;color:var(--green,#1f8a4c)}.cs_m.bad{color:var(--brick,#b23a2b)}.cs_n{font-size:13px;color:var(--muted,#4d5566)}';
function zone(c){return document.querySelector('.cs_zone[data-cs="'+c[1]+'"]');}
function monter(c){
  var card=$(c[0]);if(!card||zone(c))return;
  var z=document.createElement("div");z.className="cs_zone";z.setAttribute("data-cs",c[1]);
  z.innerHTML='<button type="button" class="p" data-cs-ouvrir="'+c[1]+'" aria-expanded="false" title="Rejoue les règles écrites de l’association sur '+esc(c[2])+' que vous choisissez." data-aide="Rejoue les règles écrites de l’association sur '+esc(c[2])+' que vous choisissez : aucun appel à l’IA.">Avis du spécialiste</button><div class="cs_pan" hidden id="cs_pan_'+c[1]+'"></div>';
  var h=card.querySelector("h2");if(h&&h.nextSibling)h.parentNode.insertBefore(z,h.nextSibling);else card.insertBefore(z,card.firstChild);
}
function pan(e){return $("cs_pan_"+e);}
function sb(){return window.ACRB_SB;}
function ouvrir(e){
  var p=pan(e),b=document.querySelector('[data-cs-ouvrir="'+e+'"]');
  if(!p.hidden){p.hidden=true;b.setAttribute("aria-expanded","false");return;}
  p.hidden=false;b.setAttribute("aria-expanded","true");
  if(ST[e]&&ST[e].objets){rendre(e);return;}
  p.innerHTML='<p class="cs_n">Chargement des éléments…</p>';
  sb().rpc("acrb_avis_objets",{p_ecran:e}).then(function(x){
    if(x.error){p.innerHTML='<p class="cs_m bad">Cet avis n’est pas disponible pour votre rôle.</p>';return;}
    ST[e]={objets:x.data||[],avis:null,msg:"",ok:true};rendre(e);});
}
function cible(e){return CIBLES.filter(function(c){return c[1]===e;})[0];}
function rendre(e){
  var s=ST[e],p=pan(e),c=cible(e),h="";
  h+='<div class="cs_ch"><label>'+esc(c[3])+' à examiner<input list="cs_l_'+e+'" id="cs_in_'+e+'" placeholder="Tapez pour chercher" autocomplete="off" aria-label="'+esc(c[3])+' à examiner"><datalist id="cs_l_'+e+'">'+s.objets.map(function(o){return '<option value="'+esc(o.libelle)+'" data-id="'+esc(o.id)+'"></option>';}).join("")+'</datalist></label>'+
    '<button type="button" class="p" data-cs-go="'+e+'" title="Rejoue les règles sur l’élément choisi." data-aide="Rejoue les règles sur l’élément choisi.">Demander l’avis</button></div>';
  if(!s.objets.length)h+='<p class="cs_n">Aucun élément à examiner pour le moment.</p>';
  if(s.avis)h+=avis(e,s.avis);
  if(s.msg)h+='<div class="cs_m'+(s.ok?"":" bad")+'" role="status">'+esc(s.msg)+'</div>';
  p.innerHTML=h;
}
function avis(e,j){
  var h='<div class="cs_r" id="cs_res_'+e+'">'+(j.avis.length?j.avis.length+" point"+(j.avis.length>1?"s":"")+" relevé"+(j.avis.length>1?"s":"")+(j.bloquants?" dont "+j.bloquants+" bloquant"+(j.bloquants>1?"s":""):""):"Aucun point relevé")+' · '+j.evaluees+' règle'+(j.evaluees>1?"s":"")+' rejouée'+(j.evaluees>1?"s":"")+' ('+j.domaines.map(function(d){return DOM[d]||d;}).join(", ")+')</div>';
  h+=j.avis.map(function(a){var n=NIV[a.niveau]||NIV.info;
    return '<div class="cs_v '+n[1]+'" data-regle="'+esc(a.cle)+'"><b><span class="cs_tag">'+n[0]+'</span>'+esc(a.titre)+'</b><span>'+esc(a.detail)+'</span><small><strong>Règle :</strong> '+esc(a.regle)+'</small><small><strong>Source :</strong> '+esc(a.source)+(a.a_confirmer?' <span class="cs_conf">· '+esc(a.a_confirmer)+'</span>':"")+'</small>'+
      (a.pro?'<div class="cs_pro"><strong>Professionnel requis : '+esc(a.pro.qui)+'</strong>'+(a.pro.quand?' — '+esc(a.pro.quand):"")+'</div>':"")+'</div>';}).join("");
  if(j.respectees&&j.respectees.length)h+='<details class="cs_ok"><summary>'+j.respectees.length+' règle(s) respectée(s)</summary><ul>'+j.respectees.map(function(r){return '<li>'+esc(r.titre)+' — '+esc(r.source)+'</li>';}).join("")+'</ul></details>';
  h+='<p class="cs_n">Avis fondé sur des règles écrites, sans intelligence artificielle. Il ne remplace pas un professionnel : chaque mention « Professionnel requis » dit quand en consulter un.</p>';
  h+='<div class="cs_q"><label for="cs_t_'+e+'" class="cs_n">Une question particulière ? (texte libre : seul champ qui peut être confié à l’IA)</label><textarea id="cs_t_'+e+'" maxlength="2000" placeholder="Votre question"></textarea>'+
    '<button type="button" data-cs-q="'+e+'" title="Consigne votre question dans le journal des avis." data-aide="Consigne votre question dans le journal des avis ; l’IA ne répond pas encore automatiquement.">Envoyer la question</button></div>';
  return h;
}
function choisi(e){var v=($("cs_in_"+e)||{}).value||"",s=ST[e];var o=s.objets.filter(function(x){return x.libelle===v;})[0];return o||null;}
function demander(e){
  var s=ST[e],o=choisi(e);
  if(!o){s.msg="Choisissez d’abord un élément dans la liste.";s.ok=false;var v=($("cs_in_"+e)||{}).value;rendre(e);$("cs_in_"+e).value=v||"";return;}
  s.msg="";s.sel=o;
  sb().rpc("acrb_avis",{p_domaine:null,p_objet:{ecran:e,id:String(o.id)}}).then(function(x){
    if(x.error){s.avis=null;s.msg="L’avis n’a pas pu être établi : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);s.ok=false;}else{s.avis=x.data;}
    rendre(e);$("cs_in_"+e).value=o.libelle;});
}
function question(e){
  var s=ST[e],t=($("cs_t_"+e)||{}).value||"";t=t.trim();
  if(t.length<5){s.msg="Écrivez votre question (5 caractères au moins).";s.ok=false;rendre(e);return;}
  sb().rpc("acrb_avis_question",{p_domaine:null,p_objet:{ecran:e,id:String(s.sel.id)},p_texte:t}).then(function(x){
    if(x.error){s.msg="Question non enregistrée : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);s.ok=false;}else{s.msg="Question enregistrée au journal des avis. L’IA ne répond pas encore automatiquement : un administrateur la traite.";s.ok=true;s.avis=x.data.avis;}
    rendre(e);$("cs_in_"+e).value=s.sel.libelle;});
}
function clic(ev){
  var b=ev.target.closest("[data-cs-ouvrir],[data-cs-go],[data-cs-q]");if(!b)return;
  if(b.hasAttribute("data-cs-ouvrir"))ouvrir(b.getAttribute("data-cs-ouvrir"));
  else if(b.hasAttribute("data-cs-go"))demander(b.getAttribute("data-cs-go"));
  else question(b.getAttribute("data-cs-q"));
}
function sync(){
  if(!window.ACRB_SB)return;
  var ro=window.MES_ROLES||[];
  CIBLES.forEach(function(c){
    var ok=["admin","fondateur","ca","benevole_admin","tresorier","marketing"].some(function(r){return ro.indexOf(r)>=0;});
    if(ok)monter(c);else{var z=zone(c);if(z)z.remove();}
  });
}
function init(){var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);document.addEventListener("click",clic);sync();setInterval(sync,800);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
