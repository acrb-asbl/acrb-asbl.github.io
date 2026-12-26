/* « Fiches à compléter » (demande 143, lot 6) : qui relancer, avec un message prêt à copier.
   AUCUN ENVOI : ni SMS, ni courriel, ni lien wa.me / sms: / mailto:. Seule lecture : acrb_completude() (bce/completude.sql).
   Visible pour admin, fondateur et ca ; la base refuse les autres. Expose window.COMPLETUDE = { init(sb, roles) }. */
(function(){
var sb=null,D=null,onglet="membres",ouvert=null,charge=false,lie=false;
var DROITS=["admin","fondateur","ca"];
var LIB={adresse:"adresse postale",courriel:"adresse e-mail",telephone:"numéro de téléphone",bce:"numéro d’entreprise",logo:"logo",photo:"photo",prix:"prix",horaires:"horaires"};
var DIRE={courriel:"votre adresse e-mail",telephone:"votre numéro de téléphone",bce:"votre numéro d’entreprise (BE…)",logo:"votre logo",photo:"une photo de votre commerce ou de vos articles",prix:"les prix de quelques articles",horaires:"vos horaires d’ouverture"};
var ONG=[["membres","Membres","Les membres du registre à qui il manque un courriel, un téléphone ou un numéro d’entreprise. Les membres effectifs sont en premier."],
  ["commerces","Commerces","Les fiches de commerces sans logo, photo, prix ou horaires."],["guide","Guide","Les adresses du guide du quartier qui n’ont pas encore de coordonnées."]];
var CSS='.cpl_t{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 8px}.cpl_t button,.cpl_b{font:700 14px "Libre Franklin",Arial,sans-serif;min-height:44px;padding:8px 12px;border:1px solid #14233c;background:#fff;color:#14233c;cursor:pointer}.cpl_t button[aria-selected=true],.cpl_b.p{background:#14233c;color:#fff}'+
 '.cpl_rep{margin-top:10px}.cpl_rep summary{cursor:pointer;font-weight:700;min-height:44px;padding:10px 0;color:#14233c}.cpl_ag{padding:9px 11px;background:#fff3d6;border:1px solid #e6c873;font-size:14px;font-weight:600;margin:4px 0}.cpl_l{list-style:none;margin:0;padding:0}.cpl_i{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line,#dfe3ea)}.cpl_q{flex:1 1 220px;min-width:0;overflow-wrap:anywhere}.cpl_q b{display:block}.cpl_q span{display:block;font-size:13.5px;color:#5f6675}'+
 '.cpl_q .cpl_r{color:#8a3326;font-weight:600}.cpl_m{flex:1 1 100%;min-width:0;display:grid;gap:8px;padding:10px;background:#f7f8fa;border:1px solid var(--line,#dfe3ea)}.cpl_m textarea{resize:vertical;width:100%;box-sizing:border-box;min-height:190px;padding:10px;border:1px solid #c6ccd6;font:16px/1.4 "Source Sans 3",sans-serif;background:#fff;color:#222}.cpl_m div{display:flex;flex-wrap:wrap;gap:8px}.cpl_m small{font-size:13px;color:#5f6675;overflow-wrap:anywhere}';
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function liste(a){return a.length<2?a.join(""):a.slice(0,-1).join(", ")+" et "+a[a.length-1];}
function jm(s,moins){var d=new Date(String(s).slice(0,10)+"T12:00:00Z");d.setUTCDate(d.getUTCDate()-(moins||0));return ("0"+d.getUTCDate()).slice(-2)+"/"+("0"+(d.getUTCMonth()+1)).slice(-2);}
/* Signalement 28 : rien n'est dit « manquant » s'il existe déjà chez nous (la base le cherche avant de répondre). */
function val(r){return r.champ==="bce"?String(r.valeur).split(",").map(function(v){return "BE"+v.slice(0,4)+"."+v.slice(4,7)+"."+v.slice(7);}).join(" ou "):r.valeur;}
function dits(a){return (a||[]).map(function(r){return LIB[r.champ]+" "+val(r)+" ("+r.source+")";}).join(" ; ");}
function raison(k,x){
  if(k==="guide")return x.adresse?"Pas de coordonnées : adresse connue, à placer sur la carte.":x.categorie==="urgences"?"Ni adresse ni coordonnées : numéro d’urgence, peut-être sans lieu à visiter.":"Ni adresse ni coordonnées : à vérifier.";
  var t=x.manques.length?"Manque : "+liste(x.manques.map(function(m){return LIB[m]||m;}))+(k==="membres"?" (introuvable dans toutes nos données)":"")+".":"";
  if((x.a_confirmer||[]).length)t+=(t?" ":"")+"À confirmer : "+dits(x.a_confirmer)+".";
  if((x.retrouves||[]).length)t+=" Retrouvé, à reporter au registre : "+dits(x.retrouves)+".";
  if(k==="membres"&&x.injoignable)t+=" Aucune adresse postale non plus : impossible à convoquer.";
  else if(k==="membres"&&x.manques.indexOf("courriel")>=0)t+=" Convocation possible par la poste seulement.";
  return t;}
function message(k,x){
  if(k==="guide")return "Bonjour, peux-tu vérifier une adresse pour le guide du quartier de l’ACRB ?\n\n« "+x.nom+" »"+(x.adresse?" — "+x.adresse:"")+"\n\nIl nous faut "+(x.adresse?"sa position exacte sur la carte":"son adresse exacte, ou la confirmation que ce service n’a pas de lieu à visiter")+(x.source?"\nSource actuelle : "+x.source:"")+"\n\nMerci !";
  var veut=liste(x.manques.map(function(m){return DIRE[m]||m;}));
  var conf=(x.a_confirmer||[]).map(function(r){return (DIRE[r.champ]||r.champ).replace(" (BE…)","")+" est bien "+val(r);});
  var dem=conf.length?"Pouvez-vous nous confirmer que "+liste(conf)+" ?":"";
  if(k==="membres"){var ag=D.ag&&x.qualite==="effectif"?" et de l’assemblée générale du "+jm(D.ag.date):"";
    return "Bonjour "+x.nom+",\n\nIci l’ACRB, l’Association des Commerçants de la Rue de Brabant. Pour la tenue du registre des membres"+ag+", "+(veut?"il nous manque "+veut+".\n\nPouvez-vous nous répondre avec "+(x.manques.length>1?"ces informations":"cette information")+" ?"+(dem?"\n"+dem:""):"une vérification s’impose.\n\n"+dem)+" Merci et bonne journée.";}
  return "Bonjour"+(x.responsable?" "+x.responsable:"")+",\n\nIci l’ACRB. Pour mettre en valeur "+(x.enseigne?"« "+x.enseigne+" »":"votre commerce")+" sur Shopping Brabant, il nous manque "+veut+".\n\nVous pouvez compléter votre fiche dans « Ma boutique » : https://acrb-asbl.github.io/espace/commercant.html\nou nous répondre avec ces éléments. Merci et bonne journée.";}
function titre(k,x){return k==="commerces"?(x.enseigne||"Commerce sans enseigne"):x.nom;}
function sous(k,x){
  if(k==="membres")return [x.qualite==="effectif"?"Membre effectif":"Membre adhérent",x.commerce,x.tel,x.email].filter(Boolean).join(" · ");
  if(k==="commerces")return [x.adresse,x.responsable,x.tel,x.email].filter(Boolean).join(" · ");
  return [x.categorie,x.adresse].filter(Boolean).join(" · ");}
function voie(k,x){
  if(k==="guide")return "Message à envoyer à une personne de l’équipe (jamais au service lui-même).";
  if(x.tel)return "SMS ou WhatsApp au "+x.tel+".";
  if(x.email)return "Pas de téléphone : collez ce texte dans un courriel à "+x.email+".";
  return "Ni téléphone ni courriel : à dire sur place ou à imprimer.";}
function rendre(){
  var z=$("cpl_box");if(!z||!D)return;var L=D[onglet]||[];
  var h=D.ag?'<p class="cpl_ag">Assemblée générale le '+esc(jm(D.ag.date))+' : convocation à envoyer au plus tard le '+esc(jm(D.ag.date,16))+'.</p>':'';
  h+='<div class="cpl_t" role="tablist">'+ONG.map(function(o){return '<button type="button" role="tab" data-cpo="'+o[0]+'" aria-selected="'+(onglet===o[0])+'" data-aide="'+esc(o[2])+'" title="'+esc(o[2])+'">'+o[1]+' ('+(D[o[0]]||[]).length+')</button>';}).join("")+'</div>';
  h+=L.length?'<ul class="cpl_l">'+L.map(function(x){var o=ouvert===onglet+":"+x.id,a=o?"Referme le brouillon.":"Ouvre un texte prêt à copier. Rien n’est envoyé.";
    return '<li class="cpl_i" data-cpid="'+esc(x.id)+'"><div class="cpl_q"><b>'+esc(titre(onglet,x))+'</b><span class="cpl_r">'+esc(raison(onglet,x))+'</span><span>'+esc(sous(onglet,x))+'</span></div>'+
      '<button type="button" class="cpl_b" data-cpm="'+esc(x.id)+'" aria-expanded="'+o+'" data-aide="'+a+'" title="'+a+'">'+(o?"Fermer":"Préparer un message")+'</button>'+
      (o?'<div class="cpl_m"><small>'+esc(voie(onglet,x))+'</small><textarea aria-label="Brouillon du message" title="Corrigez le texte avant de le copier.">'+esc(message(onglet,x))+'</textarea><div><button type="button" class="cpl_b p" data-cpc="1" data-aide="Copie le texte ; collez-le ensuite vous-même dans votre téléphone. Rien n’est envoyé." title="Copie le texte. Rien n’est envoyé.">Copier le texte</button></div><small role="status"></small></div>':'')+'</li>';}).join("")+'</ul>'
    :'<p class="soon">Rien à compléter ici.</p>';
  var R=onglet==="membres"?D.a_reporter||[]:[];
  if(R.length)h+='<details class="cpl_rep"><summary data-aide="Ces informations existent déjà dans nos données : personne n’est à relancer.">'+R.length+' fiche'+(R.length>1?"s":"")+' : rien à demander, l’information existe déjà</summary><ul class="cpl_l">'+R.map(function(x){return '<li class="cpl_i"><div class="cpl_q"><b>'+esc(x.nom)+'</b><span>'+esc("Retrouvé : "+dits(x.retrouves)+".")+'</span></div></li>';}).join("")+'</ul><p class="soon">Pour l’inscrire : ouvrez la fiche dans le Registre des membres.</p></details>';
  z.innerHTML=h;var t=z.querySelector("textarea");if(t&&t.scrollHeight){t.style.height=(t.scrollHeight+4)+"px";}}
function copier(b){var m=b.closest(".cpl_m"),t=m.querySelector("textarea"),s=m.querySelector("[role=status]");
  var ok=function(){s.textContent="Texte copié. Rien n’a été envoyé.";},sinon=function(){t.focus();t.select();var r=false;try{r=document.execCommand("copy");}catch(e){}if(r)ok();else s.textContent="Texte sélectionné : copiez-le avec le menu de votre appareil.";};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t.value).then(ok,sinon);else sinon();}
function clic(e){var b=e.target.closest("button");if(!b)return;
  if(b.getAttribute("data-cpo")){onglet=b.getAttribute("data-cpo");ouvert=null;rendre();}
  else if(b.hasAttribute("data-cpm")){var k=onglet+":"+b.getAttribute("data-cpm");ouvert=ouvert===k?null:k;rendre();var n=$("cpl_box").querySelector('[data-cpm="'+b.getAttribute("data-cpm")+'"]');if(n)n.focus({preventScroll:true});}
  else if(b.hasAttribute("data-cpc"))copier(b);}
function init(client,roles){
  var c=$("c_completude"),z=$("cpl_box");if(!c||!z)return;sb=client;
  if(!(roles||[]).some(function(r){return DROITS.indexOf(r)>=0;})){c.hidden=true;z.innerHTML="";D=null;charge=false;ouvert=null;return;}
  if(!$("cpl_css")){var st=document.createElement("style");st.id="cpl_css";st.textContent=CSS;document.head.appendChild(st);}
  if(!lie){lie=true;z.addEventListener("click",clic);}
  c.hidden=false;if(charge)return;charge=true;
  sb.rpc("acrb_completude").then(function(x){
    if(x.error||!x.data||!x.data.membres){charge=false;z.innerHTML='<p class="soon">Liste indisponible'+(x.error?" : "+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message)):"")+'. Rechargez la page.</p>';return;}
    if(!charge)return;D=x.data;rendre();});}
window.COMPLETUDE={init:init};
})();
