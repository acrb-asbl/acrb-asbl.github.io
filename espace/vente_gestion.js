/* Gestion de l'ACRB : « Vente en ligne (pilote) » (demandes 74, 83, 141). Administrateur et fondateur : interrupteur, commerces
   pilotes (dix au plus), nombres. Aucune coordonnée de client ici. Base : bce/vente_legere.sql. Expose VENTE_GES.init(sb). */
(function(){
if(window.VENTE_GES&&window.VENTE_GES.pret)return;
var sb,D=null,TROUVES=null,Q="",msg=null;
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var CSS='.vg{display:grid;gap:14px;margin-top:12px;min-width:0}.vg section{border:1px solid #d8dde6;background:#fff;padding:14px;min-width:0;overflow-wrap:anywhere}.vg h3{margin:0 0 8px;font:800 17px "Libre Franklin",Arial,sans-serif;color:#14233c}'+
'.vg .et{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center}.vg .et b{font-size:17px}.vg .btn{min-height:44px;margin:0;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;align-self:center}'+
'.vg .l{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;padding:10px 0;border-top:1px solid #eef0f4}.vg .l .t{flex:1 1 220px;min-width:0}.vg small{display:block;color:#5f6675;font-size:13px}.vg .r{color:#9a5b00;font-weight:700}'+
'.vg form{display:flex;flex-wrap:wrap;gap:8px}.vg input{flex:1 1 220px;min-width:0;min-height:44px;padding:9px 10px;border:1px solid #c6ccd6;font:16px "Source Sans 3",sans-serif}'+
'.vg .k{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.vg .k div{border:1px solid #e1e5ec;padding:10px}.vg .k b{display:block;font:800 24px "Libre Franklin",Arial,sans-serif;color:#14233c}';
function box(){return document.getElementById("vg_box");}
function lire(){return sb.rpc("acrb_vl_gestion").then(function(x){if(x.error||!x.data||!x.data.stats){box().innerHTML='<p class="soon">La vente en ligne n’est pas encore disponible.</p>';return;}D=x.data;dessiner();});}
function geste(rpc,p,ok){box().querySelectorAll("button").forEach(function(b){b.disabled=true;});
  return sb.rpc(rpc,p).then(function(x){msg=x.error?["r",/Dix commerces/.test(x.error.message)?(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message):"Non enregistré. Réessayez dans un instant."]:["",ok];
    return (Q?sb.rpc("acrb_vl_chercher",{p_q:Q}).then(function(y){TROUVES=y.data||[];}):Promise.resolve()).then(lire);});}
function articles(n){return n?n+" article"+(n>1?"s":"")+" à prix affiché":'<span class="r">aucun article à prix affiché : rien ne paraît sur sa fiche</span>';}
function dessiner(){var S=D.stats,P=D.pilotes||[];
  var k=function(n,t){return '<div><b>'+esc(n)+'</b><small>'+esc(t)+'</small></div>';};
  box().innerHTML='<div class="vg">'+(msg?'<p class="soon '+msg[0]+'" role="status">'+esc(msg[1])+'</p>':'')+
  '<section data-bloc="interrupteur"><h3>Interrupteur</h3><div class="et"><b>'+(D.actif?"Allumée":"Éteinte")+'</b><button type="button" class="btn'+(D.actif?" o":"")+'" data-vg="interrupteur" data-aide="'+(D.actif?"Retire aussitôt les boutons « Réserver » et « Appel vidéo » des fiches publiques. Les demandes déjà reçues restent chez les commerçants.":"Fait paraître « Réserver » et « Appel vidéo » sur la fiche des seuls commerces pilotes, pour leurs articles à prix affiché.")+'">'+(D.actif?"Éteindre":"Allumer")+'</button></div>'+
    '<small>'+(D.actif?"Les fiches des commerces pilotes proposent de réserver ou de demander un appel vidéo.":"Rien ne paraît sur le site public.")+' Le client paie chez le commerçant : l’ACRB n’encaisse rien et ne signe rien.</small></section>'+
  '<section data-bloc="pilotes"><h3>Commerces pilotes ('+P.length+' sur '+D.max+')</h3>'+(P.length?P.map(function(p){return '<div class="l"><div class="t"><b>'+esc(p.enseigne)+'</b><small>'+esc(p.adresse)+' · '+articles(p.articles)+(p.ue&&p.visible?'':' · <span class="r">fiche non publiée</span>')+' · '+p.demandes+' demande'+(p.demandes>1?"s":"")+(p.nouvelles?', dont <span class="r">'+p.nouvelles+' sans réponse</span>':'')+'</small></div><button type="button" class="btn o" data-vg="retirer" data-id="'+esc(p.id)+'" data-aide="Retire ce commerce du pilote : les boutons disparaissent de sa fiche. Ses demandes lui restent.">Retirer</button></div>';}).join(""):'<p class="soon">Aucun commerce pilote.</p>')+
    '<form id="vg_form" role="search"><input id="vg_q" type="search" value="'+esc(Q)+'" placeholder="Enseigne ou rue et numéro" aria-label="Chercher un commerce" data-aide="Deux lettres au moins du nom du commerce, ou sa rue."><button type="submit" class="btn" data-aide="Cherche parmi les commerces inscrits.">Chercher un commerce</button></form>'+
    (TROUVES?(TROUVES.length?TROUVES.map(function(x){return '<div class="l"><div class="t"><b>'+esc(x.enseigne)+'</b><small>'+esc(x.adresse)+' · '+articles(x.articles)+'</small></div>'+(x.pilote?'<small>Déjà pilote</small>':'<button type="button" class="btn" data-vg="ajouter" data-id="'+esc(x.id)+'" data-aide="Ajoute ce commerce au pilote. Prévenez-le : ses clients pourront lui adresser des demandes.">Ajouter au pilote</button>')+'</div>';}).join(""):'<p class="soon">Aucun commerce inscrit ne correspond.</p>'):'')+'</section>'+
  '<section data-bloc="chiffres"><h3>Chiffres</h3><div class="k">'+k(S.total,"demandes en tout")+k(S.jours30,"sur 30 jours")+k(S.reservation,"réservations")+k(S.video,"appels vidéo")+k(S.nouvelle,"nouvelles")+k(S.confirmee,"confirmées")+k(S.honoree,"honorées")+k(S.annulee,"annulées")+'</div><small>Des nombres seulement : les coordonnées des clients ne sont visibles que du commerçant concerné.</small></section></div>';
  box().querySelectorAll("[data-vg]").forEach(function(b){b.onclick=function(){var a=b.dataset.vg;
    if(a==="interrupteur"){if(!D.actif&&!confirm("Allumer la vente en ligne pour les commerces pilotes ? Les boutons paraîtront aussitôt sur leurs fiches publiques."))return;geste("acrb_vl_regler",{p_actif:!D.actif},D.actif?"✓ Vente en ligne éteinte.":"✓ Vente en ligne allumée.");}
    else geste("acrb_vl_pilote",{p_magasin:b.dataset.id,p_ajouter:a==="ajouter"},a==="ajouter"?"✓ Commerce ajouté au pilote.":"✓ Commerce retiré du pilote.");};});
  document.getElementById("vg_form").onsubmit=function(e){e.preventDefault();Q=document.getElementById("vg_q").value.trim();msg=null;
    if(Q.length<2){msg=["r","Indiquez au moins deux lettres."];TROUVES=null;dessiner();return;}
    sb.rpc("acrb_vl_chercher",{p_q:Q}).then(function(x){TROUVES=x.data||[];dessiner();});};}
var lance=false;
window.VENTE_GES={pret:true,init:function(client){sb=client;if(!box())return;if(!document.getElementById("vg_css")){var s=document.createElement("style");s.id="vg_css";s.textContent=CSS;document.head.appendChild(s);}if(lance)return;lance=true;lire();}};
})();
