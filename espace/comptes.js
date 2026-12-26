/* Comptes annuels et budget (demande 117, Karim, 06/12/2026) : Finances › Comptes annuels et budget.
     #/finances/comptes-annuels   onglets : État des recettes et dépenses · Patrimoine et annexe · Budget · Suivi budget/réalisé ·
                                   Trésorerie 6 mois · Classement
   L'état des recettes et des dépenses suit le schéma légal de la comptabilité simplifiée (AR CSA, annexe 8), alimenté tout seul par
   les factures payées, les achats payés, les coûts décaissés, le sponsoring et les opérations saisies ; PDF officiel (bce/doc-acrb.js)
   à joindre à la convocation de l'AG, avec le budget de l'exercice suivant (CSA 3:47 § 1er). Sources : bce/donnees/comptes_annuels_sources.md.
   Droits : la base décide (bce/comptes_annuels.sql). Lecture : trésorier, administrateur, conseil ; écriture : trésorier seul.
   Expose window.COMPTES = { init(sb, {roles}) }. */
(function(){
var sb=null,ROLES=[],E={an:new Date().getFullYear()-1,onglet:"etat",filtre:null},D=null,BU=null,TR=null,CL=null,ECR=false,PRET=false,CHARGE=false,OUV=null;
var ONGLETS=[["etat","État des recettes et dépenses","Le compte de l’exercice au schéma légal : quatre rubriques de dépenses, quatre de recettes, et le contrôle du solde."],
  ["patrimoine","Patrimoine et annexe","Les soldes en banque, ce que l’association possède et doit au dernier jour, les droits et engagements, les règles d’évaluation."],
  ["budget","Budget","Le budget de l’exercice suivant, rubrique par rubrique, pré-rempli avec le réalisé : à présenter à l’AG avec les comptes."],
  ["suivi","Suivi budget/réalisé","Pour chaque rubrique : budget, réalisé à ce jour, écart et pourcentage consommé."],
  ["tresorerie","Trésorerie 6 mois","Le solde prévu en banque mois par mois : factures à encaisser, domiciliations, achats à payer et dépenses récurrentes."],
  ["classement","Classement","Les règles qui rangent chaque pièce dans sa rubrique, les opérations saisies à la main (don, subside, frais bancaires) et les dépenses récurrentes."]];
var SRC={facture:"Facture émise",achat:"Facture d’achat",cout:"Coût du registre",sponsoring:"Espace sponsorisé",operation:"Opération saisie",banque:"Mouvement bancaire"};
var PAT_AV=[["immeubles","Immeubles"],["machines","Machines, installations et outillage"],["mobilier","Mobilier et matériel roulant"],["stocks","Stocks"],["creances","Créances"],["placements","Placements de trésorerie"],["valeurs_disponibles","Valeurs disponibles"],["autres_avoirs","Autres avoirs"]];
var PAT_DE=[["dettes_financieres","Dettes financières"],["dettes_fournisseurs","Dettes à l’égard de fournisseurs"],["dettes_membres","Dettes à l’égard des membres"],["dettes_fiscales","Dettes relatives aux impôts, rémunérations et charges sociales"],["autres_dettes","Autres dettes"]];
var DROITS=[["subsides_promis","Subsides promis","droit"],["dons_promis","Dons promis","droit"],["autres_droits","Autres droits","droit"],["hypotheques","Hypothèques et promesses d’hypothèque","eng"],["garanties","Garanties données","eng"],["autres_engagements","Autres engagements","eng"],["non_quantifiables","Droits et engagements importants qui ne peuvent pas être chiffrés","eng"]];
var STATUT={ouvert:"En préparation",arrete:"Arrêtés par le conseil",approuve:"Approuvés par l’AG"};
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var EURF=null;try{EURF=new Intl.NumberFormat("fr-BE",{style:"currency",currency:"EUR"});}catch(e){}
function eur(n){n=Math.round((+n||0)*100)/100;return EURF?EURF.format(n):n.toFixed(2).replace(".",",")+" €";}
function eurP(n){return eur(n).replace(/[  ]/g," ");}
function fmt(d){return d?String(d).slice(0,10).split("-").reverse().join("/"):"";}
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function auj(){return iso(new Date());}
function pl(n,s,p){return n+" "+(n>1?(p||s+"s"):s);}
function num(v){if(v==null||v==="")return null;var s=String(v).replace(/\s/g,"").replace(",",".");return /^-?\d+(\.\d{1,2})?$/.test(s)?+s:NaN;}
function absent(e){var m=String(e&&(e.message||e.code)||e||"");return /PGRST202|Could not find the function|does not exist|schema cache/i.test(m);}
function moisLib(m){var M=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."],p=String(m).split("-");return M[+p[1]-1]+" "+p[0];}
function poste(code){var P=(D&&D.postes)||(CL&&CL.postes)||[];return P.filter(function(p){return p.code===code;})[0]||{code:code,libelle:code};}
function dire(t,bad){var m=$("cp_msg");if(m){m.textContent=t||"";m.className="cp_msg"+(bad?" bad":"");}}
/* La session Google est parfois rétablie quelques instants après l'ouverture de la page : un appel parti trop tôt part sans jeton (rôle anonyme, « permission denied »). On retente alors deux fois. Surtout pas la lecture de session de supabase-js ici : la page démarre depuis onAuthStateChange, où cet appel bloque pour toujours (verrou de supabase-js). */
function refusAnon(e){return e&&(e.code==="42501"||/permission denied/i.test(e.message||""));}
function rpc(n,a,essai){essai=essai||0;return sb.rpc(n,a||{}).then(function(x){if(x.error)throw x.error;return x.data;}).catch(function(e){if(!refusAnon(e)||essai>=2)throw e;return new Promise(function(r){setTimeout(r,essai?2000:800);}).then(function(){return rpc(n,a,essai+1);});});}

var STYLE=
'.cp_top{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;justify-content:space-between;margin:2px 0 12px}.cp_top label{display:grid;gap:3px;font-size:13px;color:var(--muted)}'+
'.cp_top select,.cp_f input,.cp_f select,.cp_f textarea,.cp_bud input{padding:8px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff;min-height:42px;box-sizing:border-box;min-width:0;max-width:100%}'+
'.cp_acts{display:flex;flex-wrap:wrap;gap:8px}.cp_acts .btn,.cp_f .btn,.cp_bt{margin:0;min-height:42px;padding:0 14px;white-space:normal;line-height:1.2}'+
'.cp_st{display:inline-block;font:700 12.5px "Libre Franklin",Arial,sans-serif;padding:4px 10px;border-radius:12px;background:#f0f2f6;color:var(--muted);white-space:nowrap}.cp_st.arrete{background:#e8eef8;color:var(--navy)}.cp_st.approuve{background:#e4f3ea;color:var(--green)}'+
'.cp_g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 6px}.cp_k{border:1px solid var(--line);border-top:3px solid var(--navy);background:#fff;padding:10px 12px;min-width:0}'+
'.cp_k span{display:block;font:700 12.5px "Libre Franklin",Arial,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}.cp_k b{display:block;font:800 19px/1.2 "Libre Franklin",Arial,sans-serif;color:var(--navy);overflow-wrap:anywhere}'+
'.cp_k small{display:block;font-size:13px;color:var(--muted)}.cp_k.ok{border-top-color:var(--green)}.cp_k.ko{border-top-color:var(--brick)}.cp_k.ko b{color:var(--brick)}'+
'.cp_tabs{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 12px}.cp_tabs button{min-height:40px;padding:0 12px;border:1px solid #c6ccd6;background:#fff;color:#222;font:600 14.5px "Source Sans 3",sans-serif;cursor:pointer}'+
'.cp_tabs button[aria-selected=true]{background:var(--navy);border-color:var(--navy);color:#fff}'+
'.cp_cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.cp_bl{background:#fff;border:1px solid var(--line);min-width:0}.cp_bl h3{margin:0;padding:10px 12px;font:800 15px "Libre Franklin",Arial,sans-serif;color:#fff;background:var(--navy)}.cp_bl.rec h3{background:#2f7a3e}'+
'.cp_rub{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:center;padding:10px 12px;border-bottom:1px solid #eef0f4;min-height:52px}.cp_rub span{min-width:0;overflow-wrap:anywhere;font-size:15px}.cp_rub b{font:800 15.5px "Libre Franklin",Arial,sans-serif;white-space:nowrap;text-align:right}'+
'.cp_rub small{grid-column:1/-1;color:var(--muted);font-size:13px}.cp_rub.tot{background:#f6f7f9;cursor:default}.cp_rub.tot span{font-weight:800}'+
'.cp_res{margin:12px 0 0;padding:12px;background:#fff;border:1px solid var(--line);display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;font:800 16px "Libre Franklin",Arial,sans-serif}'+
'.cp_ctl{margin:14px 0 0;padding:12px 14px;background:#fff;border:1px solid var(--line);border-left:5px solid var(--green)}.cp_ctl.ko{border-left-color:var(--brick);background:#fdf3f1}.cp_ctl.na{border-left-color:#c98a00}'+
'.cp_ctl h4,.cp_sec h4{margin:0 0 8px;font:800 14px "Libre Franklin",Arial,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}'+
'.cp_eq{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;font-size:15px}.cp_eq b{white-space:nowrap;text-align:right}.cp_eq .t{border-top:2px solid var(--navy);padding-top:6px;font-weight:800}.cp_ecart{color:var(--brick);font-weight:800}'+
'.cp_note{font-size:14px;color:var(--muted);margin:8px 0 0}.cp_note.bad{color:var(--brick);font-weight:600}.cp_msg{font-size:14.5px;min-height:20px;margin:8px 0 0}.cp_msg.bad{color:var(--brick)}'+
'.cp_vide{background:#fff;border:1px dashed #c6ccd6;padding:16px;color:var(--muted);font-size:15px}'+
'.cp_sec{background:#fff;border:1px solid var(--line);padding:12px 14px;margin:0 0 12px;min-width:0}'+
'.cp_f{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px 12px;align-items:end}.cp_f label{display:grid;gap:3px;font-size:13.5px;color:var(--muted);min-width:0}.cp_f .w{grid-column:1/-1}.cp_f textarea{width:100%;min-height:110px}'+
'.cp_dl{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;font-size:15px;margin:0}.cp_dl dt{min-width:0;overflow-wrap:anywhere}.cp_dl dd{margin:0;font-weight:700;white-space:nowrap;text-align:right}.cp_dl small{display:block;color:var(--muted);font-size:13px;font-weight:400}'+
'.cp_base{display:block;font-size:13px;color:var(--muted,#5f6675);line-height:1.35;margin-top:3px}.cp_alerte{margin:0 0 12px;padding:10px 12px;background:#fff6e5;border-left:4px solid #c27c0e;font-size:14.5px;line-height:1.45}'+
'.cp_bud{display:grid;gap:0}.cp_bud .l{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,1fr) minmax(130px,1fr);gap:8px 12px;align-items:center;padding:8px 0;border-bottom:1px solid #eef0f4;font-size:15px}'+
'.cp_bud .l.h{font:700 12.5px "Libre Franklin",Arial,sans-serif;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}.cp_bud .l span{min-width:0;overflow-wrap:anywhere}.cp_bud .l .n{text-align:right;white-space:nowrap}.cp_bud input{width:100%;text-align:right}.cp_bud .l.t{font-weight:800;border-top:2px solid var(--navy)}'+
'.cp_sv{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}.cp_sv>div{background:#fff;border:1px solid var(--line);border-left:4px solid var(--navy);padding:10px 12px;min-width:0}.cp_sv>div.rec{border-left-color:#2f7a3e}'+
'.cp_sv b{display:block;font:800 15px "Libre Franklin",Arial,sans-serif;color:var(--navy);overflow-wrap:anywhere}.cp_sv .ch{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;font-size:14px;margin-top:6px}.cp_sv .ch em{font-style:normal;text-align:right;white-space:nowrap;font-weight:700}'+
'.cp_bar{height:10px;background:#eef0f4;margin-top:8px;position:relative;overflow:hidden}.cp_bar i{position:absolute;left:0;top:0;bottom:0;background:var(--navy)}.cp_bar i.trop{background:var(--brick)}.cp_sv .pc{font:800 13px "Libre Franklin",Arial,sans-serif;margin-top:4px;color:var(--muted)}'+
'.cp_alerte{padding:12px 14px;background:#fdf3f1;border-left:5px solid var(--brick);font-weight:700;margin:0 0 12px;color:#7a1f14}.cp_okb{padding:12px 14px;background:#eef8f1;border-left:5px solid var(--green);margin:0 0 12px}'+
'.cp_svg{width:100%;height:auto;display:block;background:#fff;border:1px solid var(--line)}'+
'.cp_tm{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin:10px 0}.cp_tm>div{background:#fff;border:1px solid var(--line);padding:8px 10px;min-width:0;font-size:13.5px}.cp_tm b{display:block;font:800 14.5px "Libre Franklin",Arial,sans-serif;overflow-wrap:anywhere}.cp_tm .neg{color:var(--brick)}.cp_tm>div.ss{border-color:var(--brick);background:#fdf3f1}.cp_tm small{display:block;font-size:13px;color:var(--muted);margin-top:2px}'+
'.cp_li{display:grid;gap:0}.cp_li>div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;padding:9px 0;border-bottom:1px solid #eef0f4;font-size:14.5px;align-items:center}.cp_li span{min-width:0;overflow-wrap:anywhere}.cp_li b{white-space:nowrap;text-align:right}.cp_li small{grid-column:1/-1;color:var(--muted);font-size:13px}'+
'.cp_li .acts{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.cp_li .acts select,.cp_li .acts input{padding:6px 8px;border:1px solid #c6ccd6;font:14px "Source Sans 3",sans-serif;min-height:38px;max-width:100%}'+
'.cp_tag{display:inline-block;font:700 12px "Libre Franklin",Arial,sans-serif;padding:2px 8px;border-radius:10px;background:#f0f2f6;color:var(--muted);margin-left:4px}.cp_tag.def{background:#fff3d6;color:#8a5a00}.cp_tag.ex{background:#fbe9e6;color:var(--brick)}.cp_tag.man{background:#e8eef8;color:var(--navy)}'+
'.cp_sb{min-height:38px;padding:0 12px;border:1px solid var(--navy);background:#fff;color:var(--navy);font:700 13.5px "Libre Franklin",Arial,sans-serif;cursor:pointer}.cp_sb.d{border-color:var(--brick);color:var(--brick)}'+
'.cp_ov{position:fixed;inset:0;background:rgba(20,35,60,.35);z-index:80}.cp_ov[hidden],.cp_pan[hidden]{display:none}'+
'.cp_pan{position:fixed;top:0;right:0;bottom:0;width:min(720px,100vw);background:#fff;z-index:81;box-shadow:-8px 0 30px rgba(20,35,60,.2);display:flex;flex-direction:column}'+
'.cp_ph{display:flex;align-items:flex-start;gap:12px;padding:16px 18px 12px;border-bottom:1px solid var(--line);border-top:4px solid var(--navy)}.cp_ph>div{flex:1 1 auto;min-width:0}.cp_ph h3{margin:0;font:800 19px "Libre Franklin",Arial,sans-serif;color:var(--navy);overflow-wrap:anywhere}.cp_ph p{margin:4px 0 0;font-size:14.5px}'+
'.cp_x{flex:0 0 auto;width:44px;height:44px;border:1px solid #c6ccd6;background:#fff;font-size:22px;cursor:pointer;line-height:1}.cp_pb{flex:1 1 auto;overflow-y:auto;padding:12px 18px 28px}'+
'.cp_pdfz{margin:10px 0 0}html.cp_lock,html.cp_lock body{overflow:hidden}'+
'@media(max-width:900px){.cp_g{grid-template-columns:repeat(2,minmax(0,1fr))}.cp_cols{grid-template-columns:minmax(0,1fr)}.cp_tm{grid-template-columns:repeat(3,minmax(0,1fr))}}'+
'@media(max-width:560px){.cp_top>*{flex:1 1 100%}.cp_acts .btn{flex:1 1 100%}.cp_tm{grid-template-columns:repeat(2,minmax(0,1fr))}.cp_pan{width:100vw}.cp_pb{padding:12px 14px 24px}'+
' .cp_bud .l{grid-template-columns:minmax(0,1fr);gap:4px}.cp_bud .l .n{white-space:normal;overflow-wrap:anywhere}.cp_bud .l.h{display:none}.cp_bud .l>span:first-child{grid-column:1/-1;font-weight:700}.cp_bud .l .n{text-align:left}.cp_bud .l .n::before{content:attr(data-l) " : ";color:var(--muted);font-weight:400}.cp_bud .l .in{grid-column:1/-1}}';

function poser(){if(!$("cp_style")){var st=document.createElement("style");st.id="cp_style";st.textContent=STYLE;document.head.appendChild(st);}
  if(!$("cp_pan")){var ov=document.createElement("div");ov.className="cp_ov";ov.id="cp_ov";ov.hidden=true;ov.onclick=fermer;document.body.appendChild(ov);
    var p=document.createElement("aside");p.className="cp_pan";p.id="cp_pan";p.hidden=true;p.setAttribute("role","dialog");p.setAttribute("aria-modal","true");p.setAttribute("aria-labelledby","cp_pt");document.body.appendChild(p);
    p.addEventListener("click",clicPan);p.addEventListener("change",changePan);document.addEventListener("keydown",function(e){if(e.key==="Escape"&&OUV)fermer();});}
  var z=$("cp_box");if(!z||z.dataset.ok)return;z.dataset.ok="1";var y=new Date().getFullYear(),opts="";for(var a=y+1;a>=y-4;a--)opts+='<option value="'+a+'"'+(a===E.an?" selected":"")+'>'+a+'</option>';
  z.innerHTML='<div class="cp_top"><label>Exercice<select id="cp_an" data-aide="L’exercice dont on prépare les comptes (année civile, du 1er janvier au 31 décembre). Le budget présenté avec eux est celui de l’année suivante.">'+opts+'</select></label>'+
    '<div id="cp_stat" role="status"></div><div class="cp_acts"><button type="button" class="btn" id="cp_pdf" data-aide="Crée le PDF officiel des comptes annuels (logo de l’ACRB) : état des recettes et des dépenses au modèle légal, état du patrimoine, droits et engagements, règles d’évaluation. À joindre à la convocation de l’AG.">PDF des comptes annuels</button>'+
    '<button type="button" class="btn o" id="cp_pdfb" data-aide="Crée le PDF du budget de l’exercice suivant, à présenter à l’AG avec les comptes (CSA 3:47).">PDF du budget</button></div></div>'+
    '<div class="cp_pdfz" id="cp_pdfz"></div><div class="cp_g" id="cp_kpi"></div><div class="cp_tabs" id="cp_tabs" role="tablist" aria-label="Volets des comptes annuels"></div><div id="cp_vue"></div><div class="cp_msg" id="cp_msg" role="status"></div>';
  $("cp_an").onchange=function(){E.an=+this.value;E.filtre=null;BU=null;charger();};
  $("cp_tabs").onclick=function(e){var t=e.target.closest("button[data-o]");if(!t)return;E.onglet=t.dataset.o;dessiner();};
  $("cp_pdf").onclick=function(){pdfComptes(this);};$("cp_pdfb").onclick=function(){pdfBudget(this);};
  $("cp_vue").addEventListener("click",clicVue);
  if(window.CADRANS){["etat","patrimoine","suivi","tresorerie"].forEach(function(o){CADRANS.sur("cp_o_"+o,function(){E.onglet=o;E.filtre=null;dessiner();CADRANS.vers($("cp_tabs"));});});
    CADRANS.sur("cp_k_rec",function(){E.onglet="etat";dessiner();pieces("recette");});CADRANS.sur("cp_k_dep",function(){E.onglet="etat";dessiner();pieces("depense");});}}

/* ======================= données ======================= */
function visible(){return /^#\/finances\/comptes-annuels/.test(location.hash);}
var TOUR=0;
function charger(){if(!sb)return;dire("");CHARGE=true;var moi=++TOUR;
  return Promise.all([rpc("acrb_compta_etat",{p_annee:E.an}),rpc("acrb_compta_budget_lire",{p_annee:E.an+1}),rpc("acrb_compta_tresorerie",{p_mois:6}),rpc("acrb_compta_classement")]).then(function(r){if(moi!==TOUR)return;
    D=r[0];BU=r[1];TR=r[2];CL=r[3];ECR=!!(D&&D.peut_ecrire);dessiner();},function(e){if(moi!==TOUR)return;D=null;var v=$("cp_vue");if(v)v.innerHTML='<div class="cp_vide">'+esc(absent(e)?"Le module des comptes annuels n’est pas encore installé dans la base : il manque bce/comptes_annuels.sql.":"Comptes indisponibles : "+((self.ACRB_DS?ACRB_DS.h(e):e.message)||e))+'</div>';$("cp_kpi").innerHTML="";$("cp_tabs").innerHTML="";});}
function lignes(f){return ((D&&D.lignes)||[]).filter(f||function(){return true;});}

function dessiner(){if(!D)return;var c=D.controle||{},ko=c.ecart!=null&&+c.ecart!==0;
  $("cp_stat").innerHTML='<span class="cp_st '+esc(D.statut)+'">'+esc(STATUT[D.statut]||D.statut)+(D.statut==="approuve"&&D.approuve_le?" le "+esc(fmt(D.approuve_le)):"")+'</span> <span class="cp_note">AG au plus tard le '+esc(fmt(D.echeance_ag))+'</span>';
  $("cp_kpi").innerHTML='<div class="cp_k ok" data-cadran="cp_k_rec" data-cadran-aide="Montre toutes les recettes de l’exercice, pièce par pièce."><span>Recettes '+D.annee+'</span><b>'+esc(eur(D.recettes))+'</b><small>'+esc(pl(lignes(function(l){return l.sens==="recette"&&!l.exclu;}).length,"pièce"))+'</small></div>'+
    '<div class="cp_k" data-cadran="cp_k_dep" data-cadran-aide="Montre toutes les dépenses de l’exercice, pièce par pièce."><span>Dépenses '+D.annee+'</span><b>'+esc(eur(D.depenses))+'</b><small>'+esc(pl(lignes(function(l){return l.sens==="depense"&&!l.exclu;}).length,"pièce"))+'</small></div>'+
    '<div class="cp_k'+(+D.resultat<0?" ko":"")+'" data-cadran="cp_o_etat" data-cadran-aide="Ouvre l’état des recettes et des dépenses."><span>Résultat</span><b>'+esc(eur(D.resultat))+'</b><small>'+(+D.resultat<0?"déficit de l’exercice":"excédent de l’exercice")+'</small></div>'+
    '<div class="cp_k '+(c.ecart==null?"":ko?"ko":"ok")+'" data-cadran="cp_o_patrimoine" data-cadran-aide="Ouvre les soldes en banque et le contrôle : solde de début + recettes - dépenses doit donner le solde de fin."><span>Contrôle du solde</span><b>'+(c.ecart==null?"À compléter":ko?"Écart "+esc(eur(c.ecart)):"Juste ✓")+'</b><small>'+(c.ecart==null?"saisissez les soldes en banque":ko?"voir la cause probable":"solde calculé = extrait")+'</small></div>';
  $("cp_tabs").innerHTML=ONGLETS.map(function(o){return '<button type="button" role="tab" data-o="'+o[0]+'" aria-selected="'+(E.onglet===o[0])+'" data-aide="'+esc(o[2])+'">'+esc(o[1])+'</button>';}).join("");
  var v=$("cp_vue");v.innerHTML=({etat:vueEtat,patrimoine:vuePatrimoine,budget:vueBudget,suivi:vueSuivi,tresorerie:vueTresorerie,classement:vueClassement}[E.onglet]||vueEtat)();
  if(window.ESPNAV&&ESPNAV.badge)ESPNAV.badge("c_fcpt",ko?1:0);}

function controleHtml(){var c=D.controle||{},ko=c.ecart!=null&&+c.ecart!==0,na=c.ecart==null;
  var h='<div class="cp_ctl'+(ko?" ko":na?" na":"")+'" id="cp_ctl"><h4>Contrôle de cohérence</h4><div class="cp_eq"><span>Solde au 1er janvier '+D.annee+(c.solde_debut_source&&c.solde_debut_source!=="saisi"?" ("+esc(c.solde_debut_source)+")":"")+'</span><b>'+(c.solde_debut==null?"à saisir":esc(eur(c.solde_debut)))+'</b>'+
    '<span>+ recettes</span><b>'+esc(eur(c.recettes))+'</b><span>- dépenses</span><b>'+esc(eur(c.depenses))+'</b>'+
    '<span class="t">= solde calculé au 31 décembre</span><b class="t">'+(c.solde_fin_calcule==null?"—":esc(eur(c.solde_fin_calcule)))+'</b><span>Solde de l’extrait de compte au 31 décembre</span><b>'+(c.solde_fin_reel==null?"à saisir":esc(eur(c.solde_fin_reel)))+'</b>'+
    (c.ecart!=null?'<span>Écart</span><b class="'+(ko?"cp_ecart":"")+'">'+esc(eur(c.ecart))+'</b>':"")+'</div>';
  if(ko)h+='<p class="cp_note bad">Cause probable : '+esc(c.cause||"")+'</p>';else if(na)h+='<p class="cp_note">Saisissez les soldes des extraits de compte (onglet « Patrimoine et annexe ») pour vérifier que tout l’argent est inscrit.</p>';else h+='<p class="cp_note">Tout l’argent entré et sorti est inscrit : le solde calculé est égal à l’extrait.</p>';
  return h+'</div>';}

function vueEtat(){var T=D.totaux||{},T1=D.totaux_precedent||{},P=D.postes||[];
  function bloc(sens,titre){var ps=P.filter(function(p){return p.sens===sens;}),tot=0,tot1=0;var h='<div class="cp_bl'+(sens==="recette"?" rec":"")+'"><h3>'+titre+'</h3>';
    ps.forEach(function(p){var n=lignes(function(l){return l.rubrique===p.code&&!l.exclu;}).length;tot+=+T[p.code]||0;tot1+=+T1[p.code]||0;
      h+='<div class="cp_rub" data-cadran="cp_r_'+p.code+'" data-cadran-aide="Montre les pièces rangées dans « '+esc(p.libelle)+' »."><span>'+esc(p.libelle)+'</span><b>'+esc(eur(T[p.code]))+'</b><small>'+esc(pl(n,"pièce"))+' · '+(D.annee-1)+' : '+esc(eur(T1[p.code]))+'</small></div>';});
    return h+'<div class="cp_rub tot"><span>Total des '+(sens==="recette"?"recettes":"dépenses")+'</span><b>'+esc(eur(tot))+'</b><small>'+(D.annee-1)+' : '+esc(eur(tot1))+'</small></div></div>';}
  var h='<p class="cp_note">Schéma légal de la comptabilité simplifiée des petites associations (AR d’exécution du CSA, annexe 8). Chaque montant compte à la date où l’argent est entré ou sorti. Touchez une rubrique pour voir ses pièces.</p>';
  if(+D.lignes_par_defaut)h+='<p class="cp_note bad" data-cadran="cp_def" data-cadran-aide="Montre les pièces classées par défaut, à vérifier.">'+esc(pl(+D.lignes_par_defaut,"pièce classée","pièces classées"))+' par défaut, faute de règle : à vérifier (Services et biens divers ou Autres recettes).</p>';
  h+='<div class="cp_cols">'+bloc("depense","Dépenses")+bloc("recette","Recettes")+'</div>';
  h+='<div class="cp_res"><span>Résultat de l’exercice '+D.annee+'</span><span'+(+D.resultat<0?' class="cp_ecart"':'')+'>'+esc(eur(D.resultat))+'</span></div>'+controleHtml();
  var t=D.taille||{};h+='<p class="cp_note">'+(t.petite?"Recettes sous le seuil de 391 000 € : petite association (comptabilité simplifiée). ":"Recettes au-dessus de 391 000 € : vérifiez avec le comptable si l’ACRB reste une petite association. ")+esc(t.texte||"")+'.</p>';
  if(D.banque_branchee)h+='<p class="cp_note">Les mouvements bancaires non rapprochés sont inclus (module banque).</p>';
  return h;}

function champ(k,lib,val,aide,type){return '<label>'+esc(lib)+'<input id="cp_'+k+'" inputmode="decimal" '+(type?'type="'+type+'" ':'')+'value="'+esc(val==null?"":String(val).replace(".",","))+'"'+(ECR&&D.statut!=="approuve"?"":" disabled")+' data-aide="'+esc(aide)+'"></label>';}
function vuePatrimoine(){var P=D.patrimoine||{},S=P.saisie||{},c=D.controle||{},dr=D.droits||{},ro=!ECR||D.statut==="approuve";
  var h=controleHtml().replace('class="cp_ctl','class="cp_ctl cp_sec');
  h+='<div class="cp_sec"><h4>État du patrimoine au 31/12/'+D.annee+'</h4><div class="cp_cols"><div><h4>Avoirs</h4><dl class="cp_dl">'+PAT_AV.map(function(a){var x=P[a[0]],s="";
      if(a[0]==="creances")s="factures émises non encaissées : "+eur(P.creances_factures);if(a[0]==="valeurs_disponibles")s=P.valeurs_disponibles_source==="extrait"?"extrait de compte":P.valeurs_disponibles_source==="calculé"?"solde calculé (saisissez l’extrait)":"à saisir";
      return '<dt>'+esc(a[1])+(s?'<small>'+esc(s)+'</small>':"")+'</dt><dd>'+(x==null?"—":esc(eur(x)))+'</dd>';}).join("")+'</dl></div>'+
    '<div><h4>Dettes</h4><dl class="cp_dl">'+PAT_DE.map(function(a){var x=P[a[0]],s="";if(a[0]==="dettes_fournisseurs")s="factures d’achat non payées : "+eur(P.dettes_fournisseurs_factures);if(a[0]==="autres_dettes"&&+P.notes_credit_a_rembourser)s="dont notes de crédit à rembourser : "+eur(P.notes_credit_a_rembourser);
      return '<dt>'+esc(a[1])+(s?'<small>'+esc(s)+'</small>':"")+'</dt><dd>'+esc(eur(x))+'</dd>';}).join("")+'</dl></div></div></div>';
  h+='<div class="cp_sec"><h4>Soldes et biens'+(ro?" (lecture)":" à saisir")+'</h4><div class="cp_f">'+
    champ("solde_debut","Solde en banque et en caisse au 1er janvier",c.solde_debut_source==="saisi"?c.solde_debut:"","Total des comptes de l’ACRB (et de la caisse) au 1er janvier, lu sur l’extrait. Vide : repris du solde de fin de l’année précédente.")+
    champ("solde_fin_reel","Solde de l’extrait au 31 décembre",c.solde_fin_reel,"Le solde réel lu sur l’extrait de compte au 31 décembre : il sert au contrôle de cohérence.")+
    [["immeubles","Immeubles"],["machines","Machines, installations et outillage"],["mobilier","Mobilier et matériel roulant"],["stocks","Stocks"],["creances_autres","Autres créances (hors factures)"],["placements","Placements de trésorerie"],["autres_avoirs","Autres avoirs"],
     ["dettes_financieres","Dettes financières (emprunts)"],["dettes_fournisseurs_autres","Autres dettes fournisseurs (hors Peppol)"],["dettes_membres","Dettes à l’égard des membres"],["dettes_fiscales","Dettes d’impôts, de rémunérations, charges sociales"],["autres_dettes","Autres dettes"]]
      .map(function(a){return champ("p_"+a[0],a[1],S[a[0]],"Montant au 31 décembre, évalué selon les règles d’évaluation ci-dessous. Vide = 0.");}).join("")+'</div></div>';
  h+='<div class="cp_sec"><h4>Droits et engagements importants</h4><div class="cp_f">'+DROITS.map(function(d){return '<label class="w">'+esc(d[1])+'<input id="cp_d_'+d[0]+'" value="'+esc(dr[d[0]]||"")+'"'+(ro?" disabled":"")+' data-aide="Décrivez en une phrase (montant, qui, jusqu’à quand). Vide = néant."></label>';}).join("")+'</div></div>';
  h+='<div class="cp_sec"><h4>Annexe</h4><div class="cp_f"><label class="w">Résumé des règles d’évaluation'+(D.regles_proposees?" (texte proposé : à adopter par le conseil)":"")+'<textarea id="cp_regles"'+(ro?" disabled":"")+' data-aide="Les règles fixées par le conseil d’administration pour évaluer les biens et les dettes (AR CSA art. 3:178). Un texte fondé sur l’avis CNC 2020/05 est proposé tant que le conseil n’a rien écrit.">'+esc(D.regles_evaluation||"")+'</textarea></label>'+
    '<label class="w">Informations complémentaires<textarea id="cp_infos"'+(ro?" disabled":"")+' data-aide="Ce qui aide à comprendre les comptes : événement important, changement de méthode, bénévolat, litige…">'+esc(D.informations||"")+'</textarea></label></div>'+
    (ro?"":'<div class="cp_acts" style="margin-top:10px"><button type="button" class="btn" data-a="pat" data-aide="Enregistre les soldes, le patrimoine, les droits et engagements et l’annexe de l’exercice. Le contrôle de cohérence se recalcule aussitôt.">Enregistrer</button></div>')+'</div>';
  h+='<div class="cp_sec"><h4>Étapes légales</h4><p class="cp_note" style="margin-top:0">Le conseil arrête les comptes et le budget, puis l’assemblée générale les approuve dans les 6 mois après la clôture (au plus tard le '+esc(fmt(D.echeance_ag))+'), avec un vote séparé sur la décharge (statuts, art. 23). Une fois approuvés, les comptes ne se modifient plus.</p>';
  if(ECR&&D.statut!=="approuve")h+='<div class="cp_f"><label>Date<input type="date" id="cp_sdate" max="'+auj()+'" value="'+auj()+'" data-aide="Date de la réunion du conseil (arrêt) ou de l’assemblée générale (approbation)."></label><label>Référence du PV de l’AG<input id="cp_sref" placeholder="ex. PV AG-2026-01" data-aide="Numéro du procès-verbal de l’assemblée générale qui a approuvé les comptes (Réunions et PV)."></label>'+
    '<button type="button" class="btn o" data-a="arrete" data-aide="Note que le conseil d’administration a arrêté ces comptes à la date choisie.">Arrêtés par le conseil</button><button type="button" class="btn" data-a="approuve" data-aide="Note l’approbation par l’assemblée générale (date et PV obligatoires) et verrouille l’exercice. Deux touchers : le premier demande confirmation.">Approuvés par l’AG</button></div>';
  else if(D.statut==="approuve")h+='<p class="cp_note">Approuvés par l’assemblée générale le '+esc(fmt(D.approuve_le))+' ('+esc(D.reference_ag||"")+').</p>';
  return h+'</div>';}

function vueBudget(){if(!BU)return '<div class="cp_vide">Budget en cours de chargement…</div>';var L=BU.lignes||[],an=BU.annee,ro=!BU.peut_ecrire;
  var h='<p class="cp_note">Budget '+an+' à présenter à l’assemblée générale avec les comptes '+(an-1)+' (CSA 3:47 § 1er). '+(BU.prerempli?"<b>Proposition pré-remplie</b> à partir du réalisé "+(an-1)+", des cotisations réellement payées et des dépenses inscrites à l’ordre du jour de l’AG ; la base de chaque montant est écrite sous la rubrique. Ajustez puis enregistrez.":"Enregistré"+(BU.maj&&BU.maj.le?" le "+esc(fmt(BU.maj.le))+(BU.maj.par?" par "+esc(BU.maj.par):""):"")+".")+'</p>';
  (BU.constats||[]).forEach(function(c){h+='<div class="cp_alerte" role="note">'+esc(c.texte)+'</div>';});
  h+='<div class="cp_sec"><div class="cp_bud" id="cp_bud"><div class="l h"><span>Rubrique</span><span class="n">Réalisé '+(an-1)+'</span><span class="n">Budget '+(an-1)+'</span><span class="n">Budget '+an+'</span></div>';
  ["depense","recette"].forEach(function(sens){var tR=0,tB=0,tN=0;h+='<div class="l h" style="display:grid"><span>'+(sens==="recette"?"Recettes":"Dépenses")+'</span></div>';
    L.filter(function(l){return l.sens===sens;}).forEach(function(l){tR+=+l.realise_precedent||0;tB+=+l.budget_precedent||0;tN+=+l.montant||0;
      h+='<div class="l"><span>'+esc(l.libelle)+(l.base&&!/^Réalisé( \d{4})?\.$/.test(l.base)&&(BU.prerempli||+l.montant!==+l.realise_precedent)?'<small class="cp_base">'+esc(l.base)+'</small>':'')+'</span><span class="n" data-l="Réalisé '+(an-1)+'">'+esc(eur(l.realise_precedent))+'</span><span class="n" data-l="Budget '+(an-1)+'">'+(l.budget_precedent==null?"—":esc(eur(l.budget_precedent)))+'</span><span class="in"><input inputmode="decimal" data-b="'+l.code+'" aria-label="Budget '+an+' : '+esc(l.libelle)+'" value="'+esc(String(l.montant==null?0:l.montant).replace(".",","))+'"'+(ro?" disabled":"")+' data-aide="Montant prévu pour '+esc(l.libelle)+' en '+an+'."></span></div>';});
    h+='<div class="l t"><span>Total des '+(sens==="recette"?"recettes":"dépenses")+'</span><span class="n" data-l="Réalisé">'+esc(eur(tR))+'</span><span class="n" data-l="Budget '+(an-1)+'">'+esc(eur(tB))+'</span><span class="n" data-l="Budget '+an+'" id="cp_bt_'+sens+'">'+esc(eur(tN))+'</span></div>';});
  h+='</div><div class="cp_res"><span>Résultat prévu '+an+'</span><span id="cp_bres"></span></div><p class="cp_note">Statuts, art. 15 : toute dépense de plus de 12 500 € demande l’accord de l’assemblée générale aux deux tiers des voix.</p>'+
    (ro?'<p class="cp_note">Seul le trésorier prépare et enregistre le budget.</p>':'<div class="cp_acts" style="margin-top:10px"><button type="button" class="btn" data-a="budget" data-aide="Enregistre le budget '+an+', rubrique par rubrique. Il apparaît ensuite dans le PDF du budget et dans le suivi budget/réalisé.">Enregistrer le budget '+an+'</button></div>')+'</div>';
  setTimeout(totBudget,0);return h;}
function totBudget(){var t={recette:0,depense:0};(BU&&BU.lignes||[]).forEach(function(l){var i=document.querySelector('#cp_bud input[data-b="'+l.code+'"]'),v=i?num(i.value):l.montant;t[l.sens]+=isNaN(v)||v==null?0:v;});
  var r=$("cp_bt_recette"),d=$("cp_bt_depense"),s=$("cp_bres");if(r)r.textContent=eur(t.recette);if(d)d.textContent=eur(t.depense);if(s){s.textContent=eur(t.recette-t.depense);s.className=t.recette-t.depense<0?"cp_ecart":"";}}

function vueSuivi(){var S=D.suivi||[];var h='<p class="cp_note">Budget '+D.annee+' face au réalisé à ce jour. Touchez une rubrique pour voir ses pièces.'+(S.some(function(s){return s.budget!=null;})?"":" Aucun budget n’est enregistré pour "+D.annee+" : préparez-le dans l’onglet « Budget » de l’exercice "+(D.annee-1)+".")+'</p><div class="cp_sv">';
  S.forEach(function(s){var pc=s.pct==null?null:+s.pct,trop=pc!=null&&pc>100&&s.sens==="depense";
    h+='<div class="'+(s.sens==="recette"?"rec":"")+'" data-cadran="cp_r_'+s.code+'" data-cadran-aide="Montre les pièces de « '+esc(s.libelle)+' »."><b>'+esc(s.libelle)+'</b><div class="ch"><span>Budget</span><em>'+(s.budget==null?"—":esc(eur(s.budget)))+'</em><span>Réalisé</span><em>'+esc(eur(s.realise))+'</em><span>Écart</span><em'+(trop?' class="cp_ecart"':'')+'>'+(s.ecart==null?"—":esc(eur(s.ecart)))+'</em></div>'+
      '<div class="cp_bar" aria-hidden="true"><i'+(trop?' class="trop"':'')+' style="width:'+Math.min(100,pc||0)+'%"></i></div><div class="pc">'+(pc==null?"sans budget":esc(String(pc).replace(".",","))+" % "+(s.sens==="recette"?"atteint":"consommé"))+'</div></div>';});
  return h+'</div>';}

function graphe(){var M=TR.mois||[],cw=($("cp_vue")&&$("cp_vue").clientWidth)||720,W=Math.min(720,Math.max(300,cw)),H=W<500?220:260,pl0=W<500?62:74,pr=16,pt=18,pb=34;if(!M.length)return "";
  var vals=[+TR.depart].concat(M.map(function(m){return +m.fin;})).concat([+TR.seuil]),mx=Math.max.apply(null,vals),mn=Math.min.apply(null,vals.concat([0]));if(mx===mn)mx=mn+1;var pad=(mx-mn)*0.08;mx+=pad;mn-=mn<0?pad:0;
  var X=function(i){return pl0+i*(W-pl0-pr)/M.length;},Y=function(v){return pt+(mx-v)*(H-pt-pb)/(mx-mn);},pts=[[X(0),Y(+TR.depart)]].concat(M.map(function(m,i){return [X(i+1),Y(+m.fin)];}));
  var s='<svg class="cp_svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Solde prévu en fin de mois, sur '+M.length+' mois">';
  [mx,(mx+mn)/2,mn].forEach(function(v){s+='<line x1="'+pl0+'" x2="'+(W-pr)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#eef0f4"/><text x="'+(pl0-6)+'" y="'+(Y(v)+4)+'" font-size="12" text-anchor="end" fill="#5f6675">'+esc(Math.round(v).toLocaleString("fr-BE"))+' €</text>';});
  if(mn<0)s+='<line x1="'+pl0+'" x2="'+(W-pr)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="#5f6675"/>';
  s+='<line x1="'+pl0+'" x2="'+(W-pr)+'" y1="'+Y(+TR.seuil)+'" y2="'+Y(+TR.seuil)+'" stroke="#b23a2b" stroke-dasharray="6 5"/><text x="'+(W-pr)+'" y="'+(Y(+TR.seuil)-5)+'" font-size="12" text-anchor="end" fill="#b23a2b">seuil '+esc(eurP(TR.seuil))+'</text>';
  s+='<polyline fill="none" stroke="#14233c" stroke-width="2.5" points="'+pts.map(function(p){return p[0].toFixed(1)+","+p[1].toFixed(1);}).join(" ")+'"/>';
  pts.forEach(function(p,i){var v=i?+M[i-1].fin:+TR.depart,b=v<+TR.seuil;s+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="5" fill="'+(b?"#b23a2b":"#14233c")+'"/>';});
  s+='<text x="'+X(0)+'" y="'+(H-12)+'" font-size="12" text-anchor="middle" fill="#5f6675">auj.</text>';M.forEach(function(m,i){s+='<text x="'+X(i+1)+'" y="'+(H-12)+'" font-size="12" text-anchor="middle" fill="#5f6675">'+esc(moisLib(m.mois).replace(/ \d{4}$/,""))+'</text>';});
  return s+'</svg>';}
function vueTresorerie(){if(!TR)return '<div class="cp_vide">Trésorerie en cours de chargement…</div>';var M=TR.mois||[],MV=TR.mouvements||[];
  var h=TR.alerte?'<div class="cp_alerte" role="alert">'+esc(TR.alerte)+'</div>':'<div class="cp_okb">Le solde prévu reste au-dessus du seuil de '+esc(eur(TR.seuil))+' sur les '+M.length+' prochains mois.</div>';
  h+='<p class="cp_note">Départ : '+esc(eur(TR.depart))+' ('+esc(TR.depart_source)+'). Entrées : factures à encaisser à leur échéance, domiciliations prévues, espaces sponsorisés en attente. Sorties : factures d’achat à payer, notes de crédit à rembourser, dépenses récurrentes.</p>'+graphe();
  h+='<div class="cp_tm">'+M.map(function(m){return '<div class="'+(m.sous_seuil?"ss":"")+'"><span>'+esc(moisLib(m.mois))+'</span><b class="'+(+m.fin<0?"neg":"")+'">'+esc(eur(m.fin))+'</b><small>+ '+esc(eur(m.entrees))+'<br>- '+esc(eur(m.sorties))+'</small></div>';}).join("")+'</div>';
  h+='<div class="cp_sec"><h4>Mouvements prévus · '+MV.length+'</h4>'+(MV.length?'<div class="cp_li">'+MV.map(function(x){return '<div><span>'+esc(x.libelle)+'</span><b'+(x.sens==="sortie"?' class="cp_ecart"':'')+'>'+(x.sens==="sortie"?"- ":"+ ")+esc(eur(x.montant))+'</b><small>'+esc(fmt(x.le))+'</small></div>';}).join("")+'</div>':'<p class="cp_note">Aucun mouvement prévu.</p>')+'</div>';
  if(TR.peut_ecrire)h+='<div class="cp_sec"><h4>Réglages</h4><div class="cp_f"><label>Solde bancaire aujourd’hui<input id="cp_sbq" inputmode="decimal" value="" placeholder="'+esc(String(TR.depart).replace(".",","))+'" data-aide="Le solde lu ce jour sur le compte de l’ACRB : la prévision part de là. Vide : calculé à partir du solde au 1er janvier."></label>'+
    '<label>Seuil d’alerte<input id="cp_seuil" inputmode="decimal" value="'+esc(String(TR.seuil).replace(".",","))+'" data-aide="En dessous de ce solde prévu, l’écran affiche une alerte rouge."></label><button type="button" class="btn" data-a="treso" data-aide="Enregistre le solde du jour et le seuil, puis recalcule la prévision.">Enregistrer</button></div></div>';
  return h;}

function vueClassement(){if(!CL)return "";var P=CL.postes||[],ro=!CL.peut_ecrire;
  var opt=function(sens,sel,vide){return (vide?'<option value="">'+esc(vide)+'</option>':"")+P.filter(function(p){return !sens||p.sens===sens;}).map(function(p){return '<option value="'+p.code+'"'+(p.code===sel?" selected":"")+'>'+esc(p.libelle)+'</option>';}).join("");};
  var h='<div class="cp_sec"><h4>Règles de classement · '+(CL.regles||[]).length+'</h4><p class="cp_note" style="margin-top:0">Une pièce dont le texte (objet, fournisseur, nature, libellé) contient le mot recherché va dans la rubrique indiquée. La règle de plus petite priorité gagne. Sans règle : Services et biens divers ou Autres recettes.</p><div class="cp_li">'+
    (CL.regles||[]).map(function(r){return '<div><span>'+(r.sens==="recette"?"Recette":"Dépense")+' · '+esc(mots(r.motif))+(r.source!=="*"?" · "+esc(SRC[r.source]||r.source):"")+' → <b style="white-space:normal">'+esc(poste(r.rubrique).libelle)+'</b>'+(r.actif?"":'<span class="cp_tag ex">éteinte</span>')+'</span><b>priorité '+r.priorite+'</b>'+
      (r.note?'<small>'+esc(r.note)+'</small>':"")+(ro?"":'<div class="acts"><button type="button" class="cp_sb'+(r.actif?" d":"")+'" data-a="regle_actif" data-id="'+r.id+'" data-v="'+(!r.actif)+'" data-aide="'+(r.actif?"Éteint cette règle : les pièces qu’elle rangeait sont reclassées par les autres règles.":"Rallume cette règle.")+'">'+(r.actif?"Éteindre":"Rallumer")+'</button></div>')+'</div>';}).join("")+'</div>';
  if(!ro)h+='<div class="cp_f" style="margin-top:10px"><label>Sens<select id="cp_rs" data-aide="Recette ou dépense : la rubrique doit être du même sens."><option value="depense">Dépense</option><option value="recette">Recette</option></select></label><label>Mot ou expression<input id="cp_rm" placeholder="ex. loyer|location" data-aide="Le mot à reconnaître (plusieurs mots séparés par | ). Majuscules et minuscules indifférentes."></label>'+
    '<label>Rubrique<select id="cp_rr" data-aide="La rubrique du modèle légal où ranger les pièces reconnues.">'+opt("","D3")+'</select></label><label>Priorité<input id="cp_rp" inputmode="numeric" value="50" data-aide="Plus le nombre est petit, plus la règle passe avant les autres."></label><button type="button" class="btn" data-a="regle" data-aide="Ajoute la règle : le classement de toutes les pièces se recalcule aussitôt.">Ajouter la règle</button></div>';
  h+='</div><div class="cp_sec"><h4>Opérations saisies à la main · '+(CL.operations||[]).length+'</h4><p class="cp_note" style="margin-top:0">Pour l’argent qui n’a pas de facture dans la plateforme : subside encaissé, don, frais bancaires, intérêts, caisse.</p><div class="cp_li">'+
    (CL.operations||[]).map(function(o){return '<div><span>'+esc(o.libelle)+(o.statut==="annulee"?'<span class="cp_tag ex">annulée</span>':"")+'</span><b>'+(o.sens==="depense"?"- ":"+ ")+esc(eur(o.montant))+'</b><small>'+esc(fmt(o.le))+(o.tiers?" · "+esc(o.tiers):"")+(o.rubrique?" · "+esc(poste(o.rubrique).libelle):" · classement automatique")+(o.piece?" · pièce "+esc(o.piece):"")+'</small>'+
      (ro||o.statut==="annulee"?"":'<div class="acts"><input id="cp_om_'+o.id+'" placeholder="motif de l’annulation" aria-label="Motif de l’annulation" data-aide="Pourquoi cette opération est annulée (elle reste visible, barrée)."><button type="button" class="cp_sb d" data-a="op_annuler" data-id="'+o.id+'" data-aide="Annule l’opération (rien n’est effacé) avec le motif indiqué.">Annuler</button></div>')+'</div>';}).join("")+'</div>';
  if(!ro)h+='<div class="cp_f" style="margin-top:10px"><label>Date<input type="date" id="cp_ol" max="'+auj()+'" value="'+auj()+'" data-aide="Date de l’opération sur l’extrait de compte."></label><label>Sens<select id="cp_os" data-aide="Recette (argent reçu) ou dépense (argent payé)."><option value="recette">Recette</option><option value="depense">Dépense</option></select></label>'+
    '<label>Montant<input id="cp_om" inputmode="decimal" placeholder="0,00" data-aide="Montant positif, en euros."></label><label>Libellé<input id="cp_ob" placeholder="ex. Subside commune 2026" data-aide="Ce que c’est, comme sur l’extrait."></label><label>Tiers<input id="cp_ot" data-aide="Qui a payé ou qui a été payé (facultatif)."></label>'+
    '<label>Rubrique<select id="cp_or" data-aide="Vide : rangée par les règles de classement.">'+opt("","","Automatique")+'</select></label><button type="button" class="btn" data-a="op" data-aide="Inscrit l’opération dans les comptes de l’exercice de sa date.">Inscrire</button></div>';
  h+='</div><div class="cp_sec"><h4>Dépenses et recettes récurrentes · '+(CL.recurrences||[]).length+'</h4><p class="cp_note" style="margin-top:0">Elles servent à la trésorerie prévisionnelle (loyer, hébergement, assurance…). N’y mettez pas ce qui arrive déjà en facture par Peppol.</p><div class="cp_li">'+
    (CL.recurrences||[]).map(function(c){return '<div><span>'+esc(c.libelle)+(c.actif?"":'<span class="cp_tag ex">arrêtée</span>')+'</span><b>'+(c.sens==="recette"?"+ ":"- ")+esc(eur(c.montant))+'</b><small>'+esc(c.frequence)+', le '+c.jour+' · depuis le '+esc(fmt(c.debut))+(c.fin?" jusqu’au "+esc(fmt(c.fin)):"")+'</small>'+
      (ro?"":'<div class="acts"><button type="button" class="cp_sb'+(c.actif?" d":"")+'" data-a="rec_actif" data-id="'+c.id+'" data-v="'+(!c.actif)+'" data-aide="'+(c.actif?"Arrête cette récurrence : elle sort de la prévision.":"Remet cette récurrence dans la prévision.")+'">'+(c.actif?"Arrêter":"Reprendre")+'</button></div>')+'</div>';}).join("")+'</div>';
  if(!ro)h+='<div class="cp_f" style="margin-top:10px"><label>Libellé<input id="cp_cl" placeholder="ex. Assurance RC" data-aide="Nom de la dépense ou recette qui revient."></label><label>Montant<input id="cp_cm" inputmode="decimal" data-aide="Montant de chaque échéance."></label>'+
    '<label>Sens<select id="cp_cs" data-aide="Dépense ou recette."><option value="depense">Dépense</option><option value="recette">Recette</option></select></label><label>Fréquence<select id="cp_cf" data-aide="Tous les mois, tous les trois mois ou une fois par an."><option value="mensuelle">Mensuelle</option><option value="trimestrielle">Trimestrielle</option><option value="annuelle">Annuelle</option></select></label>'+
    '<label>Jour du mois<input id="cp_cj" inputmode="numeric" value="1" data-aide="Jour de l’échéance, de 1 à 28."></label><label>À partir du<input type="date" id="cp_cd" value="'+auj()+'" data-aide="Date de la première échéance."></label><button type="button" class="btn" data-a="rec" data-aide="Ajoute la récurrence à la trésorerie prévisionnelle.">Ajouter</button></div>';
  return h+'</div>';}

/* l'expression d'une règle en mots simples : « cotisation|adh[ée]sion » → mots : cotisation, adhésion */
function mots(m){m=String(m||"");if(m==="."||m===".*")return "toutes les pièces";
  var l=m.replace(/\\[mM]/g,"").replace(/[()]/g,"").replace(/\[([^\]])[^\]]*\]/g,"$1").replace(/\?/g,"").split("|").map(function(x){return x.trim();}).filter(Boolean);
  return (l.length>1?"mots : ":"mot : ")+l.join(", ");}

/* ======================= gestes ======================= */
function val(id){var e=$(id);return e?e.value:"";}
function ecrire(btn,promesse,ok){if(PRET)return;PRET=true;if(btn)btn.disabled=true;dire("Enregistrement…");
  promesse.then(function(){PRET=false;if(btn)btn.disabled=false;return charger();}).then(function(){dire(ok);},function(e){PRET=false;if(btn)btn.disabled=false;dire("Non enregistré : "+(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e),1);});}
function clicVue(e){var b=e.target.closest("button[data-a]");if(!b)return;var a=b.dataset.a;
  if(a==="pat"){var p={solde_debut:val("cp_solde_debut"),solde_fin_reel:val("cp_solde_fin_reel"),patrimoine:{},droits:{},regles_evaluation:val("cp_regles"),informations:val("cp_infos")};
    ["immeubles","machines","mobilier","stocks","creances_autres","placements","autres_avoirs","dettes_financieres","dettes_fournisseurs_autres","dettes_membres","dettes_fiscales","autres_dettes"].forEach(function(k){p.patrimoine[k]=val("cp_p_"+k);});
    DROITS.forEach(function(d){p.droits[d[0]]=val("cp_d_"+d[0]);});
    if(D.regles_proposees&&p.regles_evaluation===D.regles_evaluation)delete p.regles_evaluation;
    ecrire(b,rpc("acrb_compta_exercice_regler",{p_annee:E.an,p:p}),"Exercice "+E.an+" enregistré.");}
  else if(a==="arrete")ecrire(b,rpc("acrb_compta_exercice_statut",{p_annee:E.an,p_statut:"arrete",p_date:val("cp_sdate")||null,p_reference:null}),"Comptes notés comme arrêtés par le conseil.");
  else if(a==="approuve"){if(!b.dataset.pret){b.dataset.pret="1";b.textContent="Confirmer : approuvés (verrouille)";setTimeout(function(){if(b.isConnected&&b.dataset.pret){delete b.dataset.pret;b.textContent="Approuvés par l’AG";}},8000);return;}
    ecrire(b,rpc("acrb_compta_exercice_statut",{p_annee:E.an,p_statut:"approuve",p_date:val("cp_sdate")||null,p_reference:val("cp_sref")}),"Comptes approuvés par l’AG : l’exercice est verrouillé.");}
  else if(a==="budget"){var L=[],bad=null;document.querySelectorAll("#cp_bud input[data-b]").forEach(function(i){var v=num(i.value);if(isNaN(v)||v<0)bad=i;L.push({code:i.dataset.b,montant:v==null?0:v});});
    if(bad){dire("Montant invalide : "+bad.getAttribute("aria-label"),1);bad.focus();return;}ecrire(b,rpc("acrb_compta_budget_enregistrer",{p_annee:E.an+1,p_lignes:L}),"Budget "+(E.an+1)+" enregistré.");}
  else if(a==="treso"){var s=val("cp_sbq").trim(),pr=[];if(s)pr.push(rpc("acrb_compta_parametre_regler",{p_cle:"solde_bancaire",p_valeur:{montant:s,le:auj()}}));pr.push(rpc("acrb_compta_parametre_regler",{p_cle:"seuil_alerte",p_valeur:val("cp_seuil")}));
    ecrire(b,Promise.all(pr),"Réglages de trésorerie enregistrés.");}
  else if(a==="regle")ecrire(b,rpc("acrb_compta_regle_enregistrer",{p:{sens:val("cp_rs"),motif:val("cp_rm"),rubrique:val("cp_rr"),priorite:+val("cp_rp")||50}}),"Règle ajoutée : classement recalculé.");
  else if(a==="regle_actif")ecrire(b,rpc("acrb_compta_regle_enregistrer",{p:{id:+b.dataset.id,actif:b.dataset.v==="true"}}),"Règle mise à jour.");
  else if(a==="op")ecrire(b,rpc("acrb_compta_operation_ajouter",{p:{le:val("cp_ol"),sens:val("cp_os"),montant:val("cp_om"),libelle:val("cp_ob"),tiers:val("cp_ot"),rubrique:val("cp_or")}}),"Opération inscrite.");
  else if(a==="op_annuler")ecrire(b,rpc("acrb_compta_operation_annuler",{p_id:+b.dataset.id,p_motif:val("cp_om_"+b.dataset.id)}),"Opération annulée.");
  else if(a==="rec")ecrire(b,rpc("acrb_compta_recurrence_enregistrer",{p:{libelle:val("cp_cl"),montant:val("cp_cm"),sens:val("cp_cs"),frequence:val("cp_cf"),jour:+val("cp_cj")||1,debut:val("cp_cd")}}),"Récurrence ajoutée.");
  else if(a==="rec_actif")ecrire(b,rpc("acrb_compta_recurrence_enregistrer",{p:{id:+b.dataset.id,actif:b.dataset.v==="true"}}),"Récurrence mise à jour.");}
document.addEventListener("input",function(e){if(e.target.closest&&e.target.closest("#cp_bud"))totBudget();});

/* ======================= pièces d'une rubrique (panneau) ======================= */
function pieces(cle){OUV=cle;var L,titre;if(/^[RD]\d$/.test(cle)){L=lignes(function(l){return l.rubrique===cle;});titre=poste(cle).libelle;}
  else if(cle==="defaut"){L=lignes(function(l){return l.regle_id==null&&!l.manuel&&!l.exclu;});titre="Pièces classées par défaut";}
  else{L=lignes(function(l){return l.sens===cle;});titre=cle==="recette"?"Toutes les recettes":"Toutes les dépenses";}
  var tot=L.filter(function(l){return !l.exclu;}).reduce(function(s,l){return s+(+l.montant||0);},0),P=D.postes||[];
  var h='<div class="cp_ph"><div><h3 id="cp_pt">'+esc(titre)+'</h3><p>Exercice '+D.annee+' · '+esc(pl(L.length,"pièce"))+' · '+esc(eur(tot))+'</p></div><button type="button" class="cp_x" id="cp_x" aria-label="Fermer" data-aide="Ferme la liste (touche Échap).">×</button></div><div class="cp_pb">';
  h+=L.length?'<div class="cp_li">'+L.map(function(l){var tag=l.exclu?'<span class="cp_tag ex">exclue</span>':l.manuel?'<span class="cp_tag man">classée à la main</span>':l.regle_id==null?'<span class="cp_tag def">par défaut</span>':"";
    return '<div data-l="'+esc(l.source+":"+l.source_id)+'"><span>'+esc(l.libelle||"(sans libellé)")+tag+'</span><b>'+esc(eur(l.montant))+'</b><small>'+esc(fmt(l.le))+' · '+esc(SRC[l.source]||l.source)+(l.piece?" · "+esc(l.piece):"")+(l.tiers?" · "+esc(l.tiers):"")+(l.exclu&&l.motif?" · exclue : "+esc(l.motif):"")+(!/^[RD]\d$/.test(cle)?" · "+esc(poste(l.rubrique).libelle):"")+'</small>'+
      (ECR&&D.statut!=="approuve"?'<div class="acts"><select data-rub="'+esc(l.source)+'" data-id="'+esc(l.source_id)+'" aria-label="Rubrique de cette pièce" data-aide="Range cette pièce dans une autre rubrique. « Automatique » la rend aux règles de classement.">'+
        '<option value="">Automatique ('+esc(poste(l.auto).libelle)+')</option>'+P.filter(function(p){return p.sens===l.sens;}).map(function(p){return '<option value="'+p.code+'"'+(l.manuel&&l.rubrique===p.code&&l.source!=="operation"?" selected":"")+'>'+esc(p.libelle)+'</option>';}).join("")+'</select>'+
        (l.exclu?'<button type="button" class="cp_sb" data-x="inclure" data-src="'+esc(l.source)+'" data-id="'+esc(l.source_id)+'" data-aide="Remet cette pièce dans les comptes.">Réinclure</button>':'<button type="button" class="cp_sb d" data-x="exclure" data-src="'+esc(l.source)+'" data-id="'+esc(l.source_id)+'" data-aide="Sort cette pièce des comptes (par exemple un doublon). Le motif est demandé et gardé.">Exclure</button>')+'</div>':"")+'</div>';}).join("")+'</div>':'<p class="cp_note">Aucune pièce dans cette rubrique pour '+D.annee+'.</p>';
  h+='<div class="cp_msg" id="cp_pmsg" role="status"></div></div>';var p=$("cp_pan");p.innerHTML=h;p.hidden=false;$("cp_ov").hidden=false;document.documentElement.classList.add("cp_lock");var x=$("cp_x");if(x)x.focus();}
function fermer(){var p=$("cp_pan");if(!p)return;p.hidden=true;$("cp_ov").hidden=true;document.documentElement.classList.remove("cp_lock");OUV=null;}
function pdire(t,bad){var m=$("cp_pmsg");if(m){m.textContent=t||"";m.className="cp_msg"+(bad?" bad":"");}}
function reaff(src,id,rub,exclu,motif){var cle=OUV;pdire("Enregistrement…");rpc("acrb_compta_affecter",{p_source:src,p_id:id,p_rubrique:rub||null,p_exclu:!!exclu,p_motif:motif||null}).then(function(){return charger();}).then(function(){if(cle)pieces(cle);pdire("Classement enregistré : totaux recalculés.");},function(e){pdire("Non enregistré : "+(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e),1);});}
function clicPan(e){if(e.target.closest("#cp_x")){fermer();return;}var b=e.target.closest("button[data-x]");if(!b)return;
  if(b.dataset.x==="inclure"){reaff(b.dataset.src,b.dataset.id,null,false,null);return;}
  var m=window.prompt("Pourquoi exclure cette pièce des comptes ? (ex. doublon, argent qui n’est pas passé par l’ACRB)");if(m==null)return;if(m.trim().length<3){pdire("Indiquez le motif de l’exclusion.",1);return;}reaff(b.dataset.src,b.dataset.id,null,true,m.trim());}
function changePan(e){var s=e.target.closest("select[data-rub]");if(!s)return;reaff(s.dataset.rub,s.dataset.id,s.value||null,false,null);}
if(window.CADRANS){["R1","R2","R3","R4","D1","D2","D3","D4"].forEach(function(c){CADRANS.sur("cp_r_"+c,function(){pieces(c);});});CADRANS.sur("cp_def",function(){pieces("defaut");});}

/* ======================= PDF (moteur commun bce/doc-acrb.js) ======================= */
function moteur(){if(window.PDFLib&&window.DOCACRB)return Promise.resolve();if(!window.DOCACRB)return Promise.reject(new Error("moteur PDF absent"));return new Promise(function(ok,ko){var e=document.createElement("script");e.src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";e.onload=ok;e.onerror=function(){ko(new Error("moteur PDF non chargé"));};document.head.appendChild(e);});}
function blocsComptes(){var T=D.totaux||{},T1=D.totaux_precedent||{},P=D.postes||[],a=D.annee,a1=a-1,pt=D.patrimoine||{},dr=D.droits||{},c=D.controle||{},B=[];
  B.push({h:"Comptes annuels de l’exercice "+a});
  B.push({p:"Exercice du 01/01/"+a+" au 31/12/"+a+". Comptabilité simplifiée des petites associations (Code des sociétés et des associations, art. 3:47 ; arrêté royal d’exécution du 29/04/2019, art. 3:177 et annexe 8). Montants en euros, à la date d’encaissement ou de paiement."});
  B.push({pi:"Statut : "+(STATUT[D.statut]||D.statut)+(D.arrete_le?" · arrêtés par le conseil le "+fmt(D.arrete_le):"")+(D.approuve_le?" · approuvés par l’assemblée générale le "+fmt(D.approuve_le)+" ("+(D.reference_ag||"")+")":"")});
  B.push({h2:"État des recettes et des dépenses"});
  ["depense","recette"].forEach(function(sens){var ps=P.filter(function(p){return p.sens===sens;}),t=0,t1=0;
    var rows=ps.map(function(p){t+=+T[p.code]||0;t1+=+T1[p.code]||0;return [p.libelle,eurP(T[p.code]),eurP(T1[p.code])];});rows.push(["Total des "+(sens==="recette"?"recettes":"dépenses"),eurP(t),eurP(t1)]);
    B.push({table:{cols:[sens==="recette"?"Recettes":"Dépenses","Exercice "+a,"Exercice "+a1],w:[3,1.3,1.3],droite:[1,2],rows:rows}});});
  B.push({kv:[["Résultat de l’exercice "+a,eurP(D.resultat)+(+D.resultat<0?" (déficit)":" (excédent)")]]});
  B.push({h2:"Annexe"});
  B.push({h3:"Résumé des règles d’évaluation"});B.push({p:D.regles_evaluation||""});if(D.regles_proposees)B.push({pi:"Texte proposé, à adopter par le conseil d’administration."});
  B.push({h3:"Adaptation des règles d’évaluation"});B.push({p:"Néant."});
  B.push({h3:"Informations complémentaires"});B.push({p:D.informations||"Néant."});
  B.push({h3:"État du patrimoine au 31/12/"+a});
  B.push({table:{cols:["Avoirs","Montant"],w:[3,1.3],droite:[1],rows:PAT_AV.map(function(x){return [x[1],eurP(pt[x[0]])];})}});
  B.push({table:{cols:["Dettes","Montant"],w:[3,1.3],droite:[1],rows:PAT_DE.map(function(x){return [x[1],eurP(pt[x[0]])];})}});
  B.push({h3:"Droits et engagements importants"});
  B.push({table:{cols:["Droits et engagements","Description"],w:[2,3],rows:DROITS.map(function(d){return [d[1],dr[d[0]]||"Néant"];})}});
  B.push({h3:"Contrôle de cohérence des valeurs disponibles"});
  B.push({kv:[["Solde au 01/01/"+a,c.solde_debut==null?"non saisi":eurP(c.solde_debut)],["+ recettes",eurP(c.recettes)],["- dépenses",eurP(c.depenses)],["= solde calculé au 31/12/"+a,c.solde_fin_calcule==null?"—":eurP(c.solde_fin_calcule)],["Solde de l’extrait au 31/12/"+a,c.solde_fin_reel==null?"non saisi":eurP(c.solde_fin_reel)],["Écart",c.ecart==null?"—":eurP(c.ecart)]]});
  if(c.ecart!=null&&+c.ecart!==0)B.push({encadre:"Écart à expliquer avant l’approbation : "+(c.cause||"")});
  B.push({encadre:"Comptes établis par le trésorier et soumis par le conseil d’administration à l’assemblée générale, avec le budget de l’exercice "+(a+1)+", au plus tard le "+fmt(D.echeance_ag)+" (CSA, art. 3:47, § 1er). L’assemblée générale vote séparément l’approbation des comptes, celle du budget et la décharge (statuts, art. 23)."});
  B.push({sig:[["Le trésorier","","Date et signature"],["Le président","","Date et signature"]]});
  B.push({f:"Comptes annuels "+a+" · état des recettes et des dépenses au schéma de l’annexe 8 de l’AR d’exécution du CSA"});return B;}
function blocsBudget(){var L=(BU&&BU.lignes)||[],an=BU.annee,B=[];B.push({h:"Budget de l’exercice "+an});
  B.push({p:"Budget soumis à l’assemblée générale avec les comptes annuels de l’exercice "+(an-1)+" (Code des sociétés et des associations, art. 3:47, § 1er). Mêmes rubriques que l’état des recettes et des dépenses."});
  var res=0;["depense","recette"].forEach(function(sens){var t=[0,0,0],rows=L.filter(function(l){return l.sens===sens;}).map(function(l){t[0]+=+l.montant||0;t[1]+=+l.realise_precedent||0;t[2]+=+l.budget_precedent||0;return [l.libelle,eurP(l.montant),eurP(l.realise_precedent),l.budget_precedent==null?"—":eurP(l.budget_precedent)];});
    rows.push(["Total des "+(sens==="recette"?"recettes":"dépenses"),eurP(t[0]),eurP(t[1]),eurP(t[2])]);res+=sens==="recette"?t[0]:-t[0];
    B.push({table:{cols:[sens==="recette"?"Recettes":"Dépenses","Budget "+an,"Réalisé "+(an-1),"Budget "+(an-1)],w:[2.6,1.2,1.2,1.2],droite:[1,2,3],rows:rows}});});
  B.push({kv:[["Résultat prévu "+an,eurP(res)]]});
  var bases=BU.prerempli?L.filter(function(l){return l.base&&!/^Réalisé( \d{4})?\.$/.test(l.base);}):[];if(bases.length){B.push({h2:"Base des montants proposés"});bases.forEach(function(l){B.push({li:l.libelle+" : "+l.base});});}
  (BU.constats||[]).forEach(function(c){B.push({encadre:c.texte});});
  if(BU.prerempli)B.push({pi:"Proposition pré-remplie, pas encore enregistrée par le trésorier."});
  B.push({encadre:"Statuts de l’ACRB, art. 15 : l’engagement d’une dépense de plus de 12 500 € demande l’accord de l’assemblée générale, aux deux tiers des voix exprimées."});
  B.push({sig:[["Le trésorier","","Date et signature"],["Le président","","Date et signature"]]});B.push({f:"Budget "+an+" · à présenter à l’assemblée générale"});return B;}
function faire(btn,lib,nom,blocs){if(!D){dire("Chargez d’abord les comptes.",1);return;}btn.disabled=true;var t=btn.textContent;btn.textContent="Création…";
  moteur().then(function(){return window.DOCACRB.pdf(blocs(),nom,{reference:lib,date:"Bruxelles, "+fmt(auj())});}).then(function(blob){btn.disabled=false;btn.textContent=t;window.__cp_pdf=blob;var z=$("cp_pdfz");z.innerHTML="";var hold=document.createElement("div");z.appendChild(hold);window.DOCACRB.actions(hold,blob,nom,{});dire(nom+" : PDF prêt.");},
    function(e){btn.disabled=false;btn.textContent=t;dire("PDF impossible : "+(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e),1);});}
function pdfComptes(b){faire(b,"CA-"+E.an,"Comptes annuels "+E.an+" ACRB",blocsComptes);}
function pdfBudget(b){if(!BU){dire("Budget pas encore chargé.",1);return;}faire(b,"BUD-"+(E.an+1),"Budget "+(E.an+1)+" ACRB",blocsBudget);}

window.COMPTES={init:function(s,o){sb=s;ROLES=(o&&o.roles)||[];poser();if(visible())charger();window.addEventListener("hashchange",function(){if(visible()&&!CHARGE)charger();});}};
})();
