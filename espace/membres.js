/* Registre des membres de l'ACRB (CSA, art. 9:3 ; statuts, art. 6 à 11).
   Membre effectif : personne physique indépendante (commerce, artisanat, profession libérale) dans la zone de l'art. 3, qui paie la cotisation annuelle (art. 7).
   Admission par le conseil, à la majorité, après demande écrite affichée 8 jours (art. 8). Démission écrite ; réputé démissionnaire
   après un rappel par recommandé resté impayé un mois (art. 9). Exclusion par l'AG aux deux tiers, après audition (art. 9 ; CSA 9:23).
   Toute admission, démission ou exclusion est inscrite dans les huit jours (CSA, art. 9:3).
   Une facture de cotisation marquée « payée » met à jour la cotisation de l'année dans le registre (déclencheur acrb_cotisation_registre). Expose window.MEMBRES = { init(sb) }. */
(function(){
var sb,D=null,lie=false,edit=null;
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function dc(s){if(!s)return "";var p=String(s).slice(0,10).split("-");return p[2]+"/"+p[1]+"/"+p[0];}
var AN=new Date().getFullYear();
var MOTIF={demission:"Démission écrite (art. 9)",reputee_demission:"Réputé démissionnaire : cotisation impayée un mois après rappel recommandé (art. 9)",exclusion:"Exclusion par l'AG aux deux tiers (art. 9)",deces:"Décès"};
var CSS='.mb_k{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin:12px 0}.mb_k div{border:1px solid var(--line,#dfe3ea);border-left:4px solid #af4057;padding:10px 12px}.mb_k b{display:block;font:800 22px/1.1 "Libre Franklin",Arial,sans-serif;color:#14233c}.mb_k span{font-size:13px;color:#5f6675}'+
'.mb_t{width:100%;border-collapse:collapse;font-size:14px}.mb_t th,.mb_t td{border-bottom:1px solid var(--line,#dfe3ea);padding:7px 5px;text-align:left;vertical-align:top}.mb_t th{font:700 12px "Libre Franklin",Arial,sans-serif;color:#5f6675;text-transform:uppercase;letter-spacing:.04em}.mb_t tr.out td{color:#8a8f99}.mb_t .st{font:700 11px "Libre Franklin",Arial,sans-serif;text-transform:uppercase;padding:2px 6px;background:#f0f2f6;color:#5f6675}.mb_t .st.ok{background:#e4f3ea;color:#1f8a4c}.mb_t .st.w{background:#fff3d6;color:#8a5a00}.mb_t button{font:700 12.5px "Libre Franklin",Arial,sans-serif;padding:6px 9px;border:1px solid #14233c;background:#fff;color:#14233c;cursor:pointer}'+
'.mb_f{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px;padding:12px;border:1px solid var(--line,#dfe3ea);background:#fafbfc}.mb_f label{display:grid;gap:3px;font-size:12.5px;color:#5f6675;min-width:0}.mb_f input,.mb_f select{padding:8px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;min-width:0;background:#fff}.mb_f .w{grid-column:1/-1}.mb_f .btn{margin:0}.mb_msg{font-size:14px;font-weight:600;margin-top:6px}.mb_msg.ok{color:#1f8a4c}.mb_msg.bad{color:#b23a2b}.mb_q{width:100%;padding:10px 12px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;margin:8px 0}'+
'@media(max-width:700px){.mb_f{grid-template-columns:1fr}.mb_t thead{display:none}.mb_t tr{display:grid;grid-template-columns:1fr 1fr;gap:2px;padding:6px 0;border-bottom:1px solid var(--line,#dfe3ea)}.mb_t td{border:0;padding:2px 0}.mb_t td:first-child{grid-column:1/-1;font-weight:700}}';
function actif(m){return !m.sortie_le||m.sortie_le>new Date().toISOString().slice(0,10);}
function cot(m,a){var c=(m.cotisations||{})[a];return c||"";}
function msg(t,k){var e=$("mb_msg");if(e){e.className="mb_msg"+(k?" "+k:"");e.textContent=t;}}
function rendre(){var L=D.membres||[],q=(($("mb_q")||{}).value||"").toLowerCase();
  var eff=L.filter(function(m){return actif(m)&&m.qualite==="effectif";}),adh=L.filter(function(m){return actif(m)&&m.qualite==="adherent";});
  var payes=eff.filter(function(m){return cot(m,AN)==="payee";}).length;
  $("mb_k").innerHTML='<div><b>'+eff.length+'</b><span>membres effectifs (une voix chacun à l’AG, art. 12)</span></div><div><b>'+adh.length+'</b><span>membres adhérents (invités, sans voix)</span></div><div><b>'+payes+' / '+eff.length+'</b><span>cotisations '+AN+' payées</span></div><div><b>'+(eff.length>=3?"OK":"Alerte")+'</b><span>au moins 3 membres (statuts, art. 6)</span></div>';
  var rows=L.filter(function(m){return !q||(m.nom+" "+(m.commerce||"")+" "+(m.email||"")).toLowerCase().indexOf(q)>=0;});
  $("mb_list").innerHTML=rows.length?'<table class="mb_t"><thead><tr><th>Nom</th><th>Qualité</th><th>Commerce</th><th>Cotisation '+AN+'</th><th>Admis le</th><th>Statut</th>'+(D.peut_ecrire?'<th></th>':'')+'</tr></thead><tbody>'+rows.map(function(m){var a=actif(m),c=cot(m,AN);
    return '<tr class="'+(a?"":"out")+'"><td>'+esc(m.nom)+(m.email?'<br><span class="soon" style="margin:0">'+esc(m.email)+'</span>':'')+'</td><td>'+(m.qualite==="effectif"?"Effectif":"Adhérent")+'</td><td>'+esc(m.commerce||"")+'</td><td>'+(m.qualite==="effectif"?'<span class="st '+(c==="payee"?"ok":c==="rappel"?"w":"")+'">'+(c==="payee"?"Payée":c==="rappel"?"Rappel recommandé envoyé":c==="due"?"Due":"—")+'</span>':'—')+'</td><td>'+esc(dc(m.admis_le))+'</td><td>'+(a?'<span class="st ok">Membre</span>':'<span class="st">Sorti le '+esc(dc(m.sortie_le))+'</span><br><span class="soon" style="margin:0">'+esc(MOTIF[m.sortie_motif]||"")+'</span>')+'</td>'+(D.peut_ecrire?'<td><button type="button" data-ed="'+m.id+'">Modifier</button></td>':'')+'</tr>';}).join("")+'</tbody></table>':'<p class="soon">Aucun membre inscrit. Ajoutez-les ci-dessous ou importez la liste des cotisants (CSV exporté d’Odoo).</p>';
  form();}
function form(){var z=$("mb_form");if(!z)return;if(!D.peut_ecrire){z.innerHTML="";return;}var m=edit?D.membres.filter(function(x){return x.id===edit;})[0]:{qualite:"effectif",cotisations:{}};
  var o=function(l,v){return l.map(function(x){return '<option value="'+x[0]+'"'+(x[0]===(v||"")?" selected":"")+'>'+x[1]+'</option>';}).join("");};
  z.innerHTML='<form class="mb_f" id="mb_ff"><label class="w"><b style="color:#14233c;font:800 14px \'Libre Franklin\',Arial,sans-serif">'+(edit?"Modifier : "+esc(m.nom):"Inscrire un membre")+'</b></label>'+
    '<label>Prénom et nom (personne physique)<input name="nom" required value="'+esc(m.nom||"")+'"></label><label>Qualité<select name="qualite">'+o([["effectif","Membre effectif (indépendant de la zone, cotisant)"],["adherent","Membre adhérent (aide morale ou professionnelle)"]],m.qualite)+'</select></label><label>Activité indépendante<input name="activite" value="'+esc(m.activite||"")+'" placeholder="Commerce, artisanat, profession libérale"></label>'+
    '<label>Commerce (enseigne)<input name="commerce" value="'+esc(m.commerce||"")+'"></label><label>Adresse<input name="adresse" value="'+esc(m.adresse||"")+'"></label><label>Courriel (convocations, CSA art. 2:32)<input name="email" type="email" value="'+esc(m.email||"")+'"></label>'+
    '<label>Téléphone<input name="telephone" value="'+esc(m.telephone||"")+'"></label><label>Admis par le conseil le<input name="admis_le" type="date" value="'+esc(m.admis_le||"")+'"></label><label>Référence de la décision<input name="admis_par" value="'+esc(m.admis_par||"")+'" placeholder="PV CA-2026-01, point 3"></label>'+
    '<label>Cotisation '+AN+'<select name="cot">'+o([["","—"],["due","Due"],["payee","Payée"],["rappel","Rappel recommandé envoyé"]],cot(m,AN))+'</select></label><label>Sortie le<input name="sortie_le" type="date" value="'+esc(m.sortie_le||"")+'"></label><label>Motif de sortie<select name="sortie_motif">'+o([["",""],["demission",MOTIF.demission],["reputee_demission","Réputé démissionnaire (art. 9)"],["exclusion","Exclusion par l’AG (art. 9)"],["deces","Décès"]],m.sortie_motif)+'</select></label>'+
    '<label class="w" style="display:flex;gap:8px;flex-direction:row;flex-wrap:wrap"><button class="btn" type="submit">'+(edit?"Enregistrer":"Inscrire au registre")+'</button>'+(edit?'<button class="btn o" type="button" id="mb_new">Nouveau membre</button>':'')+'</label></form><div class="mb_msg" id="mb_msg"></div>';
  $("mb_ff").onsubmit=function(e){e.preventDefault();var f=e.target,c=Object.assign({},m.cotisations||{});if(f.cot.value)c[AN]=f.cot.value;else delete c[AN];
    var d={nom:f.nom.value,qualite:f.qualite.value,activite:f.activite.value,commerce:f.commerce.value,adresse:f.adresse.value,email:f.email.value,telephone:f.telephone.value,admis_le:f.admis_le.value,admis_par:f.admis_par.value,cotisations:c,sortie_le:f.sortie_le.value,sortie_motif:f.sortie_motif.value};
    if(d.sortie_le&&!d.sortie_motif){msg("Indiquez le motif de la sortie.","bad");return;}
    var b=f.querySelector("button[type=submit]");b.disabled=true;sb.rpc("acrb_membre_enregistrer",{p_id:edit,p_data:d}).then(function(x){b.disabled=false;if(x.error){msg("Non enregistré : "+x.error.message,"bad");return;}var nom=x.data.nom;edit=null;charger().then(function(){msg(nom+" : registre à jour. Rappel : toute admission, démission ou exclusion s’inscrit dans les huit jours (CSA, art. 9:3).","ok");});});};
  var nb=$("mb_new");if(nb)nb.onclick=function(){edit=null;form();};}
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
      iA=colonne(h,["adresse","address","rue","street"],["adresse","address","rue","street"]),iP=colonne(h,["statut","paiement","payment_state","etat du paiement"],["paiement","payment","statut"]);
  if(iN<0){msg("Je ne trouve pas la colonne du nom. Colonnes lues : « "+l[0].join(" », « ")+" ». Renommez la colonne des noms en « Nom » et réessayez.","bad");return;}
  var exist=(D.membres||[]).map(function(m){return norm(m.nom);}),todo=[],deja=0;
  l.slice(1).forEach(function(c){var g=function(k){return k>=0&&c[k]!=null?String(c[k]).trim():"";},nom=g(iN);if(!nom)return;if(exist.indexOf(norm(nom))>=0){deja++;return;}exist.push(norm(nom));
    var p=norm(g(iP)),cs={};if(p)cs[AN]=/pay|regle|paid|solde/.test(p)&&!/non|not|partiel/.test(p)?"payee":"due";
    todo.push({nom:nom,qualite:"effectif",email:g(iE),telephone:g(iT),commerce:g(iC),adresse:g(iA),cotisations:cs,note:"importé de la liste des cotisants"});});
  if(!todo.length){msg(deja?"Les "+deja+" personne(s) de ce fichier sont déjà au registre.":"Aucun nom trouvé dans la colonne « "+l[0][iN]+" ».","");return;}
  msg("Import de "+todo.length+" membre(s)…");var i=0,ko=[];(function suite(){if(i>=todo.length){charger().then(function(){msg((todo.length-ko.length)+" membre(s) importé(s)"+(deja?", "+deja+" déjà présent(s)":"")+(ko.length?", "+ko.length+" refusé(s) ("+ko.slice(0,3).join(" ; ")+")":"")+". Vérifiez pour chacun la date d’admission par le conseil (art. 8).",ko.length?"bad":"ok");});return;}
    var m=todo[i++];sb.rpc("acrb_membre_enregistrer",{p_id:null,p_data:m}).then(function(x){if(x.error)ko.push(m.nom+" : "+x.error.message);msg("Import… "+i+" / "+todo.length);suite();});})();
}).catch(function(e){msg("Fichier illisible : "+(e.message||e),"bad");});}
function exporter(){var L=D.membres||[],rows=[["nom","qualite","activite","commerce","adresse","email","telephone","admis_le","cotisation_"+AN,"sortie_le","sortie_motif"]].concat(L.map(function(m){return [m.nom,m.qualite,m.activite||"",m.commerce||"",m.adresse||"",m.email||"",m.telephone||"",m.admis_le||"",cot(m,AN),m.sortie_le||"",m.sortie_motif||""];}));
  var csv=rows.map(function(r){return r.map(function(v){v=String(v);return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}).join(";");}).join("\r\n"),a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["﻿"+csv],{type:"text/csv"}));a.download="registre-membres-ACRB-"+new Date().toISOString().slice(0,10)+".csv";a.click();}
function charger(){return sb.rpc("acrb_membres_liste").then(function(x){if(x.error){$("mb_list").innerHTML='<p class="soon">'+esc(x.error.message)+'</p>';return;}D=x.data;rendre();});}
window.MEMBRES={init:function(_sb){sb=_sb;$("c_membres").hidden=false;
  if(!lie){lie=true;var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
    $("mb_q").addEventListener("input",function(){if(D)rendre();});
    $("c_membres").addEventListener("click",function(e){var b=e.target.closest("[data-ed]");if(b){edit=+b.dataset.ed;form();$("mb_form").scrollIntoView({block:"center"});}});
    $("mb_csv").addEventListener("change",function(e){if(e.target.files[0])importer(e.target.files[0]);e.target.value="";});
    $("mb_exp").addEventListener("click",function(){if(D)exporter();});
    var rp=$("mb_rap");if(rp)rp.addEventListener("click",function(){rp.disabled=true;sb.rpc("acrb_cotisations_rapprocher").then(function(x){rp.disabled=false;if(x.error){msg("Report impossible : "+x.error.message,"bad");return;}var d=x.data;charger().then(function(){msg(d.mis_a_jour+" cotisation(s) reportée(s) au registre"+(d.payeurs_hors_registre?" ; "+d.payeurs_hors_registre+" paiement(s) d’une personne absente du registre (même adresse e-mail introuvable)":"")+".","ok");});});});}
  charger();},recharger:function(){return sb&&charger();}};
})();
