/* Agenda des publications (demande 155, mission A), dans la rubrique Marketing de Gestion : planifier, voir en semaine ou en mois,
   temps forts, créneau conseillé (règles fixes ci-dessous, sans IA), export vers Metricool ou Buffer. Aucune clé ni aucun mot de passe
   de réseau n'est demandé ni gardé. Droits vérifiés dans la base (bce/agenda_mkt.sql). */
(function(){
if(window.AGENDAMKT)return;
var sb=null,box=null,D=null,charge=false,vue="mois",ref=null,edit=null,msg="",ko=false,exportes=[];
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var RES=[["facebook","Facebook","Facebook"],["instagram","Instagram","Instagram"],["tiktok","TikTok","TikTok"],["linkedin","LinkedIn","LinkedIn"],["google","Google Business","GBP"],["x","X","Twitter/X"],["whatsapp","WhatsApp Business",null]];
var NOM={};RES.forEach(function(r){NOM[r[0]]=r[1];});
var ST={idee:"Idée",prete:"Prête",programmee:"Programmée",publiee:"Publiée"};
/* Créneaux conseillés : repères généraux d'usage, à ajuster avec les statistiques réelles des comptes. Jours : 0 dimanche … 6 samedi. */
var CRENEAUX={facebook:[[2,3,4],"12:00"],instagram:[[2,3,5],"18:30"],tiktok:[[4,5],"19:00"],linkedin:[[2,3,4],"09:00"],google:[[1,5],"10:00"],x:[[2,3,4],"12:00"],whatsapp:[[4],"17:00"]};
var JS=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."],MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
function dt(s){return new Date(s+"T12:00:00Z");}
function iso(d){return d.toISOString().slice(0,10);}
function plus(s,n){var d=dt(s);d.setUTCDate(d.getUTCDate()+n);return iso(d);}
function jj(s){var d=dt(s);return JS[d.getUTCDay()]+" "+d.getUTCDate()+" "+MOIS[d.getUTCMonth()];}
function court(s){return s.slice(8,10)+"/"+s.slice(5,7)+"/"+s.slice(0,4);}
function lundi(s){return plus(s,-((dt(s).getUTCDay()+6)%7));}
var CSS='#am_box{display:grid;gap:14px;min-width:0;margin:12px 0}#am_box>*{min-width:0}#am_box section{border:1px solid #d8dde6;border-top:3px solid #14233c;background:#fff;padding:14px;min-width:0;overflow-wrap:anywhere}'+
'#am_box h3{margin:0 0 8px;font:800 17px "Libre Franklin",Arial,sans-serif;color:#14233c}#am_box small{display:block;color:#5f6675;font-size:13px}'+
'#am_box .am_b{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 12px;border:1px solid #14233c;background:#fff;color:#14233c;font:700 13.5px "Libre Franklin",Arial,sans-serif;cursor:pointer;text-decoration:none;max-width:100%}#am_box .am_b.p{background:#14233c;color:#fff}#am_box .am_b:disabled{opacity:.5;cursor:default}'+
'.am_bs{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.am_bs b.t{font:800 16px "Libre Franklin",Arial,sans-serif;flex:1 1 180px}'+
'#am_box input,#am_box select,#am_box textarea{min-width:0;max-width:100%;min-height:40px;padding:9px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff}'+
'.am_f{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px}.am_f label{display:grid;gap:4px;font-size:13.5px;color:#5f6675;min-width:0;align-content:start}.am_f .w{grid-column:1/-1}'+
'.am_r{display:flex;flex-wrap:wrap;gap:6px}#am_box .am_r label{display:inline-flex;flex-direction:row;align-items:center;gap:6px;min-height:40px;padding:6px 10px;border:1px solid #c6ccd6;color:#222;font-size:14px;cursor:pointer}#am_box .am_r input{min-height:0;width:18px;height:18px}'+
'.am_cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.am_cal .h{font:700 12px "Libre Franklin",Arial,sans-serif;color:#5f6675;text-align:center}.am_j{border:1px solid #e1e5ec;min-height:92px;padding:4px;display:flex;flex-direction:column;gap:3px;min-width:0}.am_j.hors{background:#f6f7fa}.am_j.auj{border:2px solid #14233c}.am_j .n{display:flex;justify-content:space-between;align-items:center;gap:4px;font:700 13px "Libre Franklin",Arial,sans-serif}'+
'#am_box .am_j .am_plus{min-width:36px;min-height:36px;padding:0;border:0;background:none;color:#14233c;font-size:20px;cursor:pointer}.am_tf{font-size:11.5px;line-height:1.25;background:#fff3d6;color:#6b4a00;padding:2px 4px}.am_tf.attente{background:#fbe9e6;color:#7d241a}'+
'#am_box button.am_p{display:block;width:100%;text-align:left;min-height:36px;padding:3px 5px;border:0;border-left:4px solid #6b3fa0;background:#f1edf7;color:#14233c;font:600 12px/1.25 "Source Sans 3",sans-serif;cursor:pointer;overflow-wrap:anywhere}#am_box button.am_p.publiee{border-left-color:#1f8a4c;background:#e4f3ea}#am_box button.am_p.programmee{border-left-color:#14233c;background:#e7ebf3}#am_box button.am_p.idee{border-left-color:#c98a00;background:#fff8e8}'+
'@media(max-width:900px){.am_cal{grid-template-columns:minmax(0,1fr)}.am_cal .h{display:none}.am_j{min-height:0}.am_cal.mois .am_j.vide,.am_cal.mois .am_j.hors{display:none}.am_j .am_tf{font-size:13px}.am_bs b.t{flex-basis:100%}#am_box button.am_p{font-size:14px;min-height:44px}}'+
'.am_al{border-left:4px solid #c98a00;background:#fff8e8;padding:8px 10px;margin:6px 0;font-size:14.5px}.am_l{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;padding:8px 0;border-top:1px solid #eef0f4}.am_l>div{flex:1 1 220px;min-width:0}'+
'.am_m{padding:10px 12px;background:#eef5ee;border:1px solid #9cc29c;color:#1f4d2b}.am_m.ko{background:#fbeaea;border-color:#d9a0a0;color:#7d241a}#am_box summary{cursor:pointer;font-weight:700;min-height:36px;padding:6px 0}';
function btn(a,t,aide,cls,extra){return '<button type="button" class="am_b'+(cls?" "+cls:"")+'" data-am="'+a+'" data-aide="'+esc(aide)+'"'+(extra||"")+'>'+t+'</button>';}
function actif(t,j){return t.jour<=j&&(t.jour_fin||t.jour)>=j;}
/* ---------- conseils ---------- */
function creneau(reseaux,depuis){
  var r=CRENEAUX[reseaux[0]]||CRENEAUX.facebook,j=depuis&&depuis>=D.aujourdhui?depuis:plus(D.aujourdhui,1);
  for(var i=0;i<60;i++,j=plus(j,1)){
    if(r[0].indexOf(dt(j).getUTCDay())<0)continue;
    if(D.publications.some(function(p){return p.jour===j&&(!edit||p.id!==edit.id)&&p.reseaux.indexOf(reseaux[0])>=0;}))continue;
    return {jour:j,heure:r[1]};}
  return {jour:j,heure:r[1]};}
function reduction(t){return /%|\bsoldes?\b|promo|remise|r[ée]duction|korting|solden/i.test(t||"");}
function alertes(){
  var a=[],auj=D.aujourdhui,P=D.publications,avenir=P.filter(function(p){return p.jour&&p.jour>=auj&&p.statut!=="idee";});
  P.forEach(function(p){
    if(p.jour&&p.jour<auj&&p.statut!=="publiee"&&p.statut!=="idee")a.push("« "+p.titre+" » était prévue le "+court(p.jour)+" : la noter publiée, ou la replacer.");
    if(p.jour&&p.jour>=auj&&!p.visuel&&(p.reseaux.indexOf("instagram")>=0||p.reseaux.indexOf("tiktok")>=0))a.push("« "+p.titre+" » : Instagram et TikTok demandent une image ou une vidéo.");
    if(p.jour&&p.jour>=auj&&reduction(p.titre+" "+p.texte)&&D.temps_forts.some(function(t){return t.type==="attente"&&actif(t,p.jour);}))a.push("« "+p.titre+" » annonce une réduction pendant la période d’attente avant les soldes (habillement, chaussures, maroquinerie) : à vérifier avant de publier.");
  });
  D.temps_forts.forEach(function(t){
    if(t.type==="attente"||t.jour<auj||t.jour>plus(auj,21))return;
    if(!avenir.some(function(p){return p.jour>=plus(t.jour,-10)&&p.jour<=plus(t.jour,1);}))a.push(t.titre+" le "+court(t.jour)+" : aucune publication prête autour de cette date.");
  });
  if(!avenir.some(function(p){return p.jour<=plus(auj,7);}))a.push("Aucune publication prête pour les 7 prochains jours.");
  return a.slice(0,6);}
/* ---------- calendrier ---------- */
function carreau(j,hors){
  var tf=D.temps_forts.filter(function(t){return t.jour===j||(t.jour_fin&&actif(t,j)&&(dt(j).getUTCDay()===1||j.slice(8)==="01"));}),
      pu=D.publications.filter(function(p){return p.jour===j;});
  return '<div class="am_j'+(hors?" hors":"")+(j===D.aujourdhui?" auj":"")+(tf.length||pu.length||j===D.aujourdhui?"":" vide")+'" data-j="'+j+'"><div class="n"><span>'+esc(jj(j))+'</span><button type="button" class="am_plus" data-am="nouveau" data-j="'+j+'" data-aide="Nouvelle publication le '+court(j)+'" aria-label="Nouvelle publication le '+court(j)+'">+</button></div>'+
    tf.map(function(t){return '<div class="am_tf'+(t.type==="attente"?" attente":"")+'">'+esc(t.type==="attente"?"Attente avant soldes":t.titre)+'</div>';}).join("")+
    pu.map(function(p){return '<button type="button" class="am_p '+p.statut+'" data-am="ouvrir" data-id="'+p.id+'" data-aide="Ouvre cette publication pour la lire ou la modifier">'+esc((p.heure||"")+" "+p.titre)+'<br>'+esc(ST[p.statut]+" · "+p.reseaux.map(function(r){return NOM[r];}).join(", "))+'</button>';}).join("")+'</div>';}
function calendrier(){
  var debut,n,titre,mois=ref.slice(0,7);
  if(vue==="semaine"){debut=lundi(ref);n=7;titre="Semaine du "+court(debut);}
  else{debut=lundi(mois+"-01");var fin=iso(new Date(Date.UTC(+mois.slice(0,4),+mois.slice(5),0,12)));n=Math.ceil((Math.round((dt(fin)-dt(debut))/864e5)+1)/7)*7;titre=MOIS[+mois.slice(5)-1]+" "+mois.slice(0,4);}
  var h='<section data-am-bloc="calendrier"><h3>Calendrier des publications</h3><div class="am_bs"><b class="t">'+esc(titre.charAt(0).toUpperCase()+titre.slice(1))+'</b>'+
    btn("prec","←",vue==="semaine"?"Semaine précédente":"Mois précédent")+btn("auj","Aujourd’hui","Revient à la date du jour")+btn("suiv","→",vue==="semaine"?"Semaine suivante":"Mois suivant")+
    btn("semaine","Semaine","Montre une semaine",vue==="semaine"?"p":"",' aria-pressed="'+(vue==="semaine")+'"')+btn("mois","Mois","Montre le mois entier",vue==="mois"?"p":"",' aria-pressed="'+(vue==="mois")+'"')+
    btn("nouveau","+ Nouvelle publication","Ouvre une publication vide","p")+'</div><div class="am_cal '+vue+'">'+["lun.","mar.","mer.","jeu.","ven.","sam.","dim."].map(function(x){return '<div class="h">'+x+'</div>';}).join("");
  for(var i=0;i<n;i++){var j=plus(debut,i);h+=carreau(j,vue==="mois"&&j.slice(0,7)!==mois);}
  var sans=D.publications.filter(function(p){return !p.jour;});
  h+='</div>'+(sans.length?'<h3 style="margin-top:12px">Idées sans date</h3>'+sans.map(function(p){return '<div class="am_l"><div><b>'+esc(p.titre)+'</b><small>'+esc(p.reseaux.map(function(r){return NOM[r];}).join(", ")||"réseaux à choisir")+'</small></div>'+btn("ouvrir","Ouvrir","Ouvre cette idée","",' data-id="'+p.id+'"')+'</div>';}).join(""):"");
  return h+'</section>';}
/* ---------- formulaire ---------- */
function formulaire(){
  var p=edit;if(!p)return "";
  function ch(l,k,t,extra,cls){return '<label'+(cls?' class="'+cls+'"':'')+'>'+l+'<input data-k="'+k+'" type="'+t+'" value="'+esc(p[k]||"")+'" data-aide="'+esc(l)+'"'+(extra||"")+'></label>';}
  return '<section data-am-bloc="fiche"><h3>'+(p.id?"Modifier la publication":"Nouvelle publication")+'</h3><form class="am_f" id="am_form">'+ch("Titre (pour vous repérer)","titre","text",' maxlength="160" required',"w")+
    '<label class="w">Texte publié<textarea data-k="texte" rows="5" maxlength="5000" data-aide="Le texte qui sera publié">'+esc(p.texte||"")+'</textarea></label>'+
    ch("Image ou vidéo : adresse web directe (https://…)","visuel","url",' maxlength="600" placeholder="https://…"',"w")+
    '<div class="w"><small>Réseaux visés</small><div class="am_r">'+RES.map(function(r){return '<label data-aide="Publier sur '+r[1]+'"><input type="checkbox" data-r="'+r[0]+'" data-aide="Publier sur '+r[1]+'"'+(p.reseaux.indexOf(r[0])>=0?" checked":"")+'> '+r[1]+'</label>';}).join("")+'</div></div>'+
    ch("Date","jour","date")+ch("Heure (Bruxelles)","heure","time")+
    '<div class="w am_bs" style="margin:0">'+btn("creneau","Proposer un créneau","Propose le prochain jour et l’heure conseillés pour le premier réseau coché, sans doubler une publication")+'<small id="am_cr">Repères généraux : Facebook mar.–jeu. 12 h ; Instagram mar., mer., ven. 18 h 30 ; TikTok jeu., ven. 19 h ; LinkedIn mar.–jeu. 9 h ; Google lun., ven. 10 h ; WhatsApp jeu. 17 h.</small></div>'+
    '<label>Statut<select data-k="statut" data-aide="Idée : en préparation. Prête : bonne à envoyer à l’outil. Programmée : importée dans l’outil. Publiée : en ligne.">'+Object.keys(ST).map(function(k){return '<option value="'+k+'"'+(p.statut===k?" selected":"")+'>'+ST[k]+'</option>';}).join("")+'</select></label>'+
    ch("Responsable","responsable","text",' maxlength="120"')+ch("Lien de la publication en ligne","lien","url",' maxlength="600" placeholder="https://…"')+
    '<div class="w am_bs"><button type="submit" class="am_b p" data-aide="Enregistre la publication ; rien n’est envoyé aux réseaux">Enregistrer</button>'+btn("copier","Copier le texte","Copie le texte pour le coller dans un réseau")+
    (p.id?btn("retirer","Retirer","Retire la publication du calendrier sans l’effacer"):"")+btn("fermer","Fermer","Ferme sans enregistrer")+'</div></form></section>';}
function temps(){
  var auj=D.aujourdhui,l=D.temps_forts.filter(function(t){return (t.jour_fin||t.jour)>=auj;});
  return '<section data-am-bloc="temps"><h3>Temps forts</h3>'+(l.slice(0,5).map(ligneTf).join("")||'<p>Aucun temps fort à venir.</p>')+
    (l.length>5?'<details><summary data-aide="Affiche les temps forts plus lointains">Les '+(l.length-5)+' suivants</summary>'+l.slice(5).map(ligneTf).join("")+'</details>':'')+
    '<details><summary data-aide="Saisir une fête, le Ramadan, l’Aïd ou une opération">Ajouter un temps fort (Ramadan, Aïd, journée commerçante…)</summary><form class="am_f" id="am_tf"><label class="w">Nom<input data-k="titre" maxlength="160" required data-aide="Nom du temps fort"></label><label>Du<input data-k="jour" type="date" required data-aide="Premier jour"></label><label>Au (facultatif)<input data-k="jour_fin" type="date" data-aide="Dernier jour"></label><label>Genre<select data-k="type" data-aide="Genre de temps fort"><option value="religieux">Fête religieuse</option><option value="fete">Fête</option><option value="commercial">Opération commerciale</option><option value="soldes">Soldes</option><option value="attente">Période d’attente</option><option value="autre">Autre</option></select></label><div class="w"><button type="submit" class="am_b p" data-aide="Ajoute ce temps fort au calendrier">Ajouter</button></div></form></details>'+
    '<small>Ramadan et Aïd : dates attendues, à corriger ici dès l’annonce officielle. Dates des soldes : à confirmer sur economie.fgov.be.</small></section>';}
function ligneTf(t){return '<div class="am_l"><div><b>'+esc(t.titre)+'</b><small>'+court(t.jour)+(t.jour_fin?" au "+court(t.jour_fin):"")+(t.source?" · "+esc(t.source):"")+'</small></div>'+
  (t.type==="attente"?"":btn("preparer","Préparer","Ouvre une publication une semaine avant ce temps fort","",' data-j="'+t.jour+'" data-t="'+esc(t.titre)+'"'))+
  (t.id?btn("tf_retirer","Retirer","Retire ce temps fort sans l’effacer","",' data-id="'+t.id+'"'):"")+'</div>';}
/* ---------- export ---------- */
function aExporter(){return D.publications.filter(function(p){return p.statut==="prete"&&p.jour&&p.jour>=D.aujourdhui&&p.reseaux.some(function(r){return r!=="whatsapp";});});}
/* En-têtes du modèle d'import de Metricool (help.metricool.com, « schedule posts in batch with a CSV file »), relevés le 26/12/2026. */
function entetes(){var h=["Text","Date","Time","Draft","Facebook","Twitter/X","LinkedIn","GBP","Instagram","Instagram AI Generated","Pinterest","TikTok","YouTube","Threads","Bluesky"],i;
  for(i=1;i<=10;i++)h.push("Picture Url "+i);for(i=1;i<=10;i++)h.push("Alt text picture "+i);
  return h.concat(["Document title","Shortener","Video Thumbnail Url","Video Cover Frame","Twitter/X Can reply","Twitter/X Type","Twitter/X Poll Duration minutes","Twitter/X Poll Option 1","Twitter/X Poll Option 2","Twitter/X Poll Option 3","Twitter/X Poll Option 4","Pinterest Board","Pinterest Pin Title","Pinterest Pin Link","Pinterest Pin New Format","Instagram Post Type","Instagram Show Reel On Feed","YouTube Video Title","YouTube Video Type","YouTube Video Privacy","YouTube video for kids","YouTube Video Category","YouTube Video Tags","YouTube Playlist","YouTube Notify Subscribers","GBP Post Type","Facebook Post Type","Facebook Title","First Comment Text","TikTok Title","TikTok disable comments","TikTok disable duet","TikTok disable stitch","TikTok Post Privacy","TikTok Branded Content","TikTok Your Brand","TikTok Auto Add Music","TikTok Photo Cover Index","TikTok musicId","TikTok music title","TikTok music author","TikTok music previewUrl","TikTok music thumbnailUrl","TikTok music soundVolume","TikTok music originalVolume","TikTok music startMillis","TikTok music endMillis","LinkedIn Type","LinkedIn Poll Question","LinkedIn Poll Option 1","LinkedIn Poll Option 2","LinkedIn Poll Option 3","LinkedIn Poll Option 4","LinkedIn Poll Duration","LinkedIn Show link preview","LinkedIn Images as Carousel","Threads Reply Control","Threads Is Spoiler","Threads Post Type","Brand name"]);}
/* Une cellule qui commence par = + - @ serait lue comme une formule par un tableur : on la neutralise. */
function cellule(v,brut){v=String(v==null?"":v);if(!brut&&/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';}
function ligne(l){return l.map(cellule).join(",");}
function csvMetricool(liste,direct){
  var H=entetes();return [ligne(H)].concat(liste.map(function(p){
    var o={"Text":p.texte,"Date":p.jour,"Time":(p.heure||"09:00")+":00","Draft":direct?"FALSE":"TRUE","Picture Url 1":p.visuel||"","Shortener":"FALSE"};
    RES.forEach(function(r){if(r[2])o[r[2]]=p.reseaux.indexOf(r[0])>=0?"TRUE":"FALSE";});
    ["Pinterest","YouTube","Threads","Bluesky","Instagram AI Generated","LinkedIn","Twitter/X"].forEach(function(k){o[k]="FALSE";});
    if(p.reseaux.indexOf("facebook")>=0)o["Facebook Post Type"]="POST";
    if(p.reseaux.indexOf("instagram")>=0)o["Instagram Post Type"]="POST";
    if(p.reseaux.indexOf("google")>=0)o["GBP Post Type"]="POST";
    return H.map(function(k){return cellule(o[k]||"",k==="Text");}).join(",");})).join("\r\n")+"\r\n";}
function csvSimple(liste){return [ligne(["date","heure","reseaux","titre","texte","visuel","responsable"])].concat(liste.map(function(p){
  return ligne([p.jour,p.heure,p.reseaux.map(function(r){return NOM[r];}).join(" + "),p.titre,p.texte,p.visuel,p.responsable]);})).join("\r\n")+"\r\n";}
function exporterBloc(){
  var l=aExporter(),wa=D.publications.filter(function(p){return p.statut==="prete"&&p.reseaux.indexOf("whatsapp")>=0;}).length;
  return '<section data-am-bloc="export"><h3>Publier sur tous les réseaux d’un coup</h3><p>Une seule fois : reliez Facebook, Instagram, TikTok, Google… dans Metricool (ou Buffer) par leur connexion officielle. Aucun mot de passe de réseau n’est demandé ici. Ensuite : téléchargez le fichier, puis dans Metricool « Planification », menu du calendrier, « Import CSV ».</p>'+
    '<small>Offre gratuite de Metricool (relevée le 26/12/2026) : 1 marque, 20 publications par mois, sans LinkedIn ni X ; import CSV annoncé comme inclus (metricool.com, relevé le 26/12/2026) ; LinkedIn et X ne sont donc pas cochés dans le fichier ; 50 publications au plus par fichier conseillées.</small>'+
    '<div class="am_bs"><label data-aide="Coché : l’outil publie seul à l’heure prévue. Décoché : il garde des brouillons à confirmer."><input type="checkbox" id="am_direct" data-aide="Publication automatique à l’heure prévue" style="min-height:0;width:18px;height:18px"> Publication automatique à l’heure prévue (sinon brouillons)</label></div>'+
    '<div class="am_bs">'+btn("csv","Fichier Metricool ("+l.length+")","Télécharge les publications prêtes et à venir au format d’import de Metricool","p",l.length?"":" disabled")+btn("csv2","Fichier simple (autres outils)","Télécharge un tableau lisible, à recopier dans un autre outil","",l.length?"":" disabled")+
    '<a class="am_b" href="https://app.metricool.com" target="_blank" rel="noopener noreferrer" data-aide="Ouvre Metricool dans un nouvel onglet">Ouvrir Metricool</a><a class="am_b" href="https://publish.buffer.com" target="_blank" rel="noopener noreferrer" data-aide="Ouvre Buffer dans un nouvel onglet">Ouvrir Buffer</a>'+
    (exportes.length?btn("programmees","Noter ces "+exportes.length+" comme programmées","À toucher après l’import réussi dans l’outil","p"):"")+'</div>'+
    (l.length?"":'<small>Aucune publication « prête » à venir.</small>')+(wa?'<small>WhatsApp Business n’est pas pris en charge par Metricool : '+wa+' publication(s) à envoyer depuis le téléphone (bouton « Copier le texte »).</small>':'')+'</section>';}
function rendre(){
  if(!D){return;}
  var al=alertes();
  box.innerHTML=(msg?'<div class="am_m'+(ko?" ko":"")+'" role="'+(ko?"alert":"status")+'">'+esc(msg)+'</div>':"")+
    (al.length?'<section data-am-bloc="conseils"><h3>À surveiller</h3>'+al.map(function(a){return '<div class="am_al">'+esc(a)+'</div>';}).join("")+'</section>':"")+
    formulaire()+calendrier()+temps()+exporterBloc();
  var f=$("am_form");if(f)f.onsubmit=function(e){e.preventDefault();lire();appel("acrb_mkt_publication",{p:edit},"Publication enregistrée.",function(){if(edit.jour)ref=edit.jour;edit=null;});};
  var t=$("am_tf");if(t)t.onsubmit=function(e){e.preventDefault();var p={};t.querySelectorAll("[data-k]").forEach(function(x){p[x.dataset.k]=x.value;});appel("acrb_mkt_temps_fort",{p:p},"Temps fort ajouté.");};}
function lire(){var f=$("am_form");if(!f||!edit)return;f.querySelectorAll("[data-k]").forEach(function(x){edit[x.dataset.k]=x.value;});
  edit.reseaux=[].slice.call(f.querySelectorAll("[data-r]:checked")).map(function(x){return x.dataset.r;});}
function dire(t,mauvais){msg=t;ko=!!mauvais;var f=edit;if(f)lire();rendre();var m=box.querySelector(".am_m");if(m)m.scrollIntoView({block:"nearest"});}
function appel(fn,args,ok,apres){return sb.rpc(fn,args).then(function(x){if(x.error){dire("Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),1);return;}if(apres)apres();msg=ok;ko=false;return charger();});}
function charger(){return sb.rpc("acrb_mkt_publications_lire").then(function(x){
  if(x.error||!x.data||!x.data.publications){D=null;box.innerHTML='<p class="soon">L’agenda des publications n’est pas encore disponible'+(x.error?" : "+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message)):" (base non préparée).")+'</p>';return;}
  D=x.data;if(!ref)ref=D.aujourdhui;rendre();});}
function fichier(nom,texte){var l=document.createElement("a");l.href=URL.createObjectURL(new Blob(["\ufeff"+texte],{type:"text/csv;charset=utf-8"}));l.download=nom;document.body.appendChild(l);l.click();l.remove();}
function ouvrirFiche(p){edit=p;msg="";rendre();var f=box.querySelector('[data-am-bloc="fiche"]');if(f){f.scrollIntoView({block:"start"});f.querySelector('[data-k="titre"]').focus({preventScroll:true});}}
function vide(j){return {titre:"",texte:"",visuel:"",reseaux:["facebook","instagram"],jour:j||"",heure:j?"12:00":"",statut:"idee",responsable:"",lien:""};}
function clic(e){var b=e.target.closest("[data-am]");if(!b||b.disabled||!D)return;var a=b.dataset.am,id=+b.dataset.id;
  if(a!=="ouvrir"&&a!=="nouveau"&&a!=="preparer")lire();
  if(a==="prec"||a==="suiv"){var s=a==="prec"?-1:1;if(vue==="semaine")ref=plus(ref,7*s);else ref=iso(new Date(Date.UTC(+ref.slice(0,4),+ref.slice(5,7)-1+s,1,12)));rendre();}
  else if(a==="auj"){ref=D.aujourdhui;rendre();}
  else if(a==="semaine"||a==="mois"){vue=a;rendre();}
  else if(a==="nouveau")ouvrirFiche(vide(b.dataset.j));
  else if(a==="preparer"){var p=vide(plus(b.dataset.j,-7)<D.aujourdhui?D.aujourdhui:plus(b.dataset.j,-7));p.titre=b.dataset.t.slice(0,160);ouvrirFiche(p);}
  else if(a==="ouvrir"){var o=D.publications.filter(function(x){return x.id===id;})[0];if(o){var c=JSON.parse(JSON.stringify(o));["visuel","responsable","lien","heure","jour"].forEach(function(k){c[k]=c[k]||"";});ouvrirFiche(c);}}
  else if(a==="creneau"){if(!edit.reseaux.length){dire("Cochez d’abord un réseau.",1);return;}var cr=creneau(edit.reseaux,edit.jour);edit.jour=cr.jour;edit.heure=cr.heure;msg="Créneau proposé : "+jj(cr.jour)+" à "+cr.heure+" (pour "+NOM[edit.reseaux[0]]+"). Enregistrez pour le garder.";ko=false;rendre();}
  else if(a==="copier"){var t=edit.texte||edit.titre;if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){b.textContent="Copié";},function(){prompt("Copiez ce texte :",t);});else prompt("Copiez ce texte :",t);}
  else if(a==="fermer"){edit=null;msg="";rendre();}
  else if(a==="retirer"){if(confirm("Retirer cette publication du calendrier ?"))appel("acrb_mkt_publication",{p:{id:edit.id,archive:true}},"Publication retirée.",function(){edit=null;});}
  else if(a==="tf_retirer"){if(confirm("Retirer ce temps fort ?"))appel("acrb_mkt_temps_fort",{p:{id:id,archive:true}},"Temps fort retiré.");}
  else if(a==="csv"||a==="csv2"){var direct=$("am_direct").checked,l=aExporter();
    fichier((a==="csv"?"metricool-acrb-":"publications-acrb-")+D.aujourdhui+".csv",a==="csv"?csvMetricool(l,direct):csvSimple(l));
    exportes=l.map(function(p){return p.id;});msg=l.length+" publication(s) dans le fichier. Importez-le dans l’outil, puis notez-les « programmées » pour ne pas les envoyer deux fois.";ko=false;rendre();$("am_direct").checked=direct;}
  else if(a==="programmees"){var ids=exportes.slice();b.disabled=true;
    Promise.all(ids.map(function(i){return sb.rpc("acrb_mkt_publication",{p:{id:i,statut:"programmee",statut_seul:true}});})).then(function(r){
      var rate=r.filter(function(x){return x.error;}).length;exportes=[];msg=rate?rate+" publication(s) non notées.":"Publications notées « programmées ».";ko=!!rate;charger();});}}
function sync(){
  var c=$("c_mkt"),grid=$("grid");if(!c||!grid)return;
  var ro=window.MES_ROLES||[],voit=!grid.hidden&&!!window.ACRB_SB&&["marketing","admin","fondateur"].some(function(r){return ro.indexOf(r)>=0;});
  if(!voit){if(charge){charge=false;D=null;edit=null;msg="";exportes=[];box.innerHTML="";}return;}
  if(!charge&&c.getClientRects().length){charge=true;sb=window.ACRB_SB;box.innerHTML='<p class="soon">Chargement de l’agenda des publications…</p>';charger();}}
function init(){box=$("am_box");if(!box)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);box.addEventListener("click",clic);sync();setInterval(sync,600);}
window.AGENDAMKT={csvMetricool:csvMetricool,entetes:entetes};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
