/* « Coffre de passation du conseil » (demande 155, mission B), Gestion › Association.
   Inventaire des comptes de l'association. Les secrets sont chiffrés ICI, dans le navigateur (WebCrypto : AES-GCM 256, clé PBKDF2
   SHA-256, 600 000 itérations, sel aléatoire par entrée) avec une phrase du conseil qui n'est jamais envoyée ni enregistrée.
   Clé et secrets affichés sont oubliés après 60 s, ou dès que la page est quittée. Droits vérifiés dans la base (bce/coffre.sql). */
(function(){
if(window.COFFRE)return;
var ITER=600000,DUREE=60,TEMOIN="ACRB-COFFRE-TEMOIN-1",LONGUEUR=12;
var sb=null,box=null,D=null,charge=false,msg="",ko=false,edit=null,filtre="",journal=null,changer=false;
var cle=null,fin=0,minuterie=null,saisie=null,aVider=false,affiches={};   /* cle : clé de base PBKDF2 non exportable ; affiches : secrets en clair à l'écran */
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function dc(s){var p=String(s||"").slice(0,10).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:"";}
/* ---------- chiffrement ---------- */
function b64(u){var s="",i;u=new Uint8Array(u);for(i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s);}
function bin(s){var b=atob(s),u=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
function base(phrase){return crypto.subtle.importKey("raw",new TextEncoder().encode(phrase.normalize("NFC")),"PBKDF2",false,["deriveKey"]);}
function deriver(k,sel,s_it,usage){return crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:sel,iterations:s_it},k,{name:"AES-GCM",length:256},false,[usage]);}
/* aad : identifiant de la fiche (le témoin : « temoin ») ; un chiffré déplacé sur une autre fiche ne se lit plus */
function lie(iv,aad){return {name:"AES-GCM",iv:iv,additionalData:new TextEncoder().encode(aad)};}
function chiffrer(k,texte,aad){var sel=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  return deriver(k,sel,ITER,"encrypt").then(function(a){return crypto.subtle.encrypt(lie(iv,aad),a,new TextEncoder().encode(texte));})
    .then(function(c){return {chiffre:b64(c),iv:b64(iv),sel:b64(sel),version:1,iter:ITER};});}
function dechiffrer(k,s,aad){return deriver(k,bin(s.sel),s.iter,"decrypt").then(function(a){return crypto.subtle.decrypt(lie(bin(s.iv),aad),a,bin(s.chiffre));})
  .then(function(t){return new TextDecoder().decode(t);});}
/* le texte est complété à un multiple de 256 : la taille du chiffré ne dit pas la longueur du mot de passe */
function paquet(m,n){var t=JSON.stringify({m:m,n:n});while(new TextEncoder().encode(t).length%256)t+=" ";return t;}
function verifier(phrase){return sb.rpc("acrb_coffre_temoin").then(function(x){if(x.error)throw new Error("Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));
  return base(phrase).then(function(k){return dechiffrer(k,x.data,"temoin").then(function(t){if(t!==TEMOIN)throw 0;return k;});}).catch(function(){throw new Error("Phrase incorrecte.");});});}
/* au moins 4 mots, ou 20 caractères */
function forte(p){var t=p.trim();return t.length>=LONGUEUR&&(t.length>=20||t.split(/\s+/).length>=4);}
var REGLE="La phrase doit compter au moins 4 mots ou 20 caractères.";
/* champ secret : texte masqué par CSS, pour que le navigateur ne propose pas d'enregistrer la phrase */
function masque(){var ok=window.CSS&&window.CSS.supports("-webkit-text-security","disc");return ' type="'+(ok?"text":"password")+'" class="cf_s" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-1p-ignore data-lpignore="true"';}
function garder(){var f=$("cf_form");if(f&&edit)f.querySelectorAll("[data-k]").forEach(function(x){edit[x.dataset.k]=x.value;});}
function effacerChamps(){clearTimeout(saisie);saisie=null;if(box)box.querySelectorAll("input.cf_s,textarea[data-s]").forEach(function(e){e.value="";});}
/* 60 s à partir de la première frappe dans un champ secret, coffre ouvert ou non */
function frappe(ev){if(saisie||!ev.target.matches("input.cf_s,textarea[data-s]"))return;saisie=setTimeout(function(){var plein=[].some.call(box.querySelectorAll("input.cf_s,textarea[data-s]"),function(e){return e.value;});effacerChamps();if(plein)dire("60 secondes écoulées : les champs secrets ont été vidés. Le reste de votre saisie est gardé.",1);},DUREE*1000);}
function verrouiller(dit){cle=null;fin=0;affiches={};clearInterval(minuterie);minuterie=null;
  if(box){box.querySelectorAll("[data-clair]").forEach(function(e){e.remove();});effacerChamps();}
  if(dit&&D){msg="Coffre reverrouillé : la phrase et les secrets affichés ont été effacés de la page.";ko=false;garder();rendre();}}
function ouvrir(k){verrouiller(false);cle=k;fin=Date.now()+DUREE*1000;
  minuterie=setInterval(function(){var r=Math.ceil((fin-Date.now())/1000),e=$("cf_reste");if(r<=0){verrouiller(true);return;}if(e)e.textContent=r;},500);}
/* ---------- affichage ---------- */
var CAT={banque:"Banque et paiements",informatique:"Informatique (site, base, domaine)",reseaux:"Réseaux sociaux",fournisseur:"Fournisseurs",administratif:"Administratif et comptable",autre:"Autres renseignements"};
var SUGG=[["Banque de l’association","banque"],["Base de données (Supabase)","informatique"],["GitHub (code et site)","informatique"],["Nom de domaine","informatique"],["Google (compte de l’association)","informatique"],["Facebook","reseaux"],["Instagram","reseaux"],["TikTok","reseaux"],["LinkedIn","reseaux"],["Google Business","reseaux"],["Metricool ou Buffer","reseaux"],["Interparking","fournisseur"],["Peppol","administratif"],["Comptable","administratif"],["BCE, e-guichet et Moniteur","administratif"],["SMS (Twilio)","fournisseur"]];
var CSS='#cf_box{display:grid;gap:12px;min-width:0;margin-top:10px}#cf_box>*{min-width:0}#cf_box h3{margin:8px 0 0;font:800 17px "Libre Franklin",Arial,sans-serif;color:#14233c}#cf_box small{display:block;color:#5f6675;font-size:13px}'+
'#cf_box .cf_b{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 12px;border:1px solid #14233c;background:#fff;color:#14233c;font:700 13.5px "Libre Franklin",Arial,sans-serif;cursor:pointer;max-width:100%}#cf_box .cf_b.p{background:#14233c;color:#fff}#cf_box .cf_b:disabled{opacity:.5;cursor:default}'+
'.cf_bs{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.cf_bs label{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.cf_v{border:1px solid #dfe3ea;border-left:6px solid #14233c;padding:12px 14px;display:grid;gap:8px}.cf_v.ouvert{border-left-color:#1f8a4c}.cf_al{border:1px solid #e4c36a;border-left:6px solid #c98a00;background:#fff8e8;padding:10px 14px;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}.cf_al>div{flex:1 1 240px;min-width:0}'+
'#cf_box input.cf_s{-webkit-text-security:disc}'+
'#cf_box input,#cf_box select,#cf_box textarea{min-width:0;max-width:100%;min-height:40px;padding:9px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff}'+
'.cf_f{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:10px}.cf_f label{display:grid;gap:4px;font-size:13.5px;color:#5f6675;min-width:0;align-content:start}.cf_f .w{grid-column:1/-1}'+
'.cf_g{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr))}.cf_e{border:1px solid #dfe3ea;border-top:3px solid #14233c;padding:12px;min-width:0;overflow-wrap:anywhere;display:grid;gap:6px;align-content:start}.cf_e b.s{font:800 16px "Libre Franklin",Arial,sans-serif;color:#14233c}.cf_e dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 10px;margin:0;font-size:14px}.cf_e dt{color:#5f6675}.cf_e dd{margin:0}'+
'.cf_c{background:#f6f7fa;border:1px dashed #14233c;padding:8px;font:15px/1.4 ui-monospace,monospace;white-space:pre-wrap;word-break:break-all;user-select:all}.cf_l{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;border-top:1px solid #eef0f4;padding:8px 0}.cf_l>div{flex:1 1 220px;min-width:0}.cf_l input{flex:1 1 160px}'+
'.cf_m{padding:10px 12px;background:#eef5ee;border:1px solid #9cc29c;color:#1f4d2b}.cf_m.ko{background:#fbeaea;border-color:#d9a0a0;color:#7d241a}#cf_box summary{cursor:pointer;font-weight:700;min-height:36px;padding:6px 0}';
function btn(a,t,aide,cls,extra){return '<button type="button" class="cf_b'+(cls?" "+cls:"")+'" data-cf="'+a+'" data-aide="'+esc(aide)+'"'+(extra||"")+'>'+t+'</button>';}
function champPhrase(id,libelle,aide){return '<label>'+libelle+'<input'+masque()+' id="'+id+'" data-aide="'+esc(aide||libelle)+'"></label>';}
function verrou(){
  if(!D.peut_gerer)return '<div class="cf_v"><b>Inventaire seul</b><small>Vous voyez quels comptes existent et qui les détient. Les mots de passe sont réservés à l’administrateur et au fondateur, qui connaissent la phrase du conseil.</small></div>';
  if(!D.phrase)return '<div class="cf_v"><b>Première étape : choisir la phrase du conseil</b><small>Au moins 4 mots ou 20 caractères, idéalement 4 ou 5 mots sans rapport entre eux. Elle n’est enregistrée nulle part : si elle est perdue, les mots de passe du coffre sont perdus. Transmettez-la de vive voix aux administrateurs, ou sur papier sous enveloppe.</small>'+
    '<form class="cf_f" id="cf_def">'+champPhrase("cf_p1","Phrase du conseil")+champPhrase("cf_p2","La même phrase, une seconde fois")+'<div class="w"><button type="submit" class="cf_b p" data-aide="Enregistre seulement un témoin chiffré, pas la phrase">Créer le coffre</button></div></form></div>';
  if(cle)return '<div class="cf_v ouvert"><b>Coffre déverrouillé · <span id="cf_reste">'+Math.max(0,Math.ceil((fin-Date.now())/1000))+'</span> s</b><div class="cf_bs">'+btn("verrouiller","Verrouiller maintenant","Efface la phrase et les secrets affichés","p")+'</div></div>';
  return '<div class="cf_v"><b>Coffre verrouillé</b><small>Phrase définie le '+dc(D.phrase.defini_le)+'. Elle est demandée à chaque ouverture et ne quitte pas votre appareil.</small><form class="cf_bs" id="cf_ouv">'+champPhrase("cf_p","Phrase du conseil")+'<button type="submit" class="cf_b p" data-aide="Ouvre le coffre pendant 60 secondes">Déverrouiller 60 s</button></form></div>';}
function ligneDe(l,v){return v?'<dt>'+l+'</dt><dd>'+esc(v)+'</dd>':"";}
function carte(e){
  var c=affiches[e.id];
  return '<article class="cf_e" data-e="'+e.id+'"><b class="s">'+esc(e.service)+'</b>'+(e.usage_quoi?'<div>'+esc(e.usage_quoi)+'</div>':"")+'<dl>'+
    ligneDe("Identifiant",e.identifiant)+ligneDe("Adresse",e.adresse_web)+ligneDe("Détenteur",[e.detenteur,e.detenteur_email].filter(Boolean).join(" · "))+ligneDe("Récupération",e.recuperation)+
    ligneDe("Double authentification",e.double_auth===true?"oui"+(e.appareil?" : "+e.appareil:""):e.double_auth===false?"non":"à vérifier")+ligneDe("Dernier changement",dc(e.change_le))+ligneDe("Procédure",e.procedure_note)+
    ligneDe("Secret",e.a_secret?"enregistré (chiffré) le "+dc(e.secret_le):"aucun")+'</dl>'+
    (c?'<div data-clair="1" class="cf_c">'+esc(c.m||"(pas de mot de passe)")+(c.n?"\n\n"+esc(c.n):"")+'</div>':"")+
    (D.peut_gerer?'<div class="cf_bs">'+(e.a_secret?btn("voir",c?"Masquer":"Afficher",c?"Retire le secret de l’écran":"Affiche le secret (coffre déverrouillé) ; la consultation est notée")+btn("copier","Copier le mot de passe","Copie le mot de passe (coffre déverrouillé) ; la consultation est notée"):"")+btn("modifier","Modifier","Modifie la fiche ou remplace le secret")+btn("archiver","Retirer","Retire la fiche de l’inventaire sans l’effacer")+'</div>':"")+'</article>';}
function formulaire(){
  var e=edit;if(!e)return "";
  function ch(l,k,t,extra){return '<label>'+l+'<input data-k="'+k+'" type="'+(t||"text")+'" value="'+esc(e[k]||"")+'" data-aide="'+esc(l)+'" autocomplete="off"'+(extra||"")+'></label>';}
  return '<div class="cf_v" id="cf_fiche"><b>'+(e.id?"Modifier : "+esc(e.service):"Nouvelle fiche")+'</b><form class="cf_f" id="cf_form" autocomplete="off">'+ch("Service","service","text",' required maxlength="120"')+
    '<label>Famille<select data-k="categorie" data-aide="Famille de la fiche">'+Object.keys(CAT).map(function(k){return '<option value="'+k+'"'+(e.categorie===k?" selected":"")+'>'+CAT[k]+'</option>';}).join("")+'</select></label>'+
    ch("À quoi il sert","usage_quoi")+ch("Identifiant (non secret)","identifiant")+ch("Adresse du site","adresse_web")+ch("Détenteur actuel","detenteur")+ch("Courriel du détenteur","detenteur_email","email")+ch("Adresse ou numéro de récupération","recuperation")+
    '<label>Double authentification<select data-k="double_auth" data-aide="Un second code est-il demandé à la connexion ?"><option value="">À vérifier</option><option value="true"'+(e.double_auth===true||e.double_auth==="true"?" selected":"")+'>Oui</option><option value="false"'+(e.double_auth===false||e.double_auth==="false"?" selected":"")+'>Non</option></select></label>'+
    ch("Sur quel appareil","appareil")+ch("Dernier changement du mot de passe","change_le","date")+
    '<label class="w">Note de procédure (visible par tout le conseil : aucun mot de passe ni code ici)<textarea data-k="procedure_note" rows="3" maxlength="2000" data-aide="Comment on s’en sert, qui appeler">'+esc(e.procedure_note||"")+'</textarea></label>'+
    (D.phrase?'<label>Mot de passe ou clé (chiffré avant l’envoi)'+'<input'+masque()+' data-s="m" maxlength="1000" data-aide="Laisser vide pour garder le secret actuel"></label>'+
      '<label class="w">Codes de secours, PIN, autres informations confidentielles (chiffrés avec le mot de passe)<textarea data-s="n" autocomplete="off" data-1p-ignore data-lpignore="true" rows="3" maxlength="4000" data-aide="Chiffré dans votre navigateur avant l’envoi"></textarea></label>'+
      champPhrase("cf_pf","Phrase du conseil (seulement si vous saisissez un secret)")+(e.a_secret?'<small class="w">Un champ laissé vide garde sa valeur actuelle.</small>':""):'<small class="w">Créez d’abord le coffre (phrase du conseil) pour enregistrer un secret.</small>')+
    '<div class="w cf_bs"><button type="submit" class="cf_b p" data-aide="Chiffre le secret ici, puis enregistre la fiche">Enregistrer</button>'+btn("fermer","Fermer","Ferme sans enregistrer")+'</div></form></div>';}
function passations(){
  var h="";
  if(D.departs.length&&D.peut_gerer)h+=D.departs.map(function(d){return '<div class="cf_al" data-depart="'+d.ca_id+'"><div><b>'+esc(d.nom)+' a quitté le conseil (registre des administrateurs)</b><small>Changez les mots de passe et la phrase du conseil.</small></div>'+btn("pas_auto","Démarrer la passation","Ouvre la liste de contrôle pour cette personne","p",' data-ca="'+d.ca_id+'" data-n="'+esc(d.nom)+'"')+'</div>';}).join("");
  h+=D.passations.map(function(p){
    var reste=p.lignes.filter(function(l){return !l.transmis_le||(l.a_secret&&!l.change_le);}).length,achanger=p.lignes.filter(function(l){return l.a_secret&&!l.change_le;}).length;
    return '<div class="cf_v" data-passation="'+p.id+'"><b>Passation : '+esc(p.sortant)+' · '+({demission:"démission",fin_de_mandat:"fin de mandat",autre:"départ"}[p.motif])+', ouverte le '+dc(p.ouverte_le)+'</b>'+
      (achanger||!p.phrase_changee?'<div class="cf_al"><div><b>Rappel</b><small>'+[achanger?achanger+" mot(s) de passe à changer depuis le départ":"",p.phrase_changee?"":"phrase du conseil à changer"].filter(Boolean).join(" ; ")+'.</small></div></div>':"")+
      p.lignes.map(function(l){return '<div class="cf_l" data-l="'+l.coffre_id+'"><div><b>'+esc(l.service)+'</b><small>'+(l.transmis_le?"Transmis à "+esc(l.transmis_a)+" le "+dc(l.transmis_le):"Pas encore transmis")+(l.a_secret?" · "+(l.change_le?"mot de passe changé le "+dc(l.change_le):"mot de passe à changer"):"")+'</small></div>'+
        (D.peut_gerer?(l.transmis_le?"":'<input data-a="'+l.coffre_id+'" placeholder="Transmis à…" aria-label="Transmis à" data-aide="Nom de la personne qui reprend">'+btn("transmis","Noter transmis","Note à qui et quand"))+(l.a_secret&&!l.change_le?btn("change","Noter le mot de passe changé","À toucher après avoir changé le mot de passe sur le site du service"):""):"")+'</div>';}).join("")+
      (D.peut_gerer?'<div class="cf_bs">'+btn("clore","Clore la passation","Possible quand tout est transmis, les mots de passe et la phrase changés, et les accès de la personne retirés"+(reste?" ("+reste+" fiche(s) restantes)":""),"p")+'</div>':"")+'</div>';}).join("");
  if(D.peut_gerer)h+='<details><summary data-aide="Ouvrir la liste de contrôle pour une démission ou une fin de mandat">Démarrer une passation</summary><form class="cf_f" id="cf_pas"><label>Qui quitte le conseil<input id="cf_qui" maxlength="120" required data-aide="Nom de la personne"></label><label>Motif<select id="cf_motif" data-aide="Motif du départ"><option value="fin_de_mandat">Fin de mandat</option><option value="demission">Démission</option><option value="autre">Autre</option></select></label><div class="w"><button type="submit" class="cf_b p" data-aide="Crée la liste de contrôle sur toutes les fiches">Démarrer la passation</button></div></form></details>';
  return h;}
function inventaire(){
  var l=D.entrees.filter(function(e){return !filtre||[e.service,e.usage_quoi,e.identifiant,e.detenteur,CAT[e.categorie]].join(" ").toLowerCase().indexOf(filtre)>=0;});
  var manque=SUGG.filter(function(s){var m=s[0].split(" ")[0].toLowerCase();return !D.entrees.some(function(e){return e.service.toLowerCase().indexOf(m)>=0;});});
  var h='<h3>Inventaire ('+D.entrees.length+')</h3><div class="cf_bs">'+(D.entrees.length>4?'<input id="cf_q" type="search" placeholder="Chercher un compte" aria-label="Chercher un compte" value="'+esc(filtre)+'" data-aide="Filtre les fiches">':"")+
    (D.peut_gerer?btn("nouveau","+ Ajouter une fiche","Ouvre une fiche vide","p"):"")+(D.entrees.length?btn("imprimer","Imprimer l’inventaire (sans secrets)","Liste à remettre au conseil, sans aucun mot de passe"):"")+'</div>';
  if(D.peut_gerer&&manque.length)h+='<details'+(D.entrees.length?"":" open")+'><summary data-aide="Les comptes habituels qui ne sont pas encore dans le coffre">Encore à inventorier ('+manque.length+')</summary><div class="cf_bs">'+manque.map(function(s){return btn("sugg","+ "+esc(s[0]),"Ouvre une fiche préremplie","",' data-n="'+esc(s[0])+'" data-c="'+s[1]+'"');}).join("")+'</div></details>';
  if(!l.length)h+='<p class="soon">'+(D.entrees.length?"Aucune fiche ne correspond.":"Le coffre est vide : ajoutez le premier compte de l’association.")+'</p>';
  Object.keys(CAT).forEach(function(k){var g=l.filter(function(e){return e.categorie===k;});if(g.length)h+='<h3>'+CAT[k]+'</h3><div class="cf_g">'+g.map(carte).join("")+'</div>';});
  return h;}
function reglages(){
  if(!D.peut_gerer||!D.phrase)return "";
  return '<details'+(changer?" open":"")+' id="cf_chg_d"><summary data-aide="Après un départ, ou si la phrase a été entendue">Changer la phrase du conseil</summary><form class="cf_f" id="cf_chg">'+champPhrase("cf_c0","Phrase actuelle")+champPhrase("cf_c1","Nouvelle phrase (4 mots ou 20 caractères)")+champPhrase("cf_c2","Nouvelle phrase, une seconde fois")+'<div class="w"><button type="submit" class="cf_b p" data-aide="Rechiffre tous les secrets avec la nouvelle phrase, d’un seul bloc">Changer la phrase</button></div></form></details>'+
    '<div class="cf_bs">'+btn("journal",journal?"Masquer le journal":"Voir le journal","Qui a consulté ou modifié quoi, et quand")+'</div>'+
    (journal?'<div>'+(journal.map(function(j){return '<div class="cf_l"><div><b>'+esc(j.operation)+(j.apres&&j.apres.service?" · "+esc(j.apres.service):"")+'</b><small>'+esc(j.qui_email||"?")+" · "+esc(new Date(j.quand).toLocaleString("fr-BE"))+'</small></div></div>';}).join("")||'<p class="soon">Rien de noté.</p>')+'</div>':"");}
function rendre(){
  if(!D)return;
  box.innerHTML=(msg?'<div class="cf_m'+(ko?" ko":"")+'" role="'+(ko?"alert":"status")+'">'+esc(msg)+'</div>':"")+verrou()+formulaire()+passations()+inventaire()+reglages();
  if(aVider)garderEtRendre();
  var f;
  if((f=$("cf_ouv")))f.onsubmit=function(e){e.preventDefault();var i=$("cf_p"),p=i.value;i.value="";dire("Vérification…");verifier(p).then(function(k){ouvrir(k);dire("Coffre ouvert pour 60 secondes.");},function(x){dire(x.message,1);});};
  if((f=$("cf_def")))f.onsubmit=function(e){e.preventDefault();var p=$("cf_p1").value,q=$("cf_p2").value;
    if(!forte(p))return dire(REGLE,1);if(p!==q)return dire("Les deux phrases ne sont pas identiques.",1);
    $("cf_p1").value=$("cf_p2").value="";base(p).then(function(k){return chiffrer(k,TEMOIN,"temoin");}).then(function(t){appel("acrb_coffre_phrase_definir",{p_temoin:t},"Coffre créé. La phrase n’est enregistrée nulle part : notez-la en lieu sûr.");},panne);};
  if((f=$("cf_form")))f.onsubmit=function(e){e.preventDefault();enregistrer(e.target);};
  if((f=$("cf_pas")))f.onsubmit=function(e){e.preventDefault();appel("acrb_coffre_passation_ouvrir",{p:{sortant:$("cf_qui").value,motif:$("cf_motif").value}},"Passation ouverte.");};
  if((f=$("cf_chg")))f.onsubmit=function(e){e.preventDefault();changerPhrase();};
  if((f=$("cf_q")))f.oninput=function(e){filtre=e.target.value.toLowerCase();rendre();var q=$("cf_q");q.focus();q.setSelectionRange(q.value.length,q.value.length);};}
/* le message seul est mis à jour : on ne perd pas ce que la personne est en train de taper */
function dire(t,mauvais){msg=t;ko=!!mauvais;var z=box.querySelector(".cf_m");if(!z){z=document.createElement("div");box.insertBefore(z,box.firstChild);}
  z.className="cf_m"+(ko?" ko":"");z.setAttribute("role",ko?"alert":"status");z.textContent=t;if(!mauvais&&t.indexOf("Coffre ouvert")===0){rendre();return;}z.scrollIntoView({block:"nearest"});}
function panne(e){dire("Chiffrement impossible sur cet appareil : "+(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e),1);}
function appel(fn,args,ok,apres){return sb.rpc(fn,args).then(function(x){if(x.error){dire("Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),1);return false;}if(apres)apres(x.data);msg=ok;ko=false;return charger().then(function(){return true;});});}
function enregistrer(f){
  var p={};f.querySelectorAll("[data-k]").forEach(function(x){p[x.dataset.k]=x.value;});if(edit.id)p.id=edit.id;
  var m=f.querySelector('[data-s="m"]'),n=f.querySelector('[data-s="n"]'),secret=m&&(m.value||n.value),ph=$("cf_pf");
  var fini=function(){edit=null;affiches={};};
  if(!secret)return appel("acrb_coffre_enregistrer",{p:p},"Fiche enregistrée.",fini);
  if(!ph.value)return dire("Tapez la phrase du conseil pour chiffrer ce secret.",1);
  var phrase=ph.value,mv=m.value,nv=n.value,fiche0=edit,numero=D.phrase.numero,k;ph.value="";dire("Chiffrement…");
  var rpc=function(f,a){return sb.rpc(f,a).then(function(x){if(x.error)throw new Error("Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return x.data;});};
  verifier(phrase).then(function(c){k=c;
    /* nouvelle fiche : d'abord enregistrée sans secret, car le chiffré est lié à son identifiant */
    if(p.id)return;
    return rpc("acrb_coffre_enregistrer",{p:p}).then(function(id){p.id=id;fiche0.id=id;});
  }).then(function(){
    if(!fiche0.a_secret)return {m:"",n:""};
    /* secret existant : on le déchiffre et on ne remplace que ce qui a été saisi */
    return rpc("acrb_coffre_secret",{p_id:+p.id,p_geste:"modification"}).then(function(y){p.ancien_iv=y.iv;return dechiffrer(k,y,"fiche:"+p.id).then(JSON.parse);});
  }).then(function(a){var neuf={m:mv||a.m||"",n:nv||a.n||""};
    p.mdp_change=neuf.m?neuf.m!==a.m:neuf.n!==a.n;
    return chiffrer(k,paquet(neuf.m,neuf.n),"fiche:"+p.id);
  }).then(function(s){p.secret=s;p.phrase_numero=numero;appel("acrb_coffre_enregistrer",{p:p},"Fiche enregistrée, secret chiffré avant l’envoi.",fini);})
  .catch(function(x){dire((x&&x.message)||"Secret actuel illisible : rien n’a été changé.",1);});}
function changerPhrase(){
  var a=$("cf_c0").value,b=$("cf_c1").value,c=$("cf_c2").value;changer=true;
  if(!forte(b))return dire(REGLE,1);
  if(b!==c)return dire("Les deux nouvelles phrases ne sont pas identiques.",1);
  if(a===b)return dire("La nouvelle phrase doit être différente.",1);
  $("cf_c0").value=$("cf_c1").value=$("cf_c2").value="";verrouiller(false);dire("Rechiffrement de tous les secrets, ne fermez pas la page…");
  var vieille,neuve,numero=D.phrase.numero,lus=[];
  verifier(a).then(function(k){vieille=k;return base(b);}).then(function(k){neuve=k;return sb.rpc("acrb_coffre_ids_secrets");}).then(function(x){
    if(x.error)throw x.error;
    return x.data.reduce(function(s,id){return s.then(function(){return sb.rpc("acrb_coffre_secret",{p_id:id,p_geste:"rechiffrement"}).then(function(y){if(y.error)throw y.error;
      return dechiffrer(vieille,y.data,"fiche:"+id).then(function(t){return chiffrer(neuve,t,"fiche:"+id);}).then(function(z){z.id=id;z.ancien_iv=y.data.iv;lus.push(z);});});});},Promise.resolve());
  }).then(function(){return chiffrer(neuve,TEMOIN,"temoin");}).then(function(t){
    appel("acrb_coffre_phrase_changer",{p_temoin:t,p_secrets:lus,p_numero:numero},"Phrase changée, "+lus.length+" secret(s) rechiffré(s). Transmettez la nouvelle phrase de vive voix.",function(){changer=false;});
  }).catch(function(x){dire((x&&x.message)||"Rien n’a été changé.",1);});}
function secretDe(e,geste){
  if(!cle){dire("Coffre verrouillé : tapez d’abord la phrase du conseil.",1);var p=$("cf_p");if(p){p.scrollIntoView({block:"center"});p.focus();}return Promise.resolve(null);}
  var k=cle;return sb.rpc("acrb_coffre_secret",{p_id:e,p_geste:geste}).then(function(x){if(x.error)throw x.error;return dechiffrer(k,x.data,"fiche:"+e);})
    .then(function(t){return cle===k?JSON.parse(t):null;}).catch(function(x){dire("Secret illisible : "+((x&&x.message)||"il a été chiffré avec une autre phrase"),1);return null;});}
function imprimer(){var w=window.open("","_blank");if(!w){dire("Votre navigateur a bloqué la fenêtre d’impression.",1);return;}
  w.document.write('<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Inventaire des comptes de l’ACRB</title><style>body{font:13px/1.4 Arial,sans-serif;color:#14233c;margin:16px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #c6ccd6;padding:4px 6px;text-align:left;vertical-align:top;overflow-wrap:anywhere}</style></head><body><h1>Inventaire des comptes de l’ACRB (sans aucun secret)</h1><table><tr><th>Service</th><th>Sert à</th><th>Identifiant</th><th>Détenteur</th><th>Récupération</th><th>Double auth.</th><th>Procédure</th></tr>'+
    D.entrees.map(function(e){return "<tr>"+[e.service,e.usage_quoi,e.identifiant,e.detenteur,e.recuperation,e.double_auth===true?"oui "+(e.appareil||""):e.double_auth===false?"non":"à vérifier",e.procedure_note].map(function(v){return "<td>"+esc(v||"")+"</td>";}).join("")+"</tr>";}).join("")+'</table></body></html>');
  w.document.close();w.focus();setTimeout(function(){try{w.print();}catch(e){}},300);}
/* le presse-papiers ne se vide que page au premier plan : sinon on recommence au retour, et on le dit */
function vider(){navigator.clipboard.writeText("").then(function(){if(!aVider)return;aVider=false;if(D)dire("Presse-papiers vidé.");var z=box.querySelector("[data-vider]");if(z)z.remove();},function(){aVider=true;if(D){garderEtRendre();}});}
function garderEtRendre(){if(box.querySelector("[data-vider]"))return;var z=document.createElement("div");z.className="cf_al";z.setAttribute("data-vider","1");z.innerHTML='<div><b>Videz le presse-papiers</b><small>Il contient peut-être encore un mot de passe.</small></div>'+btn("vider","Vider maintenant","Remplace le contenu du presse-papiers par du vide");box.insertBefore(z,box.firstChild);}
function copier(id){
  if(!cle)return secretDe(id,"copie");
  var mdp=secretDe(id,"copie").then(function(s){if(s&&s.m)return s.m;if(s)dire("Cette fiche n’a pas de mot de passe (seulement des notes confidentielles).",1);throw 0;});
  var ecrit;
  /* promesse remise tout de suite au presse-papiers : sur iPhone, la copie doit partir du toucher lui-même */
  if(window.ClipboardItem&&navigator.clipboard.write){try{ecrit=navigator.clipboard.write([new ClipboardItem({"text/plain":mdp.then(function(t){return new Blob([t],{type:"text/plain"});})})]);}catch(e){}}
  if(!ecrit)ecrit=mdp.then(function(t){return navigator.clipboard.writeText(t);});
  ecrit.then(function(){dire("Mot de passe copié. Le presse-papiers sera vidé dans 60 secondes ; sinon, videz-le.");setTimeout(function(){aVider=true;vider();},DUREE*1000);},
    function(){mdp.then(function(){dire("Copie refusée par le navigateur : utilisez « Afficher ».",1);},function(){});});}
function fiche(e){edit=e;msg="";rendre();var f=$("cf_fiche");if(f){f.scrollIntoView({block:"start"});f.querySelector('[data-k="service"]').focus({preventScroll:true});}}
function clic(ev){var b=ev.target.closest("[data-cf]");if(!b||b.disabled||!D)return;var a=b.dataset.cf,art=b.closest("[data-e]"),id=art?+art.dataset.e:0,e=D.entrees.filter(function(x){return x.id===id;})[0];
  var pas=b.closest("[data-passation]"),lig=b.closest("[data-l]");
  if(a==="verrouiller")verrouiller(true);
  else if(a==="voir"){if(affiches[id]){delete affiches[id];rendre();}else secretDe(id,"affichage").then(function(s){if(s){affiches[id]=s;msg="";rendre();}});}
  else if(a==="copier")copier(id);
  else if(a==="vider")vider();
  else if(a==="nouveau")fiche({categorie:"autre"});
  else if(a==="sugg")fiche({service:b.dataset.n,categorie:b.dataset.c});
  else if(a==="modifier"&&e)fiche(JSON.parse(JSON.stringify(e)));
  else if(a==="fermer"){edit=null;msg="";rendre();}
  else if(a==="archiver"){if(confirm("Retirer cette fiche de l’inventaire ?"))appel("acrb_coffre_archiver",{p_id:id},"Fiche retirée.");}
  else if(a==="imprimer")imprimer();
  else if(a==="pas_auto")appel("acrb_coffre_passation_ouvrir",{p:{sortant:b.dataset.n,ca_id:b.dataset.ca,motif:"autre"}},"Passation ouverte.");
  else if(a==="transmis"){var q=lig.querySelector("input").value;appel("acrb_coffre_passation_noter",{p_passation:+pas.dataset.passation,p_coffre:+lig.dataset.l,p_transmis_a:q},"Transmission notée.");}
  else if(a==="change")appel("acrb_coffre_passation_noter",{p_passation:+pas.dataset.passation,p_coffre:+lig.dataset.l,p_change:true},"Changement noté. Pensez à enregistrer le nouveau mot de passe sur la fiche.");
  else if(a==="clore")appel("acrb_coffre_passation_clore",{p_passation:+pas.dataset.passation},"Passation close.");
  else if(a==="journal"){if(journal){journal=null;rendre();}else sb.rpc("acrb_coffre_journal_lire").then(function(x){if(x.error)return dire("Journal illisible : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),1);journal=x.data||[];msg="";rendre();});}}
function charger(){return sb.rpc("acrb_coffre_lire").then(function(x){
  if(x.error||!x.data||!x.data.entrees){D=null;box.innerHTML='<p class="soon">Le coffre de passation n’est pas encore disponible'+(x.error?" : "+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message)):" (base non préparée).")+'</p>';return;}
  D=x.data;rendre();});}
function oublier(){verrouiller(false);D=null;edit=null;journal=null;msg="";filtre="";changer=false;charge=false;if(box)box.innerHTML="";}
function sync(){
  var c=$("c_coffre"),grid=$("grid");if(!c||!grid)return;
  var ro=window.MES_ROLES||[],voit=!grid.hidden&&!!window.ACRB_SB&&["admin","fondateur","ca","tresorier"].some(function(r){return ro.indexOf(r)>=0;});
  if(!voit){if(!c.hidden)c.hidden=true;if(charge)oublier();return;}
  if(c.hidden)c.hidden=false;
  var vu=c.getClientRects().length>0;
  if(!vu){if(charge)oublier();return;}   /* rubrique quittée : rien ne reste en mémoire */
  if(!charge){charge=true;sb=window.ACRB_SB;box.innerHTML='<p class="soon">Ouverture du coffre de passation…</p>';charger();}}
function init(){box=$("cf_box");if(!box)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);box.addEventListener("click",clic);box.addEventListener("input",frappe);window.addEventListener("focus",function(){if(aVider)vider();});
  document.addEventListener("visibilitychange",function(){if(document.hidden&&cle)verrouiller(true);});window.addEventListener("pagehide",function(){verrouiller(false);});
  window.addEventListener("hashchange",function(){setTimeout(sync,50);});sync();setInterval(sync,600);}
window.COFFRE={chiffrer:chiffrer,forte:forte,dechiffrer:dechiffrer,base:base,ITER:ITER};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
