/* Bons des commerçants (demande 138, bce/bons.sql). Deux écrans, un seul fichier :
   - espace commerçant, rubrique « Mes bons » : créer un bon en 30 secondes, suivre ce qui reste, valider un code au comptoir ;
   - Gestion de l'ACRB (admin et fondateur) : tous les bons, « Retirer » en un geste, message d'invitation à copier.
   Combinaisons de bons (bce/packs.sql) : composées en Gestion, ou par l'association organisatrice d'un départ (organiser.html).
   Expose window.BONS = { commercant(el, sb, magasin), gestion(el, sb), composer(el, opts), combinaison(c, boutons) }.
   Rien n'est envoyé : les messages se copient. */
(function(){
var tx=function(s){return s;},LOC="fr-BE";
var sb,EL,MAG=null,D=null,cam=null,form=false,msg="",recu=null,demande=0;
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function chiffres(s){return String(s||"").replace(/\D/g,"");}
function auj(){return new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Brussels"});}
function plus(n){var x=new Date(auj()+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);}
function fd(d){var s=new Date(String(d).slice(0,10)+"T12:00:00").toLocaleDateString(LOC,{day:"numeric",month:"long"});return LOC==="fr-BE"?s.replace(/^1 /,"1er "):s;}
var QUI={commerce:"Boutique",restaurant:"Restaurant ou café",hebergement:"Hébergement (nuit)",transport:"Transport",autre:"Autre"};
var UNI={personne:"par personne",chambre:"par chambre",repas:"par repas",article:"par article",trajet:"par trajet"};
var LEGAL="Réservation et paiement directement auprès de chaque partenaire ; l’ACRB n’encaisse rien.";
function eur(n){return new Intl.NumberFormat(LOC,{style:"currency",currency:"EUR"}).format(n);}
function infos(b){return [b.prix_reserve?tx("Prix réservé : ")+eur(b.prix_reserve)+" "+tx(UNI[b.unite]||""):"",b.conditions?tx("Conditions : ")+b.conditions:"",b.annulation?tx("Annulation : ")+b.annulation:"",
  b.taxe_sejour===true?tx("Taxe de séjour comprise"):b.taxe_sejour===false?tx("Taxe de séjour non comprise"):"",b.enregistrement?tx("Enregistrement régional : ")+b.enregistrement:""].filter(Boolean);}
function opts(o,v){return Object.keys(o).map(function(k){return '<option value="'+k+'"'+(k===v?' selected':'')+'>'+o[k]+'</option>';}).join("");}
var PUB={tous:"Tout le monde",passagers:"Passagers des autocars",journee:"Journée commerçante"};
var CSS='.bo_a{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.bo_a .btn,.bo_f .btn,.bo_v .btn,.bo_i .bo_b .btn,.bo_c .btn{min-height:46px}'+
 '.bo_v,.bo_f{border:2px solid var(--navy,#14233c);background:#f7f8fb;padding:14px;margin:12px 0}.bo_v label,.bo_f label{display:grid;gap:3px;font-size:13.5px;color:#4a5363;min-width:0;align-content:start}.bo_v input,.bo_f input,.bo_f select,.bo_f textarea{width:100%;min-width:0;min-height:46px;padding:9px 11px;border:1px solid #9aa3b2;font:16px "Source Sans 3",sans-serif;background:#fff;color:#222}'+
 '.bo_g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.bo_g .l{grid-column:1/-1}@media(max-width:600px){.bo_g{grid-template-columns:minmax(0,1fr)}}'+
 '.bo_ex{display:flex;gap:6px;flex-wrap:wrap}.bo_ex button{border:1px solid #9aa3b2;background:#fff;border-radius:18px;padding:7px 13px;min-height:40px;font:600 14.5px "Source Sans 3",sans-serif;cursor:pointer;color:#222}'+
 '.bo_c{display:flex;gap:8px;flex-wrap:wrap;align-items:end}.bo_c label{flex:1 1 200px}.bo_v .bo_code{font:800 22px ui-monospace,Menlo,monospace;letter-spacing:.14em;text-transform:uppercase}.bo_v video{width:100%;max-width:360px;display:block;margin:10px 0;background:#000}'+
 '.bo_i{border:1px solid var(--line,#dfe3ea);background:#fff;padding:12px 14px;margin-top:10px;min-width:0;overflow-wrap:anywhere}.bo_i b.t{font:800 16.5px "Libre Franklin",Arial,sans-serif}.bo_i p{margin:4px 0 0;font-size:14.5px;color:#4a5363}'+
 '.bo_j{height:10px;background:#e8ebf0;margin:8px 0 4px}.bo_j i{display:block;height:100%;background:#1f8a4c}.bo_i.peu .bo_j i{background:#b23a2b}.bo_r{font:800 15px "Libre Franklin",Arial,sans-serif}.bo_b{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}'+
 '.bo_s{display:inline-block;padding:2px 8px;margin-left:8px;font-size:12.5px;font-weight:700;background:#e4f3ea;color:#174d2c}.bo_s.w{background:#fff4dc;color:#6d4900}.bo_s.ko{background:#fbeaea;color:#7d241a}'+
 '.bo_ok{background:#e6f3ea;border:1px solid #9cc29c;color:#1f4d2b;padding:12px;margin:10px 0;font-weight:700}.bo_ko{background:#fbeaea;border:1px solid #d9a0a0;color:#7d241a;padding:12px;margin:10px 0;font-weight:700}'+
 '.bo_m textarea{width:100%;min-height:150px;font:15px "Source Sans 3",sans-serif;padding:9px 11px;border:1px solid #c6ccd6}'+
 '.bo_f details{grid-column:1/-1;min-width:0}.bo_f summary{cursor:pointer;min-height:44px;padding:10px 0;font-weight:700}.bo_f label.bo_k{display:flex;gap:10px;align-items:center;min-height:40px;font-size:15px;color:#222}.bo_f label.bo_k input{width:32px;height:32px;min-height:32px;flex:none;margin:0}'+
 '.bo_el{border-top:1px solid #dfe3ea;padding:8px 0;min-width:0}.bo_el .bo_g{margin:6px 0 0 42px}@media(max-width:600px){.bo_el .bo_g{margin-left:0}}.bo_g label{display:grid;gap:3px;font-size:13.5px;color:#4a5363;min-width:0;align-content:start}.bo_g input:not([type=checkbox]){width:100%;min-width:0;min-height:46px;padding:9px 11px;border:1px solid #9aa3b2;font:16px "Source Sans 3",sans-serif;background:#fff;color:#222}.bo_leg{font-weight:700;border-left:4px solid var(--navy,#14233c);padding:6px 10px;background:#fff}';
function style(){if(document.getElementById("bo_css"))return;var s=document.createElement("style");s.id="bo_css";s.textContent=CSS;document.head.appendChild(s);}
function $(s){return EL.querySelector(s);}
function etat(b){if(b.statut==="retire")return ["ko","Retiré par l’association"];if(b.arrete)return ["w","Arrêté"];if(b.statut==="expire")return ["w","Terminé"];if(b.statut==="epuise")return ["ko","Épuisé"];return ["","En ligne"];}
function rarete(b){return b.restants+(b.restants>1?" restants":" restant")+" sur "+b.quantite;}
function carte(b,boutons,qui){var e=etat(b),peu=b.restants<=Math.max(1,Math.ceil(b.quantite/5));
  return '<div class="bo_i'+(peu?" peu":"")+'" data-bon="'+b.id+'"><b class="t">'+esc(b.titre)+'</b><span class="bo_s '+e[0]+'">'+e[1]+'</span>'+
    (qui?'<p><b>'+esc(b.enseigne)+'</b> · '+esc([b.rue,b.numero].filter(Boolean).join(" "))+'</p>':'')+(b.detail?'<p>'+esc(b.detail)+'</p>':'')+(infos(b).length?'<p>'+infos(b).map(esc).join(' · ')+'</p>':'')+
    (!qui&&b.reservations&&b.reservations.length?'<p><b>Réservations reçues :</b> '+b.reservations.map(function(r){return esc(r.prenom)+' ('+r.unites+(r.utilise?', venu':'')+')';}).join(', ')+'</p>':'')+
    '<div class="bo_j" role="meter" aria-valuemin="0" aria-valuemax="'+b.quantite+'" aria-valuenow="'+b.restants+'" aria-label="Bons restants"><i style="width:'+Math.round(100*b.restants/b.quantite)+'%"></i></div>'+
    '<span class="bo_r">'+rarete(b)+'</span><p>'+b.pris+' pris · '+b.utilises+' utilisé'+(b.utilises>1?"s":"")+' · '+esc(PUB[b.public]||b.public)+' · '+(b.debut>auj()?'du '+fd(b.debut)+' ':'')+'jusqu’au '+fd(b.fin)+(b.retire_motif?' · motif : '+esc(b.retire_motif):'')+'</p>'+boutons+'</div>';}
/* confirmation au second toucher : pas de fenêtre du navigateur */
function sur(btn,texte){if(btn.dataset.sur==="1")return true;btn.dataset.sur="1";btn.textContent=texte;return false;}
function copier(t,ok){function ancien(){var a=document.createElement("textarea");a.value=t;a.setAttribute("readonly","");a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();try{document.execCommand("copy");}catch(e){}a.remove();ok();}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,ancien);else ancien();}

/* ---------------------------------------------------------------- espace commerçant */
function mien(b){return b.commerce===MAG.id||(!!chiffres(MAG.ue)&&chiffres(b.ue)===chiffres(MAG.ue));}
function actif(){return (D.commerces||[]).some(function(c){return c.id===MAG.id&&c.actif;});}
function charger(){var n=++demande;return sb.rpc("acrb_mes_bons").then(function(x){if(n!==demande)return;
  if(x.error){EL.innerHTML='<h2>Mes bons</h2><div class="bo_ko" role="alert">'+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))+'</div>';return;}D=x.data||{};rendre();});}
function formulaire(){var J=D.journees||[];
  return '<form class="bo_f" novalidate><div class="bo_g">'+
    '<div class="l"><div class="bo_ex" aria-label="Exemples"><button type="button" data-ex="Thé à la menthe offert" data-ty="offert" data-aide="Reprend cet exemple : vous pouvez le modifier.">Thé à la menthe offert</button><button type="button" data-ex="−20 % sur un article" data-ty="remise" data-aide="Reprend cet exemple : vous pouvez le modifier.">−20 %</button><button type="button" data-ex="Menu à 9 €" data-ty="prix" data-aide="Reprend cet exemple : mettez votre vrai prix.">Menu à 9 €</button></div></div>'+
    '<label class="l">Ce que le client reçoit<input name="titre" maxlength="80" placeholder="Ex. : Thé à la menthe offert" data-aide="Le titre du bon, 80 caractères au plus."></label>'+
    '<label>Combien de bons<input name="quantite" type="number" min="1" max="500" value="30" inputmode="numeric" data-aide="De 1 à 500. Peu de bons : ils partent plus vite."></label>'+
    '<label>Jusqu’au<input name="fin" type="date" min="'+auj()+'" value="'+plus(14)+'" data-aide="Dernier jour où le bon peut être utilisé."></label>'+
    '<label>Pour qui<select name="public" data-aide="Tout le monde, les passagers des autocars seulement, ou le jour d’une journée commerçante."><option value="tous">Tout le monde</option><option value="passagers">Passagers des autocars</option>'+(J.length?'<option value="journee">Journée commerçante</option>':'')+'</select></label>'+
    '<label>Type<select name="type" data-aide="Sert à classer votre bon."><option value="offert">Offert</option><option value="remise">Remise</option><option value="prix">Prix spécial</option><option value="autre">Autre</option></select></label>'+
    '<label class="l" data-jz hidden>Quelle journée<select name="journee_id" data-aide="Le bon sera utilisable ce jour-là seulement.">'+J.map(function(j){return '<option value="'+j.id+'">'+fd(j.jour)+' '+j.jour.slice(0,4)+(j.statut==="confirmee"?"":" (à confirmer)")+'</option>';}).join("")+'</select></label>'+
    '<label class="l">Qui propose<select name="partenaire_type" data-aide="Sert à l’icône et aux combinaisons de bons.">'+opts(QUI,"commerce")+'</select></label>'+
    '<label class="l">Détail (facultatif)<input name="detail" maxlength="300" placeholder="Ex. : un par table" data-aide="Une précision claire évite les discussions au comptoir."></label>'+
    '<details><summary data-aide="Prix réservé, conditions, annulation, chambre ou trajet.">Prix réservé, conditions, chambre ou trajet</summary><div class="bo_g">'+
      '<label class="l">Conditions<input name="conditions" maxlength="400" placeholder="Ex. : nuit du samedi, petit-déjeuner compris" data-aide="Ce que le client doit savoir avant de venir."></label>'+
      '<label class="l">Conditions d’annulation<input name="annulation" maxlength="300" data-aide="Jusqu’à quand et comment le client peut annuler."></label>'+
      '<label>Prix réservé (€), si vous en faites un<input name="prix_reserve" inputmode="decimal" maxlength="8" data-aide="Payé chez vous. Laissez vide si le bon est offert ou en pourcentage."></label>'+
      '<label>Un bon vaut pour<select name="unite" data-aide="Une personne, une chambre, un repas, un article ou un trajet.">'+opts({personne:"une personne",chambre:"une chambre",repas:"un repas",article:"un article",trajet:"un trajet"},"personne")+'</select></label>'+
      '<label>Personnes par bon<input name="personnes_par_unite" type="number" min="1" max="10" value="1" inputmode="numeric" data-aide="Une chambre double : 2."></label>'+
      '<div data-heb hidden class="l"><div class="bo_g"><label class="l">Numéro d’enregistrement régional<input name="enregistrement" maxlength="60" data-aide="Obligatoire pour proposer une nuit : celui de votre hébergement touristique."></label>'+
        '<label class="l">Taxe de séjour<select name="taxe_sejour" data-aide="Obligatoire : dites si elle est comprise dans le prix."><option value="">Choisissez</option><option value="true">Comprise dans le prix</option><option value="false">Non comprise</option></select></label></div></div>'+
    '</div></details>'+
    '</div><div class="bo_a"><button class="btn" type="submit" data-aide="Met le bon en ligne tout de suite sur Shopping Brabant.">Publier mon bon</button><button class="btn d" type="button" data-fermer data-aide="Ferme sans rien publier.">Annuler</button></div><div data-err role="alert"></div></form>';}
function validation(){var scan=!!(window.BarcodeDetector&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
  return '<form class="bo_v" novalidate><div class="bo_c"><label>Code du client<input class="bo_code" name="code" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC234" data-aide="Les 6 caractères affichés sous le code QR du client."></label>'+
    '<button class="btn" type="submit" data-aide="Marque le bon comme utilisé : il ne servira pas deux fois.">Valider</button>'+
    (scan?'<button class="btn o" type="button" data-scan data-aide="Lit le code QR du client avec l’appareil photo.">Scanner le QR</button>':'')+
    '</div><video data-video playsinline muted hidden></video><div data-res role="status">'+(recu||"")+'</div></form>';}
function rendre(){if(!MAG||!D)return;arreterCam();
  var B=(D.bons||[]).filter(mien),ok=actif();
  EL.innerHTML='<h2>Mes bons</h2><p>Offrez quelque chose de rare à vos clients : le bon est en ligne tout de suite sur Shopping Brabant. Le client vous montre son code, vous le validez ici. '+LEGAL+'</p>'+
    (ok?'':'<div class="bo_ko">La fiche de ce commerce n’est pas encore publiée sur Shopping Brabant : complétez-la et acceptez sa publication, puis revenez créer votre bon.</div>')+
    '<div class="bo_a">'+(ok?'<button class="btn" type="button" data-creer aria-expanded="'+form+'" data-aide="Un titre, une quantité, une date : 30 secondes.">Créer un bon</button>':'')+
    '<button class="btn o" type="button" data-valider aria-expanded="true" data-aide="Saisir ou scanner le code présenté par un client.">Valider un bon</button></div>'+
    (msg?'<div class="bo_ok" role="status">'+esc(msg)+'</div>':'')+(form&&ok?formulaire():'')+validation()+
    (B.length?B.map(function(b){var fini=b.statut==="retire"||b.statut==="expire"||b.arrete;
        return carte(b,fini?'':'<div class="bo_b"><button class="btn o" type="button" data-plus data-aide="Ajoute 10 bons à la quantité.">Ajouter 10</button><button class="btn d" type="button" data-stop data-aide="Plus aucun nouveau bon ; ceux déjà pris restent valables.">Arrêter</button></div>');}).join("")
      :'<p class="soon">Aucun bon pour ce commerce. Un premier exemple : « Thé à la menthe offert », 30 bons, pendant deux semaines.</p>');
  lier();}
function lier(){
  var c=$("[data-creer]");if(c)c.onclick=function(){form=!form;msg="";rendre();if(form)$(".bo_f input[name=titre]").focus();};
  $("[data-valider]").onclick=function(){var i=$(".bo_v input[name=code]");i.scrollIntoView({block:"center"});i.focus();};
  var f=$(".bo_f");if(f){
    f.querySelectorAll("[data-ex]").forEach(function(b){b.onclick=function(){f.titre.value=b.dataset.ex;f.type.value=b.dataset.ty;f.titre.focus();};});
    f.partenaire_type.onchange=function(){var t=f.partenaire_type.value,h=t==="hebergement";f.querySelector("[data-heb]").hidden=!h;f.unite.value=h?"chambre":t==="restaurant"?"repas":t==="transport"?"trajet":"personne";f.personnes_par_unite.value=h?2:1;if(h||t==="transport")f.querySelector("details").open=true;};
    f.public.onchange=function(){var j=f.public.value==="journee";f.querySelector("[data-jz]").hidden=!j;f.fin.closest("label").hidden=j;};
    f.querySelector("[data-fermer]").onclick=function(){form=false;rendre();};
    f.onsubmit=function(ev){ev.preventDefault();var m=f.querySelector("[data-err]"),b=f.querySelector("button[type=submit]"),p={commerce:MAG.id};
      ["titre","quantite","fin","public","type","detail","partenaire_type","conditions","annulation","prix_reserve","unite","personnes_par_unite","enregistrement","taxe_sejour"].forEach(function(k){p[k]=f[k].value.trim();});if(p.public==="journee"){p.journee_id=f.journee_id.value;delete p.fin;}
      if(!p.titre){m.innerHTML='<div class="bo_ko">Donnez un titre à votre bon.</div>';f.titre.focus();return;}
      b.disabled=true;sb.rpc("acrb_bon_creer",{p:p}).then(function(x){b.disabled=false;if(x.error){m.innerHTML='<div class="bo_ko">'+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))+'</div>';return;}
        form=false;msg="✓ Votre bon est en ligne sur Shopping Brabant.";charger();});};}
  var v=$(".bo_v");v.onsubmit=function(ev){ev.preventDefault();valider(v.code.value);};
  var s=$("[data-scan]");if(s)s.onclick=function(){if(cam){arreterCam();return;}scanner();};
  EL.querySelectorAll("[data-bon]").forEach(function(z){var id=+z.dataset.bon,b=(D.bons||[]).filter(function(x){return x.id===id;})[0];
    function modifier(bt,p,ok){bt.disabled=true;sb.rpc("acrb_bon_modifier",{p_id:id,p:p}).then(function(x){if(x.error){bt.disabled=false;msg="";z.insertAdjacentHTML("beforeend",'<div class="bo_ko" role="alert">'+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))+'</div>');return;}msg=ok;charger();});}
    var a=z.querySelector("[data-plus]");if(a)a.onclick=function(){modifier(a,{quantite:String(Math.min(500,b.quantite+10))},"✓ 10 bons de plus sont en ligne.");};
    var t=z.querySelector("[data-stop]");if(t)t.onclick=function(){if(sur(t,"Toucher encore pour arrêter"))modifier(t,{arreter:true},"✓ Bon arrêté : plus personne ne peut le prendre.");};});}
function valider(code){var z=$("[data-res]"),b=$(".bo_v button[type=submit]");
  if(!String(code).trim()){z.innerHTML='<div class="bo_ko">Saisissez le code du client.</div>';return;}
  b.disabled=true;sb.rpc("acrb_bon_valider",{p_code:code}).then(function(x){b.disabled=false;
    if(x.error){recu='<div class="bo_ko">✗ '+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))+'</div>';z.innerHTML=recu;recu=null;return;}
    recu='<div class="bo_ok">✓ Bon valable : « '+esc(x.data.titre)+' » pour '+esc(x.data.prenom||"ce client")+(x.data.unites>1?' ('+x.data.unites+' unités)':'')+'. '+(x.data.combinaison?'Votre part est maintenant utilisée.':'Il est maintenant utilisé.')+'</div>';charger().then(function(){recu=null;});});}
function arreterCam(){if(!cam)return;cam.getTracks().forEach(function(t){t.stop();});cam=null;var v=EL&&$("[data-video]");if(v)v.hidden=true;}
function scanner(){var v=$("[data-video]"),z=$("[data-res]");
  navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}).then(function(flux){cam=flux;v.srcObject=flux;v.hidden=false;v.play();
    var det=new window.BarcodeDetector({formats:["qr_code"]});
    (function lire(){if(cam!==flux)return;if(!document.contains(v)){arreterCam();return;}
      det.detect(v).then(function(r){var t=r.length&&String(r[0].rawValue);if(t&&/^ACRB-BON:/.test(t)){arreterCam();$(".bo_v input[name=code]").value=t.slice(9);valider(t);}else setTimeout(lire,300);},function(){setTimeout(lire,500);});})();
  },function(){z.innerHTML='<div class="bo_ko">Appareil photo indisponible : saisissez le code.</div>';});}

/* ---------------------------------------------------------------- Gestion de l'ACRB */
function lien(){return new URL("commercant.html#/bons",location.href).href;}
var INVIT={fr:function(){return "Bonjour, ici l’association des commerçants de la rue de Brabant (ACRB).\n\nVous pouvez maintenant créer en 30 secondes un bon pour vos clients : « Thé à la menthe offert », « −20 % », « Menu à 9 € »… Vous choisissez l’offre et la quantité, et vous l’honorez dans votre commerce. Il est en ligne tout de suite sur Shopping Brabant, et les associations qui viennent en autocar peuvent le relayer. L’ACRB n’encaisse rien.\n\nVotre fiche commerçant doit être publiée. Puis ouvrez « Mes bons » : "+lien()+"\n\nMerci !";},
  nl:function(){return "Dag, hier de vereniging van handelaars van de Brabantstraat (ACRB).\n\nU kunt nu in 30 seconden een bon voor uw klanten aanmaken: “Muntthee aangeboden”, “−20 %”, “Menu aan € 9”… U kiest het aanbod en het aantal, en u lost het in uw zaak in. De bon staat meteen online op Shopping Brabant, en verenigingen die met de autocar komen, kunnen hem doorgeven. De ACRB int niets.\n\nUw handelaarsfiche moet gepubliceerd zijn. Open daarna “Mes bons” (in het Frans): "+lien()+"\n\nBedankt!";}};
function gestion(el,_sb){style();el.innerHTML='<div data-zb></div><div data-zk></div><div data-zp></div>';
  var z=el.querySelector("[data-zb]");gestionCombis(el.querySelector("[data-zk]"),_sb);gestionPartenaires(el.querySelector("[data-zp]"),_sb);
  function charge(info){return _sb.rpc("acrb_bons_gestion").then(function(x){if(x.error){z.innerHTML='<div class="bo_ko" role="alert">'+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))+'</div>';return;}
    var B=(x.data&&x.data.bons)||[],enligne=B.filter(function(b){return b.statut==="actif"&&!b.arrete;}).length;
    z.innerHTML=(info?'<div class="bo_ok" role="status">'+esc(info)+'</div>':'')+'<div class="bo_m"><h3>Inviter les commerçants</h3><textarea readonly aria-label="Message d’invitation" data-aide="Message prêt à coller dans WhatsApp ou un courriel : rien n’est envoyé d’ici.">'+esc(INVIT.fr())+'</textarea>'+
      '<div class="bo_a"><button type="button" class="btn" data-copier="fr" data-aide="Copie le message en français.">Copier</button><button type="button" class="btn o" data-copier="nl" data-aide="Copie le même message en néerlandais.">Copier en néerlandais</button></div></div>'+
      '<h3>'+B.length+' bon'+(B.length>1?"s":"")+', dont '+enligne+' en ligne</h3>'+
      (B.length?B.map(function(b){return carte(b,b.statut==="retire"?'':'<div class="bo_b"><button type="button" class="btn d" data-retirer data-aide="Enlève ce bon du site et bloque ses codes. Le commerçant ne peut pas le remettre.">Retirer</button></div>',true);}).join(""):'<p class="soon">Aucun bon pour l’instant : copiez l’invitation ci-dessus et envoyez-la aux commerçants.</p>');
    z.querySelectorAll("[data-copier]").forEach(function(c){c.onclick=function(){var t=INVIT[c.dataset.copier]();z.querySelector("textarea").value=t;copier(t,function(){c.textContent="✓ Copié";});};});
    z.querySelectorAll("[data-retirer]").forEach(function(r){r.onclick=function(){r.disabled=true;var id=+r.closest("[data-bon]").dataset.bon;
      _sb.rpc("acrb_bon_retirer",{p_id:id,p_motif:null}).then(function(y){if(y.error){r.disabled=false;alert("Non retiré : "+(self.ACRB_DS?ACRB_DS.h(y.error):y.error.message));return;}charge("✓ Bon retiré du site.");});};});});}
  charge();}

/* ---------------------------------------------------------------- combinaisons de bons */
var ETATS={actif:["","En ligne"],brouillon:["w","Brouillon"],pause:["ko","En pause"],retire:["ko","Retirée"],expire:["w","Terminée"]};
/* une combinaison vue par la Gestion ou par l'association : chaque élément avec son partenaire, jamais de total */
function combinaison(c,boutons){var e=c.statut==="actif"&&c.restants<1&&c.mode==="commune"?["ko","Épuisée"]:ETATS[c.statut]||["",c.statut];
  return '<div class="bo_i" data-comb="'+c.id+'"><b class="t">'+esc(c.titre)+'</b><span class="bo_s '+e[0]+'">'+tx(e[1])+'</span>'+(c.accroche?'<p>'+esc(c.accroche)+'</p>':'')+
    '<p>'+tx(PUB[c.public]||c.public)+' · '+tx("jusqu’au ")+fd(c.fin)+' · '+tx(c.mode==="separee"?"bons pris séparément":"une réservation, un code")+(c.statut==="actif"&&c.mode==="commune"?' · <b>'+c.restants+' '+tx("place(s) restante(s)")+'</b>':'')+(c.pris?' · '+c.pris+' '+tx("personne(s) inscrite(s)"):'')+'</p>'+
    (c.organisateur||c.garantie?'<p>'+tx("Organisateur : ")+esc(c.organisateur||tx("à indiquer"))+' · '+tx("Garantie : ")+esc(c.garantie||tx("à indiquer"))+'</p>':'')+(c.par?'<p>'+tx("Composée par ")+esc(c.par)+'</p>':'')+
    (c.groupes||[]).map(function(g){return '<p>'+(g.obligatoire?'':'<b>'+tx("Facultatif")+' · </b>')+(g.choix.length>1?'<b>'+tx("Au choix : ")+'</b>':'')+g.choix.map(function(x){return esc(x.titre)+' — '+tx("à réserver et à payer auprès de ")+esc(x.enseigne)+(infos(x).length?' ('+infos(x).map(esc).join(' · ')+')':'');}).join(' <b>'+tx("ou")+'</b> ')+'</p>';}).join("")+
    (c.alerte?'<div class="bo_ko" role="alert">'+tx("Un partenaire a retiré son élément : la combinaison est en pause. Remettez-la en ligne sans lui, ou retirez-la.")+'</div>':'')+(boutons||'')+'</div>';}
/* opts = {bons, departs:[{id|jeton,jour,ville}], journees, admin, envoyer(p) -> Promise({data,error}), fait(data)} */
function composer(el,o){style();var B=o.bons||[];
  if(B.length<2){el.innerHTML='<p class="soon">'+tx("Il faut au moins deux bons en ligne, de deux partenaires différents, pour composer une combinaison.")+'</p>';return;}
  var D=o.departs||[],J=o.journees||[];
  el.innerHTML='<form class="bo_f" novalidate><p class="bo_leg">'+tx(LEGAL)+' '+tx("Aucun prix total n’est affiché.")+'</p><div class="bo_g">'+
    '<label class="l">'+tx("Titre")+'<input name="titre" maxlength="80" placeholder="'+tx("Ex. : Le samedi rue de Brabant")+'" data-aide="'+tx("Le titre vu par le public.")+'"></label>'+
    '<label class="l">'+tx("Une phrase (facultatif)")+'<input name="accroche" maxlength="200" data-aide="'+tx("Une phrase d’accroche, sans prix total.")+'"></label>'+
    '<label>'+tx("Places (personnes)")+'<input name="quantite" type="number" min="1" max="500" value="20" inputmode="numeric" data-aide="'+tx("Plafond de la combinaison, en personnes.")+'"></label>'+
    '<label>'+tx("Jusqu’au (facultatif)")+'<input name="fin" type="date" min="'+auj()+'" data-aide="'+tx("Par défaut : la fin du premier bon qui se termine.")+'"></label>'+
    (o.admin?'<label>Pour qui<select name="public" data-aide="Tout le monde, les passagers des autocars, ou le jour d’une journée commerçante.">'+opts(PUB,"tous")+'</select></label>'+
      '<label data-pj hidden>Quelle journée<select name="journee_id" data-aide="La journée commerçante concernée.">'+J.map(function(j){return '<option value="'+j.id+'">'+fd(j.jour)+(j.statut==="confirmee"?"":" (à confirmer)")+'</option>';}).join("")+'</select></label>':'')+
    (D.length?'<label'+(o.admin?' data-pd hidden':'')+'>'+tx("Quel départ")+'<select name="depart" data-aide="'+tx("La combinaison paraît sur la page de ce départ.")+'">'+(o.admin?'<option value="">Tous les départs</option>':'')+D.map(function(d){return '<option value="'+esc(d.jeton||d.id)+'">'+esc(d.ville)+', '+fd(d.jour)+'</option>';}).join("")+'</select></label>':'')+
    '</div><h4>'+tx("Les bons à réunir")+'</h4>'+B.map(function(b){return '<div class="bo_el" data-b="'+b.id+'"><label class="bo_k"><input type="checkbox" data-oui data-aide="'+tx("Ajoute ce bon à la combinaison.")+'"><span><b>'+esc(b.enseigne)+'</b> · '+esc(b.titre)+' <small>('+esc(tx(QUI[b.partenaire_type]||""))+', '+b.restants+' '+tx("place(s)")+')</small></span></label>'+
      '<div class="bo_g" hidden><label>'+tx("Au choix dans le groupe")+'<input data-groupe maxlength="40" placeholder="'+tx("Ex. : nuit")+'" data-aide="'+tx("Même mot sur plusieurs bons : le client en choisit un.")+'"></label><label>'+tx("Date (facultatif)")+'<input type="date" data-jour min="'+auj()+'" data-aide="'+tx("Si cet élément vaut pour une date précise.")+'"></label><label class="bo_k l"><input type="checkbox" data-fac data-aide="'+tx("Le client peut s’en passer : il ne bloque jamais la combinaison.")+'"><span>'+tx("Facultatif")+'</span></label></div></div>';}).join("")+
    '<details><summary data-aide="'+tx("Nécessaire pour réserver ensemble un transport et une nuit.")+'">'+tx("Transport et nuit réservés ensemble : organisateur et garantie")+'</summary><div class="bo_g">'+
      '<label class="l">'+tx("Organisateur (agence de voyage)")+'<input name="organisateur" maxlength="160" data-aide="'+tx("L’agence qui porte la combinaison.")+'"></label><label class="l">'+tx("Sa garantie")+'<input name="garantie" maxlength="200" data-aide="'+tx("Assurance contre l’insolvabilité.")+'"></label>'+
      '<label class="l">'+tx("Réservation")+'<select name="mode" data-aide="'+tx("Sans organisateur ni garantie, un transport et une nuit restent des bons séparés.")+'"><option value="">'+tx("Automatique (recommandé)")+'</option><option value="separee">'+tx("Bons pris séparément")+'</option><option value="commune">'+tx("Une seule réservation")+'</option></select></label></div></details>'+
    '<div class="bo_a"><button class="btn" type="submit" data-aide="'+tx("Met en ligne tout de suite, sauf si la loi impose un brouillon.")+'">'+tx("Publier la combinaison")+'</button></div><div data-err role="alert"></div></form>';
  var f=el.querySelector("form");
  f.querySelectorAll("[data-oui]").forEach(function(c){c.onchange=function(){c.closest(".bo_el").querySelector(".bo_g").hidden=!c.checked;};});
  if(o.admin)f.public.onchange=function(){var v=f.public.value,a=f.querySelector("[data-pj]"),b=f.querySelector("[data-pd]");a.hidden=v!=="journee";if(b)b.hidden=v!=="passagers";};
  f.onsubmit=function(ev){ev.preventDefault();var m=f.querySelector("[data-err]"),bt=f.querySelector("button[type=submit]"),p={};
    ["titre","accroche","quantite","fin","organisateur","garantie","mode"].forEach(function(k){p[k]=f[k].value.trim();});
    if(o.admin){p.public=f.public.value;if(p.public==="journee"&&f.journee_id)p.journee_id=f.journee_id.value;if(p.public==="passagers"&&f.depart&&f.depart.value)p.depart_id=f.depart.value;}
    else p.depart=f.depart?f.depart.value:"";
    p.elements=[].slice.call(f.querySelectorAll(".bo_el")).filter(function(z){return z.querySelector("[data-oui]").checked;}).map(function(z){
      return {bon:+z.dataset.b,groupe:z.querySelector("[data-groupe]").value.trim().toLowerCase(),jour:z.querySelector("[data-jour]").value,obligatoire:!z.querySelector("[data-fac]").checked};});
    function dire(t){m.innerHTML='<div class="bo_ko">'+esc(t)+'</div>';}
    if(!p.titre)return dire(tx("Donnez un titre."));if(p.elements.length<2)return dire(tx("Cochez au moins deux bons."));
    bt.disabled=true;o.envoyer(p).then(function(x){bt.disabled=false;if(x.error)return dire(tx((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),x.error.hint));o.fait(x.data);});};}
function retour(x){return x.statut==="brouillon"?tx(x.message):tx("✓ La combinaison est en ligne.");}
function gestionCombis(z,sb,info,brouillon){return sb.rpc("acrb_packs_gestion").then(function(x){
  if(x.error){z.innerHTML='<div class="bo_ko" role="alert">'+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))+'</div>';return;}var d=x.data||{},C=d.packs||[],alertes=C.filter(function(c){return c.alerte;}).length;
  z.innerHTML='<h3>Combinaisons de bons</h3>'+(alertes?'<div class="bo_ko" role="alert">'+alertes+' combinaison(s) en pause : un partenaire s’est retiré.</div>':'')+(info?'<div class="'+(brouillon?'bo_ko':'bo_ok')+'" role="status">'+esc(info)+'</div>':'')+
    '<div class="bo_a"><button type="button" class="btn" data-composer aria-expanded="false" data-aide="Réunir des bons de partenaires différents.">Composer une combinaison</button></div><div data-zc></div>'+
    (C.length?C.map(function(c){var fini=c.statut==="retire"||c.statut==="expire";
      return combinaison(c,fini?'':(c.statut==="brouillon"?'<div class="bo_g"><label>Organisateur<input data-org maxlength="160" data-aide="Agence qui porte la combinaison."></label><label>Garantie<input data-gar maxlength="200" data-aide="Sa garantie."></label></div>':'')+
        '<div class="bo_b">'+(c.statut==="brouillon"||c.statut==="pause"?'<button type="button" class="btn" data-publier data-aide="Remet en ligne si la loi et les partenaires le permettent.">'+(c.statut==="pause"?'Remettre en ligne':'Publier')+'</button>'+(c.statut==="brouillon"?'<button type="button" class="btn o" data-separer data-aide="Chaque bon se prend alors à part : aucun organisateur requis.">En bons séparés</button>':''):'')+
        '<button type="button" class="btn d" data-cret data-aide="Retire immédiatement la combinaison du site.">Retirer</button></div>');}).join(""):'<p class="soon">Aucune combinaison pour l’instant.</p>');
  var bt=z.querySelector("[data-composer]");bt.onclick=function(){var zc=z.querySelector("[data-zc]"),ouvre=!zc.firstChild;bt.setAttribute("aria-expanded",ouvre);if(!ouvre){zc.innerHTML="";return;}
    composer(zc,{bons:d.bons,departs:d.departs,journees:d.journees,admin:true,envoyer:function(p){return sb.rpc("acrb_pack_creer",{p:p});},fait:function(r){gestionCombis(z,sb,retour(r),r.statut==="brouillon");}});};
  z.querySelectorAll("[data-comb]").forEach(function(k){var id=+k.dataset.comb;
    function publier(b,p){b.disabled=true;sb.rpc("acrb_pack_publier",{p_id:id,p:p}).then(function(r){if(r.error){b.disabled=false;k.insertAdjacentHTML("beforeend",'<div class="bo_ko" role="alert">'+esc((self.ACRB_DS?ACRB_DS.h(r.error):r.error.message))+'</div>');return;}gestionCombis(z,sb,retour(r.data),r.data.statut==="brouillon");});}
    var a=k.querySelector("[data-publier]");if(a)a.onclick=function(){var o=k.querySelector("[data-org]"),g=k.querySelector("[data-gar]");publier(a,o?{organisateur:o.value,garantie:g.value}:{});};
    var s2=k.querySelector("[data-separer]");if(s2)s2.onclick=function(){publier(s2,{mode:"separee"});};
    var r=k.querySelector("[data-cret]");if(r)r.onclick=function(){r.disabled=true;sb.rpc("acrb_pack_retirer",{p_id:id}).then(function(y){if(y.error){r.disabled=false;return;}gestionCombis(z,sb,"✓ Combinaison retirée.");});};});});}
/* hôtel, autocariste… : une fiche commerçant acceptée comme partenaire, sans paraître dans l'annuaire */
function gestionPartenaires(z,sb){
  z.innerHTML='<h3>Partenaires sans vitrine</h3><p>Un hôtel ou un autocariste crée sa fiche commerçant, puis vous l’acceptez ici : il peut proposer des bons sans paraître dans l’annuaire.</p>'+
    '<form class="bo_f" novalidate><div class="bo_c"><label>Nom ou numéro d’entreprise<input name="q" maxlength="60" data-aide="Deux lettres au moins."></label><button class="btn" type="submit" data-aide="Cherche la fiche.">Chercher</button></div></form><div data-res></div>';
  var f=z.querySelector("form"),res=z.querySelector("[data-res]");
  function chercher(q){return sb.rpc("acrb_partenaire_chercher",{p_q:q}).then(function(x){if(x.error){res.innerHTML='<div class="bo_ko">'+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))+'</div>';return;}var L=x.data||[];
    res.innerHTML=L.length?L.map(function(m){return '<div class="bo_i" data-m="'+m.id+'"><b class="t">'+esc(m.enseigne)+'</b>'+(m.partenaire?'<span class="bo_s">Partenaire</span>':'')+'<p>'+esc([m.rue,m.numero,m.ue].filter(Boolean).join(" · "))+(m.vitrine?' · dans l’annuaire':'')+(m.enregistrement?' · enregistrement '+esc(m.enregistrement):'')+'</p><div class="bo_b">'+
        (m.partenaire?'<button type="button" class="btn d" data-p="" data-aide="Ses bons ne paraissent plus s’il n’a pas de vitrine.">Ne plus accepter</button>':['hebergement','transport','restaurant'].map(function(t){return '<button type="button" class="btn o" data-p="'+t+'" data-aide="Accepte cette fiche comme partenaire.">'+QUI[t]+'</button>';}).join(""))+'</div></div>';}).join(""):(q?'<p class="soon">Aucune fiche trouvée.</p>':'');
    res.querySelectorAll("[data-p]").forEach(function(b){b.onclick=function(){b.disabled=true;sb.rpc("acrb_partenaire_regler",{p_magasin:b.closest("[data-m]").dataset.m,p_type:b.dataset.p}).then(function(){chercher(q);});};});});}
  f.onsubmit=function(ev){ev.preventDefault();chercher(f.q.value.trim());};chercher("");}

window.BONS={
  /* page de l'association (FR et NL) : f(texte, indice d'erreur) ; sans appel, tout reste en français */
  traduire:function(f,loc){tx=f||function(s){return s;};LOC=loc||"fr-BE";},
  commercant:function(el,_sb,magasin){sb=_sb;style();if(!el)return;var change=!MAG||!magasin||MAG.id!==magasin.id;EL=el;MAG=magasin||null;if(change){form=false;msg="";recu=null;arreterCam();}
    if(!MAG||MAG.retire_le){el.hidden=false;el.innerHTML='<h2>Mes bons</h2><p class="soon">Choisissez en haut un commerce actif pour créer ses bons.</p>';return;}
    el.hidden=false;if(D&&!change)rendre();else{el.innerHTML='<h2>Mes bons</h2><p class="soon">Chargement…</p>';charger();}},
  gestion:gestion,
  composer:composer,
  combinaison:function(c,boutons){style();return combinaison(c,boutons);},
  retour:retour
};
})();
