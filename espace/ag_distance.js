/* Séance de l'assemblée générale : procurations écrites (mode « salle ») et participation à distance (mode « mixte »).
   Décision du fondateur (05/12/2026) : le conseil choisit, pour chaque assemblée, « en salle avec procurations » ou « mixte »
   (salle + participation et vote à distance). Le service est ÉTEINT par défaut : tant qu'il n'est pas activé, la fiche de la
   réunion fonctionne comme avant (présences et procurations saisies à la main).
   Base : bce/ag_distance.sql (tables en ajout seul, fonctions acrb_ag_*). Page du membre : seance.html?t=<jeton>.
   Monté par reunions.js dans la fiche d'une AG : window.AGDIST.monter(conteneur, {sb, r, nat, reporter}). */
(function(){
var C={},minuteur=null,ctx=null,zone=null;
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"],JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
function pd(s){var p=String(s||"").slice(0,10).split("-");return new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));}
function dj(s){if(!s)return "";var d=pd(s);return JOURS[d.getUTCDay()]+" "+d.getUTCDate()+(d.getUTCDate()===1?"er":"")+" "+MOIS[d.getUTCMonth()]+" "+d.getUTCFullYear();}
function dh(s){if(!s)return "";var d=new Date(s);return d.toLocaleDateString("fr-BE")+" à "+d.toLocaleTimeString("fr-BE",{hour:"2-digit",minute:"2-digit"});}
function lien(j){return location.origin+location.pathname.replace(/[^/]*$/,"")+"seance.html?t="+j;}
function rpc(f,a){return ctx.sb.rpc(f,a).then(function(x){if(x.error)throw new Error((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message)||String(x.error));return x.data;});}
function etat(){return C[ctx.r.id]||(C[ctx.r.id]={T:null,liens:null,msg:"",ko:false,q:""});}
function pts(){return ctx.r.points||[];}
/* majorité requise : reprise des règles de reunions.js (statuts art. 14, 15, 17 ; CSA 9:21) */
function regle(p){var N=ctx.nat(ctx.r.type,p.nature);return N;}
function resultat(p,v){var N=regle(p);if(N.m==="info")return null;var po=v.pour,co=v.contre,ab=v.abst,exp=po+co,tot=po+co+ab,ok=false;
  if(!tot)return {ok:false,txt:"aucun vote"};
  if(N.m==="simple")ok=po>co;else if(N.m==="deuxtiers")ok=exp>0&&po*3>=exp*2;else if(N.m==="quatrecinq")ok=exp>0&&po*5>=exp*4;else ok=po*2>tot;
  var lib={simple:"majorité simple des votants (art. 14)",deuxtiers:"deux tiers des voix exprimées (art. 15 ; CSA 9:21)",quatrecinq:"quatre cinquièmes (CSA 9:21)",absolue:"majorité absolue",absolue_sv:"majorité absolue (art. 17)",unanime:"unanimité"}[N.m]||N.m;
  return {ok:ok,txt:(ok?"Adoptée":"Rejetée")+" — "+lib};}
function voixPoint(i){var T=etat().T,x=(T&&T.points||[]).filter(function(z){return z.point===i;})[0];if(!x)return null;
  var s=x.salle||{pour:0,contre:0,abstention:0};return {x:x,dist:{pour:+x.pour,contre:+x.contre,abst:+x.abstention},salle:{pour:+s.pour,contre:+s.contre,abst:+s.abstention,saisie:!!x.salle},
    tot:{pour:+x.pour+(+s.pour),contre:+x.contre+(+s.contre),abst:+x.abstention+(+s.abstention)}};}
function compte(T){var m=T.membres||[],c={eff:m.length,salle:0,dist:0,rep:0};m.forEach(function(x){if(x.etat==="present"){if(x.canal==="salle")c.salle++;else c.dist++;}else if(x.etat==="represente")c.rep++;});c.voix=c.salle+c.dist+c.rep;return c;}

var CSS='.agd .agk{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:8px 0 12px}.agd .agk div{border:1px solid #dfe3ea;border-left:4px solid #14233c;background:#fff;padding:8px 10px}.agd .agk b{display:block;font:800 22px/1.1 "Libre Franklin",Arial,sans-serif;color:#14233c}.agd .agk span{font-size:12.5px;color:#5f6675}.agd .agk .v{border-left-color:#1f8a4c}'+
 '.agd h5{font:800 13px "Libre Franklin",Arial,sans-serif;margin:16px 0 6px;text-transform:uppercase;letter-spacing:.05em;color:#5f6675}.agd .mode{display:grid;grid-template-columns:1fr 1fr;gap:8px}.agd .mode label{display:flex;gap:8px;align-items:flex-start;border:1px solid #c6ccd6;padding:10px;background:#fff;cursor:pointer;font-size:14.5px;min-width:0}.agd .mode label.on{border-color:#14233c;box-shadow:inset 0 0 0 1px #14233c}.agd .mode small{display:block;color:#5f6675;font-size:12.5px}.agd .mode input,.agd .ck input{width:auto;flex:none;margin:4px 0 0;min-width:0}.agd .mode label>span{flex:1;min-width:0;text-align:left}.agd .ck{display:flex!important;grid-template-columns:none}'+
 '.agd .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}.agd .row input[type=url],.agd .row input[type=search],.agd select{flex:1 1 220px;min-width:0;padding:8px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff}.agd .ck{display:flex;gap:8px;align-items:flex-start;font-size:14px;margin:4px 0}'+
 '.agd button{font:700 13px "Libre Franklin",Arial,sans-serif;padding:9px 12px;border:1px solid #14233c;background:#fff;color:#14233c;cursor:pointer;line-height:1.1}.agd button.p{background:#14233c;color:#fff}.agd button.r{border-color:#af4057;color:#af4057}.agd button:disabled{opacity:.5;cursor:default}'+
 '.agd table{width:100%;border-collapse:collapse;font-size:14px;background:#fff}.agd th,.agd td{border-bottom:1px solid #dfe3ea;padding:6px 8px;text-align:left;vertical-align:middle}.agd th{font-size:12px;color:#5f6675;text-transform:uppercase;letter-spacing:.04em}.agd .tw{overflow-x:auto;max-width:100%}'+
 '.agd .pt{border:1px solid #dfe3ea;border-left:4px solid #c6ccd6;background:#fff;padding:10px 12px;margin:8px 0}.agd .pt.ouv{border-left-color:#1f8a4c;background:#f3faf5}.agd .pt .h{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}.agd .pt .h b{font:800 15px "Libre Franklin",Arial,sans-serif}.agd .pt small{color:#5f6675;font-size:12.5px;display:block}'+
 '.agd .vg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:8px;font-size:13.5px}.agd .vg div{background:#f6f7fa;border:1px solid #dfe3ea;padding:6px 8px;min-width:0}.agd .vg b{font:800 18px "Libre Franklin",Arial,sans-serif;display:block}.agd .vg input{width:100%;padding:5px 6px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif}'+
 '.agd .tag{display:inline-block;font:700 10.5px "Libre Franklin",Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:2px 6px;background:#f0f2f6;color:#5f6675;margin-left:6px}.agd .tag.ok{background:#e4f3ea;color:#1f8a4c}.agd .tag.ko{background:#fbe9e6;color:#b23a2b}.agd .tag.s{background:#e8eefc;color:#2b4ea8}'+
 '.agd .msg{font-weight:600;font-size:14px;margin:6px 0;color:#1f8a4c}.agd .msg.ko{color:#b23a2b}.agd .note{font-size:13px;color:#5f6675;margin:6px 0}.agd .res{margin-top:6px;font-weight:700;font-size:14px}.agd .res.ok{color:#1f8a4c}.agd .res.ko{color:#b23a2b}'+
 '.agd .q{border-left:3px solid #2b4ea8;padding:4px 10px;margin:6px 0;background:#fff;font-size:14px}.agd .q i{display:block;font-style:normal;color:#5f6675;font-size:12.5px}.agd details{margin:6px 0}.agd summary{cursor:pointer;font-weight:700;font-size:14px}'+
 '.agd [hidden]{display:none!important}'+
 '@media(max-width:700px){.agd .mode{grid-template-columns:1fr}.agd .vg{grid-template-columns:repeat(2,minmax(0,1fr))}}';

function rendre(){if(!zone||!document.body.contains(zone))return arreter();var S=etat(),T=S.T,r=ctx.r,ro=r.statut==="pv_signe"||r.statut==="annulee",dis=ro?" disabled":"";
  if(!T){zone.innerHTML='<p class="note">Chargement de la séance…</p>';return;}
  var g=T.reglage||{},on=!!g.actif,mx=g.mode==="mixte",h='<div class="agd">';
  h+='<p class="note">Le conseil choisit pour cette assemblée comment les membres empêchés participent. Tant que le service n’est pas activé, rien ne change : présences et procurations se saisissent à la main dans la section 2.</p>';
  h+='<label class="ck"><input type="checkbox" id="agd_on"'+(on?" checked":"")+dis+'> Activer le service de séance pour cette assemblée</label>';
  h+='<div class="mode" style="margin-top:8px"><label class="'+(!mx?"on":"")+'"><input type="radio" name="agd_mode" value="salle"'+(!mx?" checked":"")+dis+'><span><b>En salle avec procurations</b><small>Les membres viennent sur place ; un membre empêché donne procuration à un autre membre effectif (deux au plus par mandataire, statuts, art. 13).</small></span></label>'+
     '<label class="'+(mx?"on":"")+'"><input type="radio" name="agd_mode" value="mixte"'+(mx?" checked":"")+dis+'><span><b>Mixte : salle et distance</b><small>Le bureau siège sur place ; les membres peuvent aussi suivre la séance, poser leurs questions et voter à distance par leur lien personnel (CSA, art. 9:16/1).</small></span></label></div>';
  h+='<div class="row"'+(mx?"":" hidden")+' id="agd_vz"><input type="url" id="agd_visio" placeholder="Lien de la visioconférence (https://…), n’importe quel fournisseur" value="'+esc(g.lien_visio||"")+'"'+dis+'></div>';
  h+='<label class="ck"><input type="checkbox" id="agd_sec"'+(g.secret_personnes!==false?" checked":"")+dis+'> Vote secret pour les points qui touchent des personnes (élection, confirmation, révocation, exclusion)</label>';
  h+='<label class="ck"><input type="checkbox" id="agd_pel"'+(g.procurations_en_ligne!==false?" checked":"")+dis+'> Les membres peuvent donner procuration par leur lien personnel</label>';
  h+='<div class="row"><button type="button" class="p" data-a="regler" data-aide="Enregistre le choix du conseil pour cette assemblée : service activé ou non, mode salle ou mixte, lien de visioconférence et vote secret."'+dis+'>Enregistrer le choix du conseil</button></div>';
  if(S.msg)h+='<p class="msg'+(S.ko?" ko":"")+'" role="status">'+esc(S.msg)+'</p>';
  if(!on){h+='</div>';zone.innerHTML=h;return;}
  var c=compte(T);
  h+='<div class="agk"><div><b>'+c.eff+'</b><span>membres effectifs</span></div><div><b>'+c.salle+'</b><span>présents en salle</span></div>'+(mx?'<div><b>'+c.dist+'</b><span>présents à distance</span></div>':'')+'<div><b>'+c.rep+'</b><span>représentés par procuration</span></div><div class="v"><b>'+c.voix+'</b><span>voix (présents et représentés)</span></div><div><b>'+(T.identifies||0)+' / '+(T.liens||0)+'</b><span>liens personnels utilisés</span></div></div>';
  h+='<p class="note">Aucun quorum n’est exigé pour les décisions ordinaires (statuts, art. 14). Les points qui modifient les statuts exigent les deux tiers des membres présents ou représentés (CSA, art. 9:21) : '+(c.eff?(c.voix*3>=c.eff*2?"atteint ("+c.voix+" sur "+c.eff+").":"non atteint ("+c.voix+" sur "+c.eff+", il en faut "+Math.ceil(c.eff*2/3)+")."):"registre vide.")+'</p>';
  /* procurations */
  var P=T.procurations||[],par={};P.forEach(function(p){par[p.mandataire_id]=(par[p.mandataire_id]||0)+1;});
  h+='<h5>Procurations ('+P.length+')</h5><div class="tw"><table><thead><tr><th>Mandant</th><th>Mandataire</th><th>Reçue</th><th></th></tr></thead><tbody>'+(P.length?P.map(function(p){return '<tr><td>'+esc(p.mandant)+'</td><td>'+esc(p.mandataire)+' <span class="tag'+(par[p.mandataire_id]>=2?" ko":"")+'">'+par[p.mandataire_id]+' / 2</span></td><td>'+(p.source==="lien"?"en ligne":"papier")+' · '+esc(dh(p.le))+'</td><td style="white-space:nowrap"><button type="button" data-a="pdf" data-id="'+p.id+'" data-aide="Prépare le PDF de cette procuration aux couleurs de l’association, à signer et à joindre au procès-verbal.">PDF</button> '+(ro?'':'<button type="button" class="r" data-a="retirer" data-id="'+p.id+'" data-aide="Retire cette procuration (le retrait est tracé, rien n’est effacé).">Retirer</button>')+'</td></tr>';}).join(""):'<tr><td colspan="4" class="note">Aucune procuration enregistrée.</td></tr>')+'</tbody></table></div>';
  if(!ro){var M=(T.membres||[]),opts=function(){return '<option value="">—</option>'+M.map(function(m){return '<option value="'+m.id+'">'+esc(m.nom)+(par[m.id]?" ("+par[m.id]+" / 2)":"")+'</option>';}).join("");};
    h+='<div class="row"><select id="agd_mand" aria-label="Mandant">'+opts()+'</select><select id="agd_mtr" aria-label="Mandataire">'+opts()+'</select><button type="button" data-a="proc" data-aide="Enregistre une procuration remise sur papier. Elle est refusée si le mandataire en porte déjà deux (statuts, art. 13) ou en cas de procuration en cascade.">Enregistrer la procuration</button></div>';}
  h+='<div id="agd_pdf"></div>';
  /* liens */
  h+='<h5>Liens personnels</h5><p class="note">Un lien par membre effectif, sans compte à créer. Le membre s’identifie par un code SMS envoyé au numéro du registre, ou par son compte Google si son adresse est celle du registre. Rien n’est envoyé par la plateforme : transmettez les liens par le canal habituel'+(mx?" (la veille de l’assemblée)":" (pour les procurations en ligne)")+'.</p>';
  if(!ro)h+='<div class="row"><button type="button" data-a="liens" data-aide="Crée le lien personnel de chaque membre effectif qui n’en a pas encore et affiche la liste à transmettre. Aucun message n’est envoyé.">Préparer les liens personnels</button></div>';
  if(S.liens)h+='<details'+(S.liens.length<12?" open":"")+'><summary>'+S.liens.length+' lien'+(S.liens.length>1?"s":"")+' prêt'+(S.liens.length>1?"s":"")+'</summary><div class="tw"><table><tbody>'+S.liens.map(function(l){var u=lien(l.jeton),t="Bonjour "+l.nom+", voici votre lien personnel pour l’assemblée générale de l’ACRB du "+dj(r.date_reunion)+" ("+r.numero+") : "+u+" . Ne le transmettez pas.";
     return '<tr><td>'+esc(l.nom)+(l.identifie?' <span class="tag ok">utilisé</span>':'')+'</td><td style="white-space:nowrap"><button type="button" data-a="copier" data-u="'+esc(u)+'" data-aide="Copie le lien personnel de ce membre pour le lui transmettre.">Copier</button> <a class="tag" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(t)+'" data-aide="Ouvre WhatsApp avec le message prêt ; c’est vous qui l’envoyez.">WhatsApp</a></td></tr>';}).join("")+'</tbody></table></div></details>';
  /* présences en salle */
  h+='<h5>Présences en salle</h5><div class="row"><input type="search" id="agd_q" placeholder="Rechercher un membre pour l’inscrire présent en salle" value="'+esc(S.q)+'"></div>';
  var q=(S.q||"").trim().toLowerCase(),L=(T.membres||[]).filter(function(m){return q?m.nom.toLowerCase().indexOf(q)>=0:m.etat==="present"&&m.canal==="salle";}).slice(0,15);
  h+='<div class="tw"><table><tbody>'+(L.length?L.map(function(m){var st=m.etat==="present"?(m.canal==="salle"?'<span class="tag ok">en salle</span>':'<span class="tag s">à distance</span>'):m.etat==="represente"?'<span class="tag">représenté par '+esc(m.mandataire)+'</span>':'<span class="tag">absent</span>';
     return '<tr><td>'+esc(m.nom)+' '+st+'</td><td style="text-align:right">'+(ro||m.canal==="distance"?'':m.canal==="salle"?'<button type="button" data-a="sort" data-id="'+m.id+'" data-aide="Note le départ de ce membre : il ne vote plus et ses procurations ne comptent plus.">Départ</button>':'<button type="button" data-a="entre" data-id="'+m.id+'" data-aide="Inscrit ce membre présent en salle : il vote à main levée.">Arrivé en salle</button>')+'</td></tr>';}).join(""):'<tr><td class="note">'+(q?"Aucun membre trouvé.":"Personne n’est encore inscrit en salle.")+'</td></tr>')+'</tbody></table></div>';
  /* points */
  h+='<h5>Points de l’ordre du jour</h5><p class="note">Ouvrez un point pour lancer le vote'+(mx?" : les membres à distance votent sur leur lien, la salle à main levée (saisissez le décompte)":" : saisissez le décompte à main levée")+'. Un seul point est ouvert à la fois. Voix en salle disponibles : <b>'+(T.voix_salle||0)+'</b>.</p>';
  var ouvert=(T.points||[]).some(function(x){return x.ouvert;});
  pts().forEach(function(p,i){var N=regle(p),v=voixPoint(i),o=v&&v.x.ouvert,res=v&&N.m!=="info"?resultat(p,v.tot):null;
    h+='<div class="pt'+(o?" ouv":"")+'"><div class="h"><div><b>'+(i+1)+'. '+esc(p.titre||"(sans intitulé)")+'</b>'+(v&&v.x.secret?'<span class="tag s">vote secret</span>':'')+(o?'<span class="tag ok">vote ouvert</span>':v?'<span class="tag">voté</span>':'')+'<small>'+esc(N.l)+'</small></div>'+
      (ro||N.m==="info"?'':o?'<button type="button" class="p" data-a="fermer" data-i="'+i+'" data-aide="Clôt le vote sur ce point : plus aucun bulletin n’est accepté.">Fermer le vote</button>':'<button type="button" data-a="ouvrir" data-i="'+i+'" data-aide="Ouvre le vote sur ce point : les membres à distance voient le point et votent ; la salle vote à main levée."'+(ouvert?" disabled":"")+'>'+(v?"Rouvrir un vote":"Ouvrir le vote")+'</button>')+'</div>';
    if(v){h+='<div class="vg"><div>À distance<b>'+v.dist.pour+' / '+v.dist.contre+' / '+v.dist.abst+'</b><small>pour / contre / abst. · '+v.x.emargements+' voix</small></div>'+
        '<div>En salle'+(o&&!ro?'<span style="display:flex;gap:4px"><input type="number" min="0" id="agd_sp" value="'+v.salle.pour+'" aria-label="Pour en salle"><input type="number" min="0" id="agd_sc" value="'+v.salle.contre+'" aria-label="Contre en salle"><input type="number" min="0" id="agd_sa" value="'+v.salle.abst+'" aria-label="Abstentions en salle"></span>':'<b>'+v.salle.pour+' / '+v.salle.contre+' / '+v.salle.abst+'</b>')+'<small>'+(v.salle.saisie?"décompte saisi":"pas encore saisi")+'</small></div>'+
        '<div>Total<b>'+v.tot.pour+' / '+v.tot.contre+' / '+v.tot.abst+'</b><small>pour / contre / abstentions</small></div>'+
        '<div>Voix disponibles<b>'+c.voix+'</b><small>présents et représentés</small></div></div>'+
        (o&&!ro?'<div class="row"><button type="button" data-a="salle" data-i="'+i+'" data-aide="Enregistre le décompte à main levée de la salle (procurations des mandataires présents comprises). Il ne peut dépasser les voix en salle.">Enregistrer le décompte de la salle</button></div>':'')+
        (res?'<p class="res '+(res.ok?"ok":"ko")+'">'+esc(res.txt)+(o?" (provisoire, vote en cours)":"")+'</p>':'');}
    h+='</div>';});
  /* questions */
  var Q=T.questions||[];h+='<h5>Questions écrites ('+Q.length+')</h5>'+(Q.length?Q.map(function(x){return '<div class="q">'+esc(x.texte)+'<i>'+esc(x.nom)+' · '+esc(dh(x.le))+(x.point!=null?' · point '+(x.point+1):'')+'</i></div>';}).join(""):'<p class="note">Aucune question reçue.</p>');
  h+='<div class="row" style="margin-top:12px">'+(ro?'':'<button type="button" class="p" data-a="pv" data-aide="Reporte la liste de présence (salle, distance, procurations) et les résultats de chaque point dans la fiche ; vérifiez puis touchez Enregistrer pour générer le procès-verbal.">Reporter dans le procès-verbal</button>')+'<button type="button" data-a="maj" data-aide="Relit l’état de la séance (il se relit aussi tout seul toutes les 5 secondes pendant un vote).">Actualiser</button></div>';
  h+='</div>';
  var f=document.activeElement&&zone.contains(document.activeElement)?document.activeElement.id:null,sel=f&&document.activeElement.selectionStart;
  zone.innerHTML=h;
  if(f&&$i(f)){$i(f).focus();try{if(sel!=null)$i(f).setSelectionRange(sel,sel);}catch(e){}}
  planifier();}
function $i(i){return document.getElementById(i);}
function planifier(){var T=etat().T,o=T&&(T.points||[]).some(function(x){return x.ouvert;});
  if(o&&!minuteur)minuteur=setInterval(function(){if(!zone||!document.body.contains(zone))return arreter();if(document.activeElement&&/^agd_s[pca]$/.test(document.activeElement.id||""))return;charger();},5000);
  if(!o)arreter();}
function arreter(){if(minuteur){clearInterval(minuteur);minuteur=null;}}
function dire(t,ko){var S=etat();S.msg=t;S.ko=!!ko;}
function charger(){var id=ctx.r.id;return rpc("acrb_ag_tableau",{p_reunion:id}).then(function(T){C[id].T=T;if(ctx.r.id===id)rendre();}).catch(function(e){var S=etat();if(!S.T)S.T={reglage:{actif:false}};dire((self.ACRB_DS?ACRB_DS.h(e):e.message),1);rendre();});}
function action(p){return p.then(function(){dire("");return charger();}).catch(function(e){dire((self.ACRB_DS?ACRB_DS.h(e):e.message),1);rendre();});}

/* PDF de procuration (moteur commun doc-acrb.js) */
function libs(){if(window.PDFLib)return Promise.resolve();return new Promise(function(ok,ko){var s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";s.onload=ok;s.onerror=function(){ko(new Error("Moteur PDF indisponible"));};document.head.appendChild(s);});}
function blocsProc(r,p){var A=window.DOCACRB.AS;return [{h:"Procuration"},{p:"Assemblée générale de l'"+A.abr+" du "+dj(r.date_reunion)+" à "+(r.heure||"")+" ("+r.numero+")."},
  {kv:[["Je soussigné(e)",p.mandant],["Qualité","Membre effectif"],["Donne procuration à",p.mandataire],["Qualité","Membre effectif"]]},
  {p:"pour me représenter à cette assemblée, prendre part aux délibérations et voter en mon nom sur tous les points de l'ordre du jour, ainsi que sur tout point ajouté en séance avec l'accord de la majorité."},
  {p:"Ordre du jour :"}].concat((r.points||[]).map(function(x,i){return {li:(i+1)+". "+(x.titre||"")};}),[
  p.source==="lien"?{encadre:"Procuration donnée en ligne le "+dh(p.le)+" par le lien personnel du mandant, après identification, et enregistrée au registre de l'assemblée sous le n° "+p.id+"."}:{p:"Instructions de vote éventuelles : ........................................................................................................"},
  {pi:"Statuts, art. 13 ; CSA, art. 9:15 : un membre effectif peut se faire représenter par un autre membre effectif ; nul ne peut porter plus de deux procurations. La procuration est remise au président de séance et jointe au procès-verbal."},
  {sig:[["Le mandant",p.mandant,"« Bon pour pouvoir »"],["Le mandataire",p.mandataire,"« Bon pour acceptation »"]]},
  {f:"Procuration "+r.numero+" n° "+p.id+" · "+A.abr+" · établie par la plateforme de gestion de l'association."}]);}
function pdf(id){var T=etat().T,p=(T.procurations||[]).filter(function(x){return x.id===id;})[0],z=$i("agd_pdf");if(!p||!z)return;z.innerHTML='<p class="note">Préparation du PDF…</p>';
  libs().then(function(){return window.DOCACRB.pdf(blocsProc(ctx.r,p),"Procuration "+ctx.r.numero+" "+p.mandant,{reference:ctx.r.numero});}).then(function(b){window.__agd_pdf=b;window.DOCACRB.actions(z,b,"Procuration "+ctx.r.numero+" "+p.mandant);})
   .catch(function(e){z.innerHTML='<p class="msg ko">'+esc((self.ACRB_DS?ACRB_DS.h(e):e.message))+'</p>';});}

/* report dans la fiche de la réunion (liste de présence et résultats) : reunions.js génère ensuite le PV */
function reporter(){var T=etat().T,mx=(T.reglage||{}).mode==="mixte";
  ctx.reporter(function(R){R.presences=(T.membres||[]).map(function(m){return {nom:m.nom,qualite:"effectif",statut:m.etat==="present"?"present":m.etat==="represente"?"represente":"absent",distance:m.etat==="present"&&m.canal==="distance",mandataire:m.etat==="represente"?m.mandataire:""};});
    R.membres_effectifs=(T.membres||[]).length;
    (R.points||[]).forEach(function(p,i){var v=voixPoint(i);if(!v||regle(p).m==="info")return;p.mode="vote";p.pour=String(v.tot.pour);p.contre=String(v.tot.contre);p.abst=String(v.tot.abst);
      if(v.x.secret)p.expose=((p.expose||"").replace(/\s*Vote au scrutin secret\.?$/,"")+" Vote au scrutin secret.").trim();});
    R.details=R.details||{};if(mx&&!(R.details.procedure||"").trim())R.details.procedure="Lien personnel transmis à chaque membre ; identification par code SMS au numéro du registre ou par compte Google ; visioconférence ; questions écrites et vote en direct, point par point, sur la plateforme de l'association.";});
  dire("Présences et résultats reportés dans la fiche : vérifiez la section 2 et les points, puis touchez « Enregistrer ».");rendre();}

function clic(e){var b=e.target.closest("button");if(!b||!zone.contains(b))return;e.stopPropagation();var a=b.dataset.a,id=ctx.r.id,S=etat();
  if(a==="regler"){var md=(zone.querySelector('input[name=agd_mode]:checked')||{}).value||"salle";
    return action(rpc("acrb_ag_regler",{p_reunion:id,p_data:{actif:$i("agd_on").checked,mode:md,lien_visio:$i("agd_visio")?$i("agd_visio").value.trim():"",secret_personnes:$i("agd_sec").checked,procurations_en_ligne:$i("agd_pel").checked}}).then(function(){ctx.r.mode=md==="mixte"?"mixte":"presentiel";}));}
  if(a==="proc"){var x=+$i("agd_mand").value,y=+$i("agd_mtr").value;if(!x||!y){dire("Choisissez le mandant et le mandataire.",1);return rendre();}return action(rpc("acrb_ag_procuration_bureau",{p_reunion:id,p_mandant:x,p_mandataire:y}));}
  if(a==="retirer"){if(!window.confirm("Retirer cette procuration ? Le retrait est tracé."))return;return action(rpc("acrb_ag_procuration_retirer_bureau",{p_id:+b.dataset.id,p_motif:"retirée par le bureau"}));}
  if(a==="pdf")return pdf(+b.dataset.id);
  if(a==="liens")return rpc("acrb_ag_liens_preparer",{p_reunion:id}).then(function(d){S.liens=d.liens||[];dire(d.crees+" lien"+(d.crees>1?"s":"")+" créé"+(d.crees>1?"s":"")+", "+S.liens.length+" au total. Rien n’a été envoyé.");return charger();}).catch(function(e){dire((self.ACRB_DS?ACRB_DS.h(e):e.message),1);rendre();});
  if(a==="copier"){var u=b.dataset.u;if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){b.textContent="Copié ✓";},function(){window.prompt("Copiez le lien :",u);});else window.prompt("Copiez le lien :",u);return;}
  if(a==="entre"||a==="sort")return action(rpc("acrb_ag_presence_salle",{p_reunion:id,p_membre:+b.dataset.id,p_evenement:a==="entre"?"arrivee":"depart"}));
  if(a==="ouvrir"||a==="fermer")return action(rpc("acrb_ag_point_basculer",{p_reunion:id,p_point:+b.dataset.i,p_evenement:a==="ouvrir"?"ouvert":"ferme"}));
  if(a==="salle")return action(rpc("acrb_ag_salle_saisir",{p_reunion:id,p_point:+b.dataset.i,p_pour:+($i("agd_sp").value||0),p_contre:+($i("agd_sc").value||0),p_abst:+($i("agd_sa").value||0)}));
  if(a==="pv")return reporter();
  if(a==="maj")return charger();}
function saisie(e){if(!zone.contains(e.target))return;e.stopPropagation();var t=e.target;
  if(t.name==="agd_mode"){zone.querySelectorAll(".mode label").forEach(function(l){l.classList.toggle("on",l.contains(t));});var vz=$i("agd_vz");if(vz)vz.hidden=t.value!=="mixte";}
  if(t.id==="agd_q"&&e.type==="input"){etat().q=t.value;rendre();}}

window.AGDIST={monter:function(el,c){if(!el)return;ctx=c;var neuf=zone!==el;zone=el;
  if(!document.getElementById("agd_css")){var st=document.createElement("style");st.id="agd_css";st.textContent=CSS;document.head.appendChild(st);}
  if(neuf){el.addEventListener("click",clic);el.addEventListener("input",saisie);el.addEventListener("change",saisie);}
  if(etat().T)rendre();else{rendre();charger();}},
  _t:{resultat:resultat,blocsProc:blocsProc,etat:function(){return C;}}};
})();
