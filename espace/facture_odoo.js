/* Facture à la mise en page d'Odoo (signalement 12 de Karim, 10/12/2026 : « respecter identiquement la même charte graphique
   et mise en page de Odoo pour les futures factures à générer »).
   Modèle relevé au point près sur la facture d'origine INV/2025/00026 produite par acrb.odoo.com (pdfplumber : positions,
   polices, tailles, couleurs) : police Lato (Medium, Bold, Black, MediumItalic ; OFL, sous-ensemble latin dans espace/polices),
   texte #111827, rouge #AF4057, gris #5F636F, libellés #2B1E36, filets 0,64 pt, logo de l'association, QR de paiement 82 pt,
   montant en toutes lettres, pied « Shopping Brabant - Magasins Shopping Brabant Bruxelles » et « Page n / N ».
   Expose window.FACTODOO = { pdf(f, o) → Promise<Blob>, lettres(montant, langue) }.
   f : la pièce (numero, montant, date_emission, echeance, communication, statut, paye_le, lignes, client, mention_tva, origine, avoir_de_numero)
   o : { langue:"fr"|"nl", qr:texte EPC (ou null), avis:texte de domiciliation (ou null), provisoire:bool } */
(function(){
var A=function(){return (window.DOCACRB&&window.DOCACRB.AS)||{abr:"ACRB asbl",siege:"Quai des Usines 160, 1000 Bruxelles",num:"0468.701.030",courriel:"info@shoppingbrabant.be",iban:"BE63 0004 5568 7408",banque:"BNP Paribas Fortis",logo:"img/acrb-logo.png"};};
/* en-tête de société tel que saisi dans Odoo (repris à l'identique, orthographe comprise) */
var ENTETE=["Association des Commercants de la Rue Brabant,","Place Liedts & Gallait asbl"],DEVISE="Ensemble pour mieux reussir",PIED="Shopping Brabant - Magasins Shopping Brabant Bruxelles";
var TXT=[17/255,24/255,39/255],ROUGE=[175/255,64/255,87/255],GRIS=[95/255,99/255,111/255],LIB=[43/255,30/255,54/255],BLEU=[0,0,238/255];
var W=595.28,H=841.89,G=26.2,D=569.2,CX=343.0,S=10.24,LH=15.36,ASC=0.786;
var T={fr:{fac:"Facture",nc:"Avoir",brouillon:"Facture brouillon",dfac:"Date de facturation",ech:"Date d'échéance",src:"Source",ref:"Référence",desc:"Description",qte:"Quantité",pu:"Prix unitaire",tx:"Taxes",mt:"Montant",
    ht:"Montant hors taxes",tva:"TVA 0%",tot:"Total",lettres:"Montant total en toutes lettres :",cond:"Conditions de paiement : ",jours:" jours",imm:"Paiement immédiat",comm:"Communication de paiement : ",cpt:"sur ce compte : ",
    qr:["Scanner le code QR avec","votre application bancaire"],paye:"Payé le ",du:"Montant dû",page:"Page ",sur:" / ",pays:{BE:"Belgique",FR:"France",NL:"Pays-Bas",LU:"Luxembourg",DE:"Allemagne"},tvaL:"TVA: ",bceL:"N° d'entreprise : ",cliBce:"N° d'entreprise (TVA) : ",sansAdr:"Adresse du client non renseignée",incAdr:"Adresse du client incomplète (code postal ou commune manquant)",sansBce:"N° d'entreprise du client non renseigné",payeS:"Payé",dupT:"DUPLICATA",dup:"Duplicata établi le {d} par la plateforme de l'ACRB d'après les données de la facture {n} émise dans Odoo. Le document d'origine fait foi.",mail:"Mail: "},
  nl:{fac:"Factuur",nc:"Creditnota",brouillon:"Conceptfactuur",dfac:"Factuurdatum",ech:"Vervaldatum",src:"Bron",ref:"Referentie",desc:"Omschrijving",qte:"Hoeveelheid",pu:"Eenheidsprijs",tx:"Btw",mt:"Bedrag",
    ht:"Bedrag excl. btw",tva:"Btw 0%",tot:"Totaal",lettres:"Totaalbedrag in letters :",cond:"Betalingsvoorwaarden : ",jours:" dagen",imm:"Onmiddellijke betaling",comm:"Betaalreferentie : ",cpt:"op deze rekening : ",
    qr:["Scan de QR-code met","uw bankapp"],paye:"Betaald op ",du:"Verschuldigd bedrag",page:"Pagina ",sur:" / ",pays:{BE:"België",FR:"Frankrijk",NL:"Nederland",LU:"Luxemburg",DE:"Duitsland"},tvaL:"Btw: ",bceL:"Ondernemingsnummer : ",cliBce:"Ondernemingsnummer (btw) : ",sansAdr:"Adres van de klant niet ingevuld",incAdr:"Adres van de klant onvolledig (postcode of gemeente ontbreekt)",sansBce:"Ondernemingsnummer van de klant niet ingevuld",payeS:"Betaald",dupT:"DUPLICAAT",dup:"Duplicaat opgemaakt op {d} door het platform van de ACRB op basis van de gegevens van factuur {n} uitgegeven in Odoo. Het originele document is rechtsgeldig.",mail:"Mail: "}};

/* ---------- montant en toutes lettres (comme num2words d'Odoo, mots en capitales initiales) ---------- */
var U=["zéro","un","deux","trois","quatre","cinq","six","sept","huit","neuf","dix","onze","douze","treize","quatorze","quinze","seize"],DZ={20:"vingt",30:"trente",40:"quarante",50:"cinquante",60:"soixante"};
function fr99(n){if(n<17)return U[n];if(n<20)return "dix-"+U[n-10];if(n<70){var d=Math.floor(n/10)*10,u=n%10;return DZ[d]+(u===0?"":u===1?" et un":"-"+U[u]);}
  if(n<80)return n===71?"soixante et onze":"soixante-"+fr99(n-60);if(n===80)return "quatre-vingts";return "quatre-vingt-"+fr99(n-80);}
function fr999(n){var c=Math.floor(n/100),r=n%100,s="";if(c){s=(c>1?U[c]+" cent":"cent")+(c>1&&!r?"s":"");}if(r)s+=(s?" ":"")+fr99(r);return s||"zéro";}
function frN(n){if(n===0)return "zéro";var p=[],m=Math.floor(n/1e6),k=Math.floor((n%1e6)/1000),r=n%1000;
  if(m)p.push(fr999(m)+(m>1?" millions":" million"));if(k)p.push(k===1?"mille":fr999(k).replace(/cents$/,"cent")+" mille");if(r)p.push(fr999(r));return p.join(" ");}
var NU=["nul","een","twee","drie","vier","vijf","zes","zeven","acht","negen","tien","elf","twaalf","dertien","veertien","vijftien","zestien","zeventien","achttien","negentien"],NT={20:"twintig",30:"dertig",40:"veertig",50:"vijftig",60:"zestig",70:"zeventig",80:"tachtig",90:"negentig"};
function nl99(n){if(n<20)return NU[n];var d=Math.floor(n/10)*10,u=n%10;return u?NU[u]+(/e$/.test(NU[u])?"ën":"en")+NT[d]:NT[d];}
function nl999(n){var c=Math.floor(n/100),r=n%100;return (c?(c>1?NU[c]:"")+"honderd":"")+(r?nl99(r):"")||"nul";}
function nlN(n){if(n===0)return "nul";var m=Math.floor(n/1e6),k=Math.floor((n%1e6)/1000),r=n%1000,s="";if(m)s+=nl999(m)+" miljoen ";if(k)s+=(k>1?nl999(k):"")+"duizend";if(r)s+=(k?" ":"")+nl999(r);return s.trim();}
function cap(s){return s.split(/(\s|-)/).map(function(w){return /^[a-zà-ÿë]/.test(w)?w.charAt(0).toUpperCase()+w.slice(1):w;}).join("");}
function lettres(m,lg){m=Math.round(Math.abs(+m||0)*100);var e=Math.floor(m/100),c=m%100;
  if(lg==="nl")return cap(nlN(e)+" Euro"+(c?" en "+nlN(c)+" Cent":""));
  return cap(frN(e)+" Euro"+(e>1?"s":"")+(c?" et "+frN(c)+" Centime"+(c>1?"s":""):""));}

/* ---------- formats ---------- */
function d2(s){if(!s)return "";var p=String(s).slice(0,10).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:String(s);}
function nb(n){return (Number(n)||0).toLocaleString("fr-BE",{minimumFractionDigits:2,maximumFractionDigits:2}).replace(/ /g," ").replace(/ /g," ").replace(/\s/g,".");}
function eur(n){return nb(n)+" €";}
function q2(n){return nb(n);}
function jours(a,b){if(!a||!b)return null;var x=new Date(String(a).slice(0,10)+"T00:00:00Z"),y=new Date(String(b).slice(0,10)+"T00:00:00Z");return Math.round((y-x)/864e5);}
/* ce qui manque à la fiche du client pour une facture en règle (art. 5 de l'AR n° 1 sur la TVA : nom, adresse et, si le client est assujetti,
   son numéro de TVA ; à confirmer par l'expert-comptable). adresse : rue ET (code postal ou commune) ; bce : 9 ou 10 chiffres. */
function manques(c){c=c||{};var n=String(c.bce||c.tva||"").replace(/\D/g,"");
  return {adresse:!((c.rue||c.adresse)&&(c.cp||c.commune)),bce:!(n.length===9||n.length===10)};}
function tvaFmt(b){var c=String(b||"").replace(/\D/g,"");if(c.length===9)c="0"+c;return c?"BE"+c:"";}

/* ---------- chargement ---------- */
var POL=null,LOGO=null;
function base(){return (A().logo||"img/acrb-logo.png").replace(/img\/[^\/]*$/,"");}
function charger(u){return new Promise(function(ok,ko){var e=document.createElement("script");e.src=u;e.onload=ok;e.onerror=ko;document.head.appendChild(e);});}
function polices(){if(POL)return POL;var b=base();
  POL=(window.fontkit?Promise.resolve():charger(b+"fontkit.umd.min.js")).then(function(){return Promise.all(["Medium","Bold","Black","MediumItalic"].map(function(n){return fetch(b+"polices/Lato-"+n+".ttf").then(function(r){if(!r.ok)throw new Error("police Lato");return r.arrayBuffer();});}));});
  POL.catch(function(){POL=null;});return POL;}
function logo(){if(LOGO)return LOGO;LOGO=fetch(A().logo).then(function(r){if(!r.ok)throw new Error("logo");return r.arrayBuffer();});LOGO.catch(function(){LOGO=null;});return LOGO;}

async function pdf(f,o){o=o||{};var lg=T[o.langue]?o.langue:"fr",t=T[lg],L=window.PDFLib,a=A();
  var doc=await L.PDFDocument.create(),pb=await polices();doc.registerFontkit(window.fontkit);
  var FM=await doc.embedFont(pb[0],{subset:true}),FB=await doc.embedFont(pb[1],{subset:true}),FK=await doc.embedFont(pb[2],{subset:true}),FI=await doc.embedFont(pb[3],{subset:true});
  var img=null;try{img=await doc.embedPng(await logo());}catch(e){img=null;}
  var nc=+f.montant<0,titre=(f.provisoire?t.brouillon:(nc?t.nc:t.fac))+(f.provisoire?"":" "+(f.numero||""));
  doc.setTitle(titre);doc.setAuthor(a.abr);doc.setCreator("Plateforme de l'ACRB asbl");doc.setProducer("Plateforme de l'ACRB asbl");doc.setLanguage(lg==="nl"?"nl-BE":"fr-BE");
  var col=function(c){return L.rgb(c[0],c[1],c[2]);},pages=[],page;
  function wd(s,fo,sz){return fo.widthOfTextAtSize(String(s),sz||S);}
  function ecr(s,x,top,o2){o2=o2||{};var fo=o2.f||FM,sz=o2.s||S,c=o2.c||TXT,str=String(s==null?"":s);if(!str)return;if(o2.droite)x=x-wd(str,fo,sz);
    page.drawText(str,{x:x,y:H-(top+ASC*sz),size:sz,font:fo,color:col(c)});
    if(o2.souligne){var yy=H-(top+ASC*sz)-1.6;page.drawLine({start:{x:x,y:yy},end:{x:x+wd(str,fo,sz),y:yy},thickness:.64,color:col(c)});}}
  function filet(x1,x2,top){page.drawRectangle({x:x1,y:H-top-.32,width:x2-x1,height:.64,color:col(TXT)});}
  function coupe(s,fo,sz,w){var out=[];String(s==null?"":s).split("\n").forEach(function(par){var mots=par.split(" "),cur="";mots.forEach(function(m){var e=cur?cur+" "+m:m;if(wd(e,fo,sz)>w&&cur){out.push(cur);cur=m;}else cur=e;});out.push(cur);});return out;}
  function nouvelle(){page=doc.addPage([W,H]);pages.push(page);
    if(img)page.drawImage(img,{x:26.2,y:H-77.0,width:55.7,height:41.0});
    ecr(ENTETE[0],346.2,29.3,{f:FB,c:ROUGE});ecr(ENTETE[1],346.2,44.6,{f:FB,c:ROUGE});ecr(DEVISE,346.2,75.3,{f:FK,c:ROUGE,souligne:true});
    filet(G,D,752.6);ecr(PIED,G,761.2,{c:BLEU});}
  nouvelle();
  /* émetteur (colonne de gauche) */
  var sg=String(a.siege||"").split(/,\s*/);ecr(a.abr,G,95.8);ecr(sg[0]||"",G,111.2);ecr(sg.slice(1).join(", "),G,126.5);
  var nonAssuj=/non assujetti|niet btw-plichtig/i.test(f.mention_tva||"");ecr(nonAssuj?t.bceL+(a.num||""):t.tvaL+tvaFmt(a.num),G,167.5);ecr(t.mail+(a.courriel||""),G,193.1);
  /* client (colonne de droite) */
  /* demande du 26/12/2026 (Karim : « une facture sans n° de TVA, non adressée au client ») : adresse et n° d'entreprise du client
     seulement tels qu'ils sont en base ; sinon une mention explicite, jamais une adresse déduite ni un champ muet */
  var c=f.client||{},cl=[c.nom||f.nom||""];var rue=c.rue||c.adresse||"";if(rue)cl.push(rue);var lc=[c.cp,c.commune].filter(Boolean).join(" ");if(lc)cl.push(lc);
  var mq=manques(c);
  if(!mq.adresse||rue||lc)cl.push(t.pays[(c.pays||"BE").toUpperCase()]||c.pays||"");
  var ty=177.5;cl.forEach(function(l,i){coupe(l,FM,S,D-CX).forEach(function(x){ecr(x,CX,ty);ty+=i===0?14.1:12.8;});});
  if(mq.adresse){coupe(rue||lc?t.incAdr:t.sansAdr,FI,S,D-CX).forEach(function(x){ecr(x,CX,ty,{f:FI,c:GRIS});ty+=12.8;});}
  if(!mq.bce)ecr(t.cliBce+tvaFmt(c.bce||c.tva),CX,Math.max(241.5,ty+(ty>232?3:11.5)));
  else ecr(t.sansBce,CX,Math.max(241.5,ty+(ty>232?3:11.5)),{f:FI,c:GRIS});
  /* titre et dates */
  ecr(titre,G,273.2,{s:20.48,c:ROUGE});
  if(o.duplicata){var dup=t.dup.replace("{n}",f.numero||"").replace("{d}",d2(new Date().toISOString()));ecr(t.dupT,D,279.5,{f:FB,c:ROUGE,droite:true});var dl=coupe(dup,FI,8.32,D-G),dy=744-dl.length*10.5;dl.forEach(function(x){ecr(x,G,dy,{f:FI,s:8.32,c:GRIS});dy+=10.5;});}
  var info=[[t.dfac,d2(f.date_emission)]];if(!nc)info.push([t.ech,d2(f.echeance)]);
  if(f.origine)info.push([t.src,f.origine]);if(nc&&f.avoir_de_numero)info.push([t.ref,f.avoir_de_numero]);
  [G,207.4,388.5].forEach(function(x,i){if(!info[i])return;ecr(info[i][0],x,304.3,{f:FB,c:LIB});ecr(info[i][1],x,319.6);});
  /* tableau des lignes */
  var XR={q:388.2,p:465.4,t:508.7,m:569.2},WDESC=307;
  function enteteTab(top){ecr(t.desc,G,top);ecr(t.qte,XR.q,top,{droite:true});ecr(t.pu,XR.p,top,{droite:true});ecr(t.tx,XR.t,top,{droite:true});ecr(t.mt,XR.m,top,{droite:true});filet(G,D,top+17.3);}
  enteteTab(355.5);var y=381.7,lignes=Array.isArray(f.lignes)&&f.lignes.length?f.lignes:[{designation:f.objet,quantite:1,prix:Math.abs(+f.montant),total:Math.abs(+f.montant)}];
  var mention=f.mention_tva||"";
  lignes.forEach(function(l,i){var desc=coupe(String(l.designation||"")+(i===0&&mention?"\n"+mention:""),FM,S,WDESC);
    if(y+desc.length*LH>700){nouvelle();enteteTab(112);y=138.2;}
    ecr(q2(Math.abs(+l.quantite||1)),388.7,y,{droite:true});ecr(q2(Math.abs(+l.prix)),465.2,y,{droite:true});ecr("0%",508.8,y,{droite:true});ecr(eur(Math.abs(+l.total)),569.1,y,{droite:true});
    desc.forEach(function(x){ecr(x,G,y);y+=LH;});});
  /* totaux (droite) et paiement (gauche) */
  var top=y+2.04,mtt=Math.abs(+f.montant);if(top>560){nouvelle();top=112;}
  filet(CX,D,top);
  ecr(t.ht,CX,top+8.9);ecr(eur(mtt),D,top+8.9,{droite:true});
  ecr(t.tva,CX,top+34.5);ecr(eur(0),D,top+34.5,{droite:true});
  filet(CX,D,top+51.9);
  ecr(t.tot,CX,top+60.7,{f:FB,c:ROUGE});ecr(eur(mtt),D,top+60.7,{f:FB,c:ROUGE,droite:true});
  var yt=top+79.9;
  if(f.statut==="payee"&&!nc){ecr(f.paye_le?t.paye+d2(f.paye_le):t.payeS,CX,yt,{f:FI,c:GRIS});ecr(eur(mtt),D,yt,{f:FI,c:GRIS,droite:true});filet(CX,D,yt+17.4);ecr(t.du,CX,yt+25.6,{f:FB});ecr(eur(0),D,yt+25.6,{f:FB,droite:true});yt+=51.2;}
  ecr(t.lettres,566.1,yt,{droite:true});ecr(lettres(mtt,lg),568.8,yt+14.3,{s:8.32,c:GRIS,droite:true});
  var yl=top+13.3,j=jours(f.date_emission,f.echeance);
  if(!nc&&f.statut!=="payee"&&j!=null)ecr(j>0?t.cond+j+t.jours:t.imm,G,yl);
  var yc=top+54.3;
  if(o.avis){coupe(o.avis,FM,S,262).forEach(function(x){ecr(x,G,yc);yc+=LH;});}
  else if(!nc&&f.statut!=="payee"&&(f.communication||f.numero)){
    ecr(t.comm,G,yc);ecr(f.communication||f.numero,G+wd(t.comm,FM),yc,{f:FB});yc+=LH;
    var cpt=String(a.iban||"")+" - "+String(a.banque||"").toUpperCase(),x0=G+wd(t.cpt,FM);ecr(t.cpt,G,yc);
    var parts=coupe(cpt,FB,S,288-x0);ecr(parts[0],x0,yc,{f:FB});parts.slice(1).forEach(function(p){yc+=LH;ecr(p,G,yc,{f:FB});});
    if(o.qr&&window.qrcode){var qd=window.qrcode(0,"M");qd.addData(o.qr);qd.make();var n=qd.getModuleCount(),tq=82,qt=yc+22.2,cs=tq/n;
      for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(qd.isDark(r,k))page.drawRectangle({x:G+k*cs,y:H-qt-(r+1)*cs,width:cs+.05,height:cs+.05,color:L.rgb(0,0,0)});
      ecr(t.qr[0],118.4,qt+2.1,{f:FI,c:GRIS});ecr(t.qr[1],118.4,qt+14.9,{f:FI,c:GRIS});}}
  /* pagination */
  pages.forEach(function(p,i){page=p;ecr(t.page+(i+1)+t.sur+pages.length,D,761.2,{c:GRIS,droite:true});});
  return new Blob([await doc.save()],{type:"application/pdf"});}
window.FACTODOO={pdf:pdf,lettres:lettres,manques:manques};
})();
