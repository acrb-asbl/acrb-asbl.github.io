/* Cotisations dues et plans d'appurement (demande 147, Karim 24/12/2026). Toutes les règles sont dans la base (bce/appurement.sql) :
   cet écran affiche et appelle. Deux usages :
     APPUREMENT.commercant(boite, sb, {payer, mandat})  Mon espace commerçant : « Ce que vous devez », demande de plan, conséquences
     APPUREMENT.tresorier(boite, sb)                    Gestion de l'ACRB › Finances › Plans d'appurement
     APPUREMENT.resume(etat, annee)                     phrase « ce qui manque » pour l'écran des journées commerçantes (bce/tirage.js)
   La plateforme n'encaisse rien : le trésorier seul accepte, refuse et constate les paiements. Rien n'est envoyé à personne d'ici.
   Le droit de vote à l'assemblée générale n'est jamais touché ; l'exclusion relève de la seule assemblée générale (CSA, art. 9:23). */
(function(){
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function fd(d){if(!d)return "";var p=String(d).slice(0,10).split("-");return p[2]+"/"+p[1]+"/"+p[0];}
function eur(n){return (Math.round(+n*100)/100).toFixed(2).replace(".",",").replace(/\B(?=(\d{3})+(?!\d))/g," ")+" €";}
function pl(n,a,b){return n>1?b:a;}
/* même calcul que acrb_appurement_echeancier : parts égales au centime, le reste sur la dernière, le « jour » des mois suivants */
function echeancier(total,n,auj,jour){var c=Math.round(total*100),u=Math.floor(c/n),p=String(auj).slice(0,10).split("-"),y=+p[0],m=+p[1],o=[];
  for(var i=1;i<=n;i++){var mm=m-1+i,yy=y+Math.floor(mm/12);mm=mm%12+1;o.push({n:i,le:yy+"-"+String(mm).padStart(2,"0")+"-"+String(Math.min(Math.max(jour||5,1),28)).padStart(2,"0"),montant:(i<n?u:c-u*(n-1))/100});}return o;}

var T={fr:{
  titre:"Ce que vous devez",ordre:"Compte en ordre",ordre_d:"Rien à payer. Emplacement devant votre commerce, tirage et bons : tout est actif.",
  cot:"Cotisation",retard:function(j){return "en retard de "+j+" "+pl(j,"jour","jours");},avenir:function(d){return "à payer avant le "+d;},
  total:"Total dû",payer:"Payer maintenant",payer_a:"Ouvre vos factures : virement avec la communication structurée ou code QR de paiement.",
  fen:function(d,j){return "Plan d’appurement possible jusqu’au <b>"+d+"</b> inclus : il vous reste <b>"+j+" "+pl(j,"jour","jours")+"</b>.";},
  fen2:"Après cette date, plus aucun plan ne sera accordé pour ces cotisations.",
  clos:function(d){return "La période pour demander un plan est close depuis le "+d+".";},
  cons_t:function(d){return "À partir du "+d+", sans paiement ni plan accepté :";},cons_s:function(d){return "Depuis le "+d+", faute de paiement ou de plan accepté :";},
  cons:["l’emplacement devant votre commerce, lors des journées commerçantes, part au tirage ;","vous ne participez plus au tirage des emplacements vacants ;","vous ne pouvez plus créer de bons pour vos clients ;","le conseil peut proposer votre exclusion à l’assemblée générale, qui seule décide, après vous avoir entendu (statuts, art. 9 ; CSA, art. 9:23)."],
  retab:"Tout est rétabli le jour où le trésorier enregistre votre paiement. Votre droit de vote à l’assemblée générale n’est pas concerné.",
  dem:"Demander un plan",dem_a:"Étaler vos cotisations en mensualités, par domiciliation. Le trésorier accepte ou refuse chaque demande.",
  f_t:"Votre plan d’appurement",f_p:function(t,a){return "Vos cotisations "+a+" sont regroupées dans un seul plan : <b>"+t+"</b>.";},
  f_n:"En combien de mensualités ?",f_na:function(n){return "Voir l’échéancier en "+n+" mensualités";},
  f_e:"Échéancier",f_dom:"Paiement par domiciliation SEPA : vous signez le mandat une seule fois, chaque mensualité est ensuite prélevée à sa date, après un avis.",
  f_dom_o:"Signer mon mandat",f_dom_oa:"Ouvre la domiciliation : signature du mandat SEPA en ligne.",f_dom_f:"Le trésorier vous transmet le mandat à signer avec sa réponse.",f_dom_ok:"Mandat de domiciliation déjà signé ✓",
  acc:function(t,n,a){return "Je reconnais devoir "+t+" à l’ACRB pour mes cotisations "+a+". Je m’engage à les régler en "+n+" mensualités par domiciliation SEPA, aux dates de l’échéancier. Si une mensualité n’est pas honorée, le trésorier peut mettre fin au plan : le solde redevient dû immédiatement.";},
  env:"Envoyer ma demande au trésorier",env_a:"Enregistre votre demande. Le trésorier l’accepte ou la refuse ; rien n’est prélevé avant son accord et votre mandat.",ann:"Fermer",ann_a:"Referme le formulaire sans rien envoyer.",
  att_t:"Demande de plan envoyée",att_d:function(d){return "Envoyée le "+d+". Le trésorier vous répond ; d’ici là, vos droits sont maintenus.";},ret:"Retirer ma demande",ret_a:"Annule votre demande tant que le trésorier n’a pas répondu.",ret2:"Toucher encore pour retirer",
  plan_t:"Plan d’appurement en cours",plan_d:function(r,t){return r+" reçus sur "+t+".";},plan_r:function(n){return n+" "+pl(n,"mensualité échue n’est","mensualités échues ne sont")+" pas encore reçue"+pl(n,"","s")+" : régularisez sans attendre, le trésorier peut mettre fin au plan.";},
  recu:"reçue le",prevu:"prévue le",
  ref:function(m){return "Votre demande de plan a été refusée par le trésorier. Motif : « "+m+" ».";},rompu:function(m){return "Le trésorier a mis fin à votre plan. Motif : « "+m+" ». Le solde est dû.";},
  susp:"Vos avantages sont suspendus",envoye:"Demande enregistrée. Le trésorier vous répond.",retire:"Demande retirée.",coche:"Cochez votre engagement pour envoyer la demande.",autres:"Autres factures",langue:"Nederlands",langue_a:"Lire ce cadre en néerlandais",mens:"mensualités",et:" et "
},nl:{
  titre:"Wat u verschuldigd bent",ordre:"Rekening in orde",ordre_d:"Niets te betalen. Standplaats voor uw zaak, loting en bonnen: alles is actief.",
  cot:"Lidgeld",retard:function(j){return j+" "+pl(j,"dag","dagen")+" te laat";},avenir:function(d){return "te betalen vóór "+d;},
  total:"Totaal verschuldigd",payer:"Nu betalen",payer_a:"Opent uw facturen: overschrijving met de gestructureerde mededeling of QR-code.",
  fen:function(d,j){return "Een afbetalingsplan aanvragen kan tot en met <b>"+d+"</b>: u hebt nog <b>"+j+" "+pl(j,"dag","dagen")+"</b>.";},
  fen2:"Na die datum wordt voor dit lidgeld geen enkel plan meer toegekend.",
  clos:function(d){return "De periode om een plan aan te vragen is afgesloten sinds "+d+".";},
  cons_t:function(d){return "Vanaf "+d+", zonder betaling of aanvaard plan:";},cons_s:function(d){return "Sinds "+d+", bij gebrek aan betaling of aanvaard plan:";},
  cons:["gaat de standplaats voor uw zaak, tijdens de handelsdagen, naar de loting;","neemt u niet meer deel aan de loting van de vrije standplaatsen;","kunt u geen bonnen meer aanmaken voor uw klanten;","kan de raad uw uitsluiting voorstellen aan de algemene vergadering, die alleen beslist, nadat u gehoord bent (statuten, art. 9; WVV, art. 9:23)."],
  retab:"Alles wordt hersteld op de dag dat de penningmeester uw betaling registreert. Uw stemrecht op de algemene vergadering blijft onaangetast.",
  dem:"Een plan aanvragen",dem_a:"Uw lidgeld spreiden in maandelijkse betalingen, via domiciliëring. De penningmeester aanvaardt of weigert elke aanvraag.",
  f_t:"Uw afbetalingsplan",f_p:function(t,a){return "Uw lidgeld "+a+" wordt samengebracht in één plan: <b>"+t+"</b>.";},
  f_n:"In hoeveel maandelijkse betalingen?",f_na:function(n){return "Het aflossingsschema in "+n+" betalingen bekijken";},
  f_e:"Aflossingsschema",f_dom:"Betaling via SEPA-domiciliëring: u tekent het mandaat één keer, daarna wordt elke betaling op haar datum geïnd, na een bericht.",
  f_dom_o:"Mijn mandaat tekenen",f_dom_oa:"Opent de domiciliëring: het SEPA-mandaat online tekenen.",f_dom_f:"De penningmeester bezorgt u het mandaat samen met zijn antwoord.",f_dom_ok:"Domiciliëringsmandaat al getekend ✓",
  acc:function(t,n,a){return "Ik erken "+t+" verschuldigd te zijn aan de ACRB voor mijn lidgeld "+a+". Ik verbind mij ertoe dit te betalen in "+n+" maandelijkse betalingen via SEPA-domiciliëring, op de data van het schema. Als een betaling niet wordt nagekomen, kan de penningmeester het plan beëindigen: het saldo is dan onmiddellijk opeisbaar.";},
  env:"Mijn aanvraag naar de penningmeester sturen",env_a:"Registreert uw aanvraag. De penningmeester aanvaardt of weigert; niets wordt geïnd vóór zijn akkoord en uw mandaat.",ann:"Sluiten",ann_a:"Sluit het formulier zonder iets te versturen.",
  att_t:"Planaanvraag verstuurd",att_d:function(d){return "Verstuurd op "+d+". De penningmeester antwoordt u; intussen blijven uw rechten behouden.";},ret:"Mijn aanvraag intrekken",ret_a:"Annuleert uw aanvraag zolang de penningmeester niet geantwoord heeft.",ret2:"Nogmaals aanraken om in te trekken",
  plan_t:"Afbetalingsplan loopt",plan_d:function(r,t){return r+" ontvangen op "+t+".";},plan_r:function(n){return n+" vervallen "+pl(n,"betaling is","betalingen zijn")+" nog niet ontvangen: regel dit meteen, de penningmeester kan het plan beëindigen.";},
  recu:"ontvangen op",prevu:"voorzien op",
  ref:function(m){return "Uw planaanvraag werd geweigerd door de penningmeester. Reden: “"+m+"”.";},rompu:function(m){return "De penningmeester heeft uw plan beëindigd. Reden: “"+m+"”. Het saldo is verschuldigd.";},
  susp:"Uw voordelen zijn geschorst",envoye:"Aanvraag geregistreerd. De penningmeester antwoordt u.",retire:"Aanvraag ingetrokken.",coche:"Vink uw verbintenis aan om de aanvraag te versturen.",autres:"Andere facturen",langue:"Français",langue_a:"Dit kader in het Frans lezen",mens:"betalingen",et:" en "
}};
var CSS='.ap{--apn:#14233c;--apl:#dfe3ea;--apm:#5f6675;--apr:#b23a2b;--apv:#1f8a4c;font:15px/1.45 "Source Sans 3",Arial,sans-serif;color:#1c2330}.ap *{box-sizing:border-box}'+
 '.ap_c{background:#fff;border:1px solid var(--apl);border-left:5px solid var(--apr);padding:16px 18px;margin:0 0 16px}.ap_c.ok{border-left-color:var(--apv)}.ap_c.w{border-left-color:#c98a00}'+
 '.ap_h{display:flex;gap:10px 18px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}.ap_h>div{min-width:0}.ap h3{font:800 18px/1.2 "Libre Franklin",Arial,sans-serif;margin:0;color:var(--apn)}.ap_tot{font:800 30px/1.05 "Libre Franklin",Arial,sans-serif;color:var(--apr);white-space:nowrap}.ap_tot small{display:block;font:600 12px "Libre Franklin",Arial,sans-serif;color:var(--apm);letter-spacing:.05em;text-transform:uppercase;margin-bottom:3px}'+
 '.ap_l{margin:12px 0 0;border-top:1px solid var(--apl)}.ap_r{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 14px;padding:8px 0;border-bottom:1px solid var(--apl)}.ap_r b{font:700 15px "Libre Franklin",Arial,sans-serif}.ap_r .s{display:block;font-size:13.5px;color:var(--apm);overflow-wrap:anywhere}.ap_r .s.k{color:var(--apr);font-weight:600}.ap_r .m{font:800 16px "Libre Franklin",Arial,sans-serif;white-space:nowrap;text-align:right}'+
 '.ap_f{background:#fff6e5;border-left:3px solid #c98a00;padding:10px 12px;margin:12px 0 0;font-size:14.5px;color:#5b3f00}.ap_f.k{background:#fbeaea;border-left-color:var(--apr);color:#7d241a}.ap_f.v{background:#eef6f0;border-left-color:var(--apv);color:#1f4d2b}.ap_f p{margin:0}.ap_f p+p{margin-top:4px}'+
 '.ap_k{margin:12px 0 0;font-size:14.5px}.ap_k b{display:block;margin-bottom:4px}.ap_k ul{margin:0;padding-left:20px}.ap_k li{margin:2px 0}.ap_k p{margin:6px 0 0;color:var(--apm);font-size:13.5px}'+
 '.ap_b{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 0}.ap button.ab,.ap a.ab{min-height:44px;padding:10px 16px;border:1px solid var(--apn);background:#fff;color:var(--apn);font:700 14px/1.2 "Libre Franklin",Arial,sans-serif;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;text-align:center}.ap button.ab.p{background:var(--apn);color:#fff}.ap button.ab.r{border-color:var(--apr);color:var(--apr)}.ap button.ab:disabled{opacity:.45;cursor:default}.ap button.ab.l{min-height:32px;padding:5px 10px;font-size:12.5px;border-color:#c6ccd6;color:var(--apm)}'+
 '.ap_n{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}.ap_n button{min-width:48px;min-height:44px;border:1px solid #c6ccd6;background:#fff;font:800 16px "Libre Franklin",Arial,sans-serif;color:var(--apn);cursor:pointer}.ap_n button[aria-pressed=true]{background:var(--apn);color:#fff;border-color:var(--apn)}'+
 '.ap_e{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;margin:6px 0 0}.ap_e div{border:1px solid var(--apl);padding:8px 10px;background:#fafbfc;min-width:0}.ap_e div.ok{background:#eef6f0;border-color:#9cc29c}.ap_e div.ko{background:#fbeaea;border-color:#d9a0a0}.ap_e b{display:block;font:800 16px "Libre Franklin",Arial,sans-serif}.ap_e span{display:block;font-size:12.5px;color:var(--apm)}'+
 '.ap_fo{border-top:1px solid var(--apl);margin:14px 0 0;padding:14px 0 0}.ap_fo h4{font:800 16px "Libre Franklin",Arial,sans-serif;margin:0 0 4px}.ap_fo p{margin:0 0 8px}.ap_acc{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:start;border:1px solid var(--apl);background:#fafbfc;padding:10px 12px;margin:10px 0 0;font-size:14.5px;cursor:pointer}.ap_acc input{width:22px;height:22px;margin:1px 0 0}'+
 '.ap_ok{background:#eef5ee;border:1px solid #9cc29c;color:#1f4d2b;padding:10px 12px;margin:10px 0 0}.ap_ko{background:#fbeaea;border:1px solid #d9a0a0;color:#7d241a;padding:10px 12px;font-weight:600;margin:10px 0 0}'+
 '.ap_kp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 14px}.ap_kp div{border:1px solid var(--apl);padding:10px 12px;background:#fff;min-width:0}.ap_kp b{display:block;font:800 22px/1.1 "Libre Franklin",Arial,sans-serif;color:var(--apn)}.ap_kp span{font-size:13px;color:var(--apm)}.ap_kp div.k b{color:var(--apr)}'+
 '.ap h4.t{font:800 16px "Libre Franklin",Arial,sans-serif;margin:18px 0 6px;color:#111}.ap_p{font-size:14.5px;color:var(--apm);margin:0 0 8px}.ap_st{display:inline-block;font:700 11px "Libre Franklin",Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase;padding:3px 7px;margin-left:6px;vertical-align:middle;background:#f0f2f6;color:var(--apm)}.ap_st.ok{background:#e4f3ea;color:var(--apv)}.ap_st.w{background:#fff3d6;color:#8a5a00}.ap_st.ko{background:#fbe9e6;color:var(--apr)}'+
 '.ap_d{border:1px solid var(--apl);background:#fff;padding:12px 14px;margin:0 0 10px}.ap_d .s{display:block;font-size:13.5px;color:var(--apm);overflow-wrap:anywhere}.ap_g{display:grid;grid-template-columns:repeat(2,minmax(0,280px));gap:8px;align-items:end;margin:8px 0 0}.ap_g label{display:grid;gap:3px;font-size:12.5px;color:var(--apm);min-width:0}.ap_g input{width:100%;padding:9px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",Arial,sans-serif;min-width:0;min-height:44px}.ap_g .w3{grid-column:1/-1}'+
 '@media(max-width:760px){.ap_kp{grid-template-columns:1fr 1fr}.ap_g{grid-template-columns:1fr}.ap_b .ab{flex:1 1 100%}.ap_tot{font-size:26px}.ap_e{grid-template-columns:1fr 1fr}}';
function style(){if(document.getElementById("ap_css"))return;var s=document.createElement("style");s.id="ap_css";s.textContent=CSS;document.head.appendChild(s);}
function deux(b,texte,faire){b.onclick=function(){if(b.dataset.sur!=="1"){b.dataset.sur="1";b.dataset.t0=b.textContent;b.textContent=texte;setTimeout(function(){if(b.dataset.sur==="1"&&!b.disabled){b.dataset.sur="";b.textContent=b.dataset.t0;}},6000);return;}b.dataset.sur="";b.disabled=true;faire(function(){b.disabled=false;b.textContent=b.dataset.t0;});};}
function annees(L,t){return L.length>1?L.slice(0,-1).join(", ")+t.et+L[L.length-1]:String(L[0]||"");}

/* ---------- Commerçant ---------- */
function commercant(box,sb,o){o=o||{};style();box.classList.add("ap");var E=null,ouvert=false,N=0,note=null,lg="fr";
  try{lg=localStorage.getItem("acrb_ap_langue")||(/^nl/i.test(navigator.language||"")?"nl":"fr");}catch(e){}if(!T[lg])lg="fr";
  function charger(){return sb.rpc("acrb_appurement_moi").then(function(x){if(x.error||!x.data||typeof x.data!=="object"){box.hidden=true;return;}E=x.data;box.hidden=false;rendre();if(o.etat)o.etat(E);}).catch(function(){box.hidden=true;});}
  function sched(L,t){return '<div class="ap_e">'+L.map(function(e){var late=!e.recu_le&&E.plan&&E.plan.statut==="accepte"&&String(e.le)<String(E.aujourdhui);return '<div class="'+(e.recu_le?"ok":(late?"ko":""))+'"><b>'+eur(e.montant)+'</b><span>'+e.n+" · "+(e.recu_le?t.recu+" "+fd(e.recu_le):t.prevu+" "+fd(e.le))+'</span></div>';}).join("")+'</div>';}
  function rendre(){var t=T[lg],p=E.plan,h="",fin=fd(E.demande_jusqu_au),eff=fd(E.effet_le),bas='<button type="button" class="ab l" id="ap_lg" lang="'+(lg==="fr"?"nl":"fr")+'" data-aide="'+esc(t.langue_a)+'">'+t.langue+'</button>';
    if(E.en_ordre){box.innerHTML='<div class="ap_c ok" id="ap_carte"><div class="ap_h"><div><h3>✓ '+t.ordre+'</h3><p class="ap_p" style="margin:4px 0 0">'+t.ordre_d+'</p></div>'+bas+'</div></div>';lang();return;}
    var cot=(E.factures||[]).filter(function(f){return f.cotisation;}),aut=(E.factures||[]).filter(function(f){return !f.cotisation;}),susp=E.statut==="suspendu";
    h+='<div class="ap_c'+(E.statut==="plan_accepte"||E.statut==="plan_demande"?" w":"")+'" id="ap_carte"><div class="ap_h"><div><h3>'+(susp?t.susp:t.titre)+'</h3>'+bas+'</div><div class="ap_tot" id="ap_total"><small>'+t.total+'</small>'+eur(E.total)+'</div></div>';
    h+='<div class="ap_l">'+cot.map(function(f){return '<div class="ap_r" data-an="'+f.annee+'"><div><b>'+t.cot+" "+f.annee+'</b><span class="s'+(f.retard_jours>0?" k":"")+'">'+esc(f.numero||"")+" · "+(f.retard_jours>0?t.retard(f.retard_jours):t.avenir(fd(f.echeance)))+'</span></div><div class="m">'+eur(f.montant)+'</div></div>';}).join("")+
      aut.map(function(f){return '<div class="ap_r"><div><b>'+esc(f.objet)+'</b><span class="s'+(f.retard_jours>0?" k":"")+'">'+esc(f.numero||"")+" · "+(f.retard_jours>0?t.retard(f.retard_jours):t.avenir(fd(f.echeance)))+'</span></div><div class="m">'+eur(f.montant)+'</div></div>';}).join("")+'</div>';
    if(p&&p.statut==="demande")h+='<div class="ap_f"><p><b>'+t.att_t+'</b> · '+eur(p.total)+" · "+p.mensualites+" "+t.mens+'</p><p>'+t.att_d(fd(p.demande_le))+'</p></div>'+sched(p.echeancier||[],t);
    else if(p&&p.statut==="accepte"){var rc=(p.echeancier||[]).reduce(function(a,e){return a+(e.recu_le?+e.montant:0);},0);
      h+='<div class="ap_f v"><p><b>'+t.plan_t+'</b> · '+t.plan_d(eur(rc),eur(p.total))+'</p></div>'+(p.en_retard?'<div class="ap_f k" role="alert"><p>'+t.plan_r(p.en_retard)+'</p></div>':'')+sched(p.echeancier||[],t);
      if(!E.mandat)h+='<p class="ap_p" style="margin:10px 0 0">'+t.f_dom+" "+(E.domiciliation_ouverte?"":t.f_dom_f)+'</p>';}
    else{if(p&&p.statut==="refuse"&&p.motif)h+='<div class="ap_f k"><p>'+esc(t.ref(p.motif))+'</p></div>';
      if(p&&p.statut==="rompu"&&p.motif)h+='<div class="ap_f k"><p>'+esc(t.rompu(p.motif))+'</p></div>';
      if(E.actif&&+E.total_plan>0){
        if(E.fenetre_ouverte)h+='<div class="ap_f" id="ap_fen"><p>'+t.fen(fin,E.jours_restants)+'</p><p>'+t.fen2+'</p></div>';
        else if(!susp)h+='<div class="ap_f k" id="ap_fen"><p>'+t.clos(fin)+'</p></div>';
        h+='<div class="ap_k" id="ap_cons"><b>'+(susp?t.cons_s(eff):t.cons_t(eff))+'</b><ul>'+t.cons.map(function(c){return '<li>'+c+'</li>';}).join("")+'</ul><p>'+t.retab+'</p></div>';}}
    h+='<div id="ap_msg" aria-live="polite">'+(note?'<div class="'+(note[0]?"ap_ok":"ap_ko")+'" role="'+(note[0]?"status":"alert")+'">'+esc(note[1])+'</div>':'')+'</div>';
    h+='<div class="ap_b">'+(o.payer?'<button type="button" class="ab p" id="ap_pay" data-aide="'+esc(t.payer_a)+'">'+t.payer+'</button>':'')+
      (E.peut_demander&&!ouvert?'<button type="button" class="ab" id="ap_dem" data-aide="'+esc(t.dem_a)+'">'+t.dem+'</button>':'')+
      (p&&p.statut==="demande"?'<button type="button" class="ab r" id="ap_ret" data-aide="'+esc(t.ret_a)+'">'+t.ret+'</button>':'')+
      (E.domiciliation_ouverte&&!E.mandat&&p&&(p.statut==="demande"||p.statut==="accepte")&&o.mandat?'<button type="button" class="ab" id="ap_man" data-aide="'+esc(t.f_dom_oa)+'">'+t.f_dom_o+'</button>':'')+'</div>';
    if(E.peut_demander&&ouvert){var mx=+E.mensualites_max||6;if(!N)N=mx;var L=echeancier(+E.total_plan,N,E.aujourdhui,E.jour),an=annees((E.factures||[]).filter(function(f){return f.eligible;}).map(function(f){return f.annee;}).filter(function(v,i,l){return l.indexOf(v)===i;}).sort(),t);
      h+='<div class="ap_fo" id="ap_form"><h4>'+t.f_t+'</h4><p>'+t.f_p(eur(E.total_plan),an)+'</p><p><b>'+t.f_n+'</b></p><div class="ap_n" role="group" aria-label="'+esc(t.f_n)+'">';
      for(var i=2;i<=mx;i++)h+='<button type="button" data-n="'+i+'" aria-pressed="'+(i===N)+'" data-aide="'+esc(t.f_na(i))+'">'+i+'</button>';
      h+='</div><p><b>'+t.f_e+'</b></p><div class="ap_e" id="ap_sim">'+L.map(function(e){return '<div><b>'+eur(e.montant)+'</b><span>'+e.n+" · "+fd(e.le)+'</span></div>';}).join("")+'</div>'+
        '<p class="ap_p" style="margin:10px 0 0">'+t.f_dom+" "+(E.mandat?t.f_dom_ok:(E.domiciliation_ouverte?"":t.f_dom_f))+'</p>'+
        '<label class="ap_acc"><input type="checkbox" id="ap_acc"><span id="ap_acct">'+esc(t.acc(eur(E.total_plan),N,an))+'</span></label>'+
        '<div class="ap_b"><button type="button" class="ab p" id="ap_env" data-aide="'+esc(t.env_a)+'">'+t.env+'</button><button type="button" class="ab" id="ap_ann" data-aide="'+esc(t.ann_a)+'">'+t.ann+'</button></div></div>';}
    box.innerHTML=h+'</div>';lang();
    var b=document.getElementById("ap_pay");if(b)b.onclick=function(){o.payer(E);};
    b=document.getElementById("ap_man");if(b)b.onclick=function(){o.mandat(E);};
    b=document.getElementById("ap_dem");if(b)b.onclick=function(){ouvert=true;note=null;rendre();var f=document.getElementById("ap_form");if(f)try{f.scrollIntoView({block:"nearest"});}catch(e){}};
    b=document.getElementById("ap_ann");if(b)b.onclick=function(){ouvert=false;rendre();};
    box.querySelectorAll("[data-n]").forEach(function(x){x.onclick=function(){N=+x.dataset.n;rendre();};});
    var be=document.getElementById("ap_env");if(be)be.onclick=function(){var c=document.getElementById("ap_acc");if(!c.checked){note=[false,t.coche];rendre();return;}be.disabled=true;
      sb.rpc("acrb_appurement_demander",{p:{mensualites:N,accord:true,accord_texte:document.getElementById("ap_acct").textContent,langue:lg}}).then(function(x){if(x.error){note=[false,x.error.message];rendre();return;}E=x.data;ouvert=false;note=[true,t.envoye];rendre();if(o.etat)o.etat(E);});};
    var br=document.getElementById("ap_ret");if(br)deux(br,t.ret2,function(fin){sb.rpc("acrb_appurement_retirer").then(function(x){fin();if(x.error){note=[false,x.error.message];rendre();return;}E=x.data;note=[true,t.retire];rendre();if(o.etat)o.etat(E);});});}
  function lang(){var b=document.getElementById("ap_lg");if(b)b.onclick=function(){lg=lg==="fr"?"nl":"fr";try{localStorage.setItem("acrb_ap_langue",lg);}catch(e){}rendre();};var c=document.getElementById("ap_carte");if(c)c.lang=lg;}
  return charger();}

/* Phrase pour l'écran des journées commerçantes : toutes les années dues, pas seulement l'année de la journée. */
function resume(E,an){if(!E||typeof E!=="object")return null;var L=(E.par_annee||[]).filter(function(a){return +a.total>0;});if(!L.length)return null;
  var cot=(E.factures||[]).filter(function(f){return f.cotisation;}),par={};cot.forEach(function(f){par[f.annee]=(par[f.annee]||0)+(+f.montant);});var ks=Object.keys(par).sort();
  var s="Vous devez encore "+eur(E.total)+(ks.length?" : "+ks.map(function(k){return "cotisation "+k+" ("+eur(par[k])+")";}).join(", "):"")+".";
  if(an&&!par[an])s+=" La cotisation "+an+" n’est pas encore enregistrée comme payée.";
  if(E.peut_demander)s+=" Un plan d’appurement peut être demandé jusqu’au "+fd(E.demande_jusqu_au)+" inclus.";
  else if(E.statut==="suspendu")s+=" Vos avantages sont suspendus depuis le "+fd(E.effet_le)+" : ils reviennent dès le paiement.";
  return s;}

/* ---------- Trésorier ---------- */
var ST={demande:["À décider","w"],accepte:["En cours","ok"],refuse:["Refusé","ko"],annule:["Retiré par le commerçant",""],rompu:["Rompu","ko"],solde:["Soldé","ok"]};
function tresorier(box,sb){style();box.classList.add("ap");var D=null,note=null;
  function charger(){return sb.rpc("acrb_appurements_liste").then(function(x){if(x.error){box.innerHTML='<div class="ap_ko" role="alert">'+esc(x.error.message)+'</div>';return;}D=x.data&&typeof x.data==="object"&&!Array.isArray(x.data)?x.data:{};rendre();});}
  function fin(x,ok){if(x.error){note=[false,x.error.message];rendre();return;}note=[true,ok];charger();}
  function rendre(){var r=D.reglage||{},P=D.plans||[],tr=!!D.tresorier,dem=P.filter(function(p){return p.statut==="demande";}),enc=P.filter(function(p){return p.statut==="accepte";}),aut=P.filter(function(p){return !/^(demande|accepte)$/.test(p.statut);});
    var ret=enc.reduce(function(a,p){return a+(+p.en_retard||0);},0),dt=(D.dette||[]).reduce(function(a,d){return a+(+d.total);},0),nf=(D.dette||[]).reduce(function(a,d){return a+(+d.nombre);},0),se=(D.dette||[]).reduce(function(a,d){return a+(+d.sans_email||0);},0);
    var h='<div class="ap_kp"><div class="k"><b>'+eur(dt)+'</b><span>de cotisations impayées ('+nf+' '+pl(nf,"facture","factures")+')</span></div><div><b>'+dem.length+'</b><span>'+pl(dem.length,"demande","demandes")+' à décider</span></div><div><b>'+enc.length+'</b><span>'+pl(enc.length,"plan","plans")+' en cours</span></div><div class="'+(ret?"k":"")+'"><b>'+ret+'</b><span>'+pl(ret,"mensualité","mensualités")+' en retard</span></div></div>';
    h+='<p class="ap_p">'+(D.dette||[]).map(function(d){return '<b style="color:#111">'+d.annee+'</b> : '+eur(d.total)+' · '+d.nombre+' '+pl(d.nombre,"facture","factures");}).join(" &nbsp;·&nbsp; ")+(se?'. '+se+' '+pl(se,"facture ouverte est","factures ouvertes sont")+' sur une fiche sans adresse e-mail : ces commerçants ne voient pas encore leur dette dans leur espace.':'')+'</p>';
    h+='<div id="ap_tmsg" aria-live="polite">'+(note?'<div class="'+(note[0]?"ap_ok":"ap_ko")+'" role="'+(note[0]?"status":"alert")+'">'+esc(note[1])+'</div>':'')+'</div>';
    h+='<h4 class="t">Campagne <span class="ap_st '+(r.actif?"ok":"w")+'">'+(r.actif?"Ouverte":"Fermée")+'</span></h4><p class="ap_p">'+(r.actif?'Les commerçants peuvent demander un plan pour leurs cotisations '+esc((r.annees||[]).join(" et "))+' jusqu’au <b style="color:#111">'+fd(r.demande_jusqu_au)+'</b> inclus ('+(+D.jours_restants>0?'encore '+D.jours_restants+' '+pl(D.jours_restants,"jour","jours"):'période close')+'). À partir du <b style="color:#111">'+fd(r.effet_le)+'</b>, sans paiement ni plan, ils perdent la priorité sur leur emplacement, le tirage et les bons. Le droit de vote n’est pas touché ; l’exclusion relève de la seule assemblée générale.':'Tant que la campagne est fermée, les commerçants voient ce qu’ils doivent, mais ne peuvent pas demander de plan et ne perdent aucun avantage.')+' '+(+r.mensualites_max||6)+' mensualités au plus, le '+(+r.jour||5)+' du mois, par domiciliation.</p>';
    h+='<form class="ap_g" id="ap_reg" novalidate><label>Demandes jusqu’au (inclus)<input type="date" name="fin" value="'+esc(r.demande_jusqu_au||"")+'" data-aide="Dernier jour où un commerçant peut demander un plan"></label><label>Conséquences à partir du<input type="date" name="eff" value="'+esc(r.effet_le||"")+'" data-aide="Premier jour où les avantages sont suspendus sans paiement ni plan"></label><div class="ap_b w3" style="margin:0"><button type="submit" class="ab" data-aide="Enregistre ces deux dates, à votre nom">Enregistrer les dates</button><button type="button" class="ab '+(r.actif?"r":"p")+'" id="ap_sw" data-aide="'+(r.actif?"Ferme la campagne : plus de demande, plus de conséquence. Les plans déjà enregistrés restent.":"Ouvre la campagne : les commerçants peuvent demander un plan, les conséquences s’appliqueront à la date prévue.")+'">'+(r.actif?"Fermer la campagne":"Ouvrir la campagne")+'</button></div></form>';
    function ligne(p){var s=ST[p.statut]||[p.statut,""],rc=+p.recu||0;
      var x='<div class="ap_d" data-plan="'+p.id+'"><b style="font:800 15.5px Libre Franklin,Arial,sans-serif">'+esc(p.nom||p.email)+'</b><span class="ap_st '+s[1]+'">'+s[0]+'</span>'+(p.mandat?'<span class="ap_st ok">Mandat signé</span>':'<span class="ap_st w">Mandat à signer</span>')+
        '<span class="s">'+esc(p.commerces||"")+(p.commerces?" · ":"")+esc(p.email)+' · demandé le '+fd(p.demande_le)+'</span><span class="s"><b style="color:#111">'+eur(p.total)+'</b> en '+p.mensualites+' mensualités · cotisations '+esc((p.annees||[]).join(" et "))+' · factures '+(p.factures||[]).map(function(f){return esc(f.numero||"sans numéro")+(f.statut==="payee"?" (payée)":"");}).join(", ")+(p.statut==="accepte"||p.statut==="solde"?' · '+eur(rc)+' reçus':'')+(p.motif?' · motif : '+esc(p.motif):'')+'</span>';
      x+='<div class="ap_e">'+(p.echeancier||[]).map(function(e){var late=p.statut==="accepte"&&!e.recu_le&&String(e.le)<String(D.aujourdhui);return '<div class="'+(e.recu_le?"ok":(late?"ko":""))+'"><b>'+eur(e.montant)+'</b><span>'+e.n+' · '+(e.recu_le?'reçue le '+fd(e.recu_le):(late?'en retard depuis le ':'prévue le ')+fd(e.le))+'</span>'+
          (tr&&p.statut==="accepte"&&!e.recu_le?'<button type="button" class="ab l" style="margin-top:6px" data-rec="'+p.id+'" data-n="'+e.n+'" data-aide="Constate que la mensualité '+e.n+' est arrivée sur le compte de l’association">Reçue</button>':'')+
          (tr&&/^(accepte|solde)$/.test(p.statut)&&e.recu_le?'<button type="button" class="ab l" style="margin-top:6px" data-unrec="'+p.id+'" data-n="'+e.n+'" data-aide="Annule cette saisie si elle a été faite par erreur">Annuler la saisie</button>':'')+'</div>';}).join("")+'</div>';
      if(tr&&p.statut==="demande")x+='<div class="ap_g"><label class="w3">Motif (obligatoire pour un refus : le commerçant le lit)<input data-motif="'+p.id+'" data-aide="Le commerçant lit ce motif dans son espace"></label></div><div class="ap_b"><button type="button" class="ab p" data-acc="'+p.id+'" data-aide="Accepte ce plan : le commerçant garde ses avantages tant qu’il le respecte">Accepter le plan</button><button type="button" class="ab r" data-ref="'+p.id+'" data-aide="Refuse ce plan, avec le motif écrit ci-dessus">Refuser</button></div>';
      if(tr&&p.statut==="accepte"&&+p.en_retard>0)x+='<div class="ap_g"><label class="w3">Motif de la rupture (le commerçant le lit)<input data-motif="'+p.id+'" data-aide="Le commerçant lit ce motif dans son espace"></label></div><div class="ap_b"><button type="button" class="ab r" data-rom="'+p.id+'" data-aide="Met fin au plan : le solde redevient dû et les avantages sont suspendus">Constater la rupture du plan</button></div>';
      if(p.statut==="solde"&&(p.factures||[]).some(function(f){return f.statut!=="payee";}))x+='<p class="ap_p" style="margin:8px 0 0">Plan soldé : passez les factures correspondantes en « payée » dans Finances › Factures.</p>';
      return x+'</div>';}
    h+='<h4 class="t">Demandes à décider</h4>'+(dem.length?dem.map(ligne).join(""):'<p class="ap_p">Aucune demande en attente.</p>')+(dem.length&&!tr?'<p class="ap_p">Réservé au trésorier : lui seul accepte ou refuse un plan.</p>':'');
    h+='<h4 class="t">Plans en cours</h4>'+(enc.length?enc.map(ligne).join(""):'<p class="ap_p">Aucun plan en cours.</p>');
    if(aut.length)h+='<details style="margin-top:14px"><summary style="cursor:pointer;font-weight:700;color:var(--apn)">Plans terminés ('+aut.length+')</summary><div style="margin-top:8px">'+aut.map(ligne).join("")+'</div></details>';
    box.innerHTML=h;
    function motif(id){var i=box.querySelector('[data-motif="'+id+'"]');return i?i.value.trim():"";}
    var f=document.getElementById("ap_reg");f.onsubmit=function(e){e.preventDefault();sb.rpc("acrb_appurement_regler",{p:{demande_jusqu_au:f.fin.value||null,effet_le:f.eff.value||null}}).then(function(x){fin(x,"Dates enregistrées.");});};
    deux(document.getElementById("ap_sw"),r.actif?"Toucher encore pour fermer":"Toucher encore pour ouvrir",function(fini){sb.rpc("acrb_appurement_regler",{p:{actif:!r.actif}}).then(function(x){fini();fin(x,r.actif?"Campagne fermée.":"Campagne ouverte.");});});
    box.querySelectorAll("[data-acc]").forEach(function(b){deux(b,"Toucher encore pour accepter",function(fini){sb.rpc("acrb_appurement_decider",{p_id:+b.dataset.acc,p_decision:"accepte",p_motif:motif(b.dataset.acc)||null}).then(function(x){fini();fin(x,"Plan accepté.");});});});
    box.querySelectorAll("[data-ref]").forEach(function(b){b.onclick=function(){b.disabled=true;sb.rpc("acrb_appurement_decider",{p_id:+b.dataset.ref,p_decision:"refuse",p_motif:motif(b.dataset.ref)}).then(function(x){b.disabled=false;fin(x,"Plan refusé : le commerçant lit votre motif dans son espace.");});};});
    box.querySelectorAll("[data-rec]").forEach(function(b){deux(b,"Confirmer",function(fini){sb.rpc("acrb_appurement_mensualite",{p_id:+b.dataset.rec,p_n:+b.dataset.n,p_recue:true}).then(function(x){fini();fin(x,x.data&&x.data.statut==="solde"?"Dernière mensualité reçue : plan soldé.":"Mensualité enregistrée.");});});});
    box.querySelectorAll("[data-unrec]").forEach(function(b){deux(b,"Confirmer",function(fini){sb.rpc("acrb_appurement_mensualite",{p_id:+b.dataset.unrec,p_n:+b.dataset.n,p_recue:false}).then(function(x){fini();fin(x,"Saisie annulée.");});});});
    box.querySelectorAll("[data-rom]").forEach(function(b){b.onclick=function(){b.disabled=true;sb.rpc("acrb_appurement_rompre",{p_id:+b.dataset.rom,p_motif:motif(b.dataset.rom)}).then(function(x){b.disabled=false;fin(x,"Rupture enregistrée.");});};});}
  return charger();}

window.APPUREMENT={commercant:commercant,tresorier:tresorier,resume:resume,echeancier:echeancier};
})();
