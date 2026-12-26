/* Rapport mensuel d'un emplacement sponsorisé (demande 78) : PDF officiel de l'ACRB (doc-acrb.js), chiffres de la base
   (acrb_sponsoring_rapport : au sponsor lui-même ou au conseil). Expose window.SPRAPPORT.bouton(sb, reservation) → élément
   à poser à côté d'une réservation ; un choix du mois, puis le PDF avec Aperçu / Télécharger / Imprimer / Partager. */
(function(){
var EMPL={bandeau:"Bandeau du haut",une:"À la une d’une rubrique",saison:"Coup de cœur saisonnier",decouverte:"Carte Découverte",newsletter:"Annonce dans la newsletter mensuelle"};
var MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
function fd(s){if(!s)return "";var p=String(s).slice(0,10).split("-");return p[2]+"/"+p[1]+"/"+p[0];}
function nb(x){return Number(x||0).toLocaleString("fr-BE");}
function taux(a,c){return +a?(100*c/a).toFixed(1).replace(".",",")+" %":"—";}
function evol(n,p){if(!+p)return +n?"nouveau":"—";var d=Math.round(100*(n-p)/p);return (d>0?"+":"")+d+" %";}
function libMois(m){var p=String(m).split("-");return MOIS[+p[1]-1]+" "+p[0];}
function moisPossibles(r){var out=[],d=new Date(String(r.debut).slice(0,7)+"-01T12:00:00"),fin=new Date(String(r.fin).slice(0,10)+"T12:00:00"),auj=new Date();
  while(d<=fin&&d<=auj&&out.length<24){out.push(d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"));d.setMonth(d.getMonth()+1);}return out.reverse();}
function blocs(d){var j=d.jours||[],p=d.precedent||{},t=d.depuis_debut||{};
  var b=[{h:"Rapport de diffusion — "+libMois(d.mois)},
    {kv:[["Annonceur",d.enseigne||""],["Emplacement",(EMPL[d.emplacement]||d.emplacement)+(d.rubrique?" · "+d.rubrique:"")+(d.saison?" · "+d.saison:"")],["Titre de l'annonce",d.titre||d.enseigne||""],["Période réservée","du "+fd(d.debut)+" au "+fd(d.fin)],["Période du rapport","du "+fd(d.du)+" au "+fd(d.au)]]},
    {h2:"Résultats du mois"},
    {table:{cols:["","Ce mois","Mois précédent","Évolution","Depuis le début"],w:[2.2,1.4,1.6,1.3,1.6],size:9.4,rows:[
      ["Affichages",nb(d.affichages),nb(p.affichages),evol(d.affichages,p.affichages),nb(t.affichages)],
      ["Clics",nb(d.clics),nb(p.clics),evol(d.clics,p.clics),nb(t.clics)],
      ["Taux de clic",taux(d.affichages,d.clics),taux(p.affichages,p.clics),"",taux(t.affichages,t.clics)]]}}];
  if(j.length){b.push({h2:"Jour par jour"});b.push({table:{cols:["Jour","Affichages","Clics","Taux de clic"],w:[2,1.4,1.2,1.4],size:8.8,rows:j.map(function(x){return [fd(x.jour),nb(x.a),nb(x.c),taux(x.a,x.c)];})}});}
  else b.push({pi:"Aucun affichage enregistré ce mois-ci (annonce pas encore en ligne, visuel en attente de validation, ou période hors réservation)."});
  b.push({encadre:"Comment lire ces chiffres. Un affichage est compté quand l'annonce apparaît à l'écran d'un visiteur de Shopping Brabant ; un clic, quand il l'ouvre. Les chiffres sont anonymes : aucun visiteur n'est suivi ni identifié. L'annonce porte toujours la mention « Publicité » et ne change jamais l'ordre de l'annuaire."});
  b.push({p:"Merci de soutenir la communication de la rue de Brabant. Pour prolonger ou changer votre annonce : espace commerçant, onglet « Réserver un emplacement »."});
  return b;}
function moteur(){if(window.PDFLib&&window.DOCACRB)return Promise.resolve();if(!window.DOCACRB)return Promise.reject(new Error("moteur PDF absent"));return new Promise(function(ok,ko){var e=document.createElement("script");e.src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";e.onload=ok;e.onerror=function(){ko(new Error("moteur PDF non chargé"));};document.head.appendChild(e);});}
function bouton(sb,r){var w=document.createElement("span");w.className="sprap";var ms=moisPossibles(r);if(!ms.length)return w;
  w.innerHTML='<select aria-label="Mois du rapport" data-aide="Choisissez le mois du rapport de diffusion">'+ms.map(function(m){return '<option value="'+m+'">'+libMois(m)+'</option>';}).join("")+'</select> <button type="button" class="btn o" data-aide="Prépare le rapport de diffusion du mois choisi en PDF : affichages, clics, jour par jour">Rapport PDF</button><span class="sprap-z"></span>';
  var s=w.querySelector("select"),bt=w.querySelector("button"),z=w.querySelector(".sprap-z");
  var cur=new Date().getFullYear()+"-"+String(new Date().getMonth()+1).padStart(2,"0");if(ms.length>1&&ms[0]===cur)s.value=ms[1];   // dernier mois complet d'abord
  bt.onclick=function(){bt.disabled=true;bt.textContent="Préparation…";z.textContent="";
    moteur().then(function(){return sb.rpc("acrb_sponsoring_rapport",{p_reservation:r.id,p_mois:s.value});}).then(function(x){if(x.error)throw new Error((self.ACRB_DS?ACRB_DS.h(x.error):x.error.message));var d=x.data;
      return window.DOCACRB.pdf(blocs(d),"Rapport de diffusion "+(d.enseigne||"")+" "+libMois(d.mois),{reference:"PUB-"+d.id+"-"+d.mois,date:"Bruxelles, "+fd(new Date().toISOString())}).then(function(blob){bt.disabled=false;bt.textContent="Rapport PDF";var hold=document.createElement("div");z.innerHTML="";z.appendChild(hold);window.DOCACRB.actions(hold,blob,"Rapport de diffusion "+(d.enseigne||"")+" "+libMois(d.mois),{});});})
    .catch(function(e){bt.disabled=false;bt.textContent="Rapport PDF";z.textContent=" Rapport indisponible : "+String(e&&(self.ACRB_DS?ACRB_DS.h(e):e.message)||e).slice(0,140);});};
  return w;}
var st=document.createElement("style");st.textContent=".sprap{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px}.sprap select{min-height:40px;padding:6px 8px;font:inherit;max-width:100%}.sprap .btn{margin:0;min-height:40px}.sprap-z{flex-basis:100%;font-size:13.5px}";document.head.appendChild(st);
window.SPRAPPORT={bouton:bouton,blocs:blocs,moisPossibles:moisPossibles};
})();
