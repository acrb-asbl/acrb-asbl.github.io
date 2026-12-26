/* Provenance et entonnoir des visites (demande 149, lot 8, M3 et M7). Sur les pages publiques seulement (jamais dans Gestion).
   Ce qui est mesuré : d'où vient la visite (une catégorie d'une liste fermée, jamais l'adresse de la page d'origine), puis les étapes
   fiche consultée, appel, itinéraire, bon pris, ouverture de « Laisser un avis », partage.
   RGPD : aucun cookie, aucun compte, aucune adresse IP ni navigateur gardés. Le seul numéro est tiré au hasard par onglet (sessionStorage,
   effacé à la fermeture) : il relie les pages d'une même visite et rien d'autre. Rien de ce qui est saisi n'est lu. « Ne pas suivre »
   (DNT) et le signal Global Privacy Control sont respectés. Les robots de test ne sont pas comptés, sauf banc (window.__ACRB_MESURE_TEST). */
(function(){
  try{
    if(window.__ACRB_SANS_MESURE||window.__acrbMesure)return;
    if(navigator.webdriver&&!window.__ACRB_MESURE_TEST)return;
    if(navigator.doNotTrack==="1"||window.doNotTrack==="1"||navigator.globalPrivacyControl)return;
    if(/[?&]apercu=1/.test(location.search))return;
  }catch(e){return;}
  window.__acrbMesure=1;
  var URL_SB="https://movoukcjirtjnqjgwndw.supabase.co",CLE="sb_publishable_jVXX4nAfC5F0wzj_FedaAQ_WhzzN_O6";
  var SOURCES=["direct","qr","lien","whatsapp","facebook","instagram","linkedin","google","courriel","sms","newsletter","autre_site"];
  var ALIAS={wa:"whatsapp",fb:"facebook",ig:"instagram",li:"linkedin",mail:"courriel",email:"courriel",nl:"newsletter",txt:"sms",search:"google"};
  function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v);}catch(e){}return null;}
  function code(x){x=String(x||"").toLowerCase();return /^[a-z0-9_-]{1,30}$/.test(x)?x:"";}
  function portail(){var p=location.pathname;
    if(/^\/shopping\/guide/.test(p))return "guide";if(/^\/shopping\//.test(p))return "shopping";if(/^\/acrb\//.test(p))return "acrb";
    if(/^\/quartier\//.test(p))return "quartier";if(/^\/stagiaires\//.test(p))return "stagiaires";return "autre";}
  function categorie(h){h=String(h||"").toLowerCase();
    if(/(^|\.)(wa\.me|whatsapp\.com)$/.test(h))return "whatsapp";
    if(/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/.test(h))return "facebook";
    if(/(^|\.)(instagram\.com)$/.test(h))return "instagram";
    if(/(^|\.)(linkedin\.com|lnkd\.in)$/.test(h))return "linkedin";
    if(/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|ecosia\.org|qwant\.com|yahoo\.com|startpage\.com)$/.test(h))return "google";
    if(/^(mail|webmail|outlook|mail\.google)\.|(^|\.)(outlook\.live\.com|outlook\.office\.com|mail\.google\.com|mail\.yahoo\.com)$/.test(h))return "courriel";
    return "autre_site";}
  /* provenance : lue une seule fois par visite (première page), puis gardée pour les pages suivantes de l'onglet */
  function provenance(){var d=ss("acrb_prov");if(d){try{return JSON.parse(d);}catch(e){}}
    var q=new URLSearchParams(location.search),s=code(q.get("src")||q.get("utm_source")),su=code(q.get("sup")||q.get("utm_medium")),ca=code(q.get("camp")||q.get("utm_campaign"));
    s=ALIAS[s]||s;if(SOURCES.indexOf(s)<0)s="";
    if(!s){var h="";try{var r=document.referrer;if(r){h=new URL(r).hostname;if(h===location.hostname||/(^|\.)github\.io$/.test(h)&&/acrb-asbl/.test(h))h="";}}catch(e){}
      s=h?categorie(h):(q.get("src")||q.get("utm_source")?"lien":"direct");}
    var o={s:s,su:su,ca:ca};ss("acrb_prov",JSON.stringify(o));return o;}
  /* l'adresse affichée perd ses repères de provenance : un lien recopié ou partagé ensuite n'est pas compté comme un QR */
  function nettoyer(){try{var u=new URL(location.href),ch=false;["src","sup","camp","utm_source","utm_medium","utm_campaign"].forEach(function(k){if(u.searchParams.has(k)){u.searchParams.delete(k);ch=true;}});
    if(ch)history.replaceState(history.state,"",u.pathname+(u.search||"")+u.hash);}catch(e){}}
  var P=provenance();nettoyer();
  var vis=ss("acrb_mvisite"),neuve=false;
  if(!vis){vis=Math.random().toString(36).slice(2,12)+Date.now().toString(36);ss("acrb_mvisite",vis);neuve=true;}
  var app=(window.matchMedia&&matchMedia("(max-width:760px)").matches)?"mobile":"ordi";
  var file=[],minuteur=0,vu={};
  function langue(){return (document.documentElement.lang||"fr").slice(0,2).toLowerCase();}
  function commerce(){var m=/\/c\/(\d{6,12})\.html/.exec(location.pathname)||/^#c-(\d{6,12})/.exec(location.hash||"");return m?m[1]:"";}
  function envoyer(fin){if(!file.length)return;var lot=file.splice(0,20);
    try{fetch(URL_SB+"/rest/v1/rpc/acrb_provenance_noter",{method:"POST",keepalive:!!fin,headers:{"Content-Type":"application/json",apikey:CLE,Authorization:"Bearer "+CLE},body:JSON.stringify({evts:lot})}).catch(function(){});}catch(e){}
    if(file.length)envoyer(fin);}
  function noter(etape,c){var o={v:vis,po:portail(),s:P.s,e:etape,lg:langue(),app:app};if(P.su)o.su=P.su;if(P.ca)o.ca=P.ca;c=c||commerce();if(c)o.c=c;file.push(o);
    if(file.length>=20)envoyer(false);else{clearTimeout(minuteur);minuteur=setTimeout(function(){envoyer(false);},1500);}}
  window.ACRB_MESURE={noter:noter,vide:function(){envoyer(true);}};
  if(neuve)noter("visite");
  /* fiche d'un commerce : page à part, ou fiche ouverte dans l'annuaire (#c-<n°>) */
  function fiche(){var c=commerce();if(c&&!vu[c]){vu[c]=1;noter("fiche",c);}}
  fiche();window.addEventListener("hashchange",fiche);
  /* gestes : appel, itinéraire, avis, partage */
  document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a,button");if(!a)return;
    var h=a.getAttribute("href")||"",t=a.tagName==="A";
    if(a.getAttribute("data-mesure")==="avis")noter("avis");
    else if(t&&/^tel:/i.test(h))noter("appel");
    else if(t&&(a.getAttribute("data-cpt")==="itineraire"||a.getAttribute("data-i")==="route"||/google\.[a-z.]+\/maps\/dir\//i.test(h)))noter("itineraire");
    else if(a.id==="fx_share"||a.getAttribute("data-mesure")==="partage")noter("partage");
  },true);
  /* un lien partagé par le bouton « Partager » porte sa provenance : on saura combien de visites il ramène */
  try{if(typeof navigator.share==="function"){var ns=navigator.share.bind(navigator);navigator.share=function(d){try{if(d&&d.url){var u=new URL(d.url,location.href);if(u.origin===location.origin&&!u.searchParams.has("src")){u.searchParams.set("src","lien");u.searchParams.set("sup","partage");d=Object.assign({},d,{url:u.href});}}}catch(x){}return ns(d);};}}catch(e){}
  /* bon pris : réponse positive de la prise d'un bon ou d'une combinaison (la base, pas le bouton, dit que c'est fait) */
  try{var of=window.fetch;if(typeof of==="function"){window.fetch=function(i,o){var u=typeof i==="string"?i:(i&&i.url)||"",p=of.apply(this,arguments);
    if(/\/rpc\/(acrb_bon_prendre|acrb_pack_prendre|acrb_pack_confirmer)(\?|$)/.test(u))p.then(function(r){if(r&&r.ok)noter("bon");},function(){});return p;};}}catch(e){}
  /* « Laisser un avis Google » : libellé dans la langue de la page */
  var AVIS={fr:"Laisser un avis Google",nl:"Een Google-beoordeling achterlaten",en:"Leave a Google review",ar:"اترك تقييمًا على Google",de:"Google-Bewertung abgeben",es:"Dejar una reseña en Google",it:"Lascia una recensione su Google",tr:"Google'da yorum bırak"};
  function avis(){var l=langue();document.querySelectorAll("[data-mesure=avis]").forEach(function(a){a.textContent=AVIS[l]||AVIS.fr;});}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",avis);else avis();
  try{new MutationObserver(avis).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});}catch(e){}
  document.addEventListener("visibilitychange",function(){if(document.hidden)envoyer(true);});
  window.addEventListener("pagehide",function(){envoyer(true);});
})();
