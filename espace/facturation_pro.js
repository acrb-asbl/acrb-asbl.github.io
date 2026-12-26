/* Facturation « niveau professionnel » de Gestion de l'ACRB (demande 110, Karim, 05/12/2026).
   Modèle : Stripe Invoicing, Pennylane, Billit — trois chiffres en tête, une liste qui se filtre d'un toucher,
   une fiche par facture avec toute son histoire, des relances qu'on voit partir.
   Cinq rubriques du menu « Finances » :
     #/finances/tableau-de-bord   tuiles cliquables, retards par ancienneté, encaissements par mois (barres SVG maison)
     #/finances/factures          onglets d'état à compteur, recherche, tri, sélection multiple ; une carte par facture sur téléphone
     #/finances/clients           clients facturés avec leur solde (calculé depuis la liste, sans nouvelle table)
     #/finances/relances          ce qui peut partir, ce qui est parti (acrb_factures_relances, acrb_facture_rappeler)
     #/finances/reglages-facturation  numérotation en lecture, reprise de l'historique (Odoo, fichier)
   La fiche s'ouvre en panneau (adresse #/finances/factures/<id>) : aperçu, client, lignes, frise datée (acrb_facture_historique),
   actions Paiement reçu · Envoyer · Rappeler · Note de crédit · PDF · Peppol (window.FACTURIER).
   Droits : la base décide (acrb_tresorier_ok). L'écran ne montre les gestes d'argent qu'au trésorier (body.treso) ; les autres lisent.
   Tout se calcule dans le navigateur à partir de la liste déjà chargée (acrb_factures_liste) : aucune requête de plus pour les chiffres.
   Lot 2 (bce/facturation_lot2.js) : fiche client, articles, relances automatiques, export comptable ; ici, le bouton « Fiche du client »
   de la rubrique Clients et le PDF dans l'autre langue (français / néerlandais) depuis la fiche d'une facture.
   Expose window.FACTPRO = { init(sb, ctx), donnees(FS), ouvrir(id), etat(), liste() }. */
(function(){
var sb=null,X={},FS=[],REL=null,HIST={},OUV=null,PRET={};
var E={onglet:"",an:"",q:"",tri:"recent",extra:null,sel:{}};
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var EURF=null;try{EURF=new Intl.NumberFormat("fr-BE",{style:"currency",currency:"EUR"});}catch(e){}
function eur(n){n=Math.round((+n||0)*100)/100;return EURF?EURF.format(n):n.toFixed(2).replace(".",",")+" €";}
function eur0(n){n=Math.round(+n||0);try{return new Intl.NumberFormat("fr-BE",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);}catch(e){return n+" €";}}
function anPaye(f){return String(f.paye_le||f.date_emission||"").slice(0,4);}
function fmt(d){return d?String(d).slice(0,10).split("-").reverse().join("/"):"";}
function fmtH(d){if(!d)return "";var t=new Date(d);if(isNaN(t))return fmt(d);var h=t.getHours(),m=t.getMinutes(),j=String(t.getDate()).padStart(2,"0")+"/"+String(t.getMonth()+1).padStart(2,"0")+"/"+t.getFullYear();return (h||m)&&String(d).length>10?j+" à "+h+" h "+String(m).padStart(2,"0"):j;}
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");}
function auj(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function treso(){return document.body.classList.contains("treso");}
function nc(f){return f.type==="note_credit"||+f.montant<0;}
function envoyee(f){return !!(f.envoyee_le||+f.rappels>0||f.ref_externe||(f.source&&f.source!=="acrb"));}
function reste(f){return Math.round((+f.montant-(+f.credite||0))*100)/100;}
function ouverte(f){return !nc(f)&&(f.statut==="ouverte"||f.statut==="en_retard");}
function retard(f){return !nc(f)&&f.statut==="en_retard";}
/* demande du 26/12/2026 (Karim : « facture sans n° de TVA, non adressée au client ») : une pièce dont le client n'a ni adresse complète ni n° d'entreprise
   est « incomplète » ; seule la fiche client (registre des membres) se complète, jamais la pièce (une facture émise ne se modifie pas). */
function manq(f){var c=f.client||{},m=window.FACTODOO&&window.FACTODOO.manques?window.FACTODOO.manques(c):{adresse:!((c.rue||c.adresse)&&(c.cp||c.commune)),bce:!/^\d{9,10}$/.test(String(c.bce||c.tva||"").replace(/\D/g,""))};
  return {adresse:m.adresse,bce:m.bce,incomplete:(m.adresse||m.bce)&&f.statut!=="annulee"};}
function manqTxt(m){return [m.adresse?"adresse":"",m.bce?"n° d’entreprise":""].filter(Boolean).join(" et ");}
function jours(f){if(!f.echeance)return 0;return Math.max(0,Math.round((new Date(auj())-new Date(String(f.echeance).slice(0,10)))/864e5));}
function pl(n,s,p){return n+" "+(n>1?(p||s+"s"):s);}
function trouve(id){return FS.filter(function(f){return String(f.id)===String(id);})[0];}
function etatTxt(f){if(nc(f))return f.statut==="payee"?(f.mode_paiement==="imputation"?"Imputée sur la facture":"Remboursée le "+fmt(f.paye_le)):"À rembourser";
  return f.statut==="payee"?(f.paye_le?"Payée le "+fmt(f.paye_le):"Payée"):f.statut==="en_retard"?"En retard":f.statut==="annulee"?(+f.credite>0?"Annulée par note de crédit":"Annulée"):"Ouverte · échéance "+fmt(f.echeance);}
function pastille(f){var c,t;if(nc(f)){c=f.statut==="ouverte"?"warn":"ok";t=f.statut==="ouverte"?"À rembourser":f.mode_paiement==="imputation"?"Imputée":"Remboursée";}
  else if(f.statut==="payee"){c="ok";t="Payée";}else if(f.statut==="en_retard"){c="out";t="En retard · "+jours(f)+" j";}else if(f.statut==="annulee"){c="mut";t="Annulée";}else{c="info";t="À encaisser";}
  return '<span class="fp_pa fp_'+c+'">'+esc(t)+'</span>';}
/* message commun : bandeau de la liste et, si elle est ouverte, bandeau de la fiche */
function dire(ok,t){[$("fac_msg"),$("fp_fmsg")].forEach(function(m){if(!m)return;m.className=(m.id==="fac_msg"?"fa_ok":"fp_msg")+(ok?"":" bad");m.textContent=t?(ok?"✓ ":"✗ ")+t:"";});}
function absent(e){var m=String(e&&(e.message||e.code)||e||"");return /PGRST202|Could not find the function|does not exist|schema cache/i.test(m);}

var CSS=
'.fp_tu_g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:6px 0 18px}'+
'.fp_tu{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;background:#fff;border:1px solid var(--line);border-top:4px solid var(--navy);padding:14px 16px;cursor:pointer;font:inherit;color:inherit;min-height:112px;min-width:0}'+
'.fp_tu:hover,.fp_tu:focus-visible{box-shadow:0 6px 16px rgba(20,35,60,.12);outline:none}.fp_tu:focus-visible{outline:3px solid var(--navy);outline-offset:2px}'+
'.fp_tu span{font:700 13px "Libre Franklin",Arial,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}.fp_tu b{font:800 26px/1.1 "Libre Franklin",Arial,sans-serif;color:var(--navy);overflow-wrap:anywhere}.fp_tu small{font-size:13.5px;color:var(--muted)}'+
'.fp_tu.ok{border-top-color:var(--green)}.fp_tu.out{border-top-color:var(--brick)}.fp_tu.out b{color:var(--brick)}.fp_tu.warn{border-top-color:#c98a00}'+
'.fp_bl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:16px}.fp_bx{background:#fff;border:1px solid var(--line);padding:14px 16px;min-width:0}.fp_bx h3{margin:0 0 10px;font:800 15px "Libre Franklin",Arial,sans-serif;color:var(--navy)}'+
'.fp_age{display:grid;gap:8px}.fp_age button{display:grid;grid-template-columns:130px minmax(0,1fr) auto;gap:10px;align-items:center;background:none;border:0;padding:6px 0;cursor:pointer;font:inherit;color:inherit;text-align:left;min-height:40px}'+
'.fp_age i{display:block;height:14px;background:#f0f2f6;position:relative}.fp_age i em{position:absolute;inset:0 auto 0 0;background:var(--brick)}.fp_age b{font:800 14px "Libre Franklin",Arial,sans-serif;white-space:nowrap}.fp_age small{display:block;font-size:13px;color:var(--muted)}'+
'.fp_ch svg{display:block;width:100%;height:auto}.fp_ch .vide{color:var(--muted);font-size:14.5px}.fp_chh{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}.fp_chh h3{margin:0}'+
'.fp_chh select{padding:6px 8px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff;min-height:36px}'+
'.fp_top{display:grid;gap:4px;margin-top:6px}.fp_top button{display:flex;justify-content:space-between;gap:10px;background:none;border:0;border-top:1px solid #eef0f4;padding:9px 0;cursor:pointer;font:inherit;color:inherit;text-align:left;min-height:40px}.fp_top button span{min-width:0;overflow-wrap:anywhere}.fp_top b{white-space:nowrap}'+
'.fp_hd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}.fp_hd h2{margin:0}.fp_new{white-space:nowrap}'+
'.fp_tabs{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 10px}.fp_tabs button{display:flex;align-items:center;gap:6px;min-height:40px;padding:0 12px;border:1px solid #c6ccd6;background:#fff;color:#222;font:600 14.5px "Source Sans 3",sans-serif;cursor:pointer;white-space:nowrap}'+
'.fp_tabs button[aria-selected=true]{background:var(--navy);border-color:var(--navy);color:#fff}.fp_tabs .n{display:inline-block;min-width:22px;padding:0 6px;border-radius:11px;background:#eef0f4;color:var(--navy);font:700 12.5px/20px "Libre Franklin",Arial,sans-serif;text-align:center}.fp_tabs button[aria-selected=true] .n{background:#fff}'+
'.fp_tabs button.out .n{background:#fbe9e6;color:var(--brick)}'+
'.fp_bar{display:grid;grid-template-columns:minmax(0,1fr) 170px 210px auto;gap:8px;align-items:center}.fp_bar input,.fp_bar select{padding:9px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff;min-width:0;width:100%;box-sizing:border-box;min-height:42px}'+
'.fp_chip{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}.fp_chip button{display:flex;align-items:center;gap:8px;min-height:34px;padding:0 10px;border:1px solid var(--navy);background:#eef2f8;color:var(--navy);font:600 14px "Source Sans 3",sans-serif;cursor:pointer}'+
'.fp_lot{position:sticky;bottom:0;z-index:20;box-shadow:0 -4px 14px rgba(20,35,60,.18);display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:var(--navy);color:#fff;padding:10px 12px;margin:10px 0 0}.fp_lot[hidden]{display:none}.fp_lot b{font:700 15px "Libre Franklin",Arial,sans-serif;margin-right:auto}'+
'.fp_lot button{min-height:38px;padding:0 12px;border:1px solid #fff;background:transparent;color:#fff;font:700 13.5px "Libre Franklin",Arial,sans-serif;cursor:pointer}.fp_lot button.p{background:#fff;color:var(--navy)}'+
'.fp_lh,.fp_r{display:grid;grid-template-columns:40px minmax(0,1fr) 150px 110px 150px 236px;gap:10px;align-items:center}'+
'body:not(.treso) .fp_lh,body:not(.treso) .fp_r{grid-template-columns:minmax(0,1fr) 150px 110px 150px 90px}'+
'.fp_lh{padding:10px 0 8px;border-bottom:2px solid var(--navy);margin-top:10px}.fp_lh button{background:none;border:0;padding:0;font:700 12.5px "Libre Franklin",Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);cursor:pointer;text-align:left;min-height:32px}'+
'.fp_lhd{display:flex;flex-direction:column;align-items:flex-start;gap:0}.fp_lhs{font:700 12.5px "Libre Franklin",Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}.fp_lh button.r{justify-self:end}'+
'.fp_lh button[data-sort=ascending]::after{content:" ↑"}.fp_lh button[data-sort=descending]::after{content:" ↓"}.fp_lh .r{text-align:right}'+
'.fp_ck{display:flex;align-items:center;justify-content:center;min-width:36px;min-height:36px;cursor:pointer}.fp_ck input{width:20px;height:20px;cursor:pointer;margin:0}'+
'.carow.fp_r{padding:10px 0;cursor:pointer}.carow.fp_r:hover{background:#fafbfc}.carow.fp_r.sel{background:#eef2f8}'+
'.fp_id{min-width:0}.fp_id b{display:block;font:800 15.5px "Libre Franklin",Arial,sans-serif;color:var(--navy);overflow-wrap:anywhere}.fp_id span{display:block;font-size:14px;color:#222;overflow-wrap:anywhere}.fp_id small{display:block;font-size:13px;color:var(--muted);overflow-wrap:anywhere}'+
'.fp_dt{font-size:13.5px;color:var(--muted);line-height:1.35}.fp_dt span{display:block}.fp_mt{font:800 16px "Libre Franklin",Arial,sans-serif;text-align:right;white-space:nowrap}.fp_mt.neg{color:var(--brick)}'+
'.fp_pa{display:inline-block;font:700 12px "Libre Franklin",Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase;padding:4px 8px;border-radius:12px;white-space:nowrap}'+
'.fp_ok{background:#e4f3ea;color:var(--green)}.fp_out{background:#fbe9e6;color:var(--brick)}.fp_warn{background:#fff3d6;color:#8a5a00}.fp_info{background:#e8eef8;color:var(--navy)}.fp_mut{background:#f0f2f6;color:var(--muted);text-decoration:line-through}'+
'.fp_act{display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap}.fp_act button,.fp_pan .fp_ac button,.fp_rel button,.fp_cli button.o{font:700 13px "Libre Franklin",Arial,sans-serif;padding:0 12px;min-height:36px;border:1px solid var(--navy);background:#fff;color:var(--navy);cursor:pointer;line-height:1.15}'+
'.fp_act button.p,.fp_pan .fp_ac button.p,.fp_rel button.p{background:var(--navy);color:#fff}.fp_act button.go,.fp_pan .fp_ac button.go{background:var(--green);border-color:var(--green);color:#fff}.fp_pan .fp_ac button.d{border-color:var(--brick);color:var(--brick)}'+
'.fp_vide{padding:22px 0;color:var(--muted);font-size:15px}'+
/* panneau de la fiche */
'.fp_ov{position:fixed;inset:0;background:rgba(20,35,60,.35);z-index:80}.fp_ov[hidden],.fp_pan[hidden]{display:none}'+
'.fp_pan{position:fixed;top:0;right:0;bottom:0;width:min(620px,100vw);background:#fff;z-index:81;box-shadow:-8px 0 30px rgba(20,35,60,.2);display:flex;flex-direction:column}'+
'.fp_ph{display:flex;align-items:flex-start;gap:12px;padding:16px 18px 12px;border-bottom:1px solid var(--line);border-top:4px solid var(--navy)}.fp_ph>div{flex:1 1 auto;min-width:0}'+
'.fp_ph h3{margin:0;font:800 19px "Libre Franklin",Arial,sans-serif;color:var(--navy);overflow-wrap:anywhere}.fp_ph p{margin:4px 0 0;font-size:14.5px;color:#222;overflow-wrap:anywhere}.fp_ph .fp_big{font:800 24px "Libre Franklin",Arial,sans-serif;margin-top:6px}'+
'.fp_x{flex:0 0 auto;width:44px;height:44px;border:1px solid #c6ccd6;background:#fff;font-size:22px;cursor:pointer;line-height:1}'+
'.fp_pb{flex:1 1 auto;overflow-y:auto;padding:14px 18px 28px}.fp_ac{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.fp_msg{font-size:14px;font-weight:600;min-height:0;margin:4px 0 8px;color:var(--green)}.fp_msg.bad{color:var(--brick)}'+
'.fp_sec{margin:16px 0 0}.fp_sec h4{margin:0 0 8px;font:800 13px "Libre Franklin",Arial,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}'+
'.fp_apc{border:1px solid var(--line);padding:14px;background:#fcfcfd}.fp_kv{margin:0;display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;font-size:14px}.fp_kv dt{color:var(--muted)}.fp_kv dd{margin:0;overflow-wrap:anywhere}'+
'.fp_li{width:100%;border-collapse:collapse;margin-top:12px;font-size:14px}.fp_li th{font:700 12px "Libre Franklin",Arial,sans-serif;color:var(--muted);text-align:left;border-bottom:1px solid var(--line);padding:6px 4px}.fp_li td{padding:7px 4px;border-bottom:1px solid #eef0f4;vertical-align:top;overflow-wrap:anywhere}'+
'.fp_li .r{text-align:right;white-space:nowrap}.fp_tot{text-align:right;font:800 17px "Libre Franklin",Arial,sans-serif;margin-top:10px}.fp_mtva{font-size:13px;color:var(--muted);text-align:right}'+
'.fp_fr{list-style:none;margin:0;padding:0 0 0 6px}.fp_fr li{position:relative;padding:0 0 14px 22px;border-left:2px solid var(--line)}.fp_fr li:last-child{border-left-color:transparent}'+
'.fp_fr li::before{content:"";position:absolute;left:-7px;top:3px;width:12px;height:12px;border-radius:50%;background:var(--navy);border:2px solid #fff}'+
'.fp_fr li.ok::before{background:var(--green)}.fp_fr li.out::before{background:var(--brick)}.fp_fr li.warn::before{background:#c98a00}.fp_fr li.fut::before{background:#fff;border-color:#9aa3b2}'+
'.fp_fr time{display:block;font:700 13px "Libre Franklin",Arial,sans-serif;color:var(--muted)}.fp_fr span{display:block;font-size:14.5px;overflow-wrap:anywhere}.fp_fr button{margin-top:4px;font:700 13px "Libre Franklin",Arial,sans-serif;padding:0 10px;min-height:34px;border:1px solid var(--navy);background:#fff;color:var(--navy);cursor:pointer}'+
'.fp_note{font-size:13px;color:var(--muted);margin-top:6px}.fp_form .caadd{margin-top:8px}html.fp_lock,html.fp_lock body{overflow:hidden}'+
/* clients, relances, réglages */
'.fp_cb{display:flex;flex-direction:column;gap:6px;align-items:stretch}.fp_cli .fp_cr,.fp_clh{display:grid;grid-template-columns:minmax(0,1.6fr) 80px 130px 130px 140px auto;gap:10px;align-items:center}.fp_clh{font:700 12.5px "Libre Franklin",Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);border-bottom:2px solid var(--navy);padding:8px 0}'+
'.fp_inc{display:inline-block;margin-top:4px;padding:2px 8px;border:1px solid #b7791f;border-radius:3px;background:#fff7e6;color:#7a4d00;font:700 12.5px "Libre Franklin",Arial,sans-serif;min-height:34px;cursor:pointer;text-align:left;overflow-wrap:anywhere}.fp_inc:hover,.fp_inc:focus-visible{background:#ffe9bd}.fp_cmpl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.fp_cmpl button{font:700 13px "Libre Franklin",Arial,sans-serif;min-height:36px;padding:0 12px;border:1px solid var(--navy);background:#fff;color:var(--navy);cursor:pointer}.fp_cmpl button[aria-pressed=true]{background:var(--navy);color:#fff}.fp_vm{color:#7a4d00;font-style:italic}'+
'.fp_cr{padding:10px 0;border-bottom:1px solid var(--line)}.fp_cr .r,.fp_clh .r{text-align:right}.fp_cr b{display:block;font:800 15px "Libre Franklin",Arial,sans-serif;color:var(--navy);overflow-wrap:anywhere}.fp_cr small{display:block;color:var(--muted);font-size:13px;overflow-wrap:anywhere}.fp_cr .du{font:800 15px "Libre Franklin",Arial,sans-serif}.fp_cr .du.out{color:var(--brick)}'+
'.fp_q{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #c6ccd6;font:16px "Source Sans 3",sans-serif;margin:6px 0 4px;min-height:44px}'+
'.fp_rel h3{margin:18px 0 6px;font:800 15px "Libre Franklin",Arial,sans-serif;color:var(--navy)}.fp_rr{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}'+
'.fp_rr b{display:block;font:800 15px "Libre Franklin",Arial,sans-serif;overflow-wrap:anywhere}.fp_rr small{display:block;color:var(--muted);font-size:13.5px;overflow-wrap:anywhere}.fp_rr .fp_mt{font-size:15px}'+
'.fp_num{display:grid;gap:8px}.fp_num div{border:1px solid var(--line);border-left:4px solid var(--navy);padding:10px 12px;background:#fff;font-size:14.5px}.fp_num div.out{border-left-color:var(--brick)}.fp_num b{font:800 15px "Libre Franklin",Arial,sans-serif}'+
'#bulk .chk{min-height:42px}#c_frel .ev summary{padding:6px 0;min-height:24px}'+
'details.fp_d{margin-top:14px;border:1px solid var(--line);background:#fff}details.fp_d>summary{cursor:pointer;padding:12px 14px;font:700 15px "Libre Franklin",Arial,sans-serif;color:var(--navy);min-height:24px}details.fp_d>div{padding:0 14px 14px}'+
'@media(max-width:1100px){.fp_tu_g{grid-template-columns:repeat(2,minmax(0,1fr))}.fp_bl{grid-template-columns:minmax(0,1fr)}}'+
'@media(max-width:900px){.fp_lh{display:none}.fp_bar{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.fp_bar input[type=search]{grid-column:1/-1}'+
' .carow.fp_r,body:not(.treso) .carow.fp_r{grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"ck id id" "ck mt pa" "ck dt dt" "ac ac ac";gap:6px 10px;border:1px solid var(--line);border-left:4px solid var(--navy);background:#fff;padding:10px 12px;margin:8px 0}'+
' body:not(.treso) .carow.fp_r{grid-template-areas:"id id id" "mt mt pa" "dt dt dt" "ac ac ac"}.carow.fp_r .fp_mt{text-align:left;font-size:18px}.fp_dt span{display:inline}.fp_dt span+span::before{content:" · "}'+
' .carow.fp_r .fp_ck{grid-area:ck;align-self:start}.carow.fp_r .fp_id{grid-area:id}.carow.fp_r .fp_mt{grid-area:mt}.carow.fp_r .fp_dt{grid-area:dt}.carow.fp_r .fp_st{grid-area:pa;justify-self:end}.carow.fp_r .fp_act{grid-area:ac;justify-content:flex-start}'+
' .carow.fp_r .fp_act button{flex:1 1 auto;min-height:42px}.fp_cli .fp_clh{display:none}.fp_cli .fp_cr{grid-template-columns:minmax(0,1fr) auto;gap:4px 10px}.fp_cli .fp_cr>*:nth-child(2),.fp_cli .fp_cr>*:nth-child(3),.fp_cli .fp_cr>*:nth-child(4){display:none}.fp_cli .fp_cr>button,.fp_cli .fp_cr>.fp_cb{grid-column:1/-1;min-height:40px}.fp_cli .fp_cb{flex-direction:row;flex-wrap:wrap}.fp_cli .fp_cb button{flex:1 1 auto;min-height:40px}'+
' .fp_rr{grid-template-columns:minmax(0,1fr) auto}.fp_rr .fp_rb{grid-column:1/-1;display:flex;gap:6px}.fp_rr .fp_rb button{flex:1 1 auto;min-height:42px}}'+
'@media(max-width:560px){.fp_tu_g{gap:8px}.fp_tu{padding:12px;min-height:100px}.fp_tu b{font-size:21px}.fp_age button{grid-template-columns:96px minmax(0,1fr) auto}.fp_pan{width:100vw}.fp_ph{padding:12px 14px 10px}.fp_pb{padding:12px 14px 24px}'+
' .fp_pan .fp_ac button{flex:1 1 calc(50% - 6px);min-height:42px}.fp_lot b{flex:1 1 100%}.fp_lot button{flex:1 1 calc(50% - 8px)}.fp_bar{grid-template-columns:minmax(0,1fr)}.fp_bar>*{grid-column:1/-1}}';

/* ---------- filtres et compteurs ---------- */
var ONGLETS=[["","Toutes","Toutes les pièces, factures et notes de crédit."],["a_encaisser","À encaisser","Factures ouvertes, en retard ou non : l’argent encore attendu."],["en_retard","En retard","Factures dont l’échéance est passée sans paiement."],["payee","Payées","Factures payées."],["nc","Notes de crédit","Notes de crédit : à rembourser, remboursées ou imputées."]];
function okOnglet(f,v){if(!v)return true;if(v==="nc")return nc(f);if(nc(f))return false;if(v==="a_encaisser")return ouverte(f);if(v==="en_retard")return retard(f);return f.statut===v;}
function base(){var a=E.an,t=norm(E.q.trim());return FS.filter(function(f){return (!a||String(f.date_emission||"").slice(0,4)===a)&&(!E.extra||E.extra.fn(f))&&(!t||norm([f.nom,f.numero,f.objet,f.email,f.avoir_de_numero,f.communication].join(" ")).indexOf(t)>=0);});}
var TRIS={recent:["Plus récentes d’abord",function(a,b){return String(b.date_emission||"").localeCompare(String(a.date_emission||""))||b.id-a.id;}],
  ancien:["Plus anciennes d’abord",function(a,b){return String(a.date_emission||"").localeCompare(String(b.date_emission||""))||a.id-b.id;}],
  montant:["Montant, du plus grand",function(a,b){return Math.abs(+b.montant)-Math.abs(+a.montant);}],
  montant_asc:["Montant, du plus petit",function(a,b){return Math.abs(+a.montant)-Math.abs(+b.montant);}],
  echeance:["Échéance la plus proche",function(a,b){return String(a.echeance||"9999").localeCompare(String(b.echeance||"9999"));}],
  echeance_desc:["Échéance la plus lointaine",function(a,b){return String(b.echeance||"").localeCompare(String(a.echeance||""));}],
  client:["Client, de A à Z",function(a,b){return norm(a.nom).localeCompare(norm(b.nom));}],
  client_desc:["Client, de Z à A",function(a,b){return norm(b.nom).localeCompare(norm(a.nom));}],
  numero:["Numéro, croissant",function(a,b){return String(a.numero||"").localeCompare(String(b.numero||""),"fr",{numeric:true});}],
  numero_desc:["Numéro, décroissant",function(a,b){return String(b.numero||"").localeCompare(String(a.numero||""),"fr",{numeric:true});}]};
/* colonnes triables : [premier tri, tri inverse, sens affiché du premier, sens affiché du second] */
var COL={client:["client","client_desc","ascending","descending"],recent:["recent","ancien","descending","ascending"],echeance:["echeance","echeance_desc","ascending","descending"],montant:["montant","montant_asc","descending","ascending"]};
function vus(){return base().filter(function(f){return okOnglet(f,E.onglet);}).sort(TRIS[E.tri]?TRIS[E.tri][1]:TRIS.recent[1]);}
function selIds(){return Object.keys(E.sel).filter(function(k){return E.sel[k]&&trouve(k);});}

/* ---------- squelette des écrans (posé une fois) ---------- */
function poser(){
  if(!$("fp_style")){var st=document.createElement("style");st.id="fp_style";st.textContent=CSS;document.head.appendChild(st);}
  var b=$("fp_barre");if(b&&!b.dataset.ok){b.dataset.ok="1";
    b.innerHTML='<div class="fp_tabs" id="fp_tabs" role="tablist" aria-label="État des pièces"></div>'+
      '<div class="fp_bar"><input id="ff_q" type="search" placeholder="Rechercher un client, un numéro, un objet" aria-label="Rechercher" data-aide="Tapez une partie du nom du client, du numéro, de l’objet ou de la communication : la liste se filtre en direct, sans accents.">'+
      '<select id="ff_an" aria-label="Année d’émission" data-aide="Montre seulement les pièces émises cette année-là."><option value="">Toutes les années</option></select>'+
      '<select id="ff_tri" aria-label="Trier" data-aide="Change l’ordre de la liste : date, montant, échéance, client ou numéro.">'+Object.keys(TRIS).map(function(k){return '<option value="'+k+'">'+esc(TRIS[k][0])+'</option>';}).join("")+'</select>'+
      '<button class="btn o" type="button" id="ff_csv" data-aide="Télécharge la liste affichée (onglet, année et recherche choisis) en fichier CSV, à ouvrir dans Excel ou à remettre au comptable. Montants au format belge.">Exporter (CSV)</button></div>'+
      '<div class="fp_chip" id="fp_chip"></div>'+
      '<div class="fp_lot tx" id="fp_lot" hidden role="region" aria-label="Actions sur la sélection"></div>'+
      '<div class="fp_lh" id="fp_lh"></div>';
    $("ff_q").oninput=function(){E.q=this.value;dessinerListe();};$("ff_an").onchange=function(){E.an=this.value;dessinerListe();};$("ff_tri").onchange=function(){E.tri=this.value;dessinerListe();};$("ff_csv").onclick=function(){csv(vus(),(E.an||"toutes-annees")+(E.onglet?"-"+E.onglet:""));};
    $("fp_tabs").onclick=function(e){var t=e.target.closest("button[data-o]");if(!t)return;E.onglet=t.dataset.o;dessinerListe();};
    $("fp_chip").onclick=function(e){if(e.target.closest("button")){E.extra=null;dessinerListe();}};
    $("fp_lh").onclick=function(e){var t=e.target.closest("button[data-tri]");if(t){var c2=COL[t.dataset.tri];E.tri=E.tri===c2[0]?c2[1]:c2[0];$("ff_tri").value=E.tri;dessinerListe();return;}
      var c=e.target.closest("input[data-tout]");if(c){vus().forEach(function(f){E.sel[f.id]=c.checked;});dessinerListe();}};
    $("fp_lot").onclick=function(e){var t=e.target.closest("button[data-lot]");if(t)lot(t.dataset.lot,t);};}
  var l=$("faclist");if(l&&!l.dataset.fp){l.dataset.fp="1";l.addEventListener("click",clicListe);l.addEventListener("change",function(e){var c=e.target.closest("input[data-ck]");if(c){E.sel[c.dataset.ck]=c.checked;c.closest(".carow").classList.toggle("sel",c.checked);majLot();}});
    l.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("fp_id")){e.preventDefault();ouvrir(e.target.closest(".carow").dataset.id);}});}
  var tb=$("fp_tb");if(tb&&!tb.dataset.fp){tb.dataset.fp="1";tb.addEventListener("click",clicTableau);tb.addEventListener("change",function(e){if(e.target.id==="fp_chan"){E.chAn=e.target.value;dessinerTableau();}});
    var rt;window.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){if(FS.length)dessinerGraphe();},150);});}
  var cl=$("fp_cli");if(cl&&!cl.dataset.fp){cl.dataset.fp="1";cl.innerHTML='<input class="fp_q" id="fp_cq" type="search" placeholder="Rechercher un client" aria-label="Rechercher un client" data-aide="Tapez une partie du nom ou de l’adresse de courriel du client."><div id="fp_cl"></div>';
    $("fp_cq").oninput=dessinerClients;cl.addEventListener("click",function(e){var cm=e.target.closest("button[data-cmpl]");if(cm){if(cm.dataset.cmpl==="csv")csvClients();else{E.cmpl=!E.cmpl;dessinerClients();}return;}
      var fc=e.target.closest("button[data-fcomp]");if(fc){var cx=clients().filter(function(c){return c.cle===fc.dataset.fcomp;})[0];if(cx){var pf=FS.filter(function(f){return cleCl(f)===cx.cle;})[0];if(pf)completer(pf);}return;}
      var t=e.target.closest("button[data-cli]");if(t){E.q=t.dataset.cli;E.onglet="";E.extra=null;var q=$("ff_q");if(q)q.value=E.q;aller("#/finances/factures");dessinerListe();}});}
  var rl=$("fp_rel");if(rl&&!rl.dataset.fp){rl.dataset.fp="1";rl.addEventListener("click",clicRelances);}
  if(!$("fp_pan")){var ov=document.createElement("div");ov.className="fp_ov";ov.id="fp_ov";ov.hidden=true;ov.onclick=fermer;document.body.appendChild(ov);
    var p=document.createElement("aside");p.className="fp_pan";p.id="fp_pan";p.hidden=true;p.setAttribute("role","dialog");p.setAttribute("aria-modal","true");p.setAttribute("aria-labelledby","fp_pt");document.body.appendChild(p);
    p.addEventListener("click",clicFiche);document.addEventListener("keydown",function(e){if(e.key==="Escape"&&OUV)fermer();});
    window.addEventListener("hashchange",suivreAdresse);window.addEventListener("popstate",suivreAdresse);}
  var bk=$("bk_rappel");if(bk&&!bk.dataset.fp){bk.dataset.fp="1";bk.onclick=rappelerTous;}
}
function aller(h){if(location.hash===h){if(window.ESPNAV)ESPNAV.rendre();return;}try{history.pushState(null,"",location.pathname+location.search+h);}catch(e){location.hash=h;return;}if(window.ESPNAV)ESPNAV.rendre();suivreAdresse();var bar=document.querySelector(".nv");if(bar){var top=bar.getBoundingClientRect().top+window.pageYOffset-8;if(window.pageYOffset>top)window.scrollTo(0,top);}}
function suivreAdresse(){var m=/^#\/finances\/factures\/(\d+)/.exec(location.hash);if(m){if(String(OUV)!==m[1]&&trouve(m[1]))montrer(m[1]);}else if(OUV)fermer(true);}

/* ---------- tableau de bord ---------- */
function chiffres(){var an=String(new Date().getFullYear()),r={enc:0,encN:0,encSD:0,ouv:0,ouvN:0,ret:0,retN:0,rmb:0,rmbN:0,age:AGES.map(function(){return [0,0];}),an:an,plus:null};
  FS.forEach(function(f){if(nc(f)){if(f.statut==="ouverte"){r.rmb+=-(+f.montant);r.rmbN++;}return;}
    if(f.statut==="payee"&&anPaye(f)===an){r.enc+=+f.montant;r.encN++;if(!f.paye_le)r.encSD++;}
    if(ouverte(f)){var v=reste(f);r.ouv+=v;r.ouvN++;if(retard(f)){r.ret+=v;r.retN++;var j=jours(f),i=0;while(i<AGES.length-1&&j>AGES[i][2])i++;r.age[i][0]+=v;r.age[i][1]++;if(!r.plus||j>jours(r.plus))r.plus=f;}}});return r;}
var AGES=[["0 à 30 jours",0,30],["31 à 60 jours",31,60],["61 à 90 jours",61,90],["91 à 180 jours",91,180],["181 à 365 jours",181,365],["Plus d’un an",366,1e9]];
/* Retards par ancienneté : les tranches sans facture sont regroupées sur une ligne (« Moins de 61 jours : 0 »), seules les tranches utiles ont une barre. */
function tranches(c,mx){var h="",i=0,deb=0,vides=[];while(i<AGES.length&&!c.age[i][1])i++;
  if(i===AGES.length)return '<p class="vide">Aucune facture en retard.</p>';
  if(i>0)h+='<p class="fp_note">Moins de '+AGES[i][1]+' jours : 0 facture</p>';
  for(;i<AGES.length;i++){var v=c.age[i],a=AGES[i];if(!v[1]){vides.push(a[0]);continue;}
    h+='<button type="button" data-age="'+i+'" data-aide="Ouvre la liste des factures en retard de '+esc(a[0].toLowerCase())+'."><span>'+esc(a[0])+'<small>'+pl(v[1],"facture")+'</small></span><i><em style="width:'+(v[0]/mx*100).toFixed(1)+'%"></em></i><b>'+esc(eur(v[0]))+'</b></button>';}
  if(vides.length)h+='<p class="fp_note">Aucune facture : '+esc(vides.join(", ").toLowerCase())+'</p>';return h;}
function dessinerTableau(){var tb=$("fp_tb");if(!tb)return;var c=chiffres(),toutes=c.retN>0&&c.retN===c.ouvN&&Math.abs(c.ret-c.ouv)<0.005,mx=Math.max.apply(null,c.age.map(function(a){return a[0];}).concat([1]));
  var tu=function(go,cl,lib,val,sous,aide){return '<button type="button" class="fp_tu '+cl+'" data-go="'+go+'" data-aide="'+esc(aide)+'"><span>'+esc(lib)+'</span><b>'+esc(val)+'</b><small>'+esc(sous)+'</small></button>';};
  var surv=FS.filter(retard).sort(function(a,b){return reste(b)-reste(a);}).slice(0,5);
  var ans=[];FS.forEach(function(f){var y=anPaye(f);if(y&&!nc(f)&&f.statut==="payee"&&ans.indexOf(y)<0)ans.push(y);});if(ans.indexOf(c.an)<0)ans.push(c.an);ans.sort().reverse();if(!E.chAn||ans.indexOf(E.chAn)<0)E.chAn=c.an;
  tb.innerHTML='<div class="fp_tu_g">'+
    (c.encSD?tu("encaisse","ok","Factures "+c.an+" payées",eur(c.enc),pl(c.encN,"facture payée","factures payées")+" · date de paiement à compléter pour "+c.encSD,"Ouvre la liste des factures payées en "+c.an+". Les dates de paiement ne sont pas encore reprises (Odoo) : ces factures comptent dans leur année d’émission, ce n’est donc pas encore un encaissé par date.")
      :tu("encaisse","ok","Encaissé en "+c.an,eur(c.enc),pl(c.encN,"facture payée","factures payées"),"Ouvre la liste des factures payées en "+c.an+"."))+
    (toutes?tu("en_retard","out","À encaisser, toutes échues",eur(c.ouv),pl(c.ouvN,"facture","factures")+", "+(c.ouvN>1?"toutes échues":"échue"),"Ouvre la liste des factures encore attendues : toutes ont dépassé leur échéance.")+
      (c.plus?'<button type="button" class="fp_tu out" data-ouv="'+c.plus.id+'" data-aide="Ouvre la fiche de la facture échue depuis le plus longtemps, '+esc(c.plus.numero)+'."><span>Plus ancien retard</span><b>'+jours(c.plus)+' jours</b><small>'+esc(c.plus.numero+" · "+(c.plus.nom||""))+'</small></button>':"")
     :tu("a_encaisser","","À encaisser",eur(c.ouv),pl(c.ouvN,"facture ouverte","factures ouvertes"),"Ouvre la liste des factures encore attendues, en retard ou non.")+
      tu("en_retard",c.retN?"out":"","En retard",eur(c.ret),c.retN?pl(c.retN,"facture")+" · échéance passée":"Aucun retard","Ouvre la liste des factures dont l’échéance est passée."))+
    tu("a_rembourser",c.rmbN?"warn":"","À rembourser",eur(c.rmb),c.rmbN?pl(c.rmbN,"note de crédit","notes de crédit"):"Rien à rembourser","Ouvre la liste des notes de crédit encore à rembourser aux commerçants.")+'</div>'+
    '<div class="fp_bl"><div class="fp_bx"><h3>Retards par ancienneté</h3><div class="fp_age">'+tranches(c,mx)+'</div>'+
      (surv.length?'<h3 style="margin-top:16px">À surveiller</h3><div class="fp_top">'+surv.map(function(f){return '<button type="button" data-ouv="'+f.id+'" data-aide="Ouvre la fiche de la facture '+esc(f.numero)+'."><span>'+esc(f.numero)+' · '+esc(f.nom||"")+' · '+jours(f)+' j</span><b>'+esc(eur(reste(f)))+'</b></button>';}).join("")+'</div>':'')+'</div>'+
    '<div class="fp_bx fp_ch"><div class="fp_chh"><h3>Encaissements par mois</h3><select id="fp_chan" aria-label="Année du graphique" data-aide="Choisit l’année montrée par le graphique.">'+ans.map(function(y){return '<option'+(y===E.chAn?' selected':'')+'>'+y+'</option>';}).join("")+'</select></div><div id="fp_graph"></div></div></div>';
  dessinerGraphe();
  if(window.ESPNAV){ESPNAV.info("c_ftb",c.retN?eur(c.ret)+" en retard":+c.ouv?"À encaisser : "+eur(c.ouv):"Rien à encaisser",c.retN>0);}}
function dessinerGraphe(){var g=$("fp_graph");if(!g)return;var an=E.chAn,m=[0,0,0,0,0,0,0,0,0,0,0,0];
  var sdN=0,sdM=0;FS.forEach(function(f){if(nc(f)||f.statut!=="payee"||anPaye(f)!==an)return;if(f.paye_le)m[+String(f.paye_le).slice(5,7)-1]+=+f.montant;else{sdN++;sdM+=+f.montant;}});
  var sd=sdN?pl(sdN,"facture payée","factures payées")+" sans date de paiement ("+eur(sdM)+")":"";
  var tot=m.reduce(function(a,b){return a+b;},0);if(!tot){g.innerHTML=sd?'<div class="vide"><p><b>Aucune date de paiement enregistrée</b> pour '+esc(an)+'.</p><p>'+esc(sd)+' : le mois de paiement n’est pas connu, elles ne sont donc pas placées dans le graphique.</p><button type="button" class="btn o" data-banque="1" data-aide="Ouvre la banque pour importer un relevé bancaire : les dates de paiement viendront des mouvements.">Importer un relevé bancaire</button></div>':'<p class="vide">Aucun encaissement noté en '+esc(an)+'.</p>';return;}
  var W=Math.max(280,Math.floor(g.clientWidth||560)),H=220,pg=8,ph=26,pb=34,bw=(W-pg*2)/12,mx=Math.max.apply(null,m),MO=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."],etroit=bw<36;
  var s='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="Encaissements par mois en '+esc(an)+' : '+esc(eur(tot))+' au total"><line x1="'+pg+'" x2="'+(W-pg)+'" y1="'+(H-pb)+'" y2="'+(H-pb)+'" stroke="#dfe3ea"/>';
  m.forEach(function(v,i){var h=v?Math.max(3,(H-pb-ph)*v/mx):0,x=pg+i*bw+bw*.18,w=bw*.64,y=H-pb-h,cx=pg+i*bw+bw/2;
    s+='<g><title>'+esc(MO[i]+" "+an+" : "+eur(v))+'</title><rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" fill="'+(v?"#2f7a3e":"none")+'" rx="2"/>';
    if(v&&(!etroit||v===mx))s+='<text x="'+cx.toFixed(1)+'" y="'+(y-6).toFixed(1)+'" text-anchor="middle" font-size="12" font-weight="700" fill="#14233c" font-family="Libre Franklin,Arial,sans-serif">'+esc(eur0(v))+'</text>';
    s+='<text x="'+cx.toFixed(1)+'" y="'+(H-pb+18)+'" text-anchor="middle" font-size="12" fill="#5f6675" font-family="Source Sans 3,Arial,sans-serif">'+esc(etroit?MO[i].charAt(0).toUpperCase():MO[i])+'</text></g>';});
  g.innerHTML=s+'</svg><p class="fp_note">Total '+esc(an)+' : <b>'+esc(eur(tot))+'</b>. Survolez ou touchez une barre pour le montant du mois.'+(sd?' En plus : '+esc(sd)+', hors graphique.':'')+'</p>';}
function clicTableau(e){var t=e.target.closest("button");if(!t)return;
  if(t.dataset.go){var g=t.dataset.go,an=String(new Date().getFullYear());E.an="";E.q="";
    if(g==="encaisse"){E.onglet="payee";E.extra={lib:"Payées en "+an,fn:function(f){return anPaye(f)===an;}};}
    else if(g==="a_rembourser"){E.onglet="nc";E.extra={lib:"À rembourser",fn:function(f){return nc(f)&&f.statut==="ouverte";}};}
    else{E.onglet=g;E.extra=null;}
    aller("#/finances/factures");dessinerListe();return;}
  if(t.dataset.age!=null){var a=AGES[+t.dataset.age];E.onglet="en_retard";E.an="";E.q="";E.extra={lib:"Retard de "+a[0].toLowerCase(),fn:function(f){var j=jours(f);return retard(f)&&j>=a[1]&&j<=a[2];}};aller("#/finances/factures");dessinerListe();return;}
  if(t.dataset.banque){aller("#/finances/banque");return;}
  if(t.dataset.ouv)ouvrir(t.dataset.ouv);}

/* ---------- liste ---------- */
function dessinerListe(){var list=$("faclist");if(!list)return;var B=base(),L=vus(),T=treso();
  var q=$("ff_q");if(q&&q.value!==E.q)q.value=E.q;var an=$("ff_an");if(an){var ys=[];FS.forEach(function(f){var y=String(f.date_emission||"").slice(0,4);if(y&&ys.indexOf(y)<0)ys.push(y);});ys.sort().reverse();
    an.innerHTML='<option value="">Toutes les années</option>'+ys.map(function(y){return '<option>'+y+'</option>';}).join("");if(ys.indexOf(E.an)<0)E.an="";an.value=E.an;}
  var tr=$("ff_tri");if(tr)tr.value=E.tri;
  var tabs=$("fp_tabs");if(tabs)tabs.innerHTML=ONGLETS.map(function(o){var n=B.filter(function(f){return okOnglet(f,o[0]);}).length;return '<button type="button" role="tab" data-o="'+o[0]+'" aria-selected="'+(E.onglet===o[0])+'"'+(o[0]==="en_retard"&&n?' class="out"':'')+' data-aide="'+esc(o[2])+'">'+esc(o[1])+' <span class="n">'+n+'</span></button>';}).join("");
  var ch=$("fp_chip");if(ch)ch.innerHTML=E.extra?'<button type="button" data-aide="Retire ce filtre et revient à l’onglet choisi.">'+esc(E.extra.lib)+' <span aria-hidden="true">×</span><span class="sr" style="position:absolute;left:-9999px">retirer le filtre</span></button>':"";
  var cpt=$("fac_cpt"),tot=L.reduce(function(s,f){return s+ +f.montant;},0);if(cpt)cpt.textContent=FS.length?pl(L.length,"pièce")+" sur "+FS.length+" · total "+eur(tot):"";
  var tri=function(k,lib,cl){var c2=COL[k],on=E.tri===c2[0]?c2[2]:E.tri===c2[1]?c2[3]:"none";
    return '<button type="button" data-tri="'+k+'" data-sort="'+on+'"'+(on==="none"?"":' aria-label="'+esc(lib)+', trié '+(on==="ascending"?"du plus petit au plus grand":"du plus grand au plus petit")+'"')+(cl?' class="'+cl+'"':'')+' data-aide="Trie la liste par '+esc(lib.toLowerCase())+' ; un second toucher inverse l’ordre.">'+esc(lib)+'</button>';};
  var lh=$("fp_lh");if(lh)lh.innerHTML=(T?'<label class="fp_ck tx" data-aide="Sélectionne ou désélectionne toutes les pièces affichées."><input type="checkbox" data-tout aria-label="Tout sélectionner"'+(L.length&&L.every(function(f){return E.sel[f.id];})?' checked':'')+'></label>':'')+tri("client","Pièce et client")+'<span class="fp_lhd">'+tri("recent","Émise")+tri("echeance","Échéance")+'</span>'+tri("montant","Montant","r")+'<span class="fp_lhs">État</span><span></span>';
  list.innerHTML=L.length?L.map(ligne).join(""):'<p class="fp_vide">'+(FS.length?"Aucune pièce ne correspond. Changez d’onglet ou effacez la recherche.":"Aucune facture émise pour l’instant.")+'</p>';
  majLot();}
function ligne(f){var N=nc(f),S=f.statut,T=treso(),act="";
  if(T){if(N&&S==="ouverte")act='<button class="go" data-s="payee" data-aide="À toucher quand le remboursement a été viré au commerçant : un second toucher confirme, la note de crédit passe à « remboursée ».">Remboursement fait</button>';
    else if(ouverte(f))act='<button class="go" data-s="payee" data-aide="À toucher quand le virement est arrivé sur le compte de l’association : un second toucher confirme, la facture passe à « payée » aujourd’hui.">Paiement reçu</button>';}
  var lien=N&&f.avoir_de_numero?" · sur "+f.avoir_de_numero:(!N&&+f.credite>0?" · crédité "+eur(f.credite):"");
  return '<div class="carow fp_r'+(E.sel[f.id]?' sel':'')+'" data-id="'+f.id+'">'+
    (T?'<label class="fp_ck tx" data-aide="Sélectionne cette pièce pour une action en lot (rappeler, marquer payée, exporter)."><input type="checkbox" data-ck="'+f.id+'" aria-label="Sélectionner '+esc(f.numero)+'"'+(E.sel[f.id]?' checked':'')+'></label>':'')+
    '<div class="fp_id" tabindex="0" role="button" data-aide="Ouvre la fiche : aperçu, lignes, historique et actions."><b>'+esc(f.numero)+(N?' · note de crédit':'')+'</b><span>'+esc(f.nom||"Client inconnu")+'</span><small>'+esc(f.objet||"")+esc(lien)+(f.ref_externe?' · Odoo':'')+'</small>'+(manq(f).incomplete?'<button type="button" class="fp_inc" data-comp="'+f.id+'" data-aide="Cette facture n’indique pas '+esc(manqTxt(manq(f)))+' du client, alors qu’une facture à une société doit porter son adresse et son n° d’entreprise (TVA). Touchez pour ouvrir la fiche du client dans le registre des membres et la compléter ; le PDF se met à jour tout seul.">Facture incomplète : '+esc(manqTxt(manq(f)))+' du client</button>':'')+'</div>'+
    '<div class="fp_dt"><span>Émise le '+fmt(f.date_emission)+'</span>'+(N?'':'<span>Échéance '+fmt(f.echeance)+'</span>')+'</div>'+
    '<div class="fp_mt'+(N?' neg':'')+'">'+eur(f.montant)+'</div>'+
    '<div class="fp_st">'+pastille(f)+'</div>'+
    '<div class="fp_act">'+act+'<button class="o" data-open="'+f.id+'" data-aide="Ouvre la fiche de la pièce : aperçu, client, lignes, historique daté et toutes les actions (envoyer, rappeler, note de crédit, PDF, Peppol).">Ouvrir</button></div></div>';}
function clicListe(e){var b=e.target.closest("button");var row=e.target.closest(".carow");if(!row)return;
  if(b&&b.dataset.s){e.stopPropagation();statut(trouve(row.dataset.id),b.dataset.s,b);return;}
  if(b&&b.dataset.open){ouvrir(b.dataset.open);return;}
  if(b&&b.dataset.comp){e.stopPropagation();completer(trouve(b.dataset.comp));return;}
  if(e.target.closest(".fp_ck,input,a,select,form"))return;ouvrir(row.dataset.id);}
/* geste pour compléter : ouvre le registre des membres sur la fiche du client (recherche déjà remplie ; « Compléter depuis le registre des entreprises » y remplit adresse et n° d'entreprise) */
function completer(f){if(!f)return;var c=f.client||{},q=c.email||f.email||c.nom||f.nom||"";fermer(true);aller("#/commercants/membres");
  var n=0;(function essai(){var z=document.getElementById("mb_q");if(z){z.value=q;z.dispatchEvent(new Event("input"));try{z.scrollIntoView({block:"center"});}catch(x){}dire(true,"Registre des membres ouvert sur « "+q+" » : complétez "+manqTxt(manq(f))+" du client.");return;}
    if(++n<20)setTimeout(essai,150);else dire(false,"Le registre des membres n’est pas accessible avec votre rôle : demandez à l’administrateur de compléter la fiche du client.");})();}
/* double confirmation des gestes d'argent : premier toucher = « Confirmer … », second toucher dans les 8 s = enregistré */
function confirme(b,txt){if(b.dataset.pret){delete b.dataset.pret;return true;}b.dataset.pret="1";b.dataset.lib=b.textContent;b.textContent=txt;setTimeout(function(){if(b.dataset.pret){delete b.dataset.pret;b.textContent=b.dataset.lib;}},8000);return false;}
function statut(f,s,b){if(!f)return;var lib={payee:nc(f)?"Confirmer : remboursée aujourd’hui":"Confirmer : payée aujourd’hui",ouverte:"Confirmer : remettre à encaisser",annulee:"Confirmer l’annulation"}[s];
  if(b&&!confirme(b,lib))return;if(b)b.disabled=true;
  sb.rpc("acrb_facture_maj",{p_id:+f.id,p_statut:s}).then(function(x){if(b)b.disabled=false;if(x.error){dire(false,"Échec : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return;}
    dire(true,f.numero+(s==="payee"?(nc(f)?" : remboursement noté.":" : paiement reçu noté."):s==="annulee"?" annulée.":" remise à encaisser."));delete HIST[f.id];X.rendre();});}
function majLot(){var z=$("fp_lot");if(!z)return;var ids=selIds();if(!ids.length||!treso()){z.hidden=true;z.innerHTML="";return;}
  var fs=ids.map(trouve),t=fs.reduce(function(s,f){return s+ +f.montant;},0),nOuv=fs.filter(ouverte).length;z.hidden=false;
  z.innerHTML='<b>'+pl(ids.length,"pièce sélectionnée","pièces sélectionnées")+' · '+esc(eur(t))+'</b>'+
    '<button type="button" class="p" data-lot="rappel" data-aide="Prépare un rappel par courriel pour chaque facture sélectionnée encore à encaisser (jamais deux fois la même semaine). Les courriels attendent la confirmation de la file d’envoi.">Rappeler ('+fs.filter(ouverte).length+')</button>'+
    '<button type="button" data-lot="payee" data-aide="Note « payée aujourd’hui » pour chaque facture sélectionnée encore à encaisser, après confirmation.">Marquer payées ('+nOuv+')</button>'+
    '<button type="button" data-lot="csv" data-aide="Télécharge les pièces sélectionnées en fichier CSV.">Exporter (CSV)</button>'+
    '<button type="button" data-lot="aucun" data-aide="Retire la sélection.">Tout désélectionner</button>';}
function lot(k,b){var fs=selIds().map(trouve);
  if(k==="aucun"){E.sel={};dessinerListe();return;}
  if(k==="csv"){csv(fs,"selection");return;}
  var ouv=fs.filter(ouverte);if(!ouv.length){dire(false,"Aucune facture à encaisser dans la sélection.");return;}
  if(k==="rappel"){if(!confirm("Préparer un rappel par courriel pour "+pl(ouv.length,"facture")+" ("+eur(ouv.reduce(function(s,f){return s+reste(f);},0))+") ? Les courriels partent à la prochaine confirmation de la file d’envoi."))return;
    b.disabled=true;rappeler(ouv.map(function(f){return +f.id;}),false).then(function(){b.disabled=false;});return;}
  if(k==="payee"){if(!confirm("Noter « payée aujourd’hui » pour "+pl(ouv.length,"facture")+" ("+eur(ouv.reduce(function(s,f){return s+reste(f);},0))+") ? Faites-le seulement si chaque virement est bien arrivé."))return;
    b.disabled=true;var ok=0,ko=[],i=0;(function suite(){if(i>=ouv.length){b.disabled=false;E.sel={};dire(!ko.length,ok+" facture(s) notée(s) payée(s)"+(ko.length?", "+ko.length+" refusée(s) : "+ko.slice(0,3).join(" ; "):"")+".");X.rendre();return;}
      var f=ouv[i++];sb.rpc("acrb_facture_maj",{p_id:+f.id,p_statut:"payee"}).then(function(x){if(x.error)ko.push(f.numero+" ("+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message)+")");else ok++;suite();});})();}}
function rappeler(ids,force){return sb.rpc("acrb_facture_rappeler",{p_ids:ids,p_force:!!force}).then(function(x){
    if(x.error){dire(false,absent(x.error)?"Le rappel facture par facture n’est pas encore installé dans la base (bce/facturation_pro.sql). Utilisez « Rappeler tous les retardataires » dans Relances.":"Rappel refusé : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return null;}
    var d=x.data||{},ig=d.ignores||[];dire(d.rappels>0||!ig.length,pl(d.rappels||0,"rappel préparé","rappels préparés")+(ig.length?" · "+ig.length+" écarté(s) : "+ig.slice(0,3).map(function(i){return i.numero+" ("+i.motif+")";}).join(" ; "):"")+(d.en_attente_envoi!=null?" · "+d.en_attente_envoi+" courriel(s) en attente d’envoi.":"."));
    ids.forEach(function(i){delete HIST[i];});REL=null;X.rendre();if(window.ENVOIS&&ENVOIS.rafraichir)ENVOIS.rafraichir();return d;});}
function csv(L,suffixe){var c=function(v){v=v==null?"":String(v);return /[;"]/.test(v)||v.indexOf("\n")>=0?'"'+v.replace(/"/g,'""')+'"':v;},m=function(n){return (Math.round((+n||0)*100)/100).toFixed(2).replace(".",",");};
  var lignes=[["Numéro","Type","Date d'émission","Échéance","Commerçant","E-mail","Objet","Montant (EUR)","État","Payée le","Communication","Facture liée"].join(";")].concat(L.map(function(f){return [f.numero,nc(f)?"Note de crédit":"Facture",fmt(f.date_emission),fmt(f.echeance),f.nom,f.email,f.objet,m(f.montant),etatTxt(f),fmt(f.paye_le),f.communication,f.avoir_de_numero].map(c).join(";");}));
  var blob=new Blob(["﻿"+lignes.join("\r\n")],{type:"text/csv;charset=utf-8"}),u=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=u;a.download="factures-acrb-"+suffixe+".csv";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove();},1500);
  dire(true,pl(L.length,"ligne exportée","lignes exportées")+" en CSV.");}

/* ---------- fiche en panneau ---------- */
function ouvrir(id){if(!trouve(id))return;var h="#/finances/factures/"+id;if(location.hash!==h){try{history.pushState(null,"",location.pathname+location.search+h);}catch(e){}}if(window.ESPNAV)ESPNAV.rendre();montrer(id);}
function montrer(id){var f=trouve(id);if(!f)return;var p=$("fp_pan"),deja=String(OUV)===String(id);OUV=id;p.hidden=false;$("fp_ov").hidden=false;document.documentElement.classList.add("fp_lock");
  var focusId=document.activeElement&&p.contains(document.activeElement)?document.activeElement.getAttribute("data-k"):null;
  p.innerHTML=fiche(f);if(!deja){var x=p.querySelector(".fp_x");if(x)x.focus();}else if(focusId){var y=p.querySelector('[data-k="'+focusId+'"]');if(y)y.focus();}
  historique(f);}
function fermer(sansAdresse){var p=$("fp_pan");if(!p)return;p.hidden=true;$("fp_ov").hidden=true;document.documentElement.classList.remove("fp_lock");var id=OUV;OUV=null;
  if(sansAdresse!==true&&/^#\/finances\/factures\/\d+/.test(location.hash)){try{history.pushState(null,"",location.pathname+location.search+"#/finances/factures");}catch(e){}if(window.ESPNAV)ESPNAV.rendre();}
  var r=id&&document.querySelector('#faclist .carow[data-id="'+id+'"] button[data-open]');if(r)r.focus();}
function actions(f){var N=nc(f),S=f.statut,T=treso(),F=window.FACTURIER,h="",bt=function(k,cl,lib,aide){return '<button type="button" data-k="'+k+'"'+(cl?' class="'+cl+'"':'')+' data-aide="'+esc(aide)+'">'+esc(lib)+'</button>';};
  if(T){if(N){if(S==="ouverte")h+=bt("payee","go","Remboursement fait","À toucher quand le remboursement a été viré au commerçant ; un second toucher confirme.");}
    else if(S==="payee"){h+=bt("rouvrir","","Rouvrir","Remet la facture en « à encaisser » si le paiement a été noté par erreur ; un second toucher confirme.");}
    else if(S==="annulee"){if(!(+f.credite>0))h+=bt("retablir","","Rétablir","Remet en « à encaisser » une facture annulée par erreur ; un second toucher confirme.");}
    else h+=bt("payee","go","Paiement reçu","À toucher quand le virement est arrivé sur le compte de l’association ; un second toucher confirme : la facture passe à « payée » aujourd’hui.");
    if(S!=="annulee"&&F)h+=bt("mail","p",f.envoyee_le?"Renvoyer":"Envoyer",f.envoyee_le?"Déjà envoyée le "+fmt(f.envoyee_le)+". Remet le courriel au client dans la file, avec le PDF à jour ; un second toucher confirme l’adresse.":"Met un courriel au client dans la file d’envoi, avec le PDF, la communication structurée et le compte de l’ACRB ; un second toucher confirme l’adresse.");
    if(ouverte(f))h+=bt("rappel","","Rappeler","Prépare un courriel de rappel au client (pas deux fois la même semaine) ; un second toucher confirme. Il part à la prochaine confirmation de la file d’envoi.");
    if(!N&&((S==="payee"&&reste(f)>0)||(ouverte(f)&&envoyee(f))))h+=bt("nc","",'Note de crédit',S==="payee"?"Émet une note de crédit liée pour rembourser tout ou partie du montant payé. Rien n’est supprimé.":"La facture est déjà partie : la note de crédit l’annule en entier ; émettez ensuite une facture corrigée.");
    if(ouverte(f)&&!envoyee(f))h+=bt("corriger","","Corriger","Corrige l’objet, le montant ou l’échéance tant que la facture n’est ni payée ni envoyée. L’ancienne version reste au journal.")+bt("annuler","d","Annuler","Annule une facture émise par erreur et jamais envoyée ; un second toucher confirme. Elle reste dans la liste, barrée.");}
  if(F&&S!=="annulee"){var lg=F.langueDe?F.langueDe(f):"fr";h+=bt("pdf","","PDF"+(lg==="nl"?" (NL)":""),"Télécharge cette pièce en PDF officiel, avec le logo et le QR de paiement"+(lg==="nl"?", en néerlandais (langue du client).":"."))+
    bt("pdfl","",lg==="nl"?"PDF en français":"PDF en néerlandais","Télécharge la même pièce en PDF "+(lg==="nl"?"français":"néerlandais")+" : mêmes montants, même numéro, libellés traduits.")+bt("ubl","","Peppol (fichier)","Télécharge le fichier électronique Peppol (UBL) de cette pièce, pour le logiciel comptable du client.");
    if(T&&F.peppolActif&&F.peppolActif()&&f.client&&f.client.bce&&!(f.peppol&&f.peppol.envoi&&f.peppol.envoi.statut!=="echec"))h+=bt("peppol","","Envoyer par Peppol","Transmet cette pièce au logiciel comptable du client par le réseau Peppol.");}
  return h;}
function fiche(f){var N=nc(f),c=f.client||{},L=Array.isArray(f.lignes)&&f.lignes.length?f.lignes:[{designation:f.objet,quantite:1,prix:+f.montant,total:+f.montant}];
  var ncs=FS.filter(function(x){return String(x.avoir_de)===String(f.id);});
  var adr=[c.rue||c.adresse,[c.cp,c.commune].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  return '<div class="fp_ph"><div><h3 id="fp_pt">'+(N?"Note de crédit ":"Facture ")+esc(f.numero)+' '+pastille(f)+'</h3><p>'+esc(f.nom||c.nom||"Client inconnu")+'</p><div class="fp_big'+(N?' neg':'')+'">'+esc(eur(f.montant))+(!N&&+f.credite>0&&f.statut!=="annulee"?' <small style="font:600 14px Source Sans 3,sans-serif;color:var(--muted)">dont '+esc(eur(f.credite))+' crédité</small>':'')+'</div></div>'+
    '<button type="button" class="fp_x" data-k="fermer" aria-label="Fermer la fiche" data-aide="Ferme la fiche et revient à la liste (touche Échap).">×</button></div>'+
    '<div class="fp_pb"><div class="fp_ac">'+actions(f)+'</div>'+(treso()?'':'<p class="fp_note">Consultation : seul le trésorier encaisse, envoie, rappelle ou émet une note de crédit.</p>')+
    '<div class="fp_msg" id="fp_fmsg" role="status"></div><div class="fp_form" id="fp_form"></div>'+
    '<div class="fp_sec"><h4>Aperçu</h4><div class="fp_apc"><dl class="fp_kv"><dt>Émise le</dt><dd>'+fmt(f.date_emission)+'</dd>'+(N?(f.avoir_de_numero?'<dt>Sur la facture</dt><dd>'+esc(f.avoir_de_numero)+'</dd>':''):'<dt>Échéance</dt><dd>'+fmt(f.echeance)+(retard(f)?' · '+jours(f)+' jours de retard':'')+'</dd>')+
      '<dt>Communication</dt><dd>'+esc(f.communication||"—")+'</dd><dt>État</dt><dd>'+esc(etatTxt(f))+'</dd>'+(f.ref_externe?'<dt>Odoo</dt><dd>'+esc(f.ref_externe)+'</dd>':'')+'</dl>'+
      '<table class="fp_li"><thead><tr><th>Désignation</th><th class="r">Qté</th><th class="r">Prix</th><th class="r">Total</th></tr></thead><tbody>'+L.map(function(l){return '<tr><td>'+esc(l.designation||"")+'</td><td class="r">'+esc(String(+l.quantite||1).replace(".",","))+'</td><td class="r">'+esc(eur(l.prix))+'</td><td class="r">'+esc(eur(l.total!=null?l.total:(+l.quantite||1)*(+l.prix||0)))+'</td></tr>';}).join("")+'</tbody></table>'+
      '<div class="fp_tot">'+(N?"Total crédité : ":"Total : ")+esc(eur(f.montant))+'</div><div class="fp_mtva">'+esc(f.mention_tva||"Association non assujettie à la TVA : TVA non applicable.")+'</div></div></div>'+
    '<div class="fp_sec"><h4>Client</h4><dl class="fp_kv"><dt>Nom</dt><dd>'+esc(c.nom||f.nom||"—")+'</dd>'+(adr&&!manq(f).adresse?'<dt>Adresse</dt><dd>'+esc(adr)+'</dd>':'<dt>Adresse</dt><dd class="fp_vm">non renseignée'+(adr?' (incomplète : '+esc(adr)+')':'')+'</dd>')+(!manq(f).bce?'<dt>N° d’entreprise</dt><dd>'+esc(c.bce||c.tva)+(c.peppol_ok?' · reçoit par Peppol':'')+'</dd>':'<dt>N° d’entreprise</dt><dd class="fp_vm">non renseigné</dd>')+'<dt>Courriel</dt><dd>'+esc(c.email||f.email||"—")+'</dd></dl>'+(manq(f).incomplete?'<div class="fp_ac"><button type="button" class="o" data-k="completer" data-aide="Ouvre la fiche du client dans le registre des membres pour y saisir '+esc(manqTxt(manq(f)))+'. Une facture émise ne se modifie pas : le PDF reprend la fiche dès qu’elle est complète.">Compléter la fiche client ('+esc(manqTxt(manq(f)))+')</button></div>':'')+'</div>'+
    (ncs.length||(N&&f.avoir_de)?'<div class="fp_sec"><h4>Pièces liées</h4><div class="fp_ac">'+(N&&f.avoir_de&&trouve(f.avoir_de)?'<button type="button" data-lien="'+f.avoir_de+'" data-aide="Ouvre la facture sur laquelle porte cette note de crédit.">Facture '+esc(f.avoir_de_numero||"")+'</button>':'')+ncs.map(function(n){return '<button type="button" data-lien="'+n.id+'" data-aide="Ouvre cette note de crédit liée.">'+esc(n.numero)+' · '+esc(eur(n.montant))+'</button>';}).join("")+'</div></div>':'')+
    '<div class="fp_sec"><h4>Historique</h4><div id="fp_hist"><p class="fp_note">Chargement de l’historique…</p></div></div></div>';}
var CL_EV={emise:"",origine:"",courriel:"",envoyee:"ok",ubl:"",peppol:"ok",peppol_echec:"out",courriel_echec:"out",poste:"ok",rappel:"warn",retard:"out",echeance:"fut",payee:"ok",annulee:"out",note_credit:"warn"};
function frise(ev,note){return '<ol class="fp_fr">'+ev.map(function(e){return '<li class="'+(CL_EV[e.type]||"")+'"><time>'+esc(e.quand?fmtH(e.quand):"—")+'</time><span>'+esc(e.texte)+'</span>'+(e.lien&&trouve(e.lien)?'<button type="button" data-lien="'+e.lien+'" data-aide="Ouvre cette pièce liée.">Ouvrir '+esc(trouve(e.lien).numero)+'</button>':'')+'</li>';}).join("")+'</ol>'+(note?'<p class="fp_note">'+esc(note)+'</p>':'');}
/* frise de secours, tirée de la seule facture (si la fonction de la base n'est pas encore installée) */
function friseLocale(f){var ev=[],N=nc(f);ev.push({type:"emise",quand:f.date_emission,texte:(N?"Note de crédit émise":"Facture émise")+(f.source==="odoo"?" (reprise d’Odoo)":f.source==="import"?" (reprise d’un fichier)":"")});
  if(N&&f.avoir_de_numero)ev.push({type:"origine",quand:f.date_emission,texte:"Sur la facture "+f.avoir_de_numero,lien:f.avoir_de});
  if(f.envoyee_le)ev.push({type:"envoyee",quand:f.envoyee_le,texte:"Envoyée au client"});if(f.ubl_le)ev.push({type:"ubl",quand:f.ubl_le,texte:"Fichier Peppol (UBL) produit"});
  if(f.peppol&&f.peppol.envoi)ev.push({type:f.peppol.envoi.statut==="echec"?"peppol_echec":"peppol",quand:f.peppol.envoi.le,texte:f.peppol.envoi.statut==="echec"?"Envoi Peppol en échec":"Transmise par Peppol"});
  if(+f.rappels>0)ev.push({type:"rappel",quand:null,texte:pl(+f.rappels,"rappel préparé","rappels préparés")});
  if(ouverte(f)&&f.echeance)ev.push({type:retard(f)?"retard":"echeance",quand:f.echeance,texte:retard(f)?"Échéance dépassée ("+jours(f)+" jours)":"Échéance"});
  if(f.statut==="payee"&&f.paye_le)ev.push({type:"payee",quand:f.paye_le,texte:N?(f.mode_paiement==="imputation"?"Imputée sur la facture":"Remboursée"):"Payée"+(f.mode_paiement?" ("+f.mode_paiement+")":"")});
  if(f.statut==="annulee")ev.push({type:"annulee",quand:null,texte:"Annulée"});
  FS.filter(function(x){return String(x.avoir_de)===String(f.id);}).forEach(function(n){ev.push({type:"note_credit",quand:n.date_emission,texte:"Note de crédit "+n.numero+" : "+eur(Math.abs(+n.montant))+(n.statut==="ouverte"?" à rembourser":""),lien:n.id});});
  return ev.sort(function(a,b){return String(a.quand||"9").localeCompare(String(b.quand||"9"));});}
function historique(f){var z=function(){return $("fp_hist");};
  if(HIST[f.id]){if(z())z().innerHTML=frise(HIST[f.id].ev,HIST[f.id].note);return;}
  sb.rpc("acrb_facture_historique",{p_id:+f.id}).then(function(x){var ev,note="";if(x.error||!x.data||!Array.isArray(x.data.evenements)){ev=friseLocale(f);note="Historique résumé à partir de la facture"+(x.error&&!absent(x.error)?" ("+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message)+")":"")+".";}else ev=x.data.evenements;
    HIST[f.id]={ev:ev,note:note};if(String(OUV)===String(f.id)&&z())z().innerHTML=frise(ev,note);},function(){HIST[f.id]={ev:friseLocale(f),note:"Historique résumé à partir de la facture."};if(z())z().innerHTML=frise(HIST[f.id].ev,HIST[f.id].note);});}
function clicFiche(e){var b=e.target.closest("button");if(!b)return;var f=trouve(OUV);if(b.dataset.lien){ouvrir(b.dataset.lien);return;}var k=b.dataset.k;if(!k)return;
  if(k==="fermer"){fermer();return;}if(!f)return;var F=window.FACTURIER;
  if(k==="payee")return statut(f,"payee",b);if(k==="rouvrir"||k==="retablir")return statut(f,"ouverte",b);if(k==="annuler")return statut(f,"annulee",b);
  if(k==="mail"){F.lier(sb);F.envoyer(f,b,dire).then(function(r){if(r){delete HIST[f.id];X.rendre();}});return;}
  if(k==="rappel"){if(!confirme(b,"Confirmer le rappel à "+(((f.client||{}).email)||f.email||"l’adresse connue")))return;b.disabled=true;rappeler([+f.id],false).then(function(){b.disabled=false;});return;}
  if(k==="completer"){completer(f);return;}if(k==="pdf"){F.pdf(f);return;}if(k==="pdfl"){F.pdf(f,{langue:(F.langueDe&&F.langueDe(f)==="nl")?"fr":"nl"});return;}if(k==="ubl"){F.ubl(f,dire);delete HIST[f.id];return;}
  if(k==="peppol"){b.disabled=true;F.peppolEnvoyer(f,dire).then(function(){b.disabled=false;delete HIST[f.id];});return;}
  if(k==="corriger")return corriger(f);if(k==="nc")return crediter(f);}
function num(s){s=String(s==null?"":s).replace(/[ € ]/g,"").replace(",",".");return s===""?NaN:+s;}
function corriger(f){var z=$("fp_form");if(!z||z.querySelector(".fa_ed"))return;
  z.innerHTML='<form class="caadd fa_ed" style="grid-template-columns:minmax(0,1fr)"><label>Objet<input name="o" value="'+esc(f.objet)+'" maxlength="200" required data-aide="Ce qui est facturé, tel qu’il apparaîtra sur la facture."></label><label>Montant (€)<input name="m" inputmode="decimal" value="'+String(f.montant).replace(".",",")+'" required data-aide="Montant corrigé en euros (ex. 150 ou 150,50)."></label><label>Échéance<input name="e" type="date" value="'+esc(String(f.echeance||"").slice(0,10))+'" required data-aide="Date limite de paiement."></label><button class="btn" type="submit" data-aide="Enregistre la correction. L’ancienne version reste au journal, à votre nom.">Enregistrer la correction</button><button class="btn o" type="button" data-x data-aide="Ferme ce formulaire sans rien changer.">Fermer</button><span class="fa_ok" role="status"></span></form>';
  var fm=z.querySelector("form"),so=fm.querySelector(".fa_ok");fm.querySelector("[data-x]").onclick=function(){z.innerHTML="";};fm.o.focus();
  fm.onsubmit=function(e){e.preventDefault();var m=num(fm.m.value);if(!(m>0)){so.className="fa_ok bad";so.textContent="✗ Montant invalide.";return;}var bt=fm.querySelector("button[type=submit]");bt.disabled=true;
    sb.rpc("acrb_facture_corriger",{p_id:f.id,p_objet:fm.o.value.trim(),p_montant:m,p_echeance:fm.e.value}).then(function(x){bt.disabled=false;if(x.error){so.className="fa_ok bad";so.textContent="✗ "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);return;}
      var d=x.data||{};if(d.inchange){so.className="fa_ok";so.textContent="✓ Rien n’a changé.";return;}z.innerHTML="";delete HIST[f.id];
      dire(true,"Facture "+f.numero+" corrigée : "+d.facture.objet+" · "+eur(d.facture.montant)+" · échéance "+fmt(d.facture.echeance)+" (avant : "+eur(d.avant.montant)+").");X.rendre();});};}
function crediter(f){var z=$("fp_form");if(!z||z.querySelector(".fa_ed"))return;var r=reste(f),tout=f.statut!=="payee";
  z.innerHTML='<form class="caadd fa_ed" style="grid-template-columns:minmax(0,1fr)"><label>Montant à créditer (€)<input name="m" inputmode="decimal" value="'+String(r).replace(".",",")+'"'+(tout?' readonly':'')+' data-aide="'+(tout?'Facture non payée : elle se crédite en entier.':'Tout ou partie du montant payé, au plus '+esc(eur(r))+'.')+'"></label><label>Motif<input name="mo" maxlength="200" required placeholder="ex. formule erronée, remise accordée" data-aide="Pourquoi cette note de crédit : il figure sur la pièce et au journal."></label><button class="btn" type="submit" data-aide="Émet la note de crédit : une nouvelle pièce négative, numérotée NC-, liée à cette facture. Elle ne pourra pas être supprimée.">Émettre la note de crédit</button><button class="btn o" type="button" data-x data-aide="Ferme ce formulaire sans rien émettre.">Fermer</button><span class="fa_ok" role="status">'+(tout?'La facture '+esc(f.numero)+' sera annulée par cette note de crédit ; émettez ensuite une nouvelle facture si besoin.':'Le montant crédité sera à rembourser au commerçant.')+'</span></form>';
  var fm=z.querySelector("form"),so=fm.querySelector(".fa_ok");so.style.color="var(--muted)";fm.querySelector("[data-x]").onclick=function(){z.innerHTML="";};fm.mo.focus();
  fm.onsubmit=function(e){e.preventDefault();var m=num(fm.m.value),mo=fm.mo.value.trim();so.style.color="";
    if(!(m>0&&m<=r)){so.className="fa_ok bad";so.textContent="✗ Montant entre 0,01 € et "+eur(r)+".";return;}if(mo.length<3){so.className="fa_ok bad";so.textContent="✗ Indiquez le motif.";return;}
    if(!confirm("Émettre une note de crédit de "+eur(m)+" sur la facture "+f.numero+" ("+f.nom+") ? Elle ne pourra pas être supprimée."))return;var bt=fm.querySelector("button[type=submit]");bt.disabled=true;
    sb.rpc("acrb_facture_note_credit",{p_id:f.id,p_montant:tout?null:m,p_motif:mo}).then(function(x){bt.disabled=false;if(x.error){so.className="fa_ok bad";so.textContent="✗ "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message);return;}
      var n=(x.data||{}).note_credit||{};z.innerHTML="";delete HIST[f.id];dire(true,"Note de crédit "+n.numero+" émise ("+eur(n.montant)+") sur la facture "+f.numero+(n.statut==="ouverte"?" : à rembourser au commerçant.":" : la facture est annulée."));X.rendre();});};}

/* ---------- clients ---------- */
/* un client = une adresse de courriel ; sans adresse, sa fiche membre ou commerçant ; sinon son nom */
/* même clé que la base (acrb_client_cle) et que la fiche client du lot 2 */
function cleCl(f){var e=String(f.email||"").trim();return e?"e"+e.toLowerCase():f.membre_id!=null?"m"+f.membre_id:f.personne_id?"p"+f.personne_id:"n"+String(f.nom||"").trim().toLowerCase();}
function clients(){var M={};FS.forEach(function(f){var k=cleCl(f);
    var c=M[k]||(M[k]={cle:k,nom:f.nom||"Client inconnu",email:f.email||"",n:0,fact:0,enc:0,du:0,ret:0,der:""});
    c.n++;if(!c.email&&f.email)c.email=f.email;
    if(f.statut!=="annulee"){var cc=c.cl||(c.cl={});var k=f.client||{};["rue","adresse","cp","commune","bce","tva"].forEach(function(z){if(!cc[z]&&k[z])cc[z]=k[z];});c.pieces=(c.pieces||0)+1;}if(String(f.date_emission||"")>c.der){c.der=String(f.date_emission||"");c.nom=f.nom||c.nom;}
    if(nc(f)){if(f.statut==="ouverte")c.du+=+f.montant;return;}if(f.statut==="annulee")return;c.fact+=+f.montant;if(f.statut==="payee")c.enc+=+f.montant;if(ouverte(f)){c.du+=reste(f);if(retard(f))c.ret++;}});
  return Object.keys(M).map(function(k){var c=M[k];c.m=manq({client:c.cl||{},statut:c.pieces?"ouverte":"annulee"});return c;});}
function dessinerClients(){var z=$("fp_cl");if(!z)return;var q=norm(($("fp_cq")||{}).value||"").trim(),C=clients().filter(function(c){return !q||norm(c.nom+" "+c.email).indexOf(q)>=0;}).sort(function(a,b){return b.du-a.du||norm(a.nom).localeCompare(norm(b.nom));});
  var du=C.reduce(function(s,c){return s+c.du;},0),aC=C.filter(function(c){return c.m.incomplete;}),tous=clients().filter(function(c){return c.m.incomplete;});
  if(E.cmpl)C=aC;
  z.innerHTML='<p class="fp_note">'+pl(C.length,"client")+' · solde dû au total : <b>'+esc(eur(du))+'</b>. Les clients se reconnaissent par leur fiche membre ou commerçant, sinon par leur adresse de courriel.</p>'+
    (tous.length?'<div class="fp_cmpl"><button type="button" data-cmpl="1" aria-pressed="'+(!!E.cmpl)+'" data-aide="Ne garde que les clients dont la fiche n’a pas d’adresse complète ou pas de n° d’entreprise : leurs factures sortent sans adresse ou sans n° de TVA du client. Un second toucher revient à tous les clients.">'+(E.cmpl?'Voir tous les clients':'Clients à compléter ('+tous.length+')')+'</button>'+
      '<button type="button" data-cmpl="csv" data-aide="Télécharge la liste des clients à compléter (client, courriel, ce qui manque, solde dû) en fichier CSV, à remettre à la personne qui tient le registre des membres.">Exporter la liste (CSV)</button></div>':'<p class="fp_note">Toutes les fiches clients ont une adresse complète et un n° d’entreprise.</p>')+
    (C.length?'<div class="fp_cli"><div class="fp_clh"><span>Client</span><span class="r">Pièces</span><span class="r">Facturé</span><span class="r">Encaissé</span><span class="r">Solde dû</span><span></span></div>'+C.map(function(c){
      return '<div class="fp_cr"><div><b>'+esc(c.nom)+'</b><small>'+esc(c.email||"sans courriel")+(c.der?' · dernière pièce le '+fmt(c.der):'')+'</small>'+(c.m.incomplete?'<button type="button" class="fp_inc" data-fcomp="'+esc(c.cle)+'" data-aide="Sur ses factures, il manque '+esc(manqTxt(c.m))+' de ce client. Touchez pour ouvrir sa fiche dans le registre des membres et la compléter.">Fiche incomplète : '+esc(manqTxt(c.m))+'</button>':'')+'</div><span class="r">'+c.n+'</span><span class="r">'+esc(eur(c.fact))+'</span><span class="r">'+esc(eur(c.enc))+'</span>'+
        '<span class="r du'+(c.ret?' out':'')+'">'+esc(eur(c.du))+(c.ret?'<small>'+pl(c.ret,"en retard","en retard")+'</small>':'')+'</span><span class="fp_cb">'+(window.FACTLOT2?'<button type="button" class="o" data-fcli="'+esc(c.cle)+'" data-aide="Ouvre la fiche du client : coordonnées, n° d’entreprise, Peppol, domiciliation, solde, toutes ses factures et « Nouvelle facture pour ce client ».">Fiche du client</button>':'')+'<button type="button" class="o" data-cli="'+esc(c.nom)+'" data-aide="Ouvre la liste des factures de ce client.">Voir ses factures</button></span></div>';}).join("")+'</div>':'<p class="fp_vide">Aucun client ne correspond.</p>');}

function csvClients(){var L=clients().filter(function(c){return c.m.incomplete;}).sort(function(a,b){return b.du-a.du;});
  var q=function(v){return '"'+String(v==null?"":v).replace(/"/g,'""')+'"';};
  var t=[["Client","Courriel","Ce qui manque","Pièces","Solde dû (EUR)"].map(q).join(";")].concat(L.map(function(c){return [c.nom,c.email,manqTxt(c.m),c.n,(+c.du).toFixed(2).replace(".",",")].map(q).join(";");})).join("\r\n");
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+t],{type:"text/csv;charset=utf-8"}));a.download="clients-a-completer-"+auj()+".csv";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);}

/* ---------- relances ---------- */
function chargerRelances(){if(!$("fp_rel"))return;sb.rpc("acrb_factures_relances").then(function(x){if(x.error||!x.data||!x.data.a_partir){REL={local:true,erreur:x.error&&!absent(x.error)?(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message):""};}else REL=x.data;dessinerRelances();},function(){REL={local:true};dessinerRelances();});}
function aPartir(){if(REL&&!REL.local)return REL.a_partir;return FS.filter(retard).map(function(f){return {id:f.id,numero:f.numero,nom:f.nom,email:(f.client&&f.client.email)||f.email,montant:f.montant,echeance:f.echeance,jours:jours(f),rappels:+f.rappels||0,rappel_le:null,recent:false};});}
function dessinerRelances(){var z=$("fp_rel");if(!z)return;var A=aPartir(),T=treso(),pret=A.filter(function(r){return r.email&&!r.recent;}),P=REL&&!REL.local?REL.partis:null;
  if(window.ESPNAV)ESPNAV.badge("c_frel",T?pret.length:0);
  var bk=$("bk_rappel");if(bk&&!bk.dataset.pret)bk.textContent=pret.length?(pret.length===1?"Rappeler le retardataire":"Rappeler les "+pret.length+" retardataires")+" ("+eur(pret.reduce(function(s,r){return s+(+r.montant);},0))+")":"Rappeler tous les retardataires";
  z.innerHTML='<h3>À relancer maintenant · '+A.length+'</h3>'+(A.length?A.map(function(r){var etat=!r.email?"sans adresse de courriel : complétez la fiche du client":r.recent?"déjà rappelée cette semaine (le "+fmt(r.rappel_le)+")":r.rappels?pl(r.rappels,"rappel")+" déjà envoyé"+(r.rappels>1?"s":"")+(r.rappel_le?", le dernier le "+fmt(r.rappel_le):""):"jamais rappelée";
      return '<div class="fp_rr"><div><b>'+esc(r.numero)+' · '+esc(r.nom||"")+'</b><small>'+r.jours+' jours de retard (échéance '+fmt(r.echeance)+') · '+esc(etat)+(r.email?' · '+esc(r.email):'')+'</small></div><span class="fp_mt">'+esc(eur(r.montant))+'</span>'+
        '<span class="fp_rb">'+(T&&r.email&&!r.recent?'<button type="button" class="p" data-rap="'+r.id+'" data-aide="Prépare un rappel par courriel pour cette facture ; un second toucher confirme. Il part à la prochaine confirmation de la file d’envoi.">Rappeler</button>':'')+'<button type="button" data-ouv="'+r.id+'" data-aide="Ouvre la fiche de la facture et son historique.">Ouvrir</button></span></div>';}).join(""):'<p class="fp_vide">Aucune facture en retard. Rien à relancer.</p>')+
    '<h3>Déjà parties</h3>'+(P?(P.length?P.slice(0,60).map(function(r){var f=FS.filter(function(x){return x.numero===r.numero;})[0];var st=r.envoye_le?"parti le "+fmtH(r.envoye_le):r.statut==="echec"?"en échec":r.statut==="annule"?"annulé":"en file, attend la confirmation de l’envoi";
      return '<div class="fp_rr"><div><b>'+esc(r.numero||"?")+' · rappel '+esc(r.rappel||"")+'</b><small>Préparé le '+esc(fmtH(r.le))+' pour '+esc(r.email||"?")+' · '+esc(st)+'</small></div><span></span><span class="fp_rb">'+(f?'<button type="button" data-ouv="'+f.id+'" data-aide="Ouvre la fiche de la facture et son historique.">Ouvrir</button>':'')+'</span></div>';}).join(""):'<p class="fp_vide">Aucun rappel envoyé pour l’instant.</p>')
      :'<p class="fp_note">Le détail des rappels partis s’affichera dès l’installation de la fonction de la base (bce/facturation_pro.sql)'+(REL&&REL.erreur?" — "+esc(REL.erreur):"")+'. En attendant, chaque fiche indique combien de rappels sont partis.</p>');}
function clicRelances(e){var b=e.target.closest("button");if(!b)return;if(b.dataset.ouv){ouvrir(b.dataset.ouv);return;}
  if(b.dataset.rap){if(!confirme(b,"Confirmer le rappel"))return;b.disabled=true;rappeler([+b.dataset.rap],false).then(function(){b.disabled=false;chargerRelances();});}}
function rappelerTous(){var b=this,A=aPartir().filter(function(r){return r.email&&!r.recent;}),st=$("bk_state");
  if(!A.length){if(st)st.textContent="Aucune facture à relancer : rien n’est en retard, ou tout a déjà été rappelé cette semaine.";return;}
  if(!confirme(b,"Confirmer : préparer "+pl(A.length,"rappel")))return;b.disabled=true;
  sb.rpc("acrb_facture_rappeler",{p_ids:A.map(function(r){return +r.id;}),p_force:false}).then(function(x){
    if(x.error&&absent(x.error))return sb.rpc("acrb_rappels_bulk",{p_force:false}).then(function(y){if(y.error)throw y.error;var d=y.data||{};return {rappels:d.rappels,ignores:[],en_attente_envoi:d.en_attente_envoi};});
    if(x.error)throw x.error;return x.data||{};}).then(function(d){b.disabled=false;var ig=d.ignores||[];
      if(st)st.textContent=pl(d.rappels||0,"rappel préparé","rappels préparés")+(ig.length?", "+ig.length+" écarté(s) ("+ig.slice(0,3).map(function(i){return i.numero+" : "+i.motif;}).join(" ; ")+")":"")+(d.en_attente_envoi!=null?" · "+d.en_attente_envoi+" courriel(s) en attente d’expédition.":".");
      REL=null;HIST={};X.rendre();if(window.ENVOIS&&ENVOIS.rafraichir)ENVOIS.rafraichir();if(X.stats)X.stats();})
    .catch(function(e){b.disabled=false;if(st)st.textContent="Échec : "+(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e);});}

/* ---------- réglages : numérotation en lecture ---------- */
function dessinerNumeros(){var z=$("fp_num");if(!z)return;var G={},autres=0,y=String(new Date().getFullYear());
  FS.forEach(function(f){var m=/^(F|NC)-(\d{4})-(\d+)$/.exec(String(f.numero||""));if(!m){autres++;return;}var k=m[1]+"-"+m[2];(G[k]=G[k]||{p:m[1],a:m[2],n:[],w:m[3].length}).n.push(+m[3]);});
  ["F","NC"].forEach(function(p){if(!G[p+"-"+y])G[p+"-"+y]={p:p,a:y,n:[],w:4};});
  var pad=function(n,w){return String(n).padStart(w,"0");};
  var rows=Object.keys(G).sort(function(a,b){return G[b].a.localeCompare(G[a].a)||G[a].p.localeCompare(G[b].p);}).map(function(k){var g=G[k],n=g.n.slice().sort(function(a,b){return a-b;}),mx=n.length?n[n.length-1]:0,trous=[];
    for(var i=1;i<=mx&&trous.length<12;i++)if(n.indexOf(i)<0)trous.push(pad(i,g.w));var dbl=n.filter(function(v,i){return n.indexOf(v)!==i;});
    var lib=(g.p==="F"?"Factures ":"Notes de crédit ")+g.a;
    return '<div'+(trous.length||dbl.length?' class="out"':'')+'><b>'+esc(lib)+'</b> · '+(n.length?esc(g.p+"-"+g.a+"-"+pad(n[0],g.w))+" → "+esc(g.p+"-"+g.a+"-"+pad(mx,g.w))+" ("+pl(n.length,"pièce")+")":"aucune pièce")+
      (g.a===y?' · prochaine : <b>'+esc(g.p+"-"+g.a+"-"+pad(mx+1,g.w))+'</b>':'')+'<br>'+(trous.length?'Numéros manquants : '+esc(trous.join(", "))+(trous.length>=12?"…":"")+' — à vérifier (pièce supprimée ou reprise incomplète).':dbl.length?'Numéros en double : '+esc(dbl.join(", ")):'Suite continue, aucun trou.')+'</div>';});
  z.innerHTML=rows.join("")+(autres?'<p class="fp_note">'+pl(autres,"pièce reprise","pièces reprises")+' d’un autre logiciel gardent leur numéro d’origine (hors de cette suite).</p>':'')+
    '<p class="fp_note">La base attribue les numéros elle-même, à l’émission, une suite par année et par type ; personne ne peut en choisir ni en effacer un. Une erreur se corrige par une note de crédit.</p>';}

/* ---------- entrée ---------- */
function toutDessiner(){dessinerTableau();dessinerListe();dessinerClients();dessinerNumeros();if(REL)dessinerRelances();chargerRelances();if(OUV){if(trouve(OUV))montrer(OUV);else fermer(true);}if(window.FACTLOT2)FACTLOT2.donnees(FS);}
window.FACTPRO={init:function(s,ctx){sb=s;X=ctx||{};poser();suivreAdresse();},
  /* ouvre Finances › Factures sur un onglet et un filtre (cadrans des autres rubriques, signalement 9 du 05/12) */
  liste:function(o,extra){E.onglet=o||"";E.an="";E.q="";E.extra=extra||null;aller("#/finances/factures");dessinerListe();},
  donnees:function(L){FS=L||[];poser();Object.keys(E.sel).forEach(function(k){if(!trouve(k))delete E.sel[k];});toutDessiner();suivreAdresse();},
  ouvrir:ouvrir,trouve:trouve,completer:completer,manquants:manq,etat:function(){return E;},dire:dire,pieces:function(){return FS;}};
})();
