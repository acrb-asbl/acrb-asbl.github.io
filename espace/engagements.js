/* Demande 142, lot E1 — Conseil › Engagements de dépense : un dossier par dépense, suivi comme une commande (10 étapes, un seul bouton).
   Toutes les règles sont dans la base (engagements.sql) ; cette page affiche, transmet et dit ce qui bloque. */
(function(){
var sb=null, data=null, panneau={}, avis={}, contrats={}, liens={}, suivis={}, neuf=false;
var ETAPES=["Besoin","Budget voté","Cahier des charges","Appel d’offres","Choix","Contrat","Signature","Tâches","Paiements","Bilan"];
var GENRES={choix_delegue:"Choix motivé du délégué",pv_signe:"PV signé",cahier:"Cahier des charges",motif_offres:"Motif écrit (moins de trois offres)",contrat_projet:"Projet de contrat",contrat_signe:"Contrat signé",bilan:"Bilan",autre:"Autre pièce"};
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function eur(n){return n==null||n===""?"":Number(n).toLocaleString("fr-BE",{minimumFractionDigits:2,maximumFractionDigits:2})+" €";}
function dt(s){return s?new Date(s).toLocaleDateString("fr-BE"):"";}
function num(v){v=String(v||"").replace(/[\s€]/g,"").replace(",",".");return /^\d+(\.\d+)?$/.test(v)?+v:null;}
function aide(t){return ' data-aide="'+esc(t)+'" title="'+esc(t)+'"';}
function voieDe(m,d){
  if(m>12500)return {k:"ag",t:"Assemblée générale aux deux tiers (statuts, art. 15 : dépense de plus de 12 500 €)."};
  if(m<=250*d)return {k:"conseil",t:"Conseil d’administration (statuts, art. 21). Moins de 250 € par mois : la délégation n’est pas encore ouverte, aucun délégué n’est désigné."};
  return {k:"conseil",t:"Conseil d’administration (statuts, art. 21) : jusqu’à 12 500 € sur toute la durée."};
}
var CSS='#eg_box .eg{border:1px solid var(--line,#dfe3ea);border-top:4px solid var(--navy,#14233c);padding:14px;margin:14px 0 0;background:#fff;min-width:0;overflow-wrap:anywhere}'+
'#eg_box .eg.fini{border-top-color:#8a93a5;opacity:.85}#eg_box h3{margin:0;font:800 16px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}'+
'#eg_box .eg_m{font-size:13.5px;color:var(--muted,#5f6675);margin:4px 0 0}'+
'#eg_box ol.eg_fil{list-style:none;display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:8px 2px;margin:12px 0;padding:0}'+
'#eg_box .eg_fil li{text-align:center;font-size:11.5px;line-height:1.2;color:var(--muted,#5f6675);min-width:0}'+
'#eg_box .eg_fil i{display:flex;align-items:center;justify-content:center;width:28px;height:28px;margin:0 auto 4px;border-radius:50%;border:2px solid #c6ccd6;font:700 13px "Libre Franklin",Arial,sans-serif;font-style:normal;background:#fff}'+
'#eg_box .eg_fil li.ok i{background:#1f7a3d;border-color:#1f7a3d;color:#fff}#eg_box .eg_fil li.ici{color:#111;font-weight:700}#eg_box .eg_fil li.ici i{border-color:var(--navy,#14233c);background:var(--navy,#14233c);color:#fff}'+
'#eg_box .eg_fil li.ko i{background:#b3261e;border-color:#b3261e;color:#fff}'+
'#eg_box .eg_now{background:#f7f8fa;border:1px solid var(--line,#dfe3ea);padding:12px}#eg_box .eg_now b.t{display:block;font:800 14.5px "Libre Franklin",Arial,sans-serif;margin-bottom:4px}'+
'#eg_box .eg_bl{margin:0;color:#8a2a1d}#eg_box .eg_libre{margin:0;color:#1f7a3d}#eg_box .eg_msg{margin:8px 0 0;font-weight:700;color:#8a2a1d}#eg_box .eg_msg.ok{color:#1f7a3d}'+
'#eg_box .eg_now .btn{margin-top:10px}#eg_box .lk{background:none;border:0;padding:8px 0;margin-right:14px;color:var(--navy,#14233c);text-decoration:underline;font:600 14px "Source Sans 3",sans-serif;cursor:pointer;min-height:36px;text-align:left}#eg_box .lk.d{color:var(--brick,#b23a2b)}'+
'#eg_box form{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;max-width:620px;margin:10px 0 0}#eg_box label{display:block;font-size:13.5px;font-weight:600;min-width:0;overflow:hidden}'+
'#eg_box ul.eg_p li{margin-bottom:12px}#eg_box select{overflow:hidden;text-overflow:ellipsis}#eg_box input,#eg_box select,#eg_box textarea{display:block;width:100%;box-sizing:border-box;min-width:0;padding:9px 10px;border:1px solid #c6ccd6;font:16px "Source Sans 3",sans-serif;background:#fff;min-height:42px}'+
'#eg_box ul.eg_p{margin:8px 0 0;padding-left:18px;font-size:14px}#eg_box details{margin-top:8px;font-size:13.5px}#eg_box summary{cursor:pointer;font-weight:700;padding:6px 0}'+
'@media(max-width:700px){#eg_box ol.eg_fil{grid-template-columns:repeat(5,minmax(0,1fr))}#eg_box .eg{padding:12px 10px}#eg_box .eg_now .btn{display:block;width:100%;text-align:center}}';

function charger(){
  return sb.rpc("acrb_engagements_liste").then(function(x){
    if(x.error){etat("Chargement impossible : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),"bad");return;}
    data=x.data||{};rendre();
  });
}
function etat(t,c){var e=$("eg_state");if(e){e.textContent=t||"";e.className="soon"+(c?" "+c:"");}}


/* Modèles de dépense (Karim, 26/12/2026, demande 152) : choisir le type de dépense remplit le formulaire, puis le projet de contrat.
   Montants : seulement ceux déjà décidés ou chiffrés ; sinon le champ reste vide, à compléter. */
var MODELES={
  parking:{nom:"Parking offert (Interparking)",objet:"Parking offert : essai de trois mois",
    pourquoi:"Faire venir plus de clients dans la rue de Brabant en offrant le parking, à frais partagés : le commerçant en règle de cotisation paie sa part, Interparking accorde une remise, l’ACRB participe à 1 € par bon (50 € par établissement et par an, 60 € si la cotisation est payée avant le 31/01 ; jamais plus de 25 % des cotisations encaissées). Ratio arrêté par Fable 5.2 le 26/12/2026.",
    montant:2400,duree:3,prestataire:"Interparking",
    mission:"Fournir aux commerçants membres de l’ACRB en règle de cotisation des bons de parking numérotés (1 heure) valables au parking Interparking Brabant – Gare du Nord, rue de Quatrecht 38, au prix convenu de 2,50 € TVAC au lieu de 3,60 €.",
    cahier:"1. Contrat négocié entre l’ACRB et Interparking ; Interparking facture chaque commerçant membre EN DIRECT, pour sa part (1,50 € par bon), et l’ACRB pour sa participation (1,00 € par bon).\n2. Le commerçant paie Interparking AVANT l’octroi des bons : Interparking note « Paiement reçu » dans son écran, les numéros deviennent alors remettables.\n3. Participation de l’ACRB : 1 € par bon, 50 € au plus par unité d’établissement et par an (60 € si la cotisation de l’année est payée avant le 31/01/2027), 20 bons par établissement et par mois ; au-delà, le commerçant achète au prix convenu sans participation.\n4. Plafonds de l’ACRB : 2 400 € pour l’essai, 10 000 € pour l’année, jamais plus de 25 % des cotisations encaissées de l’année.\n5. Bons numérotés, liés au commerce, valables 1 heure au parking de la rue de Quatrecht ; rapport mensuel des numéros utilisés, par commerce.\n6. À négocier : facturation de la participation de l’ACRB sur les seuls bons utilisés.\n7. Jour « 2 heures » : le jour le plus creux de la semaine, la seconde heure offerte par Interparking, sans coût pour l’ACRB.\n8. Aucune donnée de client transmise ; Interparking reçoit seulement le nom du commerce, sa société et l’adresse de facturation.\n9. Conflit d’intérêts : Interparking, administrateur, ne délibère pas et ne vote pas sur cette convention (CSA, art. 9:8) ; c’est acté au procès-verbal.\n10. Règle d’arrêt : pas de reconduction si moins de 50 % des bons remis sont utilisés, ou si moins de 12 cotisations nouvelles sont payées pendant l’essai.",
    livrables:[["Rapport du mois 1 : bons vendus, remis, utilisés, par commerce",1,800],["Rapport du mois 2",2,800],["Rapport du mois 3 et bilan de l’essai",3,800]]},
  communication:{nom:"Agence de communication",objet:"Communication 2027",
    pourquoi:"Faire connaître la rue de Brabant et ses commerces (réseaux, affichage, presse, site), avec des résultats mesurés chaque mois. Seuil de 12 500 € compté TVA comprise sur toute la durée, publicité comprise (statuts, art. 15).",
    duree:12,
    mission:"Concevoir et mener la communication de l’ACRB pour l’année : plan, contenus, campagnes, suivi des résultats.",
    cahier:"1. Plan de communication annuel validé par le conseil.\n2. Contenus en français et en néerlandais.\n3. Indicateurs mensuels : portée, visites du site, nouveaux commerces inscrits.\n4. Aucun nom de société privée d’administrateur dans les contenus.\n5. Propriété des contenus cédée à l’ACRB.\n6. Paiement par livrable accepté.",
    livrables:[["Plan de communication",1,""],["Campagne de printemps",4,""],["Bilan de l’année",12,""]]},
  evenement:{nom:"Journée commerçante ou événement",objet:"Journée commerçante",
    pourquoi:"Animer la rue et attirer des visiteurs un jour donné, au bénéfice de tous les commerces membres.",duree:2,
    mission:"Organiser l’événement : autorisations, matériel, animation, sécurité, communication.",
    cahier:"1. Autorisation de la commune et plan de sécurité.\n2. Matériel (tentes, barrières, électricité).\n3. Animation et programme.\n4. Assurance responsabilité civile de l’événement.\n5. Nettoyage après l’événement.\n6. Bilan : fréquentation et retours des commerçants.",
    livrables:[["Autorisations obtenues",1,""],["Événement réalisé",2,""],["Bilan",2,""]]},
  impression:{nom:"Impression et affichage",objet:"Impression : affiches et dépliants",
    pourquoi:"Supports imprimés pour faire connaître une action de l’ACRB dans la rue.",duree:1,
    mission:"Imprimer et livrer les supports selon les fichiers fournis par l’ACRB.",
    cahier:"1. Quantités, formats et papier précisés au bon de commande.\n2. Épreuve à valider avant impression.\n3. Livraison au siège de l’ACRB.",
    livrables:[["Épreuve validée",1,""],["Livraison",1,""]]},
  numerique:{nom:"Services numériques (hébergement, SMS)",objet:"Services numériques de la plateforme",
    pourquoi:"Faire fonctionner la plateforme de l’ACRB : hébergement, base de données, envois de SMS de connexion.",duree:12,
    mission:"Fournir les services numériques nécessaires à la plateforme, à l’usage.",
    cahier:"1. Coût mensuel suivi dans « Demandes et coûts ».\n2. Données hébergées dans l’Union européenne quand c’est possible.\n3. Sauvegarde et sécurité.\n4. Résiliation possible chaque mois.",
    livrables:[["Premier trimestre de service",3,""],["Deuxième semestre",12,""]]}
};
function modele(cle){return MODELES[cle]||null;}
function modeleDeObjet(o){for(var k in MODELES)if(MODELES[k].objet===o)return MODELES[k];return null;}
function moisPlus(n){var d=new Date();d.setMonth(d.getMonth()+n);return d.toISOString().slice(0,10);}

function formNeuf(){
  return '<form id="eg_new"><label>Type de dépense<select name="modele"'+aide("Choisir un type remplit le formulaire, puis le projet de contrat ; tout reste modifiable.")+'><option value="">Autre (formulaire vide)</option>'+Object.keys(MODELES).map(function(k){return '<option value="'+k+'">'+esc(MODELES[k].nom)+'</option>';}).join("")+'</select></label><label>Ce qui doit être commandé<input name="objet" required maxlength="200" placeholder="ex. : Communication 2027"></label>'+
    '<label>Pourquoi<textarea name="pourquoi" rows="3" required placeholder="Le besoin auquel la dépense répond"></textarea></label>'+
    '<label>Montant estimé TVAC sur toute la durée (€)<input name="montant" inputmode="decimal" required></label>'+
    '<label>Durée (mois)<input name="duree" type="number" min="1" max="120" value="12" required></label>'+
    '<p class="eg_m" id="eg_voie" aria-live="polite">Indiquez le montant : la voie d’approbation se calcule toute seule.</p>'+
    '<button class="btn" type="submit"'+aide("Crée le dossier à l’étape 1. Rien n’est commandé ni envoyé.")+'>Créer le dossier</button></form>';
}

function rendre(){
  var box=$("eg_box");if(!box||!data)return;
  var L=data.engagements||[];
  box.innerHTML='<button type="button" class="btn'+(neuf?" o":"")+'" id="eg_plus"'+aide(neuf?"Ferme le formulaire sans rien créer.":"Ouvre un dossier pour une nouvelle dépense, avant toute commande.")+'>'+(neuf?"Fermer":"Nouvel engagement")+'</button>'+
    (neuf?formNeuf():"")+'<div class="soon" id="eg_state"></div>'+delegation()+
    (L.length?L.map(carte).join(""):'<p class="soon">Aucun engagement pour l’instant.</p>');
}

function delegation(){
  var d=data.delegue, P=(data.points||[]).filter(function(x){return x.type==="ca"&&x.signe&&x.adopte===true;});
  return '<details id="eg_del"><summary'+aide("Qui peut engager seul de petites dépenses, et jusqu’où.")+'>Délégation (250 € par mois) : '+(d?esc(d.email):"fermée")+'</summary>'+
    '<p class="eg_m">'+(d?"Désignée par "+esc(d.numero||"le conseil")+". Déjà engagé : "+esc(eur(data.charge_delegation))+" par mois sur 250,00 €. Le délégué rend compte au conseil suivant.":"Aucun délégué désigné : le conseil décide de toute dépense jusqu’à 12 500 €.")+'</p>'+
    (P.length?'<form data-f="delegue"><label>E-mail du délégué<input name="mail" type="email" required></label><label>Décision du conseil qui le désigne (PV signé)<select name="v" required><option value="">Choisir…</option>'+P.map(function(x){
      return '<option value="'+esc(JSON.stringify({reunion_id:x.reunion_id,point:x.point,titre:x.titre}))+'">'+esc(x.numero+" · "+x.titre)+'</option>';}).join("")+'</select></label><button class="btn o" type="submit"'+aide("Enregistre le délégué désigné par le conseil ; l’ancien s’arrête.")+'>Enregistrer le délégué</button></form>'
      :'<p class="eg_m">Pour désigner un délégué, il faut d’abord une décision du conseil, adoptée, au PV signé.</p>')+'</details>';
}

function interets(e){
  if(e.voie==="delegation")return "";
  var I=e.interesses||[], libres=(data.admins||[]).filter(function(a){return !I.some(function(x){return x.ca_id===a.id;});});
  if(!I.length&&e.statut!=="ouvert")return "";
  return '<details'+(panneau["i"+e.id]?" open":"")+'><summary data-i="'+e.id+'"'+aide("Administrateurs ayant un intérêt dans cette dépense : ils ne débattent pas et ne votent pas.")+'>Intérêts opposés (CSA 9:8) : '+(I.length?I.length+" écarté(s)":"aucun déclaré")+'</summary>'+
    '<ul class="eg_p">'+I.map(function(x){return '<li>'+esc(x.nom)+' : '+esc(x.motif)+' <b>(ni débat ni vote ; à noter au PV)</b></li>';}).join("")+'</ul>'+
    (e.statut==="ouvert"&&libres.length?'<form data-f="interet" data-id="'+e.id+'"><label>Administrateur intéressé<select name="v" required><option value="">Choisir…</option>'+libres.map(function(a){return '<option value="'+a.id+'">'+esc(a.nom)+'</option>';}).join("")+'</select></label><label>Nature de l’intérêt<input name="motif" required minlength="3" maxlength="500"></label><button class="btn o" type="submit"'+aide("Retire cet administrateur de la liste des votants de ce dossier.")+'>Écarter du vote</button></form>':'')+'</details>';
}

function contrat(e){
  var c=contrats[e.id], id=' data-id="'+e.id+'"';
  if(c===undefined)return '<p class="eg_m">Chargement du contrat…</p>';
  var L=function(act,txt,t,x){return '<button type="button" class="btn o" data-act="'+act+'"'+id+(x||"")+aide(t)+'>'+txt+'</button> ';};
  if(!c||c.statut==="annule"||c.statut==="brouillon"){
    var md=modeleDeObjet(e.objet);
    var v=c&&c.statut==="brouillon"?c:{prestataire:e.prestataire||(md&&md.prestataire)||"",montant_tvac:e.enveloppe&&e.enveloppe.retenue||e.montant_estime_tvac,mission:md?md.mission:"",cahier:md?md.cahier:"",
      livrables:md?md.livrables.map(function(l){return {titre:l[0],echeance:moisPlus(l[1]),montant:l[2]};}):[]};
    return '<form data-f="redige"'+id+'><label>Prestataire<input name="prestataire" required value="'+esc(v.prestataire)+'"></label><label>Numéro d’entreprise (BCE)<input name="bce" value="'+esc(v.prestataire_bce||"")+'"></label>'+
      '<label>Montant TVAC (€)<input name="montant" inputmode="decimal" required value="'+esc(v.montant_tvac)+'"></label><label>Mission<textarea name="mission" rows="3" required>'+esc(v.mission||"")+'</textarea></label><label>Cahier des charges<textarea name="cahier" rows="5" required>'+esc(v.cahier||"")+'</textarea></label>'+
      '<label>Feuille de route, un livrable par ligne : titre ; AAAA-MM-JJ ; montant<textarea name="livrables" rows="4" required placeholder="Plan de communication ; 2027-02-15 ; 1000">'+esc((v.livrables||[]).map(function(l){return l.titre+" ; "+l.echeance+" ; "+l.montant;}).join("\n"))+'</textarea></label>'+
      '<button class="btn" type="submit"'+aide("Enregistre le brouillon du contrat. Il reste modifiable jusqu’au premier lien de signature.")+'>Enregistrer le contrat</button></form>'+
      (c&&c.statut==="brouillon"?L("pdf","Voir le PDF","Télécharge le projet de contrat en PDF.")+L("lien_acrb","Lien de signature ACRB","Fige le texte et crée le lien personnel du signataire de l’ACRB.")+L("lien_prestataire","Lien de signature prestataire","Fige le texte et crée le lien personnel du prestataire."):"");
  }
  if(c.statut==="signe")return '<p class="eg_m"><b>Contrat CTR-'+c.id+' signé</b> · '+esc(c.prestataire)+' · '+esc(eur(c.montant_tvac))+'</p>'+L("pdf","Voir le PDF","Télécharge le contrat signé en PDF.")+suivi(e,c);
  var S=c.signatures||{};
  return '<p class="eg_m"><b>Contrat CTR-'+c.id+'</b> · '+esc(c.prestataire)+' · '+esc(eur(c.montant_tvac))+' · ACRB : '+(S.acrb?"signé par "+esc(S.acrb.nom):"à signer")+' · prestataire : '+(S.prestataire?"signé par "+esc(S.prestataire.nom):"à signer")+'</p>'+
    L("pdf","Voir le PDF","Télécharge le contrat en PDF.")+
    (c.statut==="a_signer"?(S.acrb?"":L("lien_acrb","Lien de signature ACRB","Crée un nouveau lien pour l’ACRB ; l’ancien s’éteint."))+(S.prestataire?"":L("lien_prestataire","Lien de signature prestataire","Crée un nouveau lien pour le prestataire ; l’ancien s’éteint."))+L("annuler_contrat","Annuler ce contrat","Éteint les liens ; un motif est demandé."):"")+
    (liens[e.id]?'<label>Lien à transmettre vous-même (rien n’est envoyé ; 14 jours, une seule signature)<input readonly value="'+esc(liens[e.id])+'" onfocus="this.select()"></label>':"");
}
function suivi(e,c){
  var s=suivis[e.id];if(!s)return '<p class="eg_m">Suivi des livrables indisponible pour l’instant.</p>';
  var id=' data-id="'+e.id+'"', sans=s.livrables.some(function(l){return !l.action_id;});
  return (sans?'<button type="button" class="btn" data-act="taches"'+id+aide("Crée une tâche au plan d’action pour chaque livrable, avec son échéance.")+'>Créer les tâches</button>':'<p class="eg_m">Les tâches sont au plan d’action.</p>')+
    '<ul class="eg_p">'+s.livrables.map(function(l){
      var h='<li><b>'+esc(l.titre)+'</b> · '+esc(dt(l.echeance))+' · '+esc(eur(l.montant))+' · '+(l.accepte_le?"accepté le "+esc(dt(l.accepte_le)):"à accepter")+' · facturé '+esc(eur(l.facture))+' · payé '+esc(eur(l.paye));
      if(!l.accepte_le)h+='<form data-f="accepter" data-id="'+e.id+'" data-i="'+l.index+'"><label>Ce qui a été reçu<input name="v" required minlength="3"></label><button class="btn o" type="submit"'+aide("Accepte ce livrable : sa facture pourra alors être rattachée.")+'>Accepter le livrable</button></form>';
      else if(+l.facture<+l.montant)h+=(s.factures.length?'<form data-f="facture" data-id="'+e.id+'" data-i="'+l.index+'"><label>Facture reçue<select name="v" required><option value="">Choisir…</option>'+s.factures.map(function(f){return '<option value="'+f.id+'">'+esc(f.nom)+'</option>';}).join("")+'</select></label><button class="btn o" type="submit"'+aide("Rattache la facture. La plateforme ne paie rien : le trésorier paie et la marque payée.")+'>Rattacher la facture</button></form>':'<p class="eg_m">Aucune facture reçue à rattacher (voir « Achats reçus par Peppol »).</p>');
      return h+'</li>';}).join("")+'</ul>';
}
function lignesBilan(e,s){
  var B=[{h:"Bilan de l’engagement de dépense"},{kv:[["Objet",e.objet],["Besoin",e.pourquoi],["Montant estimé",eur(e.montant_estime_tvac)],["Budget voté",e.enveloppe&&e.enveloppe.votee!=null?eur(e.enveloppe.votee):"—"],["Voie",e.voie==="ag"?"Assemblée générale":e.voie==="delegation"?"Délégation":"Conseil d’administration"]]}];
  if(s&&s.livrables.length)B.push({h2:"Livrables et paiements"},{table:{cols:["Livrable","Accepté le","Prévu","Payé"],w:[4,1.5,1.5,1.5],rows:s.livrables.map(function(l){return [l.titre,dt(l.accepte_le)||"—",eur(l.montant),eur(l.paye)];})}});
  if((e.interesses||[]).length)B.push({h2:"Intérêts opposés (CSA, art. 9:8)"},{p:e.interesses.map(function(x){return x.nom+" : "+x.motif;}).join(" ; ")});
  B.push({h2:"Journal du dossier"});(e.journal||[]).forEach(function(j){B.push({li:dt(j.le)+" · "+j.par+" · "+j.quoi+(j.detail?" : "+j.detail:"")});});
  return B;
}
function bilan(id,joindre){
  var e=data.engagements.filter(function(x){return x.id===id;})[0];
  var p=e.contrat_id?sb.rpc("acrb_contrat_suivi",{p_id:e.contrat_id}).then(function(x){return x.error?null:x.data;}):Promise.resolve(null);
  return p.then(function(s){return window.DOCACRB.pdf(lignesBilan(e,s),"Bilan "+e.objet,{date:"Bruxelles, "+dt(new Date())});}).then(function(blob){
    if(!joindre){var l=document.createElement("a");l.href=URL.createObjectURL(blob);l.download="bilan-"+id+".pdf";document.body.appendChild(l);l.click();l.remove();return;}
    var path="engagements/"+id+"/"+Date.now()+"-bilan.pdf";
    return sb.storage.from("acrb-actes").upload(path,blob,{contentType:"application/pdf"}).then(function(r){
      if(r.error){dire(id,"Envoi du bilan impossible : "+(self.ACRB_DS?ACRB_DS.h(r.error):r.error.message));rendre();return;}return lier(id,"piece",{type:"bilan",nom:"Bilan",chemin:path});});
  }).catch(function(x){dire(id,"Bilan impossible : "+x.message);rendre();});
}
function lireContrat(id){
  var e=data.engagements.filter(function(x){return x.id===id;})[0];
  if(!e.contrat_id){contrats[id]=null;rendre();return Promise.resolve();}
  return sb.rpc("acrb_contrat_lire",{p_id:e.contrat_id}).then(function(x){if(x.error){dire(id,"Contrat illisible : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));contrats[id]=null;rendre();return;}contrats[id]=x.data;
    if(!x.data||x.data.statut!=="signe"){rendre();return;}
    return sb.rpc("acrb_contrat_suivi",{p_id:e.contrat_id}).then(function(y){suivis[id]=y.error?null:y.data;rendre();});});
}

function bouton(e,b){
  var a=b?b.action:"avancer", p=panneau[e.id], id=' data-id="'+e.id+'"';
  if(p)return "";
  var B=function(act,txt,t){return '<button type="button" class="btn" data-act="'+act+'"'+id+aide(t)+'>'+esc(txt)+'</button>';};
  if(a==="lier_point")return B(a,e.voie==="ag"?"Lier le point de l’assemblée":"Lier le point du conseil","Choisir le point de réunion qui vote ce budget.");
  if(a==="lier_vote")return B(a,"Lier le vote","Choisir le vote du conseil qui départage les offres.");
  if(a==="contrat")return B(a,e.contrat_id?"Ouvrir le contrat":"Rédiger le contrat","Contrat, feuille de route et liens de signature. Rien n’est envoyé.");
  if(a.indexOf("piece:")===0)return B(a,"Joindre : "+GENRES[a.slice(6)],"Ajouter cette pièce au dossier (fichier ou lien).");
  if(a==="voir_reunion")return B(a,"Ouvrir les réunions","Aller aux réunions et PV pour compléter ou signer.");
  if(a==="voir_vote")return B(a,"Ouvrir les votes","Aller aux votes du conseil.");
  return B("avancer",e.etape===10?"Clore le dossier":"Passer à l’étape suivante","La base vérifie les règles avant d’avancer ; chaque passage est journalisé.");
}

function autres(e,b){
  if(e.statut!=="ouvert")return "";
  var a=b?b.action:"", id=' data-id="'+e.id+'"', h="";
  var L=function(act,txt,t,c){return '<button type="button" class="lk'+(c||"")+'" data-act="'+act+'"'+id+aide(t)+'>'+esc(txt)+'</button>';};
  if(a==="voir_reunion"&&b.etape===2)h+=L("lier_point","Lier un autre point","Remplacer le point lié.");
  if(a==="voir_vote")h+=L("lier_vote","Lier un autre vote","Remplacer le vote lié.");
  if(a==="lier_vote")h+=L("creer_vote","Ouvrir un nouveau vote pour ce dossier","Crée le vote des offres ; les administrateurs intéressés en sont exclus.");
  if(a==="piece:motif_offres")h+=L("voir_vote","Ajouter des offres au vote","Aller aux votes pour ajouter les offres reçues.");
  if(a==="piece:contrat_projet"||a==="lier_point")h+="";
  h+=L("piece:autre","Joindre une pièce","Ajouter un document au dossier.")+L("annuler","Annuler le dossier","Arrête le dossier. Un motif écrit est demandé ; rien n’est effacé."," d");
  return h;
}

function form(e){
  var p=panneau[e.id];if(!p)return "";
  var id=' data-id="'+e.id+'"', ferme='<button type="button" class="lk" data-act="fermer"'+id+aide("Ferme sans rien changer.")+'>Fermer</button>';
  var envoi=function(t,a){return '<button class="btn" type="submit"'+aide(a)+'>'+t+'</button>';};
  if(p==="lier_point"){
    var P=(data.points||[]).filter(function(x){return e.voie!=="ag"||x.type==="ago"||x.type==="age"||x.type==="ecrite_ag";});
    if(!P.length)return '<p class="eg_m">'+(e.voie==="ag"?"Aucune assemblée ne porte encore un point de dépense : ajoutez un point « Dépense de plus de 12 500 € » à l’ordre du jour.":"Aucune réunion ne porte encore un point d’engagement de dépense : ajoutez-le à l’ordre du jour ou ouvrez une décision écrite.")+'</p><button type="button" class="btn o" data-act="voir_reunion"'+id+aide("Aller aux réunions et PV.")+'>Ouvrir les réunions</button> '+ferme;
    return '<form data-f="reunion_point"'+id+'><label>Point qui vote le budget<select name="v" required><option value="">Choisir…</option>'+P.map(function(x){
      return '<option value="'+esc(JSON.stringify({reunion_id:x.reunion_id,point:x.point,titre:x.titre}))+'">'+esc(x.numero+" · "+dt(x.date)+" · "+(x.titre||"(sans titre)")+(x.montant!=null?" · "+eur(x.montant):"")+(x.signe?" · PV signé":" · PV non signé"))+'</option>';}).join("")+'</select></label>'+envoi("Lier ce point","Rattache ce point au dossier.")+'</form>'+ferme;
  }
  if(p==="lier_vote"){
    var S=data.scrutins||[];
    if(!S.length)return '<p class="eg_m">Aucun vote ouvert : créez-en un et ajoutez les offres reçues.</p><button type="button" class="btn o" data-act="voir_vote"'+id+aide("Aller aux votes du conseil.")+'>Ouvrir les votes</button> '+ferme;
    return '<form data-f="scrutin"'+id+'><label>Vote sur les offres<select name="v" required><option value="">Choisir…</option>'+S.map(function(s){
      return '<option value="'+s.id+'">'+esc("V"+s.id+" · "+s.titre+" · "+s.offres+" offre(s) · "+(s.statut==="adopte"?"adopté":"ouvert"))+'</option>';}).join("")+'</select></label>'+envoi("Lier ce vote","Rattache ce vote au dossier.")+'</form>'+ferme;
  }
  if(p==="contrat")return contrat(e)+ferme;
  var g=p.slice(6);
  return '<form data-f="piece"'+id+'><label>Genre<select name="genre">'+Object.keys(GENRES).map(function(k){return '<option value="'+k+'"'+(k===g?" selected":"")+'>'+esc(GENRES[k])+'</option>';}).join("")+'</select></label>'+
    '<label>Nom de la pièce<input name="nom" required maxlength="200" value="'+esc(g==="autre"?"":GENRES[g])+'"></label>'+
    '<label>Fichier (PDF ou photo)<input name="f" type="file" accept="application/pdf,image/*"></label>'+
    '<label>ou lien (https://…)<input name="lien" type="url" placeholder="https://"></label>'+envoi("Joindre au dossier","Ajoute la pièce ; elle reste au dossier.")+'</form>'+ferme;
}

function carte(e){
  var b=e.blocage, ouvert=e.statut==="ouvert", n=e.etape, koi=b?b.etape:0;
  var h='<article class="eg'+(ouvert?"":" fini")+'" id="eg_'+e.id+'"><h3>'+esc(e.objet)+(ouvert?"":' <span class="st out">'+(e.statut==="clos"?"Clos":"Annulé")+'</span>')+'</h3>'+
    '<p class="eg_m">'+esc(eur(e.montant_estime_tvac))+' TVAC sur '+e.duree_mois+' mois · '+(e.voie==="ag"?"voie : assemblée générale aux deux tiers (statuts, art. 15)":e.voie==="delegation"?"voie : délégation (250 € par mois au plus)":"voie : conseil d’administration")+' · porteur : '+esc(e.porteur_email||"non désigné")+'</p>'+
    '<p class="eg_m">'+esc(e.pourquoi)+'</p>'+
    '<ol class="eg_fil">'+ETAPES.map(function(t,i){var k=i+1,c=e.statut==="clos"||k<n?"ok":k===n&&ouvert?"ici":"";if(k===koi&&k<n)c="ko";
      return '<li class="'+c+'"'+(k===n&&ouvert?' aria-current="step"':"")+'><i>'+(c==="ok"?"✓":c==="ko"?"!":k)+'</i>'+esc(t)+'</li>';}).join("")+'</ol>';
  if(ouvert){
    h+='<div class="eg_now"><b class="t">Étape '+n+' sur 10 : '+esc(ETAPES[n-1])+'</b>'+
      (b?'<p class="eg_bl"><b>Ce qui bloque'+(koi<n?" (étape "+koi+" à refaire)":"")+' :</b> '+esc(b.quoi)+' <b>Doit agir :</b> '+esc(b.qui)+'.</p>':'<p class="eg_libre">Rien ne bloque : le dossier peut avancer.</p>')+
      (avis[e.id]?'<p class="eg_msg '+avis[e.id].c+'" role="status">'+esc(avis[e.id].t)+'</p>':'')+
      bouton(e,b)+(n===10&&b&&b.action==="piece:bilan"&&!panneau[e.id]?' <button type="button" class="btn o" data-act="bilan_joindre" data-id="'+e.id+'"'+aide("Fabrique le bilan en PDF (livrables, paiements, journal) et le joint au dossier.")+'>Produire et joindre le bilan</button>':'')+form(e)+'<div>'+autres(e,b)+'</div></div>';
  }
  var v2=e.enveloppe;
  if(v2&&v2.votee!=null)h+='<p class="eg_m"><b>Enveloppe votée : '+esc(eur(v2.votee))+'</b>'+(v2.retenue!=null?' · offre retenue : '+esc(eur(v2.retenue))+' · reste : '+esc(eur(v2.votee-v2.retenue)):'')+'</p>';
  h+=interets(e);
  if(e.statut!=="ouvert")h+='<button type="button" class="lk" data-act="bilan" data-id="'+e.id+'"'+aide("Télécharge le bilan du dossier en PDF.")+'>Bilan PDF</button>';
  if(e.contrat_id&&ouvert&&!(b&&b.action==="contrat"))h+='<button type="button" class="lk" data-act="contrat" data-id="'+e.id+'"'+aide("Ouvre le contrat et ses signatures.")+'>Voir le contrat</button>'+(panneau[e.id]==="contrat"&&!b?contrat(e):"");
  var liens=[];var p=e.etat_point,v=e.etat_vote;
  if(p&&p.existe)liens.push("Budget : "+p.numero+" — "+p.titre+(p.signe?" (PV signé"+(p.adopte===true?", adopté":p.adopte===false?", non adopté":"")+")":" (PV non signé)"));
  if(v)liens.push("Vote V"+v.id+" : "+v.titre+" ("+(v.statut==="adopte"?"adopté : "+(v.prestataire||"")+(v.a_ratifier?", à ratifier":""):v.statut==="annule"?"annulé":"ouvert, "+v.offres+" offre(s)")+")");
  if(liens.length)h+='<ul class="eg_p">'+liens.map(function(l){return '<li>'+esc(l)+'</li>';}).join("")+'</ul>';
  if((e.pieces||[]).length)h+='<ul class="eg_p">'+e.pieces.map(function(x){return '<li>'+esc(GENRES[x.type]||x.type)+' : '+(x.chemin?'<button type="button" class="lk" data-doc="'+esc(x.chemin)+'"'+aide("Ouvre le document (lien valable 15 minutes).")+'>'+esc(x.nom)+'</button>':'<a href="'+esc(x.lien)+'" target="_blank" rel="noopener"'+aide("Ouvre le lien dans un nouvel onglet.")+'>'+esc(x.nom)+'</a>')+' <span class="soon">('+esc(dt(x.le))+')</span></li>';}).join("")+'</ul>';
  h+='<details'+(panneau["j"+e.id]?" open":"")+'><summary data-j="'+e.id+'"'+aide("Montre qui a fait quoi, et quand, sur ce dossier.")+'>Journal du dossier</summary><ul class="eg_p">'+(e.journal||[]).slice().reverse().map(function(j){return '<li>'+esc(dt(j.le))+' · '+esc(j.par)+' · '+esc(j.quoi)+' (étape '+j.etape+')'+(j.detail?" : "+esc(j.detail):"")+'</li>';}).join("")+'</ul></details>';
  return h+'</article>';
}

function dire(id,t,c){avis[id]={t:t,c:c||""};}
function lier(id,type,v){
  return sb.rpc("acrb_engagement_lier",{p_id:id,p_type:type,p_valeur:v}).then(function(x){
    if(x.error){dire(id,"Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));rendre();return;}
    delete panneau[id];dire(id,"Enregistré.","ok");return charger();});
}

function clic(ev){
  var i=ev.target.closest("[data-i]");if(i){panneau["i"+i.dataset.i]=!panneau["i"+i.dataset.i];return;}
  var j=ev.target.closest("[data-j]");if(j){panneau["j"+j.dataset.j]=!panneau["j"+j.dataset.j];return;}
  if(ev.target.closest("#eg_plus")){neuf=!neuf;rendre();return;}
  var d=ev.target.closest("[data-doc]");
  if(d){sb.storage.from("acrb-actes").createSignedUrl(d.dataset.doc,900).then(function(r){if(r.error){etat("Document inaccessible : "+(self.ACRB_DS?ACRB_DS.h(r.error):r.error.message),"bad");return;}window.open(r.data.signedUrl,"_blank","noopener");});return;}
  var t=ev.target.closest("[data-act]");if(!t)return;var id=+t.dataset.id,a=t.dataset.act;
  delete avis[id];
  if(a==="fermer"){delete panneau[id];rendre();return;}
  if(a==="voir_reunion"){location.hash="#/conseil/reunions";return;}
  if(a==="voir_vote"){location.hash="#/conseil/votes";return;}
  if(a==="creer_vote"){t.disabled=true;sb.rpc("acrb_engagement_vote_creer",{p_id:id}).then(function(x){if(x.error)dire(id,"Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));else dire(id,"Vote V"+x.data+" ouvert : ajoutez les offres dans « Votes ».","ok");return charger();});return;}
  if(a==="avancer"){t.disabled=true;sb.rpc("acrb_engagement_avancer",{p_id:id}).then(function(x){
      if(x.error)dire(id,"Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));else if(x.data&&x.data.ok===false)dire(id,x.data.message);else dire(id,x.data&&x.data.statut==="clos"?"Dossier clos.":"Étape franchie.","ok");
      return charger();});return;}
  if(a==="annuler"){var m=window.prompt("Annuler ce dossier ? Indiquez le motif :");if(m===null)return;
    sb.rpc("acrb_engagement_annuler",{p_id:id,p_motif:m}).then(function(x){if(x.error){dire(id,"Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));rendre();return;}charger();});return;}
  if(a==="bilan"||a==="bilan_joindre"){bilan(id,a==="bilan_joindre");return;}
  if(a==="taches"){t.disabled=true;sb.rpc("acrb_contrat_taches",{p_id:contrats[id].id}).then(function(x){if(x.error)dire(id,"Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));else dire(id,x.data+" tâche(s) créée(s).","ok");return charger().then(function(){return lireContrat(id);});});return;}
  if(a==="pdf"){window.ENGPDF.contrat(Object.assign({numero:"CTR-"+contrats[id].id},contrats[id])).then(function(blob){var l=document.createElement("a");l.href=URL.createObjectURL(blob);l.download="CTR-"+contrats[id].id+".pdf";document.body.appendChild(l);l.click();l.remove();}).catch(function(x){etat("PDF impossible : "+x.message,"bad");});return;}
  if(a==="lien_acrb"||a==="lien_prestataire"){sb.rpc("acrb_contrat_lien",{p_id:contrats[id].id,p_partie:a.slice(5)}).then(function(x){
      if(x.error){dire(id,"Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));rendre();return;}liens[id]=new URL("contrat.html#token="+x.data,location.href.split("#")[0]).href;return charger().then(function(){return lireContrat(id);});});return;}
  if(a==="annuler_contrat"){var mo=window.prompt("Annuler ce contrat ? Indiquez le motif :");if(mo===null)return;
    sb.rpc("acrb_contrat_annuler",{p_id:contrats[id].id,p_motif:mo}).then(function(x){if(x.error){dire(id,"Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));rendre();return;}delete liens[id];return lireContrat(id);});return;}
  panneau[id]=a;rendre();if(a==="contrat")lireContrat(id);
}

function soumettre(ev){
  ev.preventDefault();var f=ev.target,el=f.elements,b=f.querySelector('[type="submit"]');
  if(f.id==="eg_new"){
    var m=num(el.montant.value);if(m===null||m<=0){etat("Montant non reconnu.","bad");return;}
    b.disabled=true;sb.rpc("acrb_engagement_creer",{p:{objet:el.objet.value,pourquoi:el.pourquoi.value,montant_estime_tvac:String(m),duree_mois:el.duree.value}}).then(function(x){
      if(x.error){b.disabled=false;etat("Non créé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),"bad");return;}neuf=false;return charger();});return;
  }
  var id=+f.dataset.id,k=f.dataset.f;b.disabled=true;
  if(k==="redige"){var liv=el.livrables.value.split("\n").filter(function(x){return x.trim();}).map(function(x){var q=x.split(";");return {titre:(q[0]||"").trim(),echeance:(q[1]||"").trim(),montant:String(num(q[2])===null?"":num(q[2]))};});
    return void sb.rpc("acrb_contrat_enregistrer",{p_engagement:id,p:{prestataire:el.prestataire.value,prestataire_bce:el.bce.value,montant_tvac:String(num(el.montant.value)),mission:el.mission.value,cahier:el.cahier.value,livrables:liv}}).then(function(x){
      if(x.error){b.disabled=false;var z=f.querySelector(".eg_err")||f.appendChild(document.createElement("p"));z.className="eg_msg eg_err";z.textContent="Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);return;}
      dire(id,"Brouillon du contrat enregistré.","ok");return charger().then(function(){return lireContrat(id);});});}
  if(k==="accepter"||k==="facture"){var args={p_id:contrats[id].id,p_index:+f.dataset.i};if(k==="accepter")args.p_commentaire=el.v.value;else args.p_achat=+el.v.value;
    return void sb.rpc("acrb_contrat_"+k,args).then(function(x){if(x.error)dire(id,"Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));else dire(id,k==="accepter"?"Livrable accepté.":"Facture rattachée.","ok");return charger().then(function(){return lireContrat(id);});});}
  if(k==="delegue")return void sb.rpc("acrb_engagement_delegue_designer",{p_email:el.mail.value,p_point:JSON.parse(el.v.value)}).then(function(x){if(x.error){b.disabled=false;etat("Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),"bad");return;}return charger();});
  if(k==="interet")return void sb.rpc("acrb_engagement_interet",{p_id:id,p_ca_id:+el.v.value,p_motif:el.motif.value}).then(function(x){if(x.error)dire(id,"Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));else dire(id,"Administrateur écarté du vote.","ok");return charger();});
  if(k==="reunion_point")return void lier(id,k,JSON.parse(el.v.value));
  if(k==="scrutin")return void lier(id,k,{scrutin_id:+el.v.value});
  if(k==="contrat")return void lier(id,k,{contrat_id:+el.v.value});
  var file=el.f.files[0],v={type:el.genre.value,nom:el.nom.value.trim(),lien:el.lien.value.trim()||null};
  if(!file&&!v.lien){b.disabled=false;dire(id,"Joignez un fichier ou un lien.");var s=f.parentNode.querySelector(".eg_msg");if(!s){s=document.createElement("p");s.className="eg_msg";f.parentNode.insertBefore(s,f);}s.textContent="Joignez un fichier ou un lien.";return;}
  if(!file)return void lier(id,"piece",v);
  if(file.size>15*1024*1024){b.disabled=false;dire(id,"Fichier trop lourd (15 Mo au plus).");rendre();return;}
  var ext=(file.name.split(".").pop()||"pdf").toLowerCase().replace(/[^a-z0-9]/g,""),path="engagements/"+id+"/"+Date.now()+"-"+v.type+"."+ext;
  sb.storage.from("acrb-actes").upload(path,file,{contentType:file.type||"application/octet-stream"}).then(function(r){
    if(r.error){dire(id,"Envoi du document impossible : "+(self.ACRB_DS?ACRB_DS.h(r.error):r.error.message));rendre();return;}v.chemin=path;v.lien=null;return lier(id,"piece",v);});
}

function saisie(ev){
  var f=ev.target.closest("#eg_new");if(!f)return;
  if(ev.target.name==="modele"){var md=modele(ev.target.value),el=f.elements;if(md){el.objet.value=md.objet;el.pourquoi.value=md.pourquoi;el.montant.value=md.montant?String(md.montant).replace(".",","):"";el.duree.value=md.duree||12;if(!md.montant)el.montant.focus();}}var m=num(f.elements.montant.value),d=+f.elements.duree.value||1,z=$("eg_voie");
  z.textContent=m===null?"Indiquez le montant : la voie d’approbation se calcule toute seule.":"Voie : "+voieDe(m,d).t;
}

window.ENGAGEMENTS={init:function(client){
  var box=$("eg_box");if(!box)return;sb=client;
  if(!box.dataset.pret){box.dataset.pret="1";var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
    box.addEventListener("click",clic);box.addEventListener("submit",soumettre);box.addEventListener("input",saisie);box.addEventListener("change",function(ev){if(ev.target.name==="modele")saisie(ev);});
    window.addEventListener("hashchange",function(){if(/conseil\/engagements/.test(location.hash))charger();});}
  charger();
}};
})();
