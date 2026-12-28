/* Premier usage (demande 149, lot 7, D4) : 1) carte d'accueil à la première visite, par rôle (trois gestes, une phrase sur le rôle),
   dans Gestion, l'espace commerçant et le mode terrain ; 2) rubrique « Invitations » de Gestion : préparer les invitations en brouillons.
   Pur affichage : les droits restent ceux de la base (acrb_mes_roles, acrb_invitations_*, bce/invitations_lot.sql).
   La session est lue dans le stockage du navigateur (le jeton du client Supabase) : aucun secret, seule la clé publique figure ici.
   « Déjà vu » se retient sur cet appareil, par adresse et par rôle ; ?bienvenue=1 dans l'adresse (lien du courriel d'invitation) la remontre. */
(function(){
if(window.ACCUEIL_ROLE)return;
var SB="https://movoukcjirtjnqjgwndw.supabase.co",KEY="sb_publishable_jVXX4nAfC5F0wzj_FedaAQ_WhzzN_O6";
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function lang(){return (document.documentElement.lang||"fr").slice(0,2)==="nl"?"nl":"fr";}
function session(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-[a-z0-9]+-auth-token$/.test(k)){var s=JSON.parse(localStorage.getItem(k));if(s&&s.access_token)return s;}}}catch(e){}return null;}
function rpc(nom,args){var s=session();if(!s)return Promise.resolve({error:{message:"Session absente"}});
  return fetch(SB+"/rest/v1/rpc/"+nom,{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+s.access_token,"Content-Type":"application/json"},body:JSON.stringify(args||{})})
    .then(function(r){return r.json().catch(function(){return null;}).then(function(d){return r.ok?{data:d}:{error:{message:(d&&d.message)||"Erreur "+r.status}};});})
    .catch(function(){return {error:{message:"Réseau indisponible"}};});}

/* ---------- 1. Accueil par rôle ---------- */
var PAGE=/commercant\.html/.test(location.pathname)?"commercant":/terrain\.html/.test(location.pathname)?"terrain":"gestion";
var PRIO={gestion:["admin","tresorier","ca","benevole_admin","marketing","fondateur","mainteneur","benevole_terrain","terrain_troncon"],commercant:["commercant"],terrain:["terrain_troncon","benevole_terrain","ca","admin"]};
var NOMS={admin:"Administrateur de la plateforme",tresorier:"Trésorier",ca:"Conseil d’administration",benevole_admin:"Bénévole administratif",marketing:"Marketing",fondateur:"Fondateur de la plateforme",mainteneur:"Responsable des mises à jour",commercant:"Commerçant",benevole_terrain:"Bénévole terrain",terrain_troncon:"Tronçon de terrain confié"};
var NOMS_NL={commercant:"Handelaar",benevole_terrain:"Terreinvrijwilliger",terrain_troncon:"Toegewezen straatdeel",ca:"Raad van bestuur",tresorier:"Penningmeester"};
/* chaque geste : [adresse dans Gestion | "tab:xxx" (onglet de la page) | "clic:#id" (bouton de la page) | "" (texte seul), bouton, aide, phrase] */
var ACC={
  admin:{p:"Vous ouvrez les accès, vous voyez tous les écrans et vous répondez de la plateforme. Rien ne part à des membres sans votre validation.",g:[
    ["#/association/acces","Voir qui a accès","Ouvre la liste des accès : qui a quel rôle, et les liens d’invitation en attente.","Voyez qui a déjà un accès, et lequel."],
    ["#/association/invitations","Préparer les invitations","Prépare en brouillon les invitations des membres ; rien ne part sans votre validation.","Préparez les invitations : ce sont des brouillons, vous les relisez avant qu’elles entrent dans la file d’envoi."],
    ["#/association/demandes","Suivre les demandes","Ouvre le registre des demandes : ce qui est fait, en cours ou à faire.","Suivez les demandes : ce qui est fait, en cours, à faire."]]},
  tresorier:{p:"Vous suivez l’argent de l’association : factures, impayés, domiciliations. Les gestes d’argent restent à vous.",g:[
    ["#/finances/tableau-de-bord","Ouvrir le tableau de bord","Ouvre le tableau de bord des finances : ce qui est facturé, encaissé et en retard.","Regardez où en sont les finances."],
    ["#/finances/impayes","Voir les impayés","Ouvre les impayés par ancienneté ; les rappels se préparent en brouillons que vous validez.","Passez en revue les impayés : les rappels sont des brouillons, vous validez."],
    ["#/finances/factures","Ouvrir les factures","Ouvre la liste des factures et des notes de crédit.","Retrouvez ou créez une facture."]]},
  ca:{p:"Vous êtes administrateur : vous préparez les réunions, vous votez, vous signez les décisions du conseil.",g:[
    ["#/conseil/reunions","Ouvrir les réunions","Ouvre les réunions et procès-verbaux du conseil et des assemblées.","Ouvrez les réunions et les procès-verbaux."],
    ["#/conseil/votes","Voir les votes","Ouvre les votes en cours du conseil.","Votez sur ce qui est en cours."],
    ["#/conseil/ag-prete","Préparer l’assemblée","Ouvre « AG : prête ? » : ce qui manque avant la convocation.","Contrôlez que l’assemblée générale est prête à être convoquée."]]},
  benevole_admin:{p:"Vous tenez le registre et les fiches : coordonnées justes, fiches complètes. Les décisions restent au conseil.",g:[
    ["#/commercants/membres","Ouvrir le registre","Ouvre le registre des membres pour compléter les coordonnées.","Complétez le registre des membres."],
    ["#/commercants/fiches","Ouvrir les fiches","Ouvre les fiches des commerces.","Vérifiez les fiches des commerces."],
    ["#/association/demandes","Voir les demandes","Ouvre le registre des demandes : ce qui est fait, en cours ou à faire.","Suivez les demandes en cours."]]},
  marketing:{p:"Vous faites connaître la rue de Brabant : tâches, agenda, cahier des charges et chiffres sont dans votre espace.",g:[
    ["#/conseil/marketing","Ouvrir mon espace","Ouvre l’espace marketing : tâches, agenda, cahier des charges, feuille de route, chiffres.","Ouvrez votre espace marketing."],
    ["","","","Lisez le cahier des charges et la feuille de route : ils disent ce qui est attendu."],
    ["","","","Prenez une tâche à votre nom et suivez les chiffres de fréquentation."]]},
  fondateur:{p:"Vous suivez la plateforme et ses réglages. Le menu en haut mène à chaque écran ; chaque bouton explique son effet au survol.",g:[
    ["#/association/prix-ia","Voir le prix de l’aide de l’IA","Ouvre le prix de l’aide de l’IA et ce qu’elle coûte.","Voyez ce que coûte l’aide de l’IA."],["","","","Ouvrez le menu pour parcourir les écrans."],["","","","Un doute sur un bouton : laissez la souris dessus."]]},
  mainteneur:{p:"Vous suivez les mises à jour de la plateforme. Le menu en haut mène à chaque écran ; chaque bouton explique son effet au survol.",g:[
    ["#/association/demandes","Voir les demandes","Ouvre le registre des demandes : ce qui est fait, en cours ou à faire.","Suivez les demandes."],["","","","Ouvrez le menu pour parcourir les écrans."],["","","","Un doute sur un bouton : laissez la souris dessus."]]},
  commercant:{p:"Voici votre espace : vos commerces, vos factures et vos démarches avec l’ACRB. Tout se fait ici, sans papier.",
    nl:"Dit is uw ruimte: uw handelszaken, uw facturen en uw stappen bij de ACRB. Alles gebeurt hier, zonder papier.",g:[
    ["tab:commerce","Vérifier mon commerce","Ouvre l’onglet « Ce commerce » : fiche, photos, boutique en ligne.","Vérifiez que la fiche de votre commerce est juste : c’est ce que voient vos clients.",
      "Ouvrir mijn handelszaak","Controleer of de fiche van uw zaak klopt: dat zien uw klanten."],
    ["tab:societe","Voir mes cotisations","Ouvre l’onglet « Ma société » : cotisations, factures, domiciliation.","Consultez votre cotisation et vos factures, et réglez-les en un geste.",
      "Mijn bijdragen bekijken","Bekijk uw bijdrage en uw facturen en betaal ze in één klik."],
    ["tab:moi","Compléter mes coordonnées","Ouvre l’onglet « Moi » : coordonnées, charte, avis.","Gardez vos coordonnées à jour pour recevoir les nouvelles de l’association.",
      "Mijn gegevens aanvullen","Houd uw gegevens up-to-date om het nieuws van de vereniging te ontvangen."]]},
  benevole_terrain:{p:"Vous validez les commerces sur place, un bout de rue après l’autre. Un doute : passez au suivant, rien n’est perdu.",
    nl:"U valideert de handelszaken ter plaatse, straatdeel na straatdeel. Twijfel? Ga naar de volgende, er gaat niets verloren.",g:[
    ["clic:#where","Choisir mon tronçon","Ouvre la liste des bouts de rue pour choisir celui où vous travaillez.","Choisissez le bout de rue où vous travaillez.","Mijn straatdeel kiezen","Kies het straatdeel waar u werkt."],
    ["clic:#gps","Où suis-je ?","Le téléphone trouve le bout de rue où vous êtes et l’ouvre directement.","Ou laissez le téléphone trouver où vous êtes.","Waar ben ik?","Of laat de telefoon uw locatie vinden."],
    ["","","","Touchez un commerce pour ouvrir sa fiche, puis validez ce que vous voyez sur place.","","Tik op een zaak om de fiche te openen en valideer wat u ter plaatse ziet."]]}
};
ACC.terrain_troncon={p:"Un bout de rue vous est confié : vous validez ses commerces sur place. Un doute : passez au suivant.",nl:"Een straatdeel is aan u toegewezen: u valideert de zaken ter plaatse. Twijfel? Ga naar de volgende.",g:ACC.benevole_terrain.g};
var TERRAIN_DEPUIS_GESTION=[["terrain.html","Ouvrir le mode terrain","Ouvre le mode terrain, fait pour le téléphone : valider les commerces sur place.","Ouvrez le mode terrain sur votre téléphone : c’est là que vous travaillez.","Terreinmodus openen","Open de terreinmodus op uw telefoon: daar werkt u."],
  ["","","","Choisissez votre bout de rue, ou laissez le téléphone trouver où vous êtes.","","Kies uw straatdeel, of laat de telefoon uw locatie vinden."],
  ["","","","Touchez un commerce pour ouvrir sa fiche, puis validez ce que vous voyez sur place.","","Tik op een zaak om de fiche te openen en valideer wat u ter plaatse ziet."]];
var TX={fr:{bienvenue:"Bienvenue",premiere:"Première visite",role:"Votre rôle",trois:"Trois gestes pour commencer",compris:"J’ai compris",comprisA:"Ferme ce message et ne le remontre plus sur cet appareil.",plus:"Plus tard",plusA:"Ferme ce message pour cette visite ; il reviendra à la prochaine.",aussi:"Vous avez aussi",ar:"Premiers pas",arA:"Réaffiche l’accueil de votre rôle : trois gestes pour commencer."},
  nl:{bienvenue:"Welkom",premiere:"Eerste bezoek",role:"Uw rol",trois:"Drie stappen om te beginnen",compris:"Begrepen",comprisA:"Sluit dit bericht en toon het niet meer op dit toestel.",plus:"Later",plusA:"Sluit dit bericht voor dit bezoek; het komt de volgende keer terug.",aussi:"U hebt ook",ar:"Eerste stappen",arA:"Toont opnieuw het onthaal voor uw rol: drie stappen om te beginnen."}};
var CSS_A='.ar{box-sizing:border-box;margin:0 0 16px;padding:16px 18px;background:#fff;border:1px solid var(--line,#dfe3ea);border-left:6px solid var(--brick,#b23a2b);font-family:"Source Sans 3","Segoe UI",Arial,sans-serif;color:var(--ink,#14233c);max-width:960px}'+
  '.ar *{box-sizing:border-box}.ar small.ar_e{display:block;font:800 12.5px "Libre Franklin",Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--brick,#b23a2b)}'+
  '.ar h2{margin:2px 0 6px;font:800 22px/1.2 "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c);overflow-wrap:anywhere}.ar p{margin:0 0 10px;font-size:16px;line-height:1.45}.ar .ar_aussi{font-size:14px;color:var(--muted,#5f6675)}'+
  '.ar h3{margin:12px 0 6px;font:800 15px "Libre Franklin",Arial,sans-serif}.ar ol{margin:0;padding:0;list-style:none;display:grid;gap:8px;counter-reset:ar}'+
  '.ar li{counter-increment:ar;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;border:1px solid var(--line,#dfe3ea);padding:8px 12px;min-width:0}'+
  '.ar li:before{content:counter(ar);flex:none;width:28px;height:28px;border-radius:50%;background:var(--navy,#14233c);color:#fff;font:800 15px/28px "Libre Franklin",Arial,sans-serif;text-align:center}'+
  '.ar li span{flex:1 1 220px;min-width:0;font-size:15.5px;overflow-wrap:anywhere}.ar .ar_b{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:8px 14px;font:700 14.5px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);text-decoration:none;cursor:pointer;max-width:100%;text-align:center}'+
  '.ar .ar_b.p{background:var(--navy,#14233c);color:#fff}.ar .ar_f{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}'+
  '#ar_ouvrir{display:inline-flex;align-items:center;min-height:44px;padding:6px 12px;margin-left:10px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid #c6ccd6;background:#fff;color:#14233c;cursor:pointer}';
function cleVu(email,role){return "acrb_accueil|"+String(email||"").toLowerCase()+"|"+role;}
function vu(email,role){try{return !!localStorage.getItem(cleVu(email,role));}catch(e){return false;}}
function marquer(email,roles){try{roles.forEach(function(r){localStorage.setItem(cleVu(email,r),new Date().toISOString().slice(0,10));});}catch(e){}}
function prenom(u){var n=(u&&u.user_metadata&&(u.user_metadata.full_name||u.user_metadata.name))||"";n=String(n).trim().split(/\s+/)[0]||"";if(n)return n;var e=String((u&&u.email)||"").split("@")[0].replace(/[._-]+/g," ").trim().split(" ")[0];return e?e.charAt(0).toUpperCase()+e.slice(1):"";}
function choisir(roles){var p=PRIO[PAGE]||[],r=null;for(var i=0;i<p.length;i++)if(roles.indexOf(p[i])>=0){r=p[i];break;}
  if(!r&&PAGE==="terrain")r="benevole_terrain";return r;}
function lancer(role,roles,u,force){
  var fiche=ACC[role];if(!fiche)return;var email=(u&&u.email)||"";
  if(!force&&vu(email,role))return;
  var l=lang(),t=TX[l],nl=l==="nl",ex=$("ar_carte");if(ex)ex.remove();
  var gestes=(PAGE==="gestion"&&/^(benevole_terrain|terrain_troncon)$/.test(role))?TERRAIN_DEPUIS_GESTION:fiche.g;
  var autres=(PAGE==="gestion"?roles.filter(function(r){return r!==role&&PRIO.gestion.indexOf(r)>=0;}):[]);
  var nom=(nl&&NOMS_NL[role])||NOMS[role]||role,pr=prenom(u);
  var steps=gestes.map(function(g){var txt=nl&&g[5]?g[5]:g[3],bt=nl&&g[4]?g[4]:g[1];
    var lien=/^(#|terrain\.html)/.test(g[0]);
    return '<li><span>'+esc(txt)+'</span>'+(g[0]&&bt?'<'+(lien?'a href="'+esc(g[0])+'"':'button type="button"')+' class="ar_b" data-ar="'+esc(g[0])+'" title="'+esc(g[2])+'" data-aide="'+esc(g[2])+'">'+esc(bt)+'</'+(lien?'a':'button')+'>':'')+'</li>';}).join("");
  var c=document.createElement("section");c.id="ar_carte";c.className="ar";c.setAttribute("role","region");c.setAttribute("aria-label",t.bienvenue);c.setAttribute("data-role",role);
  c.innerHTML='<small class="ar_e">'+esc(t.premiere)+'</small><h2>'+esc(t.bienvenue)+(pr?", "+esc(pr):"")+'</h2><p><b>'+esc(t.role)+' : '+esc(nom)+'.</b> '+esc((nl&&fiche.nl)||fiche.p)+'</p>'+
    (autres.length?'<p class="ar_aussi">'+esc(t.aussi)+' : '+esc(autres.map(function(r){return NOMS[r]||r;}).join(", "))+'.</p>':"")+
    '<h3>'+esc(t.trois)+'</h3><ol>'+steps+'</ol><div class="ar_f"><button type="button" class="ar_b p" data-ar="compris" title="'+esc(t.comprisA)+'" data-aide="'+esc(t.comprisA)+'">'+esc(t.compris)+'</button>'+
    '<button type="button" class="ar_b" data-ar="plus" title="'+esc(t.plusA)+'" data-aide="'+esc(t.plusA)+'">'+esc(t.plus)+'</button></div>';
  var cible=PAGE==="gestion"?$("grid"):PAGE==="commercant"?$("app"):document.querySelector(".wrap");
  if(!cible)return;
  var lisait=window.pageYOffset>40;/* demande 158 : la carte arrive après la base ; qui lit déjà plus bas n’est pas déplacé */
  var poser=function(){
  if(PAGE==="gestion")cible.parentNode.insertBefore(c,cible);
  else if(PAGE==="commercant")cible.insertBefore(c,cible.firstChild);
  else{/* mode terrain : la carte se pose en tête de page, jamais au-dessus de la liste des tronçons (elle en recouvrait « Fermer » et « Trouver le tronçon où je suis ») */
    c.style.margin="10px 12px";cible.insertBefore(c,cible.firstChild);}
  };if(window.ESPNAV&&ESPNAV.garder)ESPNAV.garder(poser);else{var h0=document.documentElement.scrollHeight;poser();if(lisait)window.scrollBy(0,document.documentElement.scrollHeight-h0);}
  if(PAGE!=="terrain")setTimeout(function(){if(!lisait&&window.pageYOffset<=40&&c.parentNode&&c.scrollIntoView)c.scrollIntoView({block:"start"});},400);
  function fermer(){var f=$("ar_fond");if(f)f.remove();else c.remove();}
  c.addEventListener("click",function(e){var b=e.target.closest("[data-ar]");if(!b)return;var k=b.getAttribute("data-ar");
    if(k==="compris"){marquer(email,[role].concat(autres));fermer();}
    else if(k==="plus"){fermer();}
    else{marquer(email,[role].concat(autres));
      if(/^tab:/.test(k)){var x=document.querySelector('nav.n1 [data-g="'+k.slice(4)+'"]');fermer();if(x)x.click();}
      else if(/^clic:/.test(k)){var y=document.querySelector(k.slice(5)),ouverte=document.querySelector("#trsheet.on");fermer();if(y&&!ouverte)y.click();}
      else{fermer();}}});
}
function demarrer(){
  var s=document.createElement("style");s.textContent=CSS_A;document.head.appendChild(s);
  var essais=0;(function attendre(){
    var se=session();
    if(!se){if(++essais<200)setTimeout(attendre,500);return;}
    rpc("acrb_mes_roles").then(function(x){
      var roles=(x&&x.data)||[];if(!Array.isArray(roles))roles=[];
      if(!roles.length){if(++essais<8)setTimeout(attendre,1500);return;}
      var role=choisir(roles);if(!role)return;
      var u=se.user||{},force=/[?&]bienvenue=1(&|$)/.test(location.search);
      window.ACCUEIL_ROLE.reouvrir=function(){lancer(role,roles,u,true);};
      lancer(role,roles,u,force);
      if(PAGE==="gestion"){var h=document.querySelector(".top");if(h&&!$("ar_ouvrir")){var b=document.createElement("button");b.type="button";b.id="ar_ouvrir";b.textContent=TX.fr.ar;b.title=TX.fr.arA;b.setAttribute("data-aide",TX.fr.arA);
        b.onclick=function(){lancer(role,roles,u,true);var c=$("ar_carte");if(c&&c.scrollIntoView)c.scrollIntoView({block:"start"});};h.appendChild(b);}}
    });})();
}
window.ACCUEIL_ROLE={acc:ACC,rpc:rpc,session:session,reouvrir:function(){}};

/* ---------- 2. Rubrique « Invitations » de Gestion ---------- */
var CSS_I='#ivl_box{display:grid;gap:12px;min-width:0}#ivl_box>*{min-width:0}#ivl_box .iv_b{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);cursor:pointer;max-width:100%;text-align:center}'+
  '#ivl_box .iv_b.p{background:var(--navy,#14233c);color:#fff}#ivl_box .iv_b:disabled{opacity:.5;cursor:default}#ivl_box label{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font-weight:700;font-size:15px}'+
  '#ivl_box select,#ivl_box input[type=search]{min-height:44px;padding:8px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff;max-width:100%}#ivl_box input[type=search]{flex:1 1 220px}'+
  '.iv_t{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.iv_t div{border:1px solid var(--line,#dfe3ea);padding:8px 12px}.iv_t b{display:block;font:800 26px/1.1 "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.iv_t span{font-size:13.5px;color:var(--muted,#5f6675)}'+
  '.iv_l{max-height:300px;overflow:auto;border:1px solid var(--line,#dfe3ea);padding:4px 10px}.iv_l div{display:flex;flex-wrap:wrap;gap:2px 12px;padding:5px 0;border-bottom:1px solid #eef0f4;font-size:14.5px;overflow-wrap:anywhere}.iv_l div:last-child{border-bottom:0}.iv_l em{font-style:normal;color:var(--muted,#5f6675)}'+
  '.iv_a{display:flex;flex-wrap:wrap;gap:8px}.iv_p{border-top:1px dashed var(--line,#dfe3ea);padding-top:10px}.iv_c{display:inline-flex;align-items:center;gap:6px;min-height:36px;margin:0 6px 6px 0;padding:2px 10px;border:1px solid #c6ccd6;background:#f5f7fa;font-size:14px}'+
  '.iv_m{font-weight:600;font-size:14.5px;color:var(--green,#1f8a4c)}.iv_m.bad{color:var(--brick,#b23a2b)}.iv_r button.iv_b{width:100%;justify-content:flex-start;text-align:left}';
var ROLES_IV={commercant:"Commerçant (membres du registre)",tresorier:"Trésorier",benevole_admin:"Bénévole administratif",benevole_terrain:"Bénévole terrain",marketing:"Marketing"};
var iv={box:null,roles:[],L:null,role:"commercant",choix:[],trouves:[],msg:"",ok:true,conf:false,charge:false,t:null};
var CANAL={courriel:"Courriel (brouillon)",sms:"SMS à envoyer",lettre:"Lettre à imprimer",injoignable:"Injoignable"};
function ivBtn(attr,txt,aide,cls,dis){return '<button type="button" class="iv_b'+(cls?" "+cls:"")+'" '+attr+(dis?" disabled":"")+' title="'+esc(aide)+'" data-aide="'+esc(aide)+'">'+esc(txt)+'</button>';}
function ivRoles(){return iv.roles.indexOf("admin")>=0?Object.keys(ROLES_IV):["commercant"];}
function ivRendre(){
  var b=iv.box,L=iv.L,h="";
  h+='<p>Prépare les invitations en brouillons : <b>rien ne part</b>. Le courriel porte un lien simple, jamais un courriel de connexion du fournisseur ; la personne se connecte avec Google ou avec le code SMS envoyé au nom de « Shopping Brabant ». Vous relisez, puis vous validez : les courriels entrent alors dans la file, et l’envoi reste le geste « Envoyer ».</p>';
  h+='<label>Rôle à inviter <select id="iv_role" title="Le rôle que recevront les personnes invitées." data-aide="Le rôle que recevront les personnes invitées. Le conseil est nommé par l’assemblée générale : il n’est pas proposé ici.">'+ivRoles().map(function(r){return '<option value="'+r+'"'+(r===iv.role?" selected":"")+'>'+esc(ROLES_IV[r])+'</option>';}).join("")+'</select></label>';
  if(iv.role==="commercant"){h+='<div class="iv_a">'+ivBtn('data-iv="preparer"',"Préparer les invitations de tous les membres","Prépare un brouillon par membre encore inscrit : courriel, sinon SMS, sinon lettre. Une personne déjà invitée est ignorée.","p")+'</div>';}
  else{h+='<div class="iv_p"><label>Qui ? <input type="search" id="iv_q" autocomplete="off" placeholder="Nom ou société d’un membre" aria-label="Chercher un membre à inviter" title="Cherchez un membre du registre à inviter à ce rôle." data-aide="Cherchez un membre du registre à inviter à ce rôle, puis touchez son nom pour l’ajouter."></label><div class="iv_r" id="iv_res">'+
    iv.trouves.map(function(m){return '<button type="button" class="iv_b" data-iv="ajouter" data-id="'+esc(m.id)+'" data-nom="'+esc(m.titre)+'" title="Ajoute cette personne à la liste." data-aide="Ajoute cette personne à la liste des invités.">'+esc(m.titre)+(m.detail?" — "+esc(m.detail):"")+'</button>';}).join("")+'</div>'+
    '<div>'+iv.choix.map(function(m){return '<span class="iv_c">'+esc(m.nom)+' <button type="button" class="iv_b" style="min-height:32px;padding:0 8px" data-iv="retirer" data-id="'+esc(m.id)+'" title="Retire cette personne de la liste." data-aide="Retire cette personne de la liste des invités." aria-label="Retirer '+esc(m.nom)+'">×</button></span>';}).join("")+'</div>'+
    '<div class="iv_a">'+ivBtn('data-iv="preparer"',"Préparer "+iv.choix.length+" invitation(s)","Prépare un brouillon par personne choisie, avec son lien personnel (valable 30 jours, un seul compte).","p",!iv.choix.length)+'</div></div>';}
  if(iv.msg)h+='<div class="iv_m'+(iv.ok?"":" bad")+'" role="status">'+esc(iv.msg)+'</div>';
  if(L&&L.lot){
    h+='<div class="iv_p"><b>Dernier lot : n° '+L.lot+' · '+esc(ROLES_IV[L.role]||L.role)+' · '+(L.statut==="brouillon"?"brouillon, à relire":"validé")+'</b></div><div class="iv_t" id="iv_tuiles"><div><b>'+L.lignes+'</b><span>invitations</span></div><div><b>'+L.courriels+'</b><span>courriels en brouillon</span></div><div><b>'+L.sms+'</b><span>SMS à envoyer</span></div><div><b>'+L.lettres+'</b><span>lettres à imprimer</span></div><div><b>'+L.injoignables+'</b><span>injoignables : à appeler</span></div></div>';
    h+='<div class="iv_l" id="iv_liste">'+(L.detail||[]).map(function(d){return '<div><b>'+esc(d.nom||"—")+'</b><em>'+esc(CANAL[d.canal]||d.canal)+'</em>'+(d.destinataire?'<em>'+esc(d.destinataire)+'</em>':"")+'</div>';}).join("")+'</div>';
    h+='<div class="iv_a">'+ivBtn('data-iv="csv"',"Télécharger la liste (CSV)","Télécharge les noms, canaux et textes de SMS ou de lettre à envoyer par un humain.");
    if(L.statut==="brouillon"){
      if(iv.conf)h+='<span class="iv_m bad" role="alert">Les '+L.courriels+' courriels entrent dans la file d’envoi. Rien ne part avant le geste « Envoyer ».</span>'+ivBtn('data-iv="valider"',"Confirmer la validation","Fait entrer les courriels du lot dans la file d’envoi.","p")+ivBtn('data-iv="non"',"Pas maintenant","Revient à la liste sans rien valider.");
      else h+=ivBtn('data-iv="conf"',"Valider le lot","Demande confirmation, puis fait entrer les courriels du lot dans la file d’envoi.","p")+ivBtn('data-iv="abandonner"',"Abandonner le lot","Marque les brouillons « annulés » et fait expirer les liens personnels : rien n’est effacé.");}
    h+='</div>';}
  else if(L)h+='<p class="soon">Aucun lot d’invitations pour l’instant.</p>';
  b.innerHTML=h;
}
function ivLire(){return rpc("acrb_invitations_lot_voir").then(function(x){if(x.error){iv.msg="La liste n’a pas pu être lue : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);iv.ok=false;iv.L=null;}else iv.L=x.data;ivRendre();});}
function cel(s){s=String(s==null?"":s);if(/^[=+\-@\t]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function ivCsv(){var L=iv.L||{};var t="\ufeff"+[["nom","canal","destinataire","texte"]].concat((L.detail||[]).map(function(d){return [d.nom,d.canal,d.destinataire,d.texte];})).map(function(r){return r.map(cel).join(";");}).join("\r\n");
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/csv;charset=utf-8"}));a.download="invitations-lot-"+L.lot+".csv";document.body.appendChild(a);a.click();a.remove();}
function ivClic(e){var b=e.target.closest("[data-iv]");if(!b)return;var k=b.getAttribute("data-iv");
  if(k==="ajouter"){var id=+b.getAttribute("data-id");if(!iv.choix.some(function(m){return m.id===id;}))iv.choix.push({id:id,nom:b.getAttribute("data-nom")});iv.trouves=[];ivRendre();}
  else if(k==="retirer"){var i2=+b.getAttribute("data-id");iv.choix=iv.choix.filter(function(m){return m.id!==i2;});ivRendre();}
  else if(k==="preparer"){b.disabled=true;iv.msg="";iv.conf=false;
    rpc("acrb_invitations_preparer",{p_role:iv.role,p_ids:iv.role==="commercant"?null:iv.choix.map(function(m){return m.id;})}).then(function(x){
      if(x.error){iv.ok=false;iv.msg="Rien n’a été préparé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);ivRendre();return;}
      var d=x.data||{};iv.ok=true;iv.msg=d.lot?d.lignes+" invitation(s) préparée(s) en brouillon. Rien n’est parti.":"Rien de nouveau : "+(d.deja||0)+" personne(s) déjà invitée(s).";iv.choix=[];iv.trouves=[];ivLire();});}
  else if(k==="csv")ivCsv();
  else if(k==="conf"){iv.conf=true;ivRendre();}
  else if(k==="non"){iv.conf=false;ivRendre();}
  else if(k==="valider"){b.disabled=true;rpc("acrb_invitations_lot_valider",{p_lot:iv.L.lot}).then(function(x){iv.conf=false;
      if(x.error){iv.ok=false;iv.msg="Rien n’a été validé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);}else{iv.ok=true;iv.msg=x.data.courriels+" courriel(s) sont entrés dans la file d’envoi. Rien n’est parti : l’envoi reste le geste « Envoyer ».";}ivLire();});}
  else if(k==="abandonner"){b.disabled=true;rpc("acrb_invitations_lot_annuler",{p_lot:iv.L.lot}).then(function(x){
      if(x.error){iv.ok=false;iv.msg="Rien n’a été abandonné : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);}else{iv.ok=true;iv.msg="Lot abandonné : "+x.data.abandonnes+" brouillon(s) marqué(s) « annulés », liens expirés.";}ivLire();});}
}
function ivSync(){
  var c=$("c_ivl"),g=$("grid");if(!c||!g)return;
  var ro=window.MES_ROLES||[],voit=!g.hidden&&!!session()&&["admin","ca","benevole_admin"].some(function(r){return ro.indexOf(r)>=0;});
  if(!voit){if(!c.hidden)c.hidden=true;return;}
  if(c.hidden)c.hidden=false;
  if(!iv.charge){iv.charge=true;iv.roles=ro.slice();ivLire();}
}
function ivInit(){iv.box=$("ivl_box");if(!iv.box)return;var s=document.createElement("style");s.textContent=CSS_I;document.head.appendChild(s);
  iv.box.addEventListener("click",ivClic);
  iv.box.addEventListener("change",function(e){if(e.target.id==="iv_role"){iv.role=e.target.value;iv.choix=[];iv.trouves=[];iv.msg="";iv.conf=false;ivRendre();}});
  iv.box.addEventListener("input",function(e){if(e.target.id!=="iv_q")return;var q=e.target.value;clearTimeout(iv.t);
    iv.t=setTimeout(function(){if(q.trim().length<2){iv.trouves=[];ivRendre();return;}
      rpc("acrb_recherche",{q:q}).then(function(x){iv.trouves=(x.data&&x.data.resultats||[]).filter(function(r){return r.type==="membre";});ivRendre();var i=$("iv_q");if(i){i.value=q;i.focus();}});},300);});
  setInterval(ivSync,600);ivSync();}

function init(){
  if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",init);return;}
  demarrer();if(PAGE==="gestion")ivInit();
}
init();
})();
