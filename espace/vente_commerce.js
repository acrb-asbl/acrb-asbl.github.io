/* Espace commerçant : demandes des clients (vente en ligne légère, demandes 74, 83, 141). Réservation ou appel vidéo sur un
   article à prix affiché. Le commerçant répond depuis SON téléphone ou SA messagerie (liens tel:, mailto:) : la plateforme
   n'envoie rien et n'encaisse rien. Base : bce/vente_legere.sql, qui décide qui voit quoi.
     VENTE_COM.afficher(carte, sb, magasin, apres)   apres({voir, nouvelles}) après chaque lecture                            */
(function(){
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function px(c){return (c/100).toFixed(2).replace(".",",")+" €";}
function jour(d){var x=new Date(String(d).slice(0,10)+"T12:00:00");return x.toLocaleDateString("fr-BE",{weekday:"long",day:"numeric",month:"long"});}
var ET={nouvelle:["Nouvelle","warn"],confirmee:["Confirmée","ok"],honoree:["Honorée","ok"],annulee:["Annulée",""]};
var CSS='.vc_l{display:grid;gap:10px;margin-top:12px}.vc_d{border:1px solid var(--line,#dfe3ea);border-left:4px solid var(--navy,#14233c);padding:12px 14px;min-width:0;overflow-wrap:anywhere}.vc_d.nouvelle{border-left-color:#9a5b00;background:#fffaf0}.vc_d.annulee{opacity:.7}'+
'.vc_d b.t{display:block;font:800 16px "Libre Franklin",Arial,sans-serif}.vc_d p{margin:4px 0;font-size:15px}.vc_d small{display:block;color:var(--muted,#5f6675);font-size:13px}'+
'.vc_d .bs{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.vc_d .bs .btn{min-height:44px;display:inline-flex;align-items:center;justify-content:center;flex:0 1 auto}@media(max-width:600px){.vc_d .bs .btn{flex:1 1 130px}}';
function style(){if(document.getElementById("vc_css"))return;var s=document.createElement("style");s.id="vc_css";s.textContent=CSS;document.head.appendChild(s);}
var tour=0;
function contacts(d,m){if(d.efface)return '<p><small>Les coordonnées du client ont été effacées.</small></p>';
  var h='',en=m.enseigne||"notre commerce",corps="Bonjour "+d.nom+",\n\nNous avons bien reçu votre demande "+(d.type==="video"?"d’appel vidéo":"de réservation")+" pour « "+d.article+" » ("+px(d.prix_cents)+"), le "+jour(d.jour)+" à "+d.heure+" h.\n\n"+en;
  if(d.telephone)h+='<a class="btn" href="tel:'+esc(d.telephone.replace(/[^0-9+]/g,""))+'" data-aide="Appelle le client depuis votre téléphone.">Appeler '+esc(d.telephone)+'</a>';
  if(d.telephone&&d.type==="video")h+='<a class="btn o" href="https://wa.me/'+esc(d.telephone.replace(/\D/g,""))+'" target="_blank" rel="noopener noreferrer" data-aide="Ouvre WhatsApp sur votre appareil, sur le numéro du client, pour l’appel vidéo. Rien n’est envoyé sans vous.">Appel vidéo WhatsApp</a>';
  if(d.courriel)h+='<a class="btn o" href="mailto:'+esc(d.courriel)+'?subject='+encodeURIComponent("Votre demande — "+en)+'&body='+encodeURIComponent(corps)+'" data-aide="Ouvre un message prêt à relire dans votre propre messagerie : c’est vous qui l’envoyez.">Écrire à '+esc(d.courriel)+'</a>';
  return '<div class="bs">'+h+'</div>';}
function etats(d){var b=function(s,t,aide,cls){return '<button type="button" class="btn '+(cls||"o")+'" data-vc="'+s+'" data-id="'+esc(d.id)+'" data-aide="'+esc(aide)+'">'+t+'</button>';};
  var h='';if(d.statut==="nouvelle")h+=b("confirmee","Confirmer","À toucher après avoir prévenu le client que c’est d’accord.","");
  if(d.statut==="confirmee")h+=b("honoree","Honorée","Le client est venu, ou l’appel vidéo a eu lieu.","");
  if(d.statut==="nouvelle"||d.statut==="confirmee")h+=b("annulee","Annuler","La demande ne sera pas suivie. Pensez à prévenir le client.","d");
  else h+=b("nouvelle","Rouvrir","Remet la demande parmi les nouvelles.");
  if(!d.efface)h+='<button type="button" class="btn d" data-vc-eff="'+esc(d.id)+'" data-aide="À la demande du client : efface son nom, son téléphone, son courriel et son message. La demande reste comptée.">Effacer les coordonnées</button>';
  return '<div class="bs">'+h+'</div>';}
function dessiner(carte,sb,m,d,apres,msg){var L=d.demandes||[];
  carte.innerHTML='<h2>Demandes des clients</h2><p>'+(d.ouvert?'Les réservations et demandes d’appel vidéo faites sur la fiche de <b>'+esc(m.enseigne||"ce commerce")+'</b>. Répondez au client vous-même : le paiement se fait chez vous, l’ACRB n’encaisse rien.':'La réservation en ligne est fermée pour ce commerce : plus aucune nouvelle demande n’arrive. Vous pouvez terminer celles qui sont ci-dessous.')+'</p>'+
    (msg?'<p class="msg '+msg[0]+'" role="status">'+esc(msg[1])+'</p>':'')+
    '<div class="vc_l">'+(L.length?L.map(function(x){var e=ET[x.statut]||[x.statut,""];return '<div class="vc_d '+esc(x.statut)+'"><b class="t">'+(x.type==="video"?"Appel vidéo":"Réservation")+' · '+esc(x.article)+' · '+esc(px(x.prix_cents))+' <span class="st '+e[1]+'">'+e[0]+'</span></b>'+
      '<p>'+(x.efface?'Client effacé':'<b>'+esc(x.nom)+'</b>')+' · souhaite '+esc(jour(x.jour))+' à '+esc(x.heure)+' h</p>'+(x.message?'<p>« '+esc(x.message)+' »</p>':'')+'<small>Demande reçue le '+esc(new Date(x.cree_le).toLocaleString("fr-BE",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}))+(x.langue&&x.langue!=="fr"?' · page lue en '+esc(({nl:"néerlandais",en:"anglais",ar:"arabe",tr:"turc",de:"allemand",es:"espagnol",it:"italien"})[x.langue]||x.langue):'')+'</small>'+
      contacts(x,m)+etats(x)+'</div>';}).join(""):'<p class="soon">Aucune demande pour l’instant.</p>')+'</div><p class="soon">Les coordonnées des clients sont effacées après 12 mois. Ne les utilisez que pour répondre à leur demande.</p>';
  function geste(rpc,p,ok){carte.querySelectorAll("button").forEach(function(b){b.disabled=true;});sb.rpc(rpc,p).then(function(x){afficher(carte,sb,m,apres,x.error?["bad","Non enregistré. Réessayez dans un instant."]:["ok",ok]);});}
  carte.querySelectorAll("[data-vc]").forEach(function(b){b.onclick=function(){geste("acrb_vl_statut",{p_id:b.dataset.id,p_statut:b.dataset.vc},"✓ "+ET[b.dataset.vc][0]+".");};});
  carte.querySelectorAll("[data-vc-eff]").forEach(function(b){b.onclick=function(){if(!confirm("Effacer pour de bon le nom et les coordonnées de ce client ?"))return;geste("acrb_vl_effacer",{p_id:b.dataset.vcEff},"✓ Coordonnées effacées.");};});}
function afficher(carte,sb,m,apres,msg){if(!carte)return;var t=++tour,rien=function(){carte.innerHTML="";if(apres)apres({voir:false});};
  if(!m||!m.id){rien();return;}style();
  sb.rpc("acrb_vl_mes_demandes",{p_magasin:String(m.id)}).then(function(x){if(t!==tour)return;if(x.error||!x.data||!x.data.voir){rien();return;}dessiner(carte,sb,m,x.data,apres,msg);if(apres)apres(x.data);},function(){if(t===tour)rien();});}
window.VENTE_COM={afficher:afficher};
})();
