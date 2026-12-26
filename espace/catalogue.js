/* Boutiques connectées, écran du commerçant (demande 83, Karim 02/12/2026 ; plan de Fable, écrans C1, C3, C6, C7).
   Un seul bouton « Connecter ma boutique en ligne » : l'adresse de sa fiche est reprise, le type de boutique (WooCommerce, Shopify,
   autre site) est reconnu seul, le catalogue est copié en APERÇU ; rien n'apparaît dans la fiche publique avant « Publier dans ma fiche ».
   Toutes les règles sont dans la base (bce/catalogue.sql) et la fonction Edge acrb-catalogue ; cet écran affiche et appelle.
     CATALOGUE.commercant(boite, sb, {onglet})   onglet : bouton d'onglet à montrer seulement si l'interrupteur est allumé
     CATALOGUE.deviner(adresse)                   reconnaissance rapide par l'adresse (avant tout appel)                       */
(function(){
if(window.CATALOGUE)return;
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function prix(c,d){if(c==null)return "";var t=(c/100).toFixed(2).replace(".",",");return (d&&d!=="EUR"?t+" "+d:t+" €");}
function depuis(d){if(!d)return "";var m=Math.round((Date.now()-new Date(d).getTime())/60000);if(m<2)return "à l’instant";if(m<60)return "il y a "+m+" min";var h=Math.round(m/60);if(h<48)return "il y a "+h+" h";return "le "+String(d).slice(8,10)+"/"+String(d).slice(5,7)+"/"+String(d).slice(0,4);}
var NOMS={woocommerce:"WooCommerce",shopify:"Shopify",generique:"site web (flux ou balises produits)"};
function deviner(a){a=String(a||"").toLowerCase();if(/\.myshopify\.com/.test(a))return "shopify";if(/\/wp-json\/wc\/|\/product-category\/|\/produit\//.test(a))return "woocommerce";if(/\.xml(\?|$)/.test(a))return "generique";return null;}
var CSS='.cat{--n:#14233c;--l:#dfe3ea;--m:#5f6675;--g:#1f8a4c;--b:#b23a2b;--a:#8a5a00}.cat *{box-sizing:border-box}'+
 '.ct_t{font:800 20px/1.2 "Libre Franklin",Arial,sans-serif;margin:0 0 6px;color:#111}.ct_p{font-size:15px;color:var(--m);margin:0 0 12px;max-width:68ch}'+
 '.ct_mag{border:1px solid var(--l);background:#fff;padding:18px;margin:0 0 14px}.ct_mag h3{font:800 17px "Libre Franklin",Arial,sans-serif;margin:0 0 10px;color:#111;overflow-wrap:anywhere}'+
 '.ct_row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:end}.ct_row label{display:grid;gap:4px;font-size:13.5px;color:var(--m);min-width:0}'+
 '.ct_row input{width:100%;min-width:0;padding:12px;border:1px solid #c6ccd6;font:16px "Source Sans 3",Arial,sans-serif;background:#fff}'+
 '.cat button.cb{padding:12px 16px;border:1px solid var(--n);background:var(--n);color:#fff;font:700 15px "Libre Franklin",Arial,sans-serif;cursor:pointer;min-height:46px;line-height:1.2;white-space:normal}'+
 '.cat button.cb.o{background:#fff;color:var(--n)}.cat button.cb.r{background:#fff;color:var(--b);border-color:var(--b)}.cat button.cb.g{background:var(--g);border-color:var(--g)}.cat button.cb:disabled{opacity:.55;cursor:wait}'+
 '.ct_hint{font-size:13.5px;color:var(--m);margin:8px 0 12px;min-height:1.2em}.ct_hint b{color:var(--n)}'+
 '.ct_st{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;padding:12px 14px;margin:0 0 12px;font-size:15px;border:1px solid var(--l);background:#f6f7fa}.ct_st.ok{background:#eef6f0;border-color:#a9d3b6;color:#1f4d2b}.ct_st.w{background:#fff6e5;border-color:#e3c27a;color:#6b4500}.ct_st.ko{background:#fbeaea;border-color:#d9a0a0;color:#7d241a}'+
 '.ct_pill{display:inline-block;font:700 11.5px "Libre Franklin",Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase;padding:4px 8px;background:var(--n);color:#fff}'+
 '.ct_k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 12px}.ct_k div{border:1px solid var(--l);padding:10px 12px;background:#fff;min-width:0}.ct_k b{display:block;font:800 24px/1.1 "Libre Franklin",Arial,sans-serif;color:var(--n)}.ct_k span{font-size:13px;color:var(--m)}'+
 '.ct_g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:6px 0 12px}.ct_a{border:1px solid var(--l);background:#fff;display:flex;flex-direction:column;min-width:0}'+
 '.ct_a .im{aspect-ratio:1/1;background:#eef0f4;display:flex;align-items:center;justify-content:center;color:var(--m);font-size:12px;overflow:hidden}.ct_a img{width:100%;height:100%;object-fit:cover;display:block}'+
 '.ct_a .tx{padding:8px 10px 10px;display:grid;gap:2px;min-width:0}.ct_a b{font:700 14px/1.25 "Source Sans 3",Arial,sans-serif;color:#111;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'+
 '.ct_a .px{font:800 15px "Libre Franklin",Arial,sans-serif;color:var(--n)}.ct_a .px s{color:var(--m);font-weight:600;font-size:12.5px;margin-left:6px}.ct_a .ko{font-size:12px;color:var(--b);font-weight:700}'+
 '.ct_b{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.ct_w{font-size:13px;color:var(--a);margin:0 0 10px;padding-left:18px}.ct_msg{margin:0 0 12px}.ct_msg:empty{display:none}'+
 '.ct_ok{background:#eef6f0;border:1px solid #a9d3b6;color:#1f4d2b;padding:12px 14px;font-size:15px}.ct_ko{background:#fbeaea;border:1px solid #d9a0a0;color:#7d241a;padding:12px 14px;font-weight:600;font-size:15px}'+
 '.ct_ray{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.ct_ray i{font-style:normal;font-size:13px;border:1px solid var(--l);padding:3px 8px;background:#fff;color:#333}'+
 '.ct_note{font-size:13px;color:var(--m);margin:10px 0 0;line-height:1.45}'+
 '@media(max-width:760px){.ct_g{grid-template-columns:repeat(2,minmax(0,1fr))}.ct_row{grid-template-columns:1fr}.ct_row .cb{width:100%}.ct_b .cb{flex:1 1 100%}}';
function style(){if(document.getElementById("ct_css"))return;var s=document.createElement("style");s.id="ct_css";s.textContent=CSS;document.head.appendChild(s);}
function msg(z,ok,t){if(!z)return;z.innerHTML='<div class="'+(ok?'ct_ok':'ct_ko')+'" role="'+(ok?'status':'alert')+'">'+(ok?'✓ ':'')+esc(t)+'</div>';}
function deux(b,t,faire){b.onclick=function(){if(b.dataset.sur!=="1"){b.dataset.sur="1";b.dataset.t0=b.textContent;b.textContent=t;setTimeout(function(){if(b.dataset.sur==="1"&&!b.disabled){b.dataset.sur="";b.textContent=b.dataset.t0;}},6000);return;}b.dataset.sur="";faire();};}
function edge(sb,corps){if(!(sb.functions&&sb.functions.invoke))return Promise.resolve({ok:false,erreur:"Service indisponible"});
  return sb.functions.invoke("acrb-catalogue",{body:corps}).then(function(x){if(x.error){return (x.error.context&&x.error.context.json?x.error.context.json():Promise.resolve(null)).then(function(j){return {ok:false,erreur:(j&&j.erreur)||"Service momentanément indisponible"};},function(){return {ok:false,erreur:"Service momentanément indisponible"};});}return x.data||{ok:false,erreur:"Réponse vide"};},function(){return {ok:false,erreur:"Service momentanément indisponible"};});}
function grille(arts){if(!arts||!arts.length)return '<p class="ct_p">Aucun article lu.</p>';
  return '<div class="ct_g">'+arts.slice(0,24).map(function(a){var pc=a.prix_cents,pb=a.prix_barre_cents;
    return '<div class="ct_a"><div class="im">'+(a.photo?'<img src="'+esc(a.photo)+'" alt="'+esc(a.nom)+'" loading="lazy" referrerpolicy="no-referrer">':'sans photo')+'</div><div class="tx"><b>'+esc(a.nom)+'</b><span class="px">'+(pc!=null?prix(pc,a.devise):'prix sur le site')+(pb?'<s>'+prix(pb,a.devise)+'</s>':'')+'</span>'+(a.disponible===false?'<span class="ko">Épuisé</span>':'')+'</div></div>';}).join("")+'</div>';}

function commercant(boite,sb,opt){opt=opt||{};style();boite.classList.add("cat");boite.innerHTML='<p class="ct_p">Chargement…</p>';
  function charger(){return sb.rpc("acrb_catalogue_ma_boutique").then(function(x){
    if(x.error){boite.innerHTML='<div class="ct_ko" role="alert">Votre boutique en ligne ne peut pas être affichée pour le moment.</div>';try{console.warn("acrb_catalogue_ma_boutique",x.error);}catch(e){}return;}
    var d=x.data||{};if(opt.onglet)opt.onglet.hidden=!d.actif;
    if(!d.actif){boite.innerHTML='<p class="ct_p">Le branchement des boutiques en ligne ouvre bientôt.</p>';return;}
    var ms=d.magasins||[];if(!ms.length){boite.innerHTML='<p class="ct_p">Aucun commerce n’est relié à votre compte.</p>';return;}
    boite.innerHTML='<p class="ct_p">Vous vendez déjà sur votre site (WooCommerce, Shopify ou un autre système) ? Un seul bouton : vos rayons et vos articles apparaissent dans votre fiche Shopping Brabant, à nos couleurs. Rien n’est montré au public avant votre accord, et rien n’est jamais modifié sur votre site.</p>'+ms.map(function(m,i){return '<div class="ct_mag" id="ct_m'+i+'" data-mag="'+esc(m.id)+'"></div>';}).join("");
    ms.forEach(function(m,i){carte(document.getElementById("ct_m"+i),m);});});}
  function carte(z,m){var c=m.connexion,co=c&&c.etat!=="deconnecte";var h=[];
    h.push('<h3>'+esc(m.enseigne||"Mon commerce")+'</h3>');
    var FORM='<div class="ct_form"'+(co?' hidden':'')+'><div class="ct_row"><label>Adresse de votre boutique en ligne<input type="url" inputmode="url" autocomplete="url" placeholder="https://www.ma-boutique.be" value="'+esc((co&&c.url)||m.site_web||"")+'" data-aide="L’adresse de votre site de vente. Nous reconnaissons seuls WooCommerce, Shopify, ou tout site qui publie un flux Google Shopping ou des fiches produits."></label>'+
      '<button type="button" class="cb" data-k="connecter" data-aide="Lit votre catalogue (rayons, articles, prix, photos) et vous en montre un aperçu. Rien n’est publié sans votre accord.">Connecter ma boutique en ligne</button></div><p class="ct_hint" aria-live="polite"></p></div>';
    if(co){var cls=c.etat==="ok"?(c.publie?"ok":""):(c.etat==="pause"?"ko":"w");
      h.push('<div class="ct_st '+cls+'" role="status"><span class="ct_pill">'+esc(NOMS[c.systeme]||c.systeme)+'</span><span>'+(c.etat==='pause'?'<b>Caché du public pour le moment</b> · ':c.publie?'<b>En ligne dans votre fiche</b> · ':'<b>Aperçu, pas encore publié</b> · ')+esc(c.nb_articles)+' article(s) · lu '+esc(depuis(c.derniere_lecture))+'</span></div>');
      if(c.etat!=="ok")h.push('<div class="ct_st '+(c.etat==="pause"?"ko":"w")+'" role="alert">'+(c.etat==="pause"?'Votre boutique ne répond plus depuis trois essais : vos articles sont gardés mais cachés du public. Ils reviennent seuls dès qu’elle répond. ':'Dernière lecture impossible. ')+(c.derniere_erreur?'Raison : '+esc(c.derniere_erreur)+'.':'')+'</div>');
      h.push('<div class="ct_b">'+(c.publie?'<button type="button" class="cb o" data-k="depub" data-aide="Retire vos articles de votre fiche publique. Ils restent prêts : vous pourrez les remettre d’un geste.">Retirer de ma fiche</button>':'<button type="button" class="cb g" data-k="pub" data-aide="Montre ces articles dans votre fiche Shopping Brabant. Les clients achètent ensuite sur votre propre site.">Publier dans ma fiche</button>')+
        '<button type="button" class="cb o" data-k="relire" data-aide="Relit maintenant votre boutique pour mettre à jour prix, photos et stock. Elle est aussi relue toute seule chaque nuit.">Relire ma boutique</button>'+
        '<button type="button" class="cb o" data-k="changer" data-aide="Indiquer une autre adresse de boutique en ligne. L’aperçu sera refait avant toute publication.">Changer d’adresse</button>'+
        '<button type="button" class="cb r" data-k="deco" data-aide="Débranche votre boutique : les articles disparaissent de votre fiche. Rien n’est effacé chez vous.">Déconnecter</button></div>');
      h.push(FORM);h.push('<div class="ct_msg"></div>');
      h.push('<div class="ct_k"><div><b>'+esc(c.nb_articles)+'</b><span>articles</span></div><div><b>'+esc(c.nb_rayons)+'</b><span>rayons</span></div><div><b>'+(c.publie?'Oui':'Non')+'</b><span>public</span></div></div>');
      if(m.rayons&&m.rayons.length)h.push('<div class="ct_ray">'+m.rayons.slice(0,30).map(function(r){return '<i>'+esc(r.nom)+'</i>';}).join("")+'</div>');
      var av=(c.avertissements||[]);if(av.length)h.push('<ul class="ct_w">'+av.map(function(a){return '<li>'+esc(a)+'</li>';}).join("")+'</ul>');
      h.push(grille(m.articles));
      h.push('<p class="ct_note">Adresse lue : '+esc(c.url)+'. Lecture seule, par les accès publics de votre boutique : aucun mot de passe, aucune clé, aucune modification chez vous. Les acheteurs paient sur votre site, avec vos conditions.</p>');
    }
    if(!co){h.push(FORM);h.push('<div class="ct_msg"></div>');}
    z.innerHTML=h.join("");
    var inp=z.querySelector("input"),hint=z.querySelector(".ct_hint"),zm=z.querySelector(".ct_msg"),form=z.querySelector(".ct_form");
    function indice(){var s=deviner(inp.value);hint.innerHTML=inp.value.trim()?(s?'Boutique reconnue : <b>'+esc(NOMS[s])+'</b>.':'Le type de boutique sera reconnu à la connexion.'):'Collez l’adresse de votre site de vente.';}
    inp.addEventListener("input",indice);indice();
    function apercu(b,url){b.disabled=true;var t0=b.textContent;b.textContent="Lecture de votre boutique…";zm.innerHTML="";
      edge(sb,{action:"apercu",magasin:m.id,url:url||undefined}).then(function(r){b.disabled=false;b.textContent=t0;
        if(!r||!r.ok){msg(zm,false,(r&&r.erreur)||"Lecture impossible");return;}
        var t=r.nb_articles+" article(s) lus ("+(NOMS[r.systeme]||r.systeme)+"). "+(r.enregistre&&r.enregistre.publie?"Votre fiche est à jour.":"Vérifiez l’aperçu ci-dessous, puis touchez « Publier dans ma fiche ».");
        charger().then(function(){msg(boite.querySelector('[data-mag="'+m.id+'"] .ct_msg'),true,t);});});}
    z.querySelector('[data-k="connecter"]').onclick=function(){var v=inp.value.trim();if(!v){msg(zm,false,"Indiquez l’adresse de votre boutique en ligne.");inp.focus();return;}apercu(this,v);};
    if(!co)return;
    var bp=z.querySelector('[data-k="pub"]');if(bp)bp.onclick=function(){bp.disabled=true;sb.rpc("acrb_catalogue_publier",{p_magasin:m.id,p_publier:true}).then(function(x){bp.disabled=false;if(x.error){msg(zm,false,"Publication impossible : "+String((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message)||"").replace(/^.*?: /,""));return;}charger();});};
    var bd=z.querySelector('[data-k="depub"]');if(bd)deux(bd,"Toucher encore pour retirer",function(){bd.disabled=true;sb.rpc("acrb_catalogue_publier",{p_magasin:m.id,p_publier:false}).then(function(x){bd.disabled=false;if(x.error){msg(zm,false,"Impossible de retirer pour le moment.");return;}charger();});});
    z.querySelector('[data-k="relire"]').onclick=function(){apercu(this,c.url);};
    z.querySelector('[data-k="changer"]').onclick=function(){form.hidden=false;inp.focus();inp.select();};
    var bx=z.querySelector('[data-k="deco"]');deux(bx,"Toucher encore pour déconnecter",function(){bx.disabled=true;sb.rpc("acrb_catalogue_deconnecter",{p_magasin:m.id}).then(function(x){bx.disabled=false;if(x.error){msg(zm,false,"Impossible de déconnecter pour le moment.");return;}charger();});});}
  return charger();}
window.CATALOGUE={commercant:commercant,deviner:deviner};
})();
