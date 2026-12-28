/* « Demander une modification » depuis n'importe quel écran (Amir, conseil, bénévoles administratifs),
   et la rubrique « Demandes et coûts » : suivi des demandes + registre des coûts en ajout seul (3 colonnes jamais additionnées). */
(function(){
var sb,peutCouts=false,peutFiches=false,lie=false,peutAttente=false,filtre="",vise=null;
var AQ={karim:"Karim",conseil:"Conseil",tresorier:"Trésorier",tiers:"Tiers",plateforme:"Plateforme"};
/* « À traiter » en tête de la rubrique (Karim, 23/12/2026) : signalements et demandes ouverts ; null = liste pas encore lue */
var AT={d:null,e:null,f:null,pb:{}};
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function dt(s){if(!s)return "";var d=new Date(s);return d.toLocaleDateString("fr-BE")+(String(s).length>10?" "+d.toLocaleTimeString("fr-BE",{hour:"2-digit",minute:"2-digit"}):"");}
function n(v,dec){return v==null?"—":Number(v).toLocaleString("fr-BE",{minimumFractionDigits:dec||0,maximumFractionDigits:dec||0});}
var ST={nouvelle:"Nouvelle",en_cours:"En cours",a_valider:"À valider par vous",faite:"Faite",refusee:"Refusée",conseil:"Soumise au conseil"};
var ET={mesure:"mesuré",estime:"estimé",conventionnel:"conventionnel"};
var CSS='#dm_btn{position:fixed;right:62px;bottom:14px;z-index:60;background:var(--brick,#b23a2b);color:#fff;border:0;padding:13px 16px;font:700 15px "Libre Franklin",Arial,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.2);cursor:pointer}'+
'#dm_pan{position:fixed;right:16px;bottom:16px;z-index:61;width:min(420px,calc(100vw - 32px));background:#fff;border:1px solid var(--line,#dfe3ea);border-top:4px solid var(--brick,#b23a2b);padding:16px;box-shadow:0 8px 30px rgba(0,0,0,.25)}#dm_pan[hidden]{display:none}'+
'#dm_pan h3{margin:0 0 4px;font:800 17px "Libre Franklin",Arial,sans-serif}#dm_pan p{margin:0 0 10px;font-size:14px;color:var(--muted,#5f6675)}'+
'#dm_pan select,#dm_pan textarea{width:100%;padding:10px;border:1px solid #c6ccd6;font:16px "Source Sans 3",sans-serif;margin-bottom:8px}#dm_pan textarea{min-height:120px}'+
'#dm_pan .r{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#dm_pan .r button{padding:11px 14px;font:700 15px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:var(--navy,#14233c);color:#fff;cursor:pointer}#dm_pan .r button.o{background:#fff;color:var(--navy,#14233c)}'+
'#dm_ok{font-size:14.5px;font-weight:600;margin-top:8px}#dm_ok.ok{color:var(--green,#1f8a4c)}#dm_ok.bad{color:var(--brick,#b23a2b)}#dm_pan label.e{font-size:13px;color:var(--muted,#5f6675);display:flex;gap:6px;align-items:center;margin:0 0 8px}'+
'#dm_top{border:1px solid var(--line,#dfe3ea);border-left:4px solid var(--brick,#b23a2b);background:#fff;margin:10px 0 16px;padding:12px 14px}#dm_top h3{margin:0;font:800 18px "Libre Franklin",Arial,sans-serif}#dm_top>p{margin:2px 0 0;font-size:14.5px}#dm_top h4{margin:14px 0 0;font:800 12px "Libre Franklin",Arial,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:var(--muted,#5f6675)}'+
'#dm_top ul{list-style:none;margin:0;padding:0}#dm_top li{border-top:1px solid #eef0f4;padding:9px 0;font-size:15px;overflow-wrap:anywhere}#dm_top li .m{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;font-size:13.5px;color:var(--muted,#5f6675)}#dm_top li .m b{color:var(--navy,#14233c);font-size:14px}#dm_top li .e{font-weight:700;color:#7a5410}#dm_top li p{margin:3px 0 0}#dm_top summary{cursor:pointer;font-size:13.5px;color:var(--navy,#14233c);padding:6px 0}#dm_top .err{color:var(--brick,#b23a2b);font-weight:600}'+
'.dmt{width:100%;border-collapse:collapse;font-size:14px;margin-top:8px}.dmt th,.dmt td{text-align:left;padding:7px 6px;border-bottom:1px solid var(--line,#dfe3ea);vertical-align:top}.dmt th{font:700 12px "Libre Franklin",Arial,sans-serif;text-transform:uppercase;letter-spacing:.04em;color:var(--muted,#5f6675)}'+
'.dmt .num{text-align:right;white-space:nowrap}.dmtot{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.dmtot div{background:#f7f8fa;border:1px solid var(--line,#dfe3ea);padding:10px}.dmtot b{display:block;font:800 20px "Libre Franklin",Arial,sans-serif}.dmtot span{font-size:12.5px;color:var(--muted,#5f6675)}'+
'#c_dem{min-width:0}.dmscroll{overflow-x:auto;max-width:100%}.dmf{display:flex;gap:8px;flex-wrap:wrap}.dmf button{min-height:38px;padding:0 12px;border:1px solid #c6ccd6;background:#fff;color:#222;font:600 14px "Source Sans 3",sans-serif;cursor:pointer}.dmf button.on{background:var(--navy,#14233c);border-color:var(--navy,#14233c);color:#fff}.dmt tr.dmvise td{background:#fff6da}#dm_list .dmt td:nth-child(-n+2){white-space:nowrap}#dm_list .dmt td.dmet textarea{width:100%;min-width:130px}.dmt td{word-break:break-word}@media(max-width:700px){#dm_list .dmt td.dmaq::before{content:"Attend : ";font-weight:700}#dm_list .dmscroll{overflow:visible}#dm_list .dmt,#dm_list .dmt tbody,#dm_list .dmt tr,#dm_list .dmt td{display:block;width:auto}#dm_list .dmt tr:first-child{display:none}#dm_list .dmt tr{border:1px solid var(--line,#dfe3ea);margin:0 0 10px;padding:6px 10px;background:#fff}#dm_list .dmt td{border:0;padding:3px 0;white-space:normal!important}#dm_list .dmt td:nth-child(1)::before{content:"Demande n° ";font-weight:700}#dm_list .dmt td:nth-child(2)::before{content:"Le ";color:#5b6577}#dm_list .dmt td:nth-child(3)::before{content:"Par ";color:#5b6577}#dm_list .dmt td:nth-child(4)::before{content:"Écran : ";color:#5b6577}#dm_list .dmt td:nth-child(5){font-weight:600;font-size:15px}#dm_list .dmt td:nth-child(6){background:#f7f8fa;padding:6px 8px;margin:4px 0}#dm_list .dmt td:nth-child(6)::before{content:"Échéance : ";font-weight:700}.dmtot{grid-template-columns:1fr}#dm_btn{right:58px;bottom:12px;padding:11px 13px;font-size:14px}}';

function ecran(){var c=window.ESPNAV&&ESPNAV.courant&&ESPNAV.courant();var a=document.querySelector(".nv .r1 a.on"),b=document.querySelector(".nv .r2 a.on");
  return "Espace privé"+(a?" › "+a.textContent.replace(/\s*\d+$/,"").trim():"")+(b?" › "+b.textContent.trim():"");}
function bouton(admin){
  if($("dm_btn"))return;
  document.body.insertAdjacentHTML("beforeend",'<button id="dm_btn" type="button">✎ Demander une modification</button>'+
    '<div id="dm_pan" hidden role="dialog" aria-label="Demander une modification"><h3>Demander une modification</h3><p>Décrivez ce que vous voulez changer, ajouter ou retirer. La modification est préparée, testée, puis vous la validez avant publication.</p>'+
    '<select id="dm_page"></select><textarea id="dm_txt" placeholder="Ex. : sur la page d’accueil de l’ACRB, remplacer le numéro de téléphone par … / ajouter une colonne « payé le » dans les cotisations …"></textarea>'+
    (admin?'<label class="e"><input type="checkbox" id="dm_essai"> Demande d’essai (non attribuée dans les coûts)</label>':'')+
    '<div class="r"><button type="button" id="dm_go">Envoyer la demande</button><button type="button" class="o" id="dm_x">Fermer</button></div><div id="dm_ok"></div></div>');
  $("dm_btn").onclick=function(){var s=$("dm_page"),e=ecran();s.innerHTML=[e,"Site de l’ACRB (association)","Shopping Brabant (annuaire)","Fiche commerçant (inscription)","Guide du quartier Nord","Quartier Nord (site d’information)","Espace commerçant","Toute la plateforme / autre"].map(function(x){return '<option>'+esc(x)+'</option>';}).join("");
    $("dm_pan").hidden=false;$("dm_btn").hidden=true;$("dm_ok").textContent="";$("dm_txt").focus();};
  $("dm_x").onclick=function(){$("dm_pan").hidden=true;$("dm_btn").hidden=false;};
  $("dm_ok").addEventListener("click",function(e){if(e.target.closest("a")){$("dm_pan").hidden=true;$("dm_btn").hidden=false;}});
  $("dm_go").onclick=function(){var b=this,t=$("dm_txt").value.trim(),ok=$("dm_ok");if(t.length<5){ok.className="bad";ok.textContent="Décrivez la modification souhaitée.";return;}
    b.disabled=true;b.textContent="Envoi…";ok.className="";ok.textContent="";
    sb.rpc("acrb_demande_creer",{p_page:$("dm_page").value,p_texte:t,p_essai:!!($("dm_essai")&&$("dm_essai").checked)}).then(function(x){b.disabled=false;b.textContent="Envoyer la demande";
      if(x.error){ok.className="bad";ok.textContent="Non envoyée : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);return;}
      ok.className="ok";ok.innerHTML="✓ Demande n°"+x.data+" envoyée à "+new Date().toLocaleTimeString("fr-BE",{hour:"2-digit",minute:"2-digit"})+'. Suivi : <a href="#/association/demandes">Association › Demandes et coûts</a>.';$("dm_txt").value="";charger();});};
}
function nommer(em){var ok=$("dm_nom_ok");ok.className="dmok";ok.textContent="…";
  sb.rpc("acrb_mainteneur_nommer",{p_email:em}).then(function(x){if(x.error){ok.className="dmok bad";ok.textContent="Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);return;}charger();setTimeout(function(){var o=$("dm_nom_ok");if(o)o.textContent=em?"✓ "+em+" est nommé(e)":"✓ Responsable retiré";},400);});}
var ET2={nouvelle:"Reçue",verification:"En vérification",non_reproduite:"Non reproduite",confirmee:"Confirmée, correction en cours",corrigee:"Corrigée et en ligne",a_valider:"Corrigée, à valider",refusee:"Écartée"};
function pl(n,un){return n+" "+un+(n>1?"s":"");}
function recents(a,b){return a.le<b.le?1:a.le>b.le?-1:0;}
function ligne(x){var t=String(x.texte||""),long=t.length>220;
  return '<li data-at="'+x.k+'-'+esc(x.id)+'"><div class="m"><b>'+esc(x.titre)+'</b><span>'+esc(dt(x.le))+'</span><span class="e">'+esc(x.etat)+'</span></div>'+
    '<p>'+esc(long?t.slice(0,200).replace(/\s+\S*$/,"")+"…":t)+'</p>'+(long?'<details><summary data-aide="Affiche le texte en entier.">Lire en entier</summary><p>'+esc(t).replace(/\n/g,"<br>")+'</p></details>':'')+
    (x.lien?'<a href="'+x.lien+'" data-aide="Ouvre la rubrique « Signalements » pour répondre à celui-ci.">Traiter →</a>':'')+'</li>';}
/* demande 158 : la liste se relit sans déplacer ce que la personne lit */
function garder(f){if(window.ESPNAV&&ESPNAV.garder)ESPNAV.garder(f);else f();}
function aTraiter(){garder(dessinerATraiter);}
function dessinerATraiter(){
  var z=$("dm_top");if(!z)return;
  var pb=Object.keys(AT.pb).map(function(k){return AT.pb[k];}),lu=AT.d!==null&&AT.e!==null&&(!peutFiches||AT.f!==null);
  if(!lu&&!pb.length){z.innerHTML='<h3>À traiter</h3><p class="soon">Chargement…</p>';return;}
  var sig=(AT.e||[]).concat(AT.f||[]).sort(recents),dem=(AT.d||[]).slice().sort(recents),tot=sig.length+dem.length;
  var detail=pl(sig.length,"signalement")+" et "+pl(dem.length,"demande")+" de modification";
  z.innerHTML='<h3>À traiter'+(lu&&!pb.length?' ('+tot+')':'')+'</h3>'+pb.map(function(m){return '<p class="err">'+esc(m)+'</p>';}).join("")+
    (tot?'<p>'+detail+(pb.length?" (compte incomplet)":"")+'.</p>':(pb.length?'':'<p>Rien à traiter : aucun signalement ni aucune demande en attente.</p>'))+
    (sig.length?'<h4>Signalements</h4><ul>'+sig.map(ligne).join("")+'</ul>':'')+(dem.length?'<h4>Demandes de modification</h4><ul>'+dem.map(ligne).join("")+'</ul>':'');
  if(!window.ESPNAV||(!lu&&!pb.length))return;
  if(ESPNAV.badge)ESPNAV.badge("c_dem",tot);
  if(ESPNAV.info)ESPNAV.info("c_dem",pb.length?"Liste incomplète : ouvrez pour voir":tot?pl(sig.length,"signalement")+" · "+pl(dem.length,"demande"):"Rien à traiter",pb.length>0);
}
function aFaireAccueil(lo,jr){
  if(!window.ESPNAV||!ESPNAV.aFaire)return;
  var sig=(AT.e||[]).length+(AT.f||[]).length,dem=(AT.d||[]).length,L=[];
  if(sig+dem)L.push({p:1,n:sig?"r":"w",t:"À traiter : "+pl(sig,"signalement")+" et "+pl(dem,"demande")+" de modification",h:"#/association/demandes"});
  ESPNAV.aFaire("demandes",L.concat(lo.slice(0,3).map(function(d){return {n:jr(d.echeance_calc)<0?"r":"w",t:"Demande n° "+d.id+" : "+String(d.texte||"").replace(/\s+/g," ").slice(0,70)+(String(d.texte||"").length>70?"…":""),d:String(d.echeance_calc).slice(0,10),h:"#/association/demandes"};})));
}
var OUVERTES=[],JR=null;
function majAccueil(){aTraiter();if(JR)try{aFaireAccueil(OUVERTES,JR);}catch(e){}}
function charger(){
  if(!$("dm_list"))return;
  if(peutFiches)sb.rpc("acrb_signalements_liste",{p_etat:null}).then(function(x){
    if(x.error){AT.pb.f="Signalements des fiches non lus : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);AT.f=AT.f||[];}else{delete AT.pb.f;var l=(x.data&&x.data.lignes)||[];
      AT.f=l.filter(function(s){return s.etat==="nouveau";}).map(function(s){return {k:"fiche",id:s.id,titre:"Fiche « "+(s.enseigne||"Commerce sans nom")+" »",le:s.cree_le||"",etat:"À traiter",texte:[s.motif,s.commentaire].filter(Boolean).join(" : "),lien:"#/commercants/signalements"};});}
    majAccueil();});
  sb.rpc("acrb_demandes_liste").then(function(x){if(x.error){$("dm_list").innerHTML='<p class="soon">'+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))+'</p>';AT.pb.d="Demandes non lues : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);AT.d=[];majAccueil();return;}
    delete AT.pb.d;AT.d=((x.data&&x.data.demandes)||[]).filter(function(d){return d.statut==="nouvelle"||d.statut==="en_cours";}).map(function(d){return {k:"demande",id:d.id,titre:"Demande n° "+d.id+(d.essai?" (essai)":""),le:d.cree_le||"",etat:ST[d.statut],texte:d.texte};});
    var D=x.data||{},l=D.demandes||[],tr=D.peut_traiter;
    // INV-003 (27/11) : chaque demande ouverte porte son échéance et son coût ; les ouvertes d'abord, la plus urgente en tête.
    var ouv=function(d){return d.statut!=="faite"&&d.statut!=="refusee";},auj=new Date().toISOString().slice(0,10),jr=function(e){return Math.round((new Date(e+"T12:00:00")-new Date(auj+"T12:00:00"))/864e5);};
    var eu=function(n){return (+n||0).toFixed(2).replace(".",",")+" €";},us=function(n){return (+n||0).toFixed(2).replace(".",",")+" $";},fd=function(e){var p=String(e).slice(0,10).split("-");return p[2]+"/"+p[1]+"/"+p[0];};
    l=l.slice().sort(function(a,b){var oa=ouv(a)?0:1,ob=ouv(b)?0:1;if(oa!==ob)return oa-ob;if(oa===0)return a.echeance_calc<b.echeance_calc?-1:a.echeance_calc>b.echeance_calc?1:0;return a.cree_le<b.cree_le?1:-1;});
    var lo=l.filter(ouv),ret=lo.filter(function(d){return d.echeance_calc&&jr(d.echeance_calc)<0;}).length,teur=lo.reduce(function(t,d){return t+(+d.cout_eur||0);},0),tusd=lo.reduce(function(t,d){return t+(+d.cout_usd||0);},0);
    OUVERTES=lo;JR=jr;majAccueil();
    var cout=function(d){var p=[];if(+d.cout_eur)p.push(eu(d.cout_eur));if(+d.cout_usd)p.push('IA '+us(d.cout_usd));return p.length?'Coût : '+p.join(' + '):'';};
    var ech=function(d){if(!ouv(d)){return cout(d)?'<span class="soon">'+cout(d)+'</span>':'';}var j=jr(d.echeance_calc),c=j<0?'#9b1c1c':j<=3?'#8a5f14':'#34405a';
      return '<b style="color:'+c+'">'+fd(d.echeance_calc)+'</b><br><span style="color:'+c+';font-weight:600">'+(j<0?'dépassée de '+(-j)+' j':j===0?'aujourd\u2019hui':'dans '+j+' j')+'</span>'+(d.echeance_fixee?'':'<br><span class="soon">objectif : 7 jours</span>')+(cout(d)?'<br>'+cout(d):'')+(tr?'<br><input type="date" data-dmech="'+d.id+'" value="'+esc(String(d.echeance_calc).slice(0,10))+'" aria-label="Échéance de la demande '+d.id+'" data-aide="Fixe la date limite de cette demande ; elle remonte en tête quand elle approche."><span class="dmok" id="dm_eok_'+d.id+'" role="status"></span>':'');};
    var h='<div class="dmresp"><b>Responsable des mises à jour :</b> '+(D.mainteneur?esc(D.mainteneur):'<i>personne pour l\u2019instant</i>')+
      (D.peut_nommer?'<form id="dm_nom" class="dmnom"><input type="email" id="dm_nom_em" placeholder="Adresse Google de la personne choisie" value="'+esc(D.mainteneur||"")+'"><button type="submit">Nommer</button>'+(D.mainteneur?'<button type="button" class="o" id="dm_nom_x">Retirer</button>':'')+'<span id="dm_nom_ok" class="dmok"></span></form><p class="soon">Cette personne voit toutes les demandes, les fait avancer (en cours, à valider, faite, refusée) et répond au demandeur. Elle se connecte avec cette adresse Google ; aucun autre accès ne lui est donné.</p>':'')+'</div>';
    h+='<p style="font-weight:700;margin:10px 0">'+(lo.length?lo.length+' demande'+(lo.length>1?'s':'')+' ouverte'+(lo.length>1?'s':'')+(ret?' · <span style="color:#9b1c1c">'+ret+' en retard</span>':'')+(lo[0]?' · prochaine échéance le '+fd(lo[0].echeance_calc):'')+(teur||tusd?' · '+cout({cout_eur:teur,cout_usd:tusd}).replace('Coût :','coût engagé'):''):'Aucune demande ouverte')+'</p>';
    var avecAQ=l.some(function(d){return "attend_qui" in d;}),pourK=l.filter(function(d){return ouv(d)&&d.attend_qui==="karim";}),vus=avecAQ&&filtre==="karim"?pourK:l;
    if(avecAQ)h+='<div class="dmf" role="group" aria-label="Filtrer les demandes"><button type="button" data-dmf=""'+(filtre?'':' class="on"')+' aria-pressed="'+!filtre+'" data-aide="Montre toutes les demandes.">Toutes ('+l.length+')</button><button type="button" data-dmf="karim"'+(filtre?' class="on"':'')+' aria-pressed="'+!!filtre+'" data-aide="Ne montre que les demandes ouvertes qui attendent une réponse de Karim.">Attend Karim ('+pourK.length+')</button></div>';
    var aq=function(d){if(!avecAQ)return "";var c;if(peutAttente&&ouv(d))c='<select data-dmaq="'+d.id+'" aria-label="Qui la demande '+d.id+' attend-elle ?" data-aide="Dit qui doit agir pour que cette demande avance."><option value="">—</option>'+Object.keys(AQ).map(function(k){return '<option value="'+k+'"'+(k===d.attend_qui?' selected':'')+'>'+AQ[k]+'</option>';}).join("")+'</select><span class="dmok" id="dm_aok_'+d.id+'" role="status"></span>';else c=ouv(d)?esc(AQ[d.attend_qui]||"—"):"—";return '<td class="dmaq">'+c+'</td>';};
    h+=!vus.length&&l.length?'<p class="soon">Aucune demande n\u2019attend Karim.</p>':l.length?'<div class="dmscroll"><table class="dmt"><tr><th>N°</th><th>Date</th><th>Demandeur</th><th>Écran</th><th>Demande</th><th>Échéance et coût</th>'+(avecAQ?'<th>Attend qui</th>':'')+'<th>État</th></tr>'+vus.map(function(d){
      var etat=tr?'<select data-dmst="'+d.id+'">'+Object.keys(ST).map(function(k){return '<option value="'+k+'"'+(k===d.statut?' selected':'')+'>'+ST[k]+'</option>';}).join("")+'</select><textarea data-dmrep="'+d.id+'" rows="2" placeholder="Réponse au demandeur">'+esc(d.reponse||"")+'</textarea><button type="button" data-dmgo="'+d.id+'">Enregistrer</button><span class="dmok" id="dm_ok_'+d.id+'"></span>':esc(ST[d.statut]||d.statut)+(d.reponse?'<br><i>'+esc(d.reponse)+'</i>':'');
      return '<tr id="dm_r'+d.id+'"><td>'+d.id+(d.essai?' <span class="st">essai</span>':'')+'</td><td>'+esc(dt(d.cree_le))+'</td><td>'+esc(d.auteur_nom||d.auteur_email)+'</td><td>'+esc(d.page||"")+'</td><td>'+esc(d.texte).replace(/\n/g,"<br>")+'</td><td style="white-space:nowrap;font-size:13px">'+ech(d)+'</td>'+aq(d)+'<td class="dmet">'+etat+'</td></tr>';}).join("")+'</table></div>':'<p class="soon">Aucune demande pour l\u2019instant. Le bouton rouge « ✎ Demander une modification », en bas à droite de chaque écran, en crée une.</p>';
    garder(function(){$("dm_list").innerHTML=h;});
    $("dm_list").querySelectorAll("[data-dmf]").forEach(function(b){b.onclick=function(){filtre=b.getAttribute("data-dmf");charger();};});
    $("dm_list").querySelectorAll("[data-dmaq]").forEach(function(s){s.onchange=function(){var id=+s.getAttribute("data-dmaq"),ok=$("dm_aok_"+id),d=l.filter(function(z){return +z.id===id;})[0]||{};ok.className="dmok";ok.textContent="…";
      sb.rpc("acrb_modif_attente",{p_id:id,p_attend_qui:s.value||null,p_echeance:d.echeance||null}).then(function(y){ok.className="dmok"+(y.error?" bad":"");ok.textContent=y.error?"Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(y.error):y.error.message):"✓ Enregistré";if(!y.error)setTimeout(charger,1200);});};});
    viser();
    var f=$("dm_nom");if(f){f.onsubmit=function(e){e.preventDefault();nommer($("dm_nom_em").value);};var xr=$("dm_nom_x");if(xr)xr.onclick=function(){if(window.confirm("Retirer le responsable des mises à jour ?"))nommer("");};}
    $("dm_list").querySelectorAll("[data-dmech]").forEach(function(i){i.onchange=function(){var id=i.dataset.dmech,ok=$("dm_eok_"+id);ok.className="dmok";ok.textContent="…";
      sb.rpc("acrb_modif_echeance",{p_id:+id,p_date:i.value}).then(function(y){ok.className="dmok"+(y.error?" bad":"");ok.textContent=y.error?"Non enregistrée : "+(self.ACRB_DS?ACRB_DS.h(y.error):y.error.message):"✓ Échéance enregistrée";if(!y.error)setTimeout(charger,1500);});};});
    $("dm_list").querySelectorAll("[data-dmgo]").forEach(function(b){b.onclick=function(){var id=b.dataset.dmgo,ok=$("dm_ok_"+id);b.disabled=true;b.textContent="…";
      sb.rpc("acrb_modif_traiter",{p_id:+id,p_statut:document.querySelector('[data-dmst="'+id+'"]').value,p_reponse:document.querySelector('[data-dmrep="'+id+'"]').value}).then(function(y){b.disabled=false;b.textContent="Enregistrer";
        ok.className="dmok"+(y.error?" bad":"");ok.textContent=y.error?"Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(y.error):y.error.message):"✓ Enregistré à "+new Date().toLocaleTimeString("fr-BE",{hour:"2-digit",minute:"2-digit"});if(!y.error)setTimeout(charger,1500);});};});
  });
  if($("dm_err"))sb.rpc("acrb_erreurs_liste").then(function(x){if(x.error){$("dm_err").innerHTML='<p class="soon">'+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))+'</p>';AT.pb.e="Erreurs signalées non lues : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);AT.e=[];majAccueil();return;}var l=x.data||[];
    delete AT.pb.e;AT.e=l.filter(function(e){return e.etat!=="corrigee"&&e.etat!=="refusee";}).map(function(e){return {k:"erreur",id:e.id,titre:"Signalement n° "+e.id,le:e.cree_le||"",etat:ET2[e.etat]||e.etat,texte:e.texte};});majAccueil();
    $("dm_err").innerHTML=l.length?'<div class="dmscroll"><table class="dmt"><tr><th>N°</th><th>Date</th><th>Par</th><th>Page</th><th>Erreur</th><th>État</th></tr>'+l.map(function(e){
      return '<tr><td>'+e.id+'</td><td>'+esc(dt(e.cree_le))+'</td><td>'+esc(e.qui)+'</td><td>'+esc(String(e.url||"").replace(/^https?:\/\/[^/]+/,""))+(e.largeur?'<br><span class="soon">écran '+esc(e.largeur)+' px</span>':'')+'</td><td>'+esc(e.texte).replace(/\n/g,"<br>")+'</td><td>'+esc(ET2[e.etat]||e.etat)+(e.reponse?'<br><span class="soon">'+esc(e.reponse)+'</span>':'')+(e.faute?'<br><span class="soon">Faute : '+esc(e.faute)+'</span>':'')+'</td></tr>';}).join("")+'</table></div>':'<p class="soon">Aucune erreur signalée pour l\u2019instant.</p>';});
  if(!peutCouts){$("dm_couts").innerHTML='<p class="soon">Le registre des coûts est lu par le conseil.</p>';return;}
  sb.rpc("acrb_couts_liste").then(function(x){if(x.error){$("dm_couts").innerHTML='<p class="soon">'+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))+'</p>';return;}var d=x.data||{},t=d.totaux||{},l=d.lignes||[];
    $("dm_couts").innerHTML='<div class="dmtot">'+(+t.decaisse_eur?'<div><b>'+n(t.decaisse_eur,2)+' €</b><span>Décaissé réel</span></div>':'')+(+t.equivalent_api_usd?'<div><b>'+n(t.equivalent_api_usd,2)+' $</b><span>Équivalent au tarif API (valeur de remplacement, pas une dépense)</span></div>':'')+'<div><b>'+n(t.heures,1)+' h</b><span>Heures bénévoles (non valorisées tant qu’aucun taux n’est voté)</span></div></div>'+
      '<p class="soon">Ces trois colonnes ne s’additionnent jamais. Chaque ligne dit si elle est mesurée, estimée ou conventionnelle. Registre en ajout seul : une erreur se corrige par une contre-écriture.</p>'+
      '<div class="dmscroll"><table class="dmt"><tr><th>Date</th><th>Demandeur</th><th>Nature</th><th class="num">Décaissé</th><th class="num">Équiv. API</th><th class="num">Heures</th><th>Type</th></tr>'+
      l.map(function(c){return '<tr><td>'+esc(dt(c.quand))+'</td><td>'+esc(c.demandeur)+(c.paye_par?'<br><span class="soon">payé par '+esc(c.paye_par)+'</span>':'')+'</td><td>'+esc(c.nature)+(c.quantite?'<br><span class="soon">'+esc(c.quantite)+'</span>':'')+(c.tarif?'<br><span class="soon">Tarif : '+esc(c.tarif)+'</span>':'')+(c.preuve?'<br><span class="soon">Preuve : '+esc(c.preuve)+'</span>':'')+'</td><td class="num">'+(c.decaisse_eur==null?'—':n(c.decaisse_eur,2)+' €')+'</td><td class="num">'+(c.equivalent_api_usd==null?'—':n(c.equivalent_api_usd,2)+' $')+'</td><td class="num">'+(c.heures==null?'—':n(c.heures,1))+'</td><td>'+esc(ET[c.etiquette]||c.etiquette)+'</td></tr>';}).join("")+'</table></div>';});
}
/* ouvre la liste sur une demande précise (lien de la carte « Décisions à prendre ») */
function viser(){if(vise===null)return;var tr=$("dm_r"+vise);if(!tr)return;vise=null;setTimeout(function(){tr.classList.add("dmvise");tr.scrollIntoView({block:"center"});},350);}
window.DEMANDES={voir:function(id){vise=id;filtre="";charger();},init:function(_sb,roles){sb=_sb;
  if(!lie){lie=true;var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);}
  peutCouts=roles.some(function(r){return ["admin","ca","tresorier"].indexOf(r)>=0;});
  peutFiches=roles.some(function(r){return ["fondateur","admin","ca"].indexOf(r)>=0;});AT={d:null,e:null,f:null,pb:{}};
  peutAttente=roles.indexOf("admin")>=0||roles.indexOf("fondateur")>=0;
  bouton(roles.indexOf("admin")>=0);aTraiter();charger();},recharger:function(){if(sb)charger();}};
})();
