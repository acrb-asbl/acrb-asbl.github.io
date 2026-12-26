/* Articles de la fiche d'un commerce (signalement 15 de Karim, 10/12/2026 : le gérant ou le responsable, avec la permission
   du patron, ajoute des articles au site quand il est connecté). Base : bce/articles.sql ; la base décide qui peut (acrb_peut_articles).
   - Le titulaire : ajoute, modifie, masque, retire ses articles ; coche « Peut ajouter des articles » pour chaque gérant ou responsable.
   - Un gérant ou responsable autorisé : la même liste pour ce commerce, sans la case des droits.
   - Les autres : la carte reste cachée.
   Expose window.ARTICLES = { afficher(carte, sb, magasin, {preparer}) }. */
(function(){
var URLP="https://movoukcjirtjnqjgwndw.supabase.co/storage/v1/object/public/acrb-photos/";
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function px(c){return c==null?"":(c/100).toFixed(2).replace(".",",")+" €";}
function cents(v){v=String(v||"").trim().replace(/\s/g,"").replace(",",".");if(!v)return null;if(!/^\d+(\.\d{1,2})?$/.test(v))return NaN;return Math.round(parseFloat(v)*100);}
function dt(s){if(!s)return "";var d=new Date(s);return isNaN(d)?"":d.toLocaleDateString("fr-BE");}
function uuid(){return (window.crypto&&crypto.randomUUID)?crypto.randomUUID():"a"+Date.now().toString(36)+Math.random().toString(36).slice(2,10);}
var CSS='.ar_l{display:grid;gap:10px;margin:10px 0}.ar_a{display:grid;grid-template-columns:72px minmax(0,1fr) auto;gap:12px;align-items:center;border:1px solid var(--line,#dfe3ea);padding:10px;background:#fff}'+
 '.ar_a .im{width:72px;height:72px;background:#eef0f4;overflow:hidden}.ar_a img{width:100%;height:100%;object-fit:cover;display:block}.ar_a b{display:block;overflow-wrap:anywhere}.ar_a .pr{font-weight:800}.ar_a .pr s{opacity:.6;font-weight:600;margin-left:6px}'+
 '.ar_a .mt{font-size:13px;color:var(--muted,#5f6675)}.ar_a .acts{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}.ar_a.cache{opacity:.6}'+
 '.ar_f{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr);gap:8px;margin:10px 0;padding:12px;border:1px solid var(--line,#dfe3ea);background:#f7f8fa}.ar_f label{display:grid;gap:4px;font-size:13.5px;font-weight:600;min-width:0}'+
 '.ar_f input,.ar_f textarea{min-width:0;width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;background:#fff}.ar_f .pl{grid-column:1/-1}.ar_f .ck{display:flex;gap:8px;align-items:center;font-weight:600}'+
 '.ar_f .ck input{width:20px;height:20px}.ar_f .bt{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;align-items:center}.ar_dr{margin-top:14px;border-top:1px solid var(--line,#dfe3ea);padding-top:10px}.ar_dr label{display:flex;gap:10px;align-items:center;padding:6px 0;font-size:15px}'+
 '.ar_dr input{width:20px;height:20px;flex:none}@media(max-width:640px){.ar_f{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.ar_f .nm{grid-column:1/-1}.ar_a{grid-template-columns:60px minmax(0,1fr)}.ar_a .im{width:60px;height:60px}.ar_a .acts{grid-column:1/-1;justify-content:flex-start}}';
function style(){if(document.getElementById("ar_css"))return;var s=document.createElement("style");s.id="ar_css";s.textContent=CSS;document.head.appendChild(s);}
var ETAT={};
function afficher(carte,sb,m,o){o=o||{};if(!carte)return;if(!m||!m.id||m.retire_le){carte.hidden=true;return;}style();var mid=String(m.id),tour=(ETAT.tour||0)+1;ETAT.tour=tour;
  sb.rpc("acrb_articles_mes",{p_magasin:mid}).then(function(x){if(ETAT.tour!==tour)return;if(x.error||!x.data||!x.data.peut){carte.hidden=true;return;}dessiner(carte,sb,m,x.data,o);},function(){carte.hidden=true;});}
function dessiner(carte,sb,m,d,o,msg,edit){var L=d.articles||[],mid=String(m.id);carte.hidden=false;
  var form=function(a){a=a||{};return '<form class="ar_f" id="ar_form" novalidate>'+(a.id?'<input type="hidden" name="id" value="'+esc(a.id)+'">':'')+
    '<label class="nm">Nom de l’article<input name="nom" maxlength="120" required value="'+esc(a.nom||"")+'" placeholder="Caftan brodé, babouches…" data-aide="Le nom tel qu’il apparaîtra sur la fiche du commerce."></label>'+
    '<label>Prix (€)<input name="prix" inputmode="decimal" value="'+esc(a.prix_cents==null?"":String(a.prix_cents/100).replace(".",","))+'" placeholder="129,00" data-aide="Prix de vente. Laissez vide pour « prix en magasin »."></label>'+
    '<label>Prix barré (€)<input name="barre" inputmode="decimal" value="'+esc(a.prix_barre_cents==null?"":String(a.prix_barre_cents/100).replace(".",","))+'" placeholder="facultatif" data-aide="L’ancien prix, plus élevé, affiché barré à côté du prix."></label>'+
    '<label class="pl">Description (facultatif)<textarea name="desc" rows="2" maxlength="600" data-aide="Quelques mots : matière, tailles, couleurs.">'+esc(a.description||"")+'</textarea></label>'+
    '<label class="pl">Photo'+(a.photo?' (laisser vide pour garder la photo actuelle)':'')+'<input name="photo" type="file" accept="image/*" data-aide="Une photo nette, à la lumière du jour ; elle est mise au carré sur fond blanc."></label>'+
    '<label class="ck"><input type="checkbox" name="dispo"'+(a.disponible===false?'':' checked')+'> Disponible</label><label class="ck"><input type="checkbox" name="vis"'+(a.visible===false?'':' checked')+'> Visible sur le site</label>'+
    '<div class="bt"><button class="btn" type="submit" data-aide="Enregistre l’article ; il apparaît aussitôt sur la fiche du commerce s’il est visible.">'+(a.id?"Enregistrer les changements":"Ajouter l’article")+'</button><button class="btn o" type="button" data-ar-annuler data-aide="Ferme le formulaire sans rien enregistrer.">Annuler</button><span class="msg" id="ar_fmsg" role="status" aria-live="polite"></span></div></form>';};
  var h='<h2>Articles de ma fiche</h2><p>Les articles que vous ajoutez ici apparaissent sur la fiche de <b>'+esc(m.enseigne||"ce commerce")+'</b> sur Shopping Brabant, avec leur photo et leur prix. '+(d.titulaire?'Vous pouvez autoriser votre gérant ou votre responsable à en ajouter.':'Votre patron vous a autorisé à les gérer pour ce commerce.')+'</p>'+
    (msg?'<p class="msg '+(msg[0]||"")+'" role="status">'+esc(msg[1])+'</p>':'')+
    (edit===undefined?'<div class="docs"><button class="btn" type="button" data-ar-neuf data-aide="Ouvre le formulaire d’un nouvel article.">Ajouter un article</button></div>':form(edit))+
    '<div class="ar_l">'+(L.length?L.map(function(a){return '<div class="ar_a'+(a.visible?'':' cache')+'"><div class="im">'+(a.photo?'<img src="'+esc(a.photo)+'" alt="'+esc(a.nom)+'" loading="lazy">':'')+'</div><div><b>'+esc(a.nom)+'</b><span class="pr">'+(a.prix_cents==null?'Prix en magasin':esc(px(a.prix_cents)))+(a.prix_barre_cents!=null?'<s>'+esc(px(a.prix_barre_cents))+'</s>':'')+'</span>'+
      '<div class="mt">'+(a.disponible?'':'Épuisé · ')+(a.visible?'Visible':'Masqué')+' · ajouté par '+esc(a.cree_par)+' le '+esc(dt(a.cree_le))+(a.maj_le?' · modifié par '+esc(a.maj_par)+' le '+esc(dt(a.maj_le)):'')+'</div></div>'+
      '<div class="acts"><button class="btn o" type="button" data-ar-mod="'+esc(a.id)+'" data-aide="Modifier le nom, le prix, la photo ou la disponibilité.">Modifier</button><button class="btn o" type="button" data-ar-ret="'+esc(a.id)+'" data-aide="Retire l’article de la fiche. Il reste dans l’historique.">Retirer</button></div></div>';}).join(""):'<p class="soon">Aucun article pour l’instant.</p>')+'</div>';
  if(d.titulaire){var P=d.personnes||[];h+='<div class="ar_dr"><h3>Qui peut ajouter des articles</h3>'+(P.length?P.map(function(p){return '<label data-aide="Cochez pour permettre à cette personne d’ajouter et de modifier les articles de ce commerce ; décochez pour retirer ce droit."><input type="checkbox" data-ar-dr="'+esc(p.email)+'"'+(p.autorise?' checked':'')+'> <span>'+esc(p.nom)+' <span class="soon" style="margin:0">('+esc(p.role)+', '+esc(p.email)+')</span></span></label>';}).join(""):'<p class="soon">Aucun gérant ni responsable pour ce commerce. Invitez votre gérant dans « Accès à ce commerce » : il apparaîtra ici.</p>')+'</div>';}
  carte.innerHTML=h;
  var rafr=function(ms){return sb.rpc("acrb_articles_mes",{p_magasin:mid}).then(function(x){if(x.data&&x.data.peut)dessiner(carte,sb,m,x.data,o,ms);else carte.hidden=true;});};
  var n=carte.querySelector("[data-ar-neuf]");if(n)n.onclick=function(){dessiner(carte,sb,m,d,o,null,{});var f=carte.querySelector("#ar_form input[name=nom]");if(f)f.focus();};
  carte.querySelectorAll("[data-ar-mod]").forEach(function(b){b.onclick=function(){var a=L.filter(function(z){return z.id===b.dataset.arMod;})[0];dessiner(carte,sb,m,d,o,null,a);var f=carte.querySelector("#ar_form");if(f)f.scrollIntoView({block:"center"});};});
  carte.querySelectorAll("[data-ar-ret]").forEach(function(b){b.onclick=function(){var a=L.filter(function(z){return z.id===b.dataset.arRet;})[0];if(!confirm("Retirer « "+(a&&a.nom||"cet article")+" » de la fiche ?"))return;b.disabled=true;
    sb.rpc("acrb_article_retirer",{p_magasin:mid,p_id:b.dataset.arRet}).then(function(x){if(x.error){b.disabled=false;alert("Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return;}rafr(["ok","✓ Article retiré de la fiche."]);});};});
  carte.querySelectorAll("[data-ar-dr]").forEach(function(c){c.onchange=function(){c.disabled=true;sb.rpc("acrb_articles_droit",{p_magasin:mid,p_email:c.dataset.arDr,p_accorder:c.checked}).then(function(x){if(x.error){c.checked=!c.checked;c.disabled=false;alert("Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));return;}
    rafr(["ok",c.checked?"✓ "+c.dataset.arDr+" peut maintenant ajouter des articles à ce commerce.":"✓ "+c.dataset.arDr+" ne peut plus ajouter d’articles à ce commerce."]);});};});
  var F=carte.querySelector("#ar_form");if(F){carte.querySelector("[data-ar-annuler]").onclick=function(){dessiner(carte,sb,m,d,o);};
    F.onsubmit=function(e){e.preventDefault();var ms=carte.querySelector("#ar_fmsg"),bt=F.querySelector("button[type=submit]"),nom=F.nom.value.trim(),p=cents(F.prix.value),b=cents(F.barre.value);
      var err=!nom?[F.nom,"Indiquez le nom de l’article."]:isNaN(p)?[F.prix,"Prix invalide : par exemple 129,00."]:isNaN(b)?[F.barre,"Prix barré invalide."]:(b!=null&&(p==null||b<=p))?[F.barre,"Le prix barré doit être plus élevé que le prix."]:null;
      if(err){ms.className="msg bad";ms.textContent=err[1];err[0].focus();return;}
      bt.disabled=true;ms.className="msg";ms.textContent="Enregistrement…";var ancien=edit&&edit.photo||null,fic=F.photo.files&&F.photo.files[0];
      var ph=fic?(o.preparer?o.preparer(fic):Promise.resolve({blob:fic})).then(function(r){var ch=mid+"/articles/"+uuid()+".jpg";ms.textContent="Envoi de la photo…";
          return sb.storage.from("acrb-photos").upload(ch,r.blob,{contentType:"image/jpeg",upsert:false}).then(function(u){if(u.error)throw new Error((self.ACRB_DS?ACRB_DS.h(u.error):u.error.message));return URLP+ch;});}):Promise.resolve(ancien);
      ph.then(function(url){return sb.rpc("acrb_article_enregistrer",{p_magasin:mid,p:{id:F.id?F.id.value:null,nom:nom,prix_cents:p==null?null:String(p),prix_barre_cents:b==null?null:String(b),description:F.desc.value,photo:url,disponible:F.dispo.checked,visible:F.vis.checked}});})
        .then(function(x){if(x.error)throw new Error((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));rafr(["ok","✓ « "+nom+" » enregistré"+(F.vis.checked?" : il apparaît sur la fiche du commerce.":", masqué sur le site.")]);})
        .catch(function(er){bt.disabled=false;ms.className="msg bad";ms.textContent="Non enregistré : "+(er&&(self.ACRB_DS?ACRB_DS.h(er):er.message)||er);});};}}
window.ARTICLES={afficher:afficher};
})();
