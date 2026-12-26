/* Parking offert par les commerçants (demande 148, bce/parking.sql). Trois écrans, un seul fichier :
   - espace commerçant, carte « Parking offert à vos clients » : commander, suivre, remettre un bon ;
   - Gestion de l'ACRB : le suivi de l'essai et ses réglages (rien ne s'allume sans décision du conseil) ;
   - Interparking (espace/parking.html) : titres, lots de numéros, commandes, numéros utilisés.
   Expose window.PARKING = { commercant(carte, sb, magasinActif), gestion(el, sb), fournisseur(el, sb) }.
   L'ACRB n'encaisse rien ; rien n'est envoyé par la plateforme : le commerçant partage le lien depuis son téléphone. */
(function(){
if(window.PARKING)return;
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function eur(n){return new Intl.NumberFormat("fr-BE",{style:"currency",currency:"EUR"}).format(+n||0);}
function fd(d){if(!d)return"";var p=String(d).slice(0,10).split("-");return p[2]+"/"+p[1]+"/"+p[0];}
var JOURS={1:"lundi",2:"mardi",3:"mercredi",4:"jeudi",5:"vendredi"};
var STC={demandee:["En attente d’Interparking","w"],confirmee:["Confirmée","ok"],refusee:["Refusée","ko"],annulee:["Annulée",""]};
var CSS='.pk{min-width:0;overflow-wrap:anywhere}.pk h3{font:800 16px "Libre Franklin",Arial,sans-serif;margin:18px 0 6px;color:#14233c}.pk p{margin:4px 0 8px;font-size:15px;flex:none}'+
 '.pk .k{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px;margin:10px 0}.pk .k div{border:1px solid #dfe3ea;background:#fff;padding:8px 10px;min-width:0}.pk .k b{display:block;font:800 21px "Libre Franklin",Arial,sans-serif}.pk .k span{font-size:13px;color:#5f6675}'+
 '.pk form,.pk .g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:8px 0}.pk .l{grid-column:1/-1}@media(max-width:600px){.pk form,.pk .g{grid-template-columns:minmax(0,1fr)}}'+
 '.pk label{display:grid;gap:3px;font-size:13.5px;color:#4a5363;min-width:0;align-content:start}.pk input:not([type=checkbox]),.pk select,.pk textarea{width:100%;min-width:0;max-width:100%;box-sizing:border-box;min-height:46px;padding:9px 11px;border:1px solid #9aa3b2;font:16px "Source Sans 3",sans-serif;background:#fff;color:#222}.pk textarea{min-height:96px}'+
 '.pk label.ck{display:flex;gap:10px;align-items:flex-start;font-size:15px;color:#222}.pk label.ck input{width:32px;height:32px;flex:none;margin:0}'+
 '.pk .b{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.pk .btn,.pkb{display:inline-flex;align-items:center;justify-content:center;min-height:46px;margin:0;align-self:auto;white-space:normal;text-align:center;max-width:100%}'+
 '.pk .cout{width:100%;border-collapse:collapse;font-size:15px}.pk .cout td{border-bottom:1px solid #dfe3ea;padding:6px 2px}.pk .cout td+td{text-align:right;white-space:nowrap}'+
 '.pk .it{border:1px solid #dfe3ea;background:#fff;padding:10px 12px;margin-top:8px;min-width:0}.pk .it b.n{font:800 17px ui-monospace,Menlo,monospace;letter-spacing:.04em}'+
 '.pk .st{display:inline-block;padding:2px 8px;margin-left:8px;font-size:12.5px;font-weight:700;background:#eef1f6;color:#14233c}.pk .st.ok{background:#e4f3ea;color:#174d2c}.pk .st.w{background:#fff4dc;color:#6d4900}.pk .st.ko{background:#fbeaea;color:#7d241a}'+
 '.pk div.ok{background:#e6f3ea;border:1px solid #9cc29c;color:#1f4d2b;padding:10px 12px;margin:8px 0;font-weight:700}.pk div.ko{background:#fbeaea;border:1px solid #d9a0a0;color:#7d241a;padding:10px 12px;margin:8px 0;font-weight:700}.pk .info{border-left:4px solid #14233c;background:#fff;padding:8px 12px;margin:8px 0}'+
 '.pk .jauge{height:12px;background:#e8ebf0;margin:6px 0}.pk .jauge i{display:block;height:100%;background:#1f8a4c}.pk .qr{text-align:center;margin-top:8px}.pk .qr img{width:190px;height:190px;image-rendering:pixelated}.pk details summary{cursor:pointer;min-height:44px;padding:10px 0;font-weight:700;box-sizing:border-box}';
function style(){if(document.getElementById("pk_css"))return;var s=document.createElement("style");s.id="pk_css";s.textContent=CSS;document.head.appendChild(s);}
function alerte(z,m,ok){if(z)z.innerHTML='<div class="'+(ok?"ok":"ko")+'" role="'+(ok?"status":"alert")+'">'+esc(m)+'</div>';}
/* confirmation au second toucher : pas de fenêtre du navigateur */
function sur(b,t){if(b.dataset.sur==="1")return true;b.dataset.sur="1";b.textContent=t;return false;}
function appel(sb,fn,args,bt,z,apres){if(bt)bt.disabled=true;return sb.rpc(fn,args).then(function(x){if(bt)bt.disabled=false;if(x.error){alerte(z,(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return;}apres(x.data);},function(){if(bt)bt.disabled=false;alerte(z,"Réseau indisponible : réessayez.");});}
function st(s){var x=STC[s]||[s,""];return '<span class="st '+x[1]+'">'+x[0]+'</span>';}

/* ---------------------------------------------------------------- espace commerçant */
var C={carte:null,sb:null,D:null,mag:null,actif:null,tous:false,msg:"",qr:null,enCours:false};
function commercant(carte,sb,actif){style();C.carte=carte;C.sb=sb;
  if(actif&&actif!==C.actif){C.actif=actif;C.mag=actif;}
  if(C.D){peindre();return;}if(C.enCours)return;charger();}
function charger(){C.enCours=true;return C.sb.rpc("acrb_parking_moi").then(function(x){C.enCours=false;
  if(x.error||!x.data||!x.data.commerces)return;   /* module absent ou éteint : la carte reste comme avant */
  C.D=x.data;peindre();},function(){C.enCours=false;});}
function peindre(){var D=C.D,carte=C.carte;if(!D.commerces.length)return;
  var m=D.commerces.filter(function(x){return x.id===C.mag;})[0]||D.commerces[0];C.mag=m.id;
  var L=D.lieu||{},h=D.titres||[];carte.hidden=false;
  var soon=carte.querySelector(".soon");if(soon)soon.hidden=true;
  var tx=carte.querySelector("#park_txt");
  if(D.apercu){apercu(carte,D,m,L,tx);return;}
  tx.textContent=D.ouvert?"Offrez le parking à vos clients, à frais partagés : un bon d’une heure dès "+L.minimum+" € d’achat, au parking "+L.parking+". Essai du "+fd(D.debut)+" au "+fd(D.fin)+".":
    "L’essai n’est pas ouvert en ce moment. Les bons que vous avez déjà restent à remettre à vos clients.";
  var z=carte.querySelector("#park_box");z.className="pk";
  var choix=D.commerces.length>1?'<label>Commerce<select data-mag data-aide="Le commerce pour lequel vous commandez et remettez des bons.">'+D.commerces.map(function(x){return '<option value="'+x.id+'"'+(x.id===m.id?' selected':'')+'>'+esc(x.enseigne+" · "+x.adresse)+'</option>';}).join("")+'</select></label>':'';
  var html=choix+(C.msg?'<div class="ok" role="status">'+esc(C.msg)+'</div>':'')+
    '<div class="k"><div><b data-k="donner">'+m.a_donner+'</b><span>à remettre</span></div><div><b data-k="remis">'+m.remis+'</b><span>remis</span></div><div><b data-k="utilises">'+m.utilises+'</b><span>utilisés</span></div></div>'+
    (D.aujourdhui_2h?'<div class="info" data-2h><b>Aujourd’hui, 2 heures offertes.</b> Envoyez le bon par lien : un second bon, payé par Interparking, part avec lui tant qu’il en reste.</div>':(D.ouvert&&D.jour_2h?'<p>Le '+JOURS[D.jour_2h]+' (hors jours fériés), le client reçoit un second bon payé par Interparking, s’il en reste.</p>':''));
  /* remettre */
  var bons=m.bons||[],attente=bons.filter(function(b){return b.statut==="attribue"&&b.paye===false;}),dispo=bons.filter(function(b){return b.statut==="attribue"&&b.paye!==false;}),donnes=bons.filter(function(b){return b.statut!=="attribue";});
  if(bons.length){var vus=C.tous?dispo:dispo.slice(0,3);
    html+='<h3>Remettre un bon à un client</h3>'+(dispo.length?vus.map(function(b){return '<div class="it" data-bon="'+b.id+'"><b class="n">'+esc(b.code)+'</b><span class="st">'+esc(b.libelle)+'</span><div class="b">'+
        '<button class="btn" type="button" data-comptoir data-aide="Vous tendez le bon au client : touchez deux fois pour le noter comme remis.">Remis au comptoir</button>'+
        (b.electronique?'<button class="btn o" type="button" data-lien data-aide="Crée le lien de ce bon : envoyez-le par SMS ou WhatsApp, ou faites scanner le code QR par le client.">Envoyer au client</button>':'')+'</div></div>';}).join("")+
      (dispo.length>vus.length?'<div class="b"><button class="btn d" type="button" data-tous data-aide="Affiche tous les bons qu’il vous reste.">Voir les '+dispo.length+' bons</button></div>':''):(attente.length?'<p data-attente>'+attente.length+' bon(s) en attente de votre paiement à Interparking : ils apparaîtront ici dès qu’Interparking l’aura reçu.</p>':'<p>Plus aucun bon à remettre : commandez-en ci-dessous.</p>'))+
      (donnes.length?'<details'+(C.qr?' open':'')+'><summary data-aide="Les bons déjà remis, avec leur lien et ce que la caisse a lu.">Bons remis ('+donnes.length+')</summary>'+donnes.slice(0,40).map(function(b){return remis(b,m);}).join("")+'</details>':'');}
  /* commander */
  if(D.ouvert){html+='<h3>Commander des bons</h3>';
    if(!m.en_regle)html+='<div class="ko">Réservé aux membres en règle de cotisation : réglez votre cotisation pour commander.</div><div class="b"><button class="btn" type="button" data-cot data-aide="Ouvre vos factures et cotisations.">Voir ma cotisation</button></div>';
    else if(!h.length)html+='<p>Interparking n’a pas encore publié son bon : revenez bientôt.</p>';
    else html+='<form data-cmd novalidate><label'+(h.length>1?'':' hidden')+'>Bon<select name="titre" data-aide="Le type de bon à commander.">'+h.map(function(t){return '<option value="'+t.id+'">'+esc(t.libelle)+'</option>';}).join("")+'</select></label>'+
      '<label>Combien de bons<input name="q" type="number" inputmode="numeric" min="1" max="'+D.max_mois+'" value="'+Math.max(1,Math.min(20,D.max_mois-m.mois))+'" data-aide="'+D.max_mois+' bons au plus par commerce et par mois ; '+m.mois+' déjà commandés ce mois-ci."></label>'+
      '<div class="l" data-cout></div><label class="l ck"><input type="checkbox" name="accord" data-aide="Sans cet accord, rien n’est commandé."><span data-accord></span></label>'+
      '<div class="l b"><button class="btn" type="submit" data-aide="Envoie la commande à Interparking, qui vous facture directement. L’ACRB n’encaisse rien.">Commander</button></div><div class="l" data-err></div></form>';}
  var cs=m.commandes||[];
  if(cs.length)html+='<h3>Mes commandes</h3>'+cs.map(function(c){return '<div class="it" data-cde="'+c.id+'"><b>'+c.quantite+' × '+esc(c.titre)+'</b>'+st(c.statut)+'<p>'+fd(c.le)+' · '+eur(c.a_payer)+(c.statut==="confirmee"?(c.paye_le?' payés à Interparking le '+fd(c.paye_le):' <b>à payer à Interparking</b> : vos bons sont disponibles dès réception du paiement'):' à payer à Interparking')+(c.part_acrb!==undefined&&+c.part_acrb===0?' · sans participation de l’ACRB (plafond atteint)':'')+(c.facture_ref?' · facture '+esc(c.facture_ref):'')+(c.motif?' · motif : '+esc(c.motif):'')+'</p>'+
    (c.statut==="demandee"?'<div class="b"><button class="btn d" type="button" data-annuler data-aide="Annule cette commande tant qu’Interparking n’a pas répondu.">Annuler</button></div>':'')+'</div>';}).join("");
  html+='<div data-msg></div>';
  z.innerHTML=html;lier(z,D,m);}
/* Aperçu, tant que l'essai n'est pas allumé : le principe, qui paierait quoi, et l'intérêt du commerçant. Aucun prix inventé. */
function apercu(carte,D,m,L,tx){
  tx.textContent="Le principe : dès "+L.minimum+" € d’achat, vous remettez à votre client un bon d’une heure de parking au parking "+L.parking+".";
  var z=carte.querySelector("#park_box");z.className="pk";
  var choix=D.commerces.length>1?'<label>Commerce<select data-mag data-aide="Le commerce pour lequel vous signalez votre intérêt.">'+D.commerces.map(function(x){return '<option value="'+x.id+'"'+(x.id===m.id?' selected':'')+'>'+esc(x.enseigne+" · "+x.adresse)+'</option>';}).join("")+'</select></label>':'';
  var etat=D.actif&&D.debut?"L’essai est prévu du "+fd(D.debut)+" au "+fd(D.fin)+".":"En préparation : décision du conseil attendue. Rien ne se commande encore.";
  z.innerHTML=choix+'<div class="info" data-etat>'+etat+'</div><h3>Qui paierait quoi</h3><table class="cout">'+
    '<tr><td>L’ACRB</td><td>'+eur(D.part_acrb)+' par bon</td></tr><tr><td>Interparking</td><td>une remise, à convenir</td></tr><tr><td>Vous, facturé par Interparking</td><td>le reste</td></tr><tr><td>Votre client</td><td>0 € pour l’heure offerte</td></tr></table>'+
    '<p>Réservé aux membres en règle de cotisation. Les prix vous seront montrés avant toute commande.</p>'+
    (m.interet?'<div class="ok" role="status" data-interet>✓ Votre intérêt est noté pour '+esc(m.enseigne)+'. Il ne vous engage à rien.</div><div class="b"><button class="btn d" type="button" data-int="0" data-aide="Retire votre intérêt.">Je ne suis plus intéressé</button></div>':
      '<div class="b"><button class="btn" type="button" data-int="1" data-aide="Signale au conseil que ce commerce voudrait essayer. Aucun engagement, aucun paiement.">Je suis intéressé</button></div>')+'<div data-msg></div>';
  var s=z.querySelector("[data-mag]");if(s)s.onchange=function(){C.mag=s.value;peindre();};
  var b=z.querySelector("[data-int]");b.onclick=function(){appel(C.sb,"acrb_parking_interet",{p_magasin:m.id,p_oui:b.dataset.int==="1"},b,z.querySelector("[data-msg]"),function(){charger();});};}
function lienBon(j){return new URL("../shopping/bon-parking.html?b="+j,location.href).href;}
function remis(b,m){var u=b.jeton?lienBon(b.jeton):"",t="Votre parking est pour nous ("+m.enseigne+"). Votre bon : "+u;
  return '<div class="it" data-bon="'+b.id+'"><b class="n">'+esc(b.code)+'</b>'+(b.statut==="utilise"?'<span class="st ok">Utilisé</span>':'<span class="st w">Remis</span>')+(b.offert?'<span class="st">Offert par Interparking</span>':'')+
    (u&&b.statut==="remis"?'<div class="b"><a class="btn" href="sms:?&body='+encodeURIComponent(t)+'" data-aide="Ouvre vos SMS avec le message prêt : choisissez le client et envoyez.">SMS</a><a class="btn o" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(t)+'" data-aide="Ouvre WhatsApp avec le message prêt.">WhatsApp</a>'+
      '<button class="btn o" type="button" data-qr="'+esc(u)+'" data-aide="Affiche le code QR du lien : le client le scanne avec son téléphone.">Code QR</button><button class="btn d" type="button" data-copier="'+esc(u)+'" data-aide="Copie le lien du bon.">Copier le lien</button></div>'+(C.qr===u?qrImg(u):''):'')+'</div>';}
function qrImg(u){if(!window.qrcode)return '<p><a href="'+esc(u)+'">'+esc(u)+'</a></p>';var q=window.qrcode(0,"M");q.addData(u);q.make();return '<div class="qr"><img alt="Code QR du bon de parking" src="'+q.createDataURL(5,10)+'"><p>Le client scanne ce code pour garder son bon.</p></div>';}
function recharger(msg){C.msg=msg||"";return charger();}
function lier(z,D,m){var sb=C.sb,msg=z.querySelector("[data-msg]");
  var s=z.querySelector("[data-mag]");if(s)s.onchange=function(){C.mag=s.value;C.msg="";C.qr=null;peindre();};
  var t=z.querySelector("[data-tous]");if(t)t.onclick=function(){C.tous=true;peindre();};
  var cot=z.querySelector("[data-cot]");if(cot)cot.onclick=function(){var b=document.querySelector('.n2 [data-t="fac"]');if(b)b.click();};
  z.querySelectorAll("[data-comptoir],[data-lien]").forEach(function(b){b.onclick=function(){var lien=b.hasAttribute("data-lien"),it=b.closest("[data-bon]");
    if(!lien&&!sur(b,"Toucher encore : remis"))return;
    appel(sb,"acrb_parking_remettre",{p_id:+it.dataset.bon,p_voie:lien?"lien":"comptoir"},b,msg,function(r){C.qr=r.jeton?lienBon(r.jeton):null;
      recharger("✓ Bon "+r.code+" remis."+(r.second?" Second bon offert par Interparking : "+r.second+".":r.jour_2h?" Pas de second bon disponible pour cette remise.":"")+(lien?" Envoyez-le ci-dessous.":""));});};});
  z.querySelectorAll("[data-qr]").forEach(function(b){b.onclick=function(){C.qr=C.qr===b.dataset.qr?null:b.dataset.qr;peindre();};});
  z.querySelectorAll("[data-copier]").forEach(function(b){b.onclick=function(){var u=b.dataset.copier,ok=function(){b.textContent="✓ Copié";};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,function(){prompt("Copiez ce lien",u);});else prompt("Copiez ce lien",u);};});
  z.querySelectorAll("[data-annuler]").forEach(function(b){b.onclick=function(){if(!sur(b,"Toucher encore pour annuler"))return;
    appel(sb,"acrb_parking_annuler",{p_id:+b.closest("[data-cde]").dataset.cde},b,msg,function(){recharger("✓ Commande annulée.");});};});
  var f=z.querySelector("[data-cmd]");if(!f)return;
  function cout(){var t=(D.titres||[]).filter(function(x){return String(x.id)===f.titre.value;})[0],q=Math.max(0,parseInt(f.q.value,10)||0);
    var rest=m.part_restante===undefined?Infinity:Math.min(+m.part_restante,D.annuel_dispo===undefined?Infinity:+D.annuel_dispo),np=+t.part_acrb>0?Math.min(q,Math.floor(rest/+t.part_acrb+1e-9)):0,ns=q-np;
    f.querySelector("[data-cout]").innerHTML='<table class="cout"><caption style="text-align:left;font-weight:700">Qui paie quoi</caption><tr><td></td><td>Par bon</td><td>'+q+' bons</td></tr>'+
      [["Votre part (facture d’Interparking)",t.part_commercant,np*t.part_commercant+ns*t.prix],["Part de l’ACRB",t.part_acrb,np*t.part_acrb],["Remise d’Interparking",t.remise,t.remise*q],["Prix public offert au client",t.prix_public,t.prix_public*q]].map(function(l,i){return '<tr'+(i===0?' data-moi style="font-weight:700"':'')+'><td>'+l[0]+'</td><td>'+eur(l[1])+'</td><td>'+eur(l[2])+'</td></tr>';}).join("")+'</table>'+
      (m.plafond_etab!==undefined?'<p class="pk_pl" data-plafond>Participation de l’ACRB restante cette année pour ce commerce : <b>'+eur(Math.min(rest,+m.plafond_etab))+'</b> sur '+eur(m.plafond_etab)+(D.plafond_etab_prime&&+m.plafond_etab<+D.plafond_etab_prime&&D.prime_avant?' ('+eur(D.plafond_etab_prime)+' si votre cotisation de l’année est payée avant le '+fd(D.prime_avant)+')':'')+'.'+(ns>0?' Au-delà, '+ns+' bon(s) au prix convenu de '+eur(t.prix)+', sans participation.':'')+' Vous payez Interparking avant de recevoir vos bons.</p>':'');
    f.querySelector("[data-accord]").textContent="Je commande "+q+" bon(s) et j’accepte la facture d’Interparking de "+eur(np*t.part_commercant+ns*t.prix)+", à payer avant de recevoir les bons. Interparking reçoit le nom de mon commerce, ma société et mon adresse e-mail pour me facturer.";}
  f.q.oninput=cout;f.titre.onchange=cout;cout();
  f.onsubmit=function(e){e.preventDefault();var er=f.querySelector("[data-err]");if(!f.accord.checked){alerte(er,"Cochez votre accord pour commander.");return;}
    appel(sb,"acrb_parking_commander",{p:{commerce:m.id,titre_id:+f.titre.value,quantite:+f.q.value,accord:true}},f.querySelector("[type=submit]"),er,function(){recharger("✓ Commande envoyée à Interparking. Les bons apparaissent ici dès sa confirmation.");});};}

/* ---------------------------------------------------------------- Gestion de l'ACRB */
function gestion(el,sb,msg){style();el.classList.add("pk");
  return sb.rpc("acrb_parking_suivi").then(function(x){
    if(x.error||!x.data||!x.data.pilote){el.innerHTML='<p class="soon">'+esc(x.error?(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message):"Le module n’est pas encore installé.")+'</p>';return;}
    var d=x.data,p=d.pilote,b=d.bons,w=d.peut_regler,pct=p.plafond_acrb?Math.min(100,100*(+b.acrb_consommee)/p.plafond_acrb):0;
    var choisi=(d.engagements||[]).filter(function(e){return e.id===p.engagement_id;})[0];
    el.innerHTML=(msg?'<div class="ok" role="status">'+esc(msg)+'</div>':'')+
      '<div class="info"><b data-etat>'+(d.ouvert?"Essai allumé, du "+fd(p.debut)+" au "+fd(p.fin)+".":p.actif?"Allumé, hors de ses dates ("+fd(p.debut)+" au "+fd(p.fin)+").":"Essai éteint.")+'</b> Rien ne s’allume sans décision du conseil : il faut un dossier voté et signé. '+esc(d.fournisseur||"Interparking")+', administrateur et cocontractant, ne délibère pas et ne vote pas (CSA, art. 9:8).<div class="b"><a class="btn o" href="#/conseil/engagements" data-aide="Ouvre le dossier où le conseil vote la dépense.">Engagements de dépense</a></div></div>'+
      '<div class="k"><div><b data-k="commandes">'+b.commandes+'</b><span>bons commandés</span></div><div><b data-k="remis">'+b.remis+'</b><span>remis</span></div><div><b data-k="utilises">'+b.utilises+'</b><span>utilisés</span></div><div><b data-k="offerts">'+b.offerts+'</b><span>offerts (2 h)</span></div></div>'+
      '<h3>Part de l’ACRB : <span data-k="acrb">'+eur(b.acrb_consommee)+'</span> sur '+eur(p.plafond_acrb)+'</h3><div class="jauge" role="meter" aria-label="Part de l’ACRB consommée" aria-valuemin="0" aria-valuemax="'+p.plafond_acrb+'" aria-valuenow="'+b.acrb_consommee+'"><i style="width:'+pct+'%"></i></div>'+
      '<p>Réservé par les commandes en attente : '+eur(b.acrb_reservee)+'. '+eur(p.part_acrb)+' par bon, plafond bloquant. Commerçants : '+eur(b.commercants)+' ; remise d’Interparking : '+eur(b.remise)+'. L’ACRB n’encaisse rien.</p>'+
      ((d.commerces||[]).length?'<details><summary data-aide="Le détail commerce par commerce.">Par commerce ('+d.commerces.length+')</summary>'+d.commerces.map(function(c){return '<div class="it"><b>'+esc(c.enseigne)+'</b><p>'+c.commandes+' commandés · '+c.remis+' remis · '+c.utilises+' utilisés · '+eur(c.acrb)+' de part ACRB</p></div>';}).join("")+'</details>':'')+
      '<h3>Commerces intéressés : <span data-k="interets">'+(d.interets||[]).length+'</span></h3>'+
      ((d.interets||[]).length?'<details><summary data-aide="Qui a touché « Je suis intéressé ».">Voir la liste</summary>'+d.interets.map(function(i){return '<div class="it"><b>'+esc(i.enseigne)+'</b><p>'+esc(i.adresse)+' · '+fd(i.le)+' · '+(i.en_regle?"en règle de cotisation":"pas en règle de cotisation")+'</p></div>';}).join("")+'</details>':'<p>Aucun pour l’instant : les commerçants voient la carte « Parking offert » dans leur espace.</p>')+
      (w?'<h3>Décision et réglages</h3><form data-regl novalidate>'+
        '<label class="l">Dossier « Engagement de dépense »<select name="engagement_id" data-aide="Le dossier qui porte la décision du conseil et la convention signée."><option value="">Aucun</option>'+(d.engagements||[]).map(function(e){return '<option value="'+e.id+'"'+(e.id===p.engagement_id?' selected':'')+'>n° '+e.id+' · '+esc(e.objet)+' ('+(e.blocage?"pas prêt":"prêt")+')</option>';}).join("")+'</select></label>'+
        (choisi&&choisi.blocage?'<div class="l ko">'+esc(choisi.blocage)+'</div>':'')+
        '<label>Début de l’essai<input type="date" name="debut" value="'+esc(p.debut||"")+'" data-aide="Premier jour de l’essai."></label><label>Fin (trois mois au plus)<input type="date" name="fin" value="'+esc(p.fin||"")+'" data-aide="Dernier jour de l’essai."></label>'+
        '<label>Bons par commerce et par mois<input type="number" name="max_mois" min="1" max="500" value="'+p.max_mois+'" data-aide="La même limite pour tous les commerces."></label>'+
        '<label>Jour « 2 heures »<select name="jour_2h" data-aide="Le jour le plus creux selon les chiffres d’Interparking ; à choisir quand ils seront connus."><option value="">Pas encore choisi</option>'+[1,2,3,4,5].map(function(j){return '<option value="'+j+'"'+(p.jour_2h===j?' selected':'')+'>'+JOURS[j]+'</option>';}).join("")+'</select></label>'+
        '<div class="l b"><button class="btn o" type="submit" data-aide="Enregistre le dossier, les dates et les réglages, sans allumer ni éteindre.">Enregistrer</button>'+
        (!d.peut_allumer?'':p.actif?'<button class="btn d" type="button" data-off data-aide="Plus de commande ni de badge. Les bons déjà achetés restent à remettre.">Éteindre le pilote</button>':'<button class="btn" type="button" data-on data-aide="Une confirmation suit. Refusé tant que le dossier n’est pas voté et signé.">Allumer le pilote</button>')+'</div>'+
        '<div class="l info" data-conf hidden><b>Le conseil d’administration doit avoir voté.</b> Confirmez que la décision est prise et inscrite dans le dossier choisi ci-dessus : l’allumage ouvre les commandes aux commerçants et le badge sur Shopping Brabant.<div class="b"><button class="btn" type="button" data-on-ok data-aide="Allume le pilote.">Le conseil a voté : allumer</button><button class="btn d" type="button" data-on-non data-aide="Ne change rien.">Annuler</button></div></div><div class="l" data-err></div></form>':'<div data-err></div>')+
      '<h3>Accès d’Interparking</h3><p>Ces adresses ouvrent l’écran fournisseur (<a href="parking.html">parking.html</a>) : titres, lots, commandes. Aucun client, aucune trésorerie. '+(d.acces_fondateur?'Vous l’ouvrez vous-même par votre rôle de fondateur. Un accès « test » sert à préparer et se ferme tout seul dès que le pilote est allumé ; un accès « final » reste ouvert.':'Seul le fondateur de la plateforme ouvre ou retire ces accès.')+'</p>'+
      (d.fournisseurs||[]).map(function(f){return '<div class="it" data-f="'+esc(f.email)+'"><b>'+esc(f.email)+'</b>'+(f.actif?'<span class="st ok">Ouvert</span>':'<span class="st">Retiré</span>')+'<span class="st">'+(f.mode==="test"?"Test":"Final")+'</span>'+(d.acces_fondateur?'<div class="b"><button class="btn d" type="button" data-fa="'+(f.actif?0:1)+'" data-aide="Retire ou rend l’accès de cette adresse.">'+(f.actif?"Retirer":"Rétablir")+'</button></div>':'')+'</div>';}).join("")+
      (d.acces_fondateur?'<form data-four novalidate><label>Adresse Google d’une personne d’Interparking<input type="email" name="email" data-aide="La personne se connecte avec cette adresse sur l’écran fournisseur. Aucun message n’est envoyé."></label><label>Type d’accès<select name="mode" data-aide="Test : pour préparer titres et lots, fermé tout seul à l’allumage du pilote. Final : l’accès réel."><option value="test">Test (préparation, pilote éteint)</option><option value="final">Final (accès réel)</option></select></label><div class="b" style="align-items:end"><button class="btn o" type="submit" data-aide="Ouvre l’écran fournisseur à cette adresse.">Ouvrir l’accès</button></div><div class="l" data-errf></div></form>':'');
    var f=el.querySelector("[data-regl]");
    if(f){var envoyer=function(bt,plus,ok){var p2={engagement_id:f.engagement_id.value,debut:f.debut.value,fin:f.fin.value,max_mois:f.max_mois.value,jour_2h:f.jour_2h.value};for(var k in plus)p2[k]=plus[k];
        if(String(p2.engagement_id)===String(p.engagement_id||""))delete p2.engagement_id;
        appel(sb,"acrb_parking_regler",{p:p2},bt,f.querySelector("[data-err]"),function(){gestion(el,sb,ok);});};
      f.onsubmit=function(e){e.preventDefault();envoyer(f.querySelector("[type=submit]"),{},"✓ Réglages enregistrés.");};
      var on=f.querySelector("[data-on]"),conf=f.querySelector("[data-conf]");if(on){on.onclick=function(){conf.hidden=false;conf.scrollIntoView({block:"nearest"});};
        conf.querySelector("[data-on-non]").onclick=function(){conf.hidden=true;};
        var oui=conf.querySelector("[data-on-ok]");oui.onclick=function(){envoyer(oui,{actif:true,engagement_id:f.engagement_id.value},"✓ Essai allumé.");};}
      var off=f.querySelector("[data-off]");if(off)off.onclick=function(){if(sur(off,"Toucher encore pour éteindre"))envoyer(off,{actif:false},"✓ Essai éteint.");};}
    var g=el.querySelector("[data-four]");
    if(g){g.onsubmit=function(e){e.preventDefault();appel(sb,"acrb_parking_fournisseur_acces",{p_email:g.email.value,p_mode:g.mode.value,p_actif:true},g.querySelector("[type=submit]"),g.querySelector("[data-errf]"),function(){gestion(el,sb,"✓ Accès ouvert.");});};
      el.querySelectorAll("[data-fa]").forEach(function(bt){bt.onclick=function(){appel(sb,"acrb_parking_fournisseur_regler",{p_email:bt.closest("[data-f]").dataset.f,p_actif:bt.dataset.fa==="1"},bt,g.querySelector("[data-errf]"),function(){gestion(el,sb,"✓ Accès mis à jour.");});};});}
  });}

/* ---------------------------------------------------------------- Interparking */
function fournisseur(el,sb,msg){style();el.classList.add("pk");
  return sb.rpc("acrb_parking_fourn_etat").then(function(x){
    if(x.error||!x.data||!x.data.titres){el.innerHTML='<div class="ko" role="alert">'+esc(x.error?(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message):"Le module n’est pas encore installé.")+'</div>';return;}
    var d=x.data,T=d.titres,C2=d.commandes,p=d.pilote;
    var tot=C2.filter(function(c){return c.statut==="confirmee";}).reduce(function(a,c){a.q+=c.quantite;a.co+=+c.facturer_commercant;a.ac+=+c.facturer_acrb;a.re+=+c.remise;return a;},{q:0,co:0,ac:0,re:0});
    var opt=T.map(function(t){return '<option value="'+t.id+'">'+esc(t.libelle)+'</option>';}).join("");
    el.innerHTML=(msg?'<div class="ok" role="status">'+esc(msg)+'</div>':'')+
      '<div class="info"><b>'+(d.ouvert?"Essai ouvert du "+fd(p.debut)+" au "+fd(p.fin)+".":"Essai pas encore ouvert : vous pouvez préparer vos titres et vos lots.")+'</b> Vous facturez directement chaque commerçant sa part, et l’ACRB sa participation ('+eur(p.part_acrb)+' par bon'+(p.plafond_etab?', '+eur(p.plafond_etab)+' au plus par établissement et par an':'')+'). Le commerçant vous paie <b>avant</b> de recevoir ses bons : touchez « Paiement reçu » dès que son paiement arrive.'+(p.jour_2h?" Jour « 2 heures » : "+JOURS[p.jour_2h]+".":" Jour « 2 heures » : à choisir avec vos chiffres d’occupation.")+'</div>'+
      '<div class="k"><div><b data-k="confirmes">'+tot.q+'</b><span>bons confirmés</span></div><div><b>'+eur(tot.co)+'</b><span>à facturer aux commerçants</span></div><div><b data-k="acrb">'+eur(tot.ac)+'</b><span>part de l’ACRB</span></div><div><b>'+eur(tot.re)+'</b><span>votre remise</span></div></div><div data-msg></div>'+
      '<h3>Commandes</h3>'+(C2.length?C2.map(function(c){return '<div class="it" data-cde="'+c.id+'"><b>'+esc(c.enseigne)+'</b>'+st(c.statut)+'<p>'+fd(c.le)+' · '+c.quantite+' × '+esc(c.titre)+' à '+eur(c.prix)+' · à facturer au commerçant '+eur(c.facturer_commercant)+', à l’ACRB '+eur(c.facturer_acrb)+'</p>'+
          '<p>'+esc(c.adresse)+' · '+(c.societes||[]).map(function(s){return esc(s.denomination)+(s.bce?' · BCE '+esc(s.bce):'');}).join(', ')+' · '+esc(c.contact)+'</p>'+
          (c.statut==="demandee"?'<div class="g"><label>N° de facture (facultatif)<input data-fact maxlength="60" data-aide="Visible par le commerçant."></label><label>Motif d’un refus<input data-motif maxlength="300" data-aide="Obligatoire pour refuser : le commerçant le lit."></label></div><div class="b"><button class="btn" type="button" data-dec="confirmee" data-aide="Attribue les numéros au commerçant, depuis vos lots.">Confirmer</button><button class="btn d" type="button" data-dec="refusee" data-aide="Refuse la commande ; rien n’est attribué.">Refuser</button></div>':'')+
          (c.statut==="confirmee"?'<p>Numéros : '+esc(c.numeros.length>12?c.numeros.slice(0,6).join(", ")+" … "+c.numeros[c.numeros.length-1]:c.numeros.join(", "))+' · '+c.utilises+' utilisé(s)</p><div class="g"><label>N° de facture<input data-fact maxlength="60" value="'+esc(c.facture_ref||"")+'" data-aide="Visible par le commerçant."></label></div><div class="b"><button class="btn o" type="button" data-dec="facture" data-aide="Note le numéro de votre facture.">Noter la facture</button>'+(c.paye_le?'<span class="st ok">Payée le '+fd(c.paye_le)+'</span>':'<button class="btn" type="button" data-dec="payee" data-aide="Le commerçant a payé votre facture : ses bons deviennent remettables à ses clients.">Paiement reçu</button>')+'</div>':'')+'</div>';}).join(""):'<p>Aucune commande pour l’instant.</p>')+
      '<h3>Vos titres</h3>'+T.map(function(t){return '<div class="it"><b>'+esc(t.libelle)+'</b>'+(t.actif?'<span class="st ok">Proposé</span>':'<span class="st">Masqué</span>')+'<p>'+eur(t.prix)+' au lieu de '+eur(t.prix_public)+' · stock '+t.stock+' · offerts en stock '+t.stock_offert+'</p><div class="b"><button class="btn d" type="button" data-mod="'+t.id+'" data-aide="Reprend ce titre dans le formulaire pour le modifier.">Modifier</button></div></div>';}).join("")+
      '<details'+(T.length?'':' open')+' data-dt><summary data-aide="Publier ou modifier un bon et son prix.">Publier un titre</summary><form data-titre novalidate><input type="hidden" name="id"><label class="l">Nom<input name="libelle" maxlength="60" placeholder="Bon 1 heure" data-aide="Le nom lu par les commerçants."></label><label>Durée (heures)<input name="duree_heures" type="number" min="1" max="24" value="1" data-aide="Durée offerte par un bon."></label><label>Prix public (€)<input name="prix_public" inputmode="decimal" placeholder="3,60" data-aide="Le tarif affiché au parking."></label><label>Prix convenu, TVA comprise (€)<input name="prix" inputmode="decimal" data-aide="Ce que vous facturez par bon, part de l’ACRB comprise."></label><label class="ck"><input type="checkbox" name="actif" checked data-aide="Décoché : le titre n’est plus proposé à la commande."><span>Proposé à la commande</span></label><div class="l b"><button class="btn" type="submit" data-aide="Publie ce titre.">Enregistrer le titre</button></div><div class="l" data-err></div></form></details>'+
      (T.length?'<h3>Déposer un lot</h3><form data-lot novalidate><label>Titre<select name="titre_id" data-aide="Le bon auquel appartiennent ces numéros.">'+opt+'</select></label><label>Votre référence<input name="reference" maxlength="60" data-aide="Facultatif : votre numéro de lot."></label>'+
        '<label>Préfixe (facultatif)<input name="prefixe" maxlength="12" data-aide="Placé devant chaque numéro."></label><label>Valable jusqu’au<input type="date" name="valide_jusqu_au" data-aide="Facultatif."></label><label>Premier numéro<input name="premier" inputmode="numeric" maxlength="12" data-aide="Les zéros du début sont gardés."></label><label>Dernier numéro<input name="dernier" inputmode="numeric" maxlength="12" data-aide="5 000 bons au plus par lot."></label>'+
        '<label class="l">Ou la liste des codes, un par ligne<textarea name="codes" data-aide="Remplace les premier et dernier numéros."></textarea></label><label class="l ck"><input type="checkbox" name="electronique" data-aide="Cochez seulement si votre caisse lit ce code sur l’écran d’un téléphone : le commerçant peut alors l’envoyer au client."><span>Codes lus à la caisse sur téléphone (envoi au client possible)</span></label><label class="l ck"><input type="checkbox" name="offert" data-aide="Second bon du jour « 2 heures », payé par vous."><span>Bons offerts par Interparking (jour « 2 heures »)</span></label><div class="l b"><button class="btn" type="submit" data-aide="Ajoute ces numéros au stock.">Déposer le lot</button></div><div class="l" data-err></div></form>':'')+
      (d.lots.length?'<details><summary data-aide="Les lots déjà déposés.">Lots déposés ('+d.lots.length+')</summary>'+d.lots.map(function(l){return '<div class="it"><b>'+l.nombre+' × '+esc(l.titre)+'</b><p>'+esc(l.premier)+' à '+esc(l.dernier)+' · '+fd(l.le)+(l.reference?' · '+esc(l.reference):'')+(l.electronique?' · électronique':' · papier')+(l.offert?' · offerts':'')+'</p></div>';}).join("")+'</details>':'')+
      '<h3>Numéros utilisés à la caisse</h3><form data-util novalidate><label class="l">Collez les numéros lus (rapport du mois), séparés par des retours à la ligne<textarea name="codes" data-aide="Chaque commerçant voit alors combien de ses bons ont servi."></textarea></label><div class="l b"><button class="btn o" type="submit" data-aide="Marque ces numéros comme utilisés.">Marquer utilisés</button></div><div class="l" data-err></div></form>';
    var haut=el.querySelector("[data-msg]");
    el.querySelectorAll("[data-dec]").forEach(function(b){b.onclick=function(){var it=b.closest("[data-cde]"),m=it.querySelector("[data-motif]"),fa=it.querySelector("[data-fact]"),dec=b.dataset.dec;
      if(dec==="refusee"&&!sur(b,"Toucher encore pour refuser"))return;
      var z=it.querySelector("[data-z]");if(!z){z=document.createElement("div");z.setAttribute("data-z","");it.appendChild(z);}
      appel(sb,"acrb_parking_commande_decider",{p_id:+it.dataset.cde,p_decision:dec,p_motif:m?m.value:null,p_facture:fa?fa.value:null},b,z,function(){fournisseur(el,sb,dec==="confirmee"?"✓ Commande confirmée : les numéros sont attribués.":dec==="refusee"?"✓ Commande refusée.":dec==="payee"?"✓ Paiement noté : les bons sont disponibles chez le commerçant.":"✓ Facture notée.");});};});
    var ft=el.querySelector("[data-titre]");
    el.querySelectorAll("[data-mod]").forEach(function(b){b.onclick=function(){var t=T.filter(function(x){return String(x.id)===b.dataset.mod;})[0];el.querySelector("[data-dt]").open=true;ft.id.value=t.id;ft.libelle.value=t.libelle;ft.duree_heures.value=t.duree_heures;ft.prix_public.value=t.prix_public;ft.prix.value=t.prix;ft.actif.checked=t.actif;ft.scrollIntoView({block:"center"});};});
    ft.onsubmit=function(e){e.preventDefault();appel(sb,"acrb_parking_titre_enregistrer",{p:{id:ft.id.value,libelle:ft.libelle.value,duree_heures:ft.duree_heures.value,prix_public:ft.prix_public.value,prix:ft.prix.value,actif:ft.actif.checked}},ft.querySelector("[type=submit]"),ft.querySelector("[data-err]"),function(){fournisseur(el,sb,"✓ Titre enregistré.");});};
    var fl=el.querySelector("[data-lot]");
    if(fl)fl.onsubmit=function(e){e.preventDefault();var codes=fl.codes.value.split(/[\s,;]+/).filter(Boolean);
      appel(sb,"acrb_parking_lot_deposer",{p:{titre_id:+fl.titre_id.value,reference:fl.reference.value,prefixe:fl.prefixe.value,premier:fl.premier.value.trim(),dernier:fl.dernier.value.trim(),codes:codes.length?codes:null,valide_jusqu_au:fl.valide_jusqu_au.value,electronique:fl.electronique.checked,offert:fl.offert.checked}},fl.querySelector("[type=submit]"),fl.querySelector("[data-err]"),function(r){fournisseur(el,sb,"✓ Lot déposé : "+r.nombre+" bons.");});};
    var fu=el.querySelector("[data-util]");
    fu.onsubmit=function(e){e.preventDefault();appel(sb,"acrb_parking_utilises",{p_codes:fu.codes.value.split(/[\s,;]+/).filter(Boolean)},fu.querySelector("[type=submit]"),fu.querySelector("[data-err]"),function(r){fournisseur(el,sb,"✓ "+r.marques+" numéro(s) marqué(s)."+(r.ignores.length?" Inconnus ou déjà notés : "+r.ignores.join(", ")+".":""));});};
  });}
window.PARKING={commercant:commercant,gestion:gestion,fournisseur:fournisseur};
})();
