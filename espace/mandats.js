/* « Mandats et calendrier légal » (demande 149, lot 9, S2 et S5) : mandats du conseil (4 ans, statuts art. 17) avec alerte trois mois avant la fin,
   anomalies à régulariser, et dates légales de l'année prêtes à l'allumage. Tous les droits restent ceux de la base (bce/calendrier_legal.sql). */
(function(){
var box=null,sb=null,charge=false,M=null,C=null,an=0,msg="",msgOk=true;
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function dc(s){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(s||""));return m?m[3]+"/"+m[2]+"/"+m[1]:"";}
var ALERTE={echu:["Mandat échu","bad"],sous_3_mois:["Fin dans moins de 3 mois","att"],ok:["En cours",""],a_documenter:["Date de début à saisir","att"]};
var ROLE={president:"président",secretaire:"secrétaire",tresorier:"trésorier"};
var NIV={complet:"La plateforme le fait entièrement",partiel:"La plateforme prépare, une personne termine",humain_par_la_loi:"Geste humain exigé par la loi"};
var CSS='#mand_box{display:grid;gap:10px;min-width:0}#mand_box>*{min-width:0}#mand_box h3{margin:8px 0 0;font:800 17px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}'+
'.md_t{display:flex;flex-wrap:wrap;gap:14px;align-items:center;border:1px solid var(--line,#dfe3ea);border-left:6px solid var(--navy,#14233c);padding:12px 14px}.md_t.att{border-left-color:var(--brick,#b23a2b)}.md_n{font:800 40px/1 "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.md_t div{flex:1 1 220px;min-width:0}.md_t b.e{display:block;font:800 18px "Libre Franklin",Arial,sans-serif}.md_t span.s{display:block;font-size:14px;color:var(--muted,#5f6675)}'+
'.md_b{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;border:1px solid var(--line,#dfe3ea);border-left:4px solid var(--navy,#14233c);padding:10px 14px}.md_b.bad{border-left-color:var(--brick,#b23a2b)}.md_b.att{border-left-color:#c98a00}.md_b>div{flex:1 1 260px;min-width:0;overflow-wrap:anywhere}.md_b b{display:block;font:800 15.5px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.md_b small{display:block;font-size:13.5px;color:var(--muted,#5f6675)}'+
'.md_j{flex:none;font:800 13px "Libre Franklin",Arial,sans-serif;padding:4px 8px;border:1px solid var(--line,#dfe3ea);white-space:nowrap}.md_j.bad{color:var(--brick,#b23a2b);border-color:var(--brick,#b23a2b)}.md_j.att{color:#8a5d00;border-color:#c98a00}'+
'#mand_box .md_g{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);cursor:pointer;max-width:100%}#mand_box .md_g.p{background:var(--navy,#14233c);color:#fff}#mand_box .md_g:disabled{opacity:.5;cursor:default}#mand_box select{min-height:44px;padding:8px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff;max-width:100%}'+
'.md_a{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.md_m{font-weight:600;font-size:14.5px;color:var(--green,#1f8a4c)}.md_m.bad{color:var(--brick,#b23a2b)}#mand_box label{display:inline-flex;flex-wrap:wrap;gap:6px;align-items:center;max-width:100%;min-width:0}#mand_box select{min-width:0}.md_v{margin:0;font-size:14.5px;color:var(--muted,#5f6675)}';
/* Une réponse absente, nulle ou d'une autre forme ne doit jamais afficher « NaN » ni « undefined » : chaque donnée manquante a sa phrase. */
function obj(x){return x&&typeof x==="object"&&!Array.isArray(x)?x:{};}
function lst(x){return Array.isArray(x)?x:[];}
function ent(x){var n=typeof x==="number"?x:(typeof x==="string"&&x.trim()!==""?Number(x):NaN);return isFinite(n)?Math.round(n):null;}
function normM(d){var o=obj(d);return {effectif:ent(o.effectif),minimum:ent(o.minimum),maximum:ent(o.maximum),mandats:lst(o.mandats),anomalies:lst(o.anomalies)};}
function normC(d,voulu){var o=obj(d),a=ent(o.annee);if(a==null||a<2000||a>2200)a=voulu||new Date().getFullYear();
  return {annee:a,actifs:ent(o.actifs)||0,moteur:!!o.moteur,peut_allumer:!!o.peut_allumer,echeances:lst(o.echeances)};}
function btn(attr,txt,aide,cls,dis){return '<button type="button" class="md_g'+(cls?" "+cls:"")+'" '+attr+(dis?" disabled":"")+' title="'+esc(aide)+'" data-aide="'+esc(aide)+'">'+esc(txt)+'</button>';}
function etat(){return msg?'<div class="md_m'+(msgOk?"":" bad")+'" role="status">'+esc(msg)+'</div>':"";}
function mandats(){
  var l=M.mandats||[],an_=M.anomalies||[],nb=l.filter(function(m){return m.alerte==="echu"||m.alerte==="sous_3_mois";}).length;
  return '<h3>Mandats du conseil</h3><div class="md_t'+(an_.length?" att":"")+'"><span class="md_n" id="md_eff">'+(M.effectif!=null?M.effectif:"?")+'</span><div><b class="e">'+(M.effectif!=null?'administrateur'+(M.effectif>1?"s":"")+' en fonction':"Nombre d’administrateurs pas encore connu")+'</b><span class="s">'+(M.minimum!=null&&M.maximum!=null?'Les statuts en demandent entre '+M.minimum+' et '+M.maximum+' (art. 17) ; ':'Les statuts fixent le nombre d’administrateurs (art. 17) ; ')+'chaque mandat dure quatre ans et seule l’assemblée générale nomme.'+(nb?" "+nb+" mandat"+(nb>1?"s":"")+" à regarder.":"")+'</span></div></div>'+
    an_.map(function(a){a=obj(a);return '<div class="md_b att" data-mda="'+esc(a.cle)+'"><div><b>À régulariser</b><small>'+esc(a.texte||"Une information du mandat est à compléter.")+'</small></div></div>';}).join("")+
    l.map(function(m){m=obj(m);var al=ALERTE[m.alerte]||["",""],j=ent(m.jours);
      return '<div class="md_b'+(al[1]?" "+al[1]:"")+'" data-mdm="'+m.id+'"><div><b>'+esc(m.nom||"Administrateur sans nom enregistré")+'</b><small>'+esc(m.fonction||"Administrateur")+(m.a_confirmer?" · coopté, à confirmer par l’assemblée":"")+' · depuis le '+(dc(m.depuis)||"date inconnue")+(dc(m.fin_calculee)?' · fin le '+dc(m.fin_calculee)+(m.origine_fin==="calculee"?" (début + 4 ans)":""):"")+'</small></div>'+
        '<span class="md_j'+(al[1]?" "+al[1]:"")+'">'+esc(al[0]||"Situation à vérifier")+(j!=null&&m.alerte!=="a_documenter"?(j<0?" depuis "+(-j)+" j":" · J-"+j):"")+'</span></div>';}).join("")+(l.length?"":'<p class="md_v">Aucun mandat enregistré pour l’instant : les administrateurs apparaîtront ici dès que leur nomination sera saisie.</p>');
}
function calendrier(){
  var e=C.echeances||[],an_=C.annee;
  var sel='<label>Année <select id="md_an" aria-label="Année du calendrier légal">'+[an_-1,an_,an_+1].map(function(y){return '<option value="'+y+'"'+(y===an_?" selected":"")+'>'+y+'</option>';}).join("")+'</select></label>';
  return '<h3>Calendrier légal '+an_+'</h3><div class="md_t'+(C.actifs?"":" att")+'"><span class="md_n" id="md_nb">'+e.length+'</span><div><b class="e" id="md_etat">'+(C.actifs?"Calendrier légal allumé ("+C.actifs+" modèles)":"Calendrier légal prêt, éteint")+'</b>'+
    '<span class="s">'+(C.actifs?"":"Rien ne se déclenche : les modèles dorment tant que le conseil ne les allume pas. ")+'Le moteur « Calendrier et tâches » est '+(C.moteur?"allumé":"éteint")+'. Une date marquée « provisoire » dépend d’une assemblée qui n’est pas encore fixée.</span></div></div><div class="md_a">'+sel+
    (C.peut_allumer?(C.actifs?btn('data-md="eteindre"',"Éteindre le calendrier légal","Archive les modèles légaux : plus aucune échéance ne sera créée."):btn('data-md="allumer"',"Allumer le calendrier légal","Active les modèles légaux. Rien n’est envoyé tant que le moteur « Calendrier et tâches » reste éteint.","p")):'<small>Allumage réservé au conseil et au fondateur.</small>')+'</div>'+
    e.map(function(x){x=obj(x);var j=ent(x.jours),cls=x.etat==="a_fixer"||x.etat==="provisoire"?"att":(j!=null&&j<0?"bad":"");
      return '<div class="md_b'+(cls?" "+cls:"")+'" data-mde="'+esc(x.cle)+'"><div><b>'+esc(x.titre||"Échéance sans titre")+'</b><small>'+(x.reference?esc(x.reference)+" · ":"")+esc(NIV[x.niveau]||"")+(x.responsable_role?" · à suivre par le "+esc(ROLE[x.responsable_role]||x.responsable_role):"")+'</small><small>'+esc(x.source||"")+'</small>'+(x.reste_humain?'<small>Reste humain : '+esc(x.reste_humain)+'</small>':"")+'</div>'+
        '<span class="md_j'+(cls?" "+cls:"")+'">'+(dc(x.date)?dc(x.date)+(x.etat==="provisoire"?" (provisoire)":""):"date à saisir")+(j!=null?(j<0?" · passé":" · J-"+j):"")+'</span></div>';}).join("")+(e.length?"":'<p class="md_v">Aucune échéance légale prévue pour '+an_+'.</p>');
}
function rendre(){box.innerHTML=mandats()+calendrier()+etat()+'<div class="md_a">'+btn('data-md="revoir"',"Actualiser","Relit les mandats et le calendrier dans la base.")+'</div>';}
function charger(){
  return Promise.all([sb.rpc("acrb_mandats_ca"),sb.rpc("acrb_calendrier_legal_prevu",an?{p_annee:an}:{})]).then(function(r){
    if(r[0].error||r[1].error){box.innerHTML='<p class="md_m bad">Les mandats ou le calendrier n’ont pas pu être lus. Réessayez.</p>'+btn('data-md="revoir"',"Réessayer","Relit les mandats et le calendrier dans la base.");return;}
    M=normM(r[0].data);C=normC(r[1].data,an);an=C.annee;rendre();})
  .catch(function(){box.innerHTML='<p class="md_m bad">Les mandats ou le calendrier n’ont pas pu être affichés. Réessayez.</p>'+btn('data-md="revoir"',"Réessayer","Relit les mandats et le calendrier dans la base.");});
}
function clic(e){
  var b=e.target.closest("[data-md]");if(!b||b.disabled)return;var k=b.getAttribute("data-md");
  if(k==="revoir"){msg="";charger();}
  else if(k==="allumer"||k==="eteindre"){var on=k==="allumer";b.disabled=true;
    sb.rpc("acrb_calendrier_legal_allumer",{p_actif:on,p_motif:on?"allumage depuis Gestion":"extinction depuis Gestion"}).then(function(x){if(x.error)throw x.error;msgOk=true;msg=on?"Calendrier légal allumé ("+x.data.modifies+" modèles).":"Calendrier légal éteint ("+x.data.modifies+" modèles archivés).";return charger();})
    .catch(function(er){msgOk=false;msg="Refusé : "+((self.ACRB_DS?ACRB_DS.h(er):er.message)||er);rendre();});}
}
function sync(){
  var c=$("c_mand"),grid=$("grid");if(!c||!grid)return;
  var ro=window.MES_ROLES||[],voit=!grid.hidden&&!!window.ACRB_SB&&["admin","ca","benevole_admin","tresorier"].some(function(r){return ro.indexOf(r)>=0;});
  if(!voit){if(!c.hidden)c.hidden=true;if(charge){charge=false;M=C=null;msg="";box.innerHTML="";}return;}
  if(c.hidden)c.hidden=false;
  if(!charge){charge=true;sb=window.ACRB_SB;charger();}
}
function init(){box=$("mand_box");if(!box)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);box.addEventListener("click",clic);
  box.addEventListener("change",function(e){if(e.target.id==="md_an"){an=+e.target.value;msg="";charger();}});sync();setInterval(sync,600);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
