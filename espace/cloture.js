/* « Budget et clôture » (demande 149, lot 4) : liste de clôture avec une preuve par étape, proposition de budget, dossier
   « comptes et budget » de l’assemblée générale en PDF. Droits et règles dans la base (bce/cloture.sql, bce/comptes_annuels.sql). */
(function(){
var box=null,sb=null,charge=false,C=null,B=null,an=0,msg="",msgOk=true,occupe=false,noter="",confirme="",tour=0,saisie={};
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function eur(n){return (Math.round((+n||0)*100)/100).toFixed(2).replace(".",",").replace(/\B(?=(\d{3})+(?!\d))/g," ")+" €";}
function dc(s){var p=String(s||"").slice(0,10).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:"";}
function num(v){var s=String(v==null?"":v).replace(/\s|€/g,"").replace(",",".");return /^\d+(\.\d{1,2})?$/.test(s)?+s:NaN;}
function defaut(){var d=new Date();return d.getMonth()<6?d.getFullYear()-1:d.getFullYear();}
var CSS='#clo_box .dacts .btn{display:inline-flex;align-items:center;min-height:44px}#clo_box{display:grid;gap:12px;min-width:0}#clo_box>*{min-width:0}#clo_box h3{font:800 16px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c);margin:8px 0 0}'+
'.cl_e{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;border:1px solid var(--line,#dfe3ea);border-left:4px solid var(--brick,#b23a2b);padding:10px 14px}.cl_e.ok{border-left-color:var(--green,#1f8a4c)}.cl_e>div.t{flex:1 1 260px;min-width:0;overflow-wrap:anywhere}.cl_e>div.t b{display:block;font:800 15px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.cl_e>div.t small{display:block;font-size:13.5px;color:var(--muted,#5f6675)}.cl_e>div.t small.pr{color:#222;font-weight:600}.cl_p{flex:1 0 100%;min-width:0;border-top:1px dashed var(--line,#dfe3ea);padding-top:8px}'+
'#clo_box .cl_g{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);text-decoration:none;cursor:pointer;max-width:100%}#clo_box .cl_g.p{background:var(--navy,#14233c);color:#fff}#clo_box .cl_g:disabled{opacity:.5;cursor:default}'+
'.cl_a{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#clo_box select,#clo_box input,#clo_box textarea{min-height:44px;padding:8px 10px;border:1px solid #c6ccd6;font:16px "Source Sans 3",sans-serif;background:#fff;max-width:100%}#clo_box textarea{width:100%;min-height:70px;margin:4px 0 8px}'+
'.cl_b{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;align-items:center;border-bottom:1px solid var(--line,#dfe3ea);padding:8px 0}.cl_b b{font-size:15.5px}.cl_b small{display:block;font-size:13px;color:var(--muted,#5f6675);overflow-wrap:anywhere}.cl_b input{width:130px;text-align:right}.cl_tot{font:800 16px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}'+
'.cl_m{font-weight:600;font-size:14.5px;color:var(--green,#1f8a4c)}.cl_m.bad{color:var(--brick,#b23a2b)}#clo_box summary{cursor:pointer;min-height:36px;display:flex;align-items:center;font-weight:700}@media(max-width:520px){.cl_b{grid-template-columns:minmax(0,1fr)}.cl_b input{width:100%}}';
function btn(attr,txt,aide,cls,dis){return '<button type="button" class="cl_g'+(cls?" "+cls:"")+'" '+attr+(dis||occupe?" disabled":"")+' title="'+esc(aide)+'" data-aide="'+esc(aide)+'">'+esc(txt)+'</button>';}
function lien(h,txt,aide){return '<a class="cl_g" href="'+h+'" title="'+esc(aide)+'" data-aide="'+esc(aide)+'">'+esc(txt)+'</a>';}
function etatMsg(){return msg?'<div class="cl_m'+(msgOk?"":" bad")+'" role="status">'+esc(msg)+'</div>':"";}
function dire(t,bad){msg=t;msgOk=!bad;rendre();}
function geste(e){
  var verrou=C.verrou,tres=C.peut_ecrire;
  if(e.geste==="ouvrir")return e.fait?"":tres?btn('data-cl="ouvrir"',"Ouvrir "+C.annee,"Crée l’exercice "+C.annee+" dans les comptes annuels.","p"):'<small>Geste du trésorier.</small>';
  if(e.geste==="comptes")return lien("#/finances/comptes-annuels","Ouvrir les comptes","Ouvre les comptes annuels : soldes, patrimoine et approbation.");
  if(e.geste==="banque")return lien("#/finances/banque","Ouvrir la banque","Ouvre le rapprochement bancaire : import du relevé et mouvements à classer.");
  if(e.geste==="achats")return lien("#/finances/achats-peppol","Ouvrir les achats","Ouvre les factures d’achat reçues.");
  if(e.geste==="budget")return btn('data-cl="budget"',"Voir la proposition","Descend à la proposition de budget.");
  if(e.geste==="arreter"){if(e.fait)return "";if(!tres)return '<small>Geste du trésorier, après décision du conseil.</small>';
    return confirme==="arreter"?btn('data-cl="arreter"',"Confirmer : comptes arrêtés","Note que le conseil a arrêté les comptes aujourd’hui.","p"):btn('data-cl="demander"',"Arrêter les comptes","Actif après le 31/12, quand les étapes nécessaires sont faites.","p",!C.peut_arreter);}
  if(e.geste==="noter"&&!verrou)return btn('data-cl="noter" data-id="'+e.cle+'"',noter===e.cle?"Fermer":e.fait?"Compléter la preuve":"C’est fait : noter la preuve","Écrit qui a fait l’étape, quand, et ce qui le prouve.",e.fait?"":"p")+
    (e.cle==="creances"?" "+lien("#/finances/impayes","Voir les impayés","Ouvre la balance âgée."):"");
  return "";
}
function formulaire(e){if(noter!==e.cle)return "";var r=C.reductions||{};
  return '<div class="cl_p">'+(e.cle==="reductions"?'<div class="cl_a"><label>De 6 à 12 mois (%) <input id="cl_p181" inputmode="numeric" size="4" value="'+esc(r.p181)+'"></label><label>Plus d’un an (%) <input id="cl_p365" inputmode="numeric" size="4" value="'+esc(r.p365)+'"></label></div>':"")+
    '<label>Ce qui le prouve<textarea id="cl_preuve" placeholder="Ex. : liste relue le 03/01, pièce classée dans le registre"></textarea></label><div class="cl_a">'+btn('data-cl="enregistrer" data-id="'+e.cle+'"',"Enregistrer la preuve","Ajoute la note à la liste de clôture. Les notes précédentes restent.","p")+'</div></div>';
}
function guide(e){if(e.cle!=="banque"||e.fait)return "";
  return '<div class="cl_p"><details><summary title="Les trois gestes pour le premier import." data-aide="Les trois gestes pour le premier import.">Premier import : comment faire</summary><ol><li>Sur le site de la banque, téléchargez l’historique du compte depuis le 1er janvier (de préférence au format CODA ou CAMT, sinon CSV ou Excel).</li><li>Ouvrez la rubrique « Banque » et déposez le fichier.</li><li>Validez les rapprochements proposés, puis classez le reste. Recommencez chaque début de mois.</li></ol></details></div>';}
function etape(e){return '<div class="cl_e'+(e.fait?" ok":"")+'" data-cle="'+e.cle+'"><div class="t"><b>'+(e.fait?"✓ ":"")+esc(e.titre)+'</b><small>'+esc(e.detail)+'</small>'+(e.preuve?'<small class="pr">'+esc(e.preuve)+(e.note?" (noté par "+esc(e.note.par)+" le "+dc(e.note.le)+")":"")+'</small>':"")+'</div><div class="cl_a">'+geste(e)+'</div>'+formulaire(e)+guide(e)+'</div>';}
function val(l){return saisie[l.code]!=null?saisie[l.code]:String(l.enregistre!=null?l.enregistre:l.propose).replace(".",",");}
function totaux(){var t={recette:0,depense:0};(B.lignes||[]).forEach(function(l){var v=num(val(l));t[l.sens]+=isNaN(v)?0:v;});return t;}
function texteTot(){var t=totaux();return "Recettes "+eur(t.recette)+" · Dépenses "+eur(t.depense)+" · Résultat "+(t.recette-t.depense<0?"- ":"+ ")+eur(Math.abs(t.recette-t.depense));}
function budget(){
  var h='<h3 id="cl_bud">Budget '+B.annee+' : '+(B.enregistre?"enregistré":"proposition, pas encore enregistrée")+'</h3>';
  ["recette","depense"].forEach(function(s){h+='<div><b>'+(s==="recette"?"Recettes":"Dépenses")+'</b>'+(B.lignes||[]).filter(function(l){return l.sens===s;}).map(function(l){
    return '<div class="cl_b"><div><b>'+esc(l.libelle)+'</b><small>'+esc(l.calcul)+(l.enregistre!=null&&+l.enregistre!==+l.propose?" Proposé aujourd’hui : "+eur(l.propose)+".":"")+'</small></div><input inputmode="decimal" data-code="'+l.code+'" aria-label="Budget '+esc(l.libelle)+'" value="'+esc(val(l))+'"'+(B.peut_enregistrer?"":" disabled")+'></div>';}).join("")+'</div>';});
  h+='<div class="cl_tot" id="cl_tot">'+texteTot()+'</div>';
  if(+B.arrieres)h+='<p class="soon">'+eur(B.arrieres)+' restent à encaisser ('+B.arrieres_nb+' factures). Le budget ne les compte pas, par prudence.</p>';
  h+=B.peut_enregistrer?'<div class="cl_a">'+btn('data-cl="garder"',B.enregistre?"Enregistrer les changements":"Enregistrer ce budget","Enregistre les montants dans les comptes annuels. Le conseil le propose ensuite à l’assemblée.","p")+'</div>':'<p class="soon">Seul le trésorier enregistre le budget.</p>';
  return h;
}
function rendre(){
  if(!C||!B){box.innerHTML=etatMsg()||'<p class="soon">Chargement…</p>';if(msg)box.innerHTML+=btn('data-cl="revoir"',"Réessayer","Relit la clôture dans la base.");return;}
  var y=defaut(),h='<div class="cl_a"><label>Exercice <select id="cl_an">'+[y+1,y,y-1].map(function(a){return '<option'+(a===an?" selected":"")+'>'+a+'</option>';}).join("")+'</select></label><b id="cl_av">'+C.faites+(C.faites>1?" étapes faites sur ":" étape faite sur ")+C.total+(C.verrou?" · exercice verrouillé":"")+'</b></div>';
  h+=etatMsg();
  h+='<h3>Dossier « comptes et budget » de l’assemblée</h3><p class="soon">Comptes '+C.annee+', état du patrimoine, impayés (sans aucun nom) et budget '+(C.annee+1)+' en un seul PDF. Il porte la mention « PROJET » tant que les comptes ne sont pas arrêtés.</p><div class="cl_a">'+btn('data-cl="dossier"',"Créer le dossier PDF","Fabrique le PDF sur cet appareil. Rien n’est envoyé.","p")+'</div><div id="cl_pdf"></div>';
  h+='<h3>Clôture '+C.annee+'</h3>'+(C.etapes||[]).map(etape).join("")+budget()+'<div class="cl_a">'+btn('data-cl="revoir"',"Actualiser","Relit la clôture et le budget dans la base.")+'</div>';
  box.innerHTML=h;
}
function lire(n,a){return sb.rpc(n,a).then(function(x){if(x.error)throw new Error((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return x.data;});}
function charger(){var moi=++tour;return Promise.all([lire("acrb_cloture_etapes",{annee:an}),lire("acrb_budget_proposer",{annee:an+1})]).then(function(r){if(moi!==tour)return;
  if(!r[0]||!r[0].etapes||!r[1]||!r[1].lignes)throw new Error("vide");C=r[0];B=r[1];rendre();}).catch(function(){if(moi!==tour)return;C=null;msg="La clôture n’a pas pu être lue. Réessayez.";msgOk=false;rendre();});}
function appel(n,a,ok,ko,fin){if(occupe)return;occupe=true;msg="";rendre();
  sb.rpc(n,a).then(function(x){occupe=false;confirme="";if(x.error){dire(ko+" : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),1);return;}msg=ok;msgOk=true;if(fin)fin();charger();},function(){occupe=false;dire(ko+" : la connexion a échoué. Réessayez.",1);});}
function moteur(){if(!window.DOCACRB)return new Promise(function(ok,ko){var e=document.createElement("script");e.src="doc-acrb.js?v=6";e.onload=function(){moteur().then(ok,ko);};e.onerror=ko;document.head.appendChild(e);});
  if(window.PDFLib)return Promise.resolve();return new Promise(function(ok,ko){var e=document.createElement("script");e.src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";e.onload=ok;e.onerror=ko;document.head.appendChild(e);});}
/* Le PDF de l'assemblée : des totaux seulement, jamais le nom d'un débiteur (il est joint à la convocation de tous les membres). */
function blocs(E,Bu,Cl,Ba){
  var a=E.annee,projet=!E.arrete_le,T=E.totaux||{},T1=E.totaux_precedent||{},P=E.postes||[],pt=E.patrimoine||{},dr=E.droits||{},c=E.controle||{},r=Cl.reductions||{},L=[];
  L.push({h:(projet?"PROJET — ":"")+"Comptes "+a+" et budget "+(a+1)});
  L.push({p:"Assemblée générale de l’ACRB asbl. Comptes établis selon le modèle simplifié des petites associations (recettes et dépenses)."});
  if(projet)L.push({encadre:"Document de travail : les comptes "+a+" ne sont pas encore arrêtés par le conseil d’administration. Les montants peuvent encore changer."});
  function somme(o,s){return P.filter(function(p){return p.sens===s;}).reduce(function(n,p){return n+(+o[p.code]||0);},0);}
  ["recette","depense"].forEach(function(s){L.push({table:{titre:s==="recette"?"Recettes":"Dépenses",cols:["Rubrique",String(a),String(a-1)],w:[5,2,2],droite:[1,2],
    rows:P.filter(function(p){return p.sens===s;}).map(function(p){return [p.libelle,eur(T[p.code]),eur(T1[p.code])];}).concat([["Total",eur(somme(T,s)),eur(somme(T1,s))]])}});});
  L.push({kv:[["Résultat "+a,eur(E.resultat)],["Solde au 1er janvier",c.solde_debut==null?"à saisir":eur(c.solde_debut)],["Solde calculé au 31/12",c.solde_fin_calcule==null?"à établir":eur(c.solde_fin_calcule)],["Solde de l’extrait au 31/12",c.solde_fin_reel==null?"à saisir":eur(c.solde_fin_reel)]]});
  var V=[["Immeubles","immeubles"],["Machines","machines"],["Mobilier et matériel","mobilier"],["Stocks","stocks"],["Créances","creances"],["Placements","placements"],["Comptes et caisse","valeurs_disponibles"],["Autres avoirs","autres_avoirs"]],
      D=[["Dettes financières","dettes_financieres"],["Dettes envers les fournisseurs","dettes_fournisseurs"],["Dettes envers les membres","dettes_membres"],["Dettes fiscales et sociales","dettes_fiscales"],["Autres dettes","autres_dettes"]];
  L.push({h2:"État du patrimoine au 31/12/"+a});
  [["Avoirs",V],["Dettes",D]].forEach(function(g){L.push({table:{cols:[g[0],"Montant"],w:[7,2],droite:[1],rows:g[1].map(function(x){return [x[0],pt[x[1]]==null?"à saisir":eur(pt[x[1]])];})}});});
  L.push({h2:"Factures restant à encaisser"});
  L.push({table:{cols:["Ancienneté au "+dc(Ba.au),"Factures","Montant"],w:[5,2,2],droite:[1,2],rows:(Ba.tranches||[]).filter(function(t){return +t.nb;}).map(function(t){return [t.libelle,String(t.nb),eur(t.montant)];}).concat([["Total",String(Ba.nb),eur(Ba.total)]])}});
  L.push({p:"Réduction de valeur "+(r.decide?"retenue":"proposée, à décider")+" au "+dc(r.au)+" : "+r.p181+" % des créances de six mois à un an, "+r.p365+" % au-delà, soit "+eur(r.total)+" sur "+eur(r.creances)+". Montant net estimé : "+eur((+r.creances||0)-(+r.total||0))+". L’état du patrimoine ci-dessus reprend les créances avant cette réduction."});
  L.push({h2:"Droits et engagements"});
  var lib={subsides_promis:"Subsides promis",dons_promis:"Dons promis",autres_droits:"Autres droits",hypotheques:"Hypothèques",garanties:"Garanties données",autres_engagements:"Autres engagements",non_quantifiables:"Non chiffrables"},K=Object.keys(lib).filter(function(k){return dr[k];});
  L.push(K.length?{kv:K.map(function(k){return [lib[k],dr[k]];})}:{p:"Aucun droit ni engagement inscrit à ce jour."});
  L.push({h2:"Règles d’évaluation"});L.push({p:E.regles_evaluation||"À définir."});
  L.push({h:(Bu.enregistre?"Budget "+(a+1):"PROJET de budget "+(a+1))});
  if(!Bu.enregistre)L.push({encadre:"Proposition calculée par la plateforme, pas encore enregistrée par le trésorier."});
  ["recette","depense"].forEach(function(s){var ls=Bu.lignes.filter(function(l){return l.sens===s;}),v=function(l){return +(l.enregistre!=null?l.enregistre:l.propose)||0;};
    L.push({table:{titre:s==="recette"?"Recettes":"Dépenses",cols:["Rubrique","Réalisé "+a,"Budget "+(a+1)],w:[5,2,2],droite:[1,2],rows:ls.map(function(l){return [l.libelle,eur(T[l.code]),eur(v(l))];}).concat([["Total",eur(somme(T,s)),eur(ls.reduce(function(n,l){return n+v(l);},0))]])}});});
  L.push({h3:"Comment le budget est calculé"});Bu.lignes.filter(function(l){return +(l.enregistre!=null?l.enregistre:l.propose);}).forEach(function(l){L.push({li:l.libelle+" : "+(l.note||l.calcul)});});
  L.push({h2:"État de la clôture "+a});L.push({table:{cols:["Étape","État"],w:[6,3],rows:Cl.etapes.map(function(e){return [e.titre,e.fait?"Fait":"À faire"];})}});
  L.push({sig:[["Le trésorier",""],["Le président du conseil",""]]});
  return L;
}
function dossier(){var moi=an;msg="Création du dossier…";msgOk=true;rendre();
  Promise.all([moteur(),lire("acrb_compta_etat",{p_annee:moi}),lire("acrb_budget_proposer",{annee:moi+1}),lire("acrb_cloture_etapes",{annee:moi}),lire("acrb_balance_agee",{})]).then(function(r){
    var nom="Comptes "+moi+" et budget "+(moi+1)+" ACRB";return window.DOCACRB.pdf(blocs(r[1],r[2],r[3],r[4]),nom,{reference:"AG-CB-"+moi,date:"Bruxelles, "+dc(new Date().toISOString())}).then(function(blob){
      window.__clo_pdf=blob;msg="Dossier prêt, ci-dessous.";rendre();window.DOCACRB.actions($("cl_pdf"),blob,nom,{});aides($("cl_pdf"));});}).catch(function(){dire("Le dossier n’a pas pu être créé. Réessayez.",1);});}
/* la barre du moteur PDF commun : on lui ajoute les aides au survol demandées sur ces écrans */
function aides(z){var A={"Aperçu":"Ouvre le PDF dans un nouvel onglet.","Télécharger le PDF":"Enregistre le PDF sur cet appareil.","Imprimer":"Ouvre l’impression du document.","Partager":"Partage le PDF depuis cet appareil."};
  z.querySelectorAll(".dacts .btn").forEach(function(b){var a=A[b.textContent.trim()]||b.getAttribute("data-aide");if(a){b.title=a;b.setAttribute("data-aide",a);}});}
function clic(ev){var b=ev.target.closest("button[data-cl]");if(!b)return;var k=b.getAttribute("data-cl"),id=b.getAttribute("data-id");
  if(k==="revoir"){msg="";saisie={};charger();}
  else if(k==="dossier")dossier();
  else if(k==="budget"){var t=$("cl_bud");if(t)t.scrollIntoView({block:"start"});}
  else if(k==="noter"){noter=noter===id?"":id;msg="";rendre();}
  else if(k==="demander"){confirme="arreter";msg="";rendre();}
  else if(k==="arreter")appel("acrb_compta_exercice_statut",{p_annee:an,p_statut:"arrete"},"Comptes "+an+" notés comme arrêtés.","Non arrêtés");
  else if(k==="ouvrir")appel("acrb_compta_exercice_regler",{p_annee:an,p:{}},"Exercice "+an+" ouvert.","Exercice non ouvert");
  else if(k==="enregistrer"){var a={p_annee:an,p_etape:id,p_preuve:$("cl_preuve").value,p_details:id==="reductions"?{p181:num($("cl_p181").value),p365:num($("cl_p365").value)}:{}};
    if(a.p_preuve.trim().length<5){var t=$("cl_preuve");t.focus();t.setAttribute("aria-invalid","true");t.placeholder="Écrivez en quelques mots ce qui prouve que c’est fait";return;}
    if(id==="reductions"&&(isNaN(a.p_details.p181)||isNaN(a.p_details.p365))){$("cl_p181").focus();return;}
    appel("acrb_cloture_noter",a,"Preuve enregistrée.","Preuve non enregistrée",function(){noter="";});}
  else if(k==="garder"){var l=[],mauvais=null;B.lignes.forEach(function(x){var v=val(x).trim()===""?0:num(val(x));if(isNaN(v))mauvais=x;else l.push({code:x.code,montant:v,note:x.note||""});});
    if(mauvais){dire("Montant illisible pour « "+mauvais.libelle+" » : écrivez par exemple 1250,50.",1);return;}
    appel("acrb_compta_budget_enregistrer",{p_annee:B.annee,p_lignes:l},"Budget "+B.annee+" enregistré.","Budget non enregistré",function(){saisie={};});}
}
function sync(){var c=$("c_clo"),grid=$("grid");if(!c||!grid)return;
  var ro=window.MES_ROLES||[],voit=!grid.hidden&&!!window.ACRB_SB&&["admin","tresorier"].some(function(r){return ro.indexOf(r)>=0;});
  if(!voit){if(!c.hidden)c.hidden=true;if(charge){charge=false;tour++;C=B=null;msg="";noter="";saisie={};box.innerHTML="";}return;}
  if(c.hidden)c.hidden=false;
  if(!charge&&/^#\/finances\/cloture/.test(location.hash)){charge=true;sb=window.ACRB_SB;an=defaut();rendre();charger();}
}
function init(){box=$("clo_box");if(!box)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
  box.addEventListener("click",clic);
  box.addEventListener("input",function(e){var c=e.target.getAttribute&&e.target.getAttribute("data-code");if(c){saisie[c]=e.target.value;$("cl_tot").textContent=texteTot();}});
  box.addEventListener("change",function(e){if(e.target.id==="cl_an"){an=+e.target.value;saisie={};noter="";msg="";C=B=null;rendre();charger();}});
  window.addEventListener("hashchange",function(){if(/^#\/finances\/cloture/.test(location.hash)&&charge)charger();sync();});sync();setInterval(sync,600);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
