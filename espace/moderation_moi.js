/* Côté commerçant (« Ma boutique » et « Ma fiche ») : une fiche en attente ou refusée le dit (modération, 23/12/2026).
   Lecture seule : acrb_moderation_moi(). Sans la fonction en base, rien ne s'affiche. build by Uxlab.ai */
(function(){
var SB="https://movoukcjirtjnqjgwndw.supabase.co",KEY="sb_publishable_jVXX4nAfC5F0wzj_FedaAQ_WhzzN_O6",TK="sb-movoukcjirtjnqjgwndw-auth-token";
var TXT={fr:{att:"En attente de validation par l'association",image:"nouvelle image",photo:"photo",article:"article",img2:"L'ancienne image reste en ligne en attendant.",att2:"Pas encore visible sur Shopping Brabant : publication après validation.",ko:"Refusée par l'association",ko2:"Motif : ",corr:"Après correction, une nouvelle vérification aura lieu.",apres:"Votre fiche paraîtra sur Shopping Brabant après validation par l'association."},
  nl:{att:"Wacht op goedkeuring door de vereniging",image:"nieuwe afbeelding",photo:"foto",article:"artikel",img2:"De oude afbeelding blijft intussen online.",att2:"Nog niet zichtbaar op Shopping Brabant; de fiche verschijnt zodra een beheerder ze heeft goedgekeurd.",ko:"Geweigerd door de vereniging",ko2:"Reden: ",corr:"Verbeter de fiche: ze wordt opnieuw nagekeken.",apres:"Uw fiche verschijnt op Shopping Brabant na goedkeuring door de vereniging."},
  en:{att:"Awaiting approval by the association",image:"new image",photo:"photo",article:"article",img2:"The previous image stays online meanwhile.",att2:"Not yet visible on Shopping Brabant; it will appear once an administrator has approved it.",ko:"Rejected by the association",ko2:"Reason: ",corr:"Correct your listing: it will be reviewed again.",apres:"Your listing will appear on Shopping Brabant once the association has approved it."}};
var L=[],t=null;
function T(){return TXT[String(document.documentElement.lang||"fr").slice(0,2)]||TXT.fr;}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function jeton(){try{var s=JSON.parse(localStorage.getItem(TK)||"null");if(s&&s.currentSession)s=s.currentSession;return s&&s.access_token&&(s.expires_at||0)*1000>Date.now()?s.access_token:null;}catch(e){return null;}}
function zone(){var z=document.getElementById("mod_moi");if(z)return z;
  /* « Ma boutique » : sous le bandeau de connexion, avant tout le reste ; « Ma fiche » : au-dessus de la fiche */
  var auth=document.getElementById("app")&&document.querySelector(".wrap .auth"),mf=document.getElementById("mf");if(!auth&&!mf)return null;
  z=document.createElement("div");z.id="mod_moi";z.setAttribute("role","status");if(auth)auth.parentNode.insertBefore(z,auth.nextSibling);else mf.parentNode.insertBefore(z,mf);return z;}
function rendre(){var z=zone();if(!z)return;var x=T();
  z.innerHTML=L.map(function(m){var ko=m.moderation==="refusee",quoi=m.type==="fiche"?"":" · "+x[m.type]+(m.libelle?" « "+m.libelle+" »":"");
    return '<div style="border:1px solid '+(ko?"#f0c4bd":"#f2dcb3")+';border-left:5px solid '+(ko?"#b23a2b":"#9a5b00")+';background:'+(ko?"#fdecea":"#fff8ec")+';color:#222;padding:12px 14px;margin:0 0 12px;overflow-wrap:anywhere;font:15px/1.45 \'Source Sans 3\',Arial,sans-serif;text-align:left">'+
    '<b style="display:block;font-size:16px">'+esc(m.enseigne+quoi)+' : '+esc(ko?x.ko:x.att)+'</b>'+esc(ko?x.ko2+String(m.motif||"").replace(/[.!?\s]*$/,"")+". "+x.corr:m.type==="image"?x.img2:x.att2)+'</div>';}).join("");}
function lire(n){var j=jeton();if(!j){if(n<20)setTimeout(function(){lire(n+1);},600);return;}
  F(SB+"/rest/v1/rpc/acrb_moderation_moi",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+j,"Content-Type":"application/json"},body:"{}"})
   .then(function(r){return r.ok?r.json():null;}).then(function(d){if(Array.isArray(d)){L=d;rendre();}}).catch(function(){});}
function plus_tard(){clearTimeout(t);t=setTimeout(function(){lire(0);},500);}
/* après chaque enregistrement (fiche, photo, retrait), l'état est relu */
var F=window.fetch.bind(window);
window.fetch=function(u,o){var p=F(u,o);if(/\/rpc\/acrb_(ma_fiche_maj|photo_ajouter|photo_maj|rectifier|mon_magasin|article_)/.test(String(u&&u.url||u)))p.then(plus_tard,function(){});return p;};
window.addEventListener("message",function(e){if(e.origin===location.origin&&e.data&&e.data.acrb==="fiche_enregistree")plus_tard();});
var d=document.getElementById("done");
if(d)new MutationObserver(function(){if(d.hidden||document.getElementById("mod_apres"))return;var p=document.createElement("p");p.id="mod_apres";p.style.fontWeight="700";p.textContent=T().apres;d.appendChild(p);}).observe(d,{attributes:true,attributeFilter:["hidden"]});
var lb=document.getElementById("langs");if(lb)lb.addEventListener("click",function(){setTimeout(rendre,0);});
lire(0);
})();
