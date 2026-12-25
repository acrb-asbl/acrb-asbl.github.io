/* Demande 149, lot 2 : « Mes données » (export en un geste, demande d'effacement) et, pour l'administrateur et le fondateur,
   les demandes à traiter. Reste invisible tant que la base n'a pas bce/rgpd.sql ou que personne n'est connecté. */
(function(){
  var SB="https://movoukcjirtjnqjgwndw.supabase.co",CLE="sb_publishable_jVXX4nAfC5F0wzj_FedaAQ_WhzzN_O6";
  var box=document.getElementById("lg_rgpd");if(!box)return;
  var TYPES={effacement:"Effacement",acces:"Accès",rectification:"Rectification",opposition:"Opposition"},ETATS={recue:"reçue",en_cours:"en cours",faite:"traitée",refusee:"refusée"};
  function jeton(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){var t=JSON.parse(localStorage.getItem(k));if(t&&t.access_token&&(!t.expires_at||t.expires_at*1000>Date.now()))return t.access_token;}}}catch(e){}return null;}
  function rpc(nom,corps){var tk=jeton();if(!tk)return Promise.reject(new Error("session"));
    return fetch(SB+"/rest/v1/rpc/"+nom,{method:"POST",headers:{apikey:CLE,Authorization:"Bearer "+tk,"Content-Type":"application/json"},body:JSON.stringify(corps||{})}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j&&j.message||r.status);return j;});});}
  function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function d(s){var p=String(s||"").slice(0,10).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:"";}
  function bouton(act,texte,aide,plein,id){return '<button type="button" class="lg_b'+(plein?" lg_p":"")+'" data-lga="'+act+'"'+(id?' data-id="'+id+'"':"")+' title="'+esc(aide)+'" data-aide="'+esc(aide)+'">'+texte+'</button>';}
  var st=document.createElement("style");
  st.textContent="#lg_rgpd .lg_r{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}#lg_rgpd .lg_b{min-height:44px;padding:10px 16px;border:1px solid #14233c;border-radius:6px;background:#fff;color:#14233c;font:700 15px/1.2 system-ui,Arial,sans-serif;cursor:pointer;max-width:100%}#lg_rgpd .lg_p{background:#14233c;color:#fff}"+
    "#lg_rgpd textarea{display:block;box-sizing:border-box;width:100%;max-width:560px;min-height:72px;padding:10px;border:1px solid #c6ccd6;font:16px system-ui,Arial,sans-serif}#lg_rgpd .lg_d{border-top:1px solid #dfe3ea;padding:10px 0;overflow-wrap:anywhere}#lg_rgpd .lg_m{font-weight:700;margin:8px 0}#lg_rgpd [hidden]{display:none!important}";
  document.head.appendChild(st);
  var E=null,MSG="";
  function dessiner(){
    var h='<p>Le fichier contient ce qui porte votre adresse de connexion.</p><div class="lg_r">'+bouton("export","Télécharger mes données","Enregistre un fichier avec tout ce qui porte votre adresse",true)+bouton("demander","Demander l’effacement","Ouvre la demande d’effacement ; rien n’est effacé sans réponse")+'</div>'+
      '<div data-lgf hidden><p>Ce que la loi oblige à garder (comptabilité, registre des membres) reste jusqu’à son terme. Réponse sous un mois.</p><textarea maxlength="2000" placeholder="Précision (facultatif)" aria-label="Précision (facultatif)"></textarea><div class="lg_r">'+bouton("envoyer","Envoyer la demande","Enregistre votre demande d’effacement",true)+bouton("annuler","Annuler","Ferme sans rien envoyer")+'</div></div>'+
      '<p class="lg_m" role="status">'+esc(MSG)+'</p>'+(E.demandes||[]).map(function(x){return '<div class="lg_d">'+esc(TYPES[x.type]||x.type)+" demandé le "+d(x.cree_le)+" : "+esc(ETATS[x.statut]||x.statut)+(x.statut==="recue"||x.statut==="en_cours"?" (réponse avant le "+d(x.echeance)+")":"")+(x.reponse?"<br>"+esc(x.reponse):"")+'</div>';}).join("");
    if(E.gestion&&E.gestion.length)h+='<h3>Demandes à traiter ('+E.gestion.length+')</h3>'+E.gestion.map(function(x){return '<div class="lg_d" data-lgg="'+x.id+'"><b>'+esc(x.email)+'</b> · '+esc(TYPES[x.type]||x.type)+" · reçue le "+d(x.cree_le)+" · avant le "+d(x.echeance)+(x.message?"<br>"+esc(x.message):"")+
      '<textarea placeholder="Réponse à la personne" aria-label="Réponse à la personne"></textarea><div class="lg_r">'+bouton("faite","Marquer traitée","Clôt la demande avec votre réponse ; l’effacement lui-même se fait avant",true,x.id)+bouton("refusee","Refuser","Clôt la demande avec le motif écrit",false,x.id)+'</div></div>';}).join("");
    box.innerHTML=h;}
  function dire(t){MSG=t;var m=box.querySelector(".lg_m");if(m)m.textContent=t;}
  function charger(){return rpc("acrb_rgpd_etat").then(function(j){if(!j||j.ok!==true)return;E=j;dessiner();box.hidden=false;var c=box.closest("#c_mes");if(c)c.hidden=false;});}
  box.addEventListener("click",function(ev){var b=ev.target.closest("[data-lga]");if(!b)return;var a=b.getAttribute("data-lga"),f=box.querySelector("[data-lgf]");
    if(a==="demander"){f.hidden=false;return;}if(a==="annuler"){f.hidden=true;return;}
    b.disabled=true;var fin=function(){b.disabled=false;},rate=function(){b.disabled=false;dire("L’opération n’a pas abouti. Réessayez, ou écrivez à info@shoppingbrabant.be.");};
    if(a==="export")rpc("acrb_mes_donnees").then(function(j){var u=URL.createObjectURL(new Blob([JSON.stringify(j,null,2)],{type:"application/json"})),l=document.createElement("a");l.href=u;l.download="mes-donnees-acrb-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);dire("Fichier enregistré.");fin();},rate);
    else if(a==="envoyer")rpc("acrb_effacement_demander",{p_message:f.querySelector("textarea").value}).then(function(j){MSG=j.deja?"Une demande est déjà en cours, réponse avant le "+d(j.echeance)+".":"Demande enregistrée, réponse avant le "+d(j.echeance)+".";return charger();},rate);
    else{var z=b.closest("[data-lgg]"),rep=z.querySelector("textarea").value.trim();if(!rep){dire("Écrivez d’abord la réponse à la personne.");fin();return;}
      rpc("acrb_rgpd_repondre",{p_id:+b.getAttribute("data-id"),p_statut:a,p_reponse:rep}).then(function(){MSG="Demande close. Envoyez la réponse à la personne : la plateforme n’envoie rien.";return charger();},rate);}});
  // Le partenaire de parking (Interparking) n'a qu'un écran : aucune autre lecture n'est faite en son nom (ses droits s'exercent par courriel).
  function demarrer(){return rpc("acrb_mes_roles").then(function(r){if(Array.isArray(r)&&r.length&&r.every(function(x){return x==="partenaire_parking";}))return;return charger();});}
  var essais=0;(function attendre(){if(jeton())demarrer().catch(function(){});else if(++essais<90)setTimeout(attendre,2000);})();
})();
