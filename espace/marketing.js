/* Marketing (demande 135, lots 3, 4 et 6), dans Gestion de l'ACRB : « à faire cette semaine », agenda (.ics et lien personnel),
   cahier des charges, feuille de route, indicateurs d'usage globaux. Rien ne part d'ici : les envois gardent leur validation à deux.
   Aucun montant, aucune personne. Droits vérifiés dans la base (bce/marketing.sql). Expose window.MARKETING = { init(sb) }. */
(function(){
if(window.MARKETING&&window.MARKETING.pret)return;
var sb,D=null,onglet="agenda",tout=false,msg="";
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var M=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."],J=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."];
function jour(d){var x=new Date(String(d).slice(0,10)+"T12:00:00");return J[x.getDay()]+" "+x.getDate()+" "+M[x.getMonth()]+" "+x.getFullYear();}
function plus(d,n){var x=new Date(String(d).slice(0,10)+"T12:00:00");x.setDate(x.getDate()+n);return x.toISOString().slice(0,10);}
var TY={journee:"Journée commerçante",depart:"Départ en autocar",tache:"Tâche",echeance:"Échéance du contrat",reunion:"Réunion"};
var CSS='.mk{display:grid;gap:14px;min-width:0;margin-top:12px}@media(min-width:1000px){.mk{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}.mk .large{grid-column:1/-1}}'+
'.mk section{border:1px solid #d8dde6;border-top:3px solid #6b3fa0;background:#fff;padding:14px;min-width:0;overflow-wrap:anywhere}.mk h3{margin:0 0 8px;font:800 17px "Libre Franklin",Arial,sans-serif;color:#14233c}.mk h4{margin:14px 0 6px;font:800 14px "Libre Franklin",Arial,sans-serif}'+
'.mk .l{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;padding:9px 0;border-top:1px solid #eef0f4}.mk .l .t{flex:1 1 220px;min-width:0}.mk .l b{display:block;font-size:15px}.mk small{display:block;color:#5f6675;font-size:13px}.mk .r{color:#b23a2b;font-weight:700}'+
'.mk button.b,.mk a.b{min-height:40px;padding:8px 12px;border:1px solid #14233c;background:#fff;color:#14233c;font:700 13.5px "Libre Franklin",Arial,sans-serif;cursor:pointer;text-decoration:none;display:inline-block}.mk button.p{background:#14233c;color:#fff}.mk .bs{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}'+
'.mk input,.mk textarea{width:100%;min-width:0;padding:9px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff;min-height:40px}.mk .f{display:grid;gap:8px;width:100%}.mk pre{white-space:pre-wrap;font:15px/1.5 "Source Sans 3",sans-serif;margin:0}'+
'.mk .k{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.mk .k div{border:1px solid #e1e5ec;padding:10px}.mk .k b{font:800 24px "Libre Franklin",Arial,sans-serif;color:#14233c;display:block}.mk details summary{cursor:pointer;font-weight:700;min-height:36px;padding:6px 0}.mk .m{grid-column:1/-1;padding:10px 12px;background:#eef5ee;border:1px solid #9cc29c;color:#1f4d2b}.mk .m.ko{background:#fbeaea;border-color:#d9a0a0;color:#7d241a}';
function btn(a,t,aide,cls,extra){return '<button type="button" class="b'+(cls?' '+cls:'')+'" data-a="'+a+'" data-aide="'+esc(aide)+'"'+(extra||'')+'>'+t+'</button>';}
function tache(t){var fait=t.etat==="fait",retard=!fait&&t.echeance<D.aujourdhui;
  return '<div class="l" data-t="'+t.id+'"><div class="t"><b>'+esc(t.titre)+'</b><small'+(retard?' class="r"':'')+'>'+(retard?'En retard · ':'')+'pour le '+jour(t.echeance)+(fait?' · fait'+(t.preuve?' : '+esc(t.preuve):''):t.etat==="en_cours"?' · en cours':'')+'</small></div>'+
    (fait?btn("rouvrir","Rouvrir","Remet la tâche à faire","",' data-id="'+t.id+'"'):(t.etat==="a_faire"?btn("commencer","Commencer","Marque la tâche en cours","",' data-id="'+t.id+'"'):'')+btn("fait","Fait","Demande un lien ou une phrase comme preuve, puis marque la tâche faite","p",' data-id="'+t.id+'"'))+'</div>';}
function semaine(){var lim=plus(D.aujourdhui,7),ouv=D.taches.filter(function(t){return t.etat!=="fait";}),s=ouv.filter(function(t){return t.echeance<=lim;});
  var h='<section data-bloc="semaine"><h3>À faire cette semaine</h3>';
  if(s.length)h+=s.map(tache).join("");
  else if(ouv.length)h+='<p>Rien à rendre dans les 7 jours. Ensuite :</p>'+ouv.slice(0,3).map(tache).join("");
  else h+='<p>Aucune tâche pour l’instant : elles naissent quand un contrat signé est activé (bloc « Cahier des charges »).</p>';
  var br=D.brouillons;
  h+='<h4>Brouillons</h4><small>Rien ne part d’ici : un envoi garde la validation de deux personnes.</small>'+
    '<details><summary data-aide="Textes de presse préparés ici, à copier ensuite">Dépêches ('+br.depeches.length+')</summary>'+br.depeches.map(function(d){return '<div class="l"><div class="t"><b>'+esc(d.titre)+'</b><small>'+esc(d.corps.slice(0,160))+'</small></div>'+btn("dp_edit","Modifier","Reprend ce brouillon dans le formulaire","",' data-id="'+d.id+'"')+btn("dp_copie","Copier","Copie le titre et le texte","",' data-id="'+d.id+'"')+btn("dp_archive","Archiver","Retire de la liste sans effacer","",' data-id="'+d.id+'"')+'</div>';}).join("")+
    '<form class="f" id="mk_dp"><input type="hidden" name="id"><input name="titre" placeholder="Titre de la dépêche" aria-label="Titre de la dépêche" maxlength="160"><textarea name="corps" rows="4" placeholder="Texte" aria-label="Texte de la dépêche" maxlength="6000"></textarea><div>'+'<button type="submit" class="b p" data-aide="Enregistre le brouillon ; rien n’est envoyé">Enregistrer le brouillon</button></div></form></details>'+
    '<details><summary data-aide="Les dernières lettres aux clients et leur état">Newsletter ('+br.newsletter.length+')</summary>'+(br.newsletter.map(function(n){return '<div class="l"><div class="t"><b>'+esc(n.sujet||n.mois)+'</b><small>'+esc(n.mois)+' · '+esc(String(n.statut||"").replace(/_/g," "))+'</small></div></div>';}).join("")||'<p>Aucune édition.</p>')+'</details>'+
    '<details><summary data-aide="Les bons en cours des commerçants">Bons des commerçants ('+br.bons.length+')</summary>'+(br.bons.map(function(b){return '<div class="l"><div class="t"><b>'+esc(b.titre)+'</b><small>jusqu’au '+jour(b.fin)+'</small></div></div>';}).join("")||'<p>Aucun bon en cours.</p>')+'</details>';
  return h+'</section>';}
function agenda(){var ev=D.agenda.filter(function(e){return e.jour>=D.aujourdhui;}),h='<section data-bloc="agenda"><h3>Agenda</h3><div class="bs">'+
    btn("on_agenda","Agenda","Les dates à venir",onglet==="agenda"?"p":"",' aria-pressed="'+(onglet==="agenda")+'"')+btn("on_nouv","Nouveautés ("+D.nouveautes.length+")","Ce qui est arrivé depuis 14 jours",onglet==="nouv"?"p":"",' aria-pressed="'+(onglet==="nouv")+'"')+'</div>';
  if(onglet==="nouv")h+=D.nouveautes.map(function(n){return '<div class="l"><div class="t"><b>'+esc(n.titre)+'</b><small>'+esc(n.quoi)+' · '+jour(n.le)+'</small></div></div>';}).join("")||'<p>Rien de nouveau depuis 14 jours.</p>';
  else{h+=(tout?ev:ev.slice(0,8)).map(function(e){return '<div class="l"><div class="t"><b>'+esc(e.titre)+'</b><small>'+jour(e.jour)+' · '+esc(TY[e.type]||e.type)+'</small></div></div>';}).join("")||'<p>Aucune date à venir.</p>';
    if(ev.length>8)h+=btn("tout",tout?"Réduire":"Voir les "+ev.length+" dates","Affiche toute la liste ou seulement les prochaines");
    h+='<div class="bs">'+btn("ics","Exporter (.ics)","Télécharge l’agenda pour Google Agenda, Outlook ou le téléphone")+btn("lien","Lien d’abonnement","Crée votre lien personnel : l’agenda se met à jour tout seul. Un nouveau lien remplace l’ancien.")+btn("lien_off","Couper mon lien","Votre lien d’abonnement cesse de fonctionner")+'</div><div id="mk_lien"></div>';}
  return h+'</section>';}
function cahier(){var C=D.contrats,actifs=C.filter(function(c){return c.actif_le;}),h='<section data-bloc="cahier"><h3>Cahier des charges</h3>';
  actifs.forEach(function(c){h+='<h4>'+esc(c.prestataire)+' · contrat CTR-'+c.id+'</h4><p>'+esc(c.mission)+'</p><pre>'+esc(c.cahier)+'</pre>';});
  if(!actifs.length)h+='<pre>'+esc(D.cahier.texte)+'</pre>';
  if(D.peut_gerer){
    h+='<details><summary data-aide="Corriger la proposition de cahier des charges">Modifier la proposition</summary><form class="f" id="mk_cah"><textarea name="texte" rows="10" aria-label="Cahier des charges proposé">'+esc(D.cahier.texte)+'</textarea><div><button type="submit" class="b p" data-aide="Enregistre le texte proposé">Enregistrer</button></div></form></details>'+
      '<h4>Du contrat aux tâches</h4>'+(C.map(function(c){return '<div class="l"><div class="t"><b>CTR-'+c.id+' · '+esc(c.prestataire)+'</b><small>'+(c.actif_le?'Activé le '+jour(c.actif_le):'Signé, pas encore activé')+' · '+(c.livrables||[]).length+' livrable(s)</small></div>'+(c.actif_le?btn("maj","Mettre à jour les tâches","Ajoute les tâches des nouvelles journées, sans doublon","",' data-id="'+c.id+'"')+btn("desactiver","Retirer","Arrête les tâches ouvertes de ce contrat ; rien n’est effacé","",' data-id="'+c.id+'"'):btn("activer","Activer le contrat","Crée une tâche par livrable et trois par journée commerçante, avec rappels à 30, 7 et 0 jours","p",' data-id="'+c.id+'"'))+'</div>';}).join("")||'<p>Aucun contrat signé. Le contrat se prépare et se signe dans <a href="#/conseil/engagements">Conseil, Engagements de dépense</a> ; le bouton « Activer le contrat » apparaît ensuite ici.</p>')+
      '<h4>Ajouter le prestataire marketing</h4><form class="f" id="mk_acces"><input name="email" type="email" placeholder="adresse Google du prestataire" aria-label="Adresse Google du prestataire"><div><button type="submit" class="b p" data-aide="Ouvre le seul espace marketing à cette adresse : ni argent, ni membres, ni votes. Se retire dans Association, Accès.">Donner l’accès marketing</button></div></form>';
  }
  return h+'</section>';}
function route(){var h='<section data-bloc="route"><h3>Feuille de route</h3>',L=D.taches.map(function(t){return {j:t.echeance,t:t.titre,s:t.etat==="fait"?"fait":t.echeance<D.aujourdhui?"en retard":"à faire",r:t.rappels};});
  if(!L.length){h+='<small>Prévisionnel : aucun contrat activé, aucune tâche créée. Dates calculées sur les journées commerçantes.</small>';
    D.journees.forEach(function(j){[[-45,"Dépêche à la presse et aux partenaires"],[-15,"Visuels et affiches prêts"],[7,"Bilan de la journée"]].forEach(function(x){L.push({j:plus(j.jour,x[0]),t:x[1]+" (journée du "+jour(j.jour)+")",s:"prévu"});});});
    L.sort(function(a,b){return a.j<b.j?-1:1;});}
  h+=L.map(function(x){return '<div class="l"><div class="t"><b>'+esc(x.t)+'</b><small'+(x.s==="en retard"?' class="r"':'')+'>'+jour(x.j)+' · '+x.s+(x.r&&x.s==="à faire"?' · rappels les '+x.r.map(function(d){return d.slice(8,10)+"/"+d.slice(5,7);}).join(", "):'')+'</small></div></div>';}).join("")||'<p>Aucune journée commerçante à venir.</p>';
  if(!D.moteur_rappels&&D.taches.length)h+='<p><small>Les dates de rappel sont prévues ; aucun message ne part tant que le moteur de rappels n’est pas allumé.</small></p>';
  return h+'</section>';}
function indic(){var I=D.indicateurs,v=I.visites_avant?Math.round(100*(I.visites-I.visites_avant)/I.visites_avant):null;
  function k(n,t){return '<div><b>'+esc(n)+'</b><small>'+esc(t)+'</small></div>';}
  return '<section class="large" data-bloc="indicateurs"><h3>Indicateurs (30 derniers jours, sites publics)</h3><div class="k">'+k(I.visites,"visites"+(v===null?"":" ("+(v>=0?"+":"")+v+" %)"))+k(I.telephone==null?"–":I.telephone+" %","sur téléphone")+k(I.abonnes,"abonnés confirmés à la lettre")+k(I.groupes,"groupes inscrits")+k(I.places_car,"places réservées en autocar")+k(I.bons,"bons en cours")+'</div>'+
    '<details><summary data-aide="Les groupes de visiteurs, sans leurs coordonnées">Groupes de visiteurs ('+D.groupes.length+')</summary>'+(D.groupes.map(function(g){return '<div class="l"><div class="t"><b>'+esc(g.organisation)+'</b><small>'+esc([g.ville,g.pays,g.taille&&g.taille+" pers."].filter(Boolean).join(" · "))+'</small></div></div>';}).join("")||'<p>Aucun groupe inscrit.</p>')+'</details>'+
    '<div class="bs"><input type="month" id="mk_mois" value="'+D.aujourdhui.slice(0,7)+'" aria-label="Mois du bilan" style="width:auto">'+btn("bilan","Bilan du mois en PDF","Tâches, journées, départs et fréquentation du mois choisi")+'</div></section>';}
function dessiner(){var z=$("mk_box");if(!z)return;
  z.innerHTML='<div class="mk">'+(msg?'<div class="m'+(msg.ko?' ko':'')+'" role="'+(msg.ko?'alert':'status')+'">'+esc(msg.t)+'</div>':'')+semaine()+agenda()+cahier()+route()+indic()+'</div>';
  var f=$("mk_dp");if(f)f.onsubmit=function(e){e.preventDefault();appel("acrb_mkt_depeche",{p:{id:f.id.value||f.querySelector("[name=id]").value,titre:f.titre.value,corps:f.corps.value}},"Brouillon enregistré. Rien n’est envoyé.");};
  var c=$("mk_cah");if(c)c.onsubmit=function(e){e.preventDefault();appel("acrb_mkt_cahier_enregistrer",{p_texte:c.texte.value},"Proposition enregistrée.");};
  var a=$("mk_acces");if(a)a.onsubmit=function(e){e.preventDefault();var em=a.email.value.trim();if(!em){dire("Indiquez l’adresse du prestataire.",1);return;}
    if(confirm("Ouvrir l’espace marketing à "+em+" ?"))appel("acrb_acces_maj",{p_email:em,p_role:"marketing",p_action:"ajouter",p_note:"Prestataire marketing"},"Accès marketing ouvert pour "+em+".");};}
function dire(t,ko){msg={t:t,ko:ko};dessiner();var m=document.querySelector("#mk_box .m");if(m)m.scrollIntoView({block:"nearest"});}
function appel(fn,args,ok){return sb.rpc(fn,args).then(function(x){if(x.error){dire((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),1);return;}msg={t:ok};return charger();});}
function charger(){return sb.rpc("acrb_mkt_espace").then(function(x){var z=$("mk_box");if(!z)return;
  if(x.error||!x.data||!x.data.taches){z.innerHTML='<p class="soon">L’espace marketing n’est pas disponible'+(x.error?' : '+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message)):'.')+'</p>';return;}D=x.data;dessiner();});}
function fichier(nom,blob){var l=document.createElement("a");l.href=URL.createObjectURL(blob);l.download=nom;document.body.appendChild(l);l.click();l.remove();}
function bilan(mois){sb.rpc("acrb_mkt_bilan",{p_mois:mois+"-01"}).then(function(x){if(x.error){dire((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),1);return;}var b=x.data,f=b.taches.filter(function(t){return t.etat==="fait";}).length;
  var B=[{h:"Bilan marketing "+mois.slice(5)+"/"+mois.slice(0,4)},{kv:[["Prestataire",b.prestataires.join(", ")||"aucun contrat activé"],["Tâches faites",f+" sur "+b.taches.length],["Visites des sites publics",String(b.visites)],["Groupes inscrits ce mois",String(b.groupes)],["Nouveaux abonnés à la lettre",String(b.abonnes)]]},
    {h2:"Tâches du mois"},b.taches.length?{table:{cols:["Tâche","Échéance","État","Preuve"],w:[4,1.6,1.2,3],rows:b.taches.map(function(t){return [t.titre,jour(t.echeance),t.etat==="fait"?"fait":"non fait",t.preuve||""];})}}:{p:"Aucune tâche à échéance ce mois-ci."},
    {h2:"Journées et départs"},b.evenements.length?{table:{cols:["Date","Événement"],w:[1.5,4],rows:b.evenements.map(function(e){return [jour(e.jour),e.titre];})}}:{p:"Aucune journée ni départ ce mois-ci."}];
  window.DOCACRB.pdf(B,"Bilan marketing "+mois,{reference:"MKT-"+mois,date:"Bruxelles, "+new Date().toLocaleDateString("fr-BE")}).then(function(blob){fichier("bilan-marketing-"+mois+".pdf",blob);}).catch(function(e){dire("PDF impossible : "+(self.ACRB_DS?ACRB_DS.h(e):e.message),1);});});}
function clic(e){var b=e.target.closest("[data-a]");if(!b||b.tagName!=="BUTTON")return;var a=b.dataset.a,id=+b.dataset.id;
  var dp=id&&D.brouillons.depeches.filter(function(d){return d.id===id;})[0];
  if(a==="on_agenda"||a==="on_nouv"){onglet=a==="on_nouv"?"nouv":"agenda";msg="";dessiner();}
  else if(a==="tout"){tout=!tout;dessiner();}
  else if(a==="commencer"||a==="rouvrir")appel("acrb_mkt_tache",{p_id:id,p_etat:a==="commencer"?"en_cours":"a_faire"},a==="commencer"?"Tâche commencée.":"Tâche rouverte.");
  else if(a==="fait"){var l=b.closest(".l");if(l.querySelector(".f"))return;l.insertAdjacentHTML("beforeend",'<form class="f"><input name="p" placeholder="Lien ou ce qui a été fait" aria-label="Preuve"><div><button type="submit" class="b p" data-aide="Enregistre la preuve et marque la tâche faite">Enregistrer comme faite</button></div></form>');
    var f=l.querySelector(".f");f.p.focus();f.onsubmit=function(ev){ev.preventDefault();appel("acrb_mkt_tache",{p_id:id,p_etat:"fait",p_preuve:f.p.value},"Tâche faite.");};}
  else if(a==="activer"||a==="maj"){b.disabled=true;appel("acrb_mkt_activer",{p_contrat:id,p_actif:true},"Tâches créées à partir du contrat et des journées commerçantes.");}
  else if(a==="desactiver"){if(confirm("Arrêter les tâches ouvertes de ce contrat ?"))appel("acrb_mkt_activer",{p_contrat:id,p_actif:false},"Contrat retiré des tâches.");}
  else if(a==="dp_edit"&&dp){var F=$("mk_dp");F.querySelector("[name=id]").value=dp.id;F.titre.value=dp.titre;F.corps.value=dp.corps;F.titre.focus();}
  else if(a==="dp_copie"&&dp){var t=dp.titre+"\n\n"+dp.corps;if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){b.textContent="Copié";},function(){prompt("Copiez ce texte :",t);});else prompt("Copiez ce texte :",t);}
  else if(a==="dp_archive")appel("acrb_mkt_depeche",{p:{id:id,archive:true}},"Brouillon archivé.");
  else if(a==="ics")sb.rpc("acrb_agenda_export").then(function(x){if(x.error){dire((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),1);return;}fichier("agenda-acrb.ics",new Blob([x.data],{type:"text/calendar"}));});
  else if(a==="lien")sb.rpc("acrb_agenda_lien",{p_retirer:false}).then(function(x){var z=$("mk_lien");if(x.error){dire((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),1);return;}var u=String(sb.supabaseUrl).replace(/\/$/,"")+"/functions/v1/acrb-agenda?j="+x.data;
    z.innerHTML='<label><small>Votre lien personnel (ne le transmettez pas), à ajouter dans votre agenda par « S’abonner à partir d’une URL » :</small><input readonly aria-label="Lien d’abonnement" value="'+esc(u)+'"></label>';z.querySelector("input").select();});
  else if(a==="lien_off")appel("acrb_agenda_lien",{p_retirer:true},"Lien d’abonnement coupé.");
  else if(a==="bilan")bilan($("mk_mois").value||D.aujourdhui.slice(0,7));}
window.MARKETING={pret:1,init:function(_sb){sb=_sb;if(!$("mk_css")){var s=document.createElement("style");s.id="mk_css";s.textContent=CSS;document.head.appendChild(s);}
  var c=$("c_mkt");if(c)c.hidden=false;var z=$("mk_box");if(z)z.onclick=clic;msg="";charger();}};
})();
