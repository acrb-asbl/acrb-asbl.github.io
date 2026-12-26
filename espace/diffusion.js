/* Groupes de diffusion de l'ACRB (demande 102, Karim, 04/12/2026).
   Écrire à un ou plusieurs groupes : membres, conseil, commerçants, riverains, abonnés à la newsletter,
   institutions, partenaires, presse, ou tout groupe créé par le conseil.
   Chaque message est validé par les deux valideurs (2 sur 2), puis ses courriels entrent dans la file
   « Courriels en attente d'envoi » (Cotisations et factures), d'où ils partent sur confirmation.
   Base : bce/diffusion.sql. Expose window.DIFFUSION = { init(sb) }. */
(function(){
var sb,E={},edit=null;
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var ST={brouillon:["Brouillon",""],a_valider:["En attente des valideurs","w"],valide:["Validé : dans la file d’envoi","ok"],refuse:["À corriger","ko"]};
var CSS='.df_k{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.df_k span{font:700 12px "Libre Franklin",Arial,sans-serif;padding:4px 8px;background:#f0f2f6;color:#5f6675}.df_k span.w{background:#fff3d6;color:#8a5a00}.df_k span.ok{background:#e4f3ea;color:#1f8a4c}.df_k span.ko{background:#fbe9e6;color:#b23a2b}'+
 '.df_g{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin:8px 0}.df_g label{display:flex;gap:8px;align-items:flex-start;border:1px solid var(--line,#dfe3ea);padding:9px 10px;background:#fff;cursor:pointer;min-width:0;min-height:44px;box-sizing:border-box}.df_g label b{display:block;font:700 14.5px "Libre Franklin",Arial,sans-serif}.df_g label small{color:#5f6675;font-size:13px}.df_g input{margin-top:3px;flex:0 0 auto}'+
 '.df_f{display:grid;gap:8px;margin-top:8px}.df_f input,.df_f textarea,.df_f select{padding:9px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff;min-width:0;box-sizing:border-box;width:100%}.df_f textarea{min-height:170px;resize:vertical}'+
 '.df_ton{border-left:4px solid #af4057;background:#fafbfc;padding:8px 10px;font-size:14px;margin:4px 0}.df_ton b{font-weight:700}'+
 '.df_m{border:1px solid var(--line,#dfe3ea);background:#fff;padding:10px 12px;margin-top:8px}.df_m h4{margin:0 0 4px;font:800 15px "Libre Franklin",Arial,sans-serif;color:#14233c;overflow-wrap:anywhere}.df_m p{margin:4px 0;font-size:14px;overflow-wrap:anywhere}.df_m pre{white-space:pre-wrap;font:14px/1.45 "Source Sans 3",sans-serif;background:#fafbfc;padding:8px;margin:6px 0;max-height:220px;overflow:auto}'+
 '.df_c{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) auto;gap:6px 10px;align-items:center;padding:6px 0;border-bottom:1px solid #eef0f4;font-size:14px}.df_c span{overflow-wrap:anywhere}'+
 '.df_add{display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) auto;gap:6px;margin-top:8px}.df_add input,.df_add select{padding:8px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff;min-width:0}'+
 '.df_msg{font-size:14px;font-weight:600;margin-top:6px}.df_msg.ok{color:#1f8a4c}.df_msg.bad{color:#b23a2b}.df_box .btn{margin:6px 6px 0 0}'+
 '@media(max-width:700px){.df_add{grid-template-columns:1fr}.df_c{grid-template-columns:1fr}}';
function msg(t,k){var e=$("df_msg");if(e){e.className="df_msg"+(k?" "+k:"");e.textContent=t||"";}}
function err(x){return (x&&x.error&&(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))||"";}
function nomG(id){var g=(E.groupes||[]).filter(function(x){return x.id===id;})[0];return g?g.nom:"groupe "+id;}
function estValideur(){var m=E.moi;return (E.valideurs||[]).some(function(v){return v.email===m;});}
function charger(){return sb.rpc("acrb_diff_etat").then(function(x){if(x.error){$("df_box").innerHTML='<p class="soon">'+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))+'</p>';return;}E=x.data;rendre();});}
function rendre(){var b=$("df_box");var nv=(E.valideurs||[]).length;
  var h='<div class="df_k">'+(E.groupes||[]).map(function(g){return '<span'+(g.nb?'':' class="w"')+'>'+esc(g.nom)+' : '+g.nb+'</span>';}).join("")+
   '<span class="'+(nv>=2?"ok":"ko")+'">'+(nv>=2?"Valideurs : "+E.valideurs.map(function(v){return esc(v.nom||v.email);}).join(" et "):"Deux valideurs à régler dans la newsletter")+'</span></div>';
  h+='<h3 style="font:800 15px \'Libre Franklin\',Arial,sans-serif;margin:14px 0 0">'+(edit?"Corriger le message":"Nouveau message")+'</h3>'+
   '<p style="margin:2px 0 0;font-size:14px">Cochez un ou plusieurs groupes. Une personne présente dans deux groupes ne reçoit le message qu’une fois.</p>'+
   '<div class="df_g" id="df_gs">'+(E.groupes||[]).map(function(g){var on=edit&&edit.groupes.indexOf(g.id)>=0;
     return '<label data-aide="'+esc(g.description||g.nom)+'"><input type="checkbox" value="'+g.id+'"'+(on?" checked":"")+'><span><b>'+esc(g.nom)+'</b><small>'+g.nb+' adresse(s)</small></span></label>';}).join("")+'</div>'+
   '<div id="df_ton"></div>'+
   '<form class="df_f" id="df_form"><input name="sujet" maxlength="160" placeholder="Objet du courriel" value="'+esc(edit?edit.sujet:"")+'" data-aide="L’objet que les destinataires verront dans leur boîte.">'+
   '<textarea name="corps" placeholder="Votre message. Une ligne vide sépare les paragraphes ; un lien collé devient cliquable." data-aide="Le texte du courriel. Une mention de désinscription est ajoutée automatiquement en bas.">'+esc(edit?edit.corps:"")+'</textarea>'+
   '<div><b id="df_total">0 destinataire</b></div>'+
   '<div class="df_box"><button class="btn o" type="button" id="df_save" data-aide="Garde le message en brouillon, sans rien envoyer ni demander.">Enregistrer le brouillon</button>'+
   '<button class="btn" type="submit" data-aide="Enregistre puis envoie le message aux deux valideurs. Rien ne part avant leurs deux validations.">Soumettre aux deux valideurs</button>'+
   (edit?'<button class="btn o" type="button" id="df_new" data-aide="Laisse ce message de côté et repart d’une page vide.">Nouveau message</button>':'')+'</div></form>'+
   '<div class="df_msg" id="df_msg"></div>';
  var ms=(E.messages||[]);
  h+='<h3 style="font:800 15px \'Libre Franklin\',Arial,sans-serif;margin:18px 0 0">Messages</h3>'+(ms.length?ms.map(carte).join(""):'<p class="soon">Aucun message pour l’instant.</p>');
  h+='<h3 style="font:800 15px \'Libre Franklin\',Arial,sans-serif;margin:18px 0 0">Composer les groupes</h3><p style="margin:2px 0 0;font-size:14px">Membres, conseil, commerçants, riverains et abonnés se remplissent tout seuls depuis la base. Les autres groupes se remplissent ici.</p>'+
   (E.groupes||[]).filter(function(g){return g.source==="manuel";}).map(groupe).join("")+
   '<details style="margin-top:10px" data-aide="Pour un public qui n’entre dans aucun groupe : un comité de quartier, un réseau d’écoles, etc."><summary style="cursor:pointer;font-weight:700">Créer un autre groupe</summary>'+
   '<form class="df_f" id="df_ng"><input name="nom" placeholder="Nom du groupe" required data-aide="Le nom affiché dans la liste des groupes."><input name="description" placeholder="Qui en fait partie" data-aide="Une phrase pour savoir qui ranger dans ce groupe."><input name="contexte" placeholder="Ton à employer avec ce groupe" data-aide="Rappelé à celui qui écrit, quand ce groupe est coché.">'+
   '<div><button class="btn o" type="submit" data-aide="Crée le groupe ; vous y ajoutez ensuite les adresses.">Créer le groupe</button></div></form></details>';
  b.innerHTML=h;lier();majTotal();}
function carte(m){var s=ST[m.statut]||[m.statut,""],moi=E.moi,dejaMoi=(m.validations||[]).some(function(v){return v.email===moi;});
  var vals=(m.validations||[]).map(function(v){return (v.ok?"✓ ":"✗ ")+esc(v.email)+(v.motif?" : "+esc(v.motif):"");}).join(" · ");
  var a='';
  if(m.statut==="brouillon"||m.statut==="refuse")a+='<button class="btn o" type="button" data-act="modifier" data-id="'+m.id+'" data-aide="Rouvre ce message pour le corriger.">Modifier</button><button class="btn" type="button" data-act="soumettre" data-id="'+m.id+'" data-aide="Envoie ce message aux deux valideurs.">Soumettre</button>';
  if(m.statut==="a_valider"&&estValideur()&&!dejaMoi)a+='<button class="btn" type="button" data-act="ok" data-id="'+m.id+'" data-aide="Vous validez ce message. Il part dans la file d’envoi quand le second valideur a aussi validé.">Valider</button><button class="btn o" type="button" data-act="ko" data-id="'+m.id+'" data-aide="Renvoie le message à son auteur avec ce qu’il faut corriger.">À corriger</button><input id="df_mot'+m.id+'" placeholder="Ce qu’il faut corriger" style="padding:8px 10px;border:1px solid #c6ccd6;font:15px \'Source Sans 3\',sans-serif;margin-top:6px;max-width:100%;box-sizing:border-box" data-aide="Obligatoire pour « À corriger » : l’auteur le lira.">';
  if(m.statut!=="valide")a+='<button class="btn o" type="button" data-act="annuler" data-id="'+m.id+'" data-aide="Abandonne ce message. Il reste dans le journal, rien n’est effacé.">Abandonner</button>';
  return '<div class="df_m"><h4>'+esc(m.sujet||"(sans objet)")+'</h4><div class="df_k" style="margin:4px 0"><span class="'+s[1]+'">'+s[0]+'</span><span>'+(m.groupes||[]).map(nomG).map(esc).join(", ")+'</span>'+(m.nb!=null?'<span>'+m.nb+' destinataire(s)</span>':'')+'</div>'+
   '<p>Écrit par '+esc(m.cree_par||"—")+' le '+new Date(m.cree_le).toLocaleDateString("fr-BE")+'</p>'+(vals?'<p>'+vals+'</p>':'')+
   (m.statut==="valide"?'<p>Les courriels sont dans la file « Courriels en attente d’envoi » (Finances › Cotisations et factures) : ils partent avec « Envoyer la file maintenant ».</p>':'')+
   '<details><summary style="cursor:pointer">Lire le message</summary><pre>'+esc(m.corps)+'</pre></details><div class="df_box">'+a+'</div></div>';}
function groupe(g){var cs=g.contacts||[];
  return '<details class="df_m" data-aide="'+esc(g.description||g.nom)+'"><summary style="cursor:pointer;font-weight:700">'+esc(g.nom)+' ('+cs.length+')</summary>'+(g.contexte?'<p class="df_ton"><b>Ton :</b> '+esc(g.contexte)+'</p>':'')+
   cs.map(function(c){return '<div class="df_c"><span>'+esc(c.organisation||"")+(c.nom?" · "+esc(c.nom):"")+'</span><span>'+esc(c.email)+' ('+esc(c.langue)+')</span><button class="btn o" type="button" data-act="retirer" data-id="'+c.id+'" style="margin:0" data-aide="Retire cette adresse du groupe. Elle reste dans le journal.">Retirer</button></div>';}).join("")+
   '<form class="df_add" data-g="'+g.id+'"><input name="organisation" placeholder="Organisation" data-aide="Commune, service, société…"><input name="nom" placeholder="Nom de la personne" data-aide="Facultatif."><input name="email" type="email" placeholder="adresse e-mail" required data-aide="L’adresse qui recevra les messages de ce groupe.">'+
   '<select name="langue" data-aide="Langue de la personne."><option value="fr">Français</option><option value="nl">Néerlandais</option><option value="en">Anglais</option></select>'+
   '<button class="btn o" type="submit" style="margin:0" data-aide="Ajoute cette adresse au groupe.">Ajouter</button></form></details>';}
function choisis(){return Array.prototype.map.call(document.querySelectorAll("#df_gs input:checked"),function(i){return +i.value;});}
var tm;function majTotal(){var g=choisis(),t=$("df_total"),ton=$("df_ton");
  ton.innerHTML=(E.groupes||[]).filter(function(x){return g.indexOf(x.id)>=0&&x.contexte;}).map(function(x){return '<div class="df_ton"><b>'+esc(x.nom)+' :</b> '+esc(x.contexte)+'</div>';}).join("");
  if(!g.length){t.textContent="Aucun groupe choisi";return;}clearTimeout(tm);tm=setTimeout(function(){sb.rpc("acrb_diff_compter",{p_groupes:g}).then(function(x){t.textContent=x.error?(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message):x.data+" destinataire(s), sans doublon";});},250);}
function enregistrer(){var f=$("df_form");return sb.rpc("acrb_diff_enregistrer",{p_id:edit?edit.id:null,p_groupes:choisis(),p_sujet:f.sujet.value,p_corps:f.corps.value}).then(function(x){if(x.error)throw new Error((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return x.data;});}
function lier(){
  $("df_gs").addEventListener("change",majTotal);
  $("df_save").onclick=function(){enregistrer().then(function(id){edit=null;return charger().then(function(){msg("Brouillon enregistré.","ok");});}).catch(function(e){msg((self.ACRB_DS?ACRB_DS.h(e):e.message),"bad");});};
  if($("df_new"))$("df_new").onclick=function(){edit=null;rendre();};
  $("df_form").onsubmit=function(e){e.preventDefault();enregistrer().then(function(id){return sb.rpc("acrb_diff_soumettre",{p_id:id});}).then(function(x){if(x.error)throw new Error((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));edit=null;return charger().then(function(){msg("Soumis aux deux valideurs : "+x.data.nb+" destinataire(s).","ok");});}).catch(function(e){msg((self.ACRB_DS?ACRB_DS.h(e):e.message),"bad");charger();});};
  $("df_ng").onsubmit=function(e){e.preventDefault();var f=e.target;sb.rpc("acrb_diff_groupe_ajouter",{p_nom:f.nom.value,p_description:f.description.value,p_contexte:f.contexte.value}).then(function(x){if(x.error){msg((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),"bad");return;}charger().then(function(){msg("Groupe créé.","ok");});});};
  Array.prototype.forEach.call(document.querySelectorAll(".df_add"),function(f){f.onsubmit=function(e){e.preventDefault();
    sb.rpc("acrb_diff_contact_ajouter",{p_groupe:+f.getAttribute("data-g"),p_nom:f.nom.value,p_organisation:f.organisation.value,p_email:f.email.value,p_langue:f.langue.value,p_note:null}).then(function(x){if(x.error){msg((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),"bad");return;}charger().then(function(){msg("Adresse ajoutée.","ok");});});};});
  $("df_box").onclick=function(e){var b=e.target.closest("[data-act]");if(!b)return;var id=+b.getAttribute("data-id"),a=b.getAttribute("data-act"),p;
    if(a==="modifier"){edit=(E.messages||[]).filter(function(m){return m.id===id;})[0]||null;rendre();$("df_form").scrollIntoView({behavior:"smooth"});return;}
    if(a==="soumettre")p=sb.rpc("acrb_diff_soumettre",{p_id:id});
    if(a==="ok")p=sb.rpc("acrb_diff_decider",{p_id:id,p_ok:true,p_motif:null});
    if(a==="ko"){var mo=$("df_mot"+id);if(!mo||!mo.value.trim()){msg("Écrivez d’abord ce qu’il faut corriger.","bad");if(mo)mo.focus();return;}p=sb.rpc("acrb_diff_decider",{p_id:id,p_ok:false,p_motif:mo.value});}
    if(a==="annuler")p=sb.rpc("acrb_diff_annuler",{p_id:id});
    if(a==="retirer")p=sb.rpc("acrb_diff_contact_retirer",{p_id:id});
    if(!p)return;b.disabled=true;p.then(function(x){if(x.error){b.disabled=false;msg((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message),"bad");return;}var d=x.data;
      charger().then(function(){msg(a==="ok"?(d&&d.statut==="valide"?"Validé 2 sur 2 : "+d.nb+" courriel(s) dans la file d’envoi.":"Votre validation est notée ; le second valideur doit encore valider."):a==="ko"?"Renvoyé à l’auteur pour correction.":a==="soumettre"?"Soumis aux deux valideurs.":a==="annuler"?"Message abandonné.":"Adresse retirée.","ok");});});};}
window.DIFFUSION={init:function(s){sb=s;if(!$("df_style")){var st=document.createElement("style");st.id="df_style";st.textContent=CSS;document.head.appendChild(st);}return charger();}};
})();
