/* « Relances aux membres » (demande 149, relances graduées) : tableau des membres en retard, relance d'un membre ou de tous, aperçu, validation.
   Tous les droits et toutes les règles sont dans la base (bce/relances_gradues.sql). Rien ne part de cet écran : on prépare des BROUILLONS,
   le trésorier valide, l'envoi reste le geste « Envoyer » de la file (Finances › Factures). */
(function(){
var box=null,sb=null,charge=false,D=null,msg="",msgOk=true,occupe=false,tour=0,q="",filtre="a_relancer",tous=false,exclus={},confirme="",ouvert=null,AP={},JR=null,delaiSaisi=null,pdfBlob=null;
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function eur(n){return (Math.round((+n||0)*100)/100).toFixed(2).replace(".",",").replace(/\B(?=(\d{3})+(?!\d))/g," ")+" €";}
function dc(s){var p=String(s||"").slice(0,10).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:"";}
function pl(n,a,b){return n+" "+(n>1?(b||a+"s"):a);}
var NIV=["","Rappel courtois","Rappel ferme","Mise en demeure amiable","Dernier avis"];
var REGLE=["","30 jours de retard au plus et une seule facture","de 31 à 90 jours de retard","plus de 90 jours de retard ou plusieurs factures","plus d’un an de retard ou plus de 3 factures"];
var ETAT={a_relancer:"à relancer",trop_recent:"relancé récemment",brouillon:"brouillon à valider",plan:"plan d’appurement accordé",pause:"relances en pause",prelevement:"prélèvement prévu"};
var FILTRES=[["a_relancer","À relancer"],["tous","Tous les membres en retard"],["bloques","Plan, pause, prélèvement, brouillon ou relancé récemment"]];
var CSS='#rg_box{display:grid;gap:14px;min-width:0}#rg_box>*{min-width:0}#rg_box h3{font:800 16px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c);margin:4px 0 0}'+
'.rg_k{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.rg_k div{border:1px solid var(--line,#dfe3ea);border-left:5px solid var(--navy,#14233c);padding:10px 14px}.rg_k b{display:block;font:800 24px/1.2 "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.rg_k span{font-size:14px;color:var(--muted,#5b6677)}'+
'.rg_n{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin:0;padding:0;list-style:none}.rg_n li{border:1px solid var(--line,#dfe3ea);padding:8px 12px;font-size:14px;overflow-wrap:anywhere}.rg_n b{display:block;font:800 14.5px "Libre Franklin",Arial,sans-serif}.rg_n .n1{border-top:4px solid #1f8a4c}.rg_n .n2{border-top:4px solid #c98a00}.rg_n .n3{border-top:4px solid #c2570c}.rg_n .n4{border-top:4px solid var(--brick,#b23a2b)}'+
'#rg_box .rg_g{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);text-decoration:none;cursor:pointer;max-width:100%}#rg_box .rg_g.p{background:var(--navy,#14233c);color:#fff}#rg_box .rg_g[disabled]{opacity:.5;cursor:default}'+
'.rg_bar{display:flex;flex-wrap:wrap;gap:10px;align-items:end}.rg_bar label{display:grid;gap:4px;font-size:14px;font-weight:600;min-width:0}.rg_bar input,.rg_bar select{min-height:44px;padding:8px 12px;border:1px solid #c6ccd6;font:16px "Source Sans 3",sans-serif;max-width:100%}.rg_bar .rg_s{flex:1 1 220px}.rg_bar .rg_s input{width:100%}'+
'.rg_r{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1.1fr) minmax(0,1.4fr) minmax(0,1.3fr) minmax(0,1.3fr) auto;gap:6px 14px;align-items:center;border:1px solid var(--line,#dfe3ea);border-left:4px solid var(--navy,#14233c);padding:10px 14px;font-size:14.5px}.rg_r>*{min-width:0;overflow-wrap:anywhere}.rg_r b{font:800 15px "Libre Franklin",Arial,sans-serif}.rg_r small{display:block;color:var(--muted,#5b6677);font-size:13px}'+
'.rg_r.n1{border-left-color:#1f8a4c}.rg_r.n2{border-left-color:#c98a00}.rg_r.n3{border-left-color:#c2570c}.rg_r.n4{border-left-color:var(--brick,#b23a2b)}.rg_r.bl{border-left-color:#9aa3b2;background:#f7f8fa}.rg_ent{display:block;font-size:12.5px;font-weight:700;color:var(--muted,#5b6677);text-transform:none}'+
'.rg_bd{display:inline-block;padding:2px 8px;border-radius:10px;font-size:13px;font-weight:700;background:#eef0f4;color:var(--navy,#14233c)}.rg_bd.n3{background:#fbe6d6}.rg_bd.n4{background:#f6d9d5}.rg_bd.n2{background:#faf0cf}.rg_bd.n1{background:#dff1e6}'+
'.rg_l{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;border:1px solid var(--line,#dfe3ea);border-left:4px solid #c98a00;padding:10px 14px}.rg_l>div{flex:1 1 250px;min-width:0;overflow-wrap:anywhere}.rg_l>div b{display:block;font:800 15px "Libre Franklin",Arial,sans-serif}.rg_l small{color:var(--muted,#5b6677)}.rg_l .rg_p{flex-basis:100%}'+
'.rg_c{border:1px solid var(--line,#dfe3ea);padding:8px 12px;margin:6px 0;font-size:14px;overflow-wrap:anywhere}.rg_c pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.45 "Source Sans 3",sans-serif;margin:8px 0}.rg_a{display:flex;flex-wrap:wrap;gap:8px;align-items:center}'+
'.rg_m{font-weight:600;font-size:14.5px;color:var(--green,#1f8a4c)}.rg_m.bad{color:var(--brick,#b23a2b)}.rg_cl{border:1px dashed #c98a00;padding:10px 14px;font-size:14px;background:#fffaf0}.rg_cl li{margin:2px 0}#rg_box summary{cursor:pointer;min-height:44px;display:flex;align-items:center}'+
'.rg_j{font-size:13.5px;border-bottom:1px solid var(--line,#dfe3ea);padding:4px 0;overflow-wrap:anywhere}@media(max-width:760px){.rg_r{grid-template-columns:1fr 1fr}.rg_r>:first-child,.rg_r>:last-child{grid-column:1/-1}}';
function btn(attr,txt,aide,cls,dis){return '<button type="button" class="rg_g'+(cls?" "+cls:"")+'" '+attr+(dis||occupe?" disabled":"")+' title="'+esc(aide)+'" data-aide="'+esc(aide)+'">'+esc(txt)+'</button>';}
function etatMsg(){return msg?'<div class="rg_m'+(msgOk?"":" bad")+'" role="status">'+esc(msg)+'</div>':"";}
function dire(t,bad){msg=t;msgOk=!bad;rendre();}
function retard(m){var j=+m.jours||0;return j>730?"plus de "+Math.floor(j/365)+" ans":j>365?"plus d’un an":pl(j,"jour");}
function visibles(){return (D.membres||[]).filter(function(m){
  if(filtre==="a_relancer"&&m.etat!=="a_relancer")return false;if(filtre==="bloques"&&m.etat==="a_relancer")return false;
  return !q||(m.nom+" "+(m.email||"")).toLowerCase().indexOf(q.toLowerCase())>=0;});}
function ligne(m){var bl=m.etat!=="a_relancer",ex=!!exclus[m.cle],n=m.niveau||0;
  var etat=m.etat==="trop_recent"?"relancé le "+dc(m.dernier)+" · reprise le "+dc(m.reprise_le):ETAT[m.etat]||m.etat;
  return '<div class="rg_r '+(bl?"bl":"n"+n)+'" data-cle="'+esc(m.cle)+'"><div><b>'+esc(m.nom)+'</b><small>'+(m.email?esc(m.email):"sans courriel : lettre à imprimer")+(m.langue==="nl"?" · néerlandais":"")+'</small></div>'+
    '<div><span class="rg_ent">Factures échues</span>'+pl(m.nb_echu,"facture")+'<small>'+eur(m.total)+(m.nb!==m.nb_echu?" relançable":"")+'</small></div>'+
    '<div><span class="rg_ent">Plus ancienne échéance</span>'+(m.plus_ancienne?dc(m.plus_ancienne):"—")+'<small>'+(m.plus_ancienne?retard(m):"")+'</small></div>'+
    '<div><span class="rg_ent">Dernier rappel</span>'+(m.dernier?dc(m.dernier):"jamais")+'<small>'+(m.dernier_niveau?NIV[Math.min(m.dernier_niveau,4)]:"")+'</small></div>'+
    '<div><span class="rg_ent">Niveau proposé</span>'+(bl?'<span class="rg_bd">'+esc(etat)+'</span>':'<span class="rg_bd n'+n+'">'+esc(NIV[n])+'</span>')+'</div>'+
    '<div class="rg_a">'+(m.etat!=="a_relancer"?"":
      '<label class="rg_a" title="Coché : ce membre sera laissé de côté quand vous préparerez les relances de tous." data-aide="Coché : ce membre sera laissé de côté quand vous préparerez les relances de tous."><input type="checkbox" data-rg-ex="'+esc(m.cle)+'"'+(ex?" checked":"")+'> Exclure</label>')+
      (m.etat==="a_relancer"?btn('data-rg="membre" data-cle="'+esc(m.cle)+'"',"Préparer sa relance","Prépare UN brouillon pour ce membre, avec toutes ses factures échues. Rien n’est envoyé.","p")
       :m.etat==="trop_recent"?btn('data-rg="forcer" data-cle="'+esc(m.cle)+'"',"Relancer quand même","Prépare un brouillon malgré une relance récente de même niveau. Rien n’est envoyé.")
       :"")+'</div></div>';}
function lotAp(l){var A=AP[l.id];if(!A)return '<div class="rg_p">Lecture du lot…</div>';
  var h='<div class="rg_p">'+A.membres.map(function(x){return '<div class="rg_c"><b>'+esc(x.nom)+'</b> · '+esc(NIV[x.niveau]||"")+' · '+pl(x.nb,"facture")+' · '+eur(x.montant)+' · '+(x.courriel?"à : "+esc(x.email||""):"lettre à imprimer")+
    '<details><summary title="Lire le message tel qu’il sera envoyé." data-aide="Lire le message tel qu’il sera envoyé.">Lire le message</summary><b>'+esc(x.sujet||"")+'</b><pre>'+esc(x.corps||"")+'</pre></details>'+
    btn('data-rg="exclure" data-lot="'+l.id+'" data-cle="'+esc(x.cle)+'"',"Retirer ce membre du lot","Retire ce membre du brouillon avant validation ; son message est annulé et la raison reste au journal.")+'</div>';}).join("")+'</div>';
  return h;}
function lots(){return (D.lots||[]).map(function(l){var op=ouvert===l.id;
  return '<div class="rg_l" data-lot="'+l.id+'"><div><b>Brouillon n° '+l.id+' · '+(l.portee==="tous"?"tous les membres":l.portee==="membre"?"un membre":"par niveau")+' · jusqu’au niveau « '+esc(NIV[l.niveau])+' »</b><small>'+pl(l.membres,"membre")+' · '+pl(l.factures,"facture")+' · '+eur(l.montant)+' · préparé par '+esc(l.cree_par)+' le '+dc(l.cree_le)+'</small></div>'+
    btn('data-rg="voir" data-lot="'+l.id+'"',op?"Fermer l’aperçu":"Aperçu avant validation","Relire chaque message avant de valider.")+
    btn('data-rg="pdf" data-lot="'+l.id+'"',"Lettres en PDF","Crée le PDF des lettres à poster (membres sans courriel).")+
    (D.peut_valider?(confirme==="v"+l.id?btn('data-rg="valider" data-lot="'+l.id+'"',"Confirmer la validation","Met les courriels de ce lot dans la file d’envoi. Ils ne partent qu’avec « Envoyer » dans Factures.","p"):btn('data-rg="demander" data-lot="'+l.id+'"',"Valider ce lot","Le geste du trésorier : les courriels passent dans la file d’envoi, rien ne part encore.","p")):"")+
    btn('data-rg="annuler" data-lot="'+l.id+'"',"Abandonner","Abandonne ce brouillon sans rien envoyer.")+
    (D.peut_valider?"":'<div class="rg_p"><small>Seul le trésorier valide un lot.</small></div>')+(op?lotAp(l):"")+'</div>';}).join("");}
function rendre(){
  if(!D){box.innerHTML=etatMsg()||'<p class="soon">Chargement…</p>';if(msg)box.innerHTML+=btn('data-rg="revoir"',"Réessayer","Relit le tableau dans la base.");return;}
  var E=D.par_etat||{},N=D.par_niveau||[],bloq=(E.plan||0)+(E.pause||0)+(E.prelevement||0),V=visibles(),nbEx=Object.keys(exclus).filter(function(k){return exclus[k];}).length,
      aRel=D.a_relancer_nb-(function(){var n=0;(D.membres||[]).forEach(function(m){if(m.etat==="a_relancer"&&exclus[m.cle])n++;});return n;})();
  var h='<div class="rg_k"><div><b id="rg_nb">'+D.membres_nb+'</b><span>membres en retard · '+eur(D.total)+'</span></div><div><b id="rg_ar">'+D.a_relancer_nb+'</b><span>à relancer maintenant · '+eur(D.a_relancer_montant)+'</span></div>'+
    '<div><b>'+(E.brouillon||0)+'</b><span>déjà dans un brouillon à valider</span></div><div><b>'+bloq+'</b><span>respectés : plan d’appurement, pause ou prélèvement</span></div><div><b>'+(E.trop_recent||0)+'</b><span>relancés il y a moins de '+D.delai_jours+' jours</span></div></div>';
  h+='<h3>Quatre tons, selon le retard</h3><ul class="rg_n">'+[1,2,3,4].map(function(k){var n=N[k-1]||{};return '<li class="n'+k+'"><b>'+NIV[k]+'</b>'+esc(REGLE[k])+'<br><small>'+(n.membres||0)+' membre(s) à relancer</small></li>';}).join("")+'</ul>';
  h+=etatMsg();
  if((D.lots||[]).length)h+='<h3>Brouillons à valider</h3>'+lots();
  h+='<h3>Membres en retard</h3><div class="rg_bar"><label class="rg_s">Chercher un nom ou une adresse<input type="search" id="rg_q" placeholder="Nom ou courriel" aria-label="Chercher un membre" value="'+esc(q)+'"></label>'+
    '<label>Afficher<select id="rg_f" title="Choisit les membres affichés." data-aide="Choisit les membres affichés.">'+FILTRES.map(function(f){return '<option value="'+f[0]+'"'+(filtre===f[0]?" selected":"")+'>'+esc(f[1])+'</option>';}).join("")+'</select></label>'+
    '<label>Délai entre deux relances du même niveau (jours)<input type="number" id="rg_d" min="1" max="365" value="'+esc(delaiSaisi==null?D.delai_jours:delaiSaisi)+'" title="Pas de nouvelle relance du même niveau avant ce délai." data-aide="Pas de nouvelle relance du même niveau avant ce délai."></label>'+
    btn('data-rg="delai"',"Enregistrer le délai","Enregistre ce délai pour toutes les relances.")+'</div>';
  h+='<div class="rg_a">'+(confirme==="tous"?btn('data-rg="tous2"',"Confirmer : préparer "+pl(aRel,"brouillon"),"Prépare un brouillon par membre en retard"+(nbEx?" (sauf "+pl(nbEx,"exclu")+")":"")+". Rien n’est envoyé : vous relisez, puis le trésorier valide.","p")
    :btn('data-rg="tous"',"Préparer pour tous ("+aRel+")","Prépare un brouillon par membre en retard, avec toutes ses factures échues, au ton adapté. Les plans, pauses et prélèvements sont respectés.","p",!aRel))+
    (nbEx?btn('data-rg="rien"',"Ne plus exclure personne","Décoche tous les membres exclus."):"")+(nbEx?'<small>'+pl(nbEx,"membre")+' exclu'+(nbEx>1?"s":"")+'</small>':"")+'</div>';
  h+='<div id="rg_liste">'+(V.slice(0,tous?V.length:30).map(ligne).join("")||'<p class="soon">Aucun membre dans cette liste.</p>')+'</div>'+(V.length>30&&!tous?btn('data-rg="plus"',"Voir les "+V.length+" membres","Affiche toute la liste."):"");
  h+='<div class="rg_cl"><b>À confirmer par l’avocat des ASBL avant tout chiffre :</b><ul>'+(D.clauses||[]).filter(function(c){return !c.dans_les_messages;}).map(function(c){return '<li>'+esc(c.libelle)+' — '+esc(c.statut)+'. '+esc(c.pourquoi)+'</li>';}).join("")+'</ul>Les messages ne chiffrent ni pénalité, ni indemnité, ni intérêt de retard. Les articles 7 bis et 7 ter des statuts sont cités comme projets soumis à l’assemblée générale.</div>';
  h+='<details id="rg_jr"><summary title="Qui a préparé, exclu, validé ou abandonné quoi, et à quel niveau. Rien ne s’y efface." data-aide="Qui a préparé, exclu, validé ou abandonné quoi, et à quel niveau. Rien ne s’y efface.">Journal des relances</summary><div id="rg_jrc">'+(JR?journal():"Lecture…")+'</div></details>';
  h+='<div class="rg_a">'+btn('data-rg="revoir"',"Actualiser","Relit le tableau dans la base.")+'</div><div id="rg_pdf"></div>';
  var s=$("rg_q"),pos=s&&document.activeElement===s?s.selectionStart:null;box.innerHTML=h;if(pos!==null){var n=$("rg_q");n.focus();try{n.setSelectionRange(pos,pos);}catch(e){}}
}
var AC={lot_brouillon:"lot préparé",brouillon_facture:"facture au brouillon",exclusion:"membre retiré du lot",exclusion_avant_brouillon:"membre exclu avant le brouillon",ligne_retiree:"facture retirée",validation_courriel:"courriel validé",validation_lettre:"lettre validée",lot_valide:"lot validé",lot_annule:"lot abandonné",delai_regle:"délai réglé"};
function journal(){return (JR||[]).slice(0,60).map(function(j){return '<div class="rg_j">'+dc(j.quand)+' · '+esc(j.par)+' · <b>'+esc(AC[j.action]||j.action)+'</b>'+(j.lot_id?' · lot '+j.lot_id:'')+(j.niveau?' · niveau '+j.niveau+' ('+esc(NIV[j.niveau]||"")+')':'')+(j.nom?' · '+esc(j.nom):'')+(j.montant?' · '+eur(j.montant):'')+(j.detail&&j.detail.motif?' · motif : '+esc(j.detail.motif):'')+'</div>';}).join("")||"Aucune entrée.";}
function charger(){var moi=++tour;return sb.rpc("acrb_rg_liste",delaiSaisi!=null&&+delaiSaisi>0?{p_delai:+delaiSaisi}:{}).then(function(x){if(moi!==tour)return;
  if(x.error||!x.data||!x.data.membres){D=null;msg="Le tableau n’a pas pu être lu. Réessayez.";msgOk=false;rendre();return;}D=x.data;rendre();
  sb.rpc("acrb_rg_journal",{p_limite:60}).then(function(j){if(moi!==tour)return;JR=j.error?[]:j.data||[];var z=$("rg_jrc");if(z)z.innerHTML=journal();});});}
function appel(n,a,ok,ko){if(occupe)return;occupe=true;msg="";rendre();
  sb.rpc(n,a).then(function(x){occupe=false;confirme="";if(x.error){dire((ko||"Rien n’a été fait")+" : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),1);return;}msg=ok(x.data);msgOk=true;AP={};charger();},function(){occupe=false;dire((ko||"Rien n’a été fait")+" : la connexion a échoué. Réessayez.",1);});}
function lire(id){return sb.rpc("acrb_rg_lot_apercu",{p_lot:id}).then(function(x){if(x.error)throw new Error((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return x.data;});}
function moteur(){if(!window.DOCACRB)return new Promise(function(ok,ko){var e=document.createElement("script");e.src="doc-acrb.js?v=6";e.onload=function(){moteur().then(ok,ko);};e.onerror=ko;document.head.appendChild(e);});
  if(window.PDFLib)return Promise.resolve();return new Promise(function(ok,ko){var e=document.createElement("script");e.src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";e.onload=ok;e.onerror=ko;document.head.appendChild(e);});}
function blocs(A){var B=[],L=A.membres.filter(function(x){return !x.courriel;});L.forEach(function(x,i){if(i)B.push({saut:1});
  B.push({r2:x.nom+(x.adresse?"\n"+x.adresse.replace(/, /g,"\n"):"")});B.push({h:x.langue==="nl"?["","Herinnering","Tweede herinnering","Minnelijke ingebrekestelling","Laatste bericht"][x.niveau]:NIV[x.niveau]});
  String(x.corps||"").split(/\n\n+/).forEach(function(p){if(p.trim())B.push({p:p.trim()});});});return {B:B,n:L.length};}
function pdf(id){msg="Création des lettres…";msgOk=true;rendre();
  Promise.all([moteur(),lire(id)]).then(function(r){var b=blocs(r[1]);if(!b.n){dire("Ce brouillon n’a aucune lettre à poster : tous ses membres ont un courriel.",0);return;}var nom="Lettres de relance lot "+id;
    return window.DOCACRB.pdf(b.B,nom,{reference:"REL-"+id,date:"Bruxelles, "+dc(new Date().toISOString())}).then(function(blob){window.__rg_pdf=blob;msg="Lettres prêtes, ci-dessous.";rendre();var z=$("rg_pdf"),d=document.createElement("div");z.appendChild(d);window.DOCACRB.actions(d,blob,nom,{});
      var A={"Aperçu":"Ouvre le PDF dans un nouvel onglet.","Télécharger le PDF":"Enregistre le PDF sur cet appareil.","Imprimer":"Ouvre l’impression du document.","Partager":"Partage le PDF depuis cet appareil."};
      d.querySelectorAll(".dacts .btn").forEach(function(x){var a=A[x.textContent.trim()]||x.getAttribute("data-aide");if(a){x.title=a;x.setAttribute("data-aide",a);}});z.scrollIntoView({block:"nearest"});});}).catch(function(){dire("Les lettres n’ont pas pu être créées. Réessayez.",1);});}
function resume(r,pourUn){if(!r.lot){var R={trop_recent:"relancé trop récemment (même niveau)",brouillon:"déjà dans un brouillon à valider",plan:"un plan d’appurement lui est accordé",pause:"ses relances sont en pause",prelevement:"un prélèvement est prévu",introuvable:"aucune facture échue trouvée"};
    return (pourUn?"Rien à préparer : "+(R[r.raison]||"rien à relancer")+".":"Aucun brouillon préparé : rien à relancer pour le moment.");}
  return "Brouillons prêts : "+pl(r.membres,"membre")+" ("+pl(r.courriels,"courriel")+(r.lettres?" et "+pl(r.lettres,"lettre"):"")+"), "+pl(r.factures,"facture")+", "+eur(r.montant)+(r.exclus?", "+pl(r.exclus,"membre")+" exclu"+(r.exclus>1?"s":""):"")+". Rien n’est envoyé : relisez l’aperçu, puis le trésorier valide.";}
function clic(e){var b=e.target.closest("button[data-rg]");if(!b)return;var k=b.getAttribute("data-rg"),cle=b.getAttribute("data-cle"),lot=+b.getAttribute("data-lot");
  if(k==="revoir"){msg="";charger();}
  else if(k==="plus"){tous=true;rendre();}
  else if(k==="rien"){exclus={};confirme="";rendre();}
  else if(k==="delai"){var v=+($("rg_d")||{}).value;if(!(v>=1&&v<=365)){dire("Le délai va de 1 à 365 jours.",1);return;}appel("acrb_rg_delai_regler",{p_jours:v},function(){delaiSaisi=null;return "Délai enregistré : "+pl(v,"jour")+" entre deux relances du même niveau.";},"Délai non enregistré");}
  else if(k==="membre"||k==="forcer")appel("acrb_relance_membre",{p_cle:cle,p_forcer:k==="forcer",p_delai:delaiSaisi!=null&&+delaiSaisi>0?+delaiSaisi:null},function(r){return resume(r,true);},"Brouillon non préparé");
  else if(k==="tous"){confirme="tous";msg="";rendre();}
  else if(k==="tous2")appel("acrb_relances_tous",{p_exclus:Object.keys(exclus).filter(function(c){return exclus[c];}),p_delai:delaiSaisi!=null&&+delaiSaisi>0?+delaiSaisi:null},function(r){exclus={};return resume(r,false);},"Brouillons non préparés");
  else if(k==="voir"){if(ouvert===lot){ouvert=null;rendre();return;}ouvert=lot;rendre();lire(lot).then(function(a){AP[lot]=a;rendre();},function(){ouvert=null;dire("Le brouillon n’a pas pu être lu.",1);});}
  else if(k==="exclure")appel("acrb_rg_lot_exclure",{p_lot:lot,p_cle:cle,p_motif:null},function(r){return r.retire+" est retiré du brouillon ; il reste "+pl(r.reste,"membre")+".";},"Membre non retiré");
  else if(k==="pdf")pdf(lot);
  else if(k==="demander"){confirme="v"+lot;msg="";rendre();}
  else if(k==="valider")appel("acrb_rappels_lot_valider",{p_lot:lot},function(r){return "Lot validé : "+pl(r.courriels,"courriel")+" dans la file d’envoi"+(r.lettres?", "+pl(r.lettres,"lettre")+" à poster":"")+(r.retirees?". "+pl(r.retirees,"facture")+" retirée(s), plus dues telles quelles":"")+". Rien n’est parti : « Envoyer » se trouve dans Finances › Factures.";},"Lot non validé");
  else if(k==="annuler")appel("acrb_rappels_lot_annuler",{p_lot:lot},function(){return "Brouillon abandonné. Rien n’a été envoyé.";},"Lot non abandonné");
}
function sync(){var c=$("c_rg"),grid=$("grid");if(!c||!grid)return;
  var ro=window.MES_ROLES||[],voit=!grid.hidden&&!!window.ACRB_SB&&["admin","tresorier"].some(function(r){return ro.indexOf(r)>=0;});
  if(!voit){if(!c.hidden)c.hidden=true;if(charge){charge=false;tour++;D=null;AP={};JR=null;msg="";ouvert=null;box.innerHTML="";}return;}
  if(c.hidden)c.hidden=false;
  if(!charge&&/^#\/finances\/relances-membres/.test(location.hash)){charge=true;sb=window.ACRB_SB;rendre();charger();}
}
function init(){box=$("rg_box");if(!box)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
  box.addEventListener("click",clic);
  box.addEventListener("input",function(e){if(e.target.id==="rg_q"){q=e.target.value;var z=$("rg_liste");if(z)z.innerHTML=visibles().slice(0,tous||q?9999:30).map(ligne).join("")||'<p class="soon">Aucun membre dans cette liste.</p>';}if(e.target.id==="rg_d")delaiSaisi=e.target.value;});
  box.addEventListener("change",function(e){if(e.target.id==="rg_f"){filtre=e.target.value;tous=false;rendre();}
    var c=e.target.getAttribute&&e.target.getAttribute("data-rg-ex");if(c){exclus[c]=e.target.checked;confirme="";rendre();}});
  window.addEventListener("hashchange",function(){if(/^#\/finances\/relances-membres/.test(location.hash)&&charge)charger();sync();});sync();setInterval(sync,600);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
