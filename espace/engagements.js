/* Demande 142, lot E1 — Conseil › Engagements de dépense : un dossier par dépense, suivi comme une commande (10 étapes, un seul bouton).
   Toutes les règles sont dans la base (engagements.sql) ; cette page affiche, transmet et dit ce qui bloque. */
(function(){
var sb=null, data=null, panneau={}, avis={}, neuf=false;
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
'#eg_box select{overflow:hidden;text-overflow:ellipsis}#eg_box input,#eg_box select,#eg_box textarea{display:block;width:100%;box-sizing:border-box;min-width:0;padding:9px 10px;border:1px solid #c6ccd6;font:16px "Source Sans 3",sans-serif;background:#fff;min-height:42px}'+
'#eg_box ul.eg_p{margin:8px 0 0;padding-left:18px;font-size:14px}#eg_box details{margin-top:8px;font-size:13.5px}#eg_box summary{cursor:pointer;font-weight:700;padding:6px 0}'+
'@media(max-width:700px){#eg_box ol.eg_fil{grid-template-columns:repeat(5,minmax(0,1fr))}#eg_box .eg{padding:12px 10px}#eg_box .eg_now .btn{display:block;width:100%;text-align:center}}';

function charger(){
  return sb.rpc("acrb_engagements_liste").then(function(x){
    if(x.error){etat("Chargement impossible : "+x.error.message,"bad");return;}
    data=x.data||{};rendre();
  });
}
function etat(t,c){var e=$("eg_state");if(e){e.textContent=t||"";e.className="soon"+(c?" "+c:"");}}

function formNeuf(){
  return '<form id="eg_new"><label>Ce qui doit être commandé<input name="objet" required maxlength="200" placeholder="ex. : Communication 2027"></label>'+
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

function bouton(e,b){
  var a=b?b.action:"avancer", p=panneau[e.id], id=' data-id="'+e.id+'"';
  if(p)return "";
  var B=function(act,txt,t){return '<button type="button" class="btn" data-act="'+act+'"'+id+aide(t)+'>'+esc(txt)+'</button>';};
  if(a==="lier_point")return B(a,e.voie==="ag"?"Lier le point de l’assemblée":"Lier le point du conseil","Choisir le point de réunion qui vote ce budget.");
  if(a==="lier_vote")return B(a,"Lier le vote","Choisir le vote du conseil qui départage les offres.");
  if(a==="lier_contrat")return B(a,"Lier le contrat","Rattacher le contrat de cette dépense.");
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
  if(p==="lier_contrat")return '<form data-f="contrat"'+id+'><label>Numéro du contrat<input name="v" type="number" min="1" required></label>'+envoi("Lier le contrat","Rattache ce contrat au dossier.")+'</form>'+ferme;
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
      bouton(e,b)+form(e)+'<div>'+autres(e,b)+'</div></div>';
  }
  var v2=e.enveloppe;
  if(v2&&v2.votee!=null)h+='<p class="eg_m"><b>Enveloppe votée : '+esc(eur(v2.votee))+'</b>'+(v2.retenue!=null?' · offre retenue : '+esc(eur(v2.retenue))+' · reste : '+esc(eur(v2.votee-v2.retenue)):'')+'</p>';
  h+=interets(e);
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
    if(x.error){dire(id,"Non enregistré : "+x.error.message);rendre();return;}
    delete panneau[id];dire(id,"Enregistré.","ok");return charger();});
}

function clic(ev){
  var i=ev.target.closest("[data-i]");if(i){panneau["i"+i.dataset.i]=!panneau["i"+i.dataset.i];return;}
  var j=ev.target.closest("[data-j]");if(j){panneau["j"+j.dataset.j]=!panneau["j"+j.dataset.j];return;}
  if(ev.target.closest("#eg_plus")){neuf=!neuf;rendre();return;}
  var d=ev.target.closest("[data-doc]");
  if(d){sb.storage.from("acrb-actes").createSignedUrl(d.dataset.doc,900).then(function(r){if(r.error){etat("Document inaccessible : "+r.error.message,"bad");return;}window.open(r.data.signedUrl,"_blank","noopener");});return;}
  var t=ev.target.closest("[data-act]");if(!t)return;var id=+t.dataset.id,a=t.dataset.act;
  delete avis[id];
  if(a==="fermer"){delete panneau[id];rendre();return;}
  if(a==="voir_reunion"){location.hash="#/conseil/reunions";return;}
  if(a==="voir_vote"){location.hash="#/conseil/votes";return;}
  if(a==="creer_vote"){t.disabled=true;sb.rpc("acrb_engagement_vote_creer",{p_id:id}).then(function(x){if(x.error)dire(id,"Refusé : "+x.error.message);else dire(id,"Vote V"+x.data+" ouvert : ajoutez les offres dans « Votes ».","ok");return charger();});return;}
  if(a==="avancer"){t.disabled=true;sb.rpc("acrb_engagement_avancer",{p_id:id}).then(function(x){
      if(x.error)dire(id,"Refusé : "+x.error.message);else if(x.data&&x.data.ok===false)dire(id,x.data.message);else dire(id,x.data&&x.data.statut==="clos"?"Dossier clos.":"Étape franchie.","ok");
      return charger();});return;}
  if(a==="annuler"){var m=window.prompt("Annuler ce dossier ? Indiquez le motif :");if(m===null)return;
    sb.rpc("acrb_engagement_annuler",{p_id:id,p_motif:m}).then(function(x){if(x.error){dire(id,"Refusé : "+x.error.message);rendre();return;}charger();});return;}
  panneau[id]=a;rendre();
}

function soumettre(ev){
  ev.preventDefault();var f=ev.target,el=f.elements,b=f.querySelector('[type="submit"]');
  if(f.id==="eg_new"){
    var m=num(el.montant.value);if(m===null||m<=0){etat("Montant non reconnu.","bad");return;}
    b.disabled=true;sb.rpc("acrb_engagement_creer",{p:{objet:el.objet.value,pourquoi:el.pourquoi.value,montant_estime_tvac:String(m),duree_mois:el.duree.value}}).then(function(x){
      if(x.error){b.disabled=false;etat("Non créé : "+x.error.message,"bad");return;}neuf=false;return charger();});return;
  }
  var id=+f.dataset.id,k=f.dataset.f;b.disabled=true;
  if(k==="delegue")return void sb.rpc("acrb_engagement_delegue_designer",{p_email:el.mail.value,p_point:JSON.parse(el.v.value)}).then(function(x){if(x.error){b.disabled=false;etat("Non enregistré : "+x.error.message,"bad");return;}return charger();});
  if(k==="interet")return void sb.rpc("acrb_engagement_interet",{p_id:id,p_ca_id:+el.v.value,p_motif:el.motif.value}).then(function(x){if(x.error)dire(id,"Refusé : "+x.error.message);else dire(id,"Administrateur écarté du vote.","ok");return charger();});
  if(k==="reunion_point")return void lier(id,k,JSON.parse(el.v.value));
  if(k==="scrutin")return void lier(id,k,{scrutin_id:+el.v.value});
  if(k==="contrat")return void lier(id,k,{contrat_id:+el.v.value});
  var file=el.f.files[0],v={type:el.genre.value,nom:el.nom.value.trim(),lien:el.lien.value.trim()||null};
  if(!file&&!v.lien){b.disabled=false;dire(id,"Joignez un fichier ou un lien.");var s=f.parentNode.querySelector(".eg_msg");if(!s){s=document.createElement("p");s.className="eg_msg";f.parentNode.insertBefore(s,f);}s.textContent="Joignez un fichier ou un lien.";return;}
  if(!file)return void lier(id,"piece",v);
  if(file.size>15*1024*1024){b.disabled=false;dire(id,"Fichier trop lourd (15 Mo au plus).");rendre();return;}
  var ext=(file.name.split(".").pop()||"pdf").toLowerCase().replace(/[^a-z0-9]/g,""),path="engagements/"+id+"/"+Date.now()+"-"+v.type+"."+ext;
  sb.storage.from("acrb-actes").upload(path,file,{contentType:file.type||"application/octet-stream"}).then(function(r){
    if(r.error){dire(id,"Envoi du document impossible : "+r.error.message);rendre();return;}v.chemin=path;v.lien=null;return lier(id,"piece",v);});
}

function saisie(ev){
  var f=ev.target.closest("#eg_new");if(!f)return;var m=num(f.elements.montant.value),d=+f.elements.duree.value||1,z=$("eg_voie");
  z.textContent=m===null?"Indiquez le montant : la voie d’approbation se calcule toute seule.":"Voie : "+voieDe(m,d).t;
}

window.ENGAGEMENTS={init:function(client){
  var box=$("eg_box");if(!box)return;sb=client;
  if(!box.dataset.pret){box.dataset.pret="1";var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
    box.addEventListener("click",clic);box.addEventListener("submit",soumettre);box.addEventListener("input",saisie);
    window.addEventListener("hashchange",function(){if(/conseil\/engagements/.test(location.hash))charger();});}
  charger();
}};
})();
