/* Lecture des extraits de compte bancaires (demande 117, Karim, 06/12/2026 : rapprochement bancaire du volet Finances).
   Un seul lecteur, utilisé par l'écran Finances › Banque (bce/banque.js) et par les bancs hors ligne (t/banque/) :
     - CODA belge (Febelfin, version 2) : enregistrements 0, 1, 2.1, 2.2, 2.3, 3.x, 4, 8, 9 ; la communication structurée
       (type 101/102) est lue dans son champ dédié ; les détails d'un paiement groupé (n° de détail ≠ 0000) ne sont pas recomptés ;
     - CSV des banques belges (Belfius, BNP Paribas Fortis, KBC, ING, Argenta, Crelan, ou toute autre) : séparateur, encodage
       (UTF-8 ou Windows-1252), format des dates et des montants détectés ; colonnes reconnues par leurs titres FR, NL ou EN ;
     - Excel (.xlsx, .xls) : la première feuille est lue comme un CSV (bibliothèque SheetJS chargée seulement à ce moment-là).
   Rien n'est envoyé d'ici : le lecteur rend une liste de mouvements et la liste des lignes rejetées, chacune avec sa raison.
   Expose window.BANQUE_LIRE (navigateur) ou module.exports (node) :
     lire(octets, nom, {XLSX}) -> Promise<resultat> ; lireTexte(texte, nom) ; lireLignes(lignes, nom) ; ogmValide ; ogmFormat ; ogmExtraire. */
(function(racine){
"use strict";
function sansAccents(s){return String(s==null?"":s).normalize("NFD").replace(/[̀-ͯ]/g,"");}
function cle(s){return sansAccents(s).toLowerCase().replace(/[^a-z0-9]+/g," ").trim();}
function pad(n,l){n=String(n);while(n.length<l)n="0"+n;return n;}

/* ---------- communication structurée belge (+++123/4567/89012+++) : 10 chiffres + 2 chiffres de contrôle modulo 97 ---------- */
function ogmValide(s){var d=String(s==null?"":s).replace(/\D/g,"");if(d.length!==12)return false;var n=parseInt(d.slice(0,10),10)%97;if(n===0)n=97;return n===parseInt(d.slice(10),10);}
function ogmFormat(s){var d=String(s==null?"":s).replace(/\D/g,"");if(d.length!==12)return null;return "+++"+d.slice(0,3)+"/"+d.slice(3,7)+"/"+d.slice(7)+"+++";}
/* cherche une communication structurée dans un texte libre ; ne garde que celles dont le contrôle modulo 97 est juste */
function ogmExtraire(t){t=String(t==null?"":t);var m,r=[/[+*]{3}\s*(\d{3})\s*\/\s*(\d{4})\s*\/\s*(\d{5})\s*[+*]{3}/g,/(?:^|[^\d])(\d{3})\s?\/\s?(\d{4})\s?\/\s?(\d{5})(?!\d)/g,/(?:^|[^\d])(\d{12})(?!\d)/g];
  for(var i=0;i<r.length;i++){r[i].lastIndex=0;while((m=r[i].exec(t))){var d=(m[1]+(m[2]||"")+(m[3]||"")).replace(/\D/g,"");if(ogmValide(d))return ogmFormat(d);}}
  return null;}
/* une communication qui a la forme d'une structurée mais dont le contrôle est faux : signalée (« communication structurée invalide ») */
function ogmMalformee(t){var m=/[+*]{3}\s*(\d{3})\s*\/\s*(\d{4})\s*\/\s*(\d{5})\s*[+*]{3}/.exec(String(t||""));return m&&!ogmValide(m[1]+m[2]+m[3])?m[1]+"/"+m[2]+"/"+m[3]:null;}

function ibanNet(s){var x=String(s==null?"":s).toUpperCase().replace(/[^A-Z0-9]/g,"");return /^[A-Z]{2}\d{2}[A-Z0-9]{8,30}$/.test(x)?x:"";}
function arrondi(n){return Math.round(n*100)/100;}

/* ---------- décodage : UTF-8 si le fichier est du UTF-8 valable, sinon Windows-1252 (exports ING, Belfius, CODA) ---------- */
function decoder(octets){var u8=octets instanceof Uint8Array?octets:new Uint8Array(octets),enc="utf-8",t;
  if(u8.length>=3&&u8[0]===0xEF&&u8[1]===0xBB&&u8[2]===0xBF){u8=u8.subarray(3);enc="utf-8 (avec BOM)";}
  else if(u8.length>=2&&u8[0]===0xFF&&u8[1]===0xFE){return {texte:new TextDecoder("utf-16le").decode(u8.subarray(2)),encodage:"utf-16"};}
  try{t=new TextDecoder("utf-8",{fatal:true}).decode(u8);}catch(e){t=null;}
  if(t==null){try{t=new TextDecoder("windows-1252").decode(u8);enc="windows-1252";}catch(e){t=new TextDecoder("latin1").decode(u8);enc="latin-1";}}
  return {texte:t,encodage:enc};}

/* =====================================================  CODA  ===================================================== */
function estCoda(t){var l=String(t).replace(/^﻿/,"").split(/\r?\n/).filter(function(x){return x.trim();});
  return l.length>=2&&/^0000\d/.test(l[0])&&l.some(function(x){return /^1[0-3]/.test(x);})&&l[0].length>=100&&l.slice(0,10).filter(function(x){return x.length>=100&&x.length<=132;}).length>=Math.min(l.length,10)*0.7;}
function dCoda(s){if(!/^\d{6}$/.test(s)||s==="000000")return null;var j=+s.slice(0,2),m=+s.slice(2,4),a=2000+(+s.slice(4,6));if(m<1||m>12||j<1||j>31)return null;return a+"-"+pad(m,2)+"-"+pad(j,2);}
function mCoda(signe,s){if(!/^\d{15}$/.test(s))return null;var v=parseInt(s,10)/1000;return arrondi(signe==="1"?-v:v);}
function compteCoda(structure,z){/* z = positions 6 à 42 (37 caractères) */
  if(structure==="2"||structure==="3"){var ib=z.slice(0,34).trim();return {compte:ibanNet(ib)||ib.replace(/\s+/g,""),devise:z.slice(34,37).trim()||"EUR"};}
  if(structure==="0")return {compte:z.slice(0,12).trim(),devise:z.slice(13,16).trim()||"EUR"};
  return {compte:z.slice(0,34).trim(),devise:z.slice(34,37).trim()||"EUR"};}
function lireCoda(texte,nom){
  var L=String(texte).replace(/^﻿/,"").split(/\r?\n/),R=resultatVide("coda",nom),cur=null,compte="",devise="EUR",details=0,t9=null,nb123=0,deb=0,cre=0;
  function clore(){if(cur){cur.communication=cur._c.join("").replace(/\s+/g," ").trim();
      if(!cur.communication_structuree){var x=ogmExtraire(cur.communication);if(x)cur.communication_structuree=x;}
      if(!cur.communication&&cur._info.length)cur.communication=cur._info.join(" ").replace(/\s+/g," ").trim();
      if(!cur.communication&&cur.ogm_invalide)cur.communication="+++"+cur.ogm_invalide+"+++ (clé de contrôle fausse)";
      delete cur._c;delete cur._info;delete cur._ok;
      if(cur.montant===0)R.rejets.push({ligne:cur.ligne,raison:"montant nul",texte:cur.reference});else R.mouvements.push(cur);cur=null;}}
  for(var i=0;i<L.length;i++){var s=L[i].replace(/\s+$/,"");if(!s.trim())continue;var n=i+1;
    if(s.length<100){R.rejets.push({ligne:n,raison:"ligne CODA trop courte ("+s.length+" caractères au lieu de 128)",texte:s.slice(0,60)});continue;}
    while(s.length<128)s+=" ";
    var t=s.charAt(0),st=s.charAt(1);
    if(t==="0"){R.infos.push("Fichier CODA créé le "+(dCoda(s.slice(5,11))||"?").split("-").reverse().join("/")+(s.charAt(127)==="2"?" (version 2)":" (version "+s.charAt(127)+")"));if(s.charAt(16)==="D")R.infos.push("Le fichier se déclare comme un duplicata : rien ne sera compté deux fois.");}
    else if(t==="1"){clore();deb=0;cre=0;var c=compteCoda(st,s.slice(5,42));compte=c.compte;devise=c.devise;var so=mCoda(s.charAt(42),s.slice(43,58)),ds=dCoda(s.slice(58,64));
      R.releves.push({compte:compte,devise:devise,numero:s.slice(2,5),solde_ouverture:so,date_ouverture:ds,titulaire:s.slice(64,90).trim()});
      if(R.solde_ouverture==null){R.solde_ouverture=so;R.date_ouverture=ds;}if(!R.compte)R.compte=compte;R.devise=devise;}
    else if(t==="2"&&st==="1"){clore();nb123++;var det=s.slice(6,10);var mt=mCoda(s.charAt(31),s.slice(32,47));
      if(det!=="0000"){details++;continue;}
      R.lus++;
      if(mt==null){R.rejets.push({ligne:n,raison:"montant illisible",texte:s.slice(32,47)});continue;}
      var dv=dCoda(s.slice(47,53)),dc=dCoda(s.slice(115,121))||dv;
      if(!dc){R.rejets.push({ligne:n,raison:"date illisible",texte:s.slice(115,121)});continue;}
      if(mt<0)deb+=-mt;else cre+=mt;
      cur={ligne:n,date:dc,date_valeur:dv,montant:mt,devise:devise,compte:compte,reference:s.slice(10,31).trim(),sequence:s.slice(121,124)+"-"+s.slice(2,6),
        code_operation:s.slice(53,61),contrepartie_nom:"",contrepartie_iban:"",communication:"",communication_structuree:null,_c:[],_info:[]};
      if(s.charAt(61)==="1"){var ty=s.slice(62,65);if(ty==="101"||ty==="102"){var og=s.slice(65,77);cur.communication_structuree=ogmValide(og)?ogmFormat(og):null;if(!cur.communication_structuree)cur.ogm_invalide=og.slice(0,3)+"/"+og.slice(3,7)+"/"+og.slice(7);}
        else cur._info.push(s.slice(65,115).trim());}
      else cur._c.push(s.slice(62,115));}
    else if(t==="2"&&st==="2"){nb123++;if(cur&&s.slice(6,10)==="0000"){cur._c.push(s.slice(10,63));var bic=s.slice(98,109).trim();if(bic)cur.contrepartie_bic=bic;}}
    else if(t==="2"&&st==="3"){nb123++;if(cur&&s.slice(6,10)==="0000"){var z=s.slice(10,47),ib2=ibanNet(z.slice(0,34))||z.slice(0,34).trim();cur.contrepartie_iban=ib2;cur.contrepartie_nom=s.slice(47,82).trim();cur._c.push(s.slice(82,125));}}
    else if(t==="3"){nb123++;if(cur&&s.slice(6,10)==="0000"){var tx=st==="1"?s.slice(40,113):st==="2"?s.slice(10,115):s.slice(10,100);
        if(st==="1"&&s.charAt(39)==="1"){/* communication structurée d'information (ex. 001 : nom et adresse de la contrepartie) */var ty3=tx.slice(0,3);if(ty3==="001"&&!cur.contrepartie_nom)cur.contrepartie_nom=tx.slice(3,73).trim().slice(0,70);}
        else cur._info.push(tx.trim());}}
    else if(t==="4"){/* communication libre de l'extrait : informative */}
    else if(t==="8"){clore();var c8=compteCoda(st,s.slice(4,41)),sc=mCoda(s.charAt(41),s.slice(42,57)),d8=dCoda(s.slice(57,63));
      var rl=R.releves[R.releves.length-1];if(rl){rl.solde_cloture=sc;rl.date_cloture=d8;}
      /* plusieurs comptes dans un fichier : les soldes d'en-tête restent ceux du premier compte (sinon on mélangerait deux comptes) */
      if(!rl||rl.compte===R.compte){R.solde_cloture=sc;R.date_cloture=d8;}}
    else if(t==="9"){clore();var t9c={n:parseInt(s.slice(16,22),10),deb:parseInt(s.slice(22,37),10)/1000,cre:parseInt(s.slice(37,52),10)/1000,ldeb:arrondi(deb),lcre:arrondi(cre),ligne:n};
      t9c.ok=Math.abs(t9c.deb-t9c.ldeb)<0.006&&Math.abs(t9c.cre-t9c.lcre)<0.006;(t9=t9||[]).push(t9c);deb=0;cre=0;}
    else R.rejets.push({ligne:n,raison:"type d'enregistrement CODA inconnu ("+t+")",texte:s.slice(0,40)});}
  clore();
  R.banque=banqueIban(R.compte);
  if(details)R.infos.push(details+" ligne"+(details>1?"s":"")+" de détail d’un paiement groupé : déjà comprise"+(details>1?"s":"")+" dans le montant global, pas recomptée"+(details>1?"s":"")+".");
  if(t9){var faux=t9.filter(function(x){return !x.ok;});R.controle={ok:!faux.length,debit:t9.reduce(function(a,x){return a+x.deb;},0),credit:t9.reduce(function(a,x){return a+x.cre;},0)};
    if(!faux.length)R.infos.push("Contrôle de fin de fichier (enregistrement 9) : totaux des débits et des crédits conformes"+(t9.length>1?" pour les "+t9.length+" relevés":"")+".");
    else faux.forEach(function(x){R.infos.push("Attention : les totaux de fin de relevé (ligne "+x.ligne+" : débits "+x.deb.toFixed(2)+", crédits "+x.cre.toFixed(2)+") ne correspondent pas aux mouvements lus (débits "+x.ldeb.toFixed(2)+", crédits "+x.lcre.toFixed(2)+") : vérifiez que l’extrait est complet.");});}
  else R.infos.push("Le fichier CODA n’a pas d’enregistrement de fin (9) : il est peut-être incomplet.");
  var cps=R.releves.map(function(x){return x.compte;}).filter(function(x,i,a){return x&&a.indexOf(x)===i;});
  if(cps.length>1)R.infos.push("Le fichier contient "+cps.length+" comptes ("+cps.join(", ")+") : chaque mouvement garde son compte ; les soldes affichés sont ceux du premier.");
  bornes(R);return R;}
/* banque déduite du compte belge (code banque, chiffres 5 à 7 de l'IBAN) */
function banqueIban(ib){var m=/^BE\d{2}(\d{3})/.exec(String(ib||"").replace(/\s/g,"").toUpperCase());if(!m)return "";var c=+m[1];
  if((c>=1&&c<=49)||(c>=140&&c<=149)||(c>=200&&c<=214)||(c>=220&&c<=298))return "BNP Paribas Fortis";if((c>=50&&c<=99)||(c>=550&&c<=560)||(c>=795&&c<=799))return "Belfius";
  if((c>=300&&c<=399)||(c>=630&&c<=631))return "ING";if((c>=400&&c<=499)||(c>=730&&c<=749)||(c>=900&&c<=902))return "KBC";if(c>=973&&c<=979)return "Argenta";if((c>=103&&c<=108)||(c>=850&&c<=853)||(c>=859&&c<=860))return "Crelan";return "";}

/* =====================================================  CSV / Excel  ===================================================== */
function resultatVide(format,nom){return {format:format,nom:nom||"",banque:"",encodage:"",separateur:"",compte:"",devise:"EUR",solde_ouverture:null,date_ouverture:null,solde_cloture:null,date_cloture:null,
  date_du:null,date_au:null,lus:0,mouvements:[],rejets:[],infos:[],releves:[],colonnes:[]};}
function bornes(R){R.mouvements.forEach(function(m){if(!R.date_du||m.date<R.date_du)R.date_du=m.date;if(!R.date_au||m.date>R.date_au)R.date_au=m.date;});}
/* découpe CSV (guillemets, "" doublés, retours à la ligne dans un champ) */
function decouper(t,sep){var L=[],l=[],c="",q=false,i=0,n=t.length;
  for(;i<n;i++){var ch=t.charAt(i);
    if(q){if(ch==='"'){if(t.charAt(i+1)==='"'){c+='"';i++;}else q=false;}else c+=ch;}
    else if(ch==='"'&&c.trim()===""){q=true;c="";}
    else if(ch===sep){l.push(c);c="";}
    else if(ch==="\n"||ch==="\r"){if(ch==="\r"&&t.charAt(i+1)==="\n")i++;l.push(c);L.push(l);l=[];c="";}
    else c+=ch;}
  if(c!==""||l.length){l.push(c);L.push(l);}return L;}
function separateur(t){var tete=t.split(/\r?\n/).slice(0,40),best=";",score=-1;
  [";","\t",",","|"].forEach(function(s){var cpt={};tete.forEach(function(l){if(!l.trim())return;var k=decouper(l,s)[0];var n=k?k.length:0;if(n>1)cpt[n]=(cpt[n]||0)+1;});
    var mode=0,f=0;Object.keys(cpt).forEach(function(k){if(cpt[k]>f||(cpt[k]===f&&+k>mode)){f=cpt[k];mode=+k;}});var sc=mode>=3?f*100+mode:mode>1?f:0;if(sc>score){score=sc;best=s;}});
  return best;}

/* titres de colonnes connus (normalisés : minuscules, sans accents ni ponctuation) ; l'ordre donne la préférence */
var COLS={
  date:["date comptable","date de comptabilisation","boekingsdatum","boekdatum","booking date","date d execution","uitvoeringsdatum","execution date","date operation","date d operation","date de l operation","verrichtingsdatum","transaction date","date transaction","date","datum","date de l extrait"],
  date_valeur:["date valeur","date de valeur","valutadatum","value date","valuta","valeur"],
  montant:["montant","bedrag","amount","montant eur","bedrag eur","montant en eur","bedrag in eur","amount eur","montant de l operation","bedrag van de verrichting","transaction amount"],
  credit:["credit","credit eur","bij","entree","entrees","inkomsten","ontvangsten","montant credit","creditbedrag"],
  debit:["debit","debet","debit eur","af","sortie","sorties","uitgaven","montant debit","debetbedrag"],
  devise:["devise","devise du compte","munt","munteenheid","valuta rekening","devies","currency","account currency","monnaie","valuta van de rekening"],
  contrepartie_nom:["nom de la contrepartie","nom contrepartie","nom contrepartie contient","nom du beneficiaire","nom du donneur d ordre","naam van de tegenpartij","naam tegenpartij","naam tegenpartij bevat","name of the counterparty","counterparty name","name counterparty","beneficiaire","tegenpartij naam","naam begunstigde","contrepartie nom","contrepartie","tegenpartij","counterparty"],
  contrepartie_iban:["compte contrepartie","compte de la contrepartie","numero de compte contrepartie","numero de compte de la contrepartie","compte partie adverse","rekening tegenpartij","rekeningnummer tegenpartij","counterparty account","account counterparty","iban contrepartie","iban tegenpartij","iban counterparty","compte beneficiaire","contrepartie","tegenpartij","counterparty"],
  communication_structuree:["communication structuree","gestructureerde mededeling","structured communication","structured reference","communication structuree contrepartie"],
  communication:["communication","communications","communication libre","mededeling","mededelingen","vrije mededeling","message","bericht","free communication","remittance information"],
  details:["details","detail","details du mouvement","detail van de omzet","detail van de verrichting","omschrijving","description","libelles","libelle","transaction","beschrijving","transactie","type de transaction","type verrichting","type d operation","transaction type","type operation","informations complementaires"],
  reference:["numero de sequence","volgnummer","sequence number","reference","referentie","reference bancaire","numero de transaction","transactienummer","omzetnummer","transaction id","transaction number","ref","id transaction","numero d operation"],
  extrait:["numero de l extrait","numero d extrait","numero extrait","afschriftnummer","rekeninguittrekselnummer","uittrekselnummer","statement number","extrait"],
  compte:["numero de compte","compte","rekeningnummer","rekening","account","account number","iban","votre compte","uw rekening"],
  solde:["solde","saldo","balance","solde apres operation","saldo na verrichting"],
  statut:["statut","status"]};
function colonnes(entete){var c={},pris={};var e=entete.map(cle);
  Object.keys(COLS).forEach(function(k){for(var i=0;i<COLS[k].length&&c[k]==null;i++){var j=e.indexOf(COLS[k][i]);if(j>=0&&!pris[j]){c[k]=j;pris[j]=k;}}});
  return c;}
function trouverEntete(L){var meilleur=-1,mc=null,ms=0;
  for(var i=0;i<Math.min(L.length,40);i++){var r=L[i];if(!r||r.length<2)continue;var c=colonnes(r.map(function(x){return x==null?"":String(x);})),n=Object.keys(c).length;
    var ok=c.date!=null&&(c.montant!=null||c.credit!=null||c.debit!=null);if(ok&&n>ms){ms=n;meilleur=i;mc=c;}}
  return meilleur<0?null:{i:meilleur,c:mc};}

/* montants : « 1.234,56 », « -1 234,56 », « 1,234.56 », « +12,50 », « 12,50- », « € 12,50 », « (12,50) » ; dec = séparateur décimal du fichier */
function mTexte(v,dec){if(typeof v==="number")return isFinite(v)?arrondi(v):null;var s=String(v==null?"":v).replace(/[  \s]/g,"").replace(/€|EUR/gi,"");if(!s)return null;
  var neg=false;if(/^\(.*\)$/.test(s)){neg=true;s=s.slice(1,-1);}if(/-$/.test(s)){neg=true;s=s.slice(0,-1);}if(/^-/.test(s)){neg=!neg;s=s.slice(1);}else if(/^\+/.test(s))s=s.slice(1);
  if(!/^[0-9.,']+$/.test(s))return null;s=s.replace(/'/g,"");
  var d=dec;if(!d){var lc=s.lastIndexOf(","),lp=s.lastIndexOf(".");d=lc>lp?",":lp>lc?".":",";}
  var o=d===","?".":",";if(s.split(d).length>2)return null;s=s.split(o).join("").replace(d,".");var x=parseFloat(s);if(!isFinite(x))return null;return arrondi(neg?-x:x);}
function decimale(vals){var v=0,p=0;vals.forEach(function(s){if(typeof s==="number")return;s=String(s||"").replace(/\s/g,"");if(/,\d{1,2}-?$/.test(s)&&!/\.\d{1,2}$/.test(s))v++;else if(/\.\d{1,2}-?$/.test(s))p++;else if(/\d,\d{3}\.\d/.test(s))p++;else if(/\d\.\d{3},\d/.test(s))v++;});return p>v?".":",";}
/* dates : JJ/MM/AAAA, JJ-MM-AAAA, JJ.MM.AAAA, JJ/MM/AA, AAAA-MM-JJ, AAAAMMJJ, nombre de série Excel */
function dTexte(v){if(v instanceof Date&&!isNaN(v))return v.getFullYear()+"-"+pad(v.getMonth()+1,2)+"-"+pad(v.getDate(),2);
  if(typeof v==="number"&&v>20000&&v<80000){var d=new Date(Date.UTC(1899,11,30)+Math.round(v)*86400000);return d.getUTCFullYear()+"-"+pad(d.getUTCMonth()+1,2)+"-"+pad(d.getUTCDate(),2);}
  var s=String(v==null?"":v).trim(),m,a,mo,j;
  if((m=/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:[T\s].*)?$/.exec(s))){a=+m[1];mo=+m[2];j=+m[3];}
  else if((m=/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2}|\d{4})(?:\s.*)?$/.exec(s))){j=+m[1];mo=+m[2];a=+m[3];if(a<100)a+=2000;}
  else if((m=/^(\d{4})(\d{2})(\d{2})$/.exec(s))){a=+m[1];mo=+m[2];j=+m[3];}
  else return null;
  if(mo<1||mo>12||j<1||j>31||a<1990||a>2100)return null;var t=new Date(a,mo-1,j);if(t.getMonth()!==mo-1)return null;return a+"-"+pad(mo,2)+"-"+pad(j,2);}
function banqueEntete(e,compte){var h=e.map(cle).join("|");
  if(/naam tegenpartij bevat|nom contrepartie contient|rekeninguittrekselnummer/.test(h))return "Belfius";
  if(/rubrieknaam|nom de la rubrique/.test(h))return "KBC";
  if(/volgnummer|numero de sequence|sequence number/.test(h)&&/uitvoeringsdatum|date d execution|execution date/.test(h))return "BNP Paribas Fortis";
  if(/compte partie adverse|omzetnummer|detail van de omzet|details du mouvement|libelles/.test(h))return "ING";
  if(/referentie|reference/.test(h)&&/boekdatum|date comptable/.test(h)&&/beschrijving|description/.test(h))return "Argenta";
  if(/type verrichting|type d operation/.test(h)&&!/volgnummer|numero de sequence/.test(h))return "Crelan";
  return banqueIban(compte);}
var REFUS=/refus|geweigerd|rejected|annul|geannuleerd|cancel|en attente|pending|in behandeling/i;
function nomDans(t){var m=/(?:^|\s)(?:DE|VAN|FROM|DONNEUR D'ORDRE|A|NAAR|TO|BENEFICIAIRE|BEGUNSTIGDE)\s*:\s*([A-Za-zÀ-ÿ0-9&'.\- ]{3,60}?)(?=\s{2,}|\s+(?:IBAN|BIC|BE\d{2}|COMMUNICATION|MEDEDELING|REF)|$)/i.exec(String(t||""));return m?m[1].trim():"";}
function lireLignes(L,nom,format){
  var R=resultatVide(format||"csv",nom),E=trouverEntete(L);
  if(!E){R.erreur="Aucune ligne de titres reconnue : il faut au moins une colonne de date et une colonne de montant (ou crédit/débit). Titres vus : "+((L.find(function(r){return r&&r.filter(function(x){return String(x||"").trim();}).length>=3;})||[]).slice(0,12).map(function(x){return String(x||"").trim();}).filter(Boolean).join(", ")||"aucun")+".";return R;}
  var C=E.c,H=L[E.i].map(function(x){return String(x==null?"":x).trim();});R.colonnes=Object.keys(C).map(function(k){return k+" ← « "+H[C[k]]+" »";});
  var corps=L.slice(E.i+1),get=function(r,k){return C[k]==null?"":r[C[k]];},txt=function(r,k){var v=get(r,k);return v==null?"":String(v).trim();};
  var dec=decimale(corps.map(function(r){return get(r,"montant")||get(r,"credit")||get(r,"debit");}));
  var cptFichier="";corps.some(function(r){var x=ibanNet(txt(r,"compte"));if(x)cptFichier=x;return !!x;});
  R.banque=banqueEntete(H,cptFichier);R.compte=cptFichier;R.decimale=dec;
  corps.forEach(function(r,k){var n=E.i+k+2;if(!r||!r.some(function(x){return String(x==null?"":x).trim();}))return;
    R.lus++;
    var d=dTexte(get(r,"date"));if(!d&&C.date_valeur!=null)d=dTexte(get(r,"date_valeur"));
    if(!d){R.rejets.push({ligne:n,raison:"date illisible",texte:String(get(r,"date")==null?"":get(r,"date")).slice(0,30)});return;}
    var mt=null;
    if(C.montant!=null&&String(get(r,"montant")==null?"":get(r,"montant")).trim()!=="")mt=mTexte(get(r,"montant"),dec);
    else{var cr=mTexte(get(r,"credit"),dec),db=mTexte(get(r,"debit"),dec);if(cr!=null||db!=null)mt=arrondi((cr||0)-Math.abs(db||0));}
    if(mt==null){R.rejets.push({ligne:n,raison:"montant illisible",texte:String(get(r,"montant")||get(r,"credit")||get(r,"debit")||"").slice(0,30)});return;}
    if(mt===0){R.rejets.push({ligne:n,raison:"montant nul",texte:d});return;}
    var stt=txt(r,"statut");if(stt&&REFUS.test(stt)){R.rejets.push({ligne:n,raison:"opération non exécutée par la banque (« "+stt.slice(0,30)+" »)",texte:d});return;}
    var com=txt(r,"communication"),det=txt(r,"details"),cs=txt(r,"communication_structuree");
    var ogm=ogmExtraire(cs)||ogmExtraire(com)||(com?null:ogmExtraire(det));
    var cib=txt(r,"contrepartie_iban"),ib=ibanNet(cib),cn0=txt(r,"contrepartie_nom");if(!ib&&ibanNet(cn0)){ib=ibanNet(cn0);cn0="";}/* colonne « Contrepartie » qui porte un IBAN */
    var cn=cn0||(!ib&&cib&&!/\d{6}/.test(cib)?cib:"")||nomDans(det)||nomDans(com);
    var cpt=ibanNet(txt(r,"compte"))||cptFichier,ref=txt(r,"reference"),ext=txt(r,"extrait");
    var mv={ligne:n,date:d,date_valeur:dTexte(get(r,"date_valeur"))||d,montant:mt,devise:(txt(r,"devise")||"EUR").toUpperCase().slice(0,3),compte:cpt,
      reference:ref?(ext&&ref.indexOf(ext)<0?ext+"/"+ref:ref):"",contrepartie_nom:cn.slice(0,140),contrepartie_iban:ib,
      communication:(com||(cs&&!ogm?cs:"")||det).replace(/\s+/g," ").trim().slice(0,500),communication_structuree:ogm};
    var bad=!ogm&&(ogmMalformee(cs)||ogmMalformee(com));if(bad)mv.ogm_invalide=bad;
    if(C.solde!=null){var so=mTexte(get(r,"solde"),dec);if(so!=null)mv.solde=so;}
    R.mouvements.push(mv);});
  /* solde de l'extrait : colonne « Solde » si elle existe (dernier mouvement dans l'ordre des dates) */
  var avecSolde=R.mouvements.filter(function(m){return m.solde!=null;});
  if(avecSolde.length){var tri=avecSolde.map(function(m,i){return [m,i];}).sort(function(a,b){return a[0].date<b[0].date?-1:a[0].date>b[0].date?1:0;});
    var desc=avecSolde.length>1&&avecSolde[0].date>avecSolde[avecSolde.length-1].date;var dern=desc?avecSolde[0]:avecSolde[avecSolde.length-1];R.solde_cloture=dern.solde;R.date_cloture=dern.date;
    var prem=desc?avecSolde[avecSolde.length-1]:avecSolde[0];R.solde_ouverture=arrondi(prem.solde-prem.montant);R.date_ouverture=prem.date;void tri;}
  bornes(R);if(!R.date_cloture)R.date_cloture=R.date_au;
  return R;}
/* relevé XML camt.053 (ISO 20022) : lu par bce/banque_camt.js (fiche usine ACRB-0812-02), remis au format commun */
function estCamt(t){return /^\s*</.test(t)&&/BkToCstmrStmt/.test(t.slice(0,4000));}
function lireCamt(texte,nom){var C=typeof module!=="undefined"&&module.exports?require("./banque_camt.js"):racine.camt053;
  var R=resultatVide("camt053",nom);if(!C){R.erreur="Le lecteur des relevés XML n’est pas chargé.";return R;}
  var x=C.lireCamt(texte,nom);["compte","devise","solde_ouverture","solde_cloture","releves"].forEach(function(k){if(x[k]!=null&&x[k]!=="")R[k]=x[k];});
  R.date_ouverture=x.date_ouverture||null;R.date_cloture=x.date_cloture||null;R.compte=ibanNet(R.compte)||R.compte;R.banque=banqueIban(R.compte)||"";
  R.mouvements=x.mouvements.filter(function(m){if(!m.montant){R.rejets.push({ligne:m.ligne,raison:"montant nul",texte:m.reference});return false;}if(!m.date){R.rejets.push({ligne:m.ligne,raison:"date illisible",texte:m.reference});return false;}return true;})
    .map(function(m){m.compte=ibanNet(m.compte)||m.compte;m.contrepartie_iban=ibanNet(m.contrepartie_iban)||m.contrepartie_iban;m.date_valeur=m.date_valeur||m.date;return m;});
  R.rejets=R.rejets.concat(x.rejets.map(function(r){return {ligne:r.ligne,raison:r.raison==="xml illisible"?"relevé XML illisible ("+r.texte+")":r.raison,texte:r.texte};}));
  R.infos=(x.infos||[]).concat(x.releves&&x.releves.length>1?["Le fichier contient "+x.releves.length+" relevés : tous sont lus."]:[]);
  R.lus=R.mouvements.length+R.rejets.length;bornes(R);if(!R.mouvements.length&&x.rejets.length)R.erreur="Relevé XML illisible : "+x.rejets[0].texte+".";return R;}
function lireTexte(texte,nom){texte=String(texte).replace(/^﻿/,"");
  if(estCamt(texte))return lireCamt(texte,nom);
  if(estCoda(texte))return lireCoda(texte,nom);
  var sep=separateur(texte),L=decouper(texte,sep),R=lireLignes(L,nom,"csv");R.separateur=sep==="\t"?"tabulation":sep;return R;}
function estZip(u8){return u8.length>4&&u8[0]===0x50&&u8[1]===0x4B&&u8[2]===0x03&&u8[3]===0x04;}
function estOle(u8){return u8.length>8&&u8[0]===0xD0&&u8[1]===0xCF&&u8[2]===0x11&&u8[3]===0xE0;}
var XLSX_URL="https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js";
function chargerXlsx(o){if(o&&o.XLSX)return Promise.resolve(o.XLSX);if(racine.XLSX)return Promise.resolve(racine.XLSX);
  if(typeof document==="undefined")return Promise.reject(new Error("lecteur Excel indisponible"));
  return new Promise(function(ok,ko){var s=document.createElement("script");s.src=XLSX_URL;s.onload=function(){racine.XLSX?ok(racine.XLSX):ko(new Error("lecteur Excel indisponible"));};s.onerror=function(){ko(new Error("le lecteur Excel n’a pas pu être chargé (connexion ?)"));};document.head.appendChild(s);});}
function lire(octets,nom,o){var u8=octets instanceof Uint8Array?octets:new Uint8Array(octets);
  if(!u8.length)return Promise.resolve(Object.assign(resultatVide("vide",nom),{erreur:"Le fichier est vide."}));
  if(estZip(u8)||estOle(u8)||/\.xlsx?$/i.test(nom||"")){
    return chargerXlsx(o).then(function(X){var wb=X.read(u8,{type:"array",cellDates:false}),f=wb.Sheets[wb.SheetNames[0]];
      var L=X.utils.sheet_to_json(f,{header:1,raw:true,defval:""});var R=lireLignes(L,nom,"excel");R.encodage="Excel";R.feuille=wb.SheetNames[0];if(wb.SheetNames.length>1)R.infos.push("Seule la première feuille (« "+wb.SheetNames[0]+" ») a été lue.");return R;},
      function(e){return Object.assign(resultatVide("excel",nom),{erreur:"Fichier Excel illisible : "+(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e)+". Enregistrez-le en CSV depuis Excel, ou téléchargez le CODA dans votre banque en ligne."});});}
  var d=decoder(u8),R=lireTexte(d.texte,nom);R.encodage=d.encodage;return Promise.resolve(R);}

/* ce qui part à la base (acrb_banque_importer) : le fichier résumé et ses mouvements ; rien d'autre */
function charge(R){return {fichier:{nom:R.nom,format:R.format,banque:R.banque,compte:R.compte,date_du:R.date_du,date_au:R.date_au,solde_ouverture:R.solde_ouverture,date_ouverture:R.date_ouverture,
    solde_cloture:R.solde_cloture,date_cloture:R.date_cloture,lus:R.lus,rejets:R.rejets.slice(0,500),infos:R.infos.slice(0,20)},
  mouvements:R.mouvements.map(function(m){return {ligne:m.ligne,date:m.date,date_valeur:m.date_valeur,montant:m.montant,devise:m.devise,compte:m.compte,reference:m.reference,sequence:m.sequence||"",
    contrepartie_nom:m.contrepartie_nom,contrepartie_iban:m.contrepartie_iban,communication:m.communication,communication_structuree:m.communication_structuree,ogm_invalide:m.ogm_invalide||"",code_operation:m.code_operation||""};})};}
var API={charge:charge,lire:lire,lireTexte:lireTexte,lireCamt:lireCamt,lireLignes:lireLignes,lireCoda:lireCoda,decoder:decoder,ogmValide:ogmValide,ogmFormat:ogmFormat,ogmExtraire:ogmExtraire,
  montant:mTexte,date:dTexte,iban:ibanNet,banqueIban:banqueIban,separateur:separateur,XLSX_URL:XLSX_URL};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else racine.BANQUE_LIRE=API;
})(typeof window!=="undefined"?window:globalThis);
