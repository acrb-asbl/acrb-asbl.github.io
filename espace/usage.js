/* Mesure d'usage de la plateforme ACRB (demande de Karim, 23/12/2026) : écrans vus, temps passé, boutons utilisés.
   Rien de ce qui est saisi n'est envoyé : seulement l'adresse de l'écran (sans jeton), le nom du bouton, la durée, téléphone ou ordinateur.
   Les robots de test (navigator.webdriver) ne sont pas comptés. Envoi groupé à la fonction acrb_usage_noter. */
(function(){
  try{if(navigator.webdriver||window.__ACRB_SANS_MESURE)return;}catch(e){return;}
  var URL_SB="https://movoukcjirtjnqjgwndw.supabase.co",CLE="sb_publishable_jVXX4nAfC5F0wzj_FedaAQ_WhzzN_O6";
  var esp=(location.pathname.split("/").filter(Boolean)[0]||"accueil").slice(0,40);
  var app=(window.matchMedia&&matchMedia("(max-width:760px)").matches)?"mobile":"ordi";
  var lg=(document.documentElement.lang||"fr").slice(0,5);
  var vis;try{vis=sessionStorage.getItem("acrb_visite");if(!vis){vis=Math.random().toString(36).slice(2,12)+Date.now().toString(36);sessionStorage.setItem("acrb_visite",vis);}}catch(e){vis=Math.random().toString(36).slice(2,12);}
  var file=[],ecran="",debut=0,cumul=0;
  function ecr(){var h=(location.hash||"");var m=/^#\/[a-z0-9-]+(?:\/[a-z0-9-]+)?/.exec(h);return (location.pathname+(m?m[0]:"")).slice(0,120);}
  function pousser(o){o.v=vis;o.esp=esp;o.app=app;o.lg=lg;file.push(o);if(file.length>=40)envoyer(false);}
  function arreter(){if(debut){cumul+=Date.now()-debut;debut=0;}var d=Math.round(cumul/1000);if(ecran&&d>=2)pousser({evt:"duree",ecr:ecran,d:d});cumul=0;}
  function changer(){var e=ecr();if(e===ecran)return;arreter();ecran=e;debut=document.hidden?0:Date.now();pousser({evt:"vue",ecr:ecran});}
  function jeton(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){var t=JSON.parse(localStorage.getItem(k)||"{}");var a=t.access_token||(t.currentSession&&t.currentSession.access_token);if(a&&(!t.expires_at||t.expires_at*1000>Date.now()))return a;}}}catch(e){}return null;}
  function envoyer(fin){if(!file.length)return;var lot=file.splice(0,60),tk=jeton();
    try{fetch(URL_SB+"/rest/v1/rpc/acrb_usage_noter",{method:"POST",keepalive:!!fin,headers:{"Content-Type":"application/json",apikey:CLE,Authorization:"Bearer "+(tk||CLE)},body:JSON.stringify({evts:lot})}).catch(function(){});}catch(e){}}
  /* une tuile (titre en gras puis description) : seul son titre compte */
  function titre(el){if(!el.querySelector(":scope > small, :scope > span"))return "";var b=el.querySelector(":scope > b, :scope > strong");return b?b.textContent:"";}
  function nom(el){var t=(titre(el)||el.getAttribute("aria-label")||el.getAttribute("title")||el.textContent||el.value||"").replace(/\s+/g," ").trim();
    if(!t&&el.id)t="#"+el.id;t=t.slice(0,60);if(!t||/@|\d{4,}/.test(t))return el.id?"#"+el.id:"";return t;}
  document.addEventListener("click",function(e){var el=e.target&&e.target.closest&&e.target.closest("button,a,[role=button],summary,input[type=submit],input[type=button]");if(!el)return;var n=nom(el);if(n)pousser({evt:"clic",ecr:ecr(),cib:n});},true);
  document.addEventListener("visibilitychange",function(){if(document.hidden){if(debut){cumul+=Date.now()-debut;debut=0;}arreter();envoyer(true);}else{debut=Date.now();}});
  window.addEventListener("pagehide",function(){arreter();envoyer(true);});
  window.addEventListener("hashchange",changer);window.addEventListener("popstate",changer);
  /* changement d'écran sans rechargement (menu, tuiles) : pushState et replaceState ne préviennent personne ; changer() ignore une adresse inchangée */
  ["pushState","replaceState"].forEach(function(m){var f=history[m];if(typeof f!=="function")return;history[m]=function(){var r=f.apply(this,arguments);try{changer();}catch(e){}return r;};});
  setInterval(function(){envoyer(false);},30000);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",changer);else changer();
})();
