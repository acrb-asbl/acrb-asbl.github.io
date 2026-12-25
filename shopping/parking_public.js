/* Badge « Parking offert » sur Shopping Brabant (demande 148) : seulement quand l'essai est allumé, sur les commerces qui
   participent (acrb_parking_publics). Aucune vente. Module absent ou éteint : rien ne change. */
(function(){
var SB="https://movoukcjirtjnqjgwndw.supabase.co",KEY="sb_publishable_jVXX4nAfC5F0wzj_FedaAQ_WhzzN_O6";
var T={fr:["Parking offert","dès {min} € d’achat"],nl:["Gratis parkeren","vanaf {min} € aankoop"],en:["Free parking","from €{min} spent"],de:["Gratis Parken","ab {min} € Einkauf"],
  es:["Aparcamiento gratis","desde {min} € de compra"],it:["Parcheggio offerto","da {min} € di spesa"],tr:["Ücretsiz otopark","{min} € alışverişte"],ar:["موقف سيارات مجاني","ابتداءً من {min} € مشتريات"]};
var D=null,U={},prevu=false;
function texte(){var l=String(document.documentElement.lang||"fr").slice(0,2),t=T[l]||T.fr;return "P · "+t[0]+" · "+t[1].replace("{min}",D.minimum);}
function badge(z,u){var b=z.querySelector(":scope > .pkbadge"),t=texte();if(!U[u])return;if(!b){b=document.createElement("span");b.className="pkbadge";z.appendChild(b);}if(b.textContent!==t)b.textContent=t;}
function poser(){prevu=false;
  document.querySelectorAll('a.vt[href^="#c-"]').forEach(function(a){badge(a,a.getAttribute("href").slice(3));});
  var m=/^#c-(\d+)/.exec(location.hash),f=m&&document.querySelector("article.fx");if(f){var h=f.querySelector("h1,h2");if(h&&U[m[1]]){var z=h.parentNode;badge(z,m[1]);}}}
function plus(){if(!prevu){prevu=true;setTimeout(poser,60);}}
fetch(SB+"/rest/v1/rpc/acrb_parking_publics",{method:"POST",headers:{"apikey":KEY,"Authorization":"Bearer "+KEY,"Content-Type":"application/json"},body:"{}"}).then(function(r){return r.ok?r.json():null;}).then(function(d){
  if(!d||d.actif!==true||!Array.isArray(d.ues)||!d.ues.length)return;D=d;d.ues.forEach(function(u){U[u]=1;});
  var s=document.createElement("style");s.textContent=".pkbadge{display:block;align-self:flex-start;width:fit-content;max-width:100%;margin:4px 0 0;padding:3px 8px;background:#14233c;color:#fff;font-size:12.5px;font-weight:700;line-height:1.35;border-radius:3px;white-space:normal}.fx .pkbadge{font-size:14px;margin:8px 0}";document.head.appendChild(s);
  new MutationObserver(plus).observe(document.body,{childList:true,subtree:true});window.addEventListener("hashchange",plus);poser();}).catch(function(){});
})();
