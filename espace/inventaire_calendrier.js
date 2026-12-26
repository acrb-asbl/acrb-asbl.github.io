/* « Matériel » (demande 85) : inventaire de l'association. Photographier, ranger, prêter, rendre, installer, compter, étiqueter.
   Les droits sont ceux de la base (bce/inventaire.sql) ; rien n'est effacé. */
(function(){
var box=null,sb=null,charge=false,D=null,vue={},msg="",ko=false,filtre={q:"",cat:"",statut:""},occupe=false;
var CAT={illuminations:"Illuminations et décors lumineux",electricite:"Électricité",mobilier:"Mobilier d’événement",signaletique:"Signalétique et bâches",son:"Son et image",bureau:"Informatique et bureau",decors:"Costumes et décors de fête",consommables:"Consommables",divers:"Divers"};
var ETAT={neuf:"Neuf",bon:"Bon",use:"Usé",a_reparer:"À réparer",hors_service:"Hors service"};
var ST={en_stock:"En stock",en_pret:"Prêté",installe:"Installé sur l’artère",en_reparation:"En réparation",sorti:"Sorti de l’inventaire"};
var GESTE={entree:"Entrée à l’inventaire",pret:"Prêté",retour:"Rendu",installation:"Installé",depose:"Déposé",transfert:"Changé de lieu",controle:"Contrôlé",reparation:"Parti en réparation",comptage:"Compté",sortie:"Sorti de l’inventaire"};
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function dc(s){var p=String(s||"").slice(0,10).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:"";}
function eur(n){return (+n||0).toLocaleString("fr-BE",{style:"currency",currency:"EUR"});}
function auj(){return new Date().toLocaleDateString("en-CA",{timeZone:"Europe/Brussels"});}
function btn(attr,txt,aide,cls){return '<button type="button" class="mt_g'+(cls?" "+cls:"")+'" '+attr+' data-aide="'+esc(aide)+'">'+esc(txt)+'</button>';}
function opts(o,v){return Object.keys(o).map(function(k){return '<option value="'+k+'"'+(k===v?" selected":"")+'>'+esc(o[k])+'</option>';}).join("");}
function champ(n,l,v,type,extra){return '<label>'+esc(l)+'<input name="'+n+'" type="'+(type||"text")+'" value="'+esc(v==null?"":v)+'" '+(extra||"")+'></label>';}
function rpc(n,a){return sb.rpc(n,a||{}).then(function(x){if(x.error)throw new Error((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return x.data;});}
var CSS='#mat_box{display:grid;gap:12px;min-width:0}#mat_box>*{min-width:0}.mt_k{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.mt_k div{border:1px solid var(--line,#dfe3ea);padding:10px 12px}.mt_k b{display:block;font:800 24px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c);overflow-wrap:anywhere}.mt_k span{font-size:13.5px;color:var(--muted,#5f6675)}'+
'#mat_box .mt_g{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:9px 14px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);cursor:pointer;max-width:100%}#mat_box .mt_g.p{background:var(--navy,#14233c);color:#fff}#mat_box .mt_g.gros{width:100%;min-height:60px;font-size:17px}.mt_a{display:flex;flex-wrap:wrap;gap:8px}'+
'#mat_box input,#mat_box select,#mat_box textarea{min-height:44px;padding:8px 10px;border:1px solid #c6ccd6;font:16px "Source Sans 3",sans-serif;background:#fff;width:100%;max-width:100%;box-sizing:border-box}.mt_f{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}.mt_f label{display:grid;gap:4px;font-size:14px;align-content:start;min-width:0}'+
'.mt_l{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px}#mat_box .mt_o{display:block;text-align:left;border:1px solid var(--line,#dfe3ea);border-left:4px solid var(--navy,#14233c);background:#fff;padding:10px 12px;cursor:pointer;font:15px "Source Sans 3",sans-serif;min-height:64px;overflow-wrap:anywhere}#mat_box .mt_o.tard{border-left-color:var(--brick,#b23a2b)}.mt_o b{display:block;font:800 15.5px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.mt_o small{display:block;color:var(--muted,#5f6675)}'+
'.mt_p{max-width:100%;max-height:320px;border:1px solid var(--line,#dfe3ea)}.mt_m{padding:10px 12px;border-left:4px solid var(--green,#1f8a4c);background:#f1f7f3}.mt_m.bad{border-left-color:var(--brick,#b23a2b);background:#faf0ee}.mt_h{border-top:1px solid var(--line,#dfe3ea);padding:8px 0;font-size:14.5px;overflow-wrap:anywhere}.mt_f .large{grid-column:1/-1}';
function tard(o){return (o.statut==="en_pret"&&o.retour_prevu&&o.retour_prevu<auj())||(o.statut!=="sorti"&&o.prochain_controle&&o.prochain_controle<auj());}
function visibles(){var q=filtre.q.toLowerCase();return D.objets.filter(function(o){
  if(filtre.cat&&o.categorie!==filtre.cat)return false;
  if(filtre.statut==="retard"){if(!tard(o))return false;}else if(filtre.statut){if(o.statut!==filtre.statut)return false;}else if(o.statut==="sorti")return false;
  return !q||[o.code,o.nom,o.lieu,o.detenteur].join(" ").toLowerCase().indexOf(q)>=0;});}
function carte(o){return '<button type="button" class="mt_o'+(tard(o)?" tard":"")+'" data-mt="voir" data-id="'+o.id+'" data-aide="Ouvre la fiche : photo, historique, prêt et retour."><b>'+esc(o.nom)+(o.quantite>1?" × "+o.quantite:"")+'</b><small>'+esc(o.code)+' · '+esc(ST[o.statut])+(o.detenteur?" chez "+esc(o.detenteur):"")+(o.retour_prevu?" · retour le "+dc(o.retour_prevu):"")+'</small><small>'+esc(CAT[o.categorie]||o.categorie)+(o.lieu?" · "+esc(o.lieu):"")+(o.a_photo?"":" · sans photo")+(o.sortie_proposee?" · sortie proposée":"")+'</small></button>';}
function liste(){
  var vivants=D.objets.filter(function(o){return o.statut!=="sorti";});
  var k='<div class="mt_k"><div><b>'+vivants.length+'</b><span>objets ou lots</span></div><div><b>'+eur(vivants.reduce(function(a,o){return a+(+o.valeur_achat||0);},0))+'</b><span>valeur d’achat connue</span></div><div><b>'+vivants.filter(function(o){return o.statut==="en_pret";}).length+'</b><span>prêtés</span></div><div><b>'+vivants.filter(tard).length+'</b><span>en retard</span></div></div>';
  var ajout=D.peut_gerer?'<button type="button" class="mt_g p gros" data-mt="photo" data-aide="Ouvre l’appareil photo ; la fiche de l’objet s’ouvre ensuite, il reste son nom à écrire.">Photographier un objet</button><input type="file" id="mt_file" accept="image/*" capture="environment" hidden><div class="mt_a">'+btn('data-mt="nouveau"',"Ajouter sans photo","Ouvre une fiche vide."):'<div class="mt_a">';
  ajout+=btn('data-mt="etiquettes"',"Étiquettes à imprimer","Prépare un PDF avec un code QR par objet affiché : collez-le, puis photographiez-le avec un téléphone pour ouvrir la fiche.")+btn('data-mt="csv"',"Exporter (tableur)","Télécharge tout l’inventaire dans un fichier de tableur.")+'</div><div id="mt_pdf"></div>';
  if(!D.objets.length)return k+ajout+'<div class="mt_m">L’inventaire est vide. La tournée photo est prévue en janvier : un objet, une photo, un nom.</div>';
  return k+ajout+'<div class="mt_f"><label>Chercher<input id="mt_q" type="search" value="'+esc(filtre.q)+'"></label><label>Catégorie<select id="mt_cat"><option value="">Toutes</option>'+opts(CAT,filtre.cat)+'</select></label><label>Situation<select id="mt_st"><option value="">Tout sauf les sortis</option><option value="retard"'+(filtre.statut==="retard"?" selected":"")+'>En retard</option>'+opts(ST,filtre.statut)+'</select></label></div><div class="mt_l" id="mt_l">'+visibles().map(carte).join("")+'</div>';
}
function formulaire(o){
  return '<div class="mt_a">'+btn('data-mt="liste"',"‹ Retour à la liste","Revient à l’inventaire sans enregistrer.")+'</div><h3>'+esc(o.id?o.code+" · "+o.nom:"Nouvel objet")+'</h3>'+(vue.photo?'<img class="mt_p" alt="Photo de l’objet" src="'+vue.photo+'">':'')+
  (D.peut_gerer&&o.statut!=="sorti"?'<div class="mt_a">'+btn('data-mt="photo"',vue.photo?"Reprendre la photo":"Ajouter une photo","Ouvre l’appareil photo.")+'<input type="file" id="mt_file" accept="image/*" capture="environment" hidden></div>':'')+
  '<form id="mt_form" class="mt_f"><label class="large">Nom<input name="nom" required value="'+esc(o.nom||"")+'"></label><label>Catégorie<select name="categorie">'+opts(CAT,o.categorie||vue.der_cat||"divers")+'</select></label>'+
  '<label>Emplacement<select name="lieu_id"><option value="">Non précisé</option>'+D.lieux.map(function(l){return '<option value="'+l.id+'"'+(l.id===(o.lieu_id||vue.der_lieu)?" selected":"")+'>'+esc(l.nom)+'</option>';}).join("")+'</select></label>'+champ("nouveau_lieu","Ou un nouvel emplacement","")+
  '<label>État<select name="etat">'+opts(ETAT,o.etat||"bon")+'</select></label>'+champ("quantite","Quantité",o.quantite||1,"number",'min="1"')+champ("detenteur","Détenteur",o.detenteur)+champ("proprietaire","Propriétaire",o.proprietaire||"ACRB")+
  champ("valeur_achat","Valeur d’achat (€)",o.valeur_achat,"number",'min="0" step="0.01"')+champ("date_achat","Date d’achat",o.date_achat,"date")+champ("fournisseur","Fournisseur",o.fournisseur)+champ("garantie_fin","Fin de garantie",o.garantie_fin,"date")+champ("controle_tous_les_mois","Contrôle tous les (mois)",o.controle_tous_les_mois,"number",'min="1" max="120"')+
  '<label class="large">Remarques<textarea name="description" rows="2">'+esc(o.description||"")+'</textarea></label>'+(D.peut_gerer&&o.statut!=="sorti"?'<div class="large mt_a"><button type="submit" class="mt_g p" data-aide="Enregistre la fiche ; le code de l’objet est attribué tout seul.">Enregistrer</button></div>':'')+'</form>';
}
function fiche(){
  var o=D.objets.filter(function(x){return x.id===vue.id;})[0];if(!o){vue={};return liste();}
  var h=formulaire(o),g="";
  if(D.peut_gerer&&o.statut!=="sorti"){
    if(o.statut==="en_stock")g='<div class="mt_f"><label>Prêter à<input id="mt_emp" placeholder="Nom du commerce ou de la personne"></label>'+'<label>Retour prévu<input id="mt_ret" type="date" value="'+new Date(Date.now()+6048e5).toLocaleDateString("en-CA",{timeZone:"Europe/Brussels"})+'"></label></div><div class="mt_a">'+btn('data-mt="geste" data-g="pret"',"Prêter","Note le prêt ; un rappel est créé pour la date de retour.","p")+btn('data-mt="geste" data-g="installation"',"Installer sur l’artère","Note que l’objet est posé dans la rue.")+btn('data-mt="geste" data-g="reparation"',"En réparation","Note que l’objet part en réparation.");
    else g='<div class="mt_a">'+(o.statut==="installe"?btn('data-mt="geste" data-g="depose"',"Déposer","Note que l’objet est démonté et rentré.","p"):btn('data-mt="geste" data-g="retour"',"Rendre","Note le retour ; choisissez l’état dans la fiche avant si l’objet est abîmé.","p"));
    g+=btn('data-mt="geste" data-g="controle"',"Contrôlé","Note le contrôle du jour et calcule le suivant.")+btn('data-mt="geste" data-g="comptage"',"Compté","Note que l’objet a été vu à l’inventaire.")+btn('data-mt="geste" data-g="transfert"',"Changer de lieu","Note le nouvel emplacement choisi dans la fiche.")+'</div>'+
      '<div class="mt_f"><label class="large">Sortir de l’inventaire : motif (vente, don, rebut, vol, perte)<input id="mt_motif" value="'+esc(o.sortie_proposee?o.sortie_proposee.motif:"")+'"></label></div><div class="mt_a">'+btn('data-mt="sortie"',D.peut_sortir?"Décider la sortie":"Proposer la sortie",D.peut_sortir?"Décision du conseil : l’objet sort de l’inventaire et reste dans l’historique.":"Le conseil devra décider.")+'</div>';
  }
  var i=h.indexOf('<form id="mt_form"');return h.slice(0,i)+g+h.slice(i)+'<div>'+btn('data-mt="etiquettes" data-id="'+o.id+'"',"Étiquette de cet objet","Prépare le PDF de l’étiquette avec son code QR.")+'<div id="mt_pdf"></div></div>'+(vue.mouv||[]).map(function(m){return '<div class="mt_h"><b>'+esc(GESTE[m.type]||m.type)+'</b> le '+dc(m.le)+(m.emprunteur?" à "+esc(m.emprunteur):"")+(m.retour_prevu?" · retour prévu "+dc(m.retour_prevu):"")+(m.note?" · "+esc(m.note):"")+'<br><small>'+esc(m.par||"")+'</small></div>';}).join("");
}
function rendre(){if(!box||!D)return;box.innerHTML=(msg?'<div class="mt_m'+(ko?" bad":"")+'" role="status">'+esc(msg)+'</div>':"")+(vue.ecran==="fiche"?fiche():vue.ecran==="nouveau"?formulaire({}):liste());}
function dire(t,k){msg=t;ko=!!k;}
function recharger(){return rpc("acrb_mat_liste").then(function(d){if(!d||!d.objets)throw new Error("indisponible");D=d;rendre();});}
function echec(e){occupe=false;dire((self.ACRB_DS?ACRB_DS.h(e):e.message)||String(e),1);rendre();var m=box.querySelector(".mt_m");if(m)m.scrollIntoView({block:"nearest"});}
function ouvrir(id){vue={ecran:"fiche",id:id};rendre();return rpc("acrb_mat_fiche",{p_id:id}).then(function(f){if(vue.id!==id)return;vue.photo=f.photo;vue.mouv=f.mouvements;rendre();}).catch(echec);}
function parLien(){var m=/materiel\/(ACRB-\d+)/i.exec(location.hash);if(!m||!D)return;var o=D.objets.filter(function(x){return x.code===m[1].toUpperCase();})[0];if(o&&vue.id!==o.id){dire("");ouvrir(o.id);box.scrollIntoView();}}
function reduire(f){return new Promise(function(ok,non){var u=URL.createObjectURL(f),i=new Image();i.onload=function(){var max=900,r=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*r);c.height=Math.round(i.height*r);c.getContext("2d").drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);var q=.75,d=c.toDataURL("image/jpeg",q);while(d.length>480000&&q>.3){q-=.15;d=c.toDataURL("image/jpeg",q);}ok(d);};i.onerror=function(){non(new Error("Cette image ne peut pas être lue."));};i.src=u;});}
function saisie(){var f=$("mt_form"),o={};if(!f)return o;Array.prototype.forEach.call(f.elements,function(e){if(e.name)o[e.name]=e.value;});return o;}
function enregistrer(){
  if(occupe)return;occupe=true;var d=saisie(),id=vue.ecran==="fiche"?vue.id:null,nl=(d.nouveau_lieu||"").trim();delete d.nouveau_lieu;
  if(vue.photo&&vue.neuve)d.photo=vue.photo;
  (nl?rpc("acrb_mat_lieu_ajouter",{p_nom:nl}).then(function(l){d.lieu_id=String(l);}):Promise.resolve()).then(function(){return rpc("acrb_mat_enregistrer",{p_id:id,p_data:d});}).then(function(r){occupe=false;
    var lieu=d.lieu_id?+d.lieu_id:null,cat=d.categorie;dire("Enregistré : "+r.code+".");vue={der_lieu:lieu,der_cat:cat};return recharger();}).catch(echec);
}
function charger_script(src,pret){return pret()?Promise.resolve():new Promise(function(ok,non){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=function(){non(new Error("Le moteur PDF n’a pas pu être chargé."));};document.head.appendChild(s);});}
function etiquettes(id){
  var l=D.objets.filter(function(o){return id?o.id===id:o.statut!=="sorti";});if(!l.length){dire("Aucun objet à étiqueter.",1);rendre();return;}
  dire("Préparation des étiquettes…");rendre();
  charger_script("https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js",function(){return !!window.PDFLib;}).then(function(){return charger_script("https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js",function(){return !!window.qrcode;});})
  .then(function(){return charger_script("doc-acrb.js?v=5",function(){return !!window.DOCACRB;});}).then(function(){
    var base=location.origin+location.pathname+"#/association/materiel/";
    var blocs=[];l.forEach(function(o){blocs.push({qr:base+o.code,taille:130,legende:o.code+" · "+o.nom});});
    return window.DOCACRB.pdf(blocs,"Étiquettes du matériel");}).then(function(b){window.__mat_pdf=b;dire("Étiquettes prêtes à imprimer.");rendre();var z=$("mt_pdf");if(z){window.DOCACRB.actions(z,b,"Etiquettes materiel ACRB");z.scrollIntoView({block:"nearest"});}}).catch(echec);
}
function csv(){
  var cols=["code","nom","categorie","quantite","lieu","etat","statut","detenteur","proprietaire","valeur_achat","date_achat","fournisseur","garantie_fin","prochain_controle"];
  var c=function(v){v=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';};
  var t="\ufeff"+cols.join(";")+"\n"+D.objets.map(function(o){return cols.map(function(k){return c(o[k]);}).join(";");}).join("\n");
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/csv;charset=utf-8"}));a.download="inventaire-acrb-"+auj()+".csv";document.body.appendChild(a);a.click();a.remove();
}
function clic(e){
  var b=e.target.closest("[data-mt]");if(!b||!D)return;var k=b.getAttribute("data-mt"),id=+b.getAttribute("data-id")||null;
  if(k==="voir"){dire("");ouvrir(id);box.scrollIntoView();}
  else if(k==="liste"){dire("");vue={};if(/materiel\//.test(location.hash))history.replaceState(null,"",location.pathname+location.search+"#/association/materiel");rendre();}
  else if(k==="nouveau"){dire("");vue={ecran:"nouveau",der_lieu:vue.der_lieu,der_cat:vue.der_cat};rendre();}
  else if(k==="photo"){$("mt_file").click();}
  else if(k==="etiquettes")etiquettes(id);
  else if(k==="csv")csv();
  else if(k==="geste"){if(occupe)return;occupe=true;var g=b.getAttribute("data-g"),d=saisie(),p={etat:d.etat,lieu_id:d.lieu_id};if(g==="pret"){p.emprunteur=$("mt_emp").value;p.retour_prevu=$("mt_ret").value;}
    var oid=vue.id;rpc("acrb_mat_mouvement",{p_id:oid,p_type:g,p_data:p}).then(function(){occupe=false;dire(GESTE[g]+" : noté.");return recharger().then(function(){return ouvrir(oid);});}).catch(echec);}
  else if(k==="sortie"){if(occupe)return;occupe=true;var i=vue.id;rpc("acrb_mat_sortie",{p_id:i,p_motif:$("mt_motif").value}).then(function(r){occupe=false;dire(r.statut==="sorti"?"Objet sorti de l’inventaire.":"Sortie proposée au conseil.");return recharger();}).catch(echec);}
}
function change(e){
  if(e.target.id==="mt_file"){var f=e.target.files[0];if(!f)return;var d=saisie();reduire(f).then(function(u){if(!vue.ecran){vue.ecran="nouveau";}vue.photo=u;vue.neuve=true;dire("");rendre();var fo=$("mt_form");if(fo)Object.keys(d).forEach(function(n){if(fo.elements[n])fo.elements[n].value=d[n];});if(fo&&!fo.elements.nom.value)fo.elements.nom.focus();}).catch(echec);}
  else if(e.target.id==="mt_cat"){filtre.cat=e.target.value;rendre();}
  else if(e.target.id==="mt_st"){filtre.statut=e.target.value;rendre();}
}
function sync(){
  var c=$("c_mat"),grid=$("grid");if(!c||!grid)return;
  var ro=window.MES_ROLES||[],voit=!grid.hidden&&!!window.ACRB_SB&&["admin","ca","tresorier","benevole_admin"].some(function(r){return ro.indexOf(r)>=0;});
  if(!voit){if(!c.hidden)c.hidden=true;if(charge){charge=false;D=null;vue={};msg="";box.innerHTML="";}return;}
  if(c.hidden)c.hidden=false;
  if(!charge&&/\/materiel/.test(location.hash)){charge=true;sb=window.ACRB_SB;box.innerHTML='<p class="soon">Chargement…</p>';recharger().then(parLien).catch(function(e){charge=false;box.innerHTML='<p class="soon">L’inventaire n’est pas encore disponible.</p>';charge=true;});}
}
function init(){box=$("mat_box");if(!box)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
  box.addEventListener("click",clic);box.addEventListener("change",change);
  box.addEventListener("input",function(e){if(e.target.id==="mt_q"){filtre.q=e.target.value;var l=$("mt_l");if(l)l.innerHTML=visibles().map(carte).join("");}});
  box.addEventListener("submit",function(e){e.preventDefault();if(e.target.id==="mt_form")enregistrer();});
  window.addEventListener("hashchange",function(){sync();parLien();});sync();setInterval(sync,600);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();;
/* « Calendrier et tâches » (demande 85) : les échéances qui reviennent, les illuminations, le matériel, les plans de secours.
   Droits et règles dans la base (bce/taches.sql, bce/taches_moteur.sql). Aucun courriel sans l'accord de la personne. */
(function(){
var box=null,sb=null,charge=false,D=null,msg="",ko=false,miennes=false,ouvert=null;
var ROLE={president:"Président",secretaire:"Secrétaire",tresorier:"Trésorier",responsable_materiel:"Responsable du matériel",responsable_illuminations:"Responsable des illuminations"};
var PREUVE={fichier:"Quel document le prouve ?",photo:"Quelle photo le prouve ? (lien ou nom du fichier)",lien:"Quel lien ou courrier le prouve ?",reunion:"Quelle réunion ou quel procès-verbal ?",constatee_systeme:"Comment l’avez-vous vérifié ?",aucune:"Remarque (facultatif)"};
var ES={pret:"Prêt",a_preparer:"À préparer",absent:"Aucun"};
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function dc(s){var p=String(s||"").slice(0,10).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:"";}
function btn(attr,txt,aide,cls){return '<button type="button" class="cl_g'+(cls?" "+cls:"")+'" '+attr+' data-aide="'+esc(aide)+'">'+esc(txt)+'</button>';}
function rpc(n,a){return sb.rpc(n,a||{}).then(function(x){if(x.error)throw new Error((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return x.data;});}
var CSS='#cal_box{display:grid;gap:10px;min-width:0}#cal_box>*{min-width:0}#cal_box h3{margin:8px 0 0;font:800 17px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}#cal_box .cl_g{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);cursor:pointer;max-width:100%}#cal_box .cl_g.p{background:var(--navy,#14233c);color:#fff}.cl_a{display:flex;flex-wrap:wrap;gap:8px;align-items:center}'+
'#cal_box input,#cal_box select{min-height:44px;padding:8px 10px;border:1px solid #c6ccd6;font:16px "Source Sans 3",sans-serif;background:#fff;width:100%;max-width:100%;box-sizing:border-box}.cl_t{border:1px solid var(--line,#dfe3ea);border-left:4px solid var(--navy,#14233c);padding:10px 14px;display:grid;gap:6px;overflow-wrap:anywhere}.cl_t.tard{border-left-color:var(--brick,#b23a2b)}.cl_t.fait{border-left-color:var(--green,#1f8a4c);opacity:.8}.cl_t b{font:800 15.5px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.cl_t small{color:var(--muted,#5f6675)}'+
'.cl_f{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px}.cl_f label{display:grid;gap:4px;font-size:14px;min-width:0;align-content:start}.cl_m{padding:10px 12px;border-left:4px solid var(--green,#1f8a4c);background:#f1f7f3}.cl_m.bad{border-left-color:var(--brick,#b23a2b);background:#faf0ee}#cal_box summary{cursor:pointer;font-weight:700;min-height:44px;padding:10px 0}';
function mois(d){return new Date(d+"T12:00:00").toLocaleDateString("fr-BE",{month:"long",year:"numeric"});}
function tache(t){
  var ouverte=t.etat==="a_faire"||t.etat==="en_cours",tard=ouverte&&t.echeance&&t.echeance<D.aujourdhui;
  var h='<div class="cl_t'+(tard?" tard":"")+(ouverte?"":" fait")+'"><b>'+esc(t.titre)+'</b><small>'+(t.echeance?(tard?"En retard depuis le ":"Pour le ")+dc(t.echeance):"Sans date")+' · '+esc(t.responsable||ROLE[t.role]||"responsable à désigner")+(t.reste_humain&&ouverte?' · À faire : '+esc(t.reste_humain):"")+'</small>';
  if(!ouverte)return h+'<small>Fait'+(t.faite_par?" par "+esc(t.faite_par):"")+(t.preuve&&t.preuve.ref?" · preuve : "+esc(t.preuve.ref):"")+'</small></div>';
  if(!D.peut_gerer)return h+'</div>';
  if(!ouvert||ouvert.id!==t.id)return h+'<div class="cl_a">'+btn('data-cl="ouvrir" data-g="faire" data-id="'+t.id+'"',"Fait","Marque la tâche comme faite, avec sa preuve.","p")+btn('data-cl="ouvrir" data-g="reporter" data-id="'+t.id+'"',"Reporter","Choisit une nouvelle date et dit pourquoi.")+btn('data-cl="ouvrir" data-g="passer" data-id="'+t.id+'"',"Passer la main","Confie la tâche à une autre personne.")+'</div></div>';
  var f=ouvert.g==="faire"?'<label>'+esc(PREUVE[t.preuve_exigee]||PREUVE.aucune)+'<input id="cl_v"></label>':ouvert.g==="reporter"?'<label>Nouvelle date<input id="cl_v" type="date" min="'+D.aujourdhui+'"></label><label>Pourquoi<input id="cl_w"></label>':'<label>Adresse électronique de la personne<input id="cl_v" type="email"></label>';
  return h+'<div class="cl_f">'+f+'</div><div class="cl_a">'+btn('data-cl="valider" data-id="'+t.id+'"',"Confirmer","Enregistre, à votre nom et à la date du jour.","p")+btn('data-cl="fermer"',"Annuler","Ferme sans rien changer.")+'</div></div>';
}
function reglages(){
  var h="";
  h+='<details id="cl_resp"'+(Object.keys(D.roles).length?"":" open")+'><summary data-aide="Qui reçoit les échéances de chaque fonction, et qui prend le relais.">Responsables et suppléants</summary>'+Object.keys(ROLE).map(function(k){var r=D.roles[k]||{};return '<div class="cl_f"><label>'+ROLE[k]+'<input type="email" data-role="'+k+'" data-q="titulaire" value="'+esc(r.titulaire||"")+'"'+(D.peut_regler?"":" disabled")+'></label><label>Suppléant<input type="email" data-role="'+k+'" data-q="suppleant" value="'+esc(r.suppleant||"")+'"'+(D.peut_regler?"":" disabled")+'></label></div>';}).join("")+(D.peut_regler?'<div class="cl_a">'+btn('data-cl="roles"',"Enregistrer les responsables","Les échéances suivent la fonction : changez ici la personne.")+'</div>':'')+'</details>';
  h+='<details id="cl_sec"><summary data-aide="Ce qui remplace chaque service ou personne indispensable en cas de panne.">Plans de secours ('+D.ressources.filter(function(r){return r.etat==="absent";}).length+' sans solution)</summary>'+D.ressources.map(function(r){return '<div class="cl_t'+(r.etat==="absent"?" tard":r.etat==="pret"?" fait":"")+'"><b>'+esc(r.nom)+'</b><small>Aujourd’hui : '+esc(r.principale||"non précisé")+'</small>'+(D.peut_gerer?'<div class="cl_f"><label>En secours<input data-sec="'+r.id+'" value="'+esc(r.secours||"")+'"></label><label>Situation<select data-etat="'+r.id+'">'+Object.keys(ES).map(function(k){return '<option value="'+k+'"'+(k===r.etat?" selected":"")+'>'+ES[k]+'</option>';}).join("")+'</select></label></div><div class="cl_a">'+btn('data-cl="secours" data-id="'+r.id+'"',"Enregistrer","Note le plan de secours de cette ligne.")+'</div>':'<small>Secours : '+esc(r.secours||"aucun")+'</small>')+'</div>';}).join("")+'</details>';
  return h;
}
function rendre(){
  if(!box||!D)return;var ouverts={};["cl_resp","cl_sec"].forEach(function(i){var e=$(i);if(e)ouverts[i]=e.open;});
  var h=msg?'<div class="cl_m'+(ko?" bad":"")+'" role="status">'+esc(msg)+'</div>':"";
  if(!D.actif){h+='<div class="cl_m">Le calendrier automatique est éteint. Une fois allumé, les échéances se créent seules, dix-huit mois à l’avance ; aucun message ne part sans l’accord de son destinataire.</div>'+(D.peut_activer?'<div class="cl_a">'+btn('data-cl="allumer"',"Allumer le calendrier","Crée les échéances et commence à les suivre. Peut être éteint à tout moment.","p")+'</div>':'<div class="cl_a"><small>Le conseil ou le fondateur peut l’allumer.</small></div>');}
  h+='<div class="cl_a">'+btn('data-cl="miennes"',miennes?"Voir toutes les tâches":"Voir les miennes","Filtre la liste sur les tâches à votre nom.")+(D.actif?btn('data-cl="actualiser"',"Actualiser","Recalcule les échéances et les constats du jour."):"")+
    btn('data-cl="accord"',D.accord?"Ne plus recevoir mes rappels":"Recevoir mes rappels par courriel",D.accord?"Retire votre accord : plus aucun rappel ne sera préparé pour vous.":"Votre accord, donné une fois : vos échéances vous sont rappelées par courriel.")+(D.actif&&D.peut_activer?btn('data-cl="eteindre"',"Éteindre","Arrête la création des échéances et les rappels ; rien n’est effacé."):"")+'</div>';
  var l=D.taches.filter(function(t){return !miennes||(t.responsable||"").toLowerCase()===D.moi;}),ouv=l.filter(function(t){return t.etat==="a_faire"||t.etat==="en_cours";}),faits=l.filter(function(t){return ouv.indexOf(t)<0;});
  var der="";ouv.forEach(function(t){var m=!t.echeance?"Sans date":t.echeance<D.aujourdhui?"En retard":mois(t.echeance);if(m!==der){der=m;h+='<h3>'+esc(m.charAt(0).toUpperCase()+m.slice(1))+'</h3>';}h+=tache(t);});
  if(!ouv.length)h+='<p class="soon">Aucune échéance ouverte'+(miennes?" à votre nom":"")+'.</p>';
  if(faits.length)h+='<details><summary data-aide="Les tâches closes ces soixante derniers jours.">Faites récemment ('+faits.length+')</summary>'+faits.map(tache).join("")+'</details>';
  box.innerHTML=h+reglages();Object.keys(ouverts).forEach(function(i){var e=$(i);if(e)e.open=ouverts[i];});
}
function recharger(){return rpc("acrb_calendrier").then(function(d){if(!d||!d.taches)throw new Error("indisponible");D=d;rendre();});}
function faire(p,ok){p.then(function(){msg=ok;ko=false;ouvert=null;return recharger();}).catch(function(e){msg=(self.ACRB_DS?ACRB_DS.h(e):e.message);ko=true;var v=$("cl_v"),w=$("cl_w"),a=v&&v.value,b=w&&w.value;rendre();if($("cl_v"))$("cl_v").value=a;if($("cl_w"))$("cl_w").value=b;});}
function clic(e){
  var b=e.target.closest("[data-cl]");if(!b||!D)return;var k=b.getAttribute("data-cl"),id=+b.getAttribute("data-id");
  if(k==="ouvrir"){ouvert={id:id,g:b.getAttribute("data-g")};msg="";rendre();if($("cl_v"))$("cl_v").focus();}
  else if(k==="fermer"){ouvert=null;rendre();}
  else if(k==="miennes"){miennes=!miennes;rendre();}
  else if(k==="valider"){var v=$("cl_v").value;
    if(ouvert.g==="faire")faire(rpc("acrb_tache_faire",{p_id:id,p_preuve:{ref:v}}),"Tâche close.");
    else if(ouvert.g==="reporter")faire(rpc("acrb_tache_reporter",{p_id:id,p_date:v||null,p_motif:$("cl_w").value}),"Tâche reportée.");
    else faire(rpc("acrb_tache_passer",{p_id:id,p_responsable:v}),"Tâche confiée.");}
  else if(k==="allumer")faire(rpc("acrb_taches_activer",{p_actif:true}).then(function(){return rpc("acrb_taches_passer_maintenant");}),"Calendrier allumé.");
  else if(k==="eteindre")faire(rpc("acrb_taches_activer",{p_actif:false}),"Calendrier éteint.");
  else if(k==="actualiser")faire(rpc("acrb_taches_passer_maintenant"),"Échéances à jour.");
  else if(k==="accord")faire(rpc("acrb_taches_accord",{p_actif:!D.accord}),D.accord?"Accord retiré.":"Accord enregistré.");
  else if(k==="roles"){var o={};box.querySelectorAll("[data-role]").forEach(function(i){var r=i.getAttribute("data-role");o[r]=o[r]||{};o[r][i.getAttribute("data-q")]=i.value;});faire(rpc("acrb_taches_roles_maj",{p_roles:o}),"Responsables enregistrés.");}
  else if(k==="secours"){faire(rpc("acrb_ressource_maj",{p_id:id,p_data:{secours:box.querySelector('[data-sec="'+id+'"]').value,etat:box.querySelector('[data-etat="'+id+'"]').value}}),"Plan de secours noté.");}
}
function sync(){
  var c=$("c_cal"),grid=$("grid");if(!c||!grid)return;
  var ro=window.MES_ROLES||[],voit=!grid.hidden&&!!window.ACRB_SB&&["admin","ca","tresorier","benevole_admin"].some(function(r){return ro.indexOf(r)>=0;});
  if(!voit){if(!c.hidden)c.hidden=true;if(charge){charge=false;D=null;msg="";box.innerHTML="";}return;}
  if(c.hidden)c.hidden=false;
  if(!charge&&/\/calendrier/.test(location.hash)){charge=true;sb=window.ACRB_SB;box.innerHTML='<p class="soon">Chargement…</p>';recharger().then(function(){if(D.actif)return rpc("acrb_taches_passer_maintenant").then(recharger);}).catch(function(){box.innerHTML='<p class="soon">Le calendrier n’est pas encore disponible.</p>';});}
}
function init(){box=$("cal_box");if(!box)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);box.addEventListener("click",clic);window.addEventListener("hashchange",sync);sync();setInterval(sync,600);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();;
