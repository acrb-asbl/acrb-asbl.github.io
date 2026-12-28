/* Indicateurs par rôle (demande 147, lot 4, Karim 24/12/2026). Des faits lus en base (bce/indicateurs.sql) ou déjà chargés
   par la page : chaque chiffre ouvre la liste qui le compose, avec un geste au bout. Aucun classement, aucune fausse urgence.
     INDIC.commercant(boite, sb, ctx)  Mon espace commerçant : carte « Votre place dans l'association »
     INDIC.gestion(sb) / INDIC.bande(boite) / INDIC.vider()   Gestion : bande d'indicateurs de l'accueil (bce/nav.js)
   Sans la base (fonction absente ou refusée), seuls les chiffres déjà connus de la page restent affichés. */
(function(){
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function fd(d){if(!d)return "";var p=String(d).slice(0,10).split("-");return p[2]+"/"+p[1]+"/"+p[0];}
function eur(n){return (Math.round(+n*100)/100).toFixed(2).replace(".",",").replace(/\B(?=(\d{3})+(?!\d))/g," ")+" €";}
function pl(n,a,b){return n>1?b:a;}
/* Français et néerlandais : même choix que « Ce que vous devez » (bce/appurement.js), mémorisé sous la même clé. */
var LG=null;
function langue(){var l=LG;try{l=localStorage.getItem("acrb_ap_langue")||l;}catch(e){}if(l!=="fr"&&l!=="nl")l=/^nl/i.test(navigator.language||"")?"nl":"fr";return l;}
function changer(){LG=langue()==="fr"?"nl":"fr";try{localStorage.setItem("acrb_ap_langue",LG);}catch(e){}window.dispatchEvent(new CustomEvent("acrb_ap_langue"));}
function btLangue(id){var fr=langue()==="fr";return '<button type="button" class="ind_lg" id="'+id+'" lang="'+(fr?"nl":"fr")+'" data-aide="'+(fr?"Lire ce cadre en néerlandais":"Dit kader in het Frans lezen")+'">'+(fr?"Nederlands":"Français")+'</button>';}
var T={fr:{
  susp:"Avantages suspendus",susp_d:function(t,d){return "Des cotisations restent ouvertes ("+t+") après le "+d+". Tout revient dès que le trésorier enregistre votre paiement.";},
  pa:"Plan d’appurement en cours",pa_d:"Vos avantages suspendus faute de paiement restent ouverts tant que le plan est accepté.",
  pd:"Plan d’appurement demandé",pd_d:"Le trésorier doit répondre ; votre demande vous protège d’ici là.",
  ech:"Cotisation à régler",ech_d:function(m,n){return m+" de cotisation "+(n>1?"ont":"a")+" dépassé l’échéance.";},ech_p:function(d){return " Un plan d’appurement peut être demandé jusqu’au "+d+" inclus.";},
  regle:function(a){return "✓ Membre en règle "+a;},regle_d:function(a){return "Votre cotisation "+a+" est enregistrée comme payée.";},regle_r:function(m){return " "+m+" restent à payer avant leur échéance.";},
  apayer:"Cotisation à payer",apayer_d:function(m){return m+" à payer avant l’échéance : le détail est dans vos factures.";},
  nonenr:function(a){return "Cotisation "+a+" non enregistrée";},nonenr_d:function(a){return "Aucune facture ouverte à votre nom, mais aucune cotisation "+a+" n’est enregistrée comme payée.";},
  jour:function(d){return " (journée du "+d+")";},empl:"Emplacement devant votre commerce",empl_c:"à confirmer avant la date limite",
  prio:"Priorité membre au tirage des emplacements vacants",prio_r:"les membres en règle passent en premier",
  fac_ok:"façade confirmée : elle reste à vous",fac_susp:"façade confirmée avant la suspension : elle reste à vous",
  voir_j:"Voir les journées",susp_r:"suspendu : des cotisations restent ouvertes",regler:"Régler",attend:function(a){return "s’ouvre quand la cotisation "+a+" est enregistrée comme payée";},mesfac:"Voir mes factures",
  bons:"Bons pour vos clients",bons_ko:"aucun nouveau bon : des cotisations restent ouvertes",bons_ok:"vous pouvez en créer",mesbons:"Mes bons",
  une:"Mise en avant dans l’annuaire (« À la une », « Nouveautés »)",une_ok:"votre commerce peut y paraître",une_ko:"suspendue : des cotisations restent ouvertes ; votre fiche reste dans l’annuaire",voir_f:"Voir mes commerces",
  bus:"Offres réservées aux passagers des autocars",bus_ok:"vous pouvez en proposer",bus_ko:"plus proposées : des cotisations restent ouvertes ; un bon déjà pris reste valable",
  pour:function(n){return "Pour "+n+" : ";},
  remise:function(r){return "Remise sur la publicité : −"+r+" %";},remise_ok:"grâce à la cotisation payée",pubn:"Publicité",remise_0:"Remise sur la publicité",remise_off:"accordée pour une cotisation payée dans les douze derniers mois",
  voix:"Voix à l’assemblée générale",voix_d:"membre effectif : elle ne dépend jamais du paiement",
  titre:"Votre place dans l’association",complete:"Fiche complète",moins:"Fiche la moins complète",photo:["Photo en vitrine","Photos en vitrine"],bon:["Bon actif","Bons actifs"],vue:["Vue de votre fiche","Vues de vos fiches"],j30:"30 derniers jours",
  detail:"Montre le détail, commerce par commerce.",reg_cot:"Régler ma cotisation",ajouter:function(l){return "Ajouter "+l;},commerce:"commerce",creer:"Créer un bon pour vos clients",direct:"Ouvre directement l’écran où le faire.",geste:"Prochain geste : ",
  avt:function(n,t){return "Vos avantages : "+n+" "+pl(n,"actif","actifs")+" sur "+t;},etat:{ok:"Actif · ",ko:"Perdu · ",off:"À obtenir · "},rub:"Ouvre la rubrique concernée.",
  sans:"(sans enseigne)",ouvre_c:"Ouvre ce commerce à l’endroit concerné.",manque:"il manque : ",compl:"complète",completer:"Compléter",ouvrir:"Ouvrir",
  nph:function(n){return n+" "+pl(n,"photo","photos")+" sur 20 possibles";},ajout:"Ajouter",jq:"jusqu’au",nobon:"aucun bon actif",nvu:function(n){return n+" "+pl(n,"vue","vues")+" sur 30 jours";},chiffres:"Voir les chiffres",
  vos:"Vos indicateurs",liste:"Montre la liste qui compose ce chiffre.",vide:"Aucun élément pour l’instant.",plus:function(n,p){return "Les "+n+" premiers sont montrés ; "+p+" autres dans la rubrique.";},agir:"Ouvre la rubrique où agir.",lib:{}
},nl:{
  susp:"Voordelen geschorst",susp_d:function(t,d){return "Er staat nog lidgeld open ("+t+") na "+d+". Alles komt terug zodra de penningmeester uw betaling registreert.";},
  pa:"Afbetalingsplan loopt",pa_d:"Uw voordelen die wegens wanbetaling geschorst zouden zijn, blijven behouden zolang het plan aanvaard is.",
  pd:"Afbetalingsplan aangevraagd",pd_d:"De penningmeester moet nog antwoorden; intussen beschermt uw aanvraag u.",
  ech:"Lidgeld te betalen",ech_d:function(m,n){return "De vervaldag van "+m+" lidgeld is verstreken.";},ech_p:function(d){return " Een afbetalingsplan aanvragen kan tot en met "+d+".";},
  regle:function(a){return "✓ Lid in orde "+a;},regle_d:function(a){return "Uw lidgeld "+a+" is als betaald geregistreerd.";},regle_r:function(m){return " Nog "+m+" te betalen vóór de vervaldag.";},
  apayer:"Lidgeld te betalen",apayer_d:function(m){return m+" te betalen vóór de vervaldag: de details staan bij uw facturen.";},
  nonenr:function(a){return "Lidgeld "+a+" niet geregistreerd";},nonenr_d:function(a){return "Geen openstaande factuur op uw naam, maar er is ook geen lidgeld "+a+" als betaald geregistreerd.";},
  jour:function(d){return " (handelsdag van "+d+")";},empl:"Standplaats voor uw zaak",empl_c:"te bevestigen vóór de uiterste datum",
  prio:"Voorrang voor leden bij de loting van vrije standplaatsen",prio_r:"leden die in orde zijn komen eerst",
  fac_ok:"gevelplaats bevestigd: ze blijft van u",fac_susp:"gevelplaats bevestigd vóór de schorsing: ze blijft van u",
  voir_j:"De handelsdagen bekijken",susp_r:"geschorst: er staat nog lidgeld open",regler:"Betalen",attend:function(a){return "gaat open zodra het lidgeld "+a+" als betaald geregistreerd is";},mesfac:"Mijn facturen bekijken",
  bons:"Bonnen voor uw klanten",bons_ko:"geen nieuwe bon: er staat nog lidgeld open",bons_ok:"u kunt er aanmaken",mesbons:"Mijn bonnen",
  une:"Uitgelicht in de winkelgids (“À la une”, “Nouveautés”)",une_ok:"uw zaak kan er verschijnen",une_ko:"geschorst: er staat nog lidgeld open; uw fiche blijft in de winkelgids",voir_f:"Mijn zaken bekijken",
  bus:"Aanbiedingen voor buspassagiers",bus_ok:"u kunt er aanbieden",bus_ko:"niet meer getoond: er staat nog lidgeld open; een al genomen bon blijft geldig",
  pour:function(n){return "Voor "+n+": ";},
  remise:function(r){return "Korting op reclame: −"+r+" %";},remise_ok:"dankzij het betaalde lidgeld",pubn:"Reclame",remise_0:"Korting op reclame",remise_off:"toegekend bij lidgeld betaald in de laatste twaalf maanden",
  voix:"Stem op de algemene vergadering",voix_d:"werkend lid: ze hangt nooit van een betaling af",
  titre:"Uw plaats in de vereniging",complete:"Volledige fiche",moins:"Minst volledige fiche",photo:["Foto in de etalage","Foto’s in de etalage"],bon:["Actieve bon","Actieve bonnen"],vue:["Weergave van uw fiche","Weergaven van uw fiches"],j30:"laatste 30 dagen",
  detail:"Toont de details, zaak per zaak.",reg_cot:"Mijn lidgeld betalen",ajouter:function(l){return "Toevoegen: "+l;},commerce:"zaak",creer:"Een bon voor uw klanten aanmaken",direct:"Opent meteen het juiste scherm.",geste:"Volgende stap: ",
  avt:function(n,t){return "Uw voordelen: "+n+" van "+t+" actief";},etat:{ok:"Actief · ",ko:"Verloren · ",off:"Te verkrijgen · "},rub:"Opent de betrokken rubriek.",
  sans:"(zonder uithangbord)",ouvre_c:"Opent deze zaak op de juiste plaats.",manque:"ontbreekt: ",compl:"volledig",completer:"Aanvullen",ouvrir:"Openen",
  nph:function(n){return n+" "+pl(n,"foto","foto’s")+" van maximaal 20";},ajout:"Toevoegen",jq:"tot",nobon:"geen actieve bon",nvu:function(n){return n+" "+pl(n,"weergave","weergaven")+" in 30 dagen";},chiffres:"De cijfers bekijken",
  vos:"Uw indicatoren",liste:"Toont de lijst achter dit cijfer.",vide:"Voorlopig niets.",plus:function(n,p){return "De eerste "+n+" worden getoond; nog "+p+" in de rubriek.";},agir:"Opent de rubriek om te handelen.",
  lib:{"l’enseigne":"het uithangbord","l’adresse complète":"het volledige adres","la catégorie":"de categorie","une photo":"een foto","au moins 3 photos":"minstens 3 foto’s","la description":"de beschrijving","les horaires":"de openingsuren","le téléphone":"het telefoonnummer"}
}};
function lib(t,l){return t.lib[l]||l;}
/* Gestion : la base rend ses phrases en français (bce/indicateurs.sql). Seules ces phrases-là sont traduites ; les textes saisis
   par des personnes (demandes, titres de votes, noms, enseignes) restent tels quels. */
var NL=[
 [/^Demandes traitées à temps$/,"Tijdig behandelde vragen"],[/^Demandes en retard$/,"Vragen over tijd"],[/^Fiches de commerces complètes$/,"Volledige handelaarsfiches"],
 [/^Cotisations (\d{4}) encaissées$/,"Geïnd lidgeld $1"],[/^Plans d’appurement en cours$/,"Lopende afbetalingsplannen"],[/^Décisions consignées en (\d{4})$/,"Vastgelegde beslissingen in $1"],
 [/^Votes qui attendent votre voix$/,"Stemmingen die op u wachten"],[/^Commerces que vous avez validés ce mois$/,"Zaken die u deze maand gevalideerd hebt"],
 [/^Tronçons de rue entièrement relevés$/,"Volledig opgenomen straatvakken"],[/^Vos tronçons entièrement relevés$/,"Uw volledig opgenomen straatvakken"],[/^Tâches tenues à l’échéance$/,"Taken op tijd uitgevoerd"],
 [/^(\d+) sur (\d+)$/,"$1 van $2"],
 [/^Aucune demande close en 90 jours$/,"Geen vraag afgesloten in 90 dagen"],[/^closes à la date attendue, 90 derniers jours$/,"op tijd afgesloten, laatste 90 dagen"],
 [/^aucune demande ouverte n’a dépassé sa date$/,"geen open vraag is over tijd"],[/^ouvertes, date attendue dépassée$/,"open, verwachte datum voorbij"],
 [/^avec logo, photo, prix et horaires$/,"met logo, foto, prijs en openingsuren"],
 [/^aucune cotisation (\d{4}) enregistrée$/,"geen lidgeld $1 geregistreerd"],[/^du montant facturé sur la plateforme$/,"van het gefactureerde bedrag op het platform"],
 [/^(\d+) à décider · (\d+) mensualité\(s\) en retard$/,"$1 te beslissen · $2 achterstallige betaling(en)"],
 [/^votes adoptés et points de PV signés$/,"aangenomen stemmingen en punten uit ondertekende notulen"],[/^(\d+) vote\(s\) ouvert\(s\) au total$/,"$1 open stemming(en) in totaal"],
 [/^validations sur place, à votre nom$/,"validaties ter plaatse, op uw naam"],[/^(\d+) commerce\(s\) validé\(s\) sur (\d+)$/,"$1 van $2 zaken gevalideerd"],
 [/^aucune tâche faite en 90 jours( · (\d+) en retard)?$/,function(m,a,n){return "geen taak uitgevoerd in 90 dagen"+(n?" · "+n+" over tijd":"");}],
 [/^faites à temps, 90 derniers jours( · (\d+) en retard)?$/,function(m,a,n){return "op tijd uitgevoerd, laatste 90 dagen"+(n?" · "+n+" over tijd":"");}],
 [/^Ouvrir les demandes$/,"De vragen openen"],[/^Traiter les demandes$/,"De vragen behandelen"],[/^Compléter les fiches$/,"De fiches aanvullen"],[/^Voir les factures et relancer$/,"Facturen bekijken en herinneren"],
 [/^Ouvrir les plans$/,"De plannen openen"],[/^Ouvrir les réunions et PV$/,"Vergaderingen en notulen openen"],[/^Voter$/,"Stemmen"],[/^Ouvrir les votes$/,"De stemmingen openen"],
 [/^Ouvrir le mode terrain$/,"De terreinmodus openen"],[/^Continuer le relevé$/,"De opname voortzetten"],[/^Ouvrir le plan d’action$/,"Het actieplan openen"],
 [/^close le (\S+), attendue le (\S+)$/,"afgesloten op $1, verwacht op $2"],[/^attendue le (\S+)$/,"verwacht op $1"],
 [/^faite le (\S+), attendue le (\S+)$/,"uitgevoerd op $1, verwacht op $2"],[/^en retard, attendue le (\S+)/,"over tijd, verwacht op $1"],
 [/ · manque : (.*)$/,function(m,l){var n={logo:"logo",photo:"foto",prix:"prijs",horaires:"openingsuren"};return " · ontbreekt: "+l.split(", ").map(function(x){return n[x]||x;}).join(", ");}],
 [/^manque : (.*)$/,function(m,l){var n={logo:"logo",photo:"foto",prix:"prijs",horaires:"openingsuren"};return "ontbreekt: "+l.split(", ").map(function(x){return n[x]||x;}).join(", ");}],
 [/^(\d{4}) : (\d+) payée\(s\) sur (\d+)$/,"$1: $2 van $3 betaald"],[/^(.*) € encaissés sur (.*) €$/,"$1 € geïnd van $2 €"],
 [/^Cotisation (\d{4}) · /,"Lidgeld $1 · "],[/ · échéance (\S+)$/," · vervaldag $1"],
 [/^à décider · /,"te beslissen · "],[/^(\d+) mensualité\(s\) en retard · /,"$1 achterstallige betaling(en) · "],[/^à jour · /,"in orde · "],[/ € en (\d+) fois$/," € in $1 keer"],
 [/^vote adopté · /,"stemming aangenomen · "],[/^PV signé /,"Ondertekende notulen "],
 [/^votre voix manque/,"uw stem ontbreekt"],[/^vous avez voté/,"u hebt gestemd"],[/^ouvert( ·|$)/,"open$1"],[/ · avant le (\S+)$/," · vóór $1"],
 [/, tronçon (\d+)( \(le vôtre\))?$/,function(m,n,v){return ", vak "+n+(v?" (het uwe)":"");}],
 [/^Commerce sans enseigne$/,"Zaak zonder uithangbord"],[/^Fiche sans nom$/,"Fiche zonder naam"],[/^Point sans titre$/,"Punt zonder titel"]];
function nl(s){s=String(s==null?"":s);return NL.reduce(function(a,r){return a.replace(r[0],r[1]);},s);}
function tr(s){return langue()==="nl"?nl(s):s;}
/* le titre d'une ligne est un texte saisi, sauf dans ces deux listes et pour les mentions « sans nom » */
function trT(cle,s){return cle==="encaissement"||cle==="troncons"||/^(Commerce sans enseigne|Fiche sans nom|Point sans titre)$/.test(s)?tr(s):s;}
var CSS='.ind{font:15px/1.45 "Source Sans 3",Arial,sans-serif;color:#1c2330}.ind *{box-sizing:border-box}'+
 '.ind_c{background:#fff;border:1px solid #dfe3ea;border-top:4px solid #14233c;padding:14px 16px;margin:0 0 16px}.ind_h{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;justify-content:space-between}'+
 '.ind h3{font:800 17px/1.2 "Libre Franklin",Arial,sans-serif;margin:0;color:#14233c}.ind_p{margin:6px 0 0;font-size:14.5px;color:#4a5466}'+
 '.ind_lg{min-height:32px;padding:5px 10px;border:1px solid #c6ccd6;background:#fff;color:#5f6675;font:700 12.5px "Libre Franklin",Arial,sans-serif;cursor:pointer;margin-left:auto}'+
 '.ind_st{display:inline-block;font:800 13px/1.2 "Libre Franklin",Arial,sans-serif;padding:7px 11px;border-radius:18px;background:#eef1f6;color:#14233c}.ind_st.ok{background:#e4f3ea;color:#17693a}.ind_st.w{background:#fff3d6;color:#7a4e00}.ind_st.ko{background:#fbe9e6;color:#9c2c1f}'+
 '.ind_g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:12px 0 0}.ind_t{display:block;width:100%;min-width:0;text-align:left;background:#fafbfc;border:1px solid #dfe3ea;border-left:4px solid #14233c;padding:9px 11px;cursor:pointer;color:#222;font:13.5px/1.35 "Source Sans 3",Arial,sans-serif}'+
 '.ind_t:hover{border-color:#14233c}.ind_t[aria-expanded=true]{background:#eef1f6}.ind_t b{display:block;font:800 22px/1.15 "Libre Franklin",Arial,sans-serif;color:#14233c}.ind_t strong{display:block;font-weight:700}.ind_t span{display:block;color:#5f6675;font-size:12.5px}.ind_t.ko{border-left-color:#b23a2b}.ind_t.ko b{color:#b23a2b}.ind_t.ok{border-left-color:#1f8a4c}'+
 '.ind_l{margin:8px 0 0;border:1px solid #dfe3ea;background:#fff;padding:4px 12px 10px;max-height:420px;overflow:auto}.ind_l ul{list-style:none;margin:0;padding:0}.ind_l li{display:grid;grid-template-columns:18px minmax(0,1fr) auto;gap:8px;align-items:center;padding:7px 0;border-bottom:1px solid #eef0f4;overflow-wrap:anywhere}.ind_l li i{font-style:normal;font-weight:800;color:#b23a2b}.ind_l li.ok i{color:#1f8a4c}.ind_l li span{display:block;font-size:13px;color:#5f6675}.ind_l p{margin:8px 0 0;font-size:13.5px;color:#5f6675}'+
 '.ind_b{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:9px 14px;border:1px solid #14233c;background:#fff;color:#14233c;font:700 14px/1.2 "Libre Franklin",Arial,sans-serif;text-decoration:none;cursor:pointer;text-align:center}.ind_b.p{background:#14233c;color:#fff}.ind_l .ind_b{min-height:38px;padding:6px 10px;font-size:13px}.ind_a{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0}'+
 '.ind_v{margin:12px 0 0;border-top:1px solid #dfe3ea;padding-top:10px}.ind_v h4{font:800 14px "Libre Franklin",Arial,sans-serif;margin:0 0 6px}.ind_av{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px}'+
 '.ind_av>div{display:grid;grid-template-columns:22px minmax(0,1fr);gap:2px 8px;border:1px solid #dfe3ea;padding:8px 10px;min-width:0}.ind_av i{font-style:normal;font-weight:800;color:#8a94a6}.ind_av .ok i{color:#1f8a4c}.ind_av .ko i{color:#b23a2b}.ind_av .ko{background:#fdf3f2;border-color:#e6bdb8}.ind_av b{display:block;font-size:14.5px}.ind_av span{display:block;font-size:13px;color:#5f6675}.ind_av button{grid-column:2;justify-self:start;background:none;border:0;padding:6px 0 0;min-height:32px;color:#14233c;font:700 13.5px "Source Sans 3",Arial,sans-serif;text-decoration:underline;cursor:pointer}'+
 '#place_box.hors{display:none!important}#ind_bande{margin:14px 0 16px}'+
 '@media(max-width:700px){.ind_g{grid-template-columns:repeat(2,minmax(0,1fr))}.ind_av{grid-template-columns:minmax(0,1fr)}.ind_a .ind_b{flex:1 1 100%}.ind_l li{grid-template-columns:18px minmax(0,1fr)}.ind_l li .ind_b{grid-column:2;justify-self:start}}';
function style(){if(document.getElementById("ind_css"))return;var s=document.createElement("style");s.id="ind_css";s.textContent=CSS;document.head.appendChild(s);}
function lire(sb,fn){return sb.rpc(fn).then(function(x){var d=x&&!x.error&&x.data;return d&&typeof d==="object"&&!Array.isArray(d)?d:null;}).catch(function(){return null;});}

/* ================= Commerçant ================= */
var M=null,MD=null,MQ=0,CX=null,MB=null,OUV="";
function commercant(box,sb,ctx){if(!box)return;style();box.classList.add("ind");CX=ctx;MB=box;
  if(ctx.D!==MD){MD=ctx.D;charger(sb);}dessiner();}
function charger(sb){var q=++MQ;return lire(sb,"acrb_indicateurs_moi").then(function(d){if(q!==MQ)return;M=d;dessiner();});}
function vivants(){return (CX.D.magasins||[]).filter(function(m){return !m.retire_le;});}
function lesPhotos(m){return (CX.D.photos||[]).filter(function(p){return p.magasin_id===m.id&&!p.masque;}).length;}
function lesVues(m){var c=CX.chiffres&&CX.chiffres.magasins&&CX.chiffres.magasins[String(m.id)];return c?+((c.j30||{}).vues)||0:0;}
function lesBons(m){return ((M&&M.bons)||[]).filter(function(b){return String(b.commerce)===String(m.id);});}
/* le premier geste qui manque à une fiche (même règle que la jauge : completude() de la page) */
function manques(m){return CX.completude(m).manque.filter(function(x){return !(x.t==="photos"&&m.delegue);});}
function situation(t){var a=M.annee,tt=+M.total||0,e=+M.echu||0;
  if(M.suspendu)return ["ko",t.susp,t.susp_d(eur(tt),fd(M.effet_le))];
  if(M.statut==="plan_accepte")return ["w",t.pa,t.pa_d];
  if(M.statut==="plan_demande")return ["w",t.pd,t.pd_d];
  if(e>0)return ["w",t.ech,t.ech_d(eur(e),e)+(M.peut_demander?t.ech_p(fd(M.demande_jusqu_au)):"")];
  if(M.en_regle_annee===true)return ["ok",t.regle(a),t.regle_d(a)+(tt>0?t.regle_r(eur(tt)):"")];
  if(tt>0)return ["",t.apayer,t.apayer_d(eur(tt))];
  return ["",t.nonenr(a),t.nonenr_d(a)];}
/* avantages : [état ok|off|ko, nom, raison, libellé du geste, rubrique] — seulement ce que la plateforme applique vraiment */
function avantages(t){var L=[],an=M.annee_journee,s=M.suspendu,j=M.journee?t.jour(fd(M.journee)):"",C=M.commerces||[];
  var noms=function(l){return l.map(function(c){return c.enseigne||t.commerce;}).join(", ");};
  var droit=function(nom,ok){if(M.en_regle_journee)return ["ok",nom,ok,t.voir_j,"jc"];
    return s?["ko",nom,t.susp_r,t.regler,"fac"]:["off",nom,t.attend(an),t.mesfac,"fac"];};
  /* façade confirmée : acquise, même si la suspension tombe ensuite (bce/appurement_avantages.sql) */
  var F=C.filter(function(c){return c.facade&&(!s||M.avantages);}),R=C.filter(function(c){return F.indexOf(c)<0;});
  if(F.length){var r=s?t.fac_susp:t.fac_ok;L.push(["ok",t.empl+j,R.length?t.pour(noms(F))+r:r,t.voir_j,"jc"]);
    if(R.length){var d=droit(t.empl+j,t.empl_c);d[2]=t.pour(noms(R))+d[2];L.push(d);}}
  if(M.en_regle_journee===true||M.en_regle_journee===false){
    if(!F.length)L.push(droit(t.empl+j,t.empl_c));
    L.push(droit(t.prio,t.prio_r));}
  L.push(s?["ko",t.bons,t.bons_ko,t.regler,"fac"]:["ok",t.bons,t.bons_ok,t.mesbons,"bons"]);
  if(M.avantages&&C.length){var oui=C.filter(function(c){return c.ok!==false;}),non=C.filter(function(c){return c.ok===false;}),mixte=oui.length&&non.length;
    [[t.une,t.une_ok,t.une_ko,t.voir_f,"com"],[t.bus,t.bus_ok,t.bus_ko,t.mesbons,"bons"]].forEach(function(x){
      if(oui.length)L.push(["ok",x[0],(mixte?t.pour(noms(oui)):"")+x[1],x[3],x[4]]);
      if(non.length)L.push(["ko",x[0],(mixte?t.pour(noms(non)):"")+x[2],t.regler,"fac"]);});}
  var P=CX.pub;if(P&&P.actif)L.push(+P.palier>0?["ok",t.remise(P.rabais),t.remise_ok,t.pubn,"pub"]:["off",t.remise_0,t.remise_off,t.mesfac,"fac"]);
  if(M.membre_effectif)L.push(["ok",t.voix,t.voix_d,"",""]);
  return L;}
function dessiner(){var box=MB;if(!box||!CX||!CX.D)return;var mg=vivants();if(!mg.length){box.hidden=true;return;}box.hidden=false;
  var t=T[langue()],un=mg.length===1,pire=mg.map(function(m){return {m:m,p:CX.completude(m).pct};}).sort(function(a,b){return a.p-b.p;})[0];
  var nph=mg.reduce(function(a,m){return a+lesPhotos(m);},0),nbo=mg.reduce(function(a,m){return a+lesBons(m).length;},0),nvu=mg.reduce(function(a,m){return a+lesVues(m);},0);
  var st=M&&!CX.delegue?situation(t):null;
  var K=[["fiche",pire.p+" %",un?t.complete:t.moins,un?"":pire.m.enseigne||"",pire.p>=100?"ok":""],
    ["photos",nph,pl(nph,t.photo[0],t.photo[1]),"",""]];
  if(M&&!CX.delegue)K.push(["bons",nbo,pl(nbo,t.bon[0],t.bon[1]),"",""]);
  if(CX.chiffres)K.push(["vues",nvu,pl(nvu,t.vue[0],t.vue[1]),t.j30,""]);
  var h='<div class="ind_c" id="ind_carte" lang="'+langue()+'"><div class="ind_h"><h3>'+t.titre+'</h3>'+btLangue("ind_lg")+(st?'<span class="ind_st '+st[0]+'" id="ind_statut">'+esc(st[1])+'</span>':'')+'</div>'+(st?'<p class="ind_p">'+esc(st[2])+'</p>':'');
  h+='<div class="ind_g">'+K.map(function(k){return '<button type="button" class="ind_t '+k[4]+'" data-ind="'+k[0]+'" aria-expanded="'+(OUV===k[0])+'" data-aide="'+esc(t.detail)+'"><b>'+esc(k[1])+'</b><strong>'+esc(k[2])+'</strong>'+(k[3]?'<span>'+esc(k[3])+'</span>':'')+'</button>';}).join("")+'</div>';
  if(OUV)h+=detail(mg,t);
  /* le prochain geste : un seul, le plus utile */
  var g=null,x=manques(pire.m)[0]||null,mm=pire.m;
  if(!x)mg.some(function(m){var y=manques(m)[0];if(y){x=y;mm=m;}return !!y;});
  if(st&&(st[0]==="ko"||(M.statut!=="plan_accepte"&&M.statut!=="plan_demande"&&+M.echu>0)))g=[t.reg_cot,'data-va="fac"'];
  else if(x)g=[t.ajouter(lib(t,x.lib))+(un?"":" ("+(mm.enseigne||t.commerce)+")"),'data-fiche="'+esc(mm.id)+'" data-quoi="'+x.t+'"'];
  else if(st&&!nbo)g=[t.creer,'data-va="bons"'];
  h+=g?'<div class="ind_a"><button type="button" class="ind_b p" id="ind_geste" '+g[1]+' data-aide="'+esc(t.direct)+'">'+t.geste+esc(g[0].charAt(0).toLowerCase()+g[0].slice(1))+'</button></div>':'';
  if(st){var L=avantages(t),actifs=L.filter(function(a){return a[0]==="ok";}).length;
    L.sort(function(a,b){var o={ko:0,off:1,ok:2};return o[a[0]]-o[b[0]];});
    h+='<div class="ind_v"><h4>'+t.avt(actifs,L.length)+'</h4><div class="ind_av">'+L.map(function(a){return '<div class="'+a[0]+'"><i aria-hidden="true">'+(a[0]==="ok"?"✓":a[0]==="ko"?"✕":"○")+'</i><div><b>'+esc(a[1])+'</b><span>'+t.etat[a[0]]+esc(a[2])+'</span></div>'+(a[3]?'<button type="button" data-va="'+a[4]+'" data-aide="'+esc(t.rub)+'">'+esc(a[3])+'</button>':'')+'</div>';}).join("")+'</div></div>';}
  box.innerHTML=h+'</div>';
  document.getElementById("ind_lg").onclick=function(){changer();var n=document.getElementById("ind_lg");if(n)n.focus({preventScroll:true});};
  box.querySelectorAll("[data-ind]").forEach(function(b){b.onclick=function(){OUV=OUV===b.dataset.ind?"":b.dataset.ind;dessiner();var n=box.querySelector('[data-ind="'+b.dataset.ind+'"]');if(n)n.focus({preventScroll:true});};});
  box.querySelectorAll("[data-va]").forEach(function(b){b.onclick=function(){CX.aller(b.dataset.va,b.dataset.id);};});
  box.querySelectorAll("[data-fiche]").forEach(function(b){b.onclick=function(){CX.completer(b.dataset.fiche,b.dataset.quoi,b);};});}
/* la liste qui compose le chiffre touché */
function detail(mg,t){var li=function(m,ok,sous,lib,attr){return '<li class="'+(ok?"ok":"")+'"><i aria-hidden="true">'+(ok?"✓":"○")+'</i><div><b>'+esc(m.enseigne||t.sans)+'</b><span>'+sous+'</span></div><button type="button" class="ind_b" '+attr+' data-aide="'+esc(t.ouvre_c)+'">'+lib+'</button></li>';};
  var h=mg.map(function(m){var va=function(r){return 'data-va="'+r+'" data-id="'+esc(m.id)+'"';};
    if(OUV==="fiche"){var c=CX.completude(m),x=manques(m)[0];return li(m,c.pct>=100,c.pct+" %"+" · "+(c.manque.length?t.manque+esc(c.manque.map(function(y){return lib(t,y.lib);}).join(", ")):t.compl),x?t.completer:t.ouvrir,x?'data-fiche="'+esc(m.id)+'" data-quoi="'+x.t+'"':va("com"));}
    if(OUV==="photos"){var n=lesPhotos(m);return li(m,n>=3,t.nph(n),m.delegue?t.ouvrir:t.ajout,va(m.delegue?"com":"photos"));}
    if(OUV==="bons"){var bs=lesBons(m);return li(m,bs.length>0,bs.length?bs.map(function(b){return esc(b.titre)+" ("+t.jq+" "+fd(b.fin)+")";}).join(" ; "):t.nobon,t.mesbons,va("bons"));}
    var v=lesVues(m);return li(m,v>0,t.nvu(v),t.chiffres,va("chiffres"));}).join("");
  return '<div class="ind_l" id="ind_detail"><ul>'+h+'</ul></div>';}

/* ================= Gestion ================= */
var G=null,GQ=0,GOUV="",GZ=null;
function mesInd(){var R=window.ROLES_AFF||window.MES_ROLES||[];return ((G&&G.indicateurs)||[]).filter(function(i){return (i.roles||[]).some(function(r){return R.indexOf(r)>=0;});});}
function vider(){GQ++;G=null;GOUV="";if(GZ){GZ.innerHTML="";}var s=document.getElementById("ind_seul");if(s)s.remove();}
function gestion(sb){style();var q=++GQ;G=null;GOUV="";return lire(sb,"acrb_indicateurs_gestion").then(function(d){if(q!==GQ)return;G=d;
  /* un seul écran accessible (tronçon confié) : pas d'accueil à tuiles, la bande se pose au-dessus */
  setTimeout(function(){if(q!==GQ)return;if(!document.querySelector(".nvl-ind")&&mesInd().length){var g=document.getElementById("grid"),s=document.getElementById("ind_seul");if(!s){s=document.createElement("div");s.id="ind_seul";g.parentNode.insertBefore(s,g);}rendreG(s);}},600);
  if(GZ)rendreG(GZ);});}
function bande(el){style();GZ=el;var s=document.getElementById("ind_seul");if(s)s.remove();rendreG(el);}
function rendreG(el){var L=mesInd();el.classList.add("ind");
  if(!L.length){el.innerHTML="";return;}
  var o=L.filter(function(i){return i.cle===GOUV;})[0];
  var t=T[langue()],h='<div id="ind_bande" class="ind_c" lang="'+langue()+'"><div class="ind_h"><h3>'+t.vos+'</h3>'+btLangue("ind_lgg")+'</div><div class="ind_g">'+L.map(function(i){return '<button type="button" class="ind_t '+esc(i.ton||"")+'" data-ind="'+esc(i.cle)+'" aria-expanded="'+(GOUV===i.cle)+'" data-aide="'+esc(t.liste)+'"><b>'+esc(tr(i.valeur))+'</b><strong>'+esc(tr(i.libelle))+'</strong><span>'+esc(tr(i.sous))+'</span></button>';}).join("")+'</div>';
  if(o){var l=o.liste||[],plus=(+o.total||0)-l.length;
    h+='<div class="ind_l" id="ind_detail">'+(l.length?'<ul>'+l.map(function(x){return '<li class="'+(x.ok?"ok":"")+'"><i aria-hidden="true">'+(x.ok?"✓":"○")+'</i><div><b>'+esc(trT(o.cle,x.t))+'</b><span>'+esc(tr(x.s))+'</span></div></li>';}).join("")+'</ul>':'<p>'+t.vide+'</p>')+
      (plus>0?'<p>'+t.plus(l.length,plus)+'</p>':'')+
      (o.geste&&o.geste.href?'<div class="ind_a"><a class="ind_b p" href="'+esc(o.geste.href)+'" data-aide="'+esc(t.agir)+'">'+esc(tr(o.geste.libelle))+'</a></div>':'')+'</div>';}
  h+='</div>';if(el._h===h&&el.firstChild)return;el._h=h;
  if(window.ESPNAV&&ESPNAV.garder)ESPNAV.garder(function(){el.innerHTML=h;});else el.innerHTML=h;
  document.getElementById("ind_lgg").onclick=function(){changer();var n=document.getElementById("ind_lgg");if(n)n.focus({preventScroll:true});};
  el.querySelectorAll("[data-ind]").forEach(function(b){b.onclick=function(){GOUV=GOUV===b.dataset.ind?"":b.dataset.ind;rendreG(el);var n=el.querySelector('[data-ind="'+b.dataset.ind+'"]');if(n)n.focus({preventScroll:true});};});}

window.addEventListener("acrb_ap_langue",function(){if(MB&&!MB.hidden&&CX)dessiner();var b=document.getElementById("ind_bande");if(b&&b.parentNode)rendreG(b.parentNode);});
window.INDIC={nl:nl,commercant:commercant,rafraichir:function(sb){if(MD)charger(sb);},gestion:gestion,bande:bande,vider:vider};
})();
