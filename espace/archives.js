/* « Archives des procès-verbaux » (demande 149, lot 9, S1) : registre des PDF figés de l'association (numéro continu, empreinte SHA-256),
   procès-verbaux signés encore à archiver, vérification de la chaîne. Tous les droits restent ceux de la base (bce/archives.sql). */
(function(){
var box=null,sb=null,charge=false,D=null,msg="",msgOk=true,occupe=false;
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function dc(s){var p=String(s||"").slice(0,10).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:"";}
function taille(n){n=+n||0;return n>=1048576?(n/1048576).toFixed(1).replace(".",",")+" Mo":Math.max(1,Math.round(n/1024))+" Ko";}
var NAT={pv:"Procès-verbal",decision_ecrite:"Décision écrite",convocation:"Convocation",comptes:"Comptes",statuts:"Statuts",autre:"Autre pièce"};
var CSS='#arch_box{display:grid;gap:10px;min-width:0}#arch_box>*{min-width:0}.ar_t{display:flex;flex-wrap:wrap;gap:14px;align-items:center;border:1px solid var(--line,#dfe3ea);border-left:6px solid var(--navy,#14233c);padding:12px 14px}.ar_t.att{border-left-color:var(--brick,#b23a2b)}'+
'.ar_n{font:800 40px/1 "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.ar_t div{flex:1 1 220px;min-width:0}.ar_t b.e{display:block;font:800 18px "Libre Franklin",Arial,sans-serif}.ar_t span.s{display:block;font-size:14px;color:var(--muted,#5f6675)}'+
'.ar_b{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;border:1px solid var(--line,#dfe3ea);border-left:4px solid var(--navy,#14233c);padding:10px 14px}.ar_b.att{border-left-color:var(--brick,#b23a2b)}.ar_b.rem{opacity:.7}.ar_b>div{flex:1 1 260px;min-width:0;overflow-wrap:anywhere}.ar_b b{display:block;font:800 15.5px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.ar_b small{display:block;font-size:13.5px;color:var(--muted,#5f6675)}.ar_b code{font-size:12.5px;overflow-wrap:anywhere}'+
'#arch_box .ar_g{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);text-decoration:none;cursor:pointer;max-width:100%}#arch_box .ar_g.p{background:var(--navy,#14233c);color:#fff}#arch_box .ar_g:disabled{opacity:.5;cursor:default}'+
'.ar_a{display:flex;flex-wrap:wrap;gap:8px}.ar_m{font-weight:600;font-size:14.5px;color:var(--green,#1f8a4c)}.ar_m.bad{color:var(--brick,#b23a2b)}';
function btn(attr,txt,aide,cls,dis){return '<button type="button" class="ar_g'+(cls?" "+cls:"")+'" '+attr+(dis?" disabled":"")+' title="'+esc(aide)+'" data-aide="'+esc(aide)+'">'+esc(txt)+'</button>';}
function etat(){return msg?'<div class="ar_m'+(msgOk?"":" bad")+'" role="status">'+esc(msg)+'</div>':"";}
function rendre(){
  var a=D.a_archiver||[],p=D.pieces||[];
  box.innerHTML='<div class="ar_t'+(a.length?" att":"")+'"><span class="ar_n" id="ar_total">'+D.total+'</span><div><b class="e" id="ar_etat">'+(a.length?a.length+(a.length>1?" procès-verbaux signés":" procès-verbal signé")+" à archiver":"Tout ce qui est signé est archivé")+'</b>'+
    '<span class="s">pièce'+(D.total>1?"s":"")+' archivée'+(D.total>1?"s":"")+' au registre. Une pièce archivée ne se modifie ni ne s’efface ; une correction s’archive comme une nouvelle pièce qui la remplace.</span></div></div>'+
    a.map(function(r){return '<div class="ar_b att" data-arr="'+r.id+'"><div><b>'+esc(r.numero)+' · '+esc(r.titre)+'</b><small>Procès-verbal signé le '+dc(r.date)+', pas encore archivé.</small></div>'+
      (D.peut_deposer?btn('data-ar="archiver" data-id="'+r.id+'" data-num="'+esc(r.numero)+'" data-type="'+esc(r.type)+'" data-titre="'+esc(r.titre)+'" data-date="'+esc(r.date)+'"',"Archiver le PDF signé","Fige le PDF signé de cette réunion dans le registre : numéro continu et empreinte inscrits.","p",occupe):'<small>Geste réservé au conseil et au secrétariat.</small>')+'</div>';}).join("")+
    (a.length>1&&D.peut_deposer?'<div class="ar_a">'+btn('data-ar="tout"',"Archiver les "+a.length+" procès-verbaux","Archive l’un après l’autre tous les procès-verbaux signés qui n’ont pas encore de pièce.","p",occupe)+'</div>':"")+
    (p.length?p.map(function(x){return '<div class="ar_b'+(x.remplacee_par?" rem":"")+'" data-arp="'+x.numero+'"><div><b>'+esc(x.reference)+' · '+esc(x.titre)+'</b><small>'+esc(NAT[x.nature]||x.nature)+(x.reunion?" · "+esc(x.reunion):"")+' · '+dc(x.date_document)+' · '+taille(x.taille)+(x.remplacee_par?" · remplacée par la pièce n° "+x.remplacee_par:"")+(x.remplace_id?" · remplace une pièce antérieure":"")+'</small>'+
      '<small>Empreinte SHA-256 : <code title="'+esc(x.empreinte)+'">'+esc(x.empreinte.slice(0,16))+'…</code> · déposée le '+dc(x.depose_le)+'</small></div>'+
      btn('data-ar="ouvrir" data-id="'+x.id+'"',"Ouvrir le PDF","Rouvre le PDF figé et contrôle qu’il porte toujours la même empreinte.")+'</div>';}).join(""):'<p class="soon">Aucune pièce archivée pour l’instant.</p>')+
    etat()+'<div class="ar_a">'+btn('data-ar="verifier"',"Vérifier la chaîne","Recalcule l’empreinte de chaque pièce et le chaînage des numéros : dit s’il manque ou s’il a changé quelque chose.")+btn('data-ar="revoir"',"Actualiser","Relit le registre dans la base.")+'</div>';
}
function charger(){return sb.rpc("acrb_archives_registre").then(function(x){
  if(x.error){box.innerHTML='<p class="ar_m bad">Le registre n’a pas pu être lu. Réessayez.</p>'+btn('data-ar="revoir"',"Réessayer","Relit le registre dans la base.");return;}
  D=x.data;rendre();});}
function b64(blob){return new Promise(function(ok,ko){var r=new FileReader();r.onload=function(){ok(String(r.result).split(",")[1]||"");};r.onerror=function(){ko(new Error("lecture du PDF impossible"));};r.readAsDataURL(blob);});}
function archiver(d){
  var type=d.type,nature=/^ecrite/.test(type)?"decision_ecrite":"pv",chemin="reunions/"+d.num+"/pv-"+d.num+".pdf";
  return sb.storage.from("acrb-actes").download(chemin).then(function(x){
    if(x.error||!x.data)throw new Error("le PDF du procès-verbal n’est pas encore généré : ouvrez la réunion, générez le procès-verbal, puis revenez");
    return b64(x.data);
  }).then(function(s){return sb.rpc("acrb_archive_deposer",{p_nature:nature,p_reunion:+d.id,p_titre:(nature==="pv"?"Procès-verbal ":"Décision écrite ")+d.num+" — "+d.titre,p_date:String(d.date).slice(0,10),p_pdf_b64:s,p_remplace:null});})
  .then(function(x){if(x.error)throw x.error;return x.data;});
}
function ouvrir(id){
  return sb.rpc("acrb_archive_lire",{p_id:+id}).then(function(x){
    if(x.error)throw x.error;var r=x.data;
    if(!r.conforme)throw new Error("l’empreinte de cette pièce ne correspond plus : ne vous y fiez pas et prévenez l’administrateur");
    var bin=atob(r.pdf_b64),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([u],{type:"application/pdf"}));a.target="_blank";a.rel="noopener";a.download=r.reference+".pdf";document.body.appendChild(a);a.click();a.remove();return r;});
}
function clic(e){
  var b=e.target.closest("[data-ar]");if(!b||b.disabled)return;var k=b.getAttribute("data-ar");
  if(k==="revoir"){msg="";charger();}
  else if(k==="verifier"){b.disabled=true;sb.rpc("acrb_archives_verifier").then(function(x){if(x.error)throw x.error;var r=x.data;msgOk=!!r.ok;
      msg=r.ok?"Chaîne intacte : "+r.pieces+" pièce(s), numéros continus, empreintes conformes.":"Défaut : "+r.defauts.map(function(d){return "pièce "+d.numero+" ("+d.defaut+")";}).join(", ")+". Prévenez l’administrateur sans toucher à rien.";rendre();})
    .catch(function(er){msgOk=false;msg="Vérification impossible : "+((self.ACRB_DS?ACRB_DS.h(er):er.message)||er);rendre();});}
  else if(k==="ouvrir"){b.disabled=true;ouvrir(b.getAttribute("data-id")).then(function(r){msgOk=true;msg=r.reference+" ouverte, empreinte conforme.";rendre();}).catch(function(er){msgOk=false;msg="Pièce non ouverte : "+((self.ACRB_DS?ACRB_DS.h(er):er.message)||er);rendre();});}
  else if(k==="archiver"||k==="tout"){
    var lot=k==="tout"?[].map.call(box.querySelectorAll('[data-ar="archiver"]'),function(x){return {id:x.dataset.id,num:x.dataset.num,type:x.dataset.type,titre:x.dataset.titre,date:x.dataset.date};}):[{id:b.dataset.id,num:b.dataset.num,type:b.dataset.type,titre:b.dataset.titre,date:b.dataset.date}];
    occupe=true;rendre();var faits=0,echecs=[];
    lot.reduce(function(p,d){return p.then(function(){return archiver(d).then(function(){faits++;},function(er){echecs.push(d.num+" : "+((self.ACRB_DS?ACRB_DS.h(er):er.message)||er));});});},Promise.resolve()).then(function(){
      occupe=false;msgOk=!echecs.length;msg=(faits?faits+(faits>1?" procès-verbaux archivés":" procès-verbal archivé")+". ":"")+(echecs.length?"Non archivé — "+echecs.join(" ; ")+".":"");return charger();});}
}
function sync(){
  var c=$("c_arch"),grid=$("grid");if(!c||!grid)return;
  var ro=window.MES_ROLES||[],voit=!grid.hidden&&!!window.ACRB_SB&&["admin","ca","benevole_admin","tresorier"].some(function(r){return ro.indexOf(r)>=0;});
  if(!voit){if(!c.hidden)c.hidden=true;if(charge){charge=false;D=null;msg="";box.innerHTML="";}return;}
  if(c.hidden)c.hidden=false;
  if(!charge){charge=true;sb=window.ACRB_SB;charger();}
}
function init(){box=$("arch_box");if(!box)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);box.addEventListener("click",clic);sync();setInterval(sync,600);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
