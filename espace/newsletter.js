/* Gestion de l'ACRB › Quartier › Newsletter (demande 84, Karim Elbazi, 02/12/2026).
   Les éditions et leur état (qui a validé quelle version), l'aperçu, les chiffres des inscrits (par origine et par commerce qui invite),
   les réglages (valideurs, jour, confirmations automatiques, concours, mot du mois) et le registre des tirages.
   Toutes les règles sont dans la base (bce/newsletter.sql) et la fonction Edge acrb-newsletter ; cet écran affiche et appelle.
   window.NEWSLETTER.init(sb, roles) */
(function(){
var sb=null,D=null,MSG="",OUV={};
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function dt(s){if(!s)return "";var x=new Date(s);if(isNaN(x))return "";var z=function(n){return ("0"+n).slice(-2);};return z(x.getDate())+"/"+z(x.getMonth()+1)+"/"+x.getFullYear()+" "+z(x.getHours())+"h"+z(x.getMinutes());}
var ST={brouillon:["Brouillon",""],en_validation:["À valider","warn"],a_corriger:["Correction en cours","warn"],validee:["Validée, envoi en cours","ok"],envoyee:["Envoyée","ok"],annulee:["Annulée","bad"]};
var SRC={shopping:"Shopping Brabant (annuaire)",fiche:"Fiche d’un commerce",acrb:"Site de l’association",quartier:"Quartier Nord",page:"Page de la newsletter",qr:"QR en vitrine ou au comptoir",invitation:"Invitation d’un commerçant",lettre:"Lien dans une lettre",ami:"Un ami a fait suivre",groupes:"Formulaire des groupes",espace_commercant:"Espace commerçant",courriel:"Pied des courriels de l’ACRB",site:"Autre page"};
var CSS='.nl_k{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:6px 0 14px}.nl_k div{border:1px solid var(--line);padding:10px 12px;background:#fff}.nl_k b{display:block;font:800 22px "Libre Franklin",Arial,sans-serif}.nl_k span{font-size:13px;color:var(--muted)}'+
  '.nl_b{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 14px;border:1px solid var(--navy);background:#fff;color:var(--navy);font:700 14px "Libre Franklin",Arial,sans-serif;cursor:pointer;text-decoration:none;max-width:100%;white-space:normal;text-align:center}.nl_b.p{background:var(--navy);color:#fff}.nl_b.r{color:var(--brick);border-color:var(--brick)}.nl_b:disabled{opacity:.55;cursor:default}'+
  '.nl_ed{border:1px solid var(--line);padding:12px 14px;margin:0 0 10px;background:#fff}.nl_ed h4{margin:0 0 4px;font:800 16px "Libre Franklin",Arial,sans-serif;overflow-wrap:anywhere}.nl_ed .st{margin-left:8px}.nl_v{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.nl_v span{border:1px solid var(--line);padding:4px 8px;font-size:13.5px}.nl_v span.d{background:#eef6f0;border-color:#a9d3b6}.nl_v span.c{background:#fffbea;border-color:#e3c766}'+
  '.nl_a{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.nl_n{font-size:13.5px;color:var(--muted);overflow-wrap:anywhere}.nl_ok{color:var(--green);font-weight:600}.nl_ko{color:var(--brick);font-weight:600}'+
  '.nl_f{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}.nl_f label{display:grid;gap:3px;font-size:13px;color:var(--muted);min-width:0}.nl_f input,.nl_f select,.nl_f textarea{min-height:44px;padding:9px 10px;border:1px solid #c6ccd6;font:15px "Source Sans 3",sans-serif;color:#222;background:#fff;min-width:0;max-width:100%}.nl_f textarea{min-height:90px}.nl_f .w{grid-column:1/-1}.nl_f .ck{display:flex;gap:8px;align-items:center;min-height:44px;color:#222;font-size:15px}.nl_f .ck input{min-height:0;width:20px;height:20px}'+
  '.nl_t{width:100%;border-collapse:collapse;font-size:14px}.nl_t th,.nl_t td{text-align:left;padding:7px 6px;border-bottom:1px solid var(--line);vertical-align:top}.nl_t td.n{text-align:right}.nl_s{overflow-x:auto}'+
  'iframe.nl_ap{width:100%;height:70vh;min-height:420px;border:1px solid var(--line);background:#fff;margin-top:8px}.nl_w{background:#fff6e5;border-left:3px solid #c98a00;padding:10px 12px;color:#6b4a00;font-size:14.5px;margin:8px 0}'+
  '@media(max-width:700px){.nl_f{grid-template-columns:1fr}.nl_a .nl_b{flex:1 1 100%}}';
function ligneV(i,v){return '<label>Valideur '+(i+1)+' : adresse e-mail<input type="email" name="ve'+i+'" value="'+esc(v.email||"")+'"></label><label>Valideur '+(i+1)+' : nom<input name="vn'+i+'" value="'+esc(v.nom||"")+'"></label>';}
function badge(n){if(window.ESPNAV&&ESPNAV.badge)ESPNAV.badge("c_nl",n);}
/* Pourquoi des inscrits ne sont pas confirmés, et le geste qui débloque (demande 143, lot 8). Rien ne part d'ici. */
function suivi(S,c,r,eds){var n=+c.a_confirmer||0,h="",essai=S.mode!=="reel";
  var muet=eds.filter(function(e){return e.statut==="en_validation"&&!(e.validations||[]).some(function(v){return v.apercu_envoye_le;});});
  if(!n&&!muet.length)return "";
  if(n){var l=[];
    if(+S.sans_courriel)l.push(S.sans_courriel+" sans courriel préparé : touchez « Préparer les confirmations des non-confirmés » plus bas");
    if(+S.en_file)l.push(S.en_file+" dont le courriel attend dans la file, pas encore parti");
    if(+S.sans_reponse)l.push(S.sans_reponse+" à qui le courriel est parti, sans clic de leur part");
    if(+S.echecs)l.push(S.echecs+" dont l’envoi a échoué");
    h+='<b>'+n+' inscription(s) sans confirmation : la lettre ne leur sera pas envoyée.</b><ul style="margin:6px 0;padding-left:20px">'+l.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ul>';}
  if(muet.length)h+='<p style="margin:6px 0"><b>L’aperçu de '+esc(muet.map(function(e){return e.mois_nom;}).join(", "))+' n’est parti à aucun valideur.</b></p>';
  var p=[];
  if(!S.expediteur)p.push("Aucun courriel ne peut partir : aucune adresse d’expéditeur n’est enregistrée (rubrique Envois).");
  if(essai&&!S.adresse_essai)p.push("Aucun courriel de la lettre ne peut partir : le mode est « essai » et aucune adresse de test n’est enregistrée (rubrique Envois, réglages).");
  else if(essai)p.push("Mode « essai » : rien ne part aux vraies personnes. Ne touchez pas le lien « Confirmer » d’un message d’essai : il confirmerait à la place de la personne.");
  if(n&&+S.en_file)p.push(essai?"Une fois le mode « réel » choisi, envoyez la file depuis la rubrique Envois.":r.confirmations_auto?"Les confirmations partent seules au prochain passage.":"La file attend un clic sur « Envoyer la file maintenant » (rubrique Envois).");
  h+=p.map(function(x){return '<p style="margin:6px 0">'+esc(x)+'</p>';}).join("");
  return '<div class="nl_w" id="nl_suivi" role="status">'+h+'<a class="nl_b" href="#/finances/factures" data-aide="Ouvre Finances › Factures, où se trouvent la file des courriels et ses réglages. Rien ne part sans votre confirmation.">Ouvrir les envois</a></div>';}
function charger(){sb.rpc("acrb_nl_gestion").then(function(x){var b=$("nl_box");if(!b)return;
  if(x.error){b.innerHTML='<p class="soon">'+(/acrb_nl_gestion/.test(x.error.message||"")||x.error.code==="PGRST202"?"Module pas encore installé dans la base (bce/newsletter.sql).":"Indisponible : "+esc(x.error.message))+'</p>';return;}
  D=x.data||{};dessiner();});}
/* cadrans de la lettre (signalement 9 du 05/12) : ouvrent Quartier › Inscrits aux nouvelles sur la bonne liste */
if(window.CADRANS)["inscrit","desinscrit","tous"].forEach(function(v){CADRANS.sur("nl_"+v,function(){location.hash="#/quartier/inscrits";var n=0,t=setInterval(function(){var s=document.getElementById("ab_vue");if(s||++n>40){clearInterval(t);if(s){s.value=v;s.onchange&&s.onchange();var l=document.getElementById("ab_list");if(l)CADRANS.vers(l);}}},100);});});
function dessiner(){var b=$("nl_box");if(!b||!D)return;var c=D.chiffres||{},r=D.reglage||{},eds=D.editions||[],h="";
  var aValider=eds.filter(function(e){return e.statut==="en_validation";}).length;badge(aValider);
  var nk=function(v,n,t,a){return '<div data-cadran="nl_'+v+'" data-cadran-aide="'+a+'"><b>'+n+'</b><span>'+t+'</span></div>';};
  h+='<div class="nl_k">'+nk("inscrit",+c.confirmes||0,"abonnés confirmés (reçoivent la lettre)","Ouvre la liste des personnes inscrites.")+nk("tous",+c.a_confirmer||0,"en attente de confirmation","Ouvre la liste complète des inscriptions.")+nk("tous",+c.ce_mois||0,"inscriptions ce mois","Ouvre la liste complète des inscriptions, les plus récentes d’abord.")+nk("desinscrit",+c.desinscrits||0,"désinscrits","Ouvre la liste des personnes désinscrites.")+'</div>';
  if(MSG)h+='<p class="'+(MSG.charAt(0)==="✓"?"nl_ok":"nl_ko")+'" role="status">'+esc(MSG)+'</p>';
  var S=D.suivi;
  if(S)h+=suivi(S,c,r,eds);
  else if(!r.confirmations_auto&&+D.confirmations_en_attente)h+='<div class="nl_w">'+D.confirmations_en_attente+' courriel(s) de confirmation attendent dans la file. Ils partent depuis la rubrique « Envois », ou tout seuls si un administrateur autorise l’envoi automatique dans les réglages ci-dessous (décision qui revient au fondateur).</div>';
  var o=D.offre_pub||{};h+='<p class="nl_n">Publicité dans la lettre : '+(o.actif&&o.prix&&o.prix["0"]!=null?'offre ouverte aux commerçants (Espaces sponsorisés, 3 annonceurs par édition).':'offre créée mais <b>inactive</b> : le prix est à fixer par le conseil d’administration (réglage « sponsoring_grille », offre « newsletter_1 »). Tant qu’elle n’a pas de prix, les commerçants ne la voient pas.')+'</p>';
  // éditions
  h+='<h3 style="margin:14px 0 8px;font:800 17px \'Libre Franklin\',Arial,sans-serif">Éditions</h3>';
  if(D.peut_regler)h+='<div class="nl_a" style="margin:0 0 10px"><button class="nl_b p" type="button" data-nl="composer" data-aide="Compose tout de suite l’édition du mois en cours à partir de la base (une seule par mois) ; l’aperçu part aux valideurs au battement suivant.">Composer l’édition du mois</button></div>';
  h+=eds.length?eds.map(function(e){var s=ST[e.statut]||[e.statut,""],vs=e.validations||[],ev=e.envois||{};
    return '<div class="nl_ed" data-ed="'+e.id+'"><h4>'+esc(e.mois_nom)+' · version '+e.version+'<span class="st '+s[1]+'">'+esc(s[0])+'</span></h4><div class="nl_n">'+esc(e.sujet||"")+' · composée le '+dt(e.compose_le)+(e.valide_le?' · validée le '+dt(e.valide_le):'')+(e.envoyee_le?' · envoyée le '+dt(e.envoyee_le)+' à '+(+e.nb_envoyes||0)+' abonné(s)':'')+(e.essai_envoye_le?' · échantillon d’essai envoyé le '+dt(e.essai_envoye_le):'')+'</div>'+
      '<div class="nl_v">'+(vs.length?vs.map(function(v){return '<span class="'+(v.decision==="valider"?"d":v.decision==="corriger"?"c":"")+'">'+esc(v.nom)+' : '+(v.decision==="valider"?"✓ validé":v.decision==="corriger"?"correction demandée":(v.apercu_envoye_le?"aperçu reçu"+(v.mode==="essai"?" (essai)":""):"aperçu à envoyer"))+'</span>';}).join(""):'<span>aperçu pas encore envoyé</span>')+'</div>'+
      (ev.envoye||ev.prevu||ev.echec?'<div class="nl_n">Envois : '+(+ev.envoye||0)+' partis, '+(+ev.prevu||0)+' en file, '+(+ev.echec||0)+' en échec, '+(+ev.annule||0)+' annulés (désinscrits entre-temps).</div>':'')+
      ((e.prompts||[]).length?'<details><summary class="nl_n" style="cursor:pointer;min-height:44px;display:flex;align-items:center">Consignes de correction ('+e.prompts.length+')</summary>'+e.prompts.map(function(p){return '<div class="nl_n">v'+esc(p.version)+' · '+esc(p.par)+' · '+dt(p.le)+' : « '+esc(p.prompt)+' »'+(p.traite?' ✓':'')+'</div>';}).join("")+'</details>':'')+
      '<div class="nl_a"><button class="nl_b" type="button" data-nl="voir" data-aide="Affiche la lettre telle que la reçoivent les abonnés (version française).">'+(OUV[e.id]?"Masquer l’aperçu":"Aperçu")+'</button>'+
      (D.peut_regler&&e.statut!=="envoyee"&&e.statut!=="annulee"?'<button class="nl_b r" type="button" data-nl="annuler" data-aide="Arrête cette édition : rien ne partira. Le motif est gardé au journal de l’édition.">Annuler l’édition</button>':'')+'</div>'+
      (OUV[e.id]?(e.apercu?'<iframe class="nl_ap" title="Aperçu" sandbox=""></iframe>':'<p class="nl_w">Aperçu pas encore fabriqué : il le sera au prochain battement de la fonction d’envoi.</p>'):'')+
      '<details><summary class="nl_n" style="cursor:pointer;min-height:44px;display:flex;align-items:center">Journal de l’édition</summary>'+(e.journal||[]).map(function(j){return '<div class="nl_n">'+dt(j.le)+' · '+esc(j.par||"")+' '+esc(j.quoi||"")+(j.erreur?' ('+esc(j.erreur)+')':'')+'</div>';}).join("")+'</details></div>';}).join(""):'<p class="soon">Aucune édition pour l’instant. La première est composée le '+esc(r.jour_envoi||1)+' du mois par la fonction d’envoi, ou tout de suite avec le bouton ci-dessus.</p>';
  // inscrits par origine et par commerce
  var ps=D.par_source||[],pp=D.par_parrain||[];
  h+='<h3 style="margin:16px 0 8px;font:800 17px \'Libre Franklin\',Arial,sans-serif">D’où viennent les inscrits</h3><div class="nl_s"><table class="nl_t"><tr><th>Origine</th><th class="n" style="text-align:right">Inscrits</th><th class="n" style="text-align:right">Confirmés</th></tr>'+(ps.length?ps.map(function(s){return '<tr><td>'+esc(SRC[s.source]||s.source)+'</td><td class="n">'+s.n+'</td><td class="n">'+s.confirmes+'</td></tr>';}).join(""):'<tr><td colspan="3">Aucun inscrit.</td></tr>')+'</table></div>';
  h+='<h3 style="margin:16px 0 8px;font:800 17px \'Libre Franklin\',Arial,sans-serif">Commerces qui invitent leurs clients</h3><div class="nl_s"><table class="nl_t"><tr><th>Commerce</th><th class="n" style="text-align:right">Inscrits</th><th class="n" style="text-align:right">Confirmés</th></tr>'+(pp.length?pp.map(function(s){return '<tr><td>'+esc(s.enseigne||("UE "+s.ue))+'</td><td class="n">'+s.n+'</td><td class="n">'+s.confirmes+'</td></tr>';}).join(""):'<tr><td colspan="3">Aucune inscription par invitation pour l’instant : chaque commerçant a son lien, son QR et son affichette dans son espace (onglet « Mes commerces »).</td></tr>')+'</table></div>';
  // actions de recrutement
  if(D.peut_regler){h+='<div class="nl_a" style="margin-top:12px">'+
    (+c.a_confirmer?'<button class="nl_b" type="button" data-nl="relancer" data-aide="Prépare un courriel de confirmation pour chaque inscrit qui n’a jamais confirmé (inscriptions d’avant la double inscription). Il attend dans la file.">Préparer les confirmations des non-confirmés</button>':'')+
    (+D.commercants_a_reprendre?'<button class="nl_b" type="button" data-nl="reprendre" data-aide="Inscrit les commerçants qui ont coché « Recevoir la lettre d’information » dans leur fiche ou leur espace ; chacun reçoit une demande de confirmation.">Reprendre '+D.commercants_a_reprendre+' commerçant(s) qui ont coché la lettre</button>':'')+'</div>';}
  // réglages
  var vs=(r.valideurs||[]).concat([{},{}]).slice(0,Math.max(2,(r.valideurs||[]).length)),cc=r.concours||{},ed=r.edito||{};
  h+='<h3 style="margin:18px 0 6px;font:800 17px \'Libre Franklin\',Arial,sans-serif">Réglages</h3>'+(D.peut_regler?'':'<p class="nl_n">Lecture seule : les réglages sont réservés au fondateur, au conseil et aux administrateurs.</p>')+
    '<form id="nl_reg" class="nl_f"><label class="ck w"><input type="checkbox" name="actif"'+(r.actif?" checked":"")+'> Composer chaque mois l’édition automatiquement</label>'+
    '<div class="w nl_f" id="nl_vals" style="margin:0">'+vs.map(function(v,i){return ligneV(i,v);}).join("")+'</div>'+
    '<label>Jour de composition (1 à 28)<input type="number" min="1" max="28" name="jour" value="'+esc(r.jour_envoi||1)+'"></label>'+
    '<label class="ck"><input type="checkbox" name="confauto"'+(r.confirmations_auto?" checked":"")+'> Envoyer seuls les courriels de confirmation d’inscription</label>'+
    '<p class="nl_n w">Il faut au moins deux valideurs ; tous doivent valider la même version pour que la lettre parte. Les valideurs changés valent pour la prochaine version.</p>'+
    '<label class="ck w"><input type="checkbox" name="cc_actif"'+(cc.actif?" checked":"")+'> Concours du mois (tirage parmi les nouveaux inscrits confirmés du mois)</label>'+
    '<label>Lot (ex. « un bon d’achat de 30 € »)<input name="cc_lot" maxlength="140" value="'+esc(cc.lot||"")+'"></label><label>Offert par (commerce volontaire)<input name="cc_nom" maxlength="80" value="'+esc(cc.offert_par_nom||"")+'"></label>'+
    '<label>N° d’unité d’établissement du commerce (facultatif)<input name="cc_ue" value="'+esc(cc.offert_par_ue||"")+'"></label><span></span>'+
    '<label class="w">Mot du mois en français (facultatif : sinon un texte sobre)<textarea name="ed_fr" maxlength="1200">'+esc(ed.fr||"")+'</textarea></label>'+
    '<label class="w">Woord van de maand in het Nederlands (optioneel)<textarea name="ed_nl" maxlength="1200">'+esc(ed.nl||"")+'</textarea></label>'+
    (D.peut_regler?'<div class="w nl_a"><button class="nl_b p" type="submit" data-aide="Enregistre les réglages de la newsletter ; le changement est daté et signé dans l’historique du réglage.">Enregistrer les réglages</button><button class="nl_b" type="button" data-nl="valideur" data-aide="Ajoute une ligne pour un valideur de plus.">Ajouter un valideur</button></div>':'')+'</form>';
  // concours
  var cs=D.concours||[];
  h+='<details style="margin-top:14px"><summary style="cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center">Registre des tirages ('+cs.length+')</summary><p class="nl_n">Public sur la page de la newsletter. Ordre = sha256(graine ‖ « : » ‖ identifiant) : chacun peut le recalculer. Le gagnant est annoncé dans l’édition suivante (prénom et initiale) ; son courriel attend dans la file d’envoi.</p>'+
    (cs.length?cs.map(function(t){return '<p class="nl_n">'+esc(t.mois)+' · '+esc(t.lot)+(t.offert_par?' (offert par '+esc(t.offert_par)+')':'')+' · '+esc(t.statut)+(t.gagnant?' · gagnant : '+esc(t.gagnant):'')+(t.candidats?' · '+t.candidats.length+' participant(s)':'')+'</p>';}).join(""):'<p class="nl_n">Aucun tirage.</p>')+'</details>';
  b.innerHTML=h;
  b.querySelectorAll(".nl_ed").forEach(function(el){var id=+el.getAttribute("data-ed"),e=eds.filter(function(x){return x.id===id;})[0];var fr=el.querySelector("iframe.nl_ap");if(fr&&e&&e.apercu)fr.srcdoc=e.apercu;});
  b.querySelectorAll("[data-nl]").forEach(function(k){k.onclick=function(){var a=k.getAttribute("data-nl"),el=k.closest(".nl_ed"),id=el?+el.getAttribute("data-ed"):null;
    if(a==="voir"){OUV[id]=!OUV[id];dessiner();return;}
    if(a==="valideur"){var bx=$("nl_vals"),n=bx.querySelectorAll("input[type=email]").length;bx.insertAdjacentHTML("beforeend",ligneV(n,{}));bx.querySelector('[name="ve'+n+'"]').focus();return;}
    if(a==="annuler"){var m=prompt("Motif de l’annulation (gardé au journal) :");if(!m||!m.trim())return;geste(k,sb.rpc("acrb_nl_annuler",{p_edition:id,p_motif:m.trim()}),"✓ Édition annulée.");return;}
    if(a==="composer"){geste(k,sb.rpc("acrb_nl_composer_maintenant",{p_mois:null}),"✓ Édition du mois composée : l’aperçu part aux valideurs au prochain battement de la fonction d’envoi.");return;}
    if(a==="relancer"){geste(k,sb.rpc("acrb_nl_relancer_confirmations"),function(n){return n?"✓ "+n+" courriel(s) de confirmation préparé(s) dans la file.":"✓ Rien de nouveau : chaque demande est déjà dans la file ou date de moins de 24 heures.";});return;}
    if(a==="reprendre"){geste(k,sb.rpc("acrb_nl_reprendre_commercants"),function(n){return "✓ "+n+" commerçant(s) inscrit(s), confirmation demandée.";});return;}};});
  var f=$("nl_reg");if(f)f.onsubmit=function(e){e.preventDefault();if(!D.peut_regler)return;var v=[];f.querySelectorAll("input[type=email]").forEach(function(i){var n=i.name.slice(2),em=i.value.trim();if(em)v.push({email:em,nom:(f.querySelector('[name="vn'+n+'"]')||{}).value||""});});
    var p={actif:f.actif.checked,confirmations_auto:f.confauto.checked,jour_envoi:+f.jour.value||1,valideurs:v,concours:{actif:f.cc_actif.checked,lot:f.cc_lot.value,offert_par_nom:f.cc_nom.value,offert_par_ue:f.cc_ue.value},edito:{fr:f.ed_fr.value,nl:f.ed_nl.value}};
    if(p.confirmations_auto&&!(D.reglage||{}).confirmations_auto&&!confirm("Autoriser l’envoi automatique des courriels de confirmation d’inscription ? (décision qui revient au fondateur)"))return;
    geste(f.querySelector("button[type=submit]"),sb.rpc("acrb_nl_regler",{p:p}),"✓ Réglages enregistrés.");};}
var ERR={deux_valideurs_au_moins:"Il faut au moins deux valideurs.",valideur_adresse_invalide:"Une adresse de valideur est invalide.",valideur_en_double:"Un valideur est inscrit deux fois.",jour_1_a_28:"Le jour doit aller de 1 à 28.",concours_lot_et_commerce_requis:"Pour le concours, indiquez le lot et le commerce qui l’offre.",reserve_administrateur:"Réservé au fondateur, au conseil et aux administrateurs.",annulation_impossible:"Cette édition ne peut plus être annulée.",motif_requis:"Indiquez le motif."};
function geste(btn,pr,ok){if(btn)btn.disabled=true;pr.then(function(x){if(btn)btn.disabled=false;if(x.error){MSG=ERR[(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message)]||("Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));dessiner();return;}MSG=typeof ok==="function"?ok(x.data):ok;charger();});}
window.NEWSLETTER={init:function(s,roles){sb=s;var b=$("nl_box");if(!b)return;if(!document.getElementById("nl_css")){var st=document.createElement("style");st.id="nl_css";st.textContent=CSS;document.head.appendChild(st);}charger();}};
})();
