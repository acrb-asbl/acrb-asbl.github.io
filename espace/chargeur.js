/* Chargement des modules de Gestion à la demande (demande 132, lot 6).
   La table vient de bce/build.py (window.ACRB_CHARGE) : quelle rubrique a besoin de quels fichiers.
   Tant qu'un module n'est pas chargé, un remplaçant prend sa place : il affiche tout de suite la carte que le module
   aurait affichée et note l'appel demandé (init…), rejoué dès que le fichier arrive. La page n'a rien à changer.
   - modules « accueil » (compteurs, « À faire maintenant ») : chargés dès que la page les demande pour le rôle connecté ;
   - les autres : à l'ouverture de leur rubrique (nav.js appelle CHARGEUR.rubrique) ou à la recherche (CHARGEUR.tout).
   Un fichier n'est jamais chargé deux fois. */
(function(){
  var C=window.ACRB_CHARGE;if(!C||window.CHARGEUR)return;
  var P={},OK={},RETENU={},file=[],seq=0,de={},stubs={};
  function $(i){return document.getElementById(i);}
  function montrer(ids){ids.forEach(function(i){var e=$(i);if(e)e.hidden=false;});}
  function a(r,l){return (r||[]).some(function(x){return l.indexOf(x)>=0;});}
  /* Cartes que chaque module rend visibles dans son init : mêmes conditions que dans le module. */
  var REVELE={
    "REUNIONS.init":function(){montrer(["c_reunions"]);},
    "ENREG.init":function(){montrer(["c_actions"]);},
    "MEMBRES.init":function(){montrer(["c_membres"]);},
    "CANDIDATURE.conseil":function(){montrer(["c_cand"]);},
    "JOURNEES.init":function(){montrer(["c_jour","c_grp"]);},
    "SAISONS_GESTION.init":function(){montrer(["c_saisons"]);},
    "MARKETING.init":function(){montrer(["c_mkt"]);},
    "REVENDICATIONS.init":function(){montrer(["c_rev"]);},
    "SPONSORING.init":function(){montrer(["c_pub"]);},
    "SUIVI.init":function(x){var r=x[1];if(a(r,["fondateur","admin","ca"]))montrer(["c_sig","c_abo"]);if(a(r,["fondateur","admin","ca","tresorier"]))montrer(["c_jrn"]);},
    "TRAVAIL.init":function(x){var r=x[1];
      if(a(r,["fondateur","admin","ca","tresorier","benevole_admin","benevole_terrain","mainteneur"]))montrer(["c_trav"]);
      if(a(r,["fondateur","admin","ca","benevole_admin","benevole_terrain"]))montrer(["c_tj"]);
      if(a(r,["fondateur","admin","ca"]))montrer(["c_perm"]);
      if(a(r,["fondateur","admin"]))montrer(["c_usage"]);},
    /* la carte « Subsides » dépend de la base (une organisation ACRB ouverte à la personne) : même lecture que le module, partagée par la file d'appels */
    "SUBSIDES.init":function(x){var sb=x[0],o=x[1]||{};if(a(o.roles,["fondateur"]))montrer(["c_iaf"]);
      sb.rpc("acrb_sub_accueil").then(function(y){var e=$(o.carte);if(!e||OK.subsides)return;var d=y&&y.data;e.hidden=!(d&&!Array.isArray(d)&&Array.isArray(d.organisations)&&d.organisations.some(function(g){return g.acrb;}));},function(){});}
  };
  /* « accueil » : les appels de la même tâche partent ensemble, sans attendre qu'une rubrique soit ouverte */
  var bientot=[],prevu=0;
  function demander(f){if(P[f])return;bientot.push(f);if(!prevu){prevu=1;setTimeout(function(){prevu=0;var l=bientot;bientot=[];l.forEach(charger);},0);}}
  function remplacant(g){var f=de[g],o={};C.fichiers[f].stubs[g].forEach(function(m){o[m]=function(){var x=[].slice.call(arguments),k=g+"."+m;
    /* un seul appel retenu par méthode (le dernier), à sa première place */
    var deja=file.filter(function(q){return q.k===k;})[0];if(deja)deja.x=x;else file.push({k:k,g:g,m:m,x:x,n:++seq});
    if(REVELE[k])REVELE[k](x);if(C.accueil.indexOf(f)>=0)demander(f);};});return o;}
  function rejouer(){var l=file.slice().sort(function(p,q){return p.n-q.n;});l.forEach(function(q){var f=de[q.g],o=window[q.g];
    if(!OK[f]||RETENU[f]||!o||o===stubs[q.g])return;var i=file.indexOf(q);if(i<0)return;file.splice(i,1);
    try{o[q.m].apply(o,q.x);}catch(e){console.error(e);}});}
  function charger(f){if(P[f])return P[f];var d=C.fichiers[f];
    P[f]=new Promise(function(res,rej){var s=document.createElement("script");s.src=d.src;s.async=false;/* gardent leur ordre d'exécution */
      /* un module qui refuse de se redéfinir (« if(window.X)return ») ne doit pas trouver son remplaçant */
      if(d.garde)Object.keys(d.stubs||{}).forEach(function(g){if(window[g]===stubs[g])window[g]=undefined;});
      s.onload=function(){OK[f]=1;rejouer();res();};
      s.onerror=function(){delete P[f];s.remove();rej(new Error(d.src));};
      document.body.appendChild(s);});
    P[f].catch(function(e){console.error("Module non chargé : "+(self.ACRB_DS?ACRB_DS.h(e):e.message));});return P[f];}
  /* toutes les dépendances d'une rubrique sont là avant que ses appels soient rejoués */
  function groupe(liste){var l=liste.filter(function(f){return !OK[f];});if(!l.length){rejouer();return Promise.resolve();}
    var miens=l.filter(function(f){return !P[f];});miens.forEach(function(f){RETENU[f]=1;});
    var fin=function(){miens.forEach(function(f){delete RETENU[f];});rejouer();};
    return Promise.all(l.map(charger)).then(fin,function(e){fin();throw e;});}
  function attente(el,oui){el.classList.toggle("chg-att",oui);if(oui)el.setAttribute("aria-busy","true");else el.removeAttribute("aria-busy");}
  function rubrique(el){var l=el&&C.cartes[el.id];if(!l)return;var av=el.querySelector(":scope > .chg-err");if(av)av.remove();
    if(l.every(function(f){return OK[f];}))return;attente(el,true);
    groupe(l).then(function(){attente(el,false);},function(){attente(el,false);if(el.querySelector(":scope > .chg-err"))return;
      var d=document.createElement("div");d.className="chg-err soon";d.innerHTML='Cette partie n’a pas pu se charger. <button type="button" class="btn o" data-aide="Recharge ce qui manque à cette rubrique.">Réessayer</button>';
      d.querySelector("button").onclick=function(){rubrique(el);};el.appendChild(d);});}
  /* recherche « Chercher un dossier » : elle lit aussi ce que les modules écrivent dans les cartes */
  var tous=null;
  function tout(){if(tous)return tous;var l=[];Object.keys(C.cartes).forEach(function(i){var e=$(i);if(e&&!e.hidden)C.cartes[i].forEach(function(f){if(l.indexOf(f)<0)l.push(f);});});
    if(!l.length||l.every(function(f){return OK[f];}))return Promise.resolve();
    tous=groupe(l).then(function(){tous=null;setTimeout(function(){if(window.ESPNAV)ESPNAV.rafraichir();},300);},function(){tous=null;});return tous;}
  Object.keys(C.fichiers).forEach(function(f){Object.keys(C.fichiers[f].stubs||{}).forEach(function(g){de[g]=f;stubs[g]=window[g]=remplacant(g);});});
  var st=document.createElement("style");st.textContent=".chg-att{opacity:.65;pointer-events:none}";document.head.appendChild(st);
  window.CHARGEUR={rubrique:rubrique,tout:tout,charger:charger,charges:function(){return Object.keys(OK);}};
})();
