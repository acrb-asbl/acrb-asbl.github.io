/* Achats reçus par Peppol (demande 115, Karim, 05/12/2026) : les factures que les fournisseurs envoient à l'ACRB par Peppol
   (0208:0468701030) arrivent toutes seules ici (relève horaire du serveur, fonction Edge acrb-peppol-recu), pour la comptabilité.
     #/finances/achats-peppol        onglets À vérifier, Validées, Payées, Contestées ; totaux du mois et de l'année ; recherche ; export CSV
     #/finances/achats-peppol/<id>   fiche en panneau : PDF, lignes, fichiers XML et PDF, décision (valider, contester, payée), historique
   Droits : la base décide (bce/peppol_achats.sql). Lecture, validation et contestation : trésorier, administrateur, conseil ;
   « Marquer payée » et l'annulation d'un paiement : trésorier seul, avec double confirmation. Rien n'est envoyé à personne d'ici.
   Expose window.ACHATS = { init(sb, {roles}), journal(bornes) } ; journal() sert aussi à l'export comptable (bce/facturation_lot2.js). */
(function(){
var sb=null,ROLES=[],L=[],TRESO=false,RELEVE=null,E={onglet:"a_verifier",q:"",per:null},OUV=null,PRET=false,ABS=false,URLS={};
var ONGLETS=[["a_verifier","À vérifier","Les factures arrivées par Peppol que personne n’a encore contrôlées : vérifiez le fournisseur, le montant et la pièce, puis validez ou contestez."],
  ["validee","Validées","Les factures contrôlées et acceptées, à payer par le trésorier."],["payee","Payées","Les factures payées, avec la date du paiement et qui l’a noté."],
  ["contestee","Contestées","Les factures refusées, avec le motif : à régler avec le fournisseur (note de crédit ou facture corrigée)."]];
var ETAT={a_verifier:"À vérifier",validee:"Validée",payee:"Payée",contestee:"Contestée"};
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var EURF=null;try{EURF=new Intl.NumberFormat("fr-BE",{style:"currency",currency:"EUR"});}catch(e){}
function eur(n,dev){n=Math.round((+n||0)*100)/100;if(dev&&dev!=="EUR")return n.toFixed(2).replace(".",",")+" "+dev;return EURF?EURF.format(n):n.toFixed(2).replace(".",",")+" €";}
function fmt(d){return d?String(d).slice(0,10).split("-").reverse().join("/"):"";}
function fmtH(d){if(!d)return "";var x=new Date(d);if(isNaN(x))return fmt(d);return fmt(x.toISOString())+" à "+String(x.getHours()).padStart(2,"0")+" h "+String(x.getMinutes()).padStart(2,"0");}
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function auj(){return iso(new Date());}
function pl(n,s,p){return n+" "+(n>1?(p||s+"s"):s);}
function absent(e){var m=String(e&&(e.message||e.code)||e||"");return /PGRST202|Could not find the function|does not exist|schema cache/i.test(m);}
function dateDe(a){return String(a.date_facture||a.inscrit_le||"").slice(0,10);}
function nc(a){return a.type_piece==="note_credit";}
function enRetard(a){return a.statut!=="payee"&&a.statut!=="contestee"&&a.echeance&&String(a.echeance).slice(0,10)<auj();}
function trouve(id){return L.filter(function(a){return String(a.id)===String(id);})[0];}
function dire(t,bad){var m=$("ah_msg");if(m){m.textContent=t||"";m.className="ah_msg"+(bad?" bad":"");}}

var STYLE=
'.ah_top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:2px 0 12px}.ah_rel{font-size:14.5px;color:var(--muted);min-width:0;flex:1 1 260px}.ah_rel b{color:#222}.ah_rel .no{color:var(--brick);font-weight:700}'+
'.ah_top .btn,.ah_act .btn{margin:0;min-height:42px;padding:0 14px;white-space:normal;line-height:1.2}'+
'.ah_g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 6px}.ah_k{border:1px solid var(--line);border-top:3px solid var(--navy);background:#fff;padding:10px 12px;min-width:0}'+
'.ah_k span{display:block;font:700 12.5px "Libre Franklin",Arial,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}.ah_k b{display:block;font:800 19px/1.2 "Libre Franklin",Arial,sans-serif;color:var(--navy);overflow-wrap:anywhere}'+
'.ah_k small{display:block;font-size:13px;color:var(--muted)}.ah_k.out{border-top-color:#c98a00}.ah_k.ok{border-top-color:var(--green)}'+
'.ah_tabs{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 10px}.ah_tabs button{display:flex;align-items:center;gap:6px;min-height:40px;padding:0 12px;border:1px solid #c6ccd6;background:#fff;color:#222;font:600 14.5px "Source Sans 3",sans-serif;cursor:pointer;white-space:nowrap}'+
'.ah_tabs button[aria-selected=true]{background:var(--navy);border-color:var(--navy);color:#fff}.ah_tabs .n{display:inline-block;min-width:22px;padding:0 6px;border-radius:11px;background:#eef0f4;color:var(--navy);font:700 12.5px/20px "Libre Franklin",Arial,sans-serif;text-align:center}'+
'.ah_tabs button[aria-selected=true] .n{background:#fff}.ah_tabs button.out .n{background:#fff3d6;color:#8a5a00}'+
'.ah_bar{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;margin:0 0 10px}.ah_bar input{padding:9px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff;min-width:0;width:100%;box-sizing:border-box;min-height:42px}'+
'.ah_bar .btn{margin:0;min-height:42px;padding:0 14px}'+
'.ah_l{display:grid;gap:6px}.ah_l button{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:12px;align-items:center;text-align:left;background:#fff;border:1px solid var(--line);border-left:4px solid var(--navy);padding:10px 12px;cursor:pointer;font:inherit;color:inherit;min-height:56px;width:100%}'+
'.ah_l button:hover,.ah_l button:focus-visible{background:#fafbfc}.ah_l b{font:800 15px "Libre Franklin",Arial,sans-serif;color:var(--navy);display:block;overflow-wrap:anywhere}.ah_l small{display:block;font-size:13.5px;color:var(--muted);overflow-wrap:anywhere}'+
'.ah_l .m{font:800 15.5px "Libre Franklin",Arial,sans-serif;white-space:nowrap;text-align:right}.ah_l button.payee{border-left-color:var(--green)}.ah_l button.contestee{border-left-color:var(--brick)}.ah_l button.a_verifier{border-left-color:#c98a00}'+
'.ah_tag{display:inline-block;font:700 12px "Libre Franklin",Arial,sans-serif;padding:3px 9px;border-radius:11px;white-space:nowrap;background:#f0f2f6;color:var(--muted)}.ah_tag.a_verifier{background:#fff3d6;color:#8a5a00}.ah_tag.validee{background:#e8eef8;color:var(--navy)}'+
'.ah_tag.payee{background:#e4f3ea;color:var(--green)}.ah_tag.contestee,.ah_tag.retard{background:#fbe9e6;color:var(--brick)}'+
'.ah_vide{background:#fff;border:1px dashed #c6ccd6;padding:16px;color:var(--muted);font-size:15px}.ah_msg{font-size:14.5px;min-height:20px;margin:8px 0 0}.ah_msg.bad{color:var(--brick)}'+
'.ah_ov{position:fixed;inset:0;background:rgba(20,35,60,.35);z-index:80}.ah_ov[hidden],.ah_pan[hidden]{display:none}'+
'.ah_pan{position:fixed;top:0;right:0;bottom:0;width:min(720px,100vw);background:#fff;z-index:81;box-shadow:-8px 0 30px rgba(20,35,60,.2);display:flex;flex-direction:column}'+
'.ah_ph{display:flex;align-items:flex-start;gap:12px;padding:16px 18px 12px;border-bottom:1px solid var(--line);border-top:4px solid var(--navy)}.ah_ph>div{flex:1 1 auto;min-width:0}'+
'.ah_ph h3{margin:0;font:800 19px "Libre Franklin",Arial,sans-serif;color:var(--navy);overflow-wrap:anywhere}.ah_ph p{margin:4px 0 0;font-size:14.5px;color:#222;overflow-wrap:anywhere}.ah_ph .big{font:800 24px "Libre Franklin",Arial,sans-serif;margin-top:6px}'+
'.ah_x{flex:0 0 auto;width:44px;height:44px;border:1px solid #c6ccd6;background:#fff;font-size:22px;cursor:pointer;line-height:1}'+
'.ah_pb{flex:1 1 auto;overflow-y:auto;padding:14px 18px 28px}.ah_pb h4{margin:18px 0 6px;font:800 14px "Libre Franklin",Arial,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}.ah_pb h4:first-child{margin-top:0}'+
'.ah_dl{display:grid;grid-template-columns:170px minmax(0,1fr);gap:4px 12px;margin:0;font-size:15px}.ah_dl dt{color:var(--muted)}.ah_dl dd{margin:0;overflow-wrap:anywhere}'+
'.ah_li{display:grid;gap:0}.ah_li div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;border-bottom:1px solid #eef0f4;padding:8px 0;font-size:14.5px}.ah_li div span{min-width:0;overflow-wrap:anywhere}.ah_li div small{grid-column:1/-1;color:var(--muted);font-size:13px}.ah_li b{white-space:nowrap}'+
'.ah_tot div{display:flex;justify-content:space-between;gap:12px;padding:5px 0;font-size:15px}.ah_tot div.t{font:800 16px "Libre Franklin",Arial,sans-serif;border-top:2px solid var(--navy);margin-top:4px;padding-top:8px}'+
'.ah_f{display:flex;flex-wrap:wrap;gap:8px}.ah_f a,.ah_f button,.ah_ac button{display:inline-flex;align-items:center;justify-content:center;font:700 14px "Libre Franklin",Arial,sans-serif;padding:0 14px;min-height:42px;border:1px solid var(--navy);background:#fff;color:var(--navy);cursor:pointer;text-decoration:none;line-height:1.2;text-align:center}'+
'.ah_f a.off{border-color:#c6ccd6;color:var(--muted);pointer-events:none}.ah_ac{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}.ah_ac button.p{background:var(--navy);color:#fff}.ah_ac button.go{background:var(--green);border-color:var(--green);color:#fff}.ah_ac button.d{border-color:var(--brick);color:var(--brick)}'+
'.ah_ac label{display:grid;gap:3px;font-size:13px;color:var(--muted)}.ah_ac input,.ah_ac textarea{padding:8px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;min-height:42px;box-sizing:border-box}.ah_ac textarea{width:100%;min-height:70px}.ah_ac .w{flex:1 1 100%}'+
'.ah_note{font-size:14px;color:var(--muted);margin:8px 0 0}.ah_pdf{width:100%;height:520px;border:1px solid var(--line);margin-top:10px;background:#f7f8fa}'+
'.ah_hist{display:grid;gap:0;font-size:14px}.ah_hist div{border-bottom:1px solid #eef0f4;padding:6px 0}.ah_hist small{color:var(--muted);font-size:13px}'+
'html.ah_lock,html.ah_lock body{overflow:hidden}'+
'@media(max-width:900px){.ah_g{grid-template-columns:repeat(2,minmax(0,1fr))}.ah_pdf{display:none}}'+
'@media(max-width:560px){.ah_pan{width:100vw}.ah_ph{padding:12px 14px 10px}.ah_pb{padding:12px 14px 24px}.ah_l button{grid-template-columns:minmax(0,1fr) auto}.ah_l button>.ah_tag{grid-column:1/-1;justify-self:start}'+
' .ah_dl{grid-template-columns:minmax(0,1fr)}.ah_dl dd{margin-bottom:6px}.ah_ac button,.ah_f a,.ah_f button{flex:1 1 calc(50% - 6px)}.ah_bar{grid-template-columns:minmax(0,1fr)}.ah_top .btn{flex:1 1 100%}}';

function poser(){if(!$("ah_style")){var st=document.createElement("style");st.id="ah_style";st.textContent=STYLE;document.head.appendChild(st);}
  if(!$("ah_pan")){var ov=document.createElement("div");ov.className="ah_ov";ov.id="ah_ov";ov.hidden=true;ov.onclick=function(){fermer();};document.body.appendChild(ov);
    var p=document.createElement("aside");p.className="ah_pan";p.id="ah_pan";p.hidden=true;p.setAttribute("role","dialog");p.setAttribute("aria-modal","true");p.setAttribute("aria-labelledby","ah_pt");document.body.appendChild(p);
    p.addEventListener("click",clicFiche);document.addEventListener("keydown",function(e){if(e.key==="Escape"&&OUV!=null)fermer();});window.addEventListener("hashchange",suivre);window.addEventListener("popstate",suivre);}
  var z=$("ah_box");if(z&&!z.dataset.ok){z.dataset.ok="1";
    z.innerHTML='<div class="ah_top"><div class="ah_rel" id="ah_rel" role="status"></div><button type="button" class="btn o" id="ah_releve" data-aide="Demande tout de suite au point d’accès Peppol les factures arrivées depuis la dernière relève. Sans ce bouton, la relève se fait toute seule toutes les heures.">Relever maintenant</button></div>'+
      '<div class="ah_g" id="ah_kpi"></div><div class="ah_tabs" id="ah_tabs" role="tablist" aria-label="État des factures d’achat"></div>'+
      '<div class="ah_bar"><input type="search" id="ah_q" placeholder="Rechercher un fournisseur, un numéro, un montant…" aria-label="Rechercher une facture d’achat" data-aide="Filtre la liste de l’onglet par fournisseur, numéro de facture, n° de TVA, communication ou montant."><button type="button" class="btn o" id="ah_csv" data-aide="Télécharge en CSV (Excel) le journal des achats de l’année en cours, pour le comptable : une ligne par facture ou note de crédit reçue. Les autres périodes : Finances › Export comptable.">Journal des achats de l’année (CSV)</button></div>'+
      '<div class="ah_l" id="ah_list"></div><div class="ah_msg" id="ah_msg" role="status"></div>';
    $("ah_tabs").onclick=function(e){var t=e.target.closest("button[data-o]");if(!t)return;E.onglet=t.dataset.o;E.per=null;dessiner();};
    $("ah_q").oninput=function(){E.q=this.value;dessiner();};
    $("ah_list").onclick=function(e){var b=e.target.closest("button[data-id]");if(b)ouvrir(b.dataset.id);};
    $("ah_releve").onclick=relever;
    $("ah_csv").onclick=function(){var y=String(new Date().getFullYear());journal({du:y+"-01-01",au:y+"-12-31",lib:y}).then(function(r){dire(r.t,r.bad);});};}}

/* ======================= données ======================= */
function charger(){return sb.rpc("acrb_achats_liste").then(function(x){
    if(x.error){ABS=absent(x.error);L=[];dessiner(ABS?"Le module des achats n’est pas encore installé dans la base : il manque bce/peppol_achats.sql.":"Liste des achats indisponible : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return;}
    var d=x.data||{};ABS=false;L=d.achats||[];TRESO=!!d.tresorier;RELEVE=d.releve||null;dessiner();suivre();});}
function filtre(a){if(!E.q)return true;var q=E.q.toLowerCase().trim(),t=[a.fournisseur_nom,a.numero,a.fournisseur_tva,a.fournisseur_bce,a.communication,String(a.montant_ttc).replace(".",","),a.montant_ttc].join(" ").toLowerCase();return t.indexOf(q)>=0;}
function somme(T){return T.reduce(function(s,a){return s+(+a.montant_ttc||0);},0);}

function dessiner(erreur){var z=$("ah_list");if(!z)return;
  var rel=$("ah_rel");if(rel){var r=RELEVE;rel.innerHTML=!r||!r.le?'Relève automatique toutes les heures · <span class="no">aucune relève faite pour l’instant</span>':
    'Relève automatique toutes les heures · dernière le <b>'+esc(fmtH(r.le))+'</b>'+(r.ok===false?' · <span class="no">en échec : '+esc(r.erreur||"point d’accès injoignable")+'</span>':' · '+esc(pl(+r.nouveaux||0,"nouvelle facture","nouvelles factures")));}
  var now=new Date(),mois=iso(now).slice(0,7),an=mois.slice(0,4),ok=L.filter(function(a){return a.statut!=="contestee";});
  var M=ok.filter(function(a){return dateDe(a).slice(0,7)===mois;}),Y=ok.filter(function(a){return dateDe(a).slice(0,4)===an;}),V=L.filter(function(a){return a.statut==="a_verifier";}),P=L.filter(function(a){return a.statut==="validee";});
  var k=$("ah_kpi");if(k)k.innerHTML='<div class="ah_k out'+(!E.per&&E.onglet==="a_verifier"?" on":"")+'" data-cadran="ah_o_a_verifier" data-cadran-aide="Montre les factures à vérifier."><span>À vérifier</span><b>'+esc(eur(somme(V)))+'</b><small>'+esc(pl(V.length,"facture"))+'</small></div>'+
    '<div class="ah_k bascule'+(E.per==="mois"?" on":"")+'" data-cadran="ah_p_mois" data-cadran-aide="Montre les achats du mois, hors contestées."><span>Achats du mois</span><b>'+esc(eur(somme(M)))+'</b><small>'+esc(pl(M.length,"pièce"))+' · hors contestées</small></div>'+
    '<div class="ah_k bascule'+(E.per==="an"?" on":"")+'" data-cadran="ah_p_an" data-cadran-aide="Montre les achats de l’année, hors contestées."><span>Achats de l’année</span><b>'+esc(eur(somme(Y)))+'</b><small>'+esc(pl(Y.length,"pièce"))+' · '+an+'</small></div>'+
    '<div class="ah_k ok'+(!E.per&&E.onglet==="validee"?" on":"")+'" data-cadran="ah_o_validee" data-cadran-aide="Montre les factures validées qui restent à payer."><span>Reste à payer</span><b>'+esc(eur(somme(P)))+'</b><small>'+esc(pl(P.length,"facture validée","factures validées"))+'</small></div>';
  var t=$("ah_tabs");if(t)t.innerHTML=ONGLETS.map(function(o){var n=L.filter(function(a){return a.statut===o[0];}).length;return '<button type="button" role="tab" data-o="'+o[0]+'" aria-selected="'+(!E.per&&E.onglet===o[0])+'"'+(o[0]==="a_verifier"&&n?' class="out"':'')+' data-aide="'+esc(o[2])+'">'+esc(o[1])+' <span class="n">'+n+'</span></button>';}).join("");
  if(window.ESPNAV&&ESPNAV.badge)ESPNAV.badge("c_fach",V.length);
  if(erreur){z.innerHTML='<div class="ah_vide">'+esc(erreur)+'</div>';return;}
  var T=E.per?ok.filter(function(a){return (E.per==="mois"?dateDe(a).slice(0,7)===mois:dateDe(a).slice(0,4)===an)&&filtre(a);}):L.filter(function(a){return a.statut===E.onglet&&filtre(a);});
  if(!T.length){z.innerHTML='<div class="ah_vide">'+(E.q?"Aucune facture ne correspond à la recherche dans cet onglet.":E.onglet==="a_verifier"?(L.length?"Rien à vérifier : toutes les factures reçues ont été traitées.":"Aucune facture reçue par Peppol pour l’instant. Elles arriveront ici toutes seules, dès qu’un fournisseur enverra une facture à l’ACRB (0208:0468701030)."):"Aucune facture dans cet onglet.")+'</div>';return;}
  z.innerHTML=T.map(function(a){var ret=enRetard(a);return '<button type="button" class="'+esc(a.statut)+'" data-id="'+esc(a.id)+'" data-aide="Ouvre la fiche de cette facture : la pièce en PDF, les lignes, les fichiers et la décision.">'+
    '<span><b>'+esc(a.fournisseur_nom||"Fournisseur inconnu")+'</b><small>'+(nc(a)?"Note de crédit ":"Facture ")+esc(a.numero||"sans numéro")+' · du '+esc(fmt(dateDe(a)))+(a.echeance&&a.statut!=="payee"?' · échéance '+esc(fmt(a.echeance)):"")+(a.statut==="payee"&&a.paye_le?' · payée le '+esc(fmt(a.paye_le)):"")+'</small></span>'+
    '<span class="ah_tag '+(ret?"retard":esc(a.statut))+'">'+(ret?"Échéance dépassée":esc(ETAT[a.statut]||a.statut))+'</span><span class="m">'+esc(eur(a.montant_ttc,a.devise))+'</span></button>';}).join("");}

function relever(){var b=$("ah_releve");if(PRET)return;PRET=true;b.disabled=true;dire("Relève en cours auprès du point d’accès Peppol…");
  var fin=function(t,bad){PRET=false;b.disabled=false;dire(t,bad);};
  if(!sb.functions||!sb.functions.invoke){fin("Relève indisponible sur cet appareil.",1);return;}
  sb.functions.invoke("acrb-peppol-recu",{body:{action:"relever"}}).then(function(x){var d=x&&x.data;
    if(x&&x.error&&!d){var c=x.error.context;if(c&&c.json)return c.json().then(function(j){fin(j&&(j.erreur||j.message)||"Relève impossible pour l’instant.",1);},function(){fin("Relève impossible pour l’instant.",1);});fin("Relève impossible pour l’instant : "+((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message)||""),1);return;}
    if(d&&d.relie===false){fin(d.message||"Point d’accès Peppol pas encore relié.",1);return;}
    if(!d||!d.ok){fin((d&&d.erreur)||"Relève impossible pour l’instant.",1);return;}
    fin("Relève faite : "+pl(+d.nouveaux||0,"nouvelle facture","nouvelles factures")+(d.echecs?", "+pl(d.echecs,"pièce")+" à réessayer au passage suivant":"")+(d.reste?", "+d.reste+" de plus au passage suivant":"")+".");charger();},function(e){fin("Relève impossible : "+(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e),1);});}

/* ======================= fiche ======================= */
function aller(h){if(location.hash===h)return;try{history.pushState(null,"",location.pathname+location.search+h);}catch(e){location.hash=h;return;}if(window.ESPNAV)ESPNAV.rendre();}
function ouvrir(id){if(!trouve(id))return;aller("#/finances/achats-peppol/"+id);montrer(id);}
function suivre(){var m=/^#\/finances\/achats-peppol\/(\d+)/.exec(location.hash);if(m){if(String(OUV)!==m[1]&&trouve(m[1]))montrer(m[1]);}else if(OUV!=null)fermer(true);}
function fermer(sansAdresse){var p=$("ah_pan");if(!p)return;p.hidden=true;$("ah_ov").hidden=true;document.documentElement.classList.remove("ah_lock");var id=OUV;OUV=null;
  if(!sansAdresse&&/^#\/finances\/achats-peppol\//.test(location.hash))aller("#/finances/achats-peppol");var b=id!=null&&document.querySelector('#ah_list button[data-id="'+id+'"]');if(b)b.focus();}
function lien(path){if(!path)return Promise.resolve(null);if(URLS[path]&&URLS[path].t>Date.now()-240000)return Promise.resolve(URLS[path].u);
  return sb.storage.from("acrb-actes").createSignedUrl(path,300).then(function(r){var u=r&&r.data&&r.data.signedUrl;if(u)URLS[path]={u:u,t:Date.now()};return u||null;},function(){return null;});}
function montrer(id){var a=trouve(id);if(!a)return;OUV=a.id;var p=$("ah_pan");p.hidden=false;$("ah_ov").hidden=false;document.documentElement.classList.add("ah_lock");rendreFiche(a);
  Promise.all([lien(a.pdf_path),lien(a.xml_path)]).then(function(u){if(OUV!==a.id)return;var pa=$("ah_lpdf"),xa=$("ah_lxml"),fr=$("ah_pdf");
    if(pa){if(u[0]){pa.href=u[0];pa.classList.remove("off");pa.removeAttribute("aria-disabled");}else pa.textContent="PDF pas encore disponible";}
    if(xa){if(u[1]){xa.href=u[1];xa.classList.remove("off");xa.removeAttribute("aria-disabled");}else xa.textContent="XML pas encore disponible";}
    if(fr&&u[0]&&window.innerWidth>900)fr.src=u[0];});
  var x=$("ah_x");if(x)x.focus();}
function ligneDl(k,v){return v||v===0?'<dt>'+esc(k)+'</dt><dd>'+v+'</dd>':"";}
function rendreFiche(a){var p=$("ah_pan"),ret=enRetard(a),dev=a.devise||"EUR",ls=a.lignes||[];
  var h='<div class="ah_ph"><div><h3 id="ah_pt">'+esc(a.fournisseur_nom||"Fournisseur inconnu")+'</h3><p>'+(nc(a)?"Note de crédit ":"Facture ")+esc(a.numero||"sans numéro")+' · du '+esc(fmt(a.date_facture)||"date inconnue")+'</p>'+
    '<div class="big">'+esc(eur(a.montant_ttc,dev))+' <span class="ah_tag '+(ret?"retard":esc(a.statut))+'">'+(ret?"Échéance dépassée":esc(ETAT[a.statut]))+'</span></div></div>'+
    '<button type="button" class="ah_x" id="ah_x" aria-label="Fermer la fiche" data-aide="Ferme la fiche et revient à la liste (touche Échap).">×</button></div><div class="ah_pb">';
  h+='<h4>Décision</h4>'+decision(a);
  h+='<h4>Pièce</h4><div class="ah_f"><a id="ah_lpdf" class="off" aria-disabled="true" target="_blank" rel="noopener" data-aide="Ouvre la facture officielle en PDF (rendue par le point d’accès Peppol), dans un nouvel onglet.">Voir le PDF</a>'+
    '<a id="ah_lxml" class="off" aria-disabled="true" download="'+esc((a.numero||a.recommand_id)+".xml")+'" target="_blank" rel="noopener" data-aide="Télécharge le fichier Peppol (UBL) d’origine : c’est la pièce légale, que le comptable peut importer dans son logiciel.">Télécharger le XML</a></div>'+
    (a.pdf_path?'<iframe class="ah_pdf" id="ah_pdf" title="Facture '+esc(a.numero||"")+' en PDF"></iframe>':"");
  h+='<h4>Montants</h4><div class="ah_tot"><div><span>Hors TVA</span><b>'+esc(a.montant_htva==null?"—":eur(a.montant_htva,dev))+'</b></div><div><span>TVA</span><b>'+esc(a.tva==null?"—":eur(a.tva,dev))+'</b></div><div class="t"><span>Total à payer</span><b>'+esc(eur(a.montant_ttc,dev))+'</b></div></div>';
  h+='<h4>Détails</h4><dl class="ah_dl">'+ligneDl("Date de facture",esc(fmt(a.date_facture)))+ligneDl("Échéance",a.echeance?esc(fmt(a.echeance))+(ret?' <span class="ah_tag retard">dépassée</span>':""):"")+ligneDl("N° de TVA",esc(a.fournisseur_tva))+
    ligneDl("N° d’entreprise",a.fournisseur_bce?esc(String(a.fournisseur_bce).replace(/^(\d{4})(\d{3})(\d{3})$/,"$1.$2.$3")):"")+ligneDl("Adresse Peppol",esc(a.fournisseur_peppol))+ligneDl("Communication",esc(a.communication))+ligneDl("Compte (IBAN)",esc(a.iban))+
    ligneDl("Reçue le",esc(fmtH(a.recu_le||a.inscrit_le)))+(a.statut==="payee"?ligneDl("Payée le",esc(fmt(a.paye_le))+(a.paye_par?" · par "+esc(a.paye_par):"")):"")+(a.valide_par?ligneDl("Validée par",esc(a.valide_par)+" · "+esc(fmtH(a.valide_le))):"")+
    (a.statut==="contestee"&&a.motif_contestation?ligneDl("Motif de la contestation",esc(a.motif_contestation)):"")+'</dl>';
  h+='<h4>Lignes · '+ls.length+'</h4>'+(ls.length?'<div class="ah_li">'+ls.map(function(l){return '<div><span>'+esc(l.designation||"Ligne")+'</span><b>'+esc(l.total==null?"—":eur(l.total,dev))+'</b><small>'+(l.quantite!=null?esc(String(l.quantite).replace(".",","))+" × ":"")+(l.prix!=null?esc(eur(l.prix,dev)):"")+(l.tva_pct!=null?" · TVA "+esc(String(l.tva_pct).replace(".",","))+" %":"")+'</small></div>';}).join("")+'</div>':'<p class="ah_note">Le fichier ne détaille pas de lignes.</p>');
  var J=a.journal||[];h+='<h4>Historique</h4><div class="ah_hist">'+(J.length?J.slice().reverse().map(function(j){var q=j.vers?(j.de?esc(ETAT[j.de]||j.de)+" → ":"")+esc(ETAT[j.vers]||j.vers):esc(j.quoi||"");return '<div>'+q+(j.note?" · « "+esc(j.note)+" »":"")+'<br><small>'+esc(fmtH(j.le))+" · "+esc(j.par||"")+'</small></div>';}).join(""):'<div><small>Aucun mouvement.</small></div>')+'</div>';
  h+='<div class="ah_msg" id="ah_fmsg" role="status"></div></div>';p.innerHTML=h;}
function decision(a){var b=function(k,cls,txt,aide){return '<button type="button" data-k="'+k+'"'+(cls?' class="'+cls+'"':'')+' data-aide="'+esc(aide)+'">'+esc(txt)+'</button>';},h='<div class="ah_ac" id="ah_ac">';
  var VAL=b("valider","go","Valider","Le fournisseur, le montant et la pièce sont corrects : la facture passe dans « Validées », prête à être payée par le trésorier."),
    CON=b("contester","d","Contester","La facture n’est pas correcte (montant, prestation, doublon) : indiquez le motif ; elle passe dans « Contestées ». Rien n’est envoyé au fournisseur."),
    ROU=b("rouvrir","","Remettre à vérifier","Annule la décision : la facture revient dans « À vérifier ».");
  if(a.statut==="a_verifier")h+=VAL+CON;
  else if(a.statut==="validee"){if(TRESO)h+='<label>Payée le<input type="date" id="ah_pdate" value="'+auj()+'" max="'+auj()+'" data-aide="Date du paiement (virement fait depuis le compte de l’ACRB). Pas de date dans le futur."></label>'+b("payee","p","Marquer payée","Note que la facture a été payée, à la date choisie. Deux touchers : le premier demande confirmation. Réservé au trésorier.");h+=CON+ROU;}
  else if(a.statut==="contestee")h+=VAL+ROU;
  else if(a.statut==="payee"&&TRESO)h+=b("annuler","d","Annuler le paiement","Le paiement a été noté par erreur : la facture revient dans « Validées ». Deux touchers : le premier demande confirmation. Réservé au trésorier.");
  h+='<div class="w" id="ah_motif" hidden><label>Motif de la contestation<textarea id="ah_mtxt" maxlength="500" data-aide="Pourquoi la facture est refusée : il sera gardé dans l’historique et servira pour la réponse au fournisseur."></textarea></label></div></div>';
  if(a.statut==="validee"&&!TRESO)h+='<p class="ah_note">Seul le trésorier marque une facture payée : les opérations d’argent restent au trésorier.</p>';
  if(a.statut==="payee"&&!TRESO)h+='<p class="ah_note">Facture payée'+(a.paye_le?" le "+esc(fmt(a.paye_le)):"")+'. Seul le trésorier peut annuler un paiement.</p>';
  return h;}
function fdire(t,bad){var m=$("ah_fmsg");if(m){m.textContent=t||"";m.className="ah_msg"+(bad?" bad":"");}}
function confirme(btn,txt){if(btn.dataset.pret){delete btn.dataset.pret;return true;}btn.dataset.pret="1";btn.dataset.lib=btn.textContent;btn.textContent=txt;setTimeout(function(){if(btn.dataset.pret){delete btn.dataset.pret;btn.textContent=btn.dataset.lib;}},8000);return false;}
function changer(a,statut,note,date,btn){btn.disabled=true;fdire("Enregistrement…");
  sb.rpc("acrb_achat_statut",{p_id:a.id,p_statut:statut,p_note:note||null,p_paye_le:date||null}).then(function(x){btn.disabled=false;
    if(x.error){fdire("Refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),1);return;}var n=x.data||{};for(var i=0;i<L.length;i++)if(L[i].id===a.id){L[i]=Object.assign({},L[i],n);a=L[i];}
    dessiner();rendreFiche(a);fdire("Enregistré : "+(ETAT[a.statut]||a.statut).toLowerCase()+".");
    Promise.all([lien(a.pdf_path),lien(a.xml_path)]).then(function(u){var pa=$("ah_lpdf"),xa=$("ah_lxml"),fr=$("ah_pdf");if(pa&&u[0]){pa.href=u[0];pa.classList.remove("off");pa.removeAttribute("aria-disabled");}if(xa&&u[1]){xa.href=u[1];xa.classList.remove("off");xa.removeAttribute("aria-disabled");}if(fr&&u[0]&&window.innerWidth>900)fr.src=u[0];});},
    function(e){btn.disabled=false;fdire("Refusé : "+(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e),1);});}
function clicFiche(e){if(e.target.closest("#ah_x")){fermer();return;}var b=e.target.closest("button[data-k]");if(!b)return;var a=trouve(OUV);if(!a)return;var k=b.dataset.k;
  if(k==="valider")changer(a,"validee",null,null,b);
  else if(k==="rouvrir")changer(a,"a_verifier",null,null,b);
  else if(k==="contester"){var z=$("ah_motif"),t=$("ah_mtxt");if(z.hidden){z.hidden=false;b.textContent="Confirmer la contestation";t.focus();return;}var m=t.value.trim();if(m.length<3){fdire("Indiquez le motif de la contestation (au moins 3 caractères).",1);t.focus();return;}changer(a,"contestee",m,null,b);}
  else if(k==="payee"){if(!TRESO)return;var d=($("ah_pdate")||{}).value||auj();if(d>auj()){fdire("La date de paiement ne peut pas être dans le futur.",1);return;}if(!confirme(b,"Confirmer : payée le "+fmt(d)+" ("+eur(a.montant_ttc,a.devise)+")"))return;changer(a,"payee",null,d,b);}
  else if(k==="annuler"){if(!TRESO)return;if(!confirme(b,"Confirmer l’annulation du paiement"))return;changer(a,"validee","paiement annulé",null,b);}}

/* ======================= journal des achats (CSV), aussi pour l'export comptable ======================= */
function cellule(v){v=v==null?"":String(v);return /[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function m2(n){return n==null||n===""?"":(Math.round((+n||0)*100)/100).toFixed(2).replace(".",",");}
function texteJournal(T){var t=[["Journal","Type","Numéro","Date de facture","Échéance","Fournisseur","N° de TVA","N° d'entreprise","Hors TVA","TVA","Total","Devise","État","Payée le","Communication","IBAN","Adresse Peppol","Identifiant Peppol"].join(";")];
  T.forEach(function(a){t.push(["ACH",nc(a)?"Note de crédit":"Facture",a.numero,fmt(a.date_facture),fmt(a.echeance),a.fournisseur_nom,a.fournisseur_tva,a.fournisseur_bce,m2(a.montant_htva),m2(a.tva),m2(a.montant_ttc),a.devise||"EUR",ETAT[a.statut]||a.statut,fmt(a.paye_le),a.communication,a.iban,a.fournisseur_peppol,a.recommand_id].map(cellule).join(";"));});return "﻿"+t.join("\r\n");}
function telecharger(blob,nom){var u=URL.createObjectURL(blob),x=document.createElement("a");x.href=u;x.download=nom;document.body.appendChild(x);x.click();setTimeout(function(){URL.revokeObjectURL(u);x.remove();},2000);}
function journal(b){if(!sb)return Promise.resolve({t:"Journal des achats Peppol : réservé au trésorier, à l’administrateur et au conseil.",bad:1});var pret=L.length||ABS?Promise.resolve():charger();
  return pret.then(function(){if(ABS)return {t:"Le module des achats Peppol n’est pas encore installé.",bad:1};
    var T=L.filter(function(a){var d=dateDe(a);return d&&d>=b.du&&d<=b.au;}).sort(function(x,y){return dateDe(x).localeCompare(dateDe(y))||String(x.numero||"").localeCompare(String(y.numero||""),"fr",{numeric:true});});
    if(!T.length)return {t:"Aucune facture d’achat reçue par Peppol sur cette période.",bad:1};
    telecharger(new Blob([texteJournal(T)],{type:"text/csv;charset=utf-8"}),"journal-achats-acrb-"+b.lib+".csv");return {t:"Journal des achats téléchargé : "+pl(T.length,"ligne")+" ("+eur(somme(T.filter(function(a){return a.statut!=="contestee";})))+" hors contestées)."};});}

window.ACHATS={init:function(s,o){sb=s;ROLES=(o&&o.roles)||window.MES_ROLES||[];poser();charger();},journal:journal,texteJournal:texteJournal,lireListe:function(){return L;}};
/* cadrans des achats (signalement 9 du 05/12) : chaque total ouvre les factures qu’il additionne */
(function(){if(!window.CADRANS)return;var va=function(){var z=document.getElementById("ah_list");if(z)CADRANS.vers(z);};
  ["a_verifier","validee"].forEach(function(o){CADRANS.sur("ah_o_"+o,function(){E.onglet=o;E.per=null;dessiner();va();});});
  ["mois","an"].forEach(function(p){CADRANS.sur("ah_p_"+p,function(){E.per=E.per===p?null:p;dessiner();va();});});})();
})();

