/* Carte « Visites et provenance » de Gestion (demande 149, lot 8, M3 et M7). Pur affichage : les droits et les chiffres viennent de la base
   (acrb_entonnoir, bce/mesure.sql ; réservé à l'administrateur, au conseil et au marketing). Aucune donnée de personne : des totaux.
   Le client de la base est prêté par la page (window.ACRB_SB), les rôles par window.MES_ROLES. */
(function(){
if(window.MESURE_TABLEAU)return;window.MESURE_TABLEAU=1;
var SITE="https://acrb-asbl.github.io",QR_LIB="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js";
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function n(x){return Number(x)||0;}
function fr(x){return n(x).toLocaleString("fr-BE");}
function pc(x){return n(x).toLocaleString("fr-BE",{minimumFractionDigits:0,maximumFractionDigits:1})+" %";}
var SOURCES={direct:"Adresse tapée ou favori",qr:"QR code",lien:"Lien partagé",whatsapp:"WhatsApp",facebook:"Facebook",instagram:"Instagram",linkedin:"LinkedIn",google:"Moteur de recherche",courriel:"Courriel",sms:"SMS",newsletter:"Lettre d’information",autre_site:"Autre site"};
var PORTAILS={acrb:"Portail ACRB",shopping:"Shopping Brabant",quartier:"Quartier Nord",guide:"Guide du quartier",stagiaires:"Stagiaires et bénévoles",autre:"Autres pages"};
/* destinations des liens à imprimer ou à partager : [clé, libellé, adresse en français, adresse en néerlandais] */
var DEST=[["shopping","Shopping Brabant (annuaire)",SITE+"/shopping/",SITE+"/shopping/nl.html"],["acrb","Portail de l’association",SITE+"/acrb/",SITE+"/acrb/index-nl.html"],
  ["lettre","Inscription à la lettre d’information",SITE+"/acrb/newsletter.html",SITE+"/acrb/newsletter.html?lang=nl"],
  ["quartier","Quartier Nord",SITE+"/quartier/",SITE+"/quartier/nl.html"],["guide","Guide du quartier",SITE+"/shopping/guide.html",SITE+"/shopping/guide-nl.html"]];
var SUPPORTS=[["vitrine","Vitrine"],["comptoir","Comptoir"],["affiche","Affiche"],["flyer","Flyer"],["carte","Carte de visite"],["autocar","Autocar"],["journee","Journée commerçante"]];
var CSS='#mes_box{display:grid;gap:18px;min-width:0}#mes_box>*{min-width:0}#mes_box h3{margin:0 0 8px;font:700 17px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}'+
 '#mes_box .mes_sem{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}#mes_box .mes_sem b{font:700 16px "Libre Franklin",Arial,sans-serif}'+
 '#mes_box .mes_b{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:8px 14px;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);font:700 14px "Libre Franklin",Arial,sans-serif;cursor:pointer;max-width:100%}'+
 '#mes_box .mes_b:disabled{opacity:.45;cursor:default}#mes_box .mes_b.p{background:var(--navy,#14233c);color:#fff}'+
 '#mes_box .mes_ent{display:grid;gap:8px}#mes_box .mes_l{display:grid;grid-template-columns:minmax(120px,190px) 1fr;gap:6px 12px;align-items:center}'+
 '#mes_box .mes_l>span{font-size:15px}#mes_box .mes_bar{position:relative;background:#eef0f4;height:34px;min-width:0}#mes_box .mes_bar i{display:block;height:100%;background:var(--navy,#14233c);min-width:2px}'+
 '#mes_box .mes_bar b{position:absolute;left:10px;top:0;line-height:34px;font:700 15px "Libre Franklin",Arial,sans-serif;color:#fff;mix-blend-mode:normal;text-shadow:0 0 3px #14233c,0 0 3px #14233c}'+
 '#mes_box .mes_ok i{background:#1f8a4c}#mes_box .mes_cle{display:flex;flex-wrap:wrap;gap:10px 22px;font-size:15px}#mes_box .mes_cle b{font:800 26px "Libre Franklin",Arial,sans-serif;display:block;color:var(--navy,#14233c)}'+
 '#mes_box .mes_t{overflow-x:auto;max-width:100%}#mes_box table{border-collapse:collapse;width:100%;min-width:520px;font-size:15px}#mes_box th,#mes_box td{padding:8px 10px;border-bottom:1px solid #dfe3ea;text-align:right;white-space:nowrap}'+
 '#mes_box th:first-child,#mes_box td:first-child{text-align:left;white-space:normal}#mes_box th{font:700 13px "Libre Franklin",Arial,sans-serif;color:#5f6675;background:#f4f5f8}'+
 '#mes_box .mes_n{font-size:14px;color:#5f6675}#mes_box .mes_msg{padding:10px 12px;border:1px solid #d9a0a0;background:#fbeaea;color:#7d241a;font-weight:600}'+
 '#mes_box .mes_msg.i{border-color:#c6ccd6;background:#f4f5f8;color:#14233c}#mes_box .mes_f{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}'+
 '#mes_box label{display:grid;gap:4px;font:700 14px "Libre Franklin",Arial,sans-serif}#mes_box select,#mes_box input[type=text]{min-height:44px;padding:8px;border:1px solid #c6ccd6;font:16px "Source Sans 3",Arial,sans-serif;background:#fff;max-width:100%}'+
 '#mes_box .mes_u{display:block;word-break:break-all;padding:10px;background:#f4f5f8;border:1px solid #dfe3ea;font:14px/1.4 monospace}#mes_box .mes_qr{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center}#mes_box .mes_qr img{width:180px;height:180px;image-rendering:pixelated;border:1px solid #dfe3ea;background:#fff}'+
 '@media(max-width:600px){#mes_box .mes_l{grid-template-columns:1fr}}';
var M={sb:null,lundi:"",data:null,etat:"",charge:false,d:{dest:"shopping",lg:"fr",sup:"vitrine",libre:""},qr:null};
function lundi(d){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return x;}
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function jm(s){var p=String(s).split("-");return p[2]+"/"+p[1];}
function barre(lib,v,max,ok){var w=max>0?Math.max(n(v)/max*100,v>0?2:0):0;return '<div class="mes_l"><span>'+esc(lib)+'</span><div class="mes_bar'+(ok?' mes_ok':'')+'" role="img" aria-label="'+esc(lib)+' : '+fr(v)+'"><i style="width:'+w+'%"></i><b>'+fr(v)+'</b></div></div>';}
function tableau(tete,lignes){return '<div class="mes_t"><table><thead><tr>'+tete.map(function(t){return '<th scope="col">'+esc(t)+'</th>';}).join("")+'</tr></thead><tbody>'+lignes.map(function(l){return '<tr>'+l.map(function(c,i){return i?'<td>'+c+'</td>':'<th scope="row" style="background:none;color:inherit;font:600 15px \'Source Sans 3\',Arial,sans-serif">'+c+'</th>';}).join("")+'</tr>';}).join("")+'</tbody></table></div>';}
function lien(d,lg,sup){var base=lg==="nl"?d[3]:d[2],u=base+(base.indexOf("?")<0?"?":"&")+"src=qr&sup="+encodeURIComponent(sup);return u;}
function adresse(){var d=DEST.filter(function(x){return x[0]===M.d.dest;})[0]||DEST[0],sup=(M.d.libre||M.d.sup||"vitrine").toLowerCase();
  if(!/^[a-z0-9_-]{1,30}$/.test(sup))return {err:"Le nom du support : lettres, chiffres, tiret ou soulignement, 30 caractères au plus."};return {url:lien(d,M.d.lg,sup)};}
function bloc_liens(){var o='<div><h3>Liens et QR par support</h3><p class="mes_n">Un QR par endroit (vitrine, comptoir, affiche…) : chaque scan est compté sous son support. Le lien néerlandais montre l’aperçu néerlandais.</p><div class="mes_f">'+
  '<label>Destination<select id="mes_dest" data-aide="Choisir la page que le lien ou le QR ouvrira">'+DEST.map(function(d){return '<option value="'+d[0]+'"'+(d[0]===M.d.dest?' selected':'')+'>'+esc(d[1])+'</option>';}).join("")+'</select></label>'+
  '<label>Langue<select id="mes_lg" data-aide="Choisir la langue de la page ouverte"><option value="fr"'+(M.d.lg==="fr"?' selected':'')+'>Français</option><option value="nl"'+(M.d.lg==="nl"?' selected':'')+'>Néerlandais</option></select></label>'+
  '<label>Support<select id="mes_sup" data-aide="Choisir où le QR sera posé (vitrine, comptoir, affiche…) pour savoir d’où viennent les visites">'+SUPPORTS.map(function(s){return '<option value="'+s[0]+'"'+(s[0]===M.d.sup?' selected':'')+'>'+esc(s[1])+'</option>';}).join("")+'</select></label>'+
  '<label>Ou un autre support<input type="text" id="mes_libre" maxlength="30" autocomplete="off" placeholder="par exemple : marche-noel" value="'+esc(M.d.libre)+'"></label></div>';
  var a=adresse();
  if(a.err)return o+'<div class="mes_msg" role="alert">'+esc(a.err)+'</div></div>';
  return o+'<div class="mes_qr"><div><code class="mes_u" id="mes_url">'+esc(a.url)+'</code><p><button type="button" class="mes_b" id="mes_copier" data-aide="Copie ce lien pour le coller dans un message ou un document.">Copier le lien</button> <button type="button" class="mes_b p" id="mes_png" data-aide="Télécharge le QR code en image, prêt à imprimer.">Télécharger le QR</button></p><p class="mes_n" id="mes_qr_msg" aria-live="polite"></p></div><img id="mes_img" alt="QR code du lien ci-contre" hidden></div></div>';}
function qrLib(cb){if(window.qrcode)return cb();var s=document.createElement("script");s.src=QR_LIB;s.onload=cb;s.onerror=function(){var m=$("mes_qr_msg");if(m)m.textContent="Le QR n’a pas pu être fabriqué (bibliothèque indisponible) ; le lien reste utilisable.";};document.head.appendChild(s);}
/* QR en PNG (la bibliothèque ne sait faire que du GIF) : un carré noir par module, marge blanche de 4 modules */
function png(q){var c=q.getModuleCount(),t=8,m=4,z=(c+2*m)*t,cv=document.createElement("canvas");cv.width=cv.height=z;var g=cv.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,z,z);g.fillStyle="#000";
  for(var r=0;r<c;r++)for(var k=0;k<c;k++)if(q.isDark(r,k))g.fillRect((k+m)*t,(r+m)*t,t,t);return cv.toDataURL("image/png");}
function dessinerQR(){var u=$("mes_url"),im=$("mes_img");if(!u||!im)return;qrLib(function(){try{var q=window.qrcode(0,"M");q.addData(u.textContent);q.make();M.qr=png(q);im.src=M.qr;im.hidden=false;}catch(x){var m=$("mes_qr_msg");if(m)m.textContent="Le QR n’a pas pu être fabriqué.";}});}
function rendre(){var box=$("mes_box");if(!box)return;var D=M.data,h='';
  var sel=iso(new Date(M.lundi+"T12:00:00")),cur=iso(lundi(new Date())),futur=sel>=cur;
  h+='<div class="mes_sem"><button type="button" class="mes_b" data-m="prec" data-aide="Affiche la semaine précédente." aria-label="Semaine précédente">←</button><b>Semaine du '+jm(M.lundi)+' au '+(D&&D.jusqu_au?jm(D.jusqu_au):jm(iso(new Date(new Date(M.lundi+"T12:00:00").getTime()+6*864e5))))+'</b><button type="button" class="mes_b" data-m="suiv" data-aide="Affiche la semaine suivante." aria-label="Semaine suivante"'+(futur?' disabled':'')+'>→</button>'+
    '<button type="button" class="mes_b" data-m="cette"'+(futur?' disabled':'')+' data-aide="Revient à la semaine en cours.">Cette semaine</button></div>';
  if(M.etat==="charge")h+='<p class="soon">Chargement…</p>';
  else if(M.etat==="absent")h+='<div class="mes_msg i" role="status">Le suivi des visites n’est pas encore activé en base : la préparation (bce/mesure.sql) attend l’accord pour être appliquée. Les liens et QR ci-dessous fonctionnent déjà.</div>';
  else if(M.etat==="erreur")h+='<div class="mes_msg" role="alert">'+esc(M.msg)+'</div>';
  else if(D){
    if(!n(D.visites))h+='<div class="mes_msg i" role="status">Aucune visite mesurée cette semaine. La mesure ne compte que les pages publiques ouvertes depuis qu’elle est active.</div>';
    else{
      var mx=n(D.visites);
      h+='<div><h3>De la visite à l’action</h3><div class="mes_ent">'+barre("Visites",D.visites,mx)+barre("Fiche d’un commerce vue",D.fiches,mx)+barre("Appel, itinéraire ou bon",D.finissent,mx,1)+'</div>'+
        '<div class="mes_cle" style="margin-top:12px"><div><b>'+pc(D.taux_fin)+'</b>des visites finissent en appel, itinéraire ou bon</div><div><b>'+fr(D.appels)+'</b>ont appelé</div><div><b>'+fr(D.itineraires)+'</b>ont demandé l’itinéraire</div><div><b>'+fr(D.bons)+'</b>ont pris un bon</div>'+
        (D.bons_utilises==null?'':'<div><b>'+fr(D.bons_utilises)+'</b>bons utilisés au comptoir</div>')+'<div><b>'+fr(D.partages)+'</b>partages</div></div></div>';
      h+='<div><h3>D’où viennent les visites</h3>'+tableau(["Provenance","Visites","Fiches","Appels","Itinéraires","Bons","Finissent"],(D.par_source||[]).map(function(s){return [esc(SOURCES[s.source]||s.source),fr(s.visites),fr(s.fiches),fr(s.appels),fr(s.itineraires),fr(s.bons),fr(s.finissent)+' ('+pc(s.taux)+')'];}))+'</div>';
      if((D.par_support||[]).length)h+='<div><h3>Par support (QR, affiche, flyer…)</h3>'+tableau(["Support","Visites","Finissent"],D.par_support.map(function(s){return [esc(s.support),fr(s.visites),fr(s.finissent)+' ('+pc(s.taux)+')'];}))+'</div>';
      h+='<div><h3>Par accueil</h3>'+tableau(["Accueil","Visites","Finissent"],(D.par_portail||[]).map(function(s){return [esc(PORTAILS[s.portail]||s.portail),fr(s.visites),fr(s.finissent)];}))+'</div>';
      if((D.commerces||[]).length)h+='<div><h3>Commerces les plus consultés</h3>'+tableau(["Commerce (n° d’établissement)","Fiches","Appels","Itinéraires","Avis ouverts"],D.commerces.map(function(c){return ['<a href="'+SITE+'/shopping/c/'+esc(c.commerce)+'.html" target="_blank" rel="noopener">n° '+esc(c.commerce)+'</a>',fr(c.fiches),fr(c.appels),fr(c.itineraires),fr(c.avis)];}))+
        '<p class="mes_n">« Avis ouverts » compte les ouvertures du lien « Laisser un avis Google » : ce n’est pas un nombre d’avis publiés.</p></div>';
    }
    if((D.historique||[]).length)h+='<div><h3>Les 8 dernières semaines</h3>'+tableau(["Semaine du","Visites","Finissent","Taux"],D.historique.map(function(w){return [jm(w.lundi),fr(w.visites),fr(w.finissent),pc(w.taux_fin)];}))+'</div>';
  }
  h+=bloc_liens();
  box.innerHTML=h;dessinerQR();}
function lire(){M.etat="charge";rendre();
  M.sb.rpc("acrb_entonnoir",{p_semaine:M.lundi}).then(function(x){
    if(x&&x.error){var m=String(x.error.message||"");if(/could not find|schema cache|does not exist|PGRST202|404/i.test(m)||x.error.code==="PGRST202"){M.etat="absent";}else{M.etat="erreur";M.msg="Les chiffres n’ont pas pu être lus : "+m;}M.data=null;rendre();return;}
    var d=x&&x.data;if(!d||Array.isArray(d)||typeof d!=="object"){M.etat="erreur";M.msg="Les chiffres n’ont pas pu être lus.";M.data=null;rendre();return;}
    M.etat="ok";M.data=d;rendre();},function(){M.etat="erreur";M.msg="Réseau indisponible.";M.data=null;rendre();});}
function clic(e){var b=e.target.closest&&e.target.closest("button");if(!b)return;
  var k=b.getAttribute("data-m");
  if(k){var d=new Date(M.lundi+"T12:00:00");if(k==="prec")d.setDate(d.getDate()-7);else if(k==="suiv")d.setDate(d.getDate()+7);else d=new Date();M.lundi=iso(lundi(d));lire();return;}
  if(b.id==="mes_copier"){var u=$("mes_url").textContent,m=$("mes_qr_msg");try{navigator.clipboard.writeText(u).then(function(){m.textContent="Lien copié.";},function(){m.textContent="Copie impossible : sélectionnez le lien et copiez-le.";});}catch(x){m.textContent="Copie impossible : sélectionnez le lien et copiez-le.";}return;}
  if(b.id==="mes_png"){if(!M.qr){$("mes_qr_msg").textContent="Le QR n’est pas prêt.";return;}var a=document.createElement("a");a.href=M.qr;a.download="qr-"+(M.d.libre||M.d.sup)+"-"+M.d.dest+"-"+M.d.lg+".png";document.body.appendChild(a);a.click();a.remove();}
}
function change(e){var t=e.target;if(t.id==="mes_dest")M.d.dest=t.value;else if(t.id==="mes_lg")M.d.lg=t.value;else if(t.id==="mes_sup"){M.d.sup=t.value;M.d.libre="";var l0=$("mes_libre");if(l0)l0.value="";}else if(t.id==="mes_libre"){M.d.libre=t.value.trim();}else return;
  var u=adresse();var z=$("mes_url");if(u.err||!z){var f=t.id;rendre();var r=$(f);if(r&&r.focus){r.focus();try{r.setSelectionRange(r.value.length,r.value.length);}catch(x){}}return;}z.textContent=u.url;M.qr=null;var im=$("mes_img");if(im)im.hidden=true;var s=document.querySelector("#mes_box .mes_msg[role=alert]");if(s){var f2=t.id;rendre();var r2=$(f2);if(r2&&r2.focus){r2.focus();try{r2.setSelectionRange(r2.value.length,r2.value.length);}catch(x){}}return;}dessinerQR();}
function sync(){var c=$("c_prov"),g=$("grid");if(!c||!g)return;
  var ro=window.MES_ROLES||[],voit=!g.hidden&&!!window.ACRB_SB&&["admin","fondateur","ca","marketing"].some(function(r){return ro.indexOf(r)>=0;});
  if(!voit){if(!c.hidden)c.hidden=true;M.charge=false;return;}
  if(c.hidden)c.hidden=false;
  /* les chiffres ne sont demandés que lorsque la rubrique est ouverte à l'écran */
  if(!M.charge&&c.offsetParent!==null){M.charge=true;M.sb=window.ACRB_SB;M.lundi=iso(lundi(new Date()));lire();}}
function init(){var box=$("mes_box");if(!box)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
  box.addEventListener("click",clic);box.addEventListener("change",change);box.addEventListener("input",function(e){if(e.target.id==="mes_libre")change(e);});sync();setInterval(sync,600);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
