/* « AG : prête ? » (demande 149, lot 3) : compte à rebours jusqu'à la date limite de convocation de la prochaine assemblée (J-15, CSA 9:14), chaque blocage avec son geste.
   Tous les droits restent ceux de la base : acrb_ag_pret et acrb_membres_admettre_lot (bce/ag_pret.sql). */
(function(){
var box=null,sb=null,charge=false,D=null,ouvert="",msg="",msgOk=true,saisie=null;
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function dc(s){var p=String(s||"").slice(0,10).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:"";}
var CSS='#agp_box{display:grid;gap:10px;min-width:0}#agp_box>*{min-width:0}.ag_t{display:flex;flex-wrap:wrap;gap:14px;align-items:center;border:1px solid var(--line,#dfe3ea);border-left:6px solid var(--brick,#b23a2b);padding:12px 14px}.ag_t.ok{border-left-color:var(--green,#1f8a4c)}'+
'.ag_n{font:800 40px/1 "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.ag_t div{flex:1 1 220px;min-width:0}.ag_t b.e{display:block;font:800 18px "Libre Franklin",Arial,sans-serif}.ag_t span.s{display:block;font-size:14px;color:var(--muted,#5f6675)}'+
'.ag_b{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;border:1px solid var(--line,#dfe3ea);border-left:4px solid var(--brick,#b23a2b);padding:10px 14px}.ag_b.af{border-left-color:#c98a00}.ag_b>div{flex:1 1 260px;min-width:0;overflow-wrap:anywhere}.ag_b b{display:block;font:800 15.5px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.ag_b small{display:block;font-size:13.5px;color:var(--muted,#5f6675)}'+
'#agp_box .ag_g{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);text-decoration:none;cursor:pointer;max-width:100%}#agp_box .ag_g.p{background:var(--navy,#14233c);color:#fff}#agp_box .ag_g:disabled{opacity:.5;cursor:default}'+
'.ag_p{flex:1 0 100%;border-top:1px dashed var(--line,#dfe3ea);padding-top:8px;min-width:0}.ag_p select{max-width:100%;min-height:44px;padding:8px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff}.ag_l{max-height:260px;overflow:auto;border:1px solid var(--line,#dfe3ea);margin:8px 0;padding:4px 10px}.ag_l label{display:flex;gap:10px;align-items:center;min-height:36px;font-size:14.5px;overflow-wrap:anywhere}.ag_l input{width:20px;height:20px;flex:none}.ag_a{display:flex;flex-wrap:wrap;gap:8px}'+
'.ag_f{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px}.ag_f label{display:grid;gap:3px;font-size:13.5px;color:var(--muted,#5f6675);min-width:0}.ag_f label.w{grid-column:1/-1}.ag_f input{width:100%;box-sizing:border-box;min-width:0;min-height:44px;padding:8px;border:1px solid #c6ccd6;font:16px "Source Sans 3",sans-serif;background:#fff}'+
'.ag_r{font-size:14.5px;font-weight:600;margin:8px 0;color:var(--navy,#14233c)}.ag_r.bad{color:var(--brick,#b23a2b)}.ag_r small{display:block;font-weight:600;color:#8a5f14}.ag_v{border:1px solid var(--line,#dfe3ea);border-left:4px solid #c98a00;padding:10px 14px}.ag_v>b{display:block;font:800 15.5px "Libre Franklin",Arial,sans-serif}.ag_v>small{display:block;font-size:13.5px;color:var(--muted,#5f6675)}.ag_v ul{list-style:none;margin:6px 0 0;padding:0}.ag_v li{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;justify-content:space-between;border-top:1px solid #eef0f4;padding:6px 0;overflow-wrap:anywhere}'+
'.ag_m{font-weight:600;font-size:14.5px;color:var(--green,#1f8a4c)}.ag_m.bad{color:var(--brick,#b23a2b)}';
var GESTES={reunions:["#/conseil/reunions","Ouvrir les réunions","Ouvre les réunions : décision du conseil, ordre du jour, documents et convocation."],
  membres:["#/commercants/membres","Ouvrir le registre","Ouvre le registre des membres pour compléter les coordonnées."],
  acces:["#/association/acces","Ouvrir les accès","Ouvre les accès pour relier l’adresse de chaque administrateur à sa fiche."],
  comptes:["#/finances/comptes-annuels","Ouvrir les comptes","Ouvre les comptes annuels et le budget."]};
function btn(attr,txt,aide,cls,dis){return '<button type="button" class="ag_g'+(cls?" "+cls:"")+'" '+attr+(dis?" disabled":"")+' title="'+esc(aide)+'" data-aide="'+esc(aide)+'">'+esc(txt)+'</button>';}
/* un compte « fondateur » seul n’ouvre pas les rubriques du conseil : pas de lien sans issue */
function lien(g){var x=GESTES[g];return x&&(window.MES_ROLES||[]).some(function(r){return ["admin","ca","benevole_admin","tresorier"].indexOf(r)>=0;})?'<a class="ag_g" href="'+x[0]+'" data-aide="'+esc(x[2])+'" title="'+esc(x[2])+'">'+esc(x[1])+'</a>':"";}
function fixerBtn(){return D.peut_fixer?btn('data-ag="dater"',"Fixer la date de l’AG","Choisir la date, l’heure et le lieu de l’assemblée. Aucun message n’est envoyé.","p"):"";}
function phrase(v){
  if(!v)return {ok:false,t:"Choisissez une date : le dernier jour pour envoyer les convocations s’affichera ici."};
  if(v<D.date_min)return {ok:false,t:"Date trop proche : il faut 15 jours pleins entre l’envoi des convocations et l’assemblée (CSA, art. 9:14). Choisissez le "+dc(D.date_min)+" ou plus tard."};
  var x=new Date(v+"T12:00:00Z");x.setUTCDate(x.getUTCDate()-16);var l=x.toISOString().slice(0,10);
  return {ok:true,t:"Dernier jour pour envoyer les convocations : le "+dc(l)+". Il reste alors 15 jours pleins avant l’assemblée (CSA, art. 9:14).",tard:v.slice(5)>"06-30"?"Attention : après le 30 juin, les comptes de l’exercice précédent seraient présentés hors délai.":""};
}
function formulaire(){
  if(ouvert!=="dater"||!D.peut_fixer)return "";var r=D.reunion,s=saisie,ph=phrase(s.d);
  return '<div class="ag_b af" id="ag_form"><div class="ag_p" style="border:0;padding:0"><b>Fixer la date de l’assemblée '+esc(r.numero)+'</b><div class="ag_f"><label>Date<input type="date" id="ag_d" min="'+D.date_min+'" value="'+esc(s.d)+'"></label><label>Heure<input id="ag_h" maxlength="40" value="'+esc(s.h)+'"></label><label class="w">Lieu<input id="ag_l" maxlength="200" value="'+esc(s.l)+'"></label></div>'+
    '<p class="ag_r'+(ph.ok?"":" bad")+'" id="ag_ph" role="status">'+esc(ph.t)+(ph.tard?"<small>"+esc(ph.tard)+"</small>":"")+'</p>'+
    '<div class="ag_a">'+btn('data-ag="fixer"',"Enregistrer cette date","Inscrit la date, l’heure et le lieu ; le changement est journalisé. Rien n’est envoyé.","p",!(ph.ok&&s.h.trim()&&s.l.trim()))+btn('data-ag="fermer"',"Fermer","Referme sans rien changer.")+'</div></div></div>';
}
function suivre(){
  saisie={d:$("ag_d").value,h:$("ag_h").value,l:$("ag_l").value};var ph=phrase(saisie.d),p=$("ag_ph"),b=box.querySelector('[data-ag="fixer"]');
  p.className="ag_r"+(ph.ok?"":" bad");p.innerHTML=esc(ph.t)+(ph.tard?"<small>"+esc(ph.tard)+"</small>":"");b.disabled=!(ph.ok&&saisie.h.trim()&&saisie.l.trim());
}
function essais(){
  var l=D.a_verifier||[],n=l.length;if(!n)return "";
  return '<div class="ag_v" id="ag_essais"><b>'+n+(n>1?" fiches à vérifier":" fiche à vérifier")+', hors convocation</b><small>Ni convoquées, ni comptées pour le quorum. Rien n’est effacé.</small><ul>'+
    l.map(function(m){return '<li><span>'+esc(m.nom)+(m.motif?' <small>('+esc(m.motif.toLowerCase())+')</small>':'')+'</span>'+(D.peut_lever?btn('data-ag="lever" data-id="'+m.id+'"',"Remettre dans la convocation","La fiche est vérifiée : ce membre sera de nouveau convoqué et compté. Le geste est journalisé."):"")+'</li>';}).join("")+'</ul></div>';
}
function geste(b){
  if(b.geste==="date")return D.peut_fixer?fixerBtn():'<small>La date se fixe par l’administrateur ou le fondateur, sur décision du conseil.</small>';
  if(b.geste==="admettre"){
    if(!D.peut_admettre)return '<small>Geste réservé au secrétaire et à l’administrateur.</small>';
    if(!(D.decisions||[]).length)return lien("reunions");
    return btn('data-ag="admettre"',"Admettre en lot","Reporte au registre l’admission constatée par une décision signée du conseil.","p");
  }
  if(b.geste==="lettres")return btn('data-ag="csv"',"Liste des adresses (CSV)","Télécharge les noms et adresses des membres à convoquer par lettre.")+' <a class="ag_g" href="#/finances/courrier" data-aide="Ouvre le courrier postal de l’association." title="Ouvre le courrier postal de l’association.">Ouvrir le courrier</a>';
  return lien(b.geste);
}
function panneau(){
  if(ouvert!=="admettre"||!D.peut_admettre||!(D.decisions||[]).length||!(D.a_admettre||[]).length)return "";
  return '<div class="ag_p"><label>Décision signée <select id="ag_dec">'+D.decisions.map(function(d){return '<option value="'+d.id+'">'+esc(d.numero)+' du '+dc(d.date)+'</option>';}).join("")+'</select></label>'+
    '<small>Cochez les seuls membres que cette décision admet. La date d’admission sera celle de la décision ; une date déjà inscrite ne change pas.</small>'+
    '<div class="ag_l">'+D.a_admettre.map(function(m){return '<label><input type="checkbox" data-agm="'+m.id+'" checked>'+esc(m.nom)+(m.societe&&m.societe!==m.nom?" — "+esc(m.societe):"")+'</label>';}).join("")+'</div>'+
    '<div class="ag_a">'+btn('data-ag="inscrire"',"Inscrire "+D.a_admettre.length+" admission(s)","Écrit la date d’admission au registre pour les membres cochés ; le geste est journalisé.","p")+btn('data-ag="tout"',"Tout décocher","Coche ou décoche tous les membres.")+btn('data-ag="fermer"',"Fermer","Referme la liste sans rien écrire.")+'</div></div>';
}
function compter(){var n=box.querySelectorAll("[data-agm]:checked").length,b=box.querySelector('[data-ag="inscrire"]'),t=box.querySelector('[data-ag="tout"]');if(b){b.textContent="Inscrire "+n+" admission(s)";b.disabled=!n;}if(t)t.textContent=n?"Tout décocher":"Tout cocher";}
function rendre(){
  var c=$("c_agp");if(!D||!D.reunion){box.innerHTML='<p class="soon">Aucune assemblée générale ordinaire en préparation. Après un report, créez ou redatez l’assemblée dans les réunions.</p>'+lien("reunions")+etat();return;}
  var r=D.reunion,bl=(D.blocages||[]).filter(function(b){return !(b.cle==="date"&&ouvert==="dater");}),nb=bl.filter(function(b){return b.niveau==="bloquant";}).length,j=D.jours,h2=c.querySelector("h2"),rep=D.reportee;
  if(h2)h2.textContent=rep?"Assemblée générale reportée":"AG du "+dc(r.date).slice(0,5)+" : prête ?";
  var cr=rep?["?","date à fixer par le conseil"]:D.convoquee?["✓","Convocation envoyée"]:j>0?["J-"+j,"avant la date limite de convocation"]:j===0?["J-0","dernier jour pour envoyer"]:["!","délai dépassé"];
  var a=D.age||{};
  box.innerHTML='<div class="ag_t'+(D.pret?" ok":"")+'"><span class="ag_n" id="ag_jours">'+cr[0]+'</span><div><b class="e" id="ag_etat">'+(rep?"Reportée, date à fixer par le conseil":D.pret?"Prête":nb+" blocage"+(nb>1?"s":"")+" à lever")+'</b><span class="s">'+(rep?"Aucune convocation ne part tant que la date n’est pas fixée.":cr[1]+(D.convoquee?"":" : le "+dc(D.date_limite)+" (15 jours pleins avant l’assemblée, CSA 9:14)."))+'</span><span class="s">'+esc(r.numero)+' · '+D.membres.effectifs+' membres effectifs · '+D.membres.courriel+' par courriel · '+D.membres.lettres+' par lettre</span></div></div>'+formulaire()+
    bl.map(function(b){return '<div class="ag_b'+(b.niveau==="bloquant"?"":" af")+'" data-agb="'+esc(b.cle)+'"><div><b>'+esc(b.titre)+'</b><small>'+esc(b.detail)+'</small></div>'+geste(b)+(b.cle==="admission"?panneau():"")+'</div>';}).join("")+essais()+
    '<p class="soon" id="ag_age">'+(a.jointe?"Une assemblée extraordinaire est jointe.":"Aucune assemblée extraordinaire n’est jointe (nécessaire pour modifier les statuts).")+' Modification des statuts : au moins '+a.quorum+' membres présents ou représentés sur '+a.effectifs+' (deux tiers), et deux tiers des voix.</p>'+
    etat()+'<div class="ag_a">'+(rep?"":fixerBtn())+btn('data-ag="revoir"',"Actualiser","Relit les blocages dans la base.")+'</div>';
}
function etat(){return msg?'<div class="ag_m'+(msgOk?"":" bad")+'" role="status">'+esc(msg)+'</div>':"";}
function charger(){return sb.rpc("acrb_ag_pret").then(function(x){
  if(x.error){box.innerHTML='<p class="ag_m bad">La liste n’a pas pu être lue. Réessayez.</p>'+btn('data-ag="revoir"',"Réessayer","Relit les blocages dans la base.");return;}
  D=x.data;rendre();});}
function cellule(s){s=String(s||"");if(/^[=+\-@\t]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function csv(){var t="﻿"+[["nom","adresse","telephone"]].concat((D.lettres||[]).map(function(m){return [m.nom,m.adresse,m.telephone];})).map(function(l){return l.map(cellule).join(";");}).join("\r\n");
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/csv;charset=utf-8"}));a.download="lettres-"+D.reunion.numero+".csv";document.body.appendChild(a);a.click();a.remove();}
function clic(e){
  var b=e.target.closest("[data-ag]");if(!b)return;var k=b.getAttribute("data-ag");
  if(k==="revoir"){msg="";charger();}
  else if(k==="csv")csv();
  else if(k==="admettre"){ouvert="admettre";msg="";rendre();}
  else if(k==="fermer"){ouvert="";rendre();}
  else if(k==="dater"){var u=D.reunion;saisie={d:u.date&&u.date>=D.date_min?u.date:"",h:u.heure||"",l:u.lieu||""};ouvert="dater";msg="";rendre();var f=$("ag_form");if(f)f.scrollIntoView({block:"nearest"});}
  else if(k==="fixer"){b.disabled=true;sb.rpc("acrb_ag_date_fixer",{p_reunion:D.reunion.id,p_date:saisie.d,p_heure:saisie.h,p_lieu:saisie.l}).then(function(x){
      if(x.error){msgOk=false;msg="Rien n’a été changé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);rendre();return;}
      msgOk=true;msg="Date fixée au "+dc(x.data.date)+". Convocations à envoyer au plus tard le "+dc(x.data.date_limite)+".";ouvert="";autres();charger();});}
  else if(k==="lever"){b.disabled=true;sb.rpc("acrb_membre_verifier_lever",{p_id:+b.getAttribute("data-id")}).then(function(x){
      if(x.error){msgOk=false;msg="Rien n’a été changé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);rendre();return;}
      msgOk=true;msg="Fiche remise dans la convocation.";autres();charger();});}
  else if(k==="tout"){var l=box.querySelectorAll("[data-agm]"),v=!box.querySelector("[data-agm]:checked");l.forEach(function(i){i.checked=v;});compter();}
  else if(k==="inscrire"){var ids=[].map.call(box.querySelectorAll("[data-agm]:checked"),function(i){return +i.getAttribute("data-agm");});b.disabled=true;
    sb.rpc("acrb_membres_admettre_lot",{p_decision:+$("ag_dec").value,p_ids:ids}).then(function(x){
      if(x.error){msgOk=false;msg="Rien n’a été inscrit : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);rendre();return;}
      msgOk=true;msg=x.data.admis+" admission(s) inscrite(s) au registre ("+x.data.reference+").";ouvert="";charger();});}
}
/* les réunions déjà chargées relisent la base */
function autres(){var R=window.REUNIONS;if(R&&R.donnees&&R.donnees())R.recharger();}
function sync(){
  var c=$("c_agp"),grid=$("grid");if(!c||!grid)return;
  var ro=window.MES_ROLES||[],voit=!grid.hidden&&!!window.ACRB_SB&&["admin","fondateur","ca","benevole_admin","tresorier"].some(function(r){return ro.indexOf(r)>=0;});
  if(!voit){if(!c.hidden)c.hidden=true;if(charge){charge=false;D=null;msg="";ouvert="";saisie=null;box.innerHTML="";}return;}
  if(c.hidden)c.hidden=false;
  if(!charge){charge=true;sb=window.ACRB_SB;charger();}
}
function init(){box=$("agp_box");if(!box)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
  box.addEventListener("click",clic);box.addEventListener("input",function(e){if(e.target.closest("#ag_form"))suivre();});box.addEventListener("change",function(e){if(e.target.matches("[data-agm]"))compter();});sync();setInterval(sync,600);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
