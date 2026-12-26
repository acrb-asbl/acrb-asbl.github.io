/* Finances › Banque : rapprochement bancaire (demande 117, Karim, 06/12/2026).
   Le trésorier dépose l'extrait de compte de la banque (CODA, CSV ou Excel ; lu ici par bce/banque_lire.js, rien n'est envoyé ailleurs
   qu'à la base de l'ACRB). Pour chaque mouvement, la base propose la facture qui correspond (factures émises pour les entrées, factures
   d'achat reçues pour les sorties), avec un indice de confiance (certain, probable, à vérifier) et la raison en langage simple.
   Le trésorier valide d'un toucher (une ligne, ou toutes les correspondances certaines) : la facture passe payée à la date du mouvement.
   Un paiement partiel reste visible « payé en partie » ; un mouvement sans facture se classe (cotisation sans facture, subside, frais…).
   Tout est réversible (« Annuler ce rapprochement ») et journalisé ; export CSV pour le comptable.
   AUCUN ARGENT NE BOUGE d'ici : la plateforme constate des paiements déjà faits. Droits : la base décide (bce/banque.sql) ;
   lecture : trésorier et conseil ; dépôt, validation, classement, annulation : trésorier seul.
   Expose window.BANQUE = { init(sb, {roles}) }. */
(function(){
var sb=null,L=[],IMP=[],PART=[],OUV={factures:[],achats:[]},TRESO=false,ABS=false,PRET=false,E={onglet:"a_valider",conf:null,imp:null,q:""},OUVERT=null;
var ONGLETS=[["a_valider","À valider","Les mouvements pour lesquels une facture correspond : vérifiez la proposition et validez-la d’un toucher."],
  ["a_classer","À classer","Les mouvements sans facture : classez-les (cotisation sans facture, subside, frais bancaires, don, sponsoring…) ou choisissez la facture à la main."],
  ["rapproche","Rapprochés","Les mouvements reliés à une facture : la facture est notée payée (ou payée en partie)."],
  ["classe","Classés","Les mouvements classés sans facture, avec leur catégorie."],["tous","Tous","Tous les mouvements importés, du plus récent au plus ancien."]];
var CONF={certain:"Certain",probable:"Probable",a_verifier:"À vérifier"};
var CAT=[["cotisation","Cotisation payée sans facture"],["subside","Subside"],["frais_bancaires","Frais bancaires"],["don","Don"],["sponsoring","Sponsoring"],["remboursement","Remboursement"],
  ["interets","Intérêts"],["transfert_interne","Transfert entre comptes de l’ACRB"],["deja_payee","Facture déjà notée payée"],["doublon","Doublon d’un autre extrait"],["autre","Autre (préciser)"]];
function catLib(k){for(var i=0;i<CAT.length;i++)if(CAT[i][0]===k)return CAT[i][1];return k||"";}
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var EURF=null;try{EURF=new Intl.NumberFormat("fr-BE",{style:"currency",currency:"EUR"});}catch(e){}
function eur(n){n=Math.round((+n||0)*100)/100;return EURF?EURF.format(n):n.toFixed(2).replace(".",",")+" €";}
function eurS(n){return (n>0?"+":n<0?"−":"")+eur(Math.abs(n));}
function fmt(d){return d?String(d).slice(0,10).split("-").reverse().join("/"):"";}
function fmtH(d){if(!d)return "";var x=new Date(d);if(isNaN(x))return fmt(d);return fmt(x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0"))+" à "+String(x.getHours()).padStart(2,"0")+" h "+String(x.getMinutes()).padStart(2,"0");}
function pl(n,s,p){return n+" "+(n>1?(p||s+"s"):s);}
function ibanTxt(s){return String(s||"").replace(/(.{4})/g,"$1 ").trim();}
function absent(e){var m=String(e&&(e.message||e.code)||e||"");return /PGRST202|Could not find the function|does not exist|schema cache/i.test(m);}
function trouve(id){return L.filter(function(m){return String(m.id)===String(id);})[0];}
function dire(t,bad){var m=$("bq_msg");if(m){m.textContent=t||"";m.className="bq_msg"+(bad?" bad":"");}}

var STYLE=
'.bq_drop{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 14px;align-items:center;border:2px dashed #9aa6b8;background:#f7f9fc;padding:14px 16px;cursor:pointer;margin:0 0 12px}'+
'.bq_drop:hover,.bq_drop:focus-visible,.bq_drop.sur{border-color:var(--navy);background:#eef2f8;outline:none}.bq_drop b{font:800 16px "Libre Franklin",Arial,sans-serif;color:var(--navy)}'+
'.bq_drop small{display:block;font-size:14px;color:var(--muted);margin-top:2px;line-height:1.35}.bq_drop .bq_bt{grid-row:1/3;grid-column:2;display:inline-flex;align-items:center;min-height:44px;padding:0 16px;background:var(--navy);color:#fff;font:700 15px "Libre Franklin",Arial,sans-serif;white-space:nowrap}'+
'.bq_file{display:none}'+
'.bq_lect{background:#f6f7fa;border:1px solid var(--line);border-left:4px solid var(--navy);padding:10px 14px;margin:0 0 12px;font-size:14.5px;color:#3b4150}'+
'.bq_bilan{border:1px solid var(--line);border-left:4px solid var(--green);background:#fff;padding:12px 14px;margin:0 0 12px}.bq_bilan.bad{border-left-color:var(--brick);background:#fdf5f4}.bq_bilan.warn{border-left-color:#c98a00;background:#fffaf0}'+
'.bq_bilan b.t{display:block;font:800 15.5px "Libre Franklin",Arial,sans-serif;color:var(--navy);margin-bottom:6px;overflow-wrap:anywhere}.bq_bilan.bad b.t{color:var(--brick)}'+
'.bq_chif{display:flex;flex-wrap:wrap;gap:6px 8px;margin:4px 0}.bq_chif span{display:inline-flex;align-items:baseline;gap:5px;background:#f0f2f6;padding:4px 10px;font-size:14px;color:#3b4150}.bq_chif span b{font:800 16px "Libre Franklin",Arial,sans-serif;color:var(--navy)}'+
'.bq_chif span.ok{background:#e4f3ea}.bq_chif span.no{background:#fbe9e6}.bq_bilan p{margin:6px 0 0!important;font-size:14.5px;color:#3b4150}.bq_bilan details{margin-top:6px;font-size:14px}.bq_bilan summary{cursor:pointer;font-weight:700;color:var(--navy);min-height:32px;display:flex;align-items:center}'+
'.bq_bilan ul{margin:4px 0 0;padding-left:18px}.bq_bilan li{margin:2px 0;overflow-wrap:anywhere}'+
'.bq_g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 10px}.bq_k{border:1px solid var(--line);border-top:3px solid var(--navy);background:#fff;padding:10px 12px;min-width:0}'+
'.bq_k span{display:block;font:700 12.5px "Libre Franklin",Arial,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}.bq_k b{display:block;font:800 19px/1.2 "Libre Franklin",Arial,sans-serif;color:var(--navy);overflow-wrap:anywhere}'+
'.bq_k small{display:block;font-size:13px;color:var(--muted);overflow-wrap:anywhere}.bq_k.out{border-top-color:#c98a00}.bq_k.ok{border-top-color:var(--green)}.bq_k.cl{border-top-color:#6b3fa0}'+
'.bq_act{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 6px}.bq_act .btn{margin:0;min-height:42px;padding:0 14px;white-space:normal;line-height:1.2}.bq_act .btn.go{background:var(--green);border-color:var(--green);color:#fff}.bq_act .btn:disabled{opacity:.5;cursor:default}'+
'.bq_tabs{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 10px}.bq_tabs button{display:flex;align-items:center;gap:6px;min-height:40px;padding:0 12px;border:1px solid #c6ccd6;background:#fff;color:#222;font:600 14.5px "Source Sans 3",sans-serif;cursor:pointer;white-space:nowrap}'+
'.bq_tabs button[aria-selected=true]{background:var(--navy);border-color:var(--navy);color:#fff}.bq_tabs .n{display:inline-block;min-width:22px;padding:0 6px;border-radius:11px;background:#eef0f4;color:var(--navy);font:700 12.5px/20px "Libre Franklin",Arial,sans-serif;text-align:center}'+
'.bq_tabs button[aria-selected=true] .n{background:#fff}'+
'.bq_bar{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin:0 0 10px}.bq_bar input{padding:9px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff;min-width:0;width:100%;box-sizing:border-box;min-height:42px}'+
'.bq_filtre{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px;padding:8px 12px;background:#eef2f8;border-left:4px solid var(--navy);font-size:14.5px}.bq_filtre button{font:700 14px "Source Sans 3",sans-serif;border:1px solid var(--navy);background:#fff;padding:0 10px;min-height:34px;cursor:pointer}'+
'.bq_part{border:1px solid var(--line);background:#fffaf0;border-left:4px solid #c98a00;padding:10px 14px;margin:0 0 10px;font-size:14.5px}.bq_part b{font:800 14px "Libre Franklin",Arial,sans-serif;color:#8a5a00;display:block;margin-bottom:4px}.bq_part div{overflow-wrap:anywhere;margin:2px 0}'+
'.bq_l{display:grid;gap:8px}.bq_m{background:#fff;border:1px solid var(--line);border-left:4px solid var(--navy);padding:10px 12px;min-width:0}'+
'.bq_m.a_valider{border-left-color:#c98a00}.bq_m.a_valider.certain{border-left-color:var(--green)}.bq_m.a_classer{border-left-color:#9aa6b8}.bq_m.rapproche{border-left-color:var(--green)}.bq_m.classe{border-left-color:#6b3fa0}'+
'.bq_h{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 12px;align-items:baseline}.bq_h .d{font:700 14px "Source Sans 3",sans-serif;color:var(--muted);white-space:nowrap}'+
'.bq_h .q{min-width:0}.bq_h .q b{display:block;font:800 15px "Libre Franklin",Arial,sans-serif;color:var(--navy);overflow-wrap:anywhere}.bq_h .q small{display:block;font-size:13.5px;color:var(--muted);overflow-wrap:anywhere}'+
'.bq_h .mt{font:800 16px "Libre Franklin",Arial,sans-serif;white-space:nowrap;text-align:right}.bq_h .mt.in{color:var(--green)}.bq_h .mt.out{color:var(--brick)}'+
'.bq_p{margin:8px 0 0;padding:8px 10px;background:#f7f8fa;font-size:14.5px;line-height:1.4;overflow-wrap:anywhere}.bq_p .bq_cb{display:block;font-weight:700;color:#222;margin-top:3px}'+
'.bq_tag{display:inline-block;font:700 12px "Libre Franklin",Arial,sans-serif;padding:3px 9px;border-radius:11px;white-space:nowrap;margin-right:6px;background:#f0f2f6;color:var(--muted)}'+
'.bq_tag.certain{background:#e4f3ea;color:var(--green)}.bq_tag.probable{background:#e8eef8;color:var(--navy)}.bq_tag.a_verifier{background:#fff3d6;color:#8a5a00}.bq_tag.rapproche{background:#e4f3ea;color:var(--green)}.bq_tag.classe{background:#efe8f7;color:#6b3fa0}.bq_tag.part{background:#fff3d6;color:#8a5a00}'+
'.bq_ac{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.bq_ac button{display:inline-flex;align-items:center;justify-content:center;font:700 14px "Libre Franklin",Arial,sans-serif;padding:0 14px;min-height:42px;border:1px solid var(--navy);background:#fff;color:var(--navy);cursor:pointer;line-height:1.2;text-align:center}'+
'.bq_ac button.go{background:var(--green);border-color:var(--green);color:#fff}.bq_ac button.d{border-color:var(--brick);color:var(--brick)}.bq_ac button:disabled{opacity:.5;cursor:default}'+
'.bq_x{margin-top:8px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto auto;gap:8px;align-items:end;background:#f6f7fa;border:1px solid var(--line);padding:10px}.bq_x[hidden]{display:none}'+
'.bq_x label{display:grid;gap:3px;font-size:13px;color:var(--muted);min-width:0}.bq_x select,.bq_x input{padding:8px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;min-height:42px;box-sizing:border-box;width:100%;min-width:0;background:#fff}'+
'.bq_x button{font:700 14px "Libre Franklin",Arial,sans-serif;padding:0 14px;min-height:42px;border:1px solid var(--navy);background:#fff;color:var(--navy);cursor:pointer}.bq_x button.p{background:var(--navy);color:#fff}.bq_x.un{grid-template-columns:minmax(0,1fr) auto auto}'+
'.bq_note{font-size:14px;color:var(--muted);margin:8px 0 0}.bq_fm{font-size:14px;margin:6px 0 0;min-height:0}.bq_fm.bad{color:var(--brick)}.bq_fm:empty{display:none}'+
'.bq_vide{background:#fff;border:1px dashed #c6ccd6;padding:16px;color:var(--muted);font-size:15px}.bq_msg{font-size:14.5px;min-height:20px;margin:8px 0 0}.bq_msg.bad{color:var(--brick)}'+
'@media(max-width:900px){.bq_g{grid-template-columns:repeat(2,minmax(0,1fr))}.bq_x{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.bq_x.un{grid-template-columns:minmax(0,1fr)}.bq_x label{grid-column:1/-1}}'+
'@media(max-width:560px){.bq_drop{grid-template-columns:minmax(0,1fr)}.bq_drop .bq_bt{grid-row:auto;grid-column:auto;justify-content:center}.bq_h{grid-template-columns:minmax(0,1fr) auto}.bq_h .d{grid-column:1/-1}'+
' .bq_ac button{flex:1 1 calc(50% - 6px)}.bq_act .btn{flex:1 1 100%}.bq_x,.bq_x.un{grid-template-columns:minmax(0,1fr)}}';

function poser(){if(!$("bq_style")){var st=document.createElement("style");st.id="bq_style";st.textContent=STYLE;document.head.appendChild(st);}
  var z=$("bq_box");if(!z||z.dataset.ok)return;z.dataset.ok="1";
  z.innerHTML='<div id="bq_depot"></div><div id="bq_bilan" role="status" aria-live="polite"></div>'+
    '<div class="bq_g" id="bq_kpi"></div><div class="bq_act" id="bq_act"></div>'+
    '<div class="bq_tabs" id="bq_tabs" role="tablist" aria-label="État des mouvements bancaires"></div>'+
    '<div class="bq_bar"><input type="search" id="bq_q" placeholder="Nom, communication, montant, facture…" aria-label="Rechercher un mouvement bancaire" data-aide="Filtre la liste par nom du payeur ou du bénéficiaire, communication, IBAN, montant ou numéro de facture."></div>'+
    '<div id="bq_filtre"></div><div id="bq_part"></div><div class="bq_l" id="bq_list"></div><div class="bq_msg" id="bq_msg" role="status"></div>';
  $("bq_tabs").onclick=function(e){var t=e.target.closest("button[data-o]");if(!t)return;E.onglet=t.dataset.o;E.conf=null;E.imp=null;dessiner();};
  $("bq_q").oninput=function(){E.q=this.value;dessiner();};
  $("bq_list").addEventListener("click",clic);
  $("bq_act").addEventListener("click",function(e){var b=e.target.closest("button[data-a]");if(!b)return;var a=b.dataset.a;
    if(a==="certains")validerCertains(b);else if(a==="actualiser")actualiser(b);else if(a==="csv")journalCsv();});
  $("bq_filtre").addEventListener("click",function(e){if(e.target.closest("button")){E.conf=null;E.imp=null;dessiner();}});}

function depot(){var d=$("bq_depot");if(!d||d.dataset.t===String(TRESO))return;d.dataset.t=String(TRESO);
  if(!TRESO){d.innerHTML='<p class="bq_note">Seul le trésorier dépose les extraits de compte et valide les rapprochements. Vous voyez tout en lecture.</p>';return;}
  d.innerHTML='<label class="bq_drop" id="bq_drop" for="bq_file" role="button" tabindex="0" data-aide="Choisissez (ou glissez ici) le fichier de l’extrait téléchargé dans votre banque en ligne : CODA (.cod) de préférence, sinon relevé XML (camt.053), CSV ou Excel. Il est lu sur cet appareil ; seuls les mouvements partent dans la base de l’ACRB. Un extrait déjà importé ne crée aucun doublon.">'+
    '<span><b>Déposer l’extrait de compte</b><small>CODA (.cod), relevé XML (camt.053), CSV ou Excel de votre banque : Belfius, BNP Paribas Fortis, KBC, ING, Argenta, Crelan… Réimporter un extrait ne double rien.</small></span>'+
    '<span class="bq_bt" aria-hidden="true">Choisir le fichier</span></label>'+
    '<input type="file" class="bq_file" id="bq_file" accept=".cod,.coda,.txt,.csv,.xlsx,.xls,.xml,text/csv,text/xml,application/xml" tabindex="-1" aria-label="Fichier de l’extrait de compte" data-aide="Le fichier de l’extrait de compte (CODA, relevé XML camt.053, CSV ou Excel).">'+
    '<div class="bq_lect" id="bq_lect" hidden></div>';
  var f=$("bq_file"),lb=$("bq_drop");f.onchange=function(){if(f.files&&f.files[0])importer(f.files[0]);};
  lb.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();f.click();}});
  ["dragenter","dragover"].forEach(function(t){lb.addEventListener(t,function(e){e.preventDefault();lb.classList.add("sur");});});
  ["dragleave","drop"].forEach(function(t){lb.addEventListener(t,function(e){e.preventDefault();lb.classList.remove("sur");});});
  lb.addEventListener("drop",function(e){var x=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(x)importer(x);});}

/* ======================= données ======================= */
/* Un appel parti avant le rétablissement de la session est refusé (rôle anonyme) : on retente deux fois. Pas de la lecture de session de supabase-js : la page démarre depuis onAuthStateChange, où cet appel bloque pour toujours. */
function lire(essai){return sb.rpc("acrb_banque_liste").then(function(x){
    if(x.error&&essai<2&&(x.error.code==="42501"||/permission denied/i.test(x.error.message||"")))return new Promise(function(r){setTimeout(r,essai?2000:800);}).then(function(){return lire(essai+1);});return x;});}
var TOUR=0;/* une réponse plus ancienne que la dernière demande est ignorée (la page peut s’initialiser plusieurs fois) */
function TYPE_LIB(t){return t==="achat"?"Facture d’achat ":t==="note_credit"?"Note de crédit ":"Facture ";}
function charger(){var moi=++TOUR;return lire(0).then(function(x){if(moi!==TOUR)return;
    if(x.error){ABS=absent(x.error);L=[];dessiner(ABS?"Le rapprochement bancaire n’est pas encore installé dans la base : il manque bce/banque.sql.":"Liste des mouvements indisponible : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return;}
    var d=x.data||{};ABS=false;L=d.mouvements||[];IMP=d.imports||[];PART=d.partiels||[];OUV=d.ouvertes||{factures:[],achats:[],notes_credit:[]};TRESO=!!d.tresorier;depot();dessiner();},
  function(e){if(moi!==TOUR)return;dessiner("Liste des mouvements indisponible : "+(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e));});}
function filtre(m){if(!E.q)return true;var q=E.q.toLowerCase().trim(),c=m.cible||{};
  var t=[m.contrepartie_nom,m.contrepartie_iban,m.communication,m.communication_structuree,m.reference,c.numero,c.nom,catLib(m.categorie),String(m.montant).replace(".",","),m.montant,fmt(m.date)].join(" ").toLowerCase();
  return t.indexOf(q)>=0||t.replace(/\s/g,"").indexOf(q.replace(/\s/g,""))>=0;}
function somme(T){return T.reduce(function(s,m){return s+(+m.montant||0);},0);}
function volume(T){return T.reduce(function(s,m){return s+Math.abs(+m.montant||0);},0);}/* entrées et sorties additionnées sans signe : ce qui est en jeu */
function vue(){return L.filter(function(m){
  if(E.imp!=null)return String(m.import_id)===String(E.imp)&&filtre(m);
  if(E.conf)return m.statut==="a_valider"&&m.confiance===E.conf&&filtre(m);
  return (E.onglet==="tous"||m.statut===E.onglet)&&filtre(m);});}

function dessiner(erreur){var z=$("bq_list");if(!z)return;
  var V=L.filter(function(m){return m.statut==="a_valider";}),C=V.filter(function(m){return m.confiance==="certain";}),K=L.filter(function(m){return m.statut==="a_classer";});
  var dern=IMP.filter(function(i){return i.solde_cloture!=null;})[0]||null;
  var k=$("bq_kpi");if(k)k.innerHTML=
    '<div class="bq_k out'+(!E.conf&&E.imp==null&&E.onglet==="a_valider"?" on":"")+'" data-cadran="bq_c_valider" data-cadran-aide="Montre les mouvements pour lesquels une facture correspond, à valider."><span>À valider</span><b>'+V.length+'</b><small>'+esc((V.length>1?"mouvements":"mouvement")+" · "+eur(volume(V))+" en jeu")+'</small></div>'+
    '<div class="bq_k ok bascule'+(E.conf==="certain"?" on":"")+'" data-cadran="bq_c_certains" data-cadran-aide="Montre seulement les correspondances certaines (communication structurée exacte, ou facture citée et montant exact)."><span>Certains</span><b>'+C.length+'</b><small>'+esc((C.length>1?"mouvements":"mouvement")+" · "+eur(volume(C))+" · validables d’un toucher")+'</small></div>'+
    '<div class="bq_k cl'+(!E.conf&&E.imp==null&&E.onglet==="a_classer"?" on":"")+'" data-cadran="bq_c_classer" data-cadran-aide="Montre les mouvements sans facture, à classer."><span>À classer</span><b>'+K.length+'</b><small>'+(K.length>1?"mouvements":"mouvement")+' sans facture · '+esc(eur(volume(K)))+'</small></div>'+
    '<div class="bq_k bascule'+(E.imp!=null?" on":"")+'" data-cadran="bq_c_solde" data-cadran-aide="Montre les mouvements du dernier extrait importé qui donne un solde."><span>Solde de l’extrait</span><b>'+(dern?esc(eur(dern.solde_cloture)):"—")+'</b><small>'+(dern?esc("au "+fmt(dern.date_cloture||dern.date_au)+(dern.banque?" · "+dern.banque:"")):"aucun extrait avec solde")+'</small></div>';
  var a=$("bq_act");if(a)a.innerHTML=(TRESO?'<button type="button" class="btn go" data-a="certains"'+(C.length?"":" disabled")+' data-aide="Valide d’un coup toutes les correspondances certaines : chaque facture concernée passe payée (ou payée en partie) à la date de son mouvement. Les probables et les « à vérifier » attendent votre regard. Tout reste annulable.">Valider toutes les correspondances certaines ('+C.length+')</button>'+
      '<button type="button" class="btn o" data-a="actualiser" data-aide="Cherche à nouveau une facture pour chaque mouvement pas encore traité (utile après avoir créé des factures ou reçu des factures d’achat).">Chercher à nouveau les correspondances</button>':"")+
    '<button type="button" class="btn o" data-a="csv" data-aide="Télécharge en CSV (Excel) le journal de banque pour le comptable : chaque mouvement, sa facture ou sa catégorie, qui l’a validé et quand.">Journal de banque (CSV)</button>';
  var t=$("bq_tabs");if(t)t.innerHTML=ONGLETS.map(function(o){var n=o[0]==="tous"?L.length:L.filter(function(m){return m.statut===o[0];}).length;return '<button type="button" role="tab" data-o="'+o[0]+'" aria-selected="'+(!E.conf&&E.imp==null&&E.onglet===o[0])+'" data-aide="'+esc(o[2])+'">'+esc(o[1])+' <span class="n">'+n+'</span></button>';}).join("");
  var fl=$("bq_filtre");if(fl){var lib=E.conf?"Correspondances certaines à valider":E.imp!=null?"Mouvements de l’extrait « "+((IMP.filter(function(i){return String(i.id)===String(E.imp);})[0]||{}).nom_fichier||"?")+" »":"";
    fl.innerHTML=lib?'<div class="bq_filtre"><span>'+esc(lib)+'</span><button type="button" data-aide="Retire le filtre du cadran et revient aux onglets.">Tout voir</button></div>':"";}
  var pa=$("bq_part");if(pa)pa.innerHTML=PART.length?'<div class="bq_part"><b>Payées en partie ('+PART.length+')</b>'+PART.map(function(p){return '<div>'+TYPE_LIB(p.cible)+esc(p.numero||"?")+' · '+esc(p.nom||"")+' : '+esc(eur(p.deja))+' payés sur '+esc(eur(p.montant))+' — reste '+esc(eur((+p.montant||0)-(+p.deja||0)))+'</div>';}).join("")+'</div>':"";
  if(window.ESPNAV&&ESPNAV.badge)ESPNAV.badge("c_fbq",V.length+K.length);
  if(erreur){z.innerHTML='<div class="bq_vide">'+esc(erreur)+'</div>';return;}
  var T=vue();
  if(!T.length){z.innerHTML='<div class="bq_vide">'+(E.q?"Aucun mouvement ne correspond à la recherche.":!L.length?(TRESO?"Aucun extrait importé pour l’instant. Déposez ci-dessus l’extrait de compte téléchargé dans votre banque en ligne (CODA, CSV ou Excel).":"Aucun extrait importé pour l’instant : le trésorier les dépose ici."):E.onglet==="a_valider"?"Rien à valider : toutes les correspondances proposées ont été traitées.":E.onglet==="a_classer"?"Rien à classer.":"Aucun mouvement dans cet onglet.")+'</div>';return;}
  z.innerHTML=T.slice(0,400).map(ligne).join("")+(T.length>400?'<div class="bq_vide">'+(T.length-400)+' mouvements de plus : utilisez la recherche ou le journal CSV.</div>':"");
  if(OUVERT){var o=document.querySelector('.bq_m[data-id="'+OUVERT.id+'"]');if(o)ouvrirForm(o,OUVERT.k);else OUVERT=null;}}

function cibleTxt(m){var c=m.cible;if(!c)return "";var reste=(+c.montant||0)-(+c.deja||0),part=c.statut!=="payee"&&(+c.deja||0)>0;
  return TYPE_LIB(m.propose_type)+esc(c.numero||"?")+(c.nom?" · "+esc(c.nom):"")+" · "+esc(eur(c.montant))+
    (part?' <span class="bq_tag part">payée en partie : '+esc(eur(c.deja))+' sur '+esc(eur(c.montant))+'</span>':c.statut==="payee"&&m.statut==="rapproche"?' <span class="bq_tag rapproche">payée</span>':(m.statut==="a_valider"&&(+c.deja||0)>0?" · reste dû "+esc(eur(reste)):""));}
function ligne(m){var mt=+m.montant||0,c=m.cible,h='<div class="bq_m '+esc(m.statut)+(m.confiance?" "+esc(m.confiance):"")+'" data-id="'+esc(m.id)+'">';
  h+='<div class="bq_h"><span class="d">'+esc(fmt(m.date))+'</span><span class="q"><b>'+esc(m.contrepartie_nom||(mt<0?"Sortie":"Entrée")+" sans contrepartie")+'</b><small>'+
    esc([m.communication_structuree||m.communication||"sans communication",m.contrepartie_iban?ibanTxt(m.contrepartie_iban):""].filter(Boolean).join(" · "))+'</small></span>'+
    '<span class="mt '+(mt<0?"out":"in")+'">'+esc(eurS(mt))+'</span></div>';
  if(m.statut==="a_valider")h+='<div class="bq_p"><span class="bq_tag '+esc(m.confiance)+'">'+esc(CONF[m.confiance]||"")+'</span>'+esc(m.raison||"")+'<span class="bq_cb">→ '+cibleTxt(m)+'</span></div>';
  else if(m.statut==="a_classer")h+='<div class="bq_p">'+esc(m.raison||"Aucune facture ne correspond.")+(m.categorie_suggeree?'<span class="bq_cb">Suggestion : '+esc(catLib(m.categorie_suggeree))+'</span>':"")+'</div>';
  else if(m.statut==="rapproche")h+='<div class="bq_p"><span class="bq_tag rapproche">Rapproché</span>'+cibleTxt(m)+'<span class="bq_cb" style="font-weight:400;color:var(--muted)">Validé'+(m.traite_par?" par "+esc(m.traite_par):"")+(m.traite_le?" le "+esc(fmtH(m.traite_le)):"")+(m.confiance?" · proposition "+esc({certain:"certaine",probable:"probable",a_verifier:"à vérifier"}[m.confiance]||""):" · facture choisie à la main")+'</span></div>';
  else if(m.statut==="classe")h+='<div class="bq_p"><span class="bq_tag classe">Classé</span>'+esc(catLib(m.categorie))+(m.note?" · « "+esc(m.note)+" »":"")+'<span class="bq_cb" style="font-weight:400;color:var(--muted)">'+(m.traite_par?"par "+esc(m.traite_par):"")+(m.traite_le?" le "+esc(fmtH(m.traite_le)):"")+'</span></div>';
  if(TRESO){var b=function(k,cls,txt,aide){return '<button type="button" data-k="'+k+'"'+(cls?' class="'+cls+'"':'')+' data-aide="'+esc(aide)+'">'+esc(txt)+'</button>';};h+='<div class="bq_ac">';
    if(m.statut==="a_valider")h+=b("valider","go","Valider","La proposition est juste : la facture passe payée à la date du mouvement ("+fmt(m.date)+"), par virement. Un paiement plus petit que la facture la laisse ouverte, « payée en partie ». Annulable.")+
      b("autre","",mt>0?"Autre facture…":"Autre facture d’achat…","Ce n’est pas la bonne facture : choisissez vous-même celle que ce mouvement paie.")+b("classer","","Classer sans facture…","Ce mouvement ne paie aucune facture : donnez-lui une catégorie (cotisation sans facture, subside, frais bancaires, don, sponsoring…).");
    else if(m.statut==="a_classer")h+=b("classer","go","Classer…","Donnez une catégorie à ce mouvement sans facture"+(m.categorie_suggeree?" (suggestion : "+catLib(m.categorie_suggeree)+")":"")+".")+b("autre","",mt>0?"Choisir la facture…":"Choisir la facture d’achat…","Ce mouvement paie bien une facture : choisissez-la vous-même dans la liste des factures "+(mt>0?"à encaisser":"d’achat à payer")+".");
    else if(m.statut==="rapproche")h+=b("annuler","d","Annuler ce rapprochement","Défait ce rapprochement : la facture redevient comme avant (ouverte, ou payée en partie) et le mouvement revient à valider. Deux touchers : le premier demande confirmation.");
    else if(m.statut==="classe")h+=b("annuler","d","Annuler le classement","Retire la catégorie : le mouvement revient « à classer ». Deux touchers : le premier demande confirmation.");
    h+='</div><div class="bq_x" hidden></div><div class="bq_fm" role="status"></div>';}
  return h+'</div>';}

/* ======================= gestes du trésorier ======================= */
function fdire(el,t,bad){var f=el.querySelector(".bq_fm");if(f){f.textContent=t||"";f.className="bq_fm"+(bad?" bad":"");}}
function confirme(btn,txt){if(btn.dataset.pret){delete btn.dataset.pret;return true;}btn.dataset.pret="1";btn.dataset.lib=btn.textContent;btn.textContent=txt;setTimeout(function(){if(btn.dataset.pret){delete btn.dataset.pret;btn.textContent=btn.dataset.lib;}},8000);return false;}
function ouvrirForm(el,k){var m=trouve(el.dataset.id),x=el.querySelector(".bq_x");if(!m||!x)return;OUVERT={id:m.id,k:k};x.hidden=false;
  if(k==="classer"){x.className="bq_x";x.innerHTML='<label>Catégorie<select data-f="cat" data-aide="La nature de ce mouvement sans facture : elle sert au comptable.">'+CAT.map(function(c){return '<option value="'+c[0]+'"'+(c[0]===(m.categorie_suggeree||(+m.montant>0?"cotisation":"frais_bancaires"))?" selected":"")+'>'+esc(c[1])+'</option>';}).join("")+'</select></label>'+
      '<label>Note (facultative, obligatoire pour « Autre »)<input data-f="note" maxlength="300" placeholder="ex. subside journée commerçante" data-aide="Quelques mots pour le comptable : de quoi s’agit-il ?"></label>'+
      '<button type="button" class="p" data-k="classer_ok" data-aide="Enregistre la catégorie : le mouvement passe dans « Classés ».">Enregistrer</button><button type="button" data-k="fermer" data-aide="Referme sans rien changer.">Fermer</button>';}
  else{var src=+m.montant>0?(OUV.factures||[]).map(function(f){return Object.assign({t:"facture"},f);}):(OUV.achats||[]).map(function(f){return Object.assign({t:"achat"},f);}).concat((OUV.notes_credit||[]).map(function(f){return Object.assign({t:"note_credit"},f);})),mt=Math.abs(+m.montant||0);
    src=src.slice().sort(function(a,b){return Math.abs((+a.reste||0)-mt)-Math.abs((+b.reste||0)-mt);}).slice(0,60);
    x.className="bq_x un";x.innerHTML=src.length?'<label>'+(+m.montant>0?"Facture à encaisser":"Facture d’achat à payer ou note de crédit à rembourser")+'<select data-f="cible" data-aide="Les factures encore ouvertes, de la plus proche du montant à la plus éloignée.">'+src.map(function(f){return '<option value="'+esc(f.t+":"+f.id)+'">'+esc((f.t==="note_credit"?"Note de crédit ":"")+(f.numero||"?")+" · "+(f.nom||"")+" · reste "+eur(f.reste)+(Math.abs((+f.reste||0)-mt)<0.005?" (montant exact)":""))+'</option>';}).join("")+'</select></label>'+
      '<button type="button" class="p" data-k="autre_ok" data-aide="Relie ce mouvement à la facture choisie : elle passe payée (ou payée en partie) à la date du mouvement. Annulable.">Rapprocher</button><button type="button" data-k="fermer" data-aide="Referme sans rien changer.">Fermer</button>'
      :'<p class="bq_note" style="margin:0">Aucune pièce '+(+m.montant>0?"à encaisser":"à payer ni note de crédit à rembourser")+' en ce moment.</p><button type="button" data-k="fermer" data-aide="Referme.">Fermer</button>';}
  var s=x.querySelector("select,input");if(s)s.focus();}
function apres(el,promesse,ok){var bs=el.querySelectorAll("button");bs.forEach(function(b){b.disabled=true;});fdire(el,"Enregistrement…");
  return promesse.then(function(x){if(x.error){bs.forEach(function(b){b.disabled=false;});fdire(el,"Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),1);return;}OUVERT=null;dire(ok(x.data||{}));return charger();},
    function(e){bs.forEach(function(b){b.disabled=false;});fdire(el,"Refusé : "+(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e),1);});}
function clic(e){var b=e.target.closest("button[data-k]");if(!b||!TRESO)return;var el=b.closest(".bq_m"),m=el&&trouve(el.dataset.id);if(!m)return;var k=b.dataset.k;
  if(k==="valider")apres(el,sb.rpc("acrb_banque_valider",{p_ids:[m.id],p_certains:false}),function(d){var r=(d.refuses||[])[0];return r?"Refusé : "+r.raison:"Validé : "+((m.cible&&m.cible.numero)||"facture")+" "+(m.cible&&(+m.cible.deja||0)+Math.abs(+m.montant)<(+m.cible.montant||0)-0.004?"payée en partie.":"payée le "+fmt(m.date)+".");});
  else if(k==="classer"||k==="autre"){var x=el.querySelector(".bq_x");if(!x.hidden&&OUVERT&&OUVERT.k===k){x.hidden=true;OUVERT=null;return;}ouvrirForm(el,k);}
  else if(k==="fermer"){el.querySelector(".bq_x").hidden=true;OUVERT=null;fdire(el,"");}
  else if(k==="classer_ok"){var cat=el.querySelector('[data-f="cat"]').value,note=el.querySelector('[data-f="note"]').value.trim();
    if(cat==="autre"&&note.length<3){fdire(el,"Pour « Autre », écrivez en quelques mots de quoi il s’agit.",1);el.querySelector('[data-f="note"]').focus();return;}
    apres(el,sb.rpc("acrb_banque_classer",{p_id:m.id,p_categorie:cat,p_note:note||null}),function(){return "Classé : "+catLib(cat)+".";});}
  else if(k==="autre_ok"){var s=el.querySelector('[data-f="cible"]');if(!s)return;
    apres(el,sb.rpc("acrb_banque_rapprocher",{p_id:m.id,p_cible:s.value.split(":")[0],p_cible_id:+s.value.split(":")[1]}),function(d){var nc=d.cible==="note_credit";return "Rapproché : "+(d.numero||"facture")+(d.payee?(nc?" remboursée.":" payée."):(nc?" remboursée en partie.":" payée en partie."));});}
  else if(k==="annuler"){if(!confirme(b,m.statut==="rapproche"?"Confirmer l’annulation":"Confirmer"))return;
    apres(el,sb.rpc("acrb_banque_annuler",{p_id:m.id}),function(d){return m.statut==="rapproche"?"Rapprochement annulé"+(d.facture_rouverte?" : la facture est rouverte.":"."):"Classement annulé.";});}}
function validerCertains(b){if(PRET)return;var n=L.filter(function(m){return m.statut==="a_valider"&&m.confiance==="certain";}).length;if(!n)return;
  if(!confirme(b,"Confirmer : valider les "+n+" correspondances certaines"))return;PRET=true;b.disabled=true;dire("Validation en cours…");
  sb.rpc("acrb_banque_valider",{p_ids:null,p_certains:true}).then(function(x){PRET=false;b.disabled=false;if(x.error){dire("Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),1);return;}var d=x.data||{},r=d.refuses||[];
    dire(pl(+d.valides||0,"correspondance certaine validée","correspondances certaines validées")+(r.length?" ; "+pl(r.length,"refusée")+" : "+r.slice(0,3).map(function(y){return y.raison;}).join(" · "):"")+".",r.length>0);charger();},
    function(e){PRET=false;b.disabled=false;dire("Refusé : "+(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e),1);});}
function actualiser(b){b.disabled=true;dire("Recherche des correspondances…");sb.rpc("acrb_banque_actualiser").then(function(x){b.disabled=false;if(x.error){dire("Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),1);return;}var d=x.data||{};
  dire(pl(+d.revus||0,"mouvement revu","mouvements revus")+" : "+pl(+d.a_valider||0,"à valider","à valider")+", dont "+pl(+d.certains||0,"certain")+".");charger();},function(e){b.disabled=false;dire("Refusé : "+(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e),1);});}

/* ======================= import d'un extrait ======================= */
function lecture(t){var l=$("bq_lect");if(l){l.hidden=!t;l.textContent=t||"";}}
function bilan(html,cls){var z=$("bq_bilan");if(z){z.innerHTML=html?'<div class="bq_bilan'+(cls?" "+cls:"")+'">'+html+'</div>':"";}}
function listeRejets(rj){if(!rj||!rj.length)return "";var g={};rj.forEach(function(r){g[r.raison]=(g[r.raison]||0)+1;});
  return '<details'+(rj.length<=8?" open":"")+'><summary data-aide="Montre chaque ligne écartée et pourquoi.">Lignes écartées : '+Object.keys(g).map(function(k){return g[k]+" × "+k;}).join(" · ")+'</summary><ul>'+rj.slice(0,50).map(function(r){return '<li>Ligne '+esc(r.ligne!=null?r.ligne:"?")+' : '+esc(r.raison)+(r.texte?" (« "+esc(String(r.texte).slice(0,40))+" »)":"")+'</li>';}).join("")+(rj.length>50?'<li>… et '+(rj.length-50)+' autres</li>':"")+'</ul></details>';}
function importer(f){if(PRET)return;var fi=$("bq_file");if(!window.BANQUE_LIRE){bilan('<b class="t">Lecteur d’extraits absent de la page : rechargez la page.</b>',"bad");return;}
  if(f.size>15*1024*1024){bilan('<b class="t">Fichier trop lourd ('+Math.round(f.size/1048576)+' Mo) : un extrait de compte fait quelques centaines de Ko. Est-ce le bon fichier ?</b>',"bad");if(fi)fi.value="";return;}
  PRET=true;bilan("");lecture("Lecture de « "+f.name+" »…");
  var lire=f.arrayBuffer?f.arrayBuffer():new Promise(function(ok,ko){var r=new FileReader();r.onload=function(){ok(r.result);};r.onerror=function(){ko(r.error);};r.readAsArrayBuffer(f);});
  lire.then(function(buf){return BANQUE_LIRE.lire(buf,f.name);}).then(function(R){
    var rj=R.rejets||[],quoi=[R.format==="coda"?"CODA":R.format==="excel"?"Excel":"CSV",R.banque,R.compte?ibanTxt(R.compte):"",R.date_du?"du "+fmt(R.date_du)+" au "+fmt(R.date_au):""].filter(Boolean).join(" · ");
    if(R.erreur||!R.mouvements.length){PRET=false;lecture("");if(fi)fi.value="";
      bilan('<b class="t">Aucun mouvement importé depuis « '+esc(f.name)+' »</b><div class="bq_chif"><span>lus <b>'+(R.lus||0)+'</b></span><span class="ok">nouveaux <b>0</b></span><span>déjà connus <b>0</b></span><span class="no">rejetés <b>'+rj.length+'</b></span></div>'+
        '<p>'+esc(R.erreur||"Le fichier a été lu, mais aucune ligne n’est un mouvement valable.")+'</p>'+listeRejets(rj)+'<p>Téléchargez de préférence le fichier <b>CODA</b> dans votre banque en ligne (rubrique « extraits de compte » ou « export comptable »), sinon l’export CSV des mouvements.</p>',"bad");return;}
    lecture("« "+f.name+" » lu ("+quoi+") : "+pl(R.mouvements.length,"mouvement")+". Envoi à la base…");
    return sb.rpc("acrb_banque_importer",{p:BANQUE_LIRE.charge(R)}).then(function(x){PRET=false;lecture("");if(fi)fi.value="";
      if(x.error){bilan('<b class="t">Import refusé pour « '+esc(f.name)+' »</b><p>'+esc(absent(x.error)?"Le rapprochement bancaire n’est pas encore installé dans la base (bce/banque.sql).":(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))+'</p><p>Rien n’a été enregistré.</p>',"bad");return;}
      var d=x.data||{},n=+d.nouveaux||0,dj=+d.deja||0,nr=+d.rejetes||0,lus=+d.lus||0;
      var phrase=n?pl(n,"nouveau mouvement","nouveaux mouvements")+" : "+pl(+d.certains||0,"correspondance certaine","correspondances certaines")+", "+(+d.a_valider-(+d.certains||0))+" à vérifier, "+pl(+d.a_classer||0,"à classer","à classer")+"."
        :dj?"Aucun nouveau mouvement : les "+pl(dj,"mouvement")+" de ce fichier étaient déjà connus (extrait déjà importé). Rien n’a été doublé."
        :"Aucun nouveau mouvement : toutes les lignes ont été écartées (voir ci-dessous).";
      bilan('<b class="t">Extrait « '+esc(f.name)+' » importé'+(quoi?" — "+esc(quoi):"")+'</b><div class="bq_chif"><span>lus <b>'+lus+'</b></span><span class="ok">nouveaux <b>'+n+'</b></span><span>déjà connus <b>'+dj+'</b></span><span class="'+(nr?"no":"")+'">rejetés <b>'+nr+'</b></span>'+(R.solde_cloture!=null?'<span>solde <b>'+esc(eur(R.solde_cloture))+'</b></span>':"")+'</div>'+
        '<p>'+esc(phrase)+'</p>'+listeRejets(d.rejets||rj)+((R.infos||[]).length?'<p>'+R.infos.map(esc).join("<br>")+'</p>':""),!n?(nr?"bad":"warn"):(nr?"warn":""));
      E={onglet:n?"a_valider":"tous",conf:null,imp:null,q:E.q};return charger();});
  }).catch(function(e){PRET=false;lecture("");if(fi)fi.value="";bilan('<b class="t">Lecture impossible de « '+esc(f.name)+' »</b><p>'+esc(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e)+'</p>',"bad");});}

/* ======================= journal de banque (CSV) ======================= */
function cellule(v){v=v==null?"":String(v);return /[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function m2(n){return n==null||n===""?"":(Math.round((+n||0)*100)/100).toFixed(2).replace(".",",");}
var ETAT={a_valider:"À valider",a_classer:"À classer",rapproche:"Rapproché",classe:"Classé"};
function texteJournal(T){var imp={};IMP.forEach(function(i){imp[i.id]=i.nom_fichier;});
  var t=[["Journal","Date","Date valeur","Montant","Devise","Contrepartie","IBAN contrepartie","Communication","Référence bancaire","Compte ACRB","État","Pièce","N° de pièce","Tiers de la pièce","Catégorie","Note","Validé par","Validé le","Extrait importé"].join(";")];
  T.slice().sort(function(a,b){return String(a.date).localeCompare(String(b.date))||a.id-b.id;}).forEach(function(m){var c=m.cible||{},lie=m.statut==="rapproche";
    t.push(["BQ",fmt(m.date),fmt(m.date_valeur),m2(m.montant),m.devise||"EUR",m.contrepartie_nom,m.contrepartie_iban,m.communication_structuree||m.communication,m.reference,m.compte,ETAT[m.statut]||m.statut,
      lie?TYPE_LIB(m.propose_type).trim().replace(/’/g,"'"):"",lie?c.numero:"",lie?c.nom:"",m.statut==="classe"?catLib(m.categorie):"",m.note,m.traite_par,m.traite_le?fmtH(m.traite_le):"",imp[m.import_id]||""].map(cellule).join(";"));});
  return "﻿"+t.join("\r\n");}
function journalCsv(){if(!L.length){dire("Aucun mouvement à exporter : importez d’abord un extrait.",1);return;}
  var u=URL.createObjectURL(new Blob([texteJournal(L)],{type:"text/csv;charset=utf-8"})),x=document.createElement("a"),d=new Date();
  x.href=u;x.download="journal-banque-acrb-"+d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")+".csv";document.body.appendChild(x);x.click();setTimeout(function(){URL.revokeObjectURL(u);x.remove();},2000);
  dire("Journal de banque téléchargé : "+pl(L.length,"mouvement")+".");}

window.BANQUE={init:function(s,o){sb=s;poser();charger();},texteJournal:texteJournal,lireListe:function(){return L;}};
/* cadrans (convention bce/cadrans.js) : chaque chiffre ouvre les mouvements qu'il compte */
(function(){if(!window.CADRANS)return;var va=function(){var z=$("bq_tabs");if(z)CADRANS.vers(z);};
  CADRANS.sur("bq_c_valider",function(){E.onglet="a_valider";E.conf=null;E.imp=null;dessiner();va();});
  CADRANS.sur("bq_c_certains",function(){E.conf=E.conf==="certain"?null:"certain";E.imp=null;E.onglet="a_valider";dessiner();va();});
  CADRANS.sur("bq_c_classer",function(){E.onglet="a_classer";E.conf=null;E.imp=null;dessiner();va();});
  CADRANS.sur("bq_c_solde",function(){var d=IMP.filter(function(i){return i.solde_cloture!=null;})[0];if(!d){E.imp=null;E.onglet="tous";}else E.imp=E.imp!=null?null:d.id;E.conf=null;dessiner();va();});})();
})();
