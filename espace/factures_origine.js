/* PDF d'origine des factures d'Odoo (signalement 12 de Karim, 10/12/2026 ; registre n° 119).
   Le trésorier dépose les PDF produits par Odoo (ou l'archive ZIP qui les contient) : chaque fichier est rangé dans le bucket privé
   acrb-actes (factures/odoo/<nom>.pdf) puis rattaché à sa facture par son numéro (acrb_factures_origine_lier). Le membre télécharge
   ensuite sa facture d'origine depuis son espace (FACTURIER.pdf la sert en priorité). Rien n'est rattaché si le numéro est inconnu.
   Expose window.FACTORIG = { init(sb), numero(nomFichier), dezipper(ArrayBuffer) }. */
(function(){
var sb=null;
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
/* « INV_2025_00026.pdf », « INV-2025-00026 (1).pdf », « Facture INV_2025_00026.pdf » → « INV/2025/00026 » */
function numero(nom){var m=/([A-Z]{2,6})[_\/\- ]?(\d{4})[_\/\- ](\d{2,7})/i.exec(String(nom||""));return m?(m[1].toUpperCase()+"/"+m[2]+"/"+m[3]):null;}
/* lecture d'une archive ZIP (méthodes « stockée » et « deflate ») sans bibliothèque : DecompressionStream du navigateur */
function u16(d,o){return d.getUint16(o,true);}function u32(d,o){return d.getUint32(o,true);}
async function inflate(octets){var ds=new DecompressionStream("deflate-raw"),flux=new Blob([octets]).stream().pipeThrough(ds);return new Uint8Array(await new Response(flux).arrayBuffer());}
async function dezipper(ab){var d=new DataView(ab),n=ab.byteLength,e=-1;for(var i=n-22;i>=Math.max(0,n-65557);i--){if(u32(d,i)===0x06054b50){e=i;break;}}
  if(e<0)throw new Error("archive ZIP illisible");var nb=u16(d,e+10),p=u32(d,e+16),out=[],td=new TextDecoder();
  for(var k=0;k<nb;k++){if(u32(d,p)!==0x02014b50)throw new Error("archive ZIP abîmée");var meth=u16(d,p+10),taille=u32(d,p+20),ln=u16(d,p+28),lx=u16(d,p+30),lc=u16(d,p+32),loc=u32(d,p+42);
    var nom=td.decode(new Uint8Array(ab,p+46,ln));p+=46+ln+lx+lc;if(/\/$/.test(nom))continue;
    var l2=u16(d,loc+26),l3=u16(d,loc+28),deb=loc+30+l2+l3,brut=new Uint8Array(ab,deb,taille);
    out.push({nom:nom.split("/").pop(),data:meth===0?brut.slice():meth===8?await inflate(brut):null});}
  return out;}
function estPdf(u8){return u8&&u8.length>4&&u8[0]===0x25&&u8[1]===0x50&&u8[2]===0x44&&u8[3]===0x46;}
async function deposer(fichiers){var et=$("fo_etat"),res=$("fo_res"),L=[],ko=[];et.className="dt";et.textContent="Lecture des fichiers…";res.innerHTML="";
  for(var i=0;i<fichiers.length;i++){var f=fichiers[i],ab=await f.arrayBuffer();
    if(/\.zip$/i.test(f.name)||f.type==="application/zip"){try{(await dezipper(ab)).forEach(function(x){if(/\.pdf$/i.test(x.nom))L.push(x);});}catch(e){ko.push(f.name+" : "+(self.ACRB_DS?ACRB_DS.h(e):e.message));}}
    else L.push({nom:f.name,data:new Uint8Array(ab)});}
  var liens=[],faits=0;
  for(var j=0;j<L.length;j++){var x=L[j],num=numero(x.nom);
    if(!num){ko.push(x.nom+" : numéro de facture introuvable dans le nom");continue;}
    if(!estPdf(x.data)){ko.push(x.nom+" : ce n’est pas un PDF");continue;}
    var chemin="factures/odoo/"+num.replace(/\//g,"_")+".pdf";et.textContent="Dépôt "+(j+1)+" sur "+L.length+"…";
    var up=await sb.storage.from("acrb-actes").upload(chemin,new Blob([x.data],{type:"application/pdf"}),{upsert:true,contentType:"application/pdf"});
    if(up.error){ko.push(x.nom+" : "+(self.ACRB_DS?ACRB_DS.h(up.error):up.error.message));continue;}liens.push({numero:num,chemin:chemin});faits++;}
  var r={liees:0,deja:0,inconnus:[]};
  for(var k=0;k<liens.length;k+=200){var y=await sb.rpc("acrb_factures_origine_lier",{p_liens:liens.slice(k,k+200)});if(y.error){ko.push("Rattachement : "+(self.ACRB_DS?ACRB_DS.h(y.error):y.error.message));break;}r.liees+=y.data.liees;r.deja+=y.data.deja;r.inconnus=r.inconnus.concat(y.data.inconnus||[]);}
  et.className="dt "+(ko.length||r.inconnus.length?"bad":"ok");
  et.textContent="✓ "+r.liees+" facture"+(r.liees>1?"s":"")+" rattachée"+(r.liees>1?"s":"")+" à leur PDF d’origine"+(r.deja?", "+r.deja+" déjà rattachée"+(r.deja>1?"s":""):"")+".";
  var pb=ko.concat(r.inconnus.map(function(n){return n+" : aucune facture de ce numéro sur la plateforme";}));
  res.innerHTML=pb.length?'<p class="soon" style="margin:6px 0 2px">Non rattachés ('+pb.length+') :</p><ul style="margin:0 0 0 18px;font-size:14px">'+pb.slice(0,30).map(function(t){return "<li>"+esc(t)+"</li>";}).join("")+(pb.length>30?"<li>… et "+(pb.length-30)+" autres</li>":"")+"</ul>":"";
  if(window.ACRB_FACT&&window.ACRB_FACT.rendre)window.ACRB_FACT.rendre();}
function init(s){sb=s;var i=$("fo_fic");if(!i||i.dataset.ok)return;i.dataset.ok="1";
  var tres=(window.MES_ROLES||[]).indexOf("tresorier")>=0,box=$("fo_box");if(box&&!tres){var e=$("fo_etat");i.disabled=true;i.parentNode.setAttribute("aria-disabled","true");i.parentNode.style.opacity=".55";i.parentNode.style.cursor="not-allowed";if(e)e.textContent="Réservé au trésorier.";return;}
  i.onchange=function(){var f=Array.from(this.files||[]);this.value="";if(!f.length)return;deposer(f).catch(function(e){var et=$("fo_etat");et.className="dt bad";et.textContent="Dépôt impossible : "+(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e);});};}
window.FACTORIG={init:init,numero:numero,dezipper:dezipper};
})();
