/* « Calendrier et tâches » (demande 85) : les échéances qui reviennent, les illuminations, le matériel, les plans de secours.
   Droits et règles dans la base (bce/taches.sql, bce/taches_moteur.sql). Aucun courriel sans l'accord de la personne. */
(function(){
var box=null,sb=null,charge=false,D=null,msg="",ko=false,miennes=false,ouvert=null;
var ROLE={president:"Président",secretaire:"Secrétaire",tresorier:"Trésorier",responsable_materiel:"Responsable du matériel",responsable_illuminations:"Responsable des illuminations"};
var PREUVE={fichier:"Quel document le prouve ?",photo:"Quelle photo le prouve ? (lien ou nom du fichier)",lien:"Quel lien ou courrier le prouve ?",reunion:"Quelle réunion ou quel procès-verbal ?",constatee_systeme:"Comment l’avez-vous vérifié ?",aucune:"Remarque (facultatif)"};
var ES={pret:"Prêt",a_preparer:"À préparer",absent:"Aucun"};
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function dc(s){var p=String(s||"").slice(0,10).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:"";}
function btn(attr,txt,aide,cls){return '<button type="button" class="cl_g'+(cls?" "+cls:"")+'" '+attr+' data-aide="'+esc(aide)+'">'+esc(txt)+'</button>';}
function rpc(n,a){return sb.rpc(n,a||{}).then(function(x){if(x.error)throw new Error((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return x.data;});}
var CSS='#cal_box{display:grid;gap:10px;min-width:0}#cal_box>*{min-width:0}#cal_box h3{margin:8px 0 0;font:800 17px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}#cal_box .cl_g{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;font:700 14px "Libre Franklin",Arial,sans-serif;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);cursor:pointer;max-width:100%}#cal_box .cl_g.p{background:var(--navy,#14233c);color:#fff}.cl_a{display:flex;flex-wrap:wrap;gap:8px;align-items:center}'+
'#cal_box input,#cal_box select{min-height:44px;padding:8px 10px;border:1px solid #c6ccd6;font:16px "Source Sans 3",sans-serif;background:#fff;width:100%;max-width:100%;box-sizing:border-box}.cl_t{border:1px solid var(--line,#dfe3ea);border-left:4px solid var(--navy,#14233c);padding:10px 14px;display:grid;gap:6px;overflow-wrap:anywhere}.cl_t.tard{border-left-color:var(--brick,#b23a2b)}.cl_t.fait{border-left-color:var(--green,#1f8a4c);opacity:.8}.cl_t b{font:800 15.5px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}.cl_t small{color:var(--muted,#5f6675)}'+
'.cl_f{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px}.cl_f label{display:grid;gap:4px;font-size:14px;min-width:0;align-content:start}.cl_m{padding:10px 12px;border-left:4px solid var(--green,#1f8a4c);background:#f1f7f3}.cl_m.bad{border-left-color:var(--brick,#b23a2b);background:#faf0ee}#cal_box summary{cursor:pointer;font-weight:700;min-height:44px;padding:10px 0}';
function mois(d){return new Date(d+"T12:00:00").toLocaleDateString("fr-BE",{month:"long",year:"numeric"});}
function tache(t){
  var ouverte=t.etat==="a_faire"||t.etat==="en_cours",tard=ouverte&&t.echeance&&t.echeance<D.aujourdhui;
  var h='<div class="cl_t'+(tard?" tard":"")+(ouverte?"":" fait")+'"><b>'+esc(t.titre)+'</b><small>'+(t.echeance?(tard?"En retard depuis le ":"Pour le ")+dc(t.echeance):"Sans date")+' · '+esc(t.responsable||ROLE[t.role]||"responsable à désigner")+(t.reste_humain&&ouverte?' · À faire : '+esc(t.reste_humain):"")+'</small>';
  if(!ouverte)return h+'<small>Fait'+(t.faite_par?" par "+esc(t.faite_par):"")+(t.preuve&&t.preuve.ref?" · preuve : "+esc(t.preuve.ref):"")+'</small></div>';
  if(!D.peut_gerer)return h+'</div>';
  if(!ouvert||ouvert.id!==t.id)return h+'<div class="cl_a">'+btn('data-cl="ouvrir" data-g="faire" data-id="'+t.id+'"',"Fait","Marque la tâche comme faite, avec sa preuve.","p")+btn('data-cl="ouvrir" data-g="reporter" data-id="'+t.id+'"',"Reporter","Choisit une nouvelle date et dit pourquoi.")+btn('data-cl="ouvrir" data-g="passer" data-id="'+t.id+'"',"Passer la main","Confie la tâche à une autre personne.")+'</div></div>';
  var f=ouvert.g==="faire"?'<label>'+esc(PREUVE[t.preuve_exigee]||PREUVE.aucune)+'<input id="cl_v"></label>':ouvert.g==="reporter"?'<label>Nouvelle date<input id="cl_v" type="date" min="'+D.aujourdhui+'"></label><label>Pourquoi<input id="cl_w"></label>':'<label>Adresse électronique de la personne<input id="cl_v" type="email"></label>';
  return h+'<div class="cl_f">'+f+'</div><div class="cl_a">'+btn('data-cl="valider" data-id="'+t.id+'"',"Confirmer","Enregistre, à votre nom et à la date du jour.","p")+btn('data-cl="fermer"',"Annuler","Ferme sans rien changer.")+'</div></div>';
}
function reglages(){
  var h="";
  h+='<details id="cl_resp"'+(Object.keys(D.roles).length?"":" open")+'><summary data-aide="Qui reçoit les échéances de chaque fonction, et qui prend le relais.">Responsables et suppléants</summary>'+Object.keys(ROLE).map(function(k){var r=D.roles[k]||{};return '<div class="cl_f"><label>'+ROLE[k]+'<input type="email" data-role="'+k+'" data-q="titulaire" value="'+esc(r.titulaire||"")+'"'+(D.peut_regler?"":" disabled")+'></label><label>Suppléant<input type="email" data-role="'+k+'" data-q="suppleant" value="'+esc(r.suppleant||"")+'"'+(D.peut_regler?"":" disabled")+'></label></div>';}).join("")+(D.peut_regler?'<div class="cl_a">'+btn('data-cl="roles"',"Enregistrer les responsables","Les échéances suivent la fonction : changez ici la personne.")+'</div>':'')+'</details>';
  h+='<details id="cl_sec"><summary data-aide="Ce qui remplace chaque service ou personne indispensable en cas de panne.">Plans de secours ('+D.ressources.filter(function(r){return r.etat==="absent";}).length+' sans solution)</summary>'+D.ressources.map(function(r){return '<div class="cl_t'+(r.etat==="absent"?" tard":r.etat==="pret"?" fait":"")+'"><b>'+esc(r.nom)+'</b><small>Aujourd’hui : '+esc(r.principale||"non précisé")+'</small>'+(D.peut_gerer?'<div class="cl_f"><label>En secours<input data-sec="'+r.id+'" value="'+esc(r.secours||"")+'"></label><label>Situation<select data-etat="'+r.id+'">'+Object.keys(ES).map(function(k){return '<option value="'+k+'"'+(k===r.etat?" selected":"")+'>'+ES[k]+'</option>';}).join("")+'</select></label></div><div class="cl_a">'+btn('data-cl="secours" data-id="'+r.id+'"',"Enregistrer","Note le plan de secours de cette ligne.")+'</div>':'<small>Secours : '+esc(r.secours||"aucun")+'</small>')+'</div>';}).join("")+'</details>';
  return h;
}
function rendre(){
  if(!box||!D)return;var ouverts={};["cl_resp","cl_sec"].forEach(function(i){var e=$(i);if(e)ouverts[i]=e.open;});
  var h=msg?'<div class="cl_m'+(ko?" bad":"")+'" role="status">'+esc(msg)+'</div>':"";
  if(!D.actif){h+='<div class="cl_m">Le calendrier automatique est éteint. Une fois allumé, les échéances se créent seules, dix-huit mois à l’avance ; aucun message ne part sans l’accord de son destinataire.</div>'+(D.peut_activer?'<div class="cl_a">'+btn('data-cl="allumer"',"Allumer le calendrier","Crée les échéances et commence à les suivre. Peut être éteint à tout moment.","p")+'</div>':'<div class="cl_a"><small>Le conseil ou le fondateur peut l’allumer.</small></div>');}
  h+='<div class="cl_a">'+btn('data-cl="miennes"',miennes?"Voir toutes les tâches":"Voir les miennes","Filtre la liste sur les tâches à votre nom.")+(D.actif?btn('data-cl="actualiser"',"Actualiser","Recalcule les échéances et les constats du jour."):"")+
    btn('data-cl="accord"',D.accord?"Ne plus recevoir mes rappels":"Recevoir mes rappels par courriel",D.accord?"Retire votre accord : plus aucun rappel ne sera préparé pour vous.":"Votre accord, donné une fois : vos échéances vous sont rappelées par courriel.")+(D.actif&&D.peut_activer?btn('data-cl="eteindre"',"Éteindre","Arrête la création des échéances et les rappels ; rien n’est effacé."):"")+'</div>';
  var l=D.taches.filter(function(t){return !miennes||(t.responsable||"").toLowerCase()===D.moi;}),ouv=l.filter(function(t){return t.etat==="a_faire"||t.etat==="en_cours";}),faits=l.filter(function(t){return ouv.indexOf(t)<0;});
  var der="";ouv.forEach(function(t){var m=!t.echeance?"Sans date":t.echeance<D.aujourdhui?"En retard":mois(t.echeance);if(m!==der){der=m;h+='<h3>'+esc(m.charAt(0).toUpperCase()+m.slice(1))+'</h3>';}h+=tache(t);});
  if(!ouv.length)h+='<p class="soon">Aucune échéance ouverte'+(miennes?" à votre nom":"")+'.</p>';
  if(faits.length)h+='<details><summary data-aide="Les tâches closes ces soixante derniers jours.">Faites récemment ('+faits.length+')</summary>'+faits.map(tache).join("")+'</details>';
  box.innerHTML=h+reglages();Object.keys(ouverts).forEach(function(i){var e=$(i);if(e)e.open=ouverts[i];});
}
function recharger(){return rpc("acrb_calendrier").then(function(d){if(!d||!d.taches)throw new Error("indisponible");D=d;rendre();});}
function faire(p,ok){p.then(function(){msg=ok;ko=false;ouvert=null;return recharger();}).catch(function(e){msg=(self.ACRB_DS?ACRB_DS.h(e):e.message);ko=true;var v=$("cl_v"),w=$("cl_w"),a=v&&v.value,b=w&&w.value;rendre();if($("cl_v"))$("cl_v").value=a;if($("cl_w"))$("cl_w").value=b;});}
function clic(e){
  var b=e.target.closest("[data-cl]");if(!b||!D)return;var k=b.getAttribute("data-cl"),id=+b.getAttribute("data-id");
  if(k==="ouvrir"){ouvert={id:id,g:b.getAttribute("data-g")};msg="";rendre();if($("cl_v"))$("cl_v").focus();}
  else if(k==="fermer"){ouvert=null;rendre();}
  else if(k==="miennes"){miennes=!miennes;rendre();}
  else if(k==="valider"){var v=$("cl_v").value;
    if(ouvert.g==="faire")faire(rpc("acrb_tache_faire",{p_id:id,p_preuve:{ref:v}}),"Tâche close.");
    else if(ouvert.g==="reporter")faire(rpc("acrb_tache_reporter",{p_id:id,p_date:v||null,p_motif:$("cl_w").value}),"Tâche reportée.");
    else faire(rpc("acrb_tache_passer",{p_id:id,p_responsable:v}),"Tâche confiée.");}
  else if(k==="allumer")faire(rpc("acrb_taches_activer",{p_actif:true}).then(function(){return rpc("acrb_taches_passer_maintenant");}),"Calendrier allumé.");
  else if(k==="eteindre")faire(rpc("acrb_taches_activer",{p_actif:false}),"Calendrier éteint.");
  else if(k==="actualiser")faire(rpc("acrb_taches_passer_maintenant"),"Échéances à jour.");
  else if(k==="accord")faire(rpc("acrb_taches_accord",{p_actif:!D.accord}),D.accord?"Accord retiré.":"Accord enregistré.");
  else if(k==="roles"){var o={};box.querySelectorAll("[data-role]").forEach(function(i){var r=i.getAttribute("data-role");o[r]=o[r]||{};o[r][i.getAttribute("data-q")]=i.value;});faire(rpc("acrb_taches_roles_maj",{p_roles:o}),"Responsables enregistrés.");}
  else if(k==="secours"){faire(rpc("acrb_ressource_maj",{p_id:id,p_data:{secours:box.querySelector('[data-sec="'+id+'"]').value,etat:box.querySelector('[data-etat="'+id+'"]').value}}),"Plan de secours noté.");}
}
function sync(){
  var c=$("c_cal"),grid=$("grid");if(!c||!grid)return;
  var ro=window.MES_ROLES||[],voit=!grid.hidden&&!!window.ACRB_SB&&["admin","ca","tresorier","benevole_admin"].some(function(r){return ro.indexOf(r)>=0;});
  if(!voit){if(!c.hidden)c.hidden=true;if(charge){charge=false;D=null;msg="";box.innerHTML="";}return;}
  if(c.hidden)c.hidden=false;
  if(!charge&&/\/calendrier/.test(location.hash)){charge=true;sb=window.ACRB_SB;box.innerHTML='<p class="soon">Chargement…</p>';recharger().then(function(){if(D.actif)return rpc("acrb_taches_passer_maintenant").then(recharger);}).catch(function(){box.innerHTML='<p class="soon">Le calendrier n’est pas encore disponible.</p>';});}
}
function init(){box=$("cal_box");if(!box)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);box.addEventListener("click",clic);window.addEventListener("hashchange",sync);sync();setInterval(sync,600);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
