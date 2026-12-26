/* Gestion de l'ACRB : carte « Fiches à valider » (modération de la vitrine, 23/12/2026). Base : bce/moderation_vitrine.sql.
   Réservée aux rôles admin, fondateur et ca ; la base vérifie de son côté. build by Uxlab.ai */
(function(){
var PH="https://movoukcjirtjnqjgwndw.supabase.co/storage/v1/object/public/acrb-photos/",sb,box,L={},MSG="",MSGB=false;
var JOURS=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function img(c,base){if(!c)return "";if(/^https?:\/\//i.test(c))return c;return (base||"../shopping/")+String(c).replace(/^\/+/,"");}
function aide(t){return ' data-aide="'+esc(t)+'" title="'+esc(t)+'"';}
var CSS='#c_mod .md{border:1px solid var(--line,#dfe3ea);margin:0 0 16px;background:#fff}#c_mod .md-t{display:flex;flex-wrap:wrap;gap:6px 12px;justify-content:space-between;padding:10px 14px;background:#f7f8fa;border-bottom:1px solid var(--line,#dfe3ea);font-size:14px}'+
'#c_mod .md-st{font-weight:700;color:#9a5b00}#c_mod .md-st.ko{color:#b23a2b}#c_mod .md-motif{padding:8px 14px;background:#fdecea;color:#7c251a;font-size:14px;overflow-wrap:anywhere}'+
'#c_mod .md-ap{max-width:620px;margin:14px auto;border:1px solid var(--line,#dfe3ea);overflow:hidden;overflow-wrap:anywhere}#c_mod .md-hero{display:block;width:100%;height:220px;object-fit:cover;background:#14233c}'+
'#c_mod .md-hd{display:flex;gap:12px;align-items:center;padding:12px 14px}#c_mod .md-logo{width:64px;height:64px;object-fit:contain;border:1px solid var(--line,#dfe3ea);background:#fff;flex:none}#c_mod .md-hd h3{margin:0;font:800 22px/1.15 "Libre Franklin",Arial,sans-serif;color:#14233c}#c_mod .md-hd span{display:block;font-size:14px;color:#5f6675}'+
'#c_mod .md-b{padding:0 14px 12px;font-size:15px}#c_mod .md-b h4{margin:12px 0 4px;font:800 12px "Libre Franklin",Arial,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:#5f6675}#c_mod .md-b p{margin:0;white-space:pre-line}'+
'#c_mod .md-b a{display:inline-block;margin:0 12px 4px 0;color:#14233c}#c_mod .md-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px}#c_mod .md-gal figure{margin:0}#c_mod .md-gal img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block}#c_mod .md-gal figcaption{font-size:13px;color:#5f6675}'+
'#c_mod .md-el{display:flex;flex-wrap:wrap;gap:12px;padding:12px 14px;overflow-wrap:anywhere}#c_mod .md-el img{width:180px;max-width:100%;aspect-ratio:1/1;object-fit:cover;background:#f0f1f4}#c_mod .md-el div{flex:1 1 200px;min-width:0}#c_mod .md-el b,#c_mod .md-el span{display:block}#c_mod .md-el p{margin:6px 0 0}'+
'#c_mod .md-act{display:flex;flex-wrap:wrap;gap:8px;padding:12px 14px;border-top:1px solid var(--line,#dfe3ea)}#c_mod .md-act .btn{margin:0;min-height:44px}#c_mod .md-ref{flex:1 1 100%;display:grid;gap:8px}#c_mod .md-ref[hidden]{display:none}#c_mod .md-ref textarea{width:100%;min-height:80px;padding:9px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;box-sizing:border-box}#c_mod .md-msg{margin:0 0 12px;font-weight:700;color:#1f8a4c}#c_mod .md-msg.bad{color:#b23a2b}';
function bloc(t,h){return h?'<h4>'+t+'</h4>'+h:"";}
function txt(v){return v?'<p>'+esc(v)+'</p>':"";}
function horaires(f){var h=f.horaires_json;if(!h||typeof h!=="object")return "";return txt(JOURS.filter(function(j){return j in h;}).map(function(j){var d=h[j];return j+" : "+(d?((d.ouvre||d.ferme)?(d.ouvre||"?")+" – "+(d.ferme||"?"):"ouvert"):"fermé");}).concat(Object.keys(h).filter(function(k){return JOURS.indexOf(k)<0;}).map(function(k){return k+" : "+JSON.stringify(h[k]);})).join("\n"));}
function liens(f){var o=[];if(f.tel)o.push(esc("Tél. "+f.tel));if(f.email)o.push(esc(f.email));
  [["site_web","Site web"],["instagram","Instagram"],["facebook","Facebook"],["tiktok","TikTok"],["google_maps","Google Maps"]].forEach(function(k){var v=f[k[0]];if(!v)return;
    o.push(/^https?:\/\//i.test(v)?'<a href="'+esc(v)+'" target="_blank" rel="noopener nofollow ugc"'+aide("Ouvre ce lien dans un nouvel onglet, pour le vérifier avant de valider.")+'>'+esc(k[1]+" : "+v)+'</a>':esc(k[1]+" : "+v));});
  return o.length?'<p>'+o.join("<br>")+'</p>':"";}
function apercu(x){var f=x.fiche||{},ph=x.photos||[],hero=img(f.photo_url)||(ph[0]?img(ph[0].chemin,PH):"");
  var priere=f.priere_vendredi?"Fermé pendant la prière du vendredi : "+f.priere_vendredi+(f.priere_fermeture?" ("+f.priere_fermeture+" – "+(f.priere_reouverture||"?")+")":""):"";
  return '<div class="md-ap">'+(hero?'<img class="md-hero" src="'+esc(hero)+'" alt="Photo principale">':"")+
    '<div class="md-hd">'+(f.logo_url?'<img class="md-logo" src="'+esc(img(f.logo_url))+'" alt="Logo">':"")+'<div><h3>'+esc(f.enseigne||"(sans enseigne)")+'</h3><span>'+esc([f.categorie,((f.rue||"")+" "+(f.numero||"")).trim(),((f.code_postal||"")+" "+(f.commune||"")).trim()].filter(Boolean).join(" · "))+'</span>'+'</div></div>'+
    '<div class="md-b">'+bloc("Description",txt(f.description))+bloc("Articles",txt(f.articles))+bloc("Horaires",horaires(f)+txt(priere)+txt(f.fermetures_autres))+bloc("Depuis",f.masquer_depuis?"":txt(f.debut_activite))+
    bloc("Langues parlées",txt((f.langues||[]).join(", ")))+bloc("Contact",liens(f))+
    bloc("Nouveaux articles",(f=x.nouveaux_articles||[]).length?'<p>'+f.map(function(a){return esc(a.nom+(a.prix_cents!=null?" · "+(a.prix_cents/100).toFixed(2).replace(".",",")+" €":""));}).join("<br>")+'</p>':"")+bloc("Photos ("+ph.length+")",ph.length?'<div class="md-gal">'+ph.map(function(p){return '<figure><img loading="lazy" src="'+esc(img(p.chemin,PH))+'" alt="'+esc(p.legende||"Photo du commerce")+'"><figcaption>'+esc([p.legende,p.prix!=null?p.prix+" €":""].filter(Boolean).join(" · "))+'</figcaption></figure>';}).join("")+'</div>':"")+'</div></div>';}
function actions(ko,quoi){return '<div class="md-act"><button type="button" class="btn" data-v'+aide("Publie "+quoi+" sur Shopping Brabant.")+'>Valider</button>'+
    (ko?"":'<button type="button" class="btn d" data-r aria-expanded="false"'+aide("Ne publie pas. Un motif est demandé : le commerçant le lira dans « Ma boutique ».")+'>Refuser</button>')+
    '<div class="md-ref" hidden><label>Motif du refus, lu par le commerçant<textarea maxlength="500"></textarea></label><div><button type="button" class="btn" data-c'+aide("Enregistre le refus et le motif.")+'>Confirmer le refus</button> <button type="button" class="btn d" data-x'+aide("Ferme le motif sans rien changer.")+'>Annuler</button></div></div></div>';}
function tete(x,etat,droite){var ko=x.moderation==="refusee";return '<article class="md" data-id="'+esc(x.id)+'"><div class="md-t"><span class="md-st'+(ko?" ko":"")+'">'+esc(ko?"Refusé, caché":etat)+'</span><span>'+esc(droite)+'</span></div>'+(x.motif?'<div class="md-motif">Motif du refus : '+esc(x.motif)+'</div>':"");}
function carte(x){var ko=x.moderation==="refusee",c=x.contact||{};x.type="fiche";
  return tete(x,x.image_seule?"Nouvelle image à vérifier (l’ancienne reste en ligne)":"Nouveau commerce, pas encore visible",[c.nom,c.email].filter(Boolean).join(" · "))+apercu(x)+actions(ko,x.image_seule?"la nouvelle image":"ce commerce, avec ses photos et articles,")+'</article>';}
function element(x,type){x.type=type;var ko=x.moderation==="refusee",ph=type==="photo",src=img(ph?x.chemin:x.photo,PH),
    titre=ph?(x.legende||"Sans légende"):x.nom,prix=ph?(x.prix!=null?x.prix+" €":""):(x.prix_cents!=null?(x.prix_cents/100).toFixed(2).replace(".",",")+" €":"");
  return tete(x,ph?"Photo à vérifier":"Article à vérifier",x.enseigne||"")+'<div class="md-el">'+(src?'<img loading="lazy" src="'+esc(src)+'" alt="'+esc(titre)+'">':"")+'<div><b>'+esc(titre)+'</b>'+(prix?'<span>'+esc(prix)+'</span>':"")+(x.description?'<p>'+esc(x.description)+'</p>':"")+'</div></div>'+actions(ko,ph?"cette photo":"cet article")+'</article>';}
function tous(){return (L.fiches||[]).concat(L.photos||[],L.articles||[]);}
function rendre(){var h=(L.fiches||[]).map(carte).concat((L.photos||[]).map(function(x){return element(x,"photo");}),(L.articles||[]).map(function(x){return element(x,"article");})).join("");
  if(window.ESPNAV&&ESPNAV.badge)ESPNAV.badge("c_mod",tous().filter(function(x){return x.moderation==="a_verifier";}).length);
  box.innerHTML=(MSG?'<p class="md-msg'+(MSGB?" bad":"")+'" role="status">'+esc(MSG)+'</p>':"")+(h||'<p class="soon">Rien à vérifier. Tout ce qui doit paraître est en ligne.</p>');
  [].forEach.call(box.querySelectorAll(".md"),function(a){var x=tous().filter(function(y){return String(y.id)===a.dataset.id;})[0],z=a.querySelector(".md-ref"),r=a.querySelector("[data-r]");
    a.querySelector("[data-v]").onclick=function(){decider(a,x,"valider",null);};
    if(r)r.onclick=function(){z.hidden=false;r.setAttribute("aria-expanded","true");z.querySelector("textarea").focus();};
    a.querySelector("[data-x]").onclick=function(){z.hidden=true;if(r)r.setAttribute("aria-expanded","false");};
    a.querySelector("[data-c]").onclick=function(){var t=z.querySelector("textarea"),v=t.value.trim();if(!v){t.setCustomValidity("Indiquez le motif du refus.");t.reportValidity();t.focus();return;}decider(a,x,"refuser",v);};
    var ta=z.querySelector("textarea");ta.oninput=function(){ta.setCustomValidity("");};});}
function decider(a,x,d,motif){[].forEach.call(a.querySelectorAll("button"),function(b){b.disabled=true;});
  sb.rpc("acrb_moderer",{p_type:x.type,p_id:x.id,p_decision:d,p_motif:motif,p_empreinte:x.empreinte}).then(function(r){
    if(r.error){MSG=(self.ACRB_DS?ACRB_DS.h(r.error):r.error.message);MSGB=true;return charger();}
    var n=x.type==="fiche"?"« "+((x.fiche||{}).enseigne||"Le commerce")+" »":(x.type==="photo"?"La photo":"L’article")+" de « "+(x.enseigne||"")+" »";
    MSG=n+(d==="valider"?" : publication validée, en ligne.":" : refus enregistré.");MSGB=false;L=r.data||{};rendre();});}
function charger(){return sb.rpc("acrb_moderation_liste").then(function(r){if(r.error){box.innerHTML='<p class="md-msg bad">Liste illisible pour le moment : '+esc((self.ACRB_DS?ACRB_DS.h(r.error):r.error.message))+'</p>';return;}L=r.data||{};rendre();});}
var T=setInterval(function(){var R=window.MES_ROLES;if(!window.ACRB_SB||!R)return;clearInterval(T);
  if(!R.some(function(r){return r==="admin"||r==="fondateur"||r==="ca";}))return;
  var el=document.getElementById("c_mod");box=document.getElementById("mod_box");if(!el||!box)return;sb=window.ACRB_SB;
  var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);el.hidden=false;charger();},300);
})();
