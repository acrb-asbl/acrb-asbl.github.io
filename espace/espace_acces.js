/* Espace commerçant, demandes 112 et 113 (Karim, 05/12/2026).
   112 « Moi › Accès à mes commerces » : le délégué de la direction (adresse « responsable » d'un commerce) voit TOUS les
       commerces du titulaire ; le titulaire le voit écrit en clair et peut, s'il le veut, le limiter à un seul magasin,
       puis lui rendre l'accès complet. Les deux gestes sont horodatés au journal (bce/commercant_111_113.sql).
   113 « Prise de possession » en tête de l'accueil : une fiche revendiquée sans vérification reste « en attente de
       vérification » (SMS ou équipe de l'association) ; la fiche publique ne change pas d'ici là.
   Sans les fonctions de la base, les deux cartes restent cachées : rien ne casse.
   Expose window.ESPACE_ACCES = { charger(sb, {magasins, onChange}) }. */
(function(){
var sb=null,OPT={},DLG=null,REV=null;
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function dt(s){if(!s)return "";var d=new Date(s);if(isNaN(d))return "";return ("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2)+"/"+d.getFullYear()+" à "+("0"+d.getHours()).slice(-2)+" h "+("0"+d.getMinutes()).slice(-2);}
function pl(n,s,p){return n+" "+(n>1?(p||s+"s"):s);}

/* ---------- 112 : délégués de la direction ---------- */
function dessinerDelegues(msg){var c=$("c_acces"),box=$("acces_box");if(!c||!box)return;var d=DLG||{},L=d.delegues||[],pour=d.delegue_pour||[];
  if(!L.length&&!pour.length){c.hidden=true;return;}c.hidden=false;
  var ms=(OPT.magasins&&OPT.magasins()||[]).filter(function(m){return !m.retire_le&&!m.delegue;});
  var h="";
  if(pour.length)h+='<div class="okb" style="background:#eef3fb;border-color:#c9d6ee"><span>Vous êtes <b>délégué de la direction</b> de '+esc(pour.join(", "))+' : vous voyez tous ses commerces. Le titulaire peut limiter votre accès à un seul magasin.</span></div>';
  if(L.length)h+='<p>Le délégué de la direction est l’adresse inscrite comme « responsable » sur vos fiches. Il voit <b>tous vos commerces</b>, vos factures et votre société. Vous pouvez le limiter à un seul magasin, et lui rendre l’accès complet quand vous voulez ; chaque changement est daté dans votre historique.</p><div class="rows">'+
    L.map(function(x,i){var co=x.commerces||[],r=x.restreint;
      if(r)return '<div class="row"><div class="id"><b>'+esc(x.nom||x.email)+' <span class="st warn">Limité à un commerce</span></b><span>'+esc(x.email)+' voit seulement « '+esc(r.enseigne||"")+' » depuis le '+esc(dt(r.depuis))+'. Ni vos autres commerces, ni vos factures, ni votre société.</span></div>'+
        '<div class="acts"><button class="btn o" type="button" data-dr="'+esc(r.id)+'" data-aide="Rend à ce délégué l’accès à tous vos commerces, comme avant. Le changement est daté dans votre historique.">Lui rendre l’accès à tous mes commerces</button></div></div>';
      var opts=ms.map(function(m){return '<option value="'+esc(m.id)+'">'+esc(m.enseigne||"Commerce")+(m.rue?" — "+esc(m.rue+" "+(m.numero||"")):"")+'</option>';}).join("");
      return '<div class="row"><div class="id"><b>'+esc(x.nom||x.email)+' <span class="st ok">Délégué de la direction</span></b><span>'+esc(x.email)+' est votre délégué : il voit tous vos commerces ('+pl(co.length||ms.length,"commerce")+'), vos factures et votre société.</span></div>'+
        (ms.length>1?'<div class="inline"><select id="dl_m'+i+'" aria-label="Commerce à garder" data-aide="Le seul commerce que ce délégué gardera ; il perd les autres, vos factures et votre société.">'+opts+'</select><button class="btn o" type="button" data-dl="'+i+'" data-aide="Limite ce délégué au commerce choisi. Réversible à tout moment ; le changement est daté dans votre historique.">Le limiter à ce commerce</button></div>':'')+'</div>';}).join("")+'</div>';
  h+='<div class="msg'+(msg?" "+msg[0]:"")+'" id="acces_msg" role="status">'+(msg?esc(msg[1]):"")+'</div>';
  box.innerHTML=h;
  box.querySelectorAll("[data-dl]").forEach(function(b){b.onclick=function(){var x=L[+b.dataset.dl],s=$("dl_m"+b.dataset.dl),en=s?s.options[s.selectedIndex].text:"";
    if(b.dataset.ok!=="1"){b.dataset.ok="1";b.textContent="Confirmer : seulement « "+en.split(" — ")[0]+" »";return;}
    b.disabled=true;sb.rpc("acrb_delegue_restreindre",{p_email:x.email,p_magasin:s.value}).then(function(r){if(r.error){dessinerDelegues(["bad","Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(r.error):r.error.message)]);return;}
      charger(sb,OPT,["ok","✓ "+(x.nom||x.email)+" ne voit plus que « "+((r.data||{}).enseigne||en)+" »."]);});};});
  box.querySelectorAll("[data-dr]").forEach(function(b){b.onclick=function(){b.disabled=true;sb.rpc("acrb_delegue_retablir",{p_id:+b.dataset.dr}).then(function(r){if(r.error){dessinerDelegues(["bad","Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(r.error):r.error.message)]);return;}
      charger(sb,OPT,["ok","✓ Accès complet rendu : il voit de nouveau tous vos commerces."]);});};});}

/* ---------- 113 : prise de possession en attente de vérification ---------- */
function dessinerVerif(){var c=$("c_verif"),box=$("verif_box");if(!c||!box)return;var L=(REV||[]).filter(function(r){return !r.verifie||r.statut==="contestation"||(r.statut==="provisoire"&&r.controle_le&&new Date(r.controle_le)>new Date());});
  if(!L.length){c.hidden=true;return;}c.hidden=false;
  box.innerHTML='<div class="af">'+L.map(function(r){var t,d,k="";
    if(!r.verifie){k="bad";t="« "+(r.enseigne||"Ce commerce")+" » : en attente de vérification";d="Votre prise de possession doit être confirmée par un code SMS sur votre GSM, ou par une personne de l’association (appel ou passage en boutique). Votre fiche publique ne change pas d’ici là. Pour aller plus vite : rouvrez la fiche sur Shopping Brabant, « Gérer cette fiche », et validez le code SMS.";}
    else if(r.statut==="contestation"){k="bad";t="« "+(r.enseigne||"Ce commerce")+" » : vérification par l’association";d="Une autre personne gère déjà cette fiche. Votre GSM est vérifié"+(r.gsm?" ("+r.gsm+")":"")+" ; l’association tranche avant tout changement de la fiche publique.";}
    else{k="info";t="« "+(r.enseigne||"Ce commerce")+" » : vérifié"+(r.methode==="sms"?" par SMS":" par l’association");d=(r.methode==="sms"&&r.gsm?"Code SMS validé sur le "+r.gsm+" le "+dt(r.verifie_le)+". ":"")+"Sans contestation, la fiche publique passe sous votre contrôle le "+dt(r.controle_le)+".";}
    var ue=String(r.ue||"").replace(/\D/g,"");return '<button type="button" class="'+k+'" data-ue="'+esc(ue)+'" data-aide="Ouvre la fiche publique de ce commerce sur Shopping Brabant'+(r.verifie?".":" : « Gérer cette fiche » permet de valider le code SMS.")+'"><span class="i" aria-hidden="true">'+(r.verifie?"✓":"⏳")+'</span><span><b>'+esc(t)+'</b><span class="d">'+esc(d)+'</span></span><span class="go"></span></button>';}).join("")+'</div>';
  /* 25/12 (Karim : un bouton fait ce que dit son nom) : toucher la ligne ouvre la fiche concernée */
  box.querySelectorAll("[data-ue]").forEach(function(b){b.onclick=function(){location.href="../shopping/"+(b.dataset.ue?"#c-"+b.dataset.ue:"");};});}

function charger(s,o,msg){sb=s;OPT=o||OPT||{};
  sb.rpc("acrb_mes_delegues").then(function(x){DLG=(x&&!x.error&&x.data)?x.data:null;dessinerDelegues(msg);if(msg&&OPT.onChange)OPT.onChange();},function(){DLG=null;dessinerDelegues();});
  sb.rpc("acrb_mes_revendications").then(function(x){REV=(x&&!x.error&&Array.isArray(x.data))?x.data:null;dessinerVerif();},function(){REV=null;dessinerVerif();});}
window.ESPACE_ACCES={charger:charger,_etat:function(){return {delegues:DLG,revendications:REV};}};
})();
