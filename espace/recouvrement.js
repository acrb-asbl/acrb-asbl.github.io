/* « Impayés et rappels » (demande 149, lot 4) : balance âgée, lots de rappels préparés en brouillons, validés par le trésorier.
   Tous les droits et toutes les règles sont dans la base (bce/recouvrement.sql). Rien ne part de cet écran. */
(function(){
var box=null,sb=null,charge=false,D=null,msg="",msgOk=true,occupe=false,ouvert=null,LOT=null,confirme="",tous=false,q="",tour=0;
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function eur(n){return (Math.round((+n||0)*100)/100).toFixed(2).replace(".",",").replace(/\B(?=(\d{3})+(?!\d))/g," ")+" €";}
function dc(s){var p=String(s||"").slice(0,10).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:"";}
function pl(n,a,b){return n+" "+(n>1?(b||a+"s"):a);}
var NIV=["","1er rappel (aimable)","2e rappel (ferme)","Dernier rappel"],TITRE=["","Rappel","Deuxième rappel","Dernier rappel"];
var ETAT={pret:"rappel à préparer",brouillon:"brouillon à valider",attente_7j:"rappelée il y a moins de 7 jours",pas_encore:"trop tôt pour le rappel",plan:"plan d’appurement",prelevement:"prélèvement prévu",pause:"relances en pause",fini:"trois rappels faits"};
var CSS='#rec_box .dacts .btn{display:inline-flex;align-items:center;min-height:44px}#rec_box{display:grid;gap:14px;min-width:0}#rec_box>*{min-width:0}#rec_box h3{font:800 16px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c);margin:4px 0 0}'+
'.rc_k{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}.rc_k div{border:1px solid var(--line,#dfe3ea);border-left:5px solid var(--navy,#14233c);padding:10px 14px}.rc_k b{display:block;font:800 26px/1.2 "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.rc_k span{font-size:13.5px;color:var(--muted,#5f6675)}'+
'.rc_t{display:grid;gap:4px}.rc_t>div{display:grid;grid-template-columns:minmax(110px,190px) minmax(30px,1fr) auto;gap:10px;align-items:center;font-size:14.5px}.rc_t i{display:block;height:12px;background:#eef0f4}.rc_t i s{display:block;height:12px;background:var(--brick,#b23a2b)}.rc_t em{font-style:normal;font-weight:700;text-align:right;white-space:nowrap}.rc_t small{color:var(--muted,#5f6675);font-weight:400}'+
'.rc_l{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;border:1px solid var(--line,#dfe3ea);border-left:4px solid var(--navy,#14233c);padding:10px 14px}.rc_l.br{border-left-color:#c98a00}.rc_l>div{flex:1 1 250px;min-width:0;overflow-wrap:anywhere}.rc_l>div b{display:block;font:800 15px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.rc_l>div small{display:block;font-size:13.5px;color:var(--muted,#5f6675)}.rc_p{flex:1 0 100%;min-width:0;border-top:1px dashed var(--line,#dfe3ea);padding-top:8px}'+
'#rec_box .rc_g{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);text-decoration:none;cursor:pointer;max-width:100%}#rec_box .rc_g.p{background:var(--navy,#14233c);color:#fff}#rec_box .rc_g:disabled{opacity:.5;cursor:default}'+
'.rc_a{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.rc_c{border:1px solid var(--line,#dfe3ea);padding:8px 12px;margin:6px 0;font-size:14px;overflow-wrap:anywhere}.rc_l>div.rc_p{flex-basis:100%}@media(max-width:600px){.rc_t>div{grid-template-columns:1fr auto;row-gap:3px}.rc_t i{grid-column:1/-1;grid-row:2}.rc_t>div{margin-bottom:6px}}.rc_c pre{white-space:pre-wrap;font:14px/1.45 "Source Sans 3",sans-serif;margin:6px 0 0}.rc_sc{max-height:420px;overflow:auto}'+
'#rec_box summary{cursor:pointer;min-height:44px;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;justify-content:space-between}#rec_box summary b{overflow-wrap:anywhere;min-width:0}#rec_box .rc_d{border-bottom:1px solid var(--line,#dfe3ea);font-size:14.5px}.rc_d ul{margin:0 0 10px;padding-left:18px;color:var(--muted,#5f6675)}'+
'#rec_box input[type=search]{width:100%;min-height:44px;padding:8px 12px;border:1px solid #c6ccd6;font:16px "Source Sans 3",sans-serif}.rc_m{font-weight:600;font-size:14.5px;color:var(--green,#1f8a4c)}.rc_m.bad{color:var(--brick,#b23a2b)}';
function btn(attr,txt,aide,cls,dis){return '<button type="button" class="rc_g'+(cls?" "+cls:"")+'" '+attr+(dis||occupe?" disabled":"")+' title="'+esc(aide)+'" data-aide="'+esc(aide)+'">'+esc(txt)+'</button>';}
function lien(h,txt,aide,cls){return '<a class="rc_g'+(cls?" "+cls:"")+'" href="'+h+'" title="'+esc(aide)+'" data-aide="'+esc(aide)+'">'+esc(txt)+'</a>';}
function etatMsg(){return msg?'<div class="rc_m'+(msgOk?"":" bad")+'" role="status">'+esc(msg)+'</div>':"";}
function dire(t,bad){msg=t;msgOk=!bad;rendre();}
function contenu(){
  if(!LOT||LOT.id!==ouvert)return '<div class="rc_p">Lecture du lot…</div>';
  var h='<div class="rc_p"><div class="rc_sc">';
  (LOT.courriels||[]).forEach(function(c){h+='<div class="rc_c"><b>À : '+esc(c.destinataire)+'</b><br>'+esc(c.sujet)+'<pre>'+esc(c.corps)+'</pre></div>';});
  (LOT.lettres||[]).forEach(function(l){h+='<div class="rc_c"><b>Lettre : '+esc(l.nom)+'</b> · '+eur(l.montant)+'<br>'+(l.adresse?esc(l.adresse):"Aucune adresse connue : à remettre en boutique ou à compléter.")+'</div>';});
  return h+'</div></div>';
}
function lot(l){
  var br=l.statut==="brouillon",h='<div class="rc_l'+(br?" br":"")+'" data-lot="'+l.id+'"><div><b>'+NIV[l.niveau]+' · '+(br?"brouillon à valider":"validé le "+dc(l.decide_le))+'</b><small>'+pl(l.factures,"facture")+' · '+eur(l.montant)+' · '+pl(l.courriels,"courriel")+(l.lettres?' · '+pl(l.lettres,"lettre")+" à imprimer":"")+'</small></div><div class="rc_a">';
  h+=btn('data-rc="voir" data-id="'+l.id+'"',ouvert===l.id?"Fermer":"Relire","Montre chaque courriel et chaque lettre de ce lot.");
  if(l.lettres)h+=btn('data-rc="pdf" data-id="'+l.id+'"',"Imprimer les lettres","Crée le PDF des lettres de ce lot.");
  if(br){
    if(D.peut_valider)h+=confirme==="v"+l.id?btn('data-rc="valider" data-id="'+l.id+'"',"Confirmer la validation","Met les courriels de ce lot dans la file d’envoi et note les rappels.","p"):btn('data-rc="demander" data-id="'+l.id+'"',"Valider ce lot","Le geste du trésorier : les courriels passent dans la file d’envoi. Rien ne part encore.","p");
    h+=btn('data-rc="annuler" data-id="'+l.id+'"',"Abandonner","Abandonne ce brouillon sans rien envoyer.");
  }else if(l.courriels)h+=lien("#/finances/factures","Ouvrir la file d’envoi","Les courriels validés attendent dans la file : le bouton « Envoyer » s’y trouve, sous Factures.");
  h+='</div>'+(br&&!D.peut_valider?'<div class="rc_p"><small>Seul le trésorier valide un lot.</small></div>':"")+(confirme==="v"+l.id?'<div class="rc_p">Après validation, '+pl(l.courriels,"courriel")+(l.courriels>1?" attendront dans la file d’envoi. Ils ne partent":" attendra dans la file d’envoi. Rien ne part")+' qu’avec le bouton « Envoyer » de la file.</div>':"")+(ouvert===l.id?contenu():"")+'</div>';
  return h;
}
function debiteurs(){
  var L=(D.debiteurs||[]).filter(function(d){return !q||(d.nom+" "+(d.email||"")).toLowerCase().indexOf(q.toLowerCase())>=0;}),vus=tous||q?L:L.slice(0,15);
  return (vus.map(function(d){return '<details class="rc_d"><summary title="Montre les factures de ce débiteur." data-aide="Montre les factures de ce débiteur."><b>'+esc(d.nom)+'</b><span>'+eur(d.montant)+' · '+(d.jours?pl(d.jours,"jour")+" de retard":"pas encore échu")+(d.email?"":" · sans courriel")+'</span></summary><ul>'+
    d.factures.map(function(f){return '<li>'+esc(f.numero)+' · '+esc(f.objet||"")+' · '+eur(f.montant)+' · échéance '+dc(f.echeance)+' · '+(f.rappels?pl(f.rappels,"rappel")+" · ":"")+esc(ETAT[f.etat]||f.etat)+'</li>';}).join("")+'</ul></details>';}).join("")||'<p class="soon">Aucun débiteur ne correspond.</p>')+
    (L.length>vus.length?btn('data-rc="tous"',"Voir les "+L.length+" débiteurs","Affiche toute la liste."):"");
}
function rendre(){
  if(!D){box.innerHTML=etatMsg()||'<p class="soon">Chargement…</p>';if(msg)box.innerHTML+=btn('data-rc="revoir"',"Réessayer","Relit la balance dans la base.");return;}
  var max=Math.max.apply(null,(D.tranches||[]).map(function(t){return +t.montant;}).concat([1])),E=D.etats||{};
  var h='<div class="rc_k"><div><b id="rc_total">'+eur(D.total)+'</b><span>à encaisser · '+pl(D.nb,"facture")+' · '+pl(D.debiteurs_nb,"débiteur")+'</span></div><div><b id="rc_echu">'+eur(D.echu)+'</b><span>échu (date de paiement dépassée) · '+pl(D.nb_echu,"facture")+'</span></div>'+
    (D.par_annee||[]).map(function(a){return '<div><b>'+eur(a.montant)+'</b><span>cotisations et factures '+a.annee+' · '+pl(a.nb,"facture")+'</span></div>';}).join("")+'</div>';
  h+='<h3>Depuis combien de temps</h3><div class="rc_t">'+(D.tranches||[]).filter(function(t){return +t.nb;}).map(function(t){return '<div data-tr="'+t.cle+'"><span>'+esc(t.libelle)+'</span><i><s style="width:'+Math.round(100*t.montant/max)+'%"></s></i><em>'+eur(t.montant)+' <small>('+t.nb+')</small></em></div>';}).join("")+'</div>';
  h+='<h3>Rappels à préparer</h3>';
  var rien=true;(D.niveaux||[]).forEach(function(n){if(!+n.nb)return;rien=false;
    h+='<div class="rc_l" data-niv="'+n.niveau+'"><div><b>'+NIV[n.niveau]+'</b><small>'+pl(n.nb,"facture")+' · '+eur(n.montant)+' · '+pl(n.courriels,"courriel")+(n.lettres?' · '+pl(n.lettres,"lettre")+" à imprimer (sans courriel)":"")+'</small></div>'+
    btn('data-rc="preparer" data-id="'+n.niveau+'"',"Préparer les brouillons","Écrit un brouillon par adresse. Rien n’est envoyé : le trésorier relit puis valide.","p")+'</div>';});
  if(rien)h+='<p class="soon">Aucun rappel à préparer pour le moment.</p>';
  var autres=Object.keys(E).filter(function(k){return k!=="pret";}).map(function(k){return pl(E[k].nb,"facture")+" ("+(ETAT[k]||k)+")";});
  var sc=sansCourriel();
  if(sc.length)h+='<div class="rc_l br" id="rc_sans"><div><b>'+pl(sc.length,"débiteur")+' sans adresse de courriel · '+eur(sc.reduce(function(a,d){return a+d.montant;},0))+'</b><small>Leur rappel est une lettre à imprimer. Pour l’envoyer par courriel, complétez leur adresse au registre ou dans la fiche.</small></div>'+
    btn('data-rc="csv"',"Liste à compléter (CSV)","Télécharge les débiteurs sans courriel, avec le montant dû.")+'</div>';
  if(autres.length)h+='<p class="soon">Pas de nouveau rappel pour : '+esc(autres.join(" · "))+'.</p>';
  h+=etatMsg();
  if((D.lots||[]).length)h+='<h3>Lots de rappels</h3>'+D.lots.map(lot).join("");
  h+='<h3>Qui doit quoi</h3><input type="search" id="rc_q" placeholder="Chercher un nom ou une adresse" aria-label="Chercher un débiteur" value="'+esc(q)+'"><div id="rc_deb">'+debiteurs()+'</div>';
  h+='<div class="rc_a">'+btn('data-rc="revoir"',"Actualiser","Relit la balance dans la base.")+'</div><div id="rc_pdf"></div>';
  box.innerHTML=h;
}
function charger(){var moi=++tour;return sb.rpc("acrb_balance_agee").then(function(x){if(moi!==tour)return;
  if(x.error||!x.data||!x.data.tranches){D=null;msg="La balance n’a pas pu être lue. Réessayez.";msgOk=false;rendre();return;}D=x.data;rendre();});}
function appel(n,a,ok,ko){if(occupe)return;occupe=true;msg="";rendre();
  sb.rpc(n,a).then(function(x){occupe=false;confirme="";if(x.error){dire((ko||"Rien n’a été fait")+" : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),1);return;}msg=ok(x.data);msgOk=true;ouvert=null;LOT=null;charger();},function(){occupe=false;dire((ko||"Rien n’a été fait")+" : la connexion a échoué. Réessayez.",1);});}
function lire(id){return sb.rpc("acrb_rappels_lot_voir",{p_lot:id}).then(function(x){if(x.error)throw new Error((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return x.data;});}
function moteur(){if(!window.DOCACRB)return new Promise(function(ok,ko){var e=document.createElement("script");e.src="doc-acrb.js?v=6";e.onload=function(){moteur().then(ok,ko);};e.onerror=ko;document.head.appendChild(e);});
  if(window.PDFLib)return Promise.resolve();return new Promise(function(ok,ko){var e=document.createElement("script");e.src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";e.onload=ok;e.onerror=ko;document.head.appendChild(e);});}
var TXT=["","Sauf erreur de notre part, ce qui suit reste à régler auprès de l’ACRB asbl.","Malgré notre premier rappel, ce qui suit n’est toujours pas réglé. Merci de payer dans les 8 jours.","Malgré nos rappels, ce qui suit reste impayé. Merci de payer dans les 15 jours. Sans paiement ni réponse de votre part, le trésorier présentera votre dossier au conseil d’administration."];
function blocsLettres(l){var B=[];(l.lettres||[]).forEach(function(x,i){if(i)B.push({saut:1});
  B.push({r2:x.nom+(x.adresse?"\n"+x.adresse.replace(/, /g,"\n"):"")});B.push({h:TITRE[l.niveau]});B.push({p:"Bonjour,"});B.push({p:TXT[l.niveau]});
  B.push({table:{cols:["Facture","Objet","Échéance","Communication","Montant"],w:[2.2,2.6,1.7,2.8,1.5],droite:[4],rows:x.factures.map(function(f){return [f.numero,f.objet||"",dc(f.echeance),f.communication||f.numero,eur(f.montant)];}).concat([["Total","","","",eur(x.montant)]])}});
  B.push({p:"Paiement par virement sur le compte de l’ACRB asbl, "+((window.DOCACRB.AS||{}).iban||"")+", avec la communication indiquée. Une difficulté de paiement ? Contactez-nous : nous chercherons une solution ensemble. Si vous avez payé entre-temps, merci de ne pas tenir compte de ce courrier."});
  B.push({sig:[["Le trésorier de l’ACRB asbl",""]]});});return B;}
function pdf(id){msg="Création des lettres…";msgOk=true;rendre();
  Promise.all([moteur(),lire(id)]).then(function(r){var l=r[1],nom="Lettres de rappel lot "+id;return window.DOCACRB.pdf(blocsLettres(l),nom,{reference:"RAP-"+id,date:"Bruxelles, "+dc(new Date().toISOString())}).then(function(blob){
    window.__rec_pdf=blob;msg="Lettres prêtes, ci-dessous.";rendre();var z=$("rc_pdf"),d=document.createElement("div");z.appendChild(d);window.DOCACRB.actions(d,blob,nom,{});aides(d);z.scrollIntoView({block:"nearest"});});}).catch(function(){dire("Les lettres n’ont pas pu être créées. Réessayez.",1);});}
function cellule(s){s=String(s==null?"":s);if(/^[=+\-@\t]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function sansCourriel(){return (D.debiteurs||[]).filter(function(d){return !d.email;}).map(function(d){return {nom:d.nom,numeros:d.factures.map(function(x){return x.numero;}),montant:+d.montant};});}
function csv(){var l=[["nom","factures","montant"]];sansCourriel().forEach(function(d){l.push([d.nom,d.numeros.join(", "),d.montant.toFixed(2).replace(".",",")]);});
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["﻿"+l.map(function(r){return r.map(cellule).join(";");}).join("\r\n")],{type:"text/csv;charset=utf-8"}));a.download="debiteurs-sans-courriel.csv";document.body.appendChild(a);a.click();a.remove();}
/* la barre du moteur PDF commun : on lui ajoute les aides au survol demandées sur ces écrans */
function aides(z){var A={"Aperçu":"Ouvre le PDF dans un nouvel onglet.","Télécharger le PDF":"Enregistre le PDF sur cet appareil.","Imprimer":"Ouvre l’impression du document.","Partager":"Partage le PDF depuis cet appareil."};
  z.querySelectorAll(".dacts .btn").forEach(function(b){var a=A[b.textContent.trim()]||b.getAttribute("data-aide");if(a){b.title=a;b.setAttribute("data-aide",a);}});}
function clic(e){var b=e.target.closest("button[data-rc]");if(!b)return;var k=b.getAttribute("data-rc"),id=+b.getAttribute("data-id");
  if(k==="revoir"){msg="";charger();}
  else if(k==="tous"){tous=true;rendre();}
  else if(k==="csv")csv();
  else if(k==="pdf")pdf(id);
  else if(k==="voir"){if(ouvert===id){ouvert=null;rendre();return;}ouvert=id;LOT=null;rendre();lire(id).then(function(l){LOT=l;rendre();},function(){ouvert=null;dire("Le lot n’a pas pu être lu.",1);});}
  else if(k==="demander"){confirme="v"+id;msg="";rendre();}
  else if(k==="preparer")appel("acrb_rappels_preparer",{niveau:id},function(r){return r.lot?"Brouillons prêts : "+pl(r.courriels,"courriel")+(r.lettres?" et "+pl(r.lettres,"lettre"):"")+" pour "+eur(r.montant)+". Rien n’est envoyé : relisez puis validez le lot.":"Aucun rappel à préparer à ce niveau.";},"Aucun brouillon préparé");
  else if(k==="valider")appel("acrb_rappels_lot_valider",{p_lot:id},function(r){return "Lot validé : "+pl(r.courriels,"courriel")+" dans la file d’envoi"+(r.lettres?", "+pl(r.lettres,"lettre")+" à poster":"")+(r.retirees?". "+pl(r.retirees,"facture")+" retirée(s), plus dues telles quelles":"")+".";},"Lot non validé");
  else if(k==="annuler")appel("acrb_rappels_lot_annuler",{p_lot:id},function(){return "Brouillon abandonné. Rien n’a été envoyé.";},"Lot non abandonné");
}
function sync(){var c=$("c_rec"),grid=$("grid");if(!c||!grid)return;
  var ro=window.MES_ROLES||[],voit=!grid.hidden&&!!window.ACRB_SB&&["admin","tresorier"].some(function(r){return ro.indexOf(r)>=0;});
  if(!voit){if(!c.hidden)c.hidden=true;if(charge){charge=false;tour++;D=null;LOT=null;msg="";ouvert=null;box.innerHTML="";}return;}
  if(c.hidden)c.hidden=false;
  if(!charge&&/^#\/finances\/impayes/.test(location.hash)){charge=true;sb=window.ACRB_SB;rendre();charger();}
}
function init(){box=$("rec_box");if(!box)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
  box.addEventListener("click",clic);box.addEventListener("input",function(e){if(e.target.id==="rc_q"){q=e.target.value;$("rc_deb").innerHTML=debiteurs();}});
  window.addEventListener("hashchange",function(){if(/^#\/finances\/impayes/.test(location.hash)&&charge)charger();sync();});sync();setInterval(sync,600);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
