/* Résultat RÉEL d'un import de factures, en grand (parade à la faute du 05/12/2026 : l'import du 04/12 a répondu « 200 »
   sans enregistrer aucune facture, et personne ne l'a su).
   - X enregistrées (nouvelles + mises à jour), Y refusées avec le motif de chaque ligne, rapport téléchargeable (CSV) ;
   - si 0 enregistrée, une erreur, ou au moins un refus : un signalement part tout seul dans acrb_erreurs_site par la fonction
     existante acrb_erreur_signaler (contexte type « import », sans aucune donnée personnelle : ni nom, ni e-mail, ni
     numéro de pièce, seulement des comptes et des motifs génériques), pour que la veille acrb-erreurs le remonte.
   Expose window.IMPORT_RESULTAT = { montrer(el, r) } où r = { sb, source, lues, crees, mises_a_jour, refus:[{ligne,ref,motif}],
   erreur, profils, fichier }. Rend une promesse résolue quand le signalement éventuel est parti. */
(function(){
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function pl(n,s,p){return n+" "+(n>1?(p||s+"s"):s);}
var css=document.createElement("style");
css.textContent=".imr{margin:12px 0 4px;border:2px solid #1f8a4c;background:#f1faf4;padding:14px 16px}.imr.bad{border-color:#b23a2b;background:#fdf0ee}.imr.warn{border-color:#9a5b00;background:#fff8ec}"+
 ".imr h4{margin:0 0 8px;font:800 19px 'Libre Franklin',Arial,sans-serif;color:#14233c}.imr.bad h4{color:#8f2416}.imr .k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:6px 0 10px}"+
 ".imr .k div{background:#fff;border:1px solid #dfe3ea;padding:8px 10px;min-width:0}.imr .k b{display:block;font:800 28px/1.1 'Libre Franklin',Arial,sans-serif}.imr .k span{font-size:13.5px;color:#4a5466}"+
 ".imr .k .ok b{color:#1f8a4c}.imr .k .ko b{color:#b23a2b}.imr ol{margin:6px 0 8px;padding-left:20px;font-size:14.5px;max-height:220px;overflow:auto}.imr li{margin:2px 0;overflow-wrap:anywhere}"+
 ".imr .a{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.imr .a .btn{margin:0;min-height:44px}.imr .sg{font-size:13.5px;color:#4a5466;margin:8px 0 0}@media(max-width:480px){.imr .k b{font-size:22px}.imr .a .btn{flex:1 1 100%}}";
document.head.appendChild(css);
function cellule(v){v=String(v==null?"":v);return /[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function rapport(r){var t=[["Ligne","Référence","Résultat","Motif"].join(";")];(r.refus||[]).forEach(function(x){t.push([x.ligne||"",x.ref||"","refusée",x.motif||""].map(cellule).join(";"));});
  t.push("");t.push(["Lues",r.lues||0].join(";"));t.push(["Nouvelles",r.crees||0].join(";"));t.push(["Mises à jour",r.mises_a_jour||0].join(";"));t.push(["Refusées",(r.refus||[]).length].join(";"));if(r.erreur)t.push(["Erreur",cellule(r.erreur)].join(";"));
  return new Blob(["﻿"+t.join("\r\n")],{type:"text/csv;charset=utf-8"});}
function motifGenerique(m){return String(m||"motif inconnu").split(":")[0].trim().slice(0,80);}
function montrer(el,r){if(!el)return Promise.resolve(null);r=r||{};var ok=(+r.crees||0)+(+r.mises_a_jour||0),ko=(r.refus||[]).length,lues=+r.lues||0;
  var etat=r.erreur||ok===0?"bad":ko?"warn":"",titre=r.erreur?"Import échoué : aucune facture enregistrée":ok===0?"Aucune facture enregistrée":ko?pl(ok,"facture enregistrée","factures enregistrées")+", "+pl(ko,"ligne refusée","lignes refusées"):"✓ "+pl(ok,"facture enregistrée","factures enregistrées");
  el.hidden=false;el.innerHTML='<div class="imr '+etat+'" role="'+(etat==="bad"?"alert":"status")+'" data-imr="'+(etat||"ok")+'"><h4>'+esc(titre)+'</h4>'+
    '<div class="k"><div class="'+(ok?"ok":"ko")+'"><b data-n="ok">'+ok+'</b><span>enregistrées ('+(+r.crees||0)+' nouvelles, '+(+r.mises_a_jour||0)+' mises à jour)</span></div><div class="'+(ko?"ko":"")+'"><b data-n="ko">'+ko+'</b><span>refusées</span></div><div><b>'+lues+'</b><span>lignes lues dans '+(r.source==="odoo"?"Odoo":"le fichier")+'</span></div></div>'+
    (r.erreur?'<p style="margin:0 0 8px"><b>Motif :</b> '+esc(r.erreur)+'</p>':"")+
    (ko?'<b style="font-size:14.5px">Lignes refusées et pourquoi</b><ol>'+(r.refus||[]).slice(0,200).map(function(x){return '<li>'+(x.ligne?"Ligne "+esc(x.ligne)+" · ":"")+(x.ref?esc(x.ref)+" : ":"")+esc(x.motif||"motif inconnu")+'</li>';}).join("")+'</ol>':"")+
    (r.profils?'<p style="margin:0 0 8px;font-size:14.5px">'+pl(r.profils,"client sans fiche","clients sans fiche")+' : profil provisoire créé, à confirmer.</p>':"")+
    '<div class="a"><button class="btn o" type="button" data-imr-dl data-aide="Télécharge le rapport de cet import (CSV) : chaque ligne refusée avec son motif, et les totaux.">Télécharger le rapport</button></div><p class="sg" data-imr-sg></p></div>';
  el.querySelector("[data-imr-dl]").onclick=function(){var u=URL.createObjectURL(rapport(r)),a=document.createElement("a");a.href=u;a.download="rapport-import-factures-"+new Date().toISOString().slice(0,16).replace(/[:T]/g,"-")+".csv";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove();},1500);};
  el.scrollIntoView&&el.scrollIntoView({block:"nearest"});
  var sg=el.querySelector("[data-imr-sg]");
  if(!(r.erreur||ok===0||ko)||!r.sb){if(sg)sg.textContent="";return Promise.resolve(null);}
  var motifs={};(r.refus||[]).forEach(function(x){var k=motifGenerique(x.motif);motifs[k]=(motifs[k]||0)+1;});if(r.erreur)motifs[motifGenerique(r.erreur)]=(motifs[motifGenerique(r.erreur)]||0)+1;
  var texte="Import de factures ("+(r.source==="odoo"?"Odoo":"fichier")+") : "+ok+" enregistrée(s) sur "+lues+" ligne(s) lue(s), "+ko+" refusée(s)"+(r.erreur?", erreur":"")+".";
  var url=/^https?:/.test(location.href)?location.href.split("#")[0].split("?")[0]:"https://acrb-asbl.github.io/espace/";
  return r.sb.rpc("acrb_erreur_signaler",{p_url:url,p_texte:texte,p_contexte:{type:"import",source:r.source||"fichier",lues:lues,enregistrees:ok,nouvelles:+r.crees||0,mises_a_jour:+r.mises_a_jour||0,refusees:ko,erreur:!!r.erreur,motifs:motifs},p_contact:null})
    .then(function(x){if(sg)sg.textContent=x&&!x.error?"Signalement n° "+x.data+" transmis automatiquement à la veille de la plateforme : l’équipe est prévenue.":"Le signalement automatique n’a pas pu partir"+(x&&x.error?" ("+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message)+")":"")+" : utilisez « Signaler une erreur ».";return x;},
          function(e){if(sg)sg.textContent="Le signalement automatique n’a pas pu partir : utilisez « Signaler une erreur ».";return null;});}
window.IMPORT_RESULTAT={montrer:montrer,rapport:rapport};
})();
