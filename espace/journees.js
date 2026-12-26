/* Journées commerçantes et groupes de visiteurs, dans Gestion de l'ACRB (demandes 58 et 59, 27/11/2026).
   « Journée commerçante », jamais « braderie ». Les dates restent « à confirmer par la commune » tant que le conseil n'a pas
   touché « Confirmée par la commune » : ce geste active le visuel de l'annuaire 15 jours avant et prépare un courriel par
   groupe ayant donné son accord dans la file des courriels ; rien ne part sans le clic « Envoyer » de la file (Association › Envois).
   Expose window.JOURNEES = { init(sb) }. Fonctions : acrb_journees_liste, acrb_journee_confirmer, acrb_groupe_inscrire, acrb_groupe_suivre (suivi terrain,
   bce/groupes_suivi.sql), acrb_departs_liste (départs en autocar et liens d'organisation, bce/departs.sql). */
(function(){
var sb,D=null,DP=null,filtre=false,ouvert=0;
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var J=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"],M=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
function long(d){var x=new Date(String(d).slice(0,10)+"T12:00:00");return J[x.getDay()]+" "+x.getDate()+(x.getDate()===1?"er":"")+" "+M[x.getMonth()]+" "+x.getFullYear();}
function fd(d){if(!d)return "";var p=String(d).slice(0,10).split("-");return p[2]+"/"+p[1]+"/"+p[0];}
function moins(d,n){var x=new Date(String(d).slice(0,10)+"T12:00:00");x.setDate(x.getDate()-n);return x.toISOString().slice(0,10);}
function jours(d){return Math.round((new Date(String(d).slice(0,10)+"T12:00:00")-new Date(new Date().toISOString().slice(0,10)+"T12:00:00"))/864e5);}
var TYPES={association:"Association",autocariste:"Autocariste",agence:"Agence de voyage",commerce:"Commerce",autre:"Autre"};
var CSS='.jc_l{display:grid;gap:10px;margin:12px 0}.jc_r{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;border:1px solid #d8dde6;background:#fff;padding:14px}.jc_r b{font-size:17px}.jc_r .s{display:inline-block;padding:2px 8px;font-size:13px;font-weight:600;margin-left:8px}.jc_r .s.w{background:#fff4dc;color:#7a5200}.jc_r .s.ok{background:#e6f3ea;color:#1f6b3a}.jc_r p{margin:4px 0 0;font-size:14px;color:#4a5363}@media(max-width:640px){.jc_r{grid-template-columns:1fr}.jc_r .s{margin:6px 0 0}.jc_r .btn{width:100%}}'+
 '.jc_ok{background:#eef5ee;border:1px solid #9cc29c;color:#1f4d2b;padding:12px;font-size:15px;margin:8px 0}.jc_ko{background:#fbeaea;border:1px solid #d9a0a0;color:#7d241a;padding:12px;font-size:15px;font-weight:600;margin:8px 0}'+
 '.jc_g{border:1px solid #d8dde6;background:#fff;padding:12px;margin:10px 0;min-width:0;overflow-wrap:anywhere}.jc_g p{margin:4px 0 0;font-size:14px;color:#4a5363}.jc_g summary{cursor:pointer;min-height:32px;padding:6px 0}.jc_p{display:inline-block;padding:2px 8px;margin-left:8px;font-size:13px;font-weight:700;background:#eef0f4;color:#3b4150}.jc_p.w{background:#fff4dc;color:#6d4900}.jc_p.ok{background:#e6f3ea;color:#1f6b3a}.jc_p.ko{background:#fbeaea;color:#7d241a}.jc_rg{display:inline-block;min-width:24px;text-align:center;background:#14233c;color:#fff;font-size:13px}.jc_b{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.jc_b .btn,.jc_z .btn{margin:0;min-height:40px;cursor:pointer}.jc_z{margin-top:8px}.jc_z textarea{width:100%;font:14px inherit}.jc_s{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-top:12px;border-top:1px solid #e6e9ef;padding-top:12px}.jc_s label{display:grid;gap:3px;font-size:13.5px;color:#4a5363;min-width:0;align-content:start}.jc_s input,.jc_s select{padding:9px 10px;border:1px solid #c6ccd6;font:15px inherit;background:#fff;width:100%;min-width:0;min-height:42px}.jc_s label.jc_c{display:flex;gap:8px;align-items:center;min-height:32px}.jc_s label.jc_c input{width:32px;height:32px;min-height:32px;flex:none;margin:0}.jc_s fieldset{border:1px solid #e6e9ef;margin:0;min-width:0}.jc_s .l{grid-column:1/-1}.jc_s .btn{margin:0}.jc_t{width:100%;border-collapse:collapse;font-size:14px}.jc_t th,.jc_t td{border-bottom:1px solid #e6e9ef;padding:8px 6px;text-align:left;vertical-align:top}.jc_f{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:10px}.jc_f input,.jc_f select{padding:9px 10px;border:1px solid #c6ccd6;font:15px inherit;background:#fff}';
function style(){if($("jc_css"))return;var s=document.createElement("style");s.id="jc_css";s.textContent=CSS;document.head.appendChild(s);}
function charger(){return sb.rpc("acrb_journees_liste").then(function(x){if(x.error){["jc_box","gr_box"].forEach(function(i){if($(i))$(i).innerHTML='<div class="jc_ko" role="alert">'+esc((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message))+'</div>';});return;}D=x.data||{};journees();groupes();
  // réservé aux administrateurs, fondateur et conseil : sans ce droit (ou sans la fonction), ni lien, ni suivi, ni passagers
  return sb.rpc("acrb_departs_liste").then(function(y){DP=!y.error&&y.data&&y.data.departs?y.data:null;if(DP)groupes();},function(){DP=null;});});}
function journees(){var z=$("jc_box");if(!z)return;var L=(D.journees||[]).filter(function(j){return j.statut!=="annulee";}),att=D.alertes_en_attente||0,ng=(D.groupes||[]).filter(function(g){return g.statut==="actif"&&g.email&&g.consent;}).length;
  z.innerHTML='<div class="jc_l">'+L.map(function(j){var n=jours(j.jour),ok=j.statut==="confirmee";
    return '<div class="jc_r"><div><b>'+esc(long(j.jour))+'</b><span class="s '+(ok?'ok':'w')+'">'+(ok?'Confirmée par la commune le '+fd(j.confirmee_le):'À confirmer par la commune')+'</span>'+
      '<p>'+(n>0?'Dans '+n+' jours · ':'')+'Visuel de l’annuaire du '+fd(moins(j.jour,15))+' au '+fd(j.jour)+(ok?' (activé)':' (en aperçu seulement : <a href="https://acrb-asbl.github.io/shopping/?saison=braderie" target="_blank" rel="noopener" data-aide="Ouvre l’annuaire avec le visuel de la journée commerçante, en aperçu : le public ne le voit pas encore">voir</a>)')+'</p>'+
      '<p>Source : '+esc(j.source||"")+(j.decision?' · '+esc(j.decision):'')+'</p></div>'+
      (ok?'':'<div><button class="btn" type="button" data-cf="'+j.id+'" data-aide="La commune a confirmé cette date : active le visuel et prépare l’alerte aux groupes inscrits">Confirmée par la commune</button></div>')+'</div>';}).join("")+'</div>'+
    '<p>'+(ng?ng+' groupe'+(ng>1?'s ayant donné leur accord recevront':' ayant donné son accord recevra')+' l’alerte à la confirmation.':'Aucun groupe avec accord et e-mail pour l’instant : l’alerte ne partira que vers les groupes ayant donné leur accord.')+(att?' <b>'+att+' courriel'+(att>1?'s':'')+' prêt'+(att>1?'s':'')+' dans la file</b> : ils partent au clic « Envoyer la file maintenant » (Association › Paramètres et envois).':'')+'</p><div id="jc_msg" aria-live="polite"></div>';
  z.querySelectorAll("button[data-cf]").forEach(function(b){b.onclick=function(){var m=$("jc_msg");if(b.dataset.sur!=="1"){b.dataset.sur="1";b.textContent="Toucher encore pour confirmer";b.dataset.aide="Second toucher : la date devient publique sur l’annuaire 15 jours avant";return;}
    b.disabled=true;b.textContent="…";sb.rpc("acrb_journee_confirmer",{p_id:+b.dataset.cf}).then(function(y){if(y.error){b.disabled=false;b.textContent="Confirmée par la commune";b.dataset.sur="";m.innerHTML='<div class="jc_ko" role="alert">'+esc((self.ACRB_DS?ACRB_DS.h(y.error):y.error.message))+'</div>';m.scrollIntoView({block:"center"});return;}
      m.innerHTML='<div class="jc_ok" role="status">✓ Date confirmée. Visuel de l’annuaire activé 15 jours avant ; '+y.data.courriels_prepares+' courriel(s) prêt(s) dans la file, à envoyer d’un clic.</div>';m.scrollIntoView({block:"center"});setTimeout(charger,2500);});};});}
/* Suivi terrain des groupes : chaque geste est une entrée du journal ; les messages partent du téléphone de la personne. */
function auj(){return new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Brussels"});}
function plus(n){var x=new Date(auj()+"T12:00:00");x.setDate(x.getDate()+n);return x.toISOString().slice(0,10);}
var INDIC=[[/^(be|belg)/i,"32"],[/^(fr)/i,"33"],[/^(nl|pays.?bas|neder|holl)/i,"31"],[/^(de|allem|duits|germ)/i,"49"],[/^(lu)/i,"352"]];
/* Numéro au format wa.me : chiffres avec indicatif, sans + ni espaces. Un numéro national sans pays connu n'est jamais deviné. */
function numero(g){var t=String(g.telephone||"").replace(/\(0\)/g,"").trim(),n=t.replace(/\D/g,"");if(!n)return "";
  if(t.charAt(0)!=="+"){if(n.indexOf("00")===0)n=n.slice(2);
    else if(n.charAt(0)==="0"){var p=String(g.pays||"").trim(),c="";INDIC.forEach(function(x){if(!c&&x[0].test(p))c=x[1];});if(!c&&!p&&/^04\d{8}$/.test(n))c="32";if(!c)return "";n=c+n.slice(1);}}
  return n.length>=8&&n.length<=15?n:"";}
function langue(g){return (g.fiche&&g.fiche.langue)||g.langue||"fr";}
function suivant(g){return g.consent?"message2":g.contacte_le?"relance":"message1";}
function prenom(g){return String(g.contact||"").replace(/^(m|mr|mme|mlle|monsieur|madame|dhr|mevr|meneer|mevrouw)\.?\s+/i,"").trim().split(/\s+/)[0]||g.organisation;}
/* le lien personnel unique du contact : il répond et s'inscrit lui-même */
function lienGroupe(g){return location.origin+"/groupe.html?g="+DP.liens[g.id];}
function message(g){var nom=prenom(g),nl=langue(g)==="nl";
  if(g.consent){var o=location.origin+"/organiser.html?g="+DP.liens[g.id];
    return nl?"Dag "+nom+", bedankt voor uw inschrijving. Met deze persoonlijke link kunt u een autocarreis naar de Brabantstraat organiseren: "+o
      :"Bonjour "+nom+", merci pour votre inscription. Voici votre lien personnel pour organiser un départ en autocar vers la rue de Brabant : "+o;}
  return nl?"Dag "+nom+", met Karim, van de vereniging van handelaars van de Brabantstraat in Brussel. We bereiden voor 2027 bezoeken van groepen per autocar voor (onthaal, maaltijdbon, gedeelde busprijs). Hebt u een minuutje om ons uw wensen te laten weten en u in te schrijven? "+lienGroupe(g)+" . Bedankt!"
    :"Bonjour "+nom+", c'est Karim, de l'association des commerçants de la rue de Brabant à Bruxelles. Nous préparons la venue de groupes en autocar pour 2027 (accueil, bon repas, prix du car partagé). Une minute pour nous dire vos souhaits et vous inscrire ? "+lienGroupe(g)+" . Merci !";}
function aRelancer(g){return g.statut==="actif"&&!!g.prochaine_relance&&g.prochaine_relance<=auj();}
function etat(g){if(g.statut!=="actif")return ["ko","Désabonné"];if(aRelancer(g))return ["w","À relancer"];if(g.dernier_geste==="sommeil")return ["","En sommeil"];if(g.consent)return ["ok","Accord donné"];
  if(g.dernier_geste==="reponse")return ["ok","A répondu"];if(g.contacte_le)return ["","Contacté le "+fd(g.contacte_le)];return ["","À contacter"];}
function choix(n,l,o,aide){return '<label>'+l+'<select name="'+n+'" data-aide="'+aide+'">'+o.map(function(v){return '<option value="'+v[0]+'">'+v[1]+'</option>';}).join("")+'</select></label>';}
function champ(n,l,v,t,aide){return '<label>'+l+'<input name="'+n+'" type="'+(t||"text")+'" value="'+esc(v||"")+'" data-aide="'+aide+'"></label>';}
var BESOINS={repas:"repas",stationnement:"stationnement du car",guide:"guide",priere:"lieu de prière",toilettes:"toilettes"},JOURS={samedi:"samedi",lundi:"lundi",journee:"journée commerçante"};
function besoins(f){return [Array.isArray(f.besoins)?f.besoins.map(function(x){return BESOINS[x]||x;}).join(", "):f.besoins,f.besoins_libre].filter(Boolean).join(" ; ");}
function formulaire(g){var f=g.fiche||{},d=f.dates||[];
  return '<form class="jc_s" data-f="'+g.id+'" novalidate>'+
    choix("quoi","Échange",[["reponse","Réponse reçue"],["appel","Appel"],["relance","Relance faite"],["sommeil","Mise en sommeil"]],"Ce qui vient de se passer avec ce groupe")+
    choix("canal","Par",[["whatsapp","WhatsApp"],["appel","Téléphone"],["email","E-mail"],["visite","Visite"]],"Comment l’échange a eu lieu")+
    choix("resultat","Résultat",[["interesse","Intéressé"],["a_rappeler","À rappeler"],["sans_reponse","Pas de réponse"],["non","Pas intéressé"],["stop","STOP : ne plus contacter"]],"STOP désabonne le groupe : plus aucun message")+
    champ("prochaine_relance","Prochaine relance","","date","Date à laquelle ce groupe doit réapparaître dans « à relancer »")+
    champ("ville_depart","Ville de départ",f.ville_depart||g.ville,"","D’où partirait le car")+
    champ("taille","Taille du groupe",f.taille||g.taille_groupe,"number","Nombre de personnes prévu")+
    '<fieldset><legend>Dates préférées</legend>'+[["samedi","Samedi"],["lundi","Lundi"],["journee","Journée commerçante"]].map(function(x){return '<label class="jc_c"><input type="checkbox" name="dates" value="'+x[0]+'"'+(d.indexOf(x[0])>=0?' checked':'')+' data-aide="Coche les jours qui conviennent au groupe">'+x[1]+'</label>';}).join("")+'</fieldset>'+
    champ("autocariste","Autocariste annoncé",f.autocariste,"","L’autocariste cité par le groupe")+
    champ("prix_car","Prix total du car annoncé (€)",f.prix_car,"","Le prix tel qu’annoncé par le groupe")+
    champ("besoins","Besoins sur place",besoins(f),"","Stationnement, repas, guide, prière, accessibilité…")+
    champ("decideur","Qui décide",f.decideur,"","La personne qui prend la décision")+
    choix("langue","Langue",langue(g)==="nl"?[["nl","Néerlandais"],["fr","Français"]]:[["fr","Français"],["nl","Néerlandais"]],"Langue des messages préparés")+
    champ("rang","Priorité (1 = en premier)",g.rang,"number","Ordre de la liste")+
    '<label class="l">Note<input name="note" data-aide="Remarque libre"></label>'+
    (g.consent?'<p class="l">✓ Accord RGPD déjà enregistré.</p>':'<label class="jc_c l"><input type="checkbox" name="accord" data-aide="Cochez seulement si la personne a dit oui à recevoir les dates et propositions">Accord RGPD : la personne a dit oui (à la date ci-contre, par le canal choisi)</label>'+champ("accord_le","Date de l’accord",auj(),"date","Jour où la personne a donné son accord"))+
    '<div class="l"><button class="btn" type="submit" data-aide="Enregistre au journal du groupe">Enregistrer la réponse</button></div><div class="l jc_fm" aria-live="polite"></div></form>';}
function ligne(g){var e=etat(g),n=numero(g),f=g.fiche||{},ok=g.statut==="actif";
  return '<article class="jc_g" data-g="'+g.id+'"><div class="jc_gh"><div><b>'+(g.rang?'<span class="jc_rg">'+g.rang+'</span> ':'')+esc(g.organisation)+'</b><span class="jc_p '+e[0]+'">'+esc(e[1])+'</span>'+
    '<p>'+esc([TYPES[g.type]||g.type,g.pays,g.ville].filter(Boolean).join(" · "))+(g.taille_groupe?' · '+esc(g.taille_groupe)+' pers.':'')+'</p>'+
    '<p>'+esc([g.contact,g.telephone,g.email].filter(Boolean).join(" · "))+'</p>'+
    (g.interets&&g.interets.length?'<p>'+esc(g.interets.join(", "))+'</p>':'')+(g.message?'<p><i>'+esc(g.message)+'</i></p>':'')+
    (g.derniere_reponse||g.prochaine_relance?'<p>'+(g.derniere_reponse?'Dernière réponse le '+fd(g.derniere_reponse):'')+(g.prochaine_relance?(g.derniere_reponse?' · ':'')+'Relance le '+fd(g.prochaine_relance):'')+'</p>':'')+
    (g.fiche?'<p>'+esc([f.ville_depart&&"Départ : "+f.ville_depart+(f.lieu_depart?" ("+f.lieu_depart+")":""),f.taille&&f.taille+" pers.",f.cars_an&&f.cars_an+" car(s) par an",(f.dates||[]).map(function(x){return JOURS[x]||x;}).join(", "),f.autocariste,f.prix_car&&"car annoncé "+f.prix_car+" €",besoins(f),f.decideur&&"décide : "+f.decideur].filter(Boolean).join(" · "))+'</p>':'')+
    '<p>Inscrit le '+fd(g.cree_le)+(g.source==="administrateur"?' par un administrateur':' par le formulaire')+(g.consent?' · accord donné':' · sans accord')+'</p></div></div>'+
    '<div class="jc_b">'+(ok&&n&&DP?'<a class="btn" data-wa="'+g.id+'" href="https://wa.me/'+n+'?text='+encodeURIComponent(message(g))+'" target="_blank" rel="noopener" data-aide="Ouvre WhatsApp avec le message prêt ; c’est vous qui l’envoyez">Ouvrir WhatsApp</a>':'')+
    (ok&&DP?'<button type="button" class="btn" data-cp="'+g.id+'" data-aide="Copie le message prêt à envoyer">Copier le message</button><button type="button" class="btn" data-cl="'+g.id+'" data-aide="Copie le lien personnel où ce contact répond et s’inscrit">Copier le lien</button>':'')+
    (DP?'<button type="button" class="btn" data-nr="'+g.id+'" data-aide="Note ce que le groupe a répondu">Noter la réponse</button>':'')+
    (DP&&DP.liens[g.id]?'<button type="button" class="btn" data-lo="'+g.id+'" data-aide="Copie le lien personnel avec lequel l’association crée son départ en autocar">Lien « Organiser un départ »</button>':'')+'</div>'+
    (ok&&g.telephone&&!n?'<p class="jc_av">Ajoutez l’indicatif du pays (+33, +31…) pour ouvrir WhatsApp.</p>':'')+
    '<div class="jc_z" aria-live="polite"></div>'+(ouvert===g.id&&DP?formulaire(g):'')+'</article>';}
function departs(){if(!DP)return '';var L=DP.departs||[],nom={};(D.groupes||[]).forEach(function(g){nom[g.id]=g.organisation;});
  return '<h3>Départs en autocar</h3>'+(L.length?L.map(function(d){return '<div class="jc_g"><b>'+esc(d.ville)+' · '+esc(long(d.jour))+' · '+esc(d.heure)+'</b><p>'+esc(nom[d.groupe_id]||d.organisation)+' · '+d.inscrits+' inscrit(s) sur '+d.capacite+' · seuil '+d.seuil+(d.inscrits>=d.seuil?' atteint':' (encore '+(d.seuil-d.inscrits)+')')+(d.statut==="annule"?' · annulé':'')+'</p><p><a href="'+location.origin+'/depart.html?d='+d.jeton+'" target="_blank" rel="noopener" data-aide="Ouvre la page publique de ce départ">Page publique</a></p>'+
    ((d.passagers||[]).length?'<details><summary data-aide="Liste des personnes inscrites">Passagers ('+d.passagers.length+' réservation(s))</summary><table class="jc_t"><tbody>'+d.passagers.map(function(x){return '<tr><td>'+esc(x.prenom||"effacé")+'</td><td>'+esc(x.telephone)+'</td><td>'+x.nb_places+' pl.</td><td>'+esc(x.code)+'</td></tr>';}).join("")+'</tbody></table></details>':'')+'</div>';}).join(""):'<p class="soon">Aucun départ créé pour l’instant.</p>');}
function copier(t,z,dire){function montrer(){z.innerHTML='<label class="jc_ta">Copiez ce texte<textarea readonly rows="4">'+esc(t)+'</textarea></label>';z.querySelector("textarea").select();}
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){z.innerHTML='<div class="jc_ok" role="status">✓ '+dire+'</div>';},montrer);else montrer();}
/* après WhatsApp ou Copier : l'envoi n'est noté au journal que si la personne le confirme */
function proposerEnvoi(g,z){if(!DP)return;var q=suivant(g),b=document.createElement("button");b.type="button";b.className="btn";b.textContent="Message envoyé : le noter";b.setAttribute("data-aide","Ajoute l’envoi au journal et programme la relance dans 3 jours");z.appendChild(b);
  b.onclick=function(){b.disabled=true;var e={quoi:q,canal:"whatsapp"};if(q!=="message2")e.prochaine_relance=plus(3);
    sb.rpc("acrb_groupe_suivre",{p_id:g.id,p_entree:e}).then(function(y){if(y.error){b.disabled=false;z.innerHTML='<div class="jc_ko" role="alert">'+esc((self.ACRB_DS?ACRB_DS.h(y.error):y.error.message))+'</div>';return;}charger();});};}
function noter(g,f){var v=function(n){return f[n]?f[n].value.trim():"";},m=f.querySelector(".jc_fm"),b=f.querySelector("button[type=submit]"),stop=v("resultat")==="stop",E=[];
  var fiche=Object.assign({},g.fiche||{});["ville_depart","taille","autocariste","prix_car","besoins","decideur","langue"].forEach(function(k){if(v(k)&&!(k==="besoins"&&v(k)===besoins(g.fiche||{})))fiche[k]=v(k);});if(typeof fiche.besoins==="string")delete fiche.besoins_libre;
  var dates=[].slice.call(f.querySelectorAll("input[name=dates]:checked")).map(function(x){return x.value;});if(dates.length)fiche.dates=dates;
  E.push({quoi:"fiche",fiche:fiche});
  if(v("rang")&&+v("rang")!==g.rang)E.push({quoi:"priorite",resultat:v("rang")});
  if(f.accord&&f.accord.checked&&!stop){if(!v("accord_le")){m.innerHTML='<div class="jc_ko" role="alert">Indiquez la date de l’accord.</div>';return;}E.push({quoi:"consentement",resultat:"oui",canal:v("canal"),le:v("accord_le")});}
  E.push({quoi:v("quoi"),canal:v("canal"),resultat:v("resultat"),prochaine_relance:stop?"":v("prochaine_relance"),note:v("note")});
  b.disabled=true;b.textContent="…";
  E.reduce(function(p,e){return p.then(function(){return sb.rpc("acrb_groupe_suivre",{p_id:g.id,p_entree:e}).then(function(y){if(y.error)throw new Error((self.ACRB_DS?ACRB_DS.h(y.error):y.error.message));});});},Promise.resolve())
   .then(function(){ouvert=0;m.innerHTML='<div class="jc_ok" role="status">✓ Réponse notée.</div>';setTimeout(charger,900);})
   .catch(function(x){b.disabled=false;b.textContent="Enregistrer la réponse";m.innerHTML='<div class="jc_ko" role="alert">'+esc(x.message)+'</div>';});}
function groupes(){var z=$("gr_box");if(!z)return;var T=(D.groupes||[]).slice().sort(function(a,b){return (a.statut==="actif"?0:1)-(b.statut==="actif"?0:1)||(a.rang||1e6)-(b.rang||1e6)||String(a.prochaine_relance||"9").localeCompare(String(b.prochaine_relance||"9"));});
  var nr=T.filter(aRelancer).length,L=filtre?T.filter(aRelancer):T,par={};T.forEach(function(g){par[g.id]=g;});
  var h=(T.length?'<div class="jc_b"><button type="button" class="btn" id="gr_filtre" aria-pressed="'+filtre+'" data-aide="N’affiche que les groupes dont la relance est prévue aujourd’hui ou avant">'+(filtre?'Voir tous les groupes':'À relancer aujourd’hui ('+nr+')')+'</button></div>'+(L.length?L.map(ligne).join(""):'<p class="soon">Personne à relancer aujourd’hui.</p>')
    :'<p class="soon">Aucun groupe inscrit pour l’instant. Ils s’inscrivent eux-mêmes sur le site de l’association (« Venir en groupe »), ou vous les ajoutez ci-dessous.</p>')+departs()+
    '<h3>Ajouter un groupe</h3><form class="jc_f" id="gr_f" novalidate><input name="organisation" placeholder="Association ou organisation" aria-label="Association ou organisation"><select name="type" aria-label="Type" data-aide="Type d’organisation">'+Object.keys(TYPES).map(function(k){return '<option value="'+k+'">'+TYPES[k]+'</option>';}).join("")+'</select><input name="pays" placeholder="Pays" aria-label="Pays"><input name="ville" placeholder="Ville" aria-label="Ville"><input name="contact" placeholder="Personne de contact" aria-label="Personne de contact"><input name="email" type="email" placeholder="E-mail" aria-label="E-mail"><input name="telephone" placeholder="Téléphone" aria-label="Téléphone"><input name="taille_groupe" inputmode="numeric" placeholder="Taille habituelle du groupe" aria-label="Taille habituelle du groupe"><select name="langue" aria-label="Langue des courriels" data-aide="Langue de l’alerte envoyée à ce groupe"><option value="fr">Courriels en français</option><option value="nl">Courriels en néerlandais</option></select><button class="btn" type="submit" data-aide="Ajoute le groupe à la liste, sans accord : notez son accord quand il le donne">Ajouter le groupe</button></form><div id="gr_msg" aria-live="polite"></div>';
  z.innerHTML=h;
  if($("gr_filtre"))$("gr_filtre").onclick=function(){filtre=!filtre;groupes();};
  function zone(el){return el.closest(".jc_g").querySelector(".jc_z");}
  z.querySelectorAll("[data-wa]").forEach(function(a){a.onclick=function(){var zz=zone(a);zz.innerHTML='';proposerEnvoi(par[a.dataset.wa],zz);};});
  z.querySelectorAll("[data-cp]").forEach(function(b){b.onclick=function(){var g=par[b.dataset.cp],zz=zone(b);copier(message(g),zz,"Message copié.");setTimeout(function(){proposerEnvoi(g,zz);},150);};});
  z.querySelectorAll("[data-cl]").forEach(function(b){b.onclick=function(){copier(lienGroupe(par[b.dataset.cl]),zone(b),"Lien personnel copié : envoyez-le à ce contact seulement.");};});
  z.querySelectorAll("[data-lo]").forEach(function(b){b.onclick=function(){copier(location.origin+"/organiser.html?g="+DP.liens[b.dataset.lo],zone(b),"Lien copié : envoyez-le à cette association seulement.");};});
  z.querySelectorAll("[data-nr]").forEach(function(b){b.onclick=function(){ouvert=ouvert===+b.dataset.nr?0:+b.dataset.nr;groupes();var f=z.querySelector('form[data-f="'+ouvert+'"]');if(f)f.scrollIntoView({block:"nearest"});};});
  z.querySelectorAll("form[data-f]").forEach(function(f){f.onsubmit=function(e){e.preventDefault();noter(par[f.dataset.f],f);};});
  var f=$("gr_f");f.onsubmit=function(e){e.preventDefault();var b=f.querySelector("button"),m=$("gr_msg"),d={source:"administrateur",consent:false};["organisation","type","pays","ville","contact","email","telephone","taille_groupe","langue"].forEach(function(k){d[k]=f[k].value;});
    b.disabled=true;b.textContent="…";sb.rpc("acrb_groupe_inscrire",{p:d}).then(function(y){b.disabled=false;b.textContent="Ajouter le groupe";if(y.error){m.innerHTML='<div class="jc_ko" role="alert">'+esc((self.ACRB_DS?ACRB_DS.h(y.error):y.error.message))+'</div>';m.scrollIntoView({block:"center"});return;}
      m.innerHTML='<div class="jc_ok" role="status">✓ '+esc(y.data.organisation)+' est ajouté. Il recevra l’alerte des journées confirmées après son accord.</div>';m.scrollIntoView({block:"center"});setTimeout(charger,2500);});};}
window.JOURNEES={init:function(_sb){sb=_sb;style();["c_jour","c_grp"].forEach(function(i){if($(i))$(i).hidden=false;});charger();}};
})();
