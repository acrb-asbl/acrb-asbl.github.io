/* SMS aux membres (Karim, 27/12/2026) : brouillon, aperçu, approbation écrite « ENVOIE », puis envoi.
   Les droits et la règle sont tenus par la base (bce/sms_libre.sql) et la fonction acrb-sms ; l'écran ne fait que les montrer. */
(function(){
if(window.SMS_MEMBRES)return;window.SMS_MEMBRES=1;
var box,sb,D=null,M=null,neuf=null,edition=0,msg="",ko=false,occupe=false,q="";
var SIGN="Le conseil d'administration de l'ACRB",DEBUT="Bonjour, ici l'ACRB, l'Association des Commerçants de la Rue de Brabant. ";
var PRIX=0.1113; /* par SMS facturé, tarif relevé le 23/11/2026 (le même que celui inscrit aux coûts) */
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function net(s){return String(s||"").replace(/\r/g,"").replace(/[’‘]/g,"'").replace(/^[ \n\t]+|[ \n\t]+$/g,"");}
function message(t,s){s=net(s);return net(t)+(s?" "+s:"");}
var GSM="@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà",EXT="^{}\\[~]|€";
function segments(t){var n=0,gsm=true;Array.from(t).forEach(function(c){if(GSM.indexOf(c)>=0)n++;else if(EXT.indexOf(c)>=0)n+=2;else gsm=false;});
  if(gsm)return n<=160?1:Math.ceil(n/153);return t.length<=70?1:Math.ceil(t.length/67);}
function longueurs(t){return Array.from(t).length;}
function pl(n,un,pls){return n+" "+(n>1?pls:un);}
function prix(n){return (n*PRIX).toFixed(2).replace(".",",")+" $";}
function quand(s){if(!s)return "";var d=new Date(s);return d.toLocaleDateString("fr-BE",{day:"2-digit",month:"2-digit",year:"numeric",timeZone:"Europe/Brussels"})+" à "+d.toLocaleTimeString("fr-BE",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Brussels"});}
function compte(t){var seg=segments(t),n=longueurs(t),sans=t.replace(/[êëÊË]/g,"e").replace(/[âÂ]/g,"a").replace(/[îïÎÏ]/g,"i").replace(/[ôÔ]/g,"o").replace(/[ûÛ]/g,"u").replace(/ç/g,"c").replace(/œ/g,"oe"),s2=segments(sans);
  return "<b>"+n+" caractères sur 480</b> · "+pl(seg,"SMS facturé","SMS facturés")+" par personne"+(n>480?' <span class="sm_bad">— trop long</span>':"")+
  (s2<seg?'<br>Sans les lettres comme « ê » ou « ç », ce message ne compterait que '+pl(s2,"SMS","SMS")+" par personne.":"");}
var CSS='#sms_box{display:grid;gap:14px;min-width:0}#sms_box>*,.sm_c>*,.sm_f>*{min-width:0}.sm_c{border:1px solid var(--line,#dfe3ea);border-left:6px solid var(--navy,#14233c);padding:14px 16px;background:#fff;display:grid;gap:10px}'+
'.sm_c h3{margin:0;font:800 18px/1.3 "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.sm_c p{margin:0;overflow-wrap:anywhere}.sm_st{display:inline-block;margin-left:8px;padding:2px 8px;font:700 12px "Libre Franklin",Arial,sans-serif;border:1px solid currentColor}'+
'.sm_sms{max-width:460px;background:#eef1f6;border:1px solid var(--line,#dfe3ea);border-radius:14px;padding:12px 14px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:16px}.sm_m{font-size:14px;color:var(--muted,#5f6675)}.sm_bad{color:#b23a2b;font-weight:700}'+
'.sm_f{display:grid;gap:8px}.sm_f label{font-weight:700;font-size:15px;display:grid;gap:4px}.sm_f textarea,.sm_f input[type=text],.sm_f input[type=search]{width:100%;box-sizing:border-box;padding:10px;border:1px solid #c6ccd6;font:16px "Source Sans 3",Arial,sans-serif;min-height:44px;background:#fff}.sm_f textarea{min-height:150px}'+
'.sm_liste{max-height:300px;overflow:auto;border:1px solid var(--line,#dfe3ea)}.sm_l{display:flex;gap:10px;align-items:center;padding:8px 10px;border-bottom:1px solid var(--line,#eef0f4);min-height:44px}.sm_liste label.sm_l{display:flex;font-weight:400;cursor:pointer}.sm_l input{width:22px;height:22px;flex:none;margin:0}.sm_l .n{flex:1 1 auto;min-width:0;overflow-wrap:anywhere}.sm_l .n span{display:block;font-size:13px;color:var(--muted,#5f6675)}'+
'.sm_a{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.sm_b{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);cursor:pointer}'+
'.sm_b.p{background:var(--navy,#14233c);color:#fff}.sm_b.e{background:#b23a2b;border-color:#b23a2b;color:#fff}.sm_b[disabled]{opacity:.45;cursor:default}.sm_app{border:2px solid var(--navy,#14233c);padding:12px;display:grid;gap:8px;max-width:520px}.sm_msg{font-weight:700;color:var(--green,#1f8a4c)}.sm_msg.ko{color:#b23a2b}.sm_ok{color:var(--green,#1f8a4c);font-weight:700}';
var ETATS={brouillon:"Brouillon",approuve:"Approuvé, pas encore envoyé",envoye:"Envoyé",annule:"Annulé"};
function etat(d){return d.statut==="envoye"?'<span class="sm_ok">Envoyé</span>':d.statut==="echec"?'<span class="sm_bad">Non envoyé : '+esc(d.erreur)+'</span>':d.statut==="exclu"?"Écarté : "+esc(d.erreur||"retiré de la liste"):d.en_cours?'<span class="sm_bad">Résultat inconnu : à vérifier, il ne sera pas renvoyé tout seul</span>':"À envoyer";}
function btn(a,txt,aide,cls,attr){return '<button type="button" class="sm_b '+(cls||"")+'" data-sm="'+a+'" data-aide="'+esc(aide)+'" title="'+esc(aide)+'"'+(attr||"")+'>'+txt+'</button>';}
/* champs de saisie : « title » et non « data-aide » — l'aide affichée sous le champ disparaît quand on le quitte et fait
   bouger le bouton qu'on vise (le clic tombe à côté) */
function champs(t,s){return '<label>Texte du SMS<textarea id="sm_t" title="Le texte que recevra chaque personne. La signature est ajoutée à la fin.">'+esc(t)+'</textarea></label>'+
  '<label>Signature<input type="text" id="sm_s" maxlength="80" value="'+esc(s)+'" title="Ajoutée à la fin du message."></label>'+
  '<p class="sm_m">Aperçu</p><div class="sm_sms" id="sm_ap">'+esc(message(t,s))+'</div><p class="sm_m" id="sm_n">'+compte(message(t,s))+'</p>';}
function composer(){
  var h='<div class="sm_c" id="sm_neuf"><h3>Nouveau brouillon</h3><div class="sm_f"><label>Destinataires : les membres qui ont un GSM<input type="search" id="sm_q" placeholder="Chercher un nom ou un commerce" value="'+esc(q)+'" title="Filtre la liste des membres."></label>';
  if(!M)h+='<p class="sm_m">Chargement des membres…</p>';
  else if(!M.length)h+='<p class="sm_m">Aucun membre n’a de GSM au registre.</p>';
  else h+='<div class="sm_a">'+btn("tous","Cocher les membres affichés","Coche tous les membres visibles dans la liste.")+btn("aucun","Tout décocher","Décoche tout le monde.")+'<b id="sm_nb">'+pl(Object.keys(neuf.ids).length,"personne choisie","personnes choisies")+'</b></div>'+
    '<div class="sm_liste">'+M.map(function(m){var cle=(m.nom+" "+(m.commerce||"")).toLowerCase();return '<label class="sm_l" data-cle="'+esc(cle)+'"'+(cle.indexOf(q.toLowerCase())<0?" hidden":"")+'><input type="checkbox" data-m="'+m.id+'"'+(neuf.ids[m.id]?" checked":"")+' data-aide="Ajoute ou retire cette personne."><span class="n">'+esc(m.nom)+'<span>'+esc([m.commerce,m.qualite==="effectif"?"membre effectif":"membre adhérent",m.gsm].filter(Boolean).join(" · "))+'</span></span></label>';}).join("")+'</div>';
  return h+champs(neuf.t,neuf.s)+'<div class="sm_a">'+btn("creer","Enregistrer le brouillon","Enregistre le brouillon. Rien n’est envoyé.","p")+btn("fermer","Abandonner","Ferme sans rien enregistrer.")+'</div></div></div>';
}
function lot(l){
  var w=D.peut_ecrire,br=l.statut==="brouillon",dst=l.destinataires||[],nb=dst.filter(function(d){return d.statut==="a_envoyer"&&!d.en_cours;}).length,
      retenus=dst.filter(function(d){return d.statut!=="exclu";}).length,env=dst.filter(function(d){return d.statut==="envoye";}).length,fac=nb*l.segments;
  var h='<div class="sm_c" data-lot="'+l.id+'"><h3>SMS du '+quand(l.cree_le)+'<span class="sm_st">'+esc(ETATS[l.statut])+'</span></h3>';
  if(edition===l.id&&br)h+='<div class="sm_f">'+champs(l.texte,l.signature)+'<div class="sm_a">'+btn("garder","Enregistrer le texte","Enregistre le nouveau texte.","p")+btn("laisser","Annuler la modification","Garde le texte précédent.")+'</div></div>';
  else h+='<div class="sm_sms">'+esc(l.message)+'</div><p class="sm_m">'+longueurs(l.message)+' caractères · '+pl(l.segments,"SMS facturé","SMS facturés")+' par personne · '+pl(retenus,"destinataire","destinataires")+
    (l.approuve_le?" · approuvé par "+esc(l.approuve_par)+" le "+quand(l.approuve_le):"")+'</p>';
  if(l.statut!=="brouillon"&&l.statut!=="annule")h+='<p><b>'+env+' sur '+retenus+' envoyés.</b></p>';
  h+='<div class="sm_liste">'+dst.map(function(d){return '<div class="sm_l"><span class="n">'+esc(d.nom)+'<span>'+esc(d.gsm||"")+'</span><span>'+etat(d)+'</span></span>'+
    (w&&br&&d.gsm&&d.erreur!=="Numéro déjà dans la liste"?(d.statut==="exclu"?btn("remettre","Remettre","Remet cette personne dans la liste.","",' data-d="'+d.id+'"'):btn("retirer","Retirer","Cette personne ne recevra pas ce SMS.","",' data-d="'+d.id+'"')):"")+'</div>';}).join("")+'</div>';
  if(w&&br&&edition!==l.id)h+='<div class="sm_a">'+btn("modifier","Modifier le texte","Change le texte ou la signature tant que le SMS n’est pas approuvé.")+btn("annuler","Abandonner ce SMS","Classe ce brouillon comme annulé.")+'</div>'+
    (nb?'<div class="sm_app sm_f"><label>Pour approuver ce texte et cette liste, tapez ENVOIE en majuscules<input type="text" class="sm_mot" autocomplete="off" autocapitalize="characters" spellcheck="false" title="Votre accord écrit : le mot ENVOIE, en majuscules."></label><div class="sm_a">'+btn("approuver","Approuver","Enregistre votre accord. Le bouton d’envoi apparaît ensuite.","p"," disabled")+'</div></div>':'');
  if(w&&l.statut==="approuve")h+=(nb?'<p><b>Prêt à partir : '+pl(nb,"personne","personnes")+', '+pl(fac,"SMS facturé","SMS facturés")+', coût estimé '+prix(fac)+'.</b></p>':'')+'<div class="sm_a">'+
    (nb?btn("envoyer","Envoyer à "+pl(nb,"personne","personnes")+" · "+fac+" SMS · environ "+prix(fac),"Envoie maintenant. Un SMS parti ne peut pas être rappelé.","e"):"")+btn("annuler","Ne plus envoyer","Annule l’envoi de ce qui n’est pas encore parti.")+'</div>';
  return h+'</div>';
}
function rendre(){
  if(!D){box.innerHTML=(msg?'<p class="sm_msg ko" role="alert">'+esc(msg)+'</p>':'<p class="soon">Chargement…</p>');return;}
  var h=(msg?'<p class="sm_msg'+(ko?" ko":"")+'" role="status">'+esc(msg)+'</p>':'')+
    '<p class="sm_m">Rien ne part sans votre accord écrit. Les réponses à un SMS ne sont pas reçues dans Gestion : si vous attendez une réponse, indiquez dans le texte une adresse e-mail ou un numéro où écrire.</p>';
  if(D.peut_ecrire)h+=neuf?composer():'<div class="sm_a">'+btn("neuf","Nouveau brouillon","Choisir les membres et écrire le texte. Rien n’est envoyé.","p")+'</div>';
  h+=(D.lots||[]).map(lot).join("")||'<p class="soon">Aucun SMS préparé pour l’instant.</p>';
  box.innerHTML=h;
}
function dire(t,mauvais){msg=t;ko=!!mauvais;}
function charger(){return sb.rpc("acrb_sms_lots_liste").then(function(x){if(x.error){D=null;dire("Chargement impossible : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),true);return rendre();}D=x.data;rendre();});}
function faire(nom,args,bon,apres){if(occupe)return;occupe=true;sb.rpc(nom,args).then(function(x){occupe=false;
  if(x.error){dire((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),true);return charger();}dire(bon);if(apres)apres();return charger();},function(){occupe=false;dire("Connexion impossible : réessayez.",true);rendre();});}
function envoyer(l,b){if(occupe)return;occupe=true;b.disabled=true;b.textContent="Envoi en cours…";
  sb.functions.invoke("acrb-sms",{body:{lot:l.id}}).then(function(x){var d=x.data||{};
    if(x.error||d.erreur)dire(d.message||"L’envoi n’a pas pu être lancé. Vérifiez la liste ci-dessous avant de réessayer.",true);
    else{var r={plafond_jour:" Le nombre maximum de SMS du jour est atteint : le reste peut être envoyé demain.",plafond_lot:" Le maximum par envoi est atteint.",non_approuve:" L’envoi a été annulé entre-temps.",interrompu:" L’envoi s’est interrompu : vérifiez la liste."}[d.arret]||"";
      dire(pl(d.envoyes,"SMS envoyé","SMS envoyés")+(d.echecs?", "+d.echecs+" en échec":"")+"."+r,!!(d.echecs||d.arret));}
  },function(){dire("Connexion perdue pendant l’envoi : vérifiez la liste avant de réessayer.",true);}).then(function(){occupe=false;charger();});}
function ouvrirNeuf(){neuf={ids:{},t:DEBUT,s:SIGN};q="";dire("");rendre();if(!M)sb.rpc("acrb_sms_membres").then(function(x){if(x.error){dire((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),true);}else M=x.data||[];rendre();});}
function clic(e){var b=e.target.closest("[data-sm]");if(!b||b.disabled)return;var a=b.dataset.sm,c=b.closest("[data-lot]"),l=c&&(D.lots||[]).filter(function(x){return String(x.id)===c.dataset.lot;})[0];
  if(a==="neuf")return ouvrirNeuf();
  if(a==="fermer"){neuf=null;dire("");return rendre();}
  if(a==="tous"||a==="aucun"){box.querySelectorAll("#sm_neuf input[data-m]").forEach(function(i){if(a==="aucun"){i.checked=false;delete neuf.ids[i.dataset.m];}else if(!i.closest("label").hidden){i.checked=true;neuf.ids[i.dataset.m]=1;}});return choisis();}
  if(a==="creer"){var ids=Object.keys(neuf.ids).map(Number);return faire("acrb_sms_creer",{p_texte:neuf.t,p_membres:ids,p_signature:neuf.s},"Brouillon enregistré. Rien n’est envoyé.",function(){neuf=null;});}
  if(a==="modifier"){edition=l.id;neuf=null;dire("");return rendre();}
  if(a==="laisser"){edition=0;return rendre();}
  if(a==="garder")return faire("acrb_sms_modifier",{p_lot:l.id,p_texte:$("sm_t").value,p_signature:$("sm_s").value},"Texte enregistré.",function(){edition=0;});
  if(a==="retirer"||a==="remettre")return faire("acrb_sms_exclure",{p_dest:+b.dataset.d,p_exclu:a==="retirer"},a==="retirer"?"Personne retirée de la liste.":"Personne remise dans la liste.");
  if(a==="approuver")return faire("acrb_sms_approuver",{p_lot:l.id,p_mot:c.querySelector(".sm_mot").value,p_empreinte:l.empreinte},"Accord enregistré. Il reste à cliquer sur « Envoyer ».");
  if(a==="annuler"){if(b.dataset.sur!=="1"){b.dataset.sur="1";b.textContent="Cliquer encore pour confirmer";return;}return faire("acrb_sms_annuler",{p_lot:l.id},"SMS annulé.",function(){edition=0;});}
  if(a==="envoyer")return envoyer(l,b);
}
function choisis(){var n=$("sm_nb");if(n)n.textContent=pl(Object.keys(neuf.ids).length,"personne choisie","personnes choisies");}
function saisie(e){var t=e.target;
  if(t.classList.contains("sm_mot")){t.closest(".sm_app").querySelector("[data-sm=approuver]").disabled=t.value!=="ENVOIE";return;}
  if(t.id==="sm_q"){q=t.value;box.querySelectorAll(".sm_liste [data-cle]").forEach(function(x){x.hidden=x.dataset.cle.indexOf(q.toLowerCase())<0;});return;}
  if(t.dataset.m){if(t.checked)neuf.ids[t.dataset.m]=1;else delete neuf.ids[t.dataset.m];return choisis();}
  if(t.id==="sm_t"||t.id==="sm_s"){var m=message($("sm_t").value,$("sm_s").value);$("sm_ap").textContent=m;$("sm_n").innerHTML=compte(m);if(neuf&&t.closest("#sm_neuf")){neuf.t=$("sm_t").value;neuf.s=$("sm_s").value;}}
}
function init(){box=$("sms_box");sb=window.ACRB_SB;if(!box||!sb)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
  box.addEventListener("click",clic);box.addEventListener("input",saisie);box.addEventListener("change",saisie);rendre();charger();
  /* déconnexion : rien ne reste à l'écran */
  setInterval(function(){var g=$("grid");if(g&&g.hidden&&D){D=M=neuf=null;box.innerHTML="";}else if(g&&!g.hidden&&!D&&!box.innerHTML){rendre();charger();}},800);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
