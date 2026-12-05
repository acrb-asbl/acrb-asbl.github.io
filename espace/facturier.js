/* Facturier du trésorier (demande 107, Karim, 05/12/2026) et fiche client complète (demande 104, Amir).
   - Nouvelle facture à plusieurs lignes : client choisi parmi les membres, ou retrouvé par son numéro de TVA (fichier des entreprises
     de la rue + annuaire Peppol), lignes, échéance, total ; numérotation continue par la base (acrb_facture_emettre).
   - Pour chaque facture : PDF officiel (moteur commun doc-acrb.js, logo, QR de paiement) et fichier Peppol (UBL BIS 3.0, catégorie
     « O » : association non assujettie à la TVA). L'envoi par un point d'accès Peppol se branchera derrière ce bouton.
      - « Envoyer par courriel » : PDF produit sans téléchargement (pdf(f,{telecharger:false})), déposé dans le bucket privé acrb-actes
     (factures/<année>/<numéro>.pdf, même brique que les PV), puis acrb_facture_courriel le met dans la file acrb_mails avec la pièce jointe.
   Expose window.FACTURIER = { init(sb), pdf(f,opt), ubl(f), ublXml(f), envoyer(f,bouton,dire), lier(sb) }. */
(function(){
var sb,MB=[],cible=null,ent=null,lignes=[{designation:"",quantite:"1",prix:""}];
var AS=function(){return (window.DOCACRB&&window.DOCACRB.AS)||{abr:"ACRB asbl",nom:"Association des Commerçants des rues de Brabant, Liedts et Gallait",num:"0468.701.030",siege:"Quai des Usines 160, 1000 Bruxelles",iban:"BE63 0004 5568 7408",courriel:"info@shoppingbrabant.be"};};
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function xml(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c];});}
function num(s){s=String(s==null?"":s).replace(/[^0-9,.\-]/g,"");if(s.indexOf(",")>=0&&s.indexOf(".")>=0){s=s.lastIndexOf(",")>s.lastIndexOf(".")?s.replace(/\./g,"").replace(",","."):s.replace(/,/g,"");}else s=s.replace(",",".");return s===""?NaN:+s;}
function eur(n){return (Math.round(n*100)/100).toLocaleString("fr-BE",{minimumFractionDigits:2,maximumFractionDigits:2})+" €";}
function d2(s){return s?String(s).slice(8,10)+"/"+String(s).slice(5,7)+"/"+String(s).slice(0,4):"";}
function bceFmt(n){n=String(n||"").replace(/\D/g,"");return n.length===10?n.slice(0,4)+"."+n.slice(4,7)+"."+n.slice(7):n;}
function charger(u,ok){if(ok())return Promise.resolve();return new Promise(function(r,k){var s=document.createElement("script");s.src=u;s.onload=r;s.onerror=function(){k(new Error("bibliothèque indisponible"));};document.head.appendChild(s);});}
function libs(){return charger("https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js",function(){return !!window.PDFLib;}).then(function(){return charger("https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js",function(){return !!window.qrcode;});});}
function telecharger(blob,nom){var u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=nom;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove();},2000);}
function msg(t,k){var e=$("fz_msg");if(e){e.className="fz_msg"+(k?" "+k:"");e.textContent=t||"";}}
var CSS='.fz{border:1px solid var(--line,#dfe3ea);background:#fff;padding:12px 14px;margin:10px 0}.fz h3{margin:0 0 6px;font:800 15px "Libre Franklin",Arial,sans-serif}'+
 '.fz_g{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin:6px 0}.fz input,.fz select{padding:9px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff;min-width:0;width:100%;box-sizing:border-box;min-height:42px}'+
 '.fz label{font-size:13px;color:#5f6675;display:grid;gap:3px}.fz_l{display:grid;grid-template-columns:minmax(0,1fr) 90px 120px 110px 44px;gap:6px;align-items:center;margin-top:6px}.fz_l b{font-size:14px;text-align:right}'+
 '.fz_l.h{font:700 12px "Libre Franklin",Arial,sans-serif;color:#5f6675;margin-top:10px}.fz_tot{text-align:right;font:800 17px "Libre Franklin",Arial,sans-serif;margin-top:8px}'+
 '.fz_ent{border-left:4px solid #af4057;background:#fafbfc;padding:8px 10px;font-size:14px;margin-top:6px;overflow-wrap:anywhere}.fz_msg{font-size:14px;font-weight:600;margin-top:6px}.fz_msg.ok{color:#1f8a4c}.fz_msg.bad{color:#b23a2b}'+
 '.fz .btn{margin:6px 6px 0 0}.fz_x{min-height:42px;min-width:44px;border:1px solid #c6ccd6;background:#fff;cursor:pointer;font-size:18px}'+
 '@media(max-width:700px){.fz_l{grid-template-columns:80px minmax(0,1fr) 44px;padding-bottom:8px;border-bottom:1px solid #eef0f4}.fz_l [data-k=designation]{grid-column:1/-1}.fz_l b{display:none}.fz_l.h{display:none}}';

function ecran(){var b=$("fz_box");if(!b)return;
  b.innerHTML='<div class="fz"><h3>Nouvelle facture</h3>'+
  '<div class="fz_g"><label>Membre<input id="fz_m" list="fz_ml" placeholder="Nom ou société du membre" autocomplete="off" data-aide="Choisissez un membre du registre : ses coordonnées remplissent la facture."><datalist id="fz_ml"></datalist></label>'+
  '<label>Ou numéro de TVA / d’entreprise<input id="fz_tva" placeholder="BE0123.456.789" inputmode="text" data-aide="Tapez le numéro : la société, l’adresse et l’inscription Peppol sont retrouvées toutes seules."></label></div>'+
  '<button class="btn o" type="button" id="fz_ch" data-aide="Cherche la société dans le fichier des entreprises de la rue et vérifie si elle reçoit les factures par Peppol.">Chercher ce numéro</button>'+
  '<div id="fz_ent"></div>'+
  '<div class="fz_g"><label>Client (nom ou société)<input id="fz_nom" data-aide="Nom qui apparaîtra sur la facture."></label><label>Rue et numéro<input id="fz_rue" data-aide="Adresse du client sur la facture."></label>'+
  '<label>Code postal<input id="fz_cp" inputmode="numeric" data-aide="Code postal du client."></label><label>Commune<input id="fz_com" data-aide="Commune du client."></label>'+
  '<label>Courriel<input id="fz_mail" type="email" data-aide="Adresse où la facture sera envoyée."></label><label>Échéance<input id="fz_ech" type="date" data-aide="Date limite de paiement, 30 jours par défaut."></label></div>'+
  '<div class="fz_l h"><span>Désignation</span><span>Quantité</span><span>Prix unitaire</span><span>Total</span><span></span></div><div id="fz_lignes"></div>'+
  '<button class="btn o" type="button" id="fz_add" data-aide="Ajoute une ligne à la facture.">Ajouter une ligne</button>'+
  '<div class="fz_tot" id="fz_tot">Total : 0,00 €</div><div style="font-size:13px;color:#5f6675;text-align:right">Association non assujettie à la TVA : TVA non applicable.</div>'+
  '<button class="btn" type="button" id="fz_go" data-aide="Vérifie la facture ; un second clic l’émet. Une facture émise ne se modifie plus : on la corrige par une note de crédit.">Émettre la facture</button>'+
  '<div class="fz_msg" id="fz_msg" role="status"></div><div id="fz_res"></div></div>';
  var e=new Date(Date.now()+30*864e5);$("fz_ech").value=e.toISOString().slice(0,10);
  $("fz_ml").innerHTML=MB.map(function(m){return '<option value="'+esc(etiquette(m))+'">';}).join("");
  $("fz_m").onchange=function(){var v=this.value,m=MB.filter(function(x){return etiquette(x)===v;})[0];cible=m||null;if(m){remplir({nom:m.societe||m.nom,rue:m.rue||"",cp:m.cp||"",commune:m.commune||"",email:m.email||""});if(m.bce){$("fz_tva").value="BE"+m.bce;chercher();}}};
  $("fz_ch").onclick=chercher;$("fz_tva").onkeydown=function(ev){if(ev.key==="Enter"){ev.preventDefault();chercher();}};
  $("fz_add").onclick=function(){lignes.push({designation:"",quantite:"1",prix:""});dessinerLignes();};
  $("fz_go").onclick=emettre;dessinerLignes();}
function etiquette(m){return m.nom+(m.societe&&m.societe!==m.nom?" — "+m.societe:"")+(m.email?" ("+m.email+")":"");}
function remplir(o){if(o.nom!=null)$("fz_nom").value=o.nom;if(o.rue!=null)$("fz_rue").value=o.rue;if(o.cp!=null)$("fz_cp").value=o.cp;if(o.commune!=null)$("fz_com").value=o.commune;if(o.email!=null&&o.email)$("fz_mail").value=o.email;}
function dessinerLignes(){var z=$("fz_lignes");z.innerHTML=lignes.map(function(l,i){return '<div class="fz_l" data-i="'+i+'"><input data-k="designation" value="'+esc(l.designation)+'" placeholder="Cotisation 2027, emplacement…" data-aide="Ce qui est facturé."><input data-k="quantite" value="'+esc(l.quantite)+'" inputmode="decimal" placeholder="Qté" aria-label="Quantité" data-aide="Quantité."><input data-k="prix" value="'+esc(l.prix)+'" inputmode="decimal" placeholder="Prix unitaire" aria-label="Prix unitaire" data-aide="Prix d’une unité, en euros."><b data-t></b><button class="fz_x" type="button" data-del aria-label="Retirer la ligne" data-aide="Retire cette ligne.">×</button></div>';}).join("");
  z.querySelectorAll("input").forEach(function(inp){inp.oninput=function(){var i=+inp.closest(".fz_l").dataset.i;lignes[i][inp.dataset.k]=inp.value;total();};});
  z.querySelectorAll("[data-del]").forEach(function(b){b.onclick=function(){var i=+b.closest(".fz_l").dataset.i;lignes.splice(i,1);if(!lignes.length)lignes.push({designation:"",quantite:"1",prix:""});dessinerLignes();};});total();}
function total(){var t=0;document.querySelectorAll("#fz_lignes .fz_l").forEach(function(r,i){var l=lignes[i],q=num(l.quantite),p=num(l.prix),s=(isNaN(q)?1:q)*(isNaN(p)?0:p);t+=s;r.querySelector("[data-t]").textContent=l.designation||l.prix?eur(s):"";});$("fz_tot").textContent="Total : "+eur(t);return t;}
function chercher(){var v=$("fz_tva").value.trim(),z=$("fz_ent");if(!v){msg("Tapez d’abord un numéro de TVA ou d’entreprise.","bad");return;}z.innerHTML='<div class="fz_ent">Recherche…</div>';
  sb.rpc("acrb_entreprise_chercher",{p_num:v}).then(function(x){if(x.error){z.innerHTML="";msg(x.error.message,"bad");return;}var r=x.data;ent=r;var e=r.entreprise;
    if(r.membre&&!cible){cible=MB.filter(function(m){return m.id===r.membre.id;})[0]||null;if(cible)$("fz_m").value=etiquette(cible);}
    if(e)remplir({nom:$("fz_nom").value||e.denomination||e.enseigne,rue:$("fz_rue").value||e.rue||"",cp:$("fz_cp").value||e.cp||"",commune:$("fz_com").value||e.commune||"",email:$("fz_mail").value?null:e.email});
    var h='<div class="fz_ent"><b>'+esc(e?(e.denomination||e.enseigne||"Société"):"Société absente du fichier de la rue")+'</b> · TVA '+esc(r.tva.slice(0,2)+bceFmt(r.bce))+(e?' · '+esc([e.forme,e.rue,e.cp].filter(Boolean).join(", ")):' · <a href="'+esc(r.lien_bce)+'" target="_blank" rel="noopener">voir la fiche à la BCE</a>')+
      (r.membre?'<br>Membre : '+esc(r.membre.nom):'')+'<br><span id="fz_pp">Peppol : vérification…</span>'+(cible?'<br><button class="btn o" type="button" id="fz_sv" data-aide="Enregistre la société, le numéro, l’adresse et le résultat Peppol dans la fiche du membre.">Compléter la fiche du membre</button>':'')+'</div>';
    z.innerHTML=h;
    sb.functions.invoke("acrb-peppol",{body:{bce:[r.bce]}}).then(function(p){var s=p&&p.data&&p.data.resultats&&p.data.resultats[0];var t=$("fz_pp");ent.peppol=s||null;
      if(t)t.textContent=!s||s.erreur?"Peppol : annuaire injoignable pour l’instant.":s.inscrit&&s.factures?"Peppol : inscrite, reçoit les factures électroniques.":s.inscrit?"Peppol : inscrite, mais pas pour les factures.":"Peppol : pas inscrite (la facture partira en PDF par courriel).";});
    var sv=$("fz_sv");if(sv)sv.onclick=function(){sv.disabled=true;var o={societe:e?(e.denomination||e.enseigne):$("fz_nom").value,forme:e&&e.forme,bce:r.bce,rue:$("fz_rue").value,cp:$("fz_cp").value,commune:$("fz_com").value};
      if(ent.peppol&&!ent.peppol.erreur)o.peppol_ok=!!(ent.peppol.inscrit&&ent.peppol.factures);
      sb.rpc("acrb_membre_completer",{p_id:cible.id,p:o}).then(function(y){if(y.error){sv.disabled=false;msg(y.error.message,"bad");return;}msg("Fiche du membre complétée.","ok");});};
  });}
var pret=false;
function emettre(){var b=$("fz_go"),t=total(),ls=lignes.filter(function(l){return l.designation.trim();});
  if(!$("fz_nom").value.trim()){msg("Indiquez le client.","bad");return;}if(!ls.length){msg("Ajoutez au moins une ligne avec sa désignation.","bad");return;}
  if(ls.some(function(l){return isNaN(num(l.prix));})){msg("Chaque ligne doit avoir un prix.","bad");return;}
  if(!pret){pret=true;b.textContent="Confirmer : émettre "+eur(t)+" à "+$("fz_nom").value.trim();msg("Vérifiez puis confirmez. Une facture émise ne se modifie plus.","");setTimeout(function(){if(pret){pret=false;b.textContent="Émettre la facture";}},15000);return;}
  pret=false;b.disabled=true;msg("Émission…");
  var c={nom:$("fz_nom").value.trim(),rue:$("fz_rue").value.trim(),cp:$("fz_cp").value.trim(),commune:$("fz_com").value.trim(),email:$("fz_mail").value.trim()};
  if(ent){c.bce=ent.bce;if(ent.peppol&&!ent.peppol.erreur)c.peppol_ok=!!(ent.peppol.inscrit&&ent.peppol.factures);}
  sb.rpc("acrb_facture_emettre",{p:{membre_id:cible?cible.id:null,client:c,lignes:ls,echeance:$("fz_ech").value}}).then(function(x){b.disabled=false;b.textContent="Émettre la facture";
    if(x.error){msg(x.error.message,"bad");return;}var f=x.data;msg("Facture "+f.numero+" émise : "+eur(+f.montant)+".","ok");
    $("fz_res").innerHTML='<button class="btn" type="button" id="fz_pdf" data-aide="Télécharge la facture en PDF, avec le logo et le QR de paiement.">PDF de la facture '+esc(f.numero)+'</button><button class="btn o" type="button" id="fz_ubl" data-aide="Télécharge le fichier électronique Peppol de cette facture (format UBL), pour le logiciel comptable du client.">Fichier Peppol</button><button class="btn o" type="button" id="fz_mail" data-aide="Met un courriel au client dans la file d’envoi, avec le PDF en pièce jointe, la communication structurée et le compte de l’ACRB. Il part quand la file est confirmée (page Envois).">Envoyer par courriel</button>';
    $("fz_pdf").onclick=function(){pdf(f);};$("fz_ubl").onclick=function(){ubl(f);};$("fz_mail").onclick=function(){envoyer(f,this,function(ok,t){msg(t,ok?"ok":"bad");}).then(function(r){if(r&&window.ACRB_FACT&&window.ACRB_FACT.rendre)window.ACRB_FACT.rendre();});};
    lignes=[{designation:"",quantite:"1",prix:""}];cible=null;ent=null;$("fz_ent").innerHTML="";["fz_m","fz_tva","fz_nom","fz_rue","fz_cp","fz_com","fz_mail"].forEach(function(i){$(i).value="";});dessinerLignes();
    if(window.ACRB_FACT&&window.ACRB_FACT.rendre)window.ACRB_FACT.rendre();});}

/* ---------- PDF officiel ---------- */
function lignesDe(f){return Array.isArray(f.lignes)&&f.lignes.length?f.lignes:[{designation:f.objet,quantite:1,prix:+f.montant,total:+f.montant}];}
function clientDe(f){var c=f.client||{};return {nom:c.nom||f.nom||"",rue:c.rue||"",cp:c.cp||"",commune:c.commune||"",adresse:c.adresse||"",email:c.email||f.email||"",bce:c.bce||"",pays:c.pays||"BE"};}
function epc(f){var a=AS(),iban=String(a.iban||"").replace(/\s+/g,"");return ["BCD","002","1","SCT","",a.abr,iban,"EUR"+(Math.abs(+f.montant)).toFixed(2),"","",String(f.communication||f.numero||"").replace(/\s+/g,""),""].join("\n");}
function nomPdf(f){return (+f.montant<0?"Note-de-credit-":"Facture-")+String(f.numero||f.id).replace(/[^\w.\-]+/g,"-")+".pdf";}
/* opt.telecharger === false : rend le PDF (Blob) sans le télécharger ni écrire de message ; une erreur est alors remontée à l’appelant. */
function pdf(f,opt){opt=opt||{};var muet=opt.telecharger===false,a=AS(),c=clientDe(f),nc=+f.montant<0,L=lignesDe(f);if(!muet)msg("Préparation du PDF…");
  var avisP=(sb&&f.id&&!nc&&f.statut!=="payee")?sb.rpc("acrb_dom_avis",{p_facture:f.id}).then(function(x){return x&&!x.error&&x.data?x.data:null;},function(){return null;}):Promise.resolve(null);
  return Promise.all([libs(),avisP]).then(function(rs){var avis=rs[1];
    var blocs=[{h:(nc?"Note de crédit ":"Facture ")+f.numero},
      {kv:[["Date d’émission",d2(f.date_emission)]].concat(nc&&f.avoir_de_numero?[["Sur la facture",f.avoir_de_numero]]:[]).concat([["Échéance",nc?"—":d2(f.echeance)],["Communication structurée",f.communication||"—"]])},
      {h2:"Client"},{p:[c.nom,c.rue||c.adresse,[c.cp,c.commune].filter(Boolean).join(" "),c.bce?"N° d’entreprise "+bceFmt(c.bce):"",c.email].filter(Boolean).join("\n")},
      {table:{cols:["Désignation","Quantité","Prix unitaire","Total"],w:[5,1.2,1.6,1.6],droite:[1,2,3],rows:L.map(function(l){return [l.designation,String(+l.quantite).replace(".",","),eur(+l.prix),eur(+l.total)];})}},
      {pb:(nc?"Total crédité : ":"Total à payer : ")+eur(+f.montant)},
      {pi:f.mention_tva||"Association non assujettie à la TVA : TVA non applicable."}];
    if(avis&&avis.texte){blocs.push({h2:"Paiement par domiciliation"},{encadre:avis.texte});}
    else if(!nc&&f.statut!=="payee"){blocs.push({h2:"Paiement"},{kv:[["Compte",a.iban],["Bénéficiaire",a.abr],["Communication",f.communication||f.numero]]},{qr:epc(f),taille:120,legende:"Scannez avec votre application bancaire : montant et communication sont remplis."});}
    else if(f.statut==="payee")blocs.push({pb:"Payée le "+d2(f.paye_le)+". Merci."});
    blocs.push({f:"Facture émise par la plateforme de gestion de l’ACRB · "+a.courriel});
    return window.DOCACRB.pdf(blocs,(nc?"Note de crédit ":"Facture ")+f.numero,{reference:f.numero});
  }).then(function(blob){if(muet)return blob;telecharger(blob,nomPdf(f));msg("PDF de "+f.numero+" téléchargé.","ok");return blob;}).catch(function(e){if(muet)throw e;msg("PDF impossible : "+(e.message||e),"bad");});}

/* ---------- Envoi par courriel (file acrb_mails, pièce jointe déposée dans acrb-actes) ---------- */
function cheminPdf(f){return "factures/"+(String(f.date_emission||"").slice(0,4)||String(new Date().getFullYear()))+"/"+nomPdf(f);}
function adresseDe(f){var c=f.client||{};return String(c.email||f.email||"").trim();}
/* Premier clic : le bouton demande confirmation (adresse visible) ; second clic dans les 12 s : PDF, dépôt, mise en file. dire(ok, texte) affiche le résultat. */
function envoyer(f,b,dire){dire=dire||function(ok,t){msg(t,ok?"ok":"bad");};if(!f){dire(false,"Pièce introuvable.");return Promise.resolve(null);}
  var dest=adresseDe(f),nc=+f.montant<0,lib=b?b.textContent:"";
  if(b&&!b.dataset.pret){if(!dest){dest=(window.prompt("Adresse de courriel du client pour "+f.numero+" :","")||"").trim();if(!dest){dire(false,"Envoi annulé : aucune adresse de courriel.");return Promise.resolve(null);}b.dataset.dest=dest;}
    b.dataset.pret="1";b.dataset.lib=lib;b.textContent="Confirmer l’envoi à "+dest;dire(true,"Vérifiez l’adresse puis confirmez : "+(nc?"la note de crédit ":"la facture ")+f.numero+" partira avec la prochaine confirmation de la file d’envoi.");
    setTimeout(function(){if(b.dataset.pret){delete b.dataset.pret;b.textContent=b.dataset.lib||lib;}},12000);return Promise.resolve(null);}
  var saisie=b?(b.dataset.dest||""):"";if(b){delete b.dataset.pret;b.disabled=true;b.textContent="Envoi…";}
  var fin=function(){if(b){b.disabled=false;b.textContent=b.dataset.lib||lib;}},chemin=cheminPdf(f);
  return pdf(f,{telecharger:false}).then(function(blob){return sb.storage.from("acrb-actes").upload(chemin,blob,{upsert:true,contentType:"application/pdf"});})
    .then(function(u){if(u&&u.error)throw u.error;return sb.rpc("acrb_facture_courriel",{p_id:f.id,p_chemin:chemin,p_email:saisie||null});})
    .then(function(x){if(x.error)throw x.error;var r=x.data||{};f.envoyee_le=f.envoyee_le||new Date().toISOString();fin();
      dire(true,(nc?"Note de crédit ":"Facture ")+f.numero+" mise dans la file d’envoi pour "+(r.destinataire||dest)+", avec le PDF en pièce jointe. Elle part à la prochaine confirmation de la file (page Envois).");return r;})
    .catch(function(e){fin();dire(false,"Courriel non préparé : "+(e&&e.message||e));return null;});}

/* ---------- Fichier Peppol (UBL 2.1, Peppol BIS Billing 3.0) ---------- */
function ublXml(f){var a=AS(),c=clientDe(f),nc=+f.montant<0,L=lignesDe(f),tag=nc?"CreditNote":"Invoice",m=function(n){return Math.abs(+n).toFixed(2);};
  var bce=String(a.num).replace(/\D/g,""),cb=String(c.bce||"").replace(/\D/g,""),tot=m(f.montant);
  var o='<?xml version="1.0" encoding="UTF-8"?>\n<'+tag+' xmlns="urn:oasis:names:specification:ubl:schema:xsd:'+tag+'-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">\n'+
  ' <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0</cbc:CustomizationID>\n <cbc:ProfileID>urn:fdc:peppol.eu:2017:poacc:billing:01:1.0</cbc:ProfileID>\n'+
  ' <cbc:ID>'+xml(f.numero)+'</cbc:ID>\n <cbc:IssueDate>'+String(f.date_emission).slice(0,10)+'</cbc:IssueDate>\n'+(nc?'':' <cbc:DueDate>'+String(f.echeance).slice(0,10)+'</cbc:DueDate>\n')+
  ' <cbc:'+tag+'TypeCode>'+(nc?'381':'380')+'</cbc:'+tag+'TypeCode>\n <cbc:Note>'+xml(f.mention_tva||"Association non assujettie à la TVA : TVA non applicable.")+'</cbc:Note>\n <cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>\n'+
  ' <cbc:BuyerReference>'+xml(f.numero)+'</cbc:BuyerReference>\n'+
  (nc&&f.avoir_de_numero?' <cac:BillingReference><cac:InvoiceDocumentReference><cbc:ID>'+xml(f.avoir_de_numero)+'</cbc:ID></cac:InvoiceDocumentReference></cac:BillingReference>\n':'')+
  ' <cac:AccountingSupplierParty><cac:Party>\n  <cbc:EndpointID schemeID="0208">'+bce+'</cbc:EndpointID>\n  <cac:PartyName><cbc:Name>'+xml(a.abr)+'</cbc:Name></cac:PartyName>\n'+
  '  <cac:PostalAddress><cbc:StreetName>Quai des Usines 160</cbc:StreetName><cbc:CityName>Bruxelles</cbc:CityName><cbc:PostalZone>1000</cbc:PostalZone><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress>\n'+
  '  <cac:PartyLegalEntity><cbc:RegistrationName>'+xml(a.nom)+'</cbc:RegistrationName><cbc:CompanyID schemeID="0208">'+bce+'</cbc:CompanyID></cac:PartyLegalEntity>\n'+
  '  <cac:Contact><cbc:ElectronicMail>'+xml(a.courriel)+'</cbc:ElectronicMail></cac:Contact>\n </cac:Party></cac:AccountingSupplierParty>\n'+
  ' <cac:AccountingCustomerParty><cac:Party>\n'+(cb?'  <cbc:EndpointID schemeID="0208">'+cb+'</cbc:EndpointID>\n':(c.email?'  <cbc:EndpointID schemeID="EM">'+xml(c.email)+'</cbc:EndpointID>\n':''))+
  '  <cac:PartyName><cbc:Name>'+xml(c.nom)+'</cbc:Name></cac:PartyName>\n'+
  '  <cac:PostalAddress>'+(c.rue?'<cbc:StreetName>'+xml(c.rue)+'</cbc:StreetName>':'')+(c.commune?'<cbc:CityName>'+xml(c.commune)+'</cbc:CityName>':'')+(c.cp?'<cbc:PostalZone>'+xml(c.cp)+'</cbc:PostalZone>':'')+'<cac:Country><cbc:IdentificationCode>'+xml(c.pays||"BE")+'</cbc:IdentificationCode></cac:Country></cac:PostalAddress>\n'+
  '  <cac:PartyLegalEntity><cbc:RegistrationName>'+xml(c.nom)+'</cbc:RegistrationName>'+(cb?'<cbc:CompanyID schemeID="0208">'+cb+'</cbc:CompanyID>':'')+'</cac:PartyLegalEntity>\n'+
  (c.email?'  <cac:Contact><cbc:ElectronicMail>'+xml(c.email)+'</cbc:ElectronicMail></cac:Contact>\n':'')+' </cac:Party></cac:AccountingCustomerParty>\n'+
  (nc?'':' <cac:PaymentMeans><cbc:PaymentMeansCode>30</cbc:PaymentMeansCode><cbc:PaymentID>'+xml(f.communication||f.numero)+'</cbc:PaymentID><cac:PayeeFinancialAccount><cbc:ID>'+xml(String(a.iban).replace(/\s+/g,""))+'</cbc:ID><cbc:Name>'+xml(a.abr)+'</cbc:Name></cac:PayeeFinancialAccount></cac:PaymentMeans>\n')+
  ' <cac:TaxTotal><cbc:TaxAmount currencyID="EUR">0.00</cbc:TaxAmount><cac:TaxSubtotal><cbc:TaxableAmount currencyID="EUR">'+tot+'</cbc:TaxableAmount><cbc:TaxAmount currencyID="EUR">0.00</cbc:TaxAmount>'+
  '<cac:TaxCategory><cbc:ID>O</cbc:ID><cbc:TaxExemptionReason>Not subject to VAT</cbc:TaxExemptionReason><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal>\n'+
  ' <cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID="EUR">'+tot+'</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID="EUR">'+tot+'</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID="EUR">'+tot+'</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID="EUR">'+tot+'</cbc:PayableAmount></cac:LegalMonetaryTotal>\n';
  L.forEach(function(l,i){var lt=nc?'CreditNoteLine':'InvoiceLine',qt=nc?'CreditedQuantity':'InvoicedQuantity';
    o+=' <cac:'+lt+'><cbc:ID>'+(i+1)+'</cbc:ID><cbc:'+qt+' unitCode="C62">'+Math.abs(+l.quantite)+'</cbc:'+qt+'><cbc:LineExtensionAmount currencyID="EUR">'+m(l.total)+'</cbc:LineExtensionAmount>'+
    '<cac:Item><cbc:Name>'+xml(String(l.designation).slice(0,200))+'</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>O</cbc:ID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item>'+
    '<cac:Price><cbc:PriceAmount currencyID="EUR">'+m(l.prix)+'</cbc:PriceAmount></cac:Price></cac:'+lt+'>\n';});
  return o+'</'+tag+'>\n';}
function ubl(f){var x=ublXml(f);telecharger(new Blob([x],{type:"application/xml"}),(+f.montant<0?"Note-de-credit-":"Facture-")+f.numero+".xml");
  sb.rpc("acrb_facture_peppol_noter",{p_id:f.id,p:{fichier:"ubl-bis3"}}).then(function(){});msg("Fichier Peppol de "+f.numero+" téléchargé.","ok");return x;}

function peppolEnvoyer(f){if(!f)return Promise.resolve(null);var c=clientDe(f);if(!c.bce){msg("Ce client n’a pas de numéro d’entreprise : envoyez la facture par courriel.","bad");return Promise.resolve(null);}
  msg("Envoi Peppol de "+f.numero+"…");return sb.functions.invoke("acrb-peppol-envoi",{body:{action:"envoyer",facture_id:f.id,ubl:ublXml(f)}}).then(function(x){var d=x&&x.data;
    if(!d||d.ok===false||x.error){msg("Envoi Peppol impossible : "+((d&&d.erreur)||(x.error&&x.error.message)||"réponse vide"),"bad");return null;}msg("Facture "+f.numero+" transmise par Peppol.","ok");if(window.ACRB_FACT&&window.ACRB_FACT.rendre)window.ACRB_FACT.rendre();return d;});}
var PEPPOL_ACTIF=false;function peppolEtat(){if(!sb||typeof sb.from!=="function")return Promise.resolve(false);try{return sb.from("acrb_reglages").select("valeur").eq("cle","peppol_envoi").maybeSingle().then(function(x){PEPPOL_ACTIF=!!(x&&x.data&&x.data.valeur&&x.data.valeur.actif);return PEPPOL_ACTIF;},function(){return false;});}catch(e){return Promise.resolve(false);}}
window.FACTURIER={peppolEnvoyer:peppolEnvoyer,peppolActif:function(){return PEPPOL_ACTIF;},lier:function(s){sb=s;peppolEtat();},envoyer:envoyer,cheminPdf:cheminPdf,init:function(s){sb=s;peppolEtat();if(!$("fz_style")){var st=document.createElement("style");st.id="fz_style";st.textContent=CSS;document.head.appendChild(st);}
  return sb.rpc("acrb_membres_liste").then(function(x){MB=((x.data||{}).membres||[]).filter(function(m){return !m.sortie_le;});ecran();});},pdf:pdf,ubl:ubl,ublXml:ublXml};
})();
