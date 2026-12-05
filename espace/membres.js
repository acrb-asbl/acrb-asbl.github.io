/* Registre des membres de l'ACRB (CSA, art. 9:3 ; statuts, art. 6 à 11).
   Membre effectif : personne physique indépendante (commerce, artisanat, profession libérale) dans la zone de l'art. 3, qui paie la cotisation annuelle (art. 7).
   Admission par le conseil, à la majorité, après demande écrite affichée 8 jours (art. 8). Démission écrite ; réputé démissionnaire
   après un rappel par recommandé resté impayé un mois (art. 9). Exclusion par l'AG aux deux tiers, après audition (art. 9 ; CSA 9:23).
   Toute admission, démission ou exclusion est inscrite dans les huit jours (CSA, art. 9:3).
   Une facture de cotisation marquée « payée » met à jour la cotisation de l'année dans le registre (déclencheur acrb_cotisation_registre). Expose window.MEMBRES = { init(sb) }. */
(function(){
var sb,D=null,lie=false,edit=null,filtre="";
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function dc(s){if(!s)return "";var p=String(s).slice(0,10).split("-");return p[2]+"/"+p[1]+"/"+p[0];}
var AN=new Date().getFullYear();
var MOTIF={demission:"Démission écrite (art. 9)",reputee_demission:"Réputé démissionnaire : cotisation impayée un mois après rappel recommandé (art. 9)",exclusion:"Exclusion par l'AG aux deux tiers (art. 9)",deces:"Décès"};
var CSS='.mb_k{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin:12px 0}.mb_k div{border:1px solid var(--line,#dfe3ea);border-left:4px solid #af4057;padding:10px 12px}.mb_k b{display:block;font:800 22px/1.1 "Libre Franklin",Arial,sans-serif;color:#14233c}.mb_k span{font-size:13px;color:#5f6675}'+
'.mb_t{width:100%;border-collapse:collapse;font-size:14px}.mb_t th,.mb_t td{border-bottom:1px solid var(--line,#dfe3ea);padding:7px 5px;text-align:left;vertical-align:top}.mb_t th{font:700 12px "Libre Franklin",Arial,sans-serif;color:#5f6675;text-transform:uppercase;letter-spacing:.04em}.mb_t tr.out td{color:#8a8f99}.mb_t .st{font:700 11px "Libre Franklin",Arial,sans-serif;text-transform:uppercase;padding:2px 6px;background:#f0f2f6;color:#5f6675}.mb_t .st.ok{background:#e4f3ea;color:#1f8a4c}.mb_t .st.w{background:#fff3d6;color:#8a5a00}.mb_t button{font:700 12.5px "Libre Franklin",Arial,sans-serif;padding:6px 9px;border:1px solid #14233c;background:#fff;color:#14233c;cursor:pointer}'+
'.mb_f{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px;padding:12px;border:1px solid var(--line,#dfe3ea);background:#fafbfc}.mb_f label{display:grid;gap:3px;font-size:12.5px;color:#5f6675;min-width:0}.mb_f input,.mb_f select{padding:8px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;min-width:0;background:#fff}.mb_f .w{grid-column:1/-1}.mb_f .btn{margin:0}.mb_msg{font-size:14px;font-weight:600;margin-top:6px}.mb_msg.ok{color:#1f8a4c}.mb_msg.bad{color:#b23a2b}.mb_q{width:100%;padding:10px 12px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;margin:8px 0}'+
'.mb_k button.mb_c{display:block;text-align:left;border:1px solid var(--line,#dfe3ea);border-left:4px solid #1f8a4c;padding:10px 12px;background:#fff;cursor:pointer;font:inherit;color:inherit;min-width:0}.mb_k button.mb_c.bad{border-left-color:#b23a2b}.mb_k button.mb_c.bad b{color:#b23a2b}.mb_k button.mb_c.on{outline:3px solid #14233c;outline-offset:-1px;background:#f4f6fa}.mb_k button.mb_c:disabled{cursor:default;opacity:.75}'+
'.mb_fz{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:8px 10px;background:#fff3d6;border:1px solid #e6c873;font-size:14px;font-weight:600;margin:6px 0}.mb_fz button{font:700 12.5px "Libre Franklin",Arial,sans-serif;padding:6px 9px;border:1px solid #14233c;background:#fff;color:#14233c;cursor:pointer}.mb_bd{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.mb_t td{overflow-wrap:anywhere}'+
'@media(max-width:700px){.mb_f{grid-template-columns:1fr}.mb_t thead{display:none}.mb_t tr{display:grid;grid-template-columns:1fr 1fr;gap:2px;padding:6px 0;border-bottom:1px solid var(--line,#dfe3ea)}.mb_t td{border:0;padding:2px 0}.mb_t td:first-child{grid-column:1/-1;font-weight:700}}';
function actif(m){return !m.sortie_le||m.sortie_le>new Date().toISOString().slice(0,10);}
/* Contrôles du registre avant une AG (audit AG-2027-01, 05/12/2026) : mêmes règles que acrb_convocation_preparer (bce/ag2027_corrections.sql).
   Partagés avec l'écran de l'AG (reunions.js) par window.ACRB_REGISTRE. */
var RE_MAIL=/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i;
function aCourriel(m){return RE_MAIL.test(String(m.email||"").trim());}
function aPoste(m){return !!String(m.adresse||"").trim()||(!!String(m.rue||"").trim()&&!!(String(m.cp||"").trim()+String(m.commune||"").trim()));}
function telNorm(t){var d=String(t||"").replace(/\D/g,"");if(d.indexOf("00")===0)d=d.slice(2);if(d.indexOf("32")===0&&d.length>=10)d="0"+d.slice(2);return d.length>=8?d:"";}
function analyser(L){L=(L||[]).filter(actif);var tel={};L.forEach(function(m){var k=telNorm(m.telephone);if(k)(tel[k]=tel[k]||[]).push(m);});
  var groupes=Object.keys(tel).filter(function(k){return tel[k].length>1;}).map(function(k){return tel[k];}),partage={};groupes.forEach(function(g){g.forEach(function(m){partage[m.id]=g.length;});});
  return {sans_admission:L.filter(function(m){return m.qualite==="effectif"&&!m.admis_le;}),sans_adresse:L.filter(function(m){return !aCourriel(m)&&!aPoste(m);}),
    tel_partage:L.filter(function(m){return partage[m.id];}),groupes:groupes,partage:partage};}
var FILTRES={sans_admission:"sans date d’admission par le conseil",sans_adresse:"sans courriel ni adresse postale",tel_partage:"au numéro de téléphone partagé"};
window.ACRB_REGISTRE={analyser:analyser,telNorm:telNorm,FILTRES:FILTRES};
function cot(m,a){var c=(m.cotisations||{})[a];return c||"";}
function msg(t,k){var e=$("mb_msg");if(e){e.className="mb_msg"+(k?" "+k:"");e.textContent=t;}}
function rendre(){var L=D.membres||[],q=(($("mb_q")||{}).value||"").toLowerCase();
  var eff=L.filter(function(m){return actif(m)&&m.qualite==="effectif";}),adh=L.filter(function(m){return actif(m)&&m.qualite==="adherent";});
  var payes=eff.filter(function(m){return cot(m,AN)==="payee";}).length;
  $("mb_k").innerHTML='<div><b>'+eff.length+'</b><span>membres effectifs (une voix chacun à l’AG, art. 12)</span></div><div><b>'+adh.length+'</b><span>membres adhérents (invités, sans voix)</span></div><div><b>'+payes+' / '+eff.length+'</b><span>cotisations '+AN+' payées</span></div><div><b>'+(eff.length>=3?"OK":"Alerte")+'</b><span>au moins 3 membres (statuts, art. 6)</span></div>';
  var A=analyser(L),carte=function(k,nb,txt,aide){return '<button type="button" class="mb_c'+(nb?" bad":" ok")+(filtre===k?" on":"")+'" data-mbf="'+k+'" data-aide="'+esc(aide)+'"'+(nb?'':' disabled')+'><b>'+nb+'</b><span>'+txt+'</span></button>';};
  $("mb_k").innerHTML+=carte("sans_admission",A.sans_admission.length,"membres effectifs sans date d’admission par le conseil (art. 8)","Montre seulement les membres effectifs sans date d’admission : le conseil doit les admettre (ou ratifier leur admission) avant l’AG, sinon leur droit de vote n’est pas prouvé.")+
    carte("sans_adresse",A.sans_adresse.length,"membres sans courriel ni adresse postale : impossible de les convoquer","Montre seulement les membres qui n’ont ni courriel valide ni adresse postale. La convocation de l’AG reste bloquée tant qu’il en reste (CSA, art. 9:14).")+
    carte("tel_partage",A.tel_partage.length,"inscriptions qui partagent un numéro de téléphone ("+A.groupes.length+" numéro"+(A.groupes.length>1?"s":"")+") : une voix par membre","Montre seulement les inscriptions qui ont le même numéro de téléphone qu’une autre : vérifiez qu’une même personne n’a pas plusieurs voix (statuts, art. 12).");
  var F=filtre&&A[filtre]?A[filtre].map(function(m){return m.id;}):null;
  var rows=L.filter(function(m){return (!F||F.indexOf(m.id)>=0)&&(!q||(m.nom+" "+(m.commerce||"")+" "+(m.email||"")+" "+(m.telephone||"")).toLowerCase().indexOf(q)>=0);});
  if(filtre==="tel_partage"&&F)rows.sort(function(a,b){var x=telNorm(a.telephone),y=telNorm(b.telephone);return x<y?-1:x>y?1:0;});
  var fz=$("mb_fz");if(!fz){fz=document.createElement("div");fz.id="mb_fz";$("mb_list").parentNode.insertBefore(fz,$("mb_list"));}
  fz.innerHTML=F?'<div class="mb_fz"><span>Filtre : '+rows.length+' membre'+(rows.length>1?"s":"")+' '+esc(FILTRES[filtre])+'.</span><button type="button" data-mbf="" data-aide="Retire le filtre et montre tout le registre.">Tout afficher</button></div>':"";
  $("mb_list").innerHTML=rows.length?'<table class="mb_t"><thead><tr><th>Nom</th><th>Qualité</th><th>Commerce</th><th>Cotisation '+AN+'</th><th>Admis le</th><th>Statut</th>'+(D.peut_ecrire?'<th></th>':'')+'</tr></thead><tbody>'+rows.map(function(m){var a=actif(m),c=cot(m,AN);
    var bad=a?[(m.qualite==="effectif"&&!m.admis_le)?'<span class="st w" title="Pas de date d’admission par le conseil (statuts, art. 8)">Non admis</span>':'',(!aCourriel(m)&&!aPoste(m))?'<span class="st w" title="Ni courriel ni adresse postale : impossible à convoquer">Sans adresse</span>':'',A.partage[m.id]?'<span class="st w" title="Ce numéro figure sur '+A.partage[m.id]+' inscriptions">Tél. partagé ×'+A.partage[m.id]+'</span>':''].join(" "):"";
    return '<tr class="'+(a?"":"out")+'"><td>'+esc(m.nom)+(m.email?'<br><span class="soon" style="margin:0">'+esc(m.email)+'</span>':'')+(m.telephone?'<br><span class="soon" style="margin:0">'+esc(m.telephone)+'</span>':'')+(bad.trim()?'<div class="mb_bd">'+bad+'</div>':'')+'</td><td>'+(m.qualite==="effectif"?"Effectif":"Adhérent")+'</td><td>'+esc(m.commerce||"")+'</td><td>'+(m.qualite==="effectif"?'<span class="st '+(c==="payee"?"ok":c==="rappel"?"w":"")+'">'+(c==="payee"?"Payée":c==="rappel"?"Rappel recommandé envoyé":c==="due"?"Due":"—")+'</span>':'—')+'</td><td>'+esc(dc(m.admis_le))+'</td><td>'+(a?'<span class="st ok">Membre</span>':'<span class="st">Sorti le '+esc(dc(m.sortie_le))+'</span><br><span class="soon" style="margin:0">'+esc(MOTIF[m.sortie_motif]||"")+'</span>')+'</td>'+(D.peut_ecrire?'<td><button type="button" data-ed="'+m.id+'" data-aide="Ouvre la fiche de ce membre pour la corriger ou la compléter.">Modifier</button></td>':'')+'</tr>';}).join("")+'</tbody></table>':F?'<p class="soon">Aucun membre dans ce filtre.</p>':'<p class="soon">Aucun membre inscrit. Ajoutez-les ci-dessous ou importez la liste des cotisants (CSV exporté d’Odoo).</p>';
  form();}
function form(){var z=$("mb_form");if(!z)return;if(!D.peut_ecrire){z.innerHTML="";return;}var m=edit?D.membres.filter(function(x){return x.id===edit;})[0]:{qualite:"effectif",cotisations:{}};
  var o=function(l,v){return l.map(function(x){return '<option value="'+x[0]+'"'+(x[0]===(v||"")?" selected":"")+'>'+x[1]+'</option>';}).join("");};
  z.innerHTML='<form class="mb_f" id="mb_ff"><label class="w"><b style="color:#14233c;font:800 14px \'Libre Franklin\',Arial,sans-serif">'+(edit?"Modifier : "+esc(m.nom):"Inscrire un membre")+'</b></label>'+
    '<label>Numéro de TVA de la société<span style="display:flex;gap:6px"><input name="bce" value="'+esc(m.bce?"BE"+m.bce:"")+'" placeholder="BE0123.456.789" style="flex:1" data-aide="Tapez le numéro puis « Remplir » : la société, l’adresse et l’inscription Peppol sont retrouvées toutes seules."><button class="btn o" type="button" id="mb_tva" style="margin:0" data-aide="Cherche la société dans le fichier des entreprises de la rue et vérifie Peppol.">Remplir</button></span></label>'+
    '<label>Société<input name="societe" value="'+esc(m.societe||"")+'" data-aide="Dénomination de la société du membre (figure sur ses factures)."></label><div class="w" id="mb_tva_r" style="font-size:14px">'+(m.bce?('TVA BE'+esc(m.bce)+(m.peppol_ok===true?' · reçoit les factures Peppol':m.peppol_ok===false?' · pas inscrit à Peppol':'')):'')+'</div>'+
    '<label>Prénom et nom (personne physique)<input name="nom" required value="'+esc(m.nom||"")+'"></label><label>Qualité<select name="qualite">'+o([["effectif","Membre effectif (indépendant de la zone, cotisant)"],["adherent","Membre adhérent (aide morale ou professionnelle)"]],m.qualite)+'</select></label><label>Activité indépendante<input name="activite" value="'+esc(m.activite||"")+'" placeholder="Commerce, artisanat, profession libérale"></label>'+
    '<label>Commerce (enseigne)<input name="commerce" value="'+esc(m.commerce||"")+'"></label><label>Adresse<input name="adresse" value="'+esc(m.adresse||"")+'"></label><label>Courriel (convocations, CSA art. 2:32)<input name="email" type="email" value="'+esc(m.email||"")+'"></label>'+
    '<label>Téléphone<input name="telephone" value="'+esc(m.telephone||"")+'"></label><label>Admis par le conseil le<input name="admis_le" type="date" value="'+esc(m.admis_le||"")+'"></label><label>Référence de la décision<input name="admis_par" value="'+esc(m.admis_par||"")+'" placeholder="PV CA-2026-01, point 3"></label>'+
    '<label>Cotisation '+AN+'<select name="cot">'+o([["","—"],["due","Due"],["payee","Payée"],["rappel","Rappel recommandé envoyé"]],cot(m,AN))+'</select></label><label>Sortie le<input name="sortie_le" type="date" value="'+esc(m.sortie_le||"")+'"></label><label>Motif de sortie<select name="sortie_motif">'+o([["",""],["demission",MOTIF.demission],["reputee_demission","Réputé démissionnaire (art. 9)"],["exclusion","Exclusion par l’AG (art. 9)"],["deces","Décès"]],m.sortie_motif)+'</select></label>'+
    '<label class="w" style="display:flex;gap:8px;flex-direction:row;flex-wrap:wrap"><button class="btn" type="submit">'+(edit?"Enregistrer":"Inscrire au registre")+'</button>'+(edit?'<button class="btn o" type="button" id="mb_new">Nouveau membre</button>':'')+'</label></form><div class="mb_msg" id="mb_msg"></div>';
  $("mb_ff").onsubmit=function(e){e.preventDefault();var f=e.target,c=Object.assign({},m.cotisations||{});if(f.cot.value)c[AN]=f.cot.value;else delete c[AN];
    var d={nom:f.nom.value,qualite:f.qualite.value,activite:f.activite.value,commerce:f.commerce.value,adresse:f.adresse.value,email:f.email.value,telephone:f.telephone.value,admis_le:f.admis_le.value,admis_par:f.admis_par.value,cotisations:c,sortie_le:f.sortie_le.value,sortie_motif:f.sortie_motif.value};
    if(d.sortie_le&&!d.sortie_motif){msg("Indiquez le motif de la sortie.","bad");return;}
    var b=f.querySelector("button[type=submit]");b.disabled=true;sb.rpc("acrb_membre_enregistrer",{p_id:edit,p_data:d}).then(function(x){if(x.error)return x;var id=(x.data&&x.data.id)||edit,ex={};if(f.societe.value.trim())ex.societe=f.societe.value.trim();if(f.bce.value.trim())ex.bce=f.bce.value.trim();if(TVA.forme)ex.forme=TVA.forme;if(TVA.peppol!=null)ex.peppol_ok=TVA.peppol;
      if(!id||!Object.keys(ex).length)return x;return sb.rpc("acrb_membre_completer",{p_id:id,p:ex}).then(function(y){return y.error?y:x;});}).then(function(x){b.disabled=false;if(x.error){msg("Non enregistré : "+x.error.message,"bad");return;}var nom=(x.data&&x.data.nom)||f.nom.value;TVA={};edit=null;charger().then(function(){msg(nom+" : registre à jour. Rappel : toute admission, démission ou exclusion s’inscrit dans les huit jours (CSA, art. 9:3).","ok");});});};
  var nb=$("mb_new");if(nb)nb.onclick=function(){edit=null;form();};
  $("mb_tva").onclick=function(){var f=$("mb_ff"),r=$("mb_tva_r"),v=f.bce.value.trim();if(!v){msg("Tapez d’abord le numéro de TVA.","bad");return;}r.textContent="Recherche…";
    sb.rpc("acrb_entreprise_chercher",{p_num:v}).then(function(x){if(x.error){r.textContent="";msg(x.error.message,"bad");return;}var d=x.data,e=d.entreprise;TVA={forme:e&&e.forme};f.bce.value=d.tva;
      if(e){if(!f.societe.value)f.societe.value=e.denomination||"";if(!f.commerce.value)f.commerce.value=e.enseigne||e.denomination||"";if(!f.adresse.value)f.adresse.value=[e.rue,[e.cp,e.commune].filter(Boolean).join(" ")].filter(Boolean).join(", ");if(!f.email.value&&e.email)f.email.value=e.email;if(!f.telephone.value&&e.tel)f.telephone.value=e.tel;}
      r.textContent=(e?(e.denomination||e.enseigne||"Société")+" · "+[e.forme,e.rue].filter(Boolean).join(", "):"Société absente du fichier des entreprises de la rue : complétez à la main.")+(d.membre&&d.membre.id!==edit?" · Attention : déjà au registre sous le nom « "+d.membre.nom+" ».":"")+" · Peppol : vérification…";
      sb.functions.invoke("acrb-peppol",{body:{bce:[d.bce]}}).then(function(p){var s=p&&p.data&&p.data.resultats&&p.data.resultats[0];if(s&&!s.erreur)TVA.peppol=!!(s.inscrit&&s.factures);
        r.textContent=r.textContent.replace(/ · Peppol : vérification…$/,"")+(!s||s.erreur?" · Peppol : annuaire injoignable.":s.inscrit&&s.factures?" · Peppol : reçoit les factures électroniques.":" · Peppol : pas inscrit.");});});};}
var TVA={};
/* Import de la liste des cotisants : CSV (virgule, point-virgule ou tabulation, guillemets, UTF-8 ou Windows) ou Excel (.xlsx, export Odoo par défaut).
   Les en-têtes sont reconnus sans accents ni majuscules, même partiels (« Nom affiché », « Partenaire/Nom », « E-mail », « Mobile »…). Signalement n° 3 du 04/12/2026. */
function norm(x){return String(x==null?"":x).trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/^"|"$/g,"");}
function lireCsv(t){var sep=[";",",","\t"].map(function(c){return [c,(t.split(/\r?\n/)[0].split(c).length)];}).sort(function(x,y){return y[1]-x[1];})[0][0];
  var rows=[],row=[],f="",q=false;for(var i=0;i<t.length;i++){var ch=t[i];
    if(q){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++;}else q=false;}else f+=ch;continue;}
    if(ch==='"'){q=true;continue;}if(ch===sep){row.push(f);f="";continue;}
    if(ch==="\n"||ch==="\r"){if(ch==="\r"&&t[i+1]==="\n")i++;row.push(f);f="";if(row.some(function(v){return v.trim();}))rows.push(row);row=[];continue;}f+=ch;}
  row.push(f);if(row.some(function(v){return v.trim();}))rows.push(row);return rows;}
function chargerXlsx(){return window.XLSX?Promise.resolve(window.XLSX):new Promise(function(ok,ko){var s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";s.onload=function(){ok(window.XLSX);};s.onerror=function(){ko(new Error("lecteur Excel indisponible : enregistrez le fichier en CSV et réessayez"));};document.head.appendChild(s);});}
function lignes(file){var nom=(file.name||"").toLowerCase();
  if(/\.xlsx?$/.test(nom))return chargerXlsx().then(function(X){return file.arrayBuffer().then(function(b){var w=X.read(b,{type:"array"}),f=w.Sheets[w.SheetNames[0]];return X.utils.sheet_to_json(f,{header:1,raw:false,defval:""}).filter(function(r){return r.some(function(v){return String(v).trim();});});});});
  return file.arrayBuffer().then(function(b){var t=new TextDecoder("utf-8").decode(b);if(t.indexOf("�")>=0)t=new TextDecoder("windows-1252").decode(b);return lireCsv(t.replace(/^﻿/,""));});}
function colonne(h,motsExacts,motsPartiels,exclus){for(var i=0;i<h.length;i++)if(motsExacts.indexOf(h[i])>=0)return i;
  for(i=0;i<h.length;i++){var x=h[i];if((exclus||[]).some(function(e){return x.indexOf(e)>=0;}))continue;if(motsPartiels.some(function(m){return x.indexOf(m)>=0;}))return i;}return -1;}
function importer(file){msg("Lecture du fichier…");lignes(file).then(function(l){
  if(l.length<2){msg("Le fichier ne contient aucune ligne de membre.","bad");return;}
  var h=l[0].map(norm);
  var iN=colonne(h,["nom","name","nom affiche","display name","partenaire","partner","client","contact","membre"],["nom","name","partenaire","partner","client","contact","membre","raison sociale"],["societe","company","entreprise","prenom","utilisateur","vendeur","salesperson","commercial"]),
      iE=colonne(h,["email","e-mail","courriel"],["mail","courriel"]),iT=colonne(h,["telephone","phone","gsm","mobile"],["telephone","phone","gsm","mobile","tel"]),
      iC=colonne(h,["commerce","enseigne","societe","company"],["enseigne","commerce","societe","company","entreprise"]),
      iA=colonne(h,["adresse","address","rue","street"],["adresse","address","rue","street"]),iP=colonne(h,["statut","paiement","payment_state","etat du paiement","cotisation"],["paiement","payment","statut","cotisation"]),
      iQ=colonne(h,["qualite"],["qualite"]),iV=colonne(h,["activite"],["activite","secteur"]),iD=colonne(h,["admis_le","admission","date d'admission"],["admis","admission"]),iO=colonne(h,["note","remarque"],["note","remarque"]);
  if(iN<0){msg("Je ne trouve pas la colonne du nom. Colonnes lues : « "+l[0].join(" », « ")+" ». Renommez la colonne des noms en « Nom » et réessayez.","bad");return;}
  var exist=(D.membres||[]).map(function(m){return norm(m.nom);}),todo=[],deja=0;
  l.slice(1).forEach(function(c){var g=function(k){return k>=0&&c[k]!=null?String(c[k]).trim():"";},nom=g(iN);if(!nom)return;if(exist.indexOf(norm(nom))>=0){deja++;return;}exist.push(norm(nom));
    var p=norm(g(iP)),cs={};if(p)cs[AN]=/pay|regle|paid|solde/.test(p)&&!/non|not|partiel/.test(p)?"payee":"due";
    var q=norm(g(iQ)),d=g(iD),dm=/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/.exec(d);if(dm)d=dm[3]+"-"+("0"+dm[2]).slice(-2)+"-"+("0"+dm[1]).slice(-2);else if(!/^\d{4}-\d{2}-\d{2}/.test(d))d="";
    var m={nom:nom,qualite:/adher/.test(q)?"adherent":"effectif",activite:g(iV),email:g(iE),telephone:g(iT),commerce:g(iC),adresse:g(iA),cotisations:cs,note:g(iO)||"importé de la liste des cotisants"};if(d)m.admis_le=d.slice(0,10);todo.push(m);});
  if(!todo.length){msg(deja?"Les "+deja+" personne(s) de ce fichier sont déjà au registre.":"Aucun nom trouvé dans la colonne « "+l[0][iN]+" ».","");return;}
  msg("Import de "+todo.length+" membre(s)…");var i=0,ko=[];(function suite(){if(i>=todo.length){charger().then(function(){msg((todo.length-ko.length)+" membre(s) importé(s)"+(deja?", "+deja+" déjà présent(s)":"")+(ko.length?", "+ko.length+" refusé(s) ("+ko.slice(0,3).join(" ; ")+")":"")+". Vérifiez pour chacun la date d’admission par le conseil (art. 8).",ko.length?"bad":"ok");});return;}
    var m=todo[i++];sb.rpc("acrb_membre_enregistrer",{p_id:null,p_data:m}).then(function(x){if(x.error)ko.push(m.nom+" : "+x.error.message);msg("Import… "+i+" / "+todo.length);suite();});})();
}).catch(function(e){msg("Fichier illisible : "+(e.message||e),"bad");});}
/* Lecture des factures d'Odoo ou d'un autre logiciel (bus 5684) : mêmes règles de lecture que les membres ; le montant et les dates partent tels quels,
   la base les lit (« 1.234,56 € », « 04/12/2026 » = 4 décembre). */
var MAPF={ref:[["ref","reference","number","numero de facture","invoice","name"],["reference","numero","number"]],numero:[["numero","number","name"],[]],
  email:[["email","e-mail","courriel","partner_email","partner/email","partenaire/email","partenaire/courriel"],["mail","courriel"]],
  nom:[["nom","partenaire","partner","client","nom affiche","partenaire/nom","partner/name","display name"],["partenaire","partner","client"]],
  bce:[["bce","tva","vat","partner_vat","numero d'entreprise","numero de tva"],["tva","vat","bce"]],objet:[["objet","libelle","description","label"],["objet","libelle"]],
  montant:[["montant","amount","amount_total","total","montant ttc","montant total","total signe","montant total signe","total ttc"],["montant","amount","total"]],
  date:[["date","invoice_date","date de facture","date facture","date de facturation"],["date de fact","invoice_date"]],
  echeance:[["echeance","due","invoice_date_due","date d'echeance","date d’echeance"],["echeance","due"]],
  statut:[["statut","status","payment_state","etat","state","statut du paiement","etat du paiement"],["paiement","payment","statut"]],
  paye_le:[["paye_le","paye le","payment_date","date de paiement"],["date de paiement","payment_date"]],
  communication:[["communication","payment_reference","ogm","structured","reference du paiement","reference de paiement"],["communication","reference du paiement","ogm"]]};
function objetsFactures(rows){var h=rows[0].map(norm),idx={},pris={};
  Object.keys(MAPF).forEach(function(k){for(var j=0;j<h.length;j++)if(!pris[j]&&MAPF[k][0].indexOf(h[j])>=0){idx[k]=j;pris[j]=1;break;}});
  Object.keys(MAPF).forEach(function(k){if(idx[k]!=null)return;for(var j=0;j<h.length;j++)if(!pris[j]&&MAPF[k][1].some(function(m){return h[j].indexOf(m)>=0;})){idx[k]=j;pris[j]=1;break;}});
  return {colonnes:rows[0],trouvees:idx,lignes:rows.slice(1).map(function(r,i){var o={};Object.keys(idx).forEach(function(k){o[k]=String(r[idx[k]]==null?"":r[idx[k]]).trim();});if(!o.ref)o.ref=o.numero;Object.defineProperty(o,"_ligne",{value:i+2,enumerable:false});return o;}).filter(function(o){return o.montant||o.ref;})};}
var MODELES={membres:[["nom","qualite","activite","commerce","adresse","email","telephone","admis_le","cotisation","note"],["Boulangerie Exemple","effectif","boulangerie","Boulangerie Exemple","Rue de Brabant 1, 1030 Schaerbeek","contact@exemple.be","+32 2 000 00 00","15/01/2026","payée",""]],
  factures:[["numero","nom","email","objet","montant","date","echeance","statut","paye_le","communication"],["2026/0001","Boulangerie Exemple","contact@exemple.be","Cotisation 2026","150,00","15/01/2026","15/02/2026","payée","20/01/2026","+++000/0000/00097+++"]]};
function modele(n){var r=MODELES[n],csv=r.map(function(l){return l.map(function(v){return /[;"]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}).join(";");}).join("\r\n"),a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob(["﻿"+csv],{type:"text/csv;charset=utf-8"}));a.download="modele-"+n+"-ACRB.csv";document.body.appendChild(a);a.click();setTimeout(function(){a.remove();},500);}
window.ACRB_IMPORT={lignes:lignes,objetsFactures:objetsFactures,modele:modele};
function exporter(){var L=D.membres||[],rows=[["nom","qualite","activite","commerce","adresse","email","telephone","admis_le","cotisation_"+AN,"sortie_le","sortie_motif"]].concat(L.map(function(m){return [m.nom,m.qualite,m.activite||"",m.commerce||"",m.adresse||"",m.email||"",m.telephone||"",m.admis_le||"",cot(m,AN),m.sortie_le||"",m.sortie_motif||""];}));
  var csv=rows.map(function(r){return r.map(function(v){v=String(v);return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}).join(";");}).join("\r\n"),a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["﻿"+csv],{type:"text/csv"}));a.download="registre-membres-ACRB-"+new Date().toISOString().slice(0,10)+".csv";a.click();}
function charger(){return sb.rpc("acrb_membres_liste").then(function(x){if(x.error){$("mb_list").innerHTML='<p class="soon">'+esc(x.error.message)+'</p>';return;}D=x.data;rendre();});}
window.MEMBRES={init:function(_sb){sb=_sb;$("c_membres").hidden=false;
  if(!lie){lie=true;var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
    $("mb_q").addEventListener("input",function(){if(D)rendre();});
    $("c_membres").addEventListener("click",function(e){var f=e.target.closest("[data-mbf]");if(f){filtre=filtre===f.dataset.mbf?"":f.dataset.mbf;if(D)rendre();return;}var b=e.target.closest("[data-ed]");if(b){edit=+b.dataset.ed;form();$("mb_form").scrollIntoView({block:"center"});}});
    $("mb_csv").addEventListener("change",function(e){if(e.target.files[0])importer(e.target.files[0]);e.target.value="";});
    $("mb_exp").addEventListener("click",function(){if(D)exporter();});
    var rp=$("mb_rap");if(rp)rp.addEventListener("click",function(){rp.disabled=true;sb.rpc("acrb_cotisations_rapprocher").then(function(x){rp.disabled=false;if(x.error){msg("Report impossible : "+x.error.message,"bad");return;}var d=x.data;charger().then(function(){msg(d.mis_a_jour+" cotisation(s) reportée(s) au registre"+(d.payeurs_hors_registre?" ; "+d.payeurs_hors_registre+" paiement(s) d’une personne absente du registre (même adresse e-mail introuvable)":"")+".","ok");});});});}
  charger();},recharger:function(){return sb&&charger();},
  filtrer:function(k){filtre=FILTRES[k]?k:"";if(D)rendre();var l=$("mb_k");if(l&&l.scrollIntoView)l.scrollIntoView({block:"start"});}};
})();
