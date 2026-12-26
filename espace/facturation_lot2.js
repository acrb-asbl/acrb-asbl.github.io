/* Facturation « niveau professionnel », lot 2 (demande 110, Karim, 05/12/2026). Complète bce/facturation_pro.js :
     fiche client      panneau (adresse #/finances/clients/<clé>) : coordonnées, n° d'entreprise, Peppol, domiciliation, solde, toutes ses factures,
                       « Nouvelle facture pour ce client » (préremplit le facturier), pause des relances
     #/finances/articles         catalogue des prestations : cotisations (Paramètres), journée commerçante, articles libres (réglage facture_articles)
     #/finances/relances         + scénario de relances automatiques (J+7 aimable, J+21 ferme, J+45 lettre), « ce qui part demain », pause par client,
                                   lettres à préparer (le battement quotidien est un script sans IA : serveur/acrb-relances/relances.py)
     #/finances/export-comptable journal des ventes et encaissements d'une période (CSV), archive ZIP des PDF faite dans le navigateur,
                                   et journal des achats reçus par Peppol (bce/achats.js, demande 115)
   Droits : la base décide. Gestes d'argent et de relance : trésorier seul (body.treso) ; le catalogue : conseil et trésorier ; le reste se lit.
   Sans les fonctions de bce/facturation_lot2.sql, l'écran se replie sur ce que la liste des factures contient déjà.
   Expose window.FACTLOT2 = { init(sb, {roles}), donnees(FS), ficheClient(cle), zip(fichiers) }. */
(function(){
var sb=null,ROLES=[],FS=[],REG=null,PREV=null,OUVC=null,EXP={per:"mois"},PRET=false;
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var EURF=null;try{EURF=new Intl.NumberFormat("fr-BE",{style:"currency",currency:"EUR"});}catch(e){}
function eur(n){n=Math.round((+n||0)*100)/100;return EURF?EURF.format(n):n.toFixed(2).replace(".",",")+" €";}
function fmt(d){return d?String(d).slice(0,10).split("-").reverse().join("/"):"";}
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function auj(n){var d=new Date();d.setDate(d.getDate()+(n||0));return iso(d);}
function pl(n,s,p){return n+" "+(n>1?(p||s+"s"):s);}
function treso(){return document.body.classList.contains("treso");}
function peutCatalogue(){return ROLES.some(function(r){return ["ca","admin","tresorier"].indexOf(r)>=0;});}
function nc(f){return f.type==="note_credit"||+f.montant<0;}
function reste(f){return Math.round((+f.montant-(+f.credite||0))*100)/100;}
function ouverte(f){return !nc(f)&&(f.statut==="ouverte"||f.statut==="en_retard");}
function retard(f){return !nc(f)&&f.statut==="en_retard";}
function absent(e){var m=String(e&&(e.message||e.code)||e||"");return /PGRST202|Could not find the function|does not exist|schema cache/i.test(m);}
function etatTxt(f){if(nc(f))return f.statut==="payee"?(f.mode_paiement==="imputation"?"Imputée":"Remboursée"):"À rembourser";return f.statut==="payee"?"Payée":f.statut==="en_retard"?"En retard":f.statut==="annulee"?"Annulée":"À encaisser";}
/* même clé que la base (acrb_client_cle) : courriel, sinon fiche membre, sinon fiche commerçant, sinon nom */
function cleClient(f){var e=String(f.email||"").trim();return e?"e"+e.toLowerCase():f.membre_id!=null?"m"+f.membre_id:f.personne_id?"p"+f.personne_id:"n"+String(f.nom||"").trim().toLowerCase();}
function dire(id,ok,t){var m=$(id);if(!m)return;m.className="fa_ok"+(ok?"":" bad");m.textContent=t?(ok?"✓ ":"✗ ")+t:"";}
function aller(h){if(window.ESPNAV&&location.hash!==h){try{history.pushState(null,"",location.pathname+location.search+h);}catch(e){location.hash=h;return;}ESPNAV.rendre();suivre();}else if(location.hash!==h)location.hash=h;}
function confirme(b,txt){if(b.dataset.pret){delete b.dataset.pret;return true;}b.dataset.pret="1";b.dataset.lib=b.textContent;b.textContent=txt;setTimeout(function(){if(b.dataset.pret){delete b.dataset.pret;b.textContent=b.dataset.lib;}},8000);return false;}

var STYLE=
'.fl_ok{margin:4px 0;padding:8px 12px;background:#eaf6ee;border-left:4px solid #1d7a3e;font-size:15px}.fl_ko{margin:4px 0;padding:8px 12px;background:#fdecec;border-left:4px solid #af2b2b;font-size:15px;overflow-wrap:anywhere}.fl_g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:4px 0 6px}.fl_k{border:1px solid var(--line);border-top:3px solid var(--navy);background:#fff;padding:10px 12px;min-width:0}.fl_k span{display:block;font:700 12.5px "Libre Franklin",Arial,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}'+
'.fl_k b{display:block;font:800 19px/1.2 "Libre Franklin",Arial,sans-serif;color:var(--navy);overflow-wrap:anywhere}.fl_k.out{border-top-color:var(--brick)}.fl_k.out b{color:var(--brick)}.fl_k.ok{border-top-color:var(--green)}'+
'.fl_fl{display:grid;gap:6px}.fl_fl button{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:10px;align-items:center;text-align:left;background:#fff;border:1px solid var(--line);padding:9px 10px;cursor:pointer;font:inherit;color:inherit;min-height:44px}'+
'.fl_fl button:hover{background:#fafbfc}.fl_fl b{font:800 14.5px "Libre Franklin",Arial,sans-serif;color:var(--navy);display:block;overflow-wrap:anywhere}.fl_fl small{display:block;font-size:13px;color:var(--muted);overflow-wrap:anywhere}.fl_fl .m{font:800 15px "Libre Franklin",Arial,sans-serif;white-space:nowrap}'+
'.fl_cb{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}'+
'.fl_sec{border:1px solid var(--line);background:#fff;padding:14px 16px;margin:12px 0 0}.fl_sec h3{margin:0 0 6px;font:800 15.5px "Libre Franklin",Arial,sans-serif;color:var(--navy)}.fl_sec>p{margin:0 0 8px;font-size:14.5px;color:#333}'+
'.fl_on{display:inline-block;font:700 12px "Libre Franklin",Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase;padding:4px 9px;border-radius:12px;vertical-align:middle;margin-left:6px}.fl_on.ok{background:#e4f3ea;color:var(--green)}.fl_on.no{background:#f0f2f6;color:var(--muted)}'+
'.fl_niv{display:grid;grid-template-columns:230px 150px minmax(0,1fr);gap:8px;align-items:end;margin:8px 0 0}.fl_niv label,.fl_row label,.fl_per label{display:grid;gap:3px;font-size:13px;color:var(--muted);min-width:0}'+
'.fl_niv input,.fl_niv select,.fl_row input,.fl_per select,.fl_per input{padding:9px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff;min-width:0;width:100%;box-sizing:border-box;min-height:42px}'+
'.fl_niv .t{font-size:14px;color:#333;padding-bottom:10px}.fl_chk{display:flex;align-items:center;gap:8px;font-size:15px;margin:12px 0 0;min-height:40px;cursor:pointer}.fl_chk input{width:22px;height:22px;margin:0}'+
'.fl_act{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}.fl_act .btn{margin:0;padding:9px 14px}'+
'.fl_rr{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.fl_rr:last-child{border-bottom:0}.fl_rr b{display:block;font:800 15px "Libre Franklin",Arial,sans-serif;overflow-wrap:anywhere}'+
'.fl_rr small{display:block;font-size:13.5px;color:var(--muted);overflow-wrap:anywhere}.fl_rr .m{font:800 15px "Libre Franklin",Arial,sans-serif;white-space:nowrap}.fl_rr .fl_cb button,.fl_sec .o,.fl_ac button{font:700 13px "Libre Franklin",Arial,sans-serif;padding:0 12px;min-height:38px;border:1px solid var(--navy);background:#fff;color:var(--navy);cursor:pointer;line-height:1.15}'+
'.fl_ac button.p{background:var(--navy);color:#fff}.fl_tag{display:table;max-width:100%;box-sizing:border-box;font:700 12px "Libre Franklin",Arial,sans-serif;padding:3px 8px;border-radius:11px;margin:3px 0 4px;white-space:normal;line-height:1.35}.fl_tag.part{background:#e8eef8;color:var(--navy)}.fl_tag.pause{background:#fff3d6;color:#8a5a00}.fl_tag.out{background:#fbe9e6;color:var(--brick)}.fl_tag.mut{background:#f0f2f6;color:var(--muted)}'+
'.fl_row{display:grid;grid-template-columns:minmax(0,1fr) 140px auto;gap:8px;align-items:end;margin-top:8px}.fl_row button{min-height:42px}'+
'.fl_ro{display:grid;gap:6px}.fl_ro div{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid #eef0f4;padding:7px 0;font-size:14.5px}.fl_ro div span{min-width:0;overflow-wrap:anywhere}.fl_ro b{white-space:nowrap}'+
'.fl_per{display:grid;grid-template-columns:200px minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:end}.fl_per [hidden]{display:none}'+
'.fl_prog{font-size:14px;color:var(--muted);margin-top:8px;min-height:20px}'+
'.fl_pan .fp_ph h3 small{display:block;font:600 14px "Source Sans 3",sans-serif;color:var(--muted);margin-top:2px}'+
'@media(max-width:900px){.fl_g{grid-template-columns:repeat(2,minmax(0,1fr))}.fl_per{grid-template-columns:minmax(0,1fr)}.fl_niv{grid-template-columns:90px minmax(0,1fr)}.fl_niv .t{grid-column:1/-1;padding:0}'+
' .fl_rr{grid-template-columns:minmax(0,1fr) auto}.fl_rr .fl_cb{grid-column:1/-1;justify-content:flex-start}.fl_rr .fl_cb button{flex:1 1 auto;min-height:42px}.fl_row{grid-template-columns:minmax(0,1fr) 110px}.fl_row button{grid-column:1/-1}}'+
'@media(max-width:560px){.fl_ac button{flex:1 1 calc(50% - 6px);min-height:42px}.fl_fl button{grid-template-columns:minmax(0,1fr) auto}.fl_fl button>span:last-child{grid-column:1/-1}}';

function poser(){if(!$("fl_style")){var st=document.createElement("style");st.id="fl_style";st.textContent=STYLE;document.head.appendChild(st);}
  if(!$("fl_pan")){var ov=document.createElement("div");ov.className="fp_ov";ov.id="fl_ov";ov.hidden=true;ov.onclick=function(){fermer();};document.body.appendChild(ov);
    var p=document.createElement("aside");p.className="fp_pan fl_pan";p.id="fl_pan";p.hidden=true;p.setAttribute("role","dialog");p.setAttribute("aria-modal","true");p.setAttribute("aria-labelledby","fl_pt");document.body.appendChild(p);
    p.addEventListener("click",clicFiche);document.addEventListener("keydown",function(e){if(e.key==="Escape"&&OUVC)fermer();});
    window.addEventListener("hashchange",suivre);window.addEventListener("popstate",suivre);}
  var a=$("fl_art");if(a&&!a.dataset.ok){a.dataset.ok="1";a.addEventListener("click",clicArticles);}
  var r=$("fl_rauto");if(r&&!r.dataset.ok){r.dataset.ok="1";r.addEventListener("click",clicRelances);}
  var x=$("fl_exp");if(x&&!x.dataset.ok){x.dataset.ok="1";poserExport();}
  var c=$("fp_cli");if(c&&!c.dataset.fl){c.dataset.fl="1";c.addEventListener("click",function(e){var b=e.target.closest("button[data-fcli]");if(b){e.stopPropagation();ficheClient(b.dataset.fcli);}},true);}}

/* ======================= fiche client ======================= */
function piecesDe(cle){return FS.filter(function(f){return cleClient(f)===cle;}).sort(function(a,b){return String(b.date_emission||"").localeCompare(String(a.date_emission||""))||b.id-a.id;});}
function ficheClient(cle){if(!piecesDe(cle).length)return;var h="#/finances/clients/"+encodeURIComponent(cle);if(location.hash!==h){try{history.pushState(null,"",location.pathname+location.search+h);}catch(e){}}if(window.ESPNAV)ESPNAV.rendre();montrer(cle);}
function suivre(){var m=/^#\/finances\/clients\/(.+)$/.exec(location.hash);if(m){var k;try{k=decodeURIComponent(m[1]);}catch(e){k=m[1];}if(OUVC!==k&&piecesDe(k).length)montrer(k);}else if(OUVC)fermer(true);}
function fermer(sansAdresse){var p=$("fl_pan");if(!p)return;p.hidden=true;$("fl_ov").hidden=true;document.documentElement.classList.remove("fp_lock");var k=OUVC;OUVC=null;
  if(sansAdresse!==true&&/^#\/finances\/clients\/./.test(location.hash)){try{history.pushState(null,"",location.pathname+location.search+"#/finances/clients");}catch(e){}if(window.ESPNAV)ESPNAV.rendre();}
  var b=k&&document.querySelector('#fp_cli button[data-fcli="'+(window.CSS&&CSS.escape?CSS.escape(k):k)+'"]');if(b)try{b.focus();}catch(e){}}
function chiffresDe(L){var r={fact:0,enc:0,du:0,ret:0,n:L.length};L.forEach(function(f){if(nc(f)){if(f.statut==="ouverte")r.du+=+f.montant;return;}if(f.statut==="annulee")return;r.fact+=+f.montant;if(f.statut==="payee")r.enc+=+f.montant;if(ouverte(f)){r.du+=reste(f);if(retard(f))r.ret++;}});return r;}
function RELANCEUR(){var r=window.MES_ROLES||[];return !!sb&&(r.indexOf("admin")>=0||r.indexOf("tresorier")>=0);}
function pauseDe(cle){var p=REG&&REG.relances&&REG.relances.pauses&&REG.relances.pauses[cle];return p&&String(p.jusqu_au)>=auj()?p:null;}
function montrer(cle){var L=piecesDe(cle);if(!L.length)return;var p=$("fl_pan");OUVC=cle;p.hidden=false;$("fl_ov").hidden=false;document.documentElement.classList.add("fp_lock");
  var f0=L[0],c=Object.assign({},f0.client||{}),C=chiffresDe(L);L.forEach(function(f){var k=f.client||{};["rue","cp","commune","bce","email","contact","langue"].forEach(function(z){if(!c[z]&&k[z])c[z]=k[z];});});
  var nom=c.nom||f0.nom||"Client",pz=pauseDe(cle),T=treso();
  p.innerHTML='<div class="fp_ph"><div><h3 id="fl_pt">'+esc(nom)+(c.contact&&c.contact!==nom?'<small>'+esc(c.contact)+'</small>':'')+'</h3><p>'+esc(f0.email||c.email||"sans courriel")+'</p><div class="fp_big'+(C.ret?' neg':'')+'">'+esc(eur(C.du))+' <small style="font:600 14px Source Sans 3,sans-serif;color:var(--muted)">solde dû</small></div></div>'+
    '<button type="button" class="fp_x" data-k="fermer" aria-label="Fermer la fiche du client" data-aide="Ferme la fiche du client et revient à la liste (touche Échap).">×</button></div>'+
    '<div class="fp_pb"><div class="fp_ac fl_ac">'+(T?'<button type="button" class="p" data-k="nouv" data-aide="Ouvre une nouvelle facture déjà remplie pour ce client : nom, adresse, n° d’entreprise, courriel et langue. Il reste à choisir les lignes.">Nouvelle facture pour ce client</button>'+
        '<button type="button" data-k="pause" data-aide="'+(pz?"Reprend les relances automatiques de ce client dès demain.":"Suspend les relances automatiques de ce client pendant 30 jours (paiement promis, litige…). Les rappels manuels restent possibles ; un second toucher confirme.")+'">'+(pz?"Reprendre les relances":"Pause des relances (30 jours)")+'</button>':'')+
      '<button type="button" data-k="liste" data-aide="Ouvre la liste des factures filtrée sur ce client.">Voir dans la liste</button>'+
      (RELANCEUR()?'<button type="button" data-k="relancer" data-aide="Prépare UN brouillon de relance qui regroupe toutes les factures échues de ce client, au ton adapté au retard. Rien n’est envoyé : le trésorier valide.">Relancer ce client</button>':'')+'</div>'+
      (T?'':'<p class="fp_note">Consultation : seul le trésorier émet des factures et règle les relances.</p>')+'<div class="fa_ok" id="fl_fmsg" role="status"></div>'+
      (pz?'<p class="fp_note" style="color:#8a5a00">Relances automatiques en pause jusqu’au '+esc(fmt(pz.jusqu_au))+(pz.motif?' ('+esc(pz.motif)+')':'')+'.</p>':'')+
      '<div class="fl_g"><div class="fl_k" data-cadran="vers:.fl_fl" data-cadran-aide="Montre toutes ses factures."><span>Pièces</span><b>'+C.n+'</b></div><div class="fl_k" data-cadran="vers:.fl_fl" data-cadran-aide="Montre toutes ses factures."><span>Facturé</span><b>'+esc(eur(C.fact))+'</b></div><div class="fl_k ok" data-cadran="vers:.fl_fl" data-cadran-aide="Montre toutes ses factures."><span>Encaissé</span><b>'+esc(eur(C.enc))+'</b></div><div class="fl_k'+(C.ret?' out':'')+'" data-cadran="vers:.fl_fl" data-cadran-aide="Montre toutes ses factures."><span>Solde dû</span><b>'+esc(eur(C.du))+'</b></div></div>'+
      '<div class="fp_sec"><h4>Coordonnées</h4><div id="fl_coord">'+coord(c,null,f0)+'</div></div>'+
      '<div class="fp_sec"><h4>Toutes ses factures · '+L.length+'</h4><div class="fl_fl">'+L.map(function(f){return '<button type="button" data-ouv="'+f.id+'" data-aide="Ouvre la fiche de la pièce '+esc(f.numero)+'."><span><b>'+esc(f.numero)+(nc(f)?' · note de crédit':'')+'</b><small>'+esc(f.objet||"")+' · émise le '+esc(fmt(f.date_emission))+'</small></span><span class="m">'+esc(eur(f.montant))+'</span><span class="fl_tag '+(f.statut==="payee"?"part":retard(f)?"out":f.statut==="annulee"?"mut":"pause")+'">'+esc(etatTxt(f))+'</span></button>';}).join("")+'</div></div></div>';
  var x=p.querySelector(".fp_x");if(x)x.focus();
  sb.rpc("acrb_client_fiche",{p_membre:f0.membre_id!=null?+f0.membre_id:null,p_personne:f0.personne_id||null,p_email:f0.email||c.email||null}).then(function(r){if(OUVC!==cle)return;var z=$("fl_coord");if(!z)return;
    if(r.error){z.innerHTML=coord(c,null,f0)+'<p class="fp_note">Coordonnées tirées des factures'+(absent(r.error)?" (la fiche complète arrivera avec l’installation de bce/facturation_lot2.sql)":" ("+esc((self.ACRB_DS?ACRB_DS.h(r.error):r.error.message))+")")+'.</p>';return;}
    z.innerHTML=coord(c,r.data||{},f0);},function(){});}
function coord(c,d,f0){d=d||{};var m=d.membre||{},pe=d.personne||{},dom=d.domiciliation;
  var adr=[m.rue||c.rue||c.adresse||m.adresse,[m.cp||c.cp,m.commune||c.commune].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  var bce=String(m.bce||c.bce||"").replace(/\D/g,""),bceF=bce.length===10?bce.slice(0,4)+"."+bce.slice(4,7)+"."+bce.slice(7):bce;
  var pp=m.peppol_ok===true||c.peppol_ok===true?"oui, reçoit les factures électroniques":m.peppol_ok===false||c.peppol_ok===false?"non (PDF par courriel)":"pas encore vérifié";
  var dm=dom?(dom.statut==="actif"?"active":"en attente de signature")+(dom.reference?" · réf. "+dom.reference:"")+(dom.signe_le?" · signée le "+fmt(dom.signe_le):""):(d.personne!==undefined?"aucune":"inconnue");
  var lg=c.langue||pe.langue;var rows=[["Nom ou société",m.societe||c.nom||f0.nom],["Personne de contact",m.nom&&m.nom!==(m.societe||c.nom)?m.nom:(c.contact||pe.nom||"")],["Adresse",adr&&(m.rue||c.rue||c.adresse||m.adresse)&&(m.cp||c.cp||m.commune||c.commune)?adr:adr?adr+" (incomplète : à compléter)":"non renseignée : à compléter"],["N° d’entreprise",bce.length===9||bce.length===10?bceF:"non renseigné : à compléter"],["Peppol",pp],
    ["Courriel",m.email||c.email||pe.email||f0.email],["Téléphone",m.telephone||pe.tel||""],["Domiciliation",dm],["Langue des factures",lg==="nl"?"néerlandais":lg?"français":""],["Membre",m.id?("oui"+(m.qualite?" · "+m.qualite:"")+(m.sortie_le?" · sorti le "+fmt(m.sortie_le):"")):""]];
  var manque=!(adr&&(m.rue||c.rue||c.adresse||m.adresse)&&(m.cp||c.cp||m.commune||c.commune))||!(bce.length===9||bce.length===10);
  return '<dl class="fp_kv">'+rows.filter(function(r){return r[1];}).map(function(r){return '<dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd>';}).join("")+'</dl>'+
    (manque?'<div class="fp_ac"><button type="button" class="o" data-k="completer" data-aide="L’adresse ou le n° d’entreprise de ce client manque : ses factures sortent en PDF sans adresse ou sans n° de TVA du client. Ouvre sa fiche dans le registre des membres pour la compléter ; les PDF se mettent à jour tout seuls.">Compléter la fiche client</button></div>':'');}
function clicFiche(e){var b=e.target.closest("button");if(!b)return;var cle=OUVC;
  if(b.dataset.ouv){var id=b.dataset.ouv;fermer(true);if(window.FACTPRO)FACTPRO.ouvrir(id);return;}
  var k=b.dataset.k;if(k==="fermer"){fermer();return;}if(!cle)return;var L=piecesDe(cle),f0=L[0];
  if(k==="completer"){fermer(true);if(window.FACTPRO&&FACTPRO.completer)FACTPRO.completer(f0);return;}
  if(k==="relancer"){b.disabled=true;sb.rpc("acrb_relance_membre",{p_personne:f0.personne_id||null,p_membre:f0.membre_id!=null?+f0.membre_id:null,p_email:(f0.email||(f0.client&&f0.client.email)||null)}).then(function(x){b.disabled=false;
      if(x.error){dire("fl_fmsg",false,"Rien n’a été préparé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return;}var r=x.data||{};
      if(!r.lot){var R={trop_recent:"il a déjà été relancé récemment au même niveau",brouillon:"un brouillon l’attend déjà à valider",plan:"un plan d’appurement lui est accordé",pause:"ses relances sont en pause",prelevement:"un prélèvement est prévu",introuvable:"il n’a aucune facture échue"};dire("fl_fmsg",true,"Rien à préparer : "+(R[r.raison]||"rien à relancer")+".");return;}
      fermer(true);aller("#/finances/relances-membres");},function(){b.disabled=false;dire("fl_fmsg",false,"La connexion a échoué. Réessayez.");});return;}
  if(k==="liste"){fermer(true);var E=window.FACTPRO&&FACTPRO.etat();if(E){E.q=f0.email||f0.nom||"";E.onglet="";E.extra=null;}var q=$("ff_q");if(q){q.value=(E&&E.q)||"";}aller("#/finances/factures");if(q)q.dispatchEvent(new Event("input"));return;}
  if(k==="nouv"){var c=Object.assign({},f0.client||{});c.nom=c.nom||f0.nom;c.email=c.email||f0.email;fermer(true);aller("#/finances/factures");
    var nz=$("fac_new"),nv=$("fac_nouv");if(nz&&nz.hidden&&nv)nv.click();if(window.FACTURIER&&FACTURIER.preremplir)FACTURIER.preremplir({membre_id:f0.membre_id,client:c});
    setTimeout(function(){var z=$("fz_box");if(z)try{z.scrollIntoView({block:"start"});}catch(x){}},60);return;}
  if(k==="pause"){var pz=pauseDe(cle);if(!pz&&!confirme(b,"Confirmer la pause de 30 jours"))return;b.disabled=true;
    pauser(cle,pz?null:auj(30),pz?null:"pause depuis la fiche client").then(function(ok){b.disabled=false;dire("fl_fmsg",ok!==false,ok===false?"Pause non enregistrée.":pz?"Relances reprises.":"Relances en pause jusqu’au "+fmt(auj(30))+".");if(ok!==false&&OUVC===cle)montrer(cle);});}}
function pauser(cle,jusqu,motif){return sb.rpc("acrb_relance_pause",{p_client:cle,p_jusqu_au:jusqu,p_motif:motif}).then(function(x){
    if(x.error){var m=absent(x.error)?"La pause par client arrivera avec l’installation de bce/facturation_lot2.sql.":(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);dire("fl_fmsg",false,m);dire("fl_rmsg",false,m);return false;}
    if(REG&&REG.relances)REG.relances.pauses=(x.data||{}).pauses||{};chargerPrev();return true;},function(){return false;});}

/* ======================= articles ======================= */
function anArt(){var d=new Date();return d.getFullYear()+(d.getMonth()>=9?1:0);}
function dessinerArticles(){var z=$("fl_art");if(!z)return;if(!REG){z.innerHTML='<p class="soon">Chargement…</p>';return;}var ok=peutCatalogue(),c=REG.cotisations||{},A=REG.articles||[];
  z.innerHTML='<div class="fl_sec"><h3>Cotisations</h3><p>Réglées dans Association › Paramètres (prix des cotisations). Proposées dans chaque nouvelle facture sous la forme « Cotisation '+anArt()+' — formule ».</p><div class="fl_ro">'+
      (Object.keys(c).length?Object.keys(c).map(function(k){return '<div><span>Cotisation '+anArt()+' — '+esc(k)+'</span><b>'+esc(eur(c[k]))+'</b></div>';}).join(""):'<div><span>Aucune formule réglée.</span></div>')+'</div></div>'+
    (REG.journee_externe!=null?'<div class="fl_sec"><h3>Journées commerçantes</h3><p>Droit d’emplacement d’un commerçant externe, réglé avec le tirage des journées.</p><div class="fl_ro"><div><span>Emplacement journée commerçante (externe)</span><b>'+esc(eur(REG.journee_externe))+'</b></div></div></div>':'')+
    '<div class="fl_sec"><h3>Autres prestations</h3><p>Vos articles à prix fixe : emplacement pour la journée commerçante, vitrine, espace publicitaire… Ils apparaissent dans « Ajouter un article du catalogue » de chaque nouvelle facture. Le prix reste modifiable ligne par ligne.</p>'+
      '<div id="fl_arows">'+(A.length?A:[]).map(ligneArt).join("")+'</div>'+(A.length||ok?'':'<p class="fp_note">Aucun article pour l’instant.</p>')+
      (ok?'<div class="fl_act"><button type="button" class="btn o" data-a="ajout" data-aide="Ajoute une ligne pour un nouvel article : nom et prix.">Ajouter un article</button><button type="button" class="btn" data-a="sauver" data-aide="Enregistre le catalogue. Les nouvelles factures le proposent aussitôt ; les factures déjà émises ne changent pas. Le changement est inscrit au journal.">Enregistrer le catalogue</button></div>':'<p class="fp_note">Seuls le conseil d’administration et le trésorier modifient le catalogue.</p>')+
      '<div class="fa_ok" id="fl_amsg" role="status"></div></div>';}
function ligneArt(a){var ok=peutCatalogue(),d=ok?'':' disabled';a=a||{nom:"",prix:""};return '<div class="fl_row"><label>Article<input class="fl_an" maxlength="80" value="'+esc(a.nom)+'" placeholder="ex. Emplacement journée commerçante" data-aide="Nom de la prestation tel qu’il apparaîtra sur la facture."'+d+'></label><label>Prix (€)<input class="fl_ap" inputmode="decimal" value="'+esc(a.prix===""?"":String(a.prix).replace(".",","))+'" data-aide="Prix unitaire en euros (ex. 35 ou 35,50)."'+d+'></label>'+(ok?'<button type="button" class="o" data-a="retirer" data-aide="Retire cet article du catalogue. Rien n’est changé avant « Enregistrer le catalogue ».">Retirer</button>':'<span></span>')+'</div>';}
function num(s){s=String(s==null?"":s).replace(/[\s€]/g,"").replace(",",".");return s===""?NaN:+s;}
function clicArticles(e){var b=e.target.closest("button[data-a]");if(!b)return;var a=b.dataset.a,box=$("fl_arows");
  if(a==="ajout"){box.insertAdjacentHTML("beforeend",ligneArt());var l=box.querySelectorAll(".fl_an");l[l.length-1].focus();return;}
  if(a==="retirer"){b.closest(".fl_row").remove();return;}
  if(a==="sauver"){var L=[],err="";box.querySelectorAll(".fl_row").forEach(function(r){var n=r.querySelector(".fl_an").value.trim(),p=num(r.querySelector(".fl_ap").value);if(!n&&isNaN(p))return;if(!n)err="Chaque article a un nom.";else if(!(p>0&&p<=12500))err="Prix invalide pour « "+n+" ».";else L.push({nom:n,prix:Math.round(p*100)/100});});
    if(err){dire("fl_amsg",false,err);return;}b.disabled=true;
    sb.rpc("acrb_facturation_regler",{p_cle:"facture_articles",p_valeur:{articles:L}}).then(function(x){b.disabled=false;
      if(x.error){dire("fl_amsg",false,absent(x.error)?"Le catalogue s’enregistrera après l’installation de bce/facturation_lot2.sql.":"Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return;}
      var d=x.data||{};REG.articles=(d.valeur||{}).articles||L;dessinerArticles();dire("fl_amsg",true,d.inchange?"Rien n’a changé.":"Catalogue enregistré : "+pl(REG.articles.length,"article")+".");if(window.FACTURIER&&FACTURIER.chargerCatalogue)FACTURIER.chargerCatalogue();},function(){b.disabled=false;});}}

/* ======================= relances automatiques ======================= */
var TONS={aimable:"rappel aimable par courriel",ferme:"rappel ferme par courriel",lettre:"lettre postale à préparer"};
function niveaux(){return (REG&&REG.relances&&REG.relances.niveaux)||[{jours:7,ton:"aimable"},{jours:21,ton:"ferme"},{jours:45,ton:"lettre"}];}
function actif(){return !!(REG&&REG.relances&&REG.relances.actif);}
/* repli sans la fonction de la base : estimation depuis la liste (sans les pauses ni les domiciliations) */
function prevLocale(){var N=niveaux(),j=auj(1),out=[];FS.forEach(function(f){if(nc(f)||!ouverte(f)||!f.echeance)return;var d=Math.round((new Date(j)-new Date(String(f.echeance).slice(0,10)))/864e5);if(d<=0)return;var fait=+f.rappels||0;if(fait>=N.length)return;var lv=N[fait];if(d<lv.jours)return;
  var em=String((f.client&&f.client.email)||f.email||"").trim();out.push({id:f.id,numero:f.numero,nom:f.nom,email:em,montant:f.montant,jours:d,niveau:fait+1,ton:lv.ton,client:cleClient(f),statut:pauseDe(cleClient(f))?"pause":lv.ton!=="lettre"&&!em?"sans_adresse":"part"});});return {local:true,relances:out,lettres:[]};}
function chargerPrev(){if(!$("fl_rauto")||!sb)return;sb.rpc("acrb_relances_prevues",{p_jours:1}).then(function(x){PREV=x.error||!x.data?Object.assign(prevLocale(),{erreur:x.error&&!absent(x.error)?(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message):""}):x.data;dessinerRelances();},function(){PREV=prevLocale();dessinerRelances();});}
function statutTxt(r){return r.statut==="part"?["part","part demain : "+TONS[r.ton]+" (niveau "+r.niveau+")"]:r.statut==="pause"?["pause","en pause"+(r.pause_jusqu_au?" jusqu’au "+fmt(r.pause_jusqu_au):"")]:r.statut==="sans_adresse"?["out","sans adresse de courriel : complétez la fiche du client"]:
  r.statut==="attente_7j"?["mut","déjà rappelée cette semaine, attend le "+fmt(r.reprise_le)]:r.statut==="prelevement"?["mut","prélèvement par domiciliation en cours"]:["mut",r.statut];}
function dessinerRelances(){var z=$("fl_rauto");if(!z)return;var T=treso(),N=niveaux(),A=actif(),P=PREV||{relances:[],lettres:[]},R=P.relances||[],part=R.filter(function(r){return r.statut==="part";});
  if(window.ESPNAV&&ESPNAV.badge&&T&&(P.lettres||[]).length)ESPNAV.badge("c_frel",(P.lettres||[]).length);
  z.innerHTML='<div class="fl_sec"><h3>Relances automatiques <span class="fl_on '+(A?"ok":"no")+'">'+(A?"allumées":"éteintes")+'</span></h3>'+
    '<p>Chaque matin, un script sans IA met en file ce que ce scénario prévoit : une marche par facture, jamais deux rappels la même semaine, rien pour un client en pause ni pour une facture payée par domiciliation. Les courriels attendent la confirmation de la file d’envoi ; la lettre est seulement mise « à préparer ».</p>'+
    (T?'<form id="fl_scen" onsubmit="return false">'+[0,1,2].map(function(i){var n=N[i]||{jours:"",ton:i===2?"lettre":i?"ferme":"aimable"};return '<div class="fl_niv"><label>Niveau '+(i+1)+' : jours après l’échéance<input type="number" min="1" max="365" step="1" name="j'+i+'" value="'+esc(n.jours)+'" data-aide="Nombre de jours après l’échéance où ce niveau part. Laissez vide pour ne pas utiliser ce niveau. Au moins 7 jours entre deux niveaux."></label>'+
        '<label>Ton<select name="t'+i+'" data-aide="Aimable : rappel courtois. Ferme : second rappel, demande un paiement sous 8 jours. Lettre : à préparer en courrier postal (toujours le dernier niveau)."><option value="aimable"'+(n.ton==="aimable"?" selected":"")+'>Aimable</option><option value="ferme"'+(n.ton==="ferme"?" selected":"")+'>Ferme</option><option value="lettre"'+(n.ton==="lettre"?" selected":"")+'>Lettre</option></select></label><span class="t">'+esc(n.jours?"J+"+n.jours+" : "+TONS[n.ton]:"niveau non utilisé")+'</span></div>';}).join("")+
      '<label class="fl_chk" data-aide="Allume ou éteint les relances automatiques. Éteintes, rien ne part tout seul ; les rappels manuels restent possibles."><input type="checkbox" name="actif"'+(A?" checked":"")+'> Relances automatiques allumées</label>'+
      '<div class="fl_act"><button type="button" class="btn" data-r="sauver" data-aide="Enregistre le scénario ; un second toucher confirme quand on allume les relances. Le changement est inscrit au journal, à votre nom.">Enregistrer le scénario</button></div></form>'
     :'<div class="fl_ro">'+N.map(function(n,i){return '<div><span>Niveau '+(i+1)+' : '+esc(TONS[n.ton])+'</span><b>J+'+esc(n.jours)+'</b></div>';}).join("")+'</div><p class="fp_note">Seul le trésorier règle et allume les relances.</p>')+
    '<div class="fa_ok" id="fl_rmsg" role="status"></div></div>'+
    '<div class="fl_sec"><h3>Ce qui part demain · '+part.length+'</h3>'+(A?'':'<p class="fp_note">Relances éteintes : rien ne partira. Voici ce qui partirait si elles étaient allumées.</p>')+(P.local?'<p class="fp_note">Estimation à partir de la liste'+(P.erreur?" ("+esc(P.erreur)+")":" : le calcul exact (pauses, domiciliations) arrivera avec l’installation de bce/facturation_lot2.sql")+'.</p>':'')+
      (R.length?R.map(function(r){var s=statutTxt(r),pz=r.statut==="pause";return '<div class="fl_rr"><div><b>'+esc(r.numero)+' · '+esc(r.nom||"")+'</b><small><span class="fl_tag '+s[0]+'">'+esc(s[1])+'</span>'+r.jours+' jours de retard'+(r.email?' · '+esc(r.email):'')+'</small></div><span class="m">'+esc(eur(r.montant))+'</span>'+
        '<span class="fl_cb">'+(T?'<button type="button" data-pause="'+esc(r.client)+'" data-on="'+(pz?1:0)+'" data-aide="'+(pz?"Reprend les relances automatiques de ce client.":"Suspend les relances automatiques de ce client pendant 30 jours ; un second toucher confirme.")+'">'+(pz?"Reprendre":"Pause 30 jours")+'</button>':'')+
        '<button type="button" data-fiche="'+esc(r.client)+'" data-aide="Ouvre la fiche du client : coordonnées, solde, toutes ses factures.">Fiche du client</button></span></div>';}).join(""):'<p class="fp_vide">Rien ne part demain.</p>')+'</div>'+
    ((P.lettres||[]).length?'<div class="fl_sec"><h3>Lettres à préparer · '+P.lettres.length+'</h3><p>Le scénario a atteint le dernier niveau : la lettre se prépare dans Finances › Courrier postal (rubrique du conseil d’administration ; l’envoi et son coût se décident avec le trésorier). Rien n’est posté automatiquement.</p>'+P.lettres.map(function(l){return '<div class="fl_rr"><div><b>'+esc(l.numero)+' · '+esc(l.nom||"")+'</b><small>Mise à préparer le '+esc(fmt(l.le))+'</small></div><span class="m">'+esc(eur(l.montant))+'</span><span class="fl_cb">'+
        (l.facture_id&&window.FACTPRO&&FACTPRO.trouve(l.facture_id)?'<button type="button" data-ouv="'+l.facture_id+'" data-aide="Ouvre la fiche de la facture et son historique.">Ouvrir la facture</button>':'')+($("c_courrier")&&!$("c_courrier").hidden?'<button type="button" data-courrier="1" data-aide="Ouvre Finances › Courrier postal pour préparer la lettre de rappel.">Préparer la lettre</button>':'')+'</span></div>';}).join("")+'</div>':'');}
function clicRelances(e){var b=e.target.closest("button");if(!b)return;
  if(b.dataset.fiche){ficheClient(b.dataset.fiche);return;}
  if(b.dataset.ouv){if(window.FACTPRO)FACTPRO.ouvrir(b.dataset.ouv);return;}
  if(b.dataset.courrier){aller("#/finances/courrier");return;}
  if(b.dataset.pause!=null){var on=b.dataset.on==="1";if(!on&&!confirme(b,"Confirmer la pause"))return;b.disabled=true;pauser(b.dataset.pause,on?null:auj(30),on?null:"pause depuis Relances").then(function(ok){b.disabled=false;if(ok!==false)dire("fl_rmsg",true,on?"Relances reprises pour ce client.":"Relances en pause jusqu’au "+fmt(auj(30))+".");});return;}
  if(b.dataset.r==="sauver"){var f=$("fl_scen"),N=[],err="";for(var i=0;i<3;i++){var j=String(f["j"+i].value).trim();if(!j)continue;var n=+j;if(!(n>=1&&n<=365&&n%1===0)){err="Niveau "+(i+1)+" : un nombre entier de jours, de 1 à 365.";break;}N.push({jours:n,ton:f["t"+i].value});}
    if(!err&&!N.length)err="Gardez au moins un niveau.";for(var k=1;!err&&k<N.length;k++)if(N[k].jours<N[k-1].jours+7)err="Au moins 7 jours entre deux niveaux.";if(!err&&N.some(function(n,i){return n.ton==="lettre"&&i<N.length-1;}))err="La lettre est toujours le dernier niveau.";
    if(err){dire("fl_rmsg",false,err);return;}var on=f.actif.checked;if(on&&!actif()&&!confirme(b,"Confirmer : allumer les relances"))return;b.disabled=true;
    sb.rpc("acrb_facturation_regler",{p_cle:"relances_auto",p_valeur:{actif:on,niveaux:N}}).then(function(x){b.disabled=false;
      if(x.error){dire("fl_rmsg",false,absent(x.error)?"Le scénario s’enregistrera après l’installation de bce/facturation_lot2.sql.":"Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return;}
      var d=x.data||{};REG.relances=Object.assign({},REG.relances||{},d.valeur||{actif:on,niveaux:N});dessinerRelances();chargerPrev();dire("fl_rmsg",true,d.inchange?"Rien n’a changé.":"Scénario enregistré : relances "+(on?"allumées":"éteintes")+".");},function(){b.disabled=false;});}}

/* ======================= export comptable ======================= */
var MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
function poserExport(){var z=$("fl_exp"),d=new Date(),y=d.getFullYear(),mo=[],tr=[],an=[];
  for(var i=0;i<36;i++){var m=new Date(y,d.getMonth()-i,1);mo.push([iso(m).slice(0,7),MOIS[m.getMonth()]+" "+m.getFullYear()]);}
  for(var a=y;a>=y-3;a--){an.push(a);for(var q=4;q>=1;q--){if(a===y&&(q-1)*3>d.getMonth())continue;tr.push([a+"-T"+q,"T"+q+" "+a+" ("+MOIS[(q-1)*3].slice(0,4)+"–"+MOIS[q*3-1].slice(0,4)+")"]);}}
  z.innerHTML='<div class="fl_per"><label>Période<select id="fl_per" data-aide="Choisissez la période à remettre au comptable : un mois, un trimestre, une année ou des dates au choix."><option value="mois">Un mois</option><option value="tri">Un trimestre</option><option value="an">Une année</option><option value="libre">Dates au choix</option></select></label>'+
    '<label data-p="mois">Mois<select id="fl_mois" data-aide="Mois des pièces émises.">'+mo.map(function(m){return '<option value="'+m[0]+'">'+esc(m[1])+'</option>';}).join("")+'</select></label>'+
    '<label data-p="tri" hidden>Trimestre<select id="fl_tri" data-aide="Trimestre des pièces émises.">'+tr.map(function(t){return '<option value="'+t[0]+'">'+esc(t[1])+'</option>';}).join("")+'</select></label>'+
    '<label data-p="an" hidden>Année<select id="fl_an" data-aide="Année des pièces émises.">'+an.map(function(a){return '<option>'+a+'</option>';}).join("")+'</select></label>'+
    '<label data-p="libre" hidden>Du<input type="date" id="fl_du" value="'+iso(new Date(y,0,1))+'" data-aide="Premier jour inclus (date d’émission)."></label><label data-p="libre" hidden>Au<input type="date" id="fl_au" value="'+auj()+'" data-aide="Dernier jour inclus (date d’émission)."></label></div>'+
    '<div id="fl_ers"></div>'+
    '<div class="fl_act"><button type="button" class="btn" data-x="journal" data-aide="Télécharge le journal des ventes de la période en CSV (Excel) : une ligne par facture et note de crédit, avec numéro, date, client, n° d’entreprise, montant, état et date de paiement.">Journal des ventes (CSV)</button>'+
    '<button type="button" class="btn o" data-x="enc" data-aide="Télécharge en CSV les paiements reçus pendant la période (date de paiement dans la période), quelle que soit la date de la facture. Une facture reprise d’Odoo sans date de paiement y figure à la date de la facture, et la ligne le dit.">Encaissements (CSV)</button>'+
    '<button type="button" class="btn o" data-x="achats" data-aide="Télécharge en CSV le journal des achats de la période : les factures et notes de crédit reçues des fournisseurs par Peppol (date de facture dans la période), avec fournisseur, n° de TVA, hors TVA, TVA, total et état. Réservé au trésorier, à l’administrateur et au conseil.">Journal des achats (CSV)</button>'+
    '<button type="button" class="btn o" data-x="zip" data-aide="Fabrique dans le navigateur une archive ZIP avec le PDF officiel de chaque pièce de la période et le journal des ventes. Rien n’est envoyé.">Archive des PDF (ZIP)</button></div>'+
    '<div class="fl_prog" id="fl_prog" role="status"></div>';
  $("fl_per").onchange=function(){EXP.per=this.value;z.querySelectorAll("[data-p]").forEach(function(l){l.hidden=l.dataset.p!==EXP.per;});resumeExport();};
  ["fl_mois","fl_tri","fl_an","fl_du","fl_au"].forEach(function(i){$(i).addEventListener("change",resumeExport);});
  z.addEventListener("click",function(e){var b=e.target.closest("button[data-x]");if(!b)return;var k=b.dataset.x;if(k==="journal")csvJournal();else if(k==="enc")csvEnc();else if(k==="zip")archive(b);else if(k==="achats"){if(!window.ACHATS){prog("Le journal des achats Peppol n’est pas chargé.",1);return;}window.ACHATS.journal(bornes()).then(function(r){prog(r.t,r.bad);});}});}
function bornes(){var p=EXP.per,du,au,lib;if(p==="mois"){var m=$("fl_mois").value,y=+m.slice(0,4),mm=+m.slice(5,7);du=m+"-01";au=iso(new Date(y,mm,0));lib=m;}
  else if(p==="tri"){var t=$("fl_tri").value,ya=+t.slice(0,4),q=+t.slice(-1);du=iso(new Date(ya,(q-1)*3,1));au=iso(new Date(ya,q*3,0));lib=t;}
  else if(p==="an"){var a=$("fl_an").value;du=a+"-01-01";au=a+"-12-31";lib=a;}else{du=$("fl_du").value;au=$("fl_au").value;lib=du+"_"+au;}
  return {du:du,au:au,lib:lib};}
function dansPeriode(){var b=bornes();return FS.filter(function(f){var d=String(f.date_emission||"").slice(0,10);return d&&d>=b.du&&d<=b.au;}).sort(function(a,b2){return String(a.numero||"").localeCompare(String(b2.numero||""),"fr",{numeric:true});});}
function resumeExport(){var z=$("fl_ers");if(!z)return;var b=bornes();if(!b.du||!b.au||b.du>b.au){z.innerHTML='<p class="fp_note" style="color:var(--brick)">Choisissez une période valable.</p>';return;}var L=dansPeriode(),F=L.filter(function(f){return !nc(f)&&f.statut!=="annulee";}),N=L.filter(nc);
  var tf=F.reduce(function(s,f){return s+(+f.montant);},0),tn=N.reduce(function(s,f){return s+(+f.montant);},0),EN=FS.filter(function(f){var d=datePaie(f);return !nc(f)&&f.statut==="payee"&&d>=b.du&&d<=b.au;}),enc=EN.reduce(function(s,f){return s+(+f.montant);},0),sd=EN.filter(function(f){return !f.paye_le;}).length;
  z.innerHTML='<p class="fp_note">Du '+esc(fmt(b.du))+' au '+esc(fmt(b.au))+' (date d’émission) : '+pl(L.length,"pièce")+'.</p><div class="fl_g"><div class="fl_k" data-cadran="exp_fact" data-cadran-aide="Ouvre les factures émises sur la période."><span>Facturé</span><b>'+esc(eur(tf))+'</b></div><div class="fl_k" data-cadran="exp_nc" data-cadran-aide="Ouvre les notes de crédit de la période."><span>Notes de crédit</span><b>'+esc(eur(tn))+'</b></div><div class="fl_k" data-cadran="exp_net" data-cadran-aide="Ouvre toutes les pièces de la période."><span>Net</span><b>'+esc(eur(tf+tn))+'</b></div><div class="fl_k ok" data-cadran="exp_enc" data-cadran-aide="Ouvre les factures encaissées sur la période."><span>Encaissé</span><b>'+esc(eur(enc))+'</b>'+(sd?'<small style="display:block;font-size:.8rem;line-height:1.3;margin-top:4px;color:var(--muted,#5f6675)">dont '+pl(sd,"facture payée","factures payées")+' sans date de paiement, comptée'+(sd>1?'s':'')+' à la date de la facture</small>':'')+'</div></div>';}
/* cadrans de l’export (signalement 9 du 05/12) : chaque montant ouvre les pièces qu’il additionne */
(function(){if(!window.CADRANS)return;var per=function(f,k){var b=bornes(),d=String(f[k]||"").slice(0,10);return d&&d>=b.du&&d<=b.au;},lib=function(t){var b=bornes();return t+" du "+fmt(b.du)+" au "+fmt(b.au);};
  CADRANS.sur("exp_fact",function(){FACTPRO.liste("",{lib:lib("Factures émises"),fn:function(f){return !nc(f)&&f.statut!=="annulee"&&per(f,"date_emission");}});});
  CADRANS.sur("exp_nc",function(){FACTPRO.liste("nc",{lib:lib("Notes de crédit"),fn:function(f){return per(f,"date_emission");}});});
  CADRANS.sur("exp_net",function(){FACTPRO.liste("",{lib:lib("Pièces"),fn:function(f){return per(f,"date_emission");}});});
  CADRANS.sur("exp_enc",function(){FACTPRO.liste("payee",{lib:lib("Encaissées"),fn:function(f){var b=bornes(),d=datePaie(f);return d>=b.du&&d<=b.au;}});});})();
/* sans date de paiement (reprise d'Odoo), une facture payée compte à la date de la facture, et l'écran ou le fichier le dit (règle de Karim, 6b67fdc ; demande 125) */
function datePaie(f){return String(f.paye_le||(f.statut==="payee"?f.date_emission:"")||"").slice(0,10);}
function cellule(v){v=v==null?"":String(v);return /[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function m2(n){return (Math.round((+n||0)*100)/100).toFixed(2).replace(".",",");}
function bceDe(f){var b=String((f.client&&f.client.bce)||"").replace(/\D/g,"");return b.length===10?"BE"+b:b;}
function texteJournal(L){var t=[["Journal","Numéro","Type","Date d'émission","Échéance","Client","N° d'entreprise","Courriel","Objet","Montant (EUR)","TVA","État","Payée le","Mode de paiement","Communication","Facture liée"].join(";")];
  L.forEach(function(f){t.push(["VEN",f.numero,nc(f)?"Note de crédit":"Facture",fmt(f.date_emission),nc(f)?"":fmt(f.echeance),f.nom,bceDe(f),f.email,f.objet,m2(f.montant),"non assujettie",etatTxt(f),fmt(f.paye_le),f.mode_paiement||"",f.communication,f.avoir_de_numero||""].map(cellule).join(";"));});return "﻿"+t.join("\r\n");}
function telecharger(blob,nom){var u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=nom;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove();},2000);}
function prog(t,bad){var p=$("fl_prog");if(p){p.textContent=t;p.style.color=bad?"var(--brick)":"";}}
function csvJournal(){var b=bornes(),L=dansPeriode();if(!L.length){prog("Aucune pièce émise sur cette période.",1);return;}telecharger(new Blob([texteJournal(L)],{type:"text/csv;charset=utf-8"}),"journal-ventes-acrb-"+b.lib+".csv");prog("Journal des ventes téléchargé : "+pl(L.length,"ligne")+".");}
function csvEnc(){var b=bornes(),L=FS.filter(function(f){var d=datePaie(f);return f.statut==="payee"&&d>=b.du&&d<=b.au;}).sort(function(a,c){return datePaie(a).localeCompare(datePaie(c));});
  if(!L.length){prog("Aucun paiement reçu sur cette période.",1);return;}
  var t=[["Date de paiement","Numéro","Type","Client","N° d'entreprise","Montant (EUR)","Mode de paiement","Communication"].join(";")].concat(L.map(function(f){return [fmt(datePaie(f)),f.numero,nc(f)?"Remboursement":"Encaissement",f.nom,bceDe(f),m2(f.montant),f.paye_le?(f.mode_paiement||""):"date de paiement inconnue (reprise d’Odoo) : date de la facture",f.communication].map(cellule).join(";");}));
  telecharger(new Blob(["﻿"+t.join("\r\n")],{type:"text/csv;charset=utf-8"}),"encaissements-acrb-"+b.lib+".csv");prog("Encaissements téléchargés : "+pl(L.length,"ligne")+".");}
function archive(btn){var b=bornes(),L=dansPeriode(),F=window.FACTURIER;if(!L.length){prog("Aucune pièce émise sur cette période.",1);return;}if(!F||!F.pdf){prog("Le moteur PDF n’est pas chargé.",1);return;}
  if(L.length>400){prog("Plus de 400 pièces : choisissez une période plus courte.",1);return;}if(PRET)return;PRET=true;btn.disabled=true;var fichiers=[],noms={},i=0,ko=[];
  (function suite(){if(i>=L.length){fichiers.push({nom:"journal-ventes-"+b.lib+".csv",data:new TextEncoder().encode(texteJournal(L))});telecharger(zip(fichiers),"factures-acrb-"+b.lib+".zip");PRET=false;btn.disabled=false;
      prog("Archive prête : "+pl(fichiers.length-1,"PDF")+" et le journal des ventes"+(ko.length?" · "+ko.length+" PDF impossible(s) : "+ko.slice(0,3).join(", "):"")+".",ko.length>0);return;}
    var f=L[i++];prog("PDF "+i+" sur "+L.length+" : "+f.numero+"…");
    F.pdf(f,{telecharger:false}).then(function(bl){return bl.arrayBuffer();}).then(function(ab){var n=(F.nomPdf?F.nomPdf(f,F.langueDe?F.langueDe(f):"fr"):("Facture-"+f.numero+".pdf")),k=n,c=2;while(noms[k])k=n.replace(/\.pdf$/,"-"+(c++)+".pdf");noms[k]=1;fichiers.push({nom:k,data:new Uint8Array(ab)});suite();},function(){ko.push(f.numero);suite();});})();}
/* archive ZIP sans compression (méthode « stored »), écrite ici : aucune bibliothèque de plus, rien ne quitte le navigateur */
var CRCT=null;function crc32(u){if(!CRCT){CRCT=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRCT[n]=c>>>0;}}var x=0xFFFFFFFF;for(var i=0;i<u.length;i++)x=CRCT[(x^u[i])&255]^(x>>>8);return (x^0xFFFFFFFF)>>>0;}
function zip(fichiers){var parts=[],cd=[],off=0,enc=new TextEncoder(),d=new Date(),tm=((d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1))&0xFFFF,dt=(((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate())&0xFFFF;
  fichiers.forEach(function(f){var n=enc.encode(f.nom),c=crc32(f.data),sz=f.data.length,h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);h.setUint32(14,c,true);h.setUint32(18,sz,true);h.setUint32(22,sz,true);h.setUint16(26,n.length,true);h.setUint16(28,0,true);
    parts.push(new Uint8Array(h.buffer),n,f.data);
    var e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x0800,true);e.setUint16(10,0,true);e.setUint16(12,tm,true);e.setUint16(14,dt,true);e.setUint32(16,c,true);e.setUint32(20,sz,true);e.setUint32(24,sz,true);
    e.setUint16(28,n.length,true);e.setUint16(30,0,true);e.setUint16(32,0,true);e.setUint16(34,0,true);e.setUint16(36,0,true);e.setUint32(38,0,true);e.setUint32(42,off,true);cd.push(new Uint8Array(e.buffer),n);off+=30+n.length+sz;});
  var cdl=cd.reduce(function(s,a){return s+a.length;},0),z=new DataView(new ArrayBuffer(22));z.setUint32(0,0x06054b50,true);z.setUint16(4,0,true);z.setUint16(6,0,true);z.setUint16(8,fichiers.length,true);z.setUint16(10,fichiers.length,true);z.setUint32(12,cdl,true);z.setUint32(16,off,true);z.setUint16(20,0,true);
  return new Blob(parts.concat(cd,[new Uint8Array(z.buffer)]),{type:"application/zip"});}

/* ======================= Peppol : état et essai (demande 117, 06/12) ======================= */
/* Le trésorier voit si la plateforme est reliée au point d'accès (Recommand), si l'envoi est allumé, et peut faire un essai :
   une pièce fictive « ESSAI-… » produite par le vrai facturier part à l'ACRB elle-même par le réseau Peppol, puis revient dans
   Finances › Achats reçus par Peppol. Aucune facture réelle n'est touchée, aucun client ne reçoit rien. */
var PP={diag:null,essai:null,en:false};
function ppPeutVoir(){return ROLES.indexOf("tresorier")>=0||ROLES.indexOf("admin")>=0||ROLES.indexOf("fondateur")>=0;}
function dessinerPeppol(){var z=$("fl_peppol");if(!z)return;if(!ppPeutVoir()){z.innerHTML='<p class="soon">Réservé au trésorier et à l’administrateur.</p>';return;}
  var d=PP.diag,act=!!(window.FACTURIER&&FACTURIER.peppolActif&&FACTURIER.peppolActif()),etat;
  if(!d)etat='<p class="soon">Vérification de la connexion…</p>';
  else if(d.ok)etat='<p class="fl_ok">Relié au point d’accès Peppol : <b>'+esc(d.nom||"ACRB")+'</b>'+(d.numero?' (n° '+esc(d.numero)+')':'')+'. Boîte de réception joignable'+(d.non_lus!=null?' — '+d.non_lus+' document(s) en attente':'')+'.</p>';
  else etat='<p class="fl_ko">Pas encore relié : '+esc(d.erreur||("réponse "+(d.statut_societe||"inconnue")))+'.</p>';
  var e=PP.essai,re="";
  if(e)re=e.ok?'<p class="fl_ok">Essai réussi le '+esc(e.le)+' : la pièce '+esc(e.numero)+' est partie par le réseau Peppol'+(e.retour?' et elle est revenue dans « Achats reçus par Peppol » ('+esc(e.retour)+')':'')+'.</p>'
    :'<p class="fl_ko">Essai refusé : '+esc((e.erreurs||[]).join(" ; ")||e.erreur||"raison inconnue")+'</p>';
  z.innerHTML=etat+'<p style="margin:6px 0 10px;font-size:14.5px">Envoi des factures aux clients par Peppol : <b>'+(act?"allumé":"éteint")+'</b>. '+(act?"Le bouton « Envoyer par Peppol » apparaît sur chaque facture d’un client qui a un numéro d’entreprise.":"Il s’allume quand le compte réel est prêt ; d’ici là, les factures partent en PDF par courriel.")+'</p>'+
    '<div class="docs"><button type="button" class="btn o" id="fl_pp_diag" data-aide="Vérifie la connexion au point d’accès Peppol, sans rien envoyer.">Vérifier la connexion</button> '+
    '<button type="button" class="btn" id="fl_pp_essai"'+(PP.en?' disabled':'')+' data-aide="Envoie une facture fictive « ESSAI » de 1 € à l’ACRB elle-même par le réseau Peppol, puis la relève. Aucun client ne reçoit rien.">'+(PP.en?"Essai en cours…":"Faire un essai d’envoi")+'</button></div>'+re;
  $("fl_pp_diag").onclick=ppDiag;$("fl_pp_essai").onclick=ppEssai;}
function ppAppel(corps){return sb.functions.invoke("acrb-peppol-envoi",{body:corps}).then(function(x){if(x.error){var c=x.error.context;return c&&c.json?c.json().catch(function(){return{ok:false,erreur:String((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message)||x.error)};}):{ok:false,erreur:String((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message)||x.error)};}return x.data||{};},function(e){return{ok:false,erreur:String(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e)};});}
function ppDiag(){PP.diag=null;dessinerPeppol();return ppAppel({action:"diag"}).then(function(d){PP.diag=d||{ok:false};dessinerPeppol();});}
function ppEssai(){if(PP.en)return;PP.en=true;dessinerPeppol();var j=new Date(),n="ESSAI-"+j.toISOString().slice(0,10).replace(/-/g,"")+"-"+String(j.getHours()).padStart(2,"0")+String(j.getMinutes()).padStart(2,"0");
  var f={id:0,numero:n,type:"facture",montant:1,statut:"ouverte",date_emission:j.toISOString().slice(0,10),echeance:new Date(Date.now()+30*864e5).toISOString().slice(0,10),communication:"",
    client:{nom:"ACRB asbl (essai)",bce:"0468701030",peppol_ok:true},lignes:[{designation:"Essai d’envoi Peppol depuis le facturier — ne pas payer",quantite:1,prix:1,total:1}]};
  var xml;try{xml=FACTURIER.ublXml(f);}catch(e){PP.en=false;PP.essai={ok:false,erreur:"le facturier n’a pas pu fabriquer le fichier ("+((self.ACRB_DS?ACRB_DS.h(e):e.message)||e)+")"};dessinerPeppol();return;}
  ppAppel({action:"essai",xml:xml}).then(function(r){var le=new Date().toLocaleString("fr-BE");PP.essai={ok:!!r.ok,numero:n,le:le,erreurs:r.erreurs,erreur:r.erreur};
    if(!r.ok){PP.en=false;dessinerPeppol();return;}
    /* la pièce revient par la relève : on la relève tout de suite, puis on la marque « contestée — essai » pour qu'elle ne soit jamais payée */
    return new Promise(function(ok){setTimeout(ok,6000);}).then(function(){return sb.functions.invoke("acrb-peppol-recu",{body:{action:"relever"}});}).then(function(x){var d=(x&&x.data)||{},t=(d.resultats||[]).filter(function(y){return y.numero===n;})[0];
      if(!t){PP.essai.retour="pas encore revenue, la relève automatique la prendra dans l’heure";return;}PP.essai.retour="reçue";
      return sb.rpc("acrb_achats_liste").then(function(l){var L=(l.data&&(l.data.achats||l.data))||[],a=(Array.isArray(L)?L:[]).filter(function(y){return y.numero===n;})[0];
        if(a)return sb.rpc("acrb_achat_statut",{p_id:a.id,p_statut:"contestee",p_note:"Facture d’essai Peppol — ne pas payer"}).then(function(){PP.essai.retour="reçue et marquée « contestée — essai »";});});})
      .catch(function(){PP.essai.retour=PP.essai.retour||"relève à vérifier";}).then(function(){PP.en=false;dessinerPeppol();});});}
function suivrePeppol(){if(/^#\/finances\/reglages-facturation/.test(location.hash)&&$("fl_peppol")&&!PP.diag&&ppPeutVoir())ppDiag();else dessinerPeppol();}
window.addEventListener("hashchange",suivrePeppol);

/* ======================= entrée ======================= */
function chargerReg(){return sb.rpc("acrb_facturation_reglages").then(function(x){if(x.error||!x.data)throw x.error||new Error("vide");REG=x.data;},function(){
    return sb.from("acrb_reglages").select("cle,valeur").in("cle",["cotisations","journees_tirage","facture_articles","relances_auto"]).then(function(y){var r={cotisations:{},articles:[],relances:null};((y&&y.data)||[]).forEach(function(z){if(z.cle==="cotisations")r.cotisations=z.valeur||{};if(z.cle==="journees_tirage"&&z.valeur)r.journee_externe=z.valeur.droit_externe_eur;if(z.cle==="facture_articles")r.articles=(z.valeur||{}).articles||[];if(z.cle==="relances_auto")r.relances=z.valeur;});
      r.relances=Object.assign({actif:false,niveaux:[{jours:7,ton:"aimable"},{jours:21,ton:"ferme"},{jours:45,ton:"lettre"}],pauses:{}},r.relances||{});REG=r;},function(){REG={cotisations:{},articles:[],relances:{actif:false,niveaux:niveaux(),pauses:{}}};});})
  .then(function(){dessinerArticles();dessinerRelances();});}
window.FACTLOT2={init:function(s,o){sb=s;ROLES=(o&&o.roles)||window.MES_ROLES||[];poser();chargerReg().then(chargerPrev);suivre();suivrePeppol();},
  donnees:function(L){FS=L||[];poser();resumeExport();if(REG){dessinerArticles();chargerPrev();}if(OUVC){if(piecesDe(OUVC).length)montrer(OUVC);else fermer(true);}suivre();},
  ficheClient:ficheClient,cleClient:cleClient,zip:zip};
})();
