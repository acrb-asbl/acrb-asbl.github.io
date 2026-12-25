/* Bandeau « Voir l'écran » commun aux espaces privés (demande 110) : Gestion de l'ACRB (espace/index.html),
   espace commerçant (espace/commercant.html) et mode terrain (espace/terrain.html).
   Une puce par espace de la personne connectée ; celle où l'on est est pleine ; un toucher sur une autre y mène,
   et « Tous mes rôles » ramène à Gestion. Pur affichage : les droits restent ceux de la base (acrb_mes_roles…).
   Utilisation : ESPACES.bandeau(roles, {ici:"gestion"|"commercant"|"terrain", vue:"tresorier", avant:element | fin:element (ajouté en bas, sans décaler la page)}). */
(function(){
  if(window.ESPACES)return;
  var ROLES={marketing:"Marketing",mainteneur:"Responsable des mises à jour",commercant:"Commerçant",ca:"Conseil d'administration",admin:"Administrateur de la plateforme",tresorier:"Trésorier",benevole_admin:"Bénévole administratif",benevole_terrain:"Bénévole terrain",fondateur:"Fondateur de la plateforme",terrain_troncon:"Tronçon de terrain confié"};
  var AIDE={marketing:"Ce que voit le prestataire marketing : tâches, agenda, cahier des charges, feuille de route et fréquentation.",fondateur:"Portail du fondateur : réglages de la plateforme, prix de l’aide de l’IA, espaces sponsorisés.",ca:"Ce que voit un membre du conseil d’administration : réunions, votes, décisions, courrier.",admin:"Ce que voit l’administrateur de la plateforme : accès, réglages, membres.",tresorier:"Ce que voit le trésorier : factures, cotisations, domiciliations, paiements.",commercant:"Ouvre votre espace commerçant : vos commerces, vos factures, vos démarches. Vos droits ne changent pas.",benevole_admin:"Ce que voit un bénévole administratif.",mainteneur:"Ce que voit le responsable des mises à jour.",terrain:"Ouvre le mode terrain : valider les commerces sur place, tronçon par tronçon. Vos droits ne changent pas."};
  var TERRAIN=["benevole_terrain","terrain_troncon"];
  /* rôles qui ont leur propre page : jamais mémorisés comme « vue » de Gestion (sinon on y serait renvoyé sans fin) */
  var PAGE_PROPRE=["commercant"].concat(TERRAIN);
  var css=document.createElement("style");
  css.textContent='.rb{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 14px;padding:10px 12px;background:#fff;border:1px solid #d9dee7;border-top:3px solid #0f172a;border-radius:6px;font-family:"Source Sans 3","Segoe UI",Arial,sans-serif;color:#0f172a;box-sizing:border-box}'+
    '.rb.rb_haut{max-width:940px;margin:14px auto 0}@media(max-width:980px){.rb.rb_haut{margin:12px 16px 0}}'+
    '.rb_t{font-weight:700;font-size:14px;color:#0f172a;margin-right:4px}'+
    '.rb_p{font:inherit;font-size:14px;line-height:1.2;padding:8px 12px;min-height:40px;border:1px solid #94a3b8;background:#fff;color:#0f172a;border-radius:20px;cursor:pointer;max-width:100%;white-space:normal;text-align:center}'+
    '.rb_p:hover{border-color:#0f172a}.rb_p.on{background:#0f172a;color:#fff;border-color:#0f172a}'+
    '.rb_n{flex-basis:100%;font-size:13px;color:#b42318}@media(max-width:600px){.rb_p{font-size:13px;padding:7px 10px}}';
  (document.head||document.documentElement).appendChild(css);
  function store(k,v){try{if(v)sessionStorage.setItem(k,v);else sessionStorage.removeItem(k);}catch(e){}}
  /* vue demandée sur Gestion : ?vue=… puis mémoire de l'onglet ; un rôle qu'on n'a pas est ignoré */
  function vue(tr){var m=/[?&]vue=([a-z_]+)/.exec(location.search),v=m?m[1]:"";if(!v){try{v=sessionStorage.getItem("acrb_vue")||"";}catch(e){}if(PAGE_PROPRE.indexOf(v)>=0)v="";}
    if(v&&tr.indexOf(v)<0)v="";store("acrb_vue",PAGE_PROPRE.indexOf(v)>=0?"":v);return v;}
  /* les espaces de la personne : un par rôle de Gestion, un seul « Terrain » pour les deux rôles de terrain */
  function espaces(tr){var out=[],t=false;(tr||[]).forEach(function(r){if(TERRAIN.indexOf(r)>=0){if(!t){t=true;out.push({code:"terrain",lib:"Mode terrain",page:"terrain.html"});}}
      else if(r==="commercant")out.push({code:"commercant",lib:ROLES.commercant,page:"commercant.html"});
      else out.push({code:r,lib:ROLES[r]||r,page:null});});return out;}
  function bandeau(tr,o){o=o||{};var ici=o.ici||"gestion",vu=o.vue||"";var old=document.getElementById("rb");if(old)old.remove();
    var es=espaces(tr);if(es.length<2)return null;
    var d=document.createElement("div");d.id="rb";d.className="rb";d.setAttribute("role","navigation");d.setAttribute("aria-label","Choisir l’espace à afficher");
    var t=document.createElement("span");t.className="rb_t";t.textContent="Voir l’écran :";d.appendChild(t);
    function puce(e){var on=ici==="gestion"?(!e&&!vu)||(e&&!e.page&&e.code===vu):!!e&&e.code===ici;
      var a=document.createElement("button");a.type="button";a.className="rb_p"+(on?" on":"");if(on)a.setAttribute("aria-current","page");
      a.textContent=e?e.lib:"Tous mes rôles";var aide=e?(AIDE[e.code]||"Affiche uniquement l’écran de ce rôle."):"Affiche tout ce que vos accès permettent, rôles réunis, dans Gestion de l’ACRB.";a.title=aide;a.setAttribute("data-aide",aide);
      if(e)a.setAttribute("data-espace",e.code);
      a.onclick=function(){if(e&&e.page){location.assign(e.page);return;}var code=e?e.code:"";store("acrb_vue",code);
        location.assign(ici==="gestion"?location.pathname+(code?"?vue="+code:"")+location.hash:"index.html"+(code?"?vue="+code:""));};d.appendChild(a);}
    puce(null);es.forEach(puce);
    if(ici==="gestion"&&vu){var n=document.createElement("span");n.className="rb_n";n.textContent="Vous voyez l’écran « "+(ROLES[vu]||vu)+" » seulement.";d.appendChild(n);}
    var av=o.avant,top=document.querySelector("body > .top");
    if(o.fin&&o.fin.appendChild){o.fin.appendChild(d);}
    else if(av&&av.parentNode)av.parentNode.insertBefore(d,av);
    else if(top&&top.nextElementSibling){top.parentNode.insertBefore(d,top.nextElementSibling);d.classList.add("rb_haut");}
    else document.body.insertBefore(d,document.body.firstChild);
    return d;}
  window.ESPACES={ROLES:ROLES,AIDE:AIDE,vue:vue,espaces:espaces,bandeau:bandeau};
})();
