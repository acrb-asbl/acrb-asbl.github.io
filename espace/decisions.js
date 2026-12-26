/* « Décisions à prendre » : en tête de l'accueil de Gestion, pour le fondateur seulement (demande 143, lot 7).
   Les droits restent ceux de la base : acrb_decisions_liste et acrb_decision_repondre refusent tout autre rôle. */
(function(){
var box=null,grid=null,charge=false,Q=[],plan=null;
function $(i){return document.getElementById(i);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var CSS='#dc_box{grid-column:1/-1;order:-1;min-width:0;background:#fff;border:1px solid var(--line,#dfe3ea);border-top:4px solid var(--brick,#b23a2b);padding:14px 16px}#dc_box[hidden]{display:none}'+
'#dc_box h2{margin:0 0 4px;font:800 19px "Libre Franklin",Arial,sans-serif;color:var(--navy,#14233c)}#dc_box .dcq{border-top:1px solid var(--line,#dfe3ea);padding:12px 0}#dc_box .dcq p{margin:0 0 8px;font-size:15.5px;line-height:1.4;overflow-wrap:anywhere}'+
'#dc_box .dcc{display:flex;flex-wrap:wrap;gap:8px}#dc_box .dcc button{max-width:100%;min-height:44px;padding:9px 14px;font:700 14.5px "Libre Franklin",Arial,sans-serif;text-align:left;border:1px solid var(--navy,#14233c);background:#fff;color:var(--navy,#14233c);cursor:pointer;overflow-wrap:anywhere;white-space:normal}'+
'#dc_box .dcc button.rec{background:var(--navy,#14233c);color:#fff}#dc_box .dcc button small{display:block;font:600 12px "Source Sans 3",sans-serif;opacity:.85}#dc_box .dcc button:disabled{opacity:.55;cursor:default}'+
'#dc_box .dcm{font-size:13.5px;color:var(--muted,#5f6675);margin-top:6px;overflow-wrap:anywhere}#dc_box .dcm a{display:inline-block;padding:6px 0;margin-right:10px}#dc_box .dcm a[hidden]{display:none}#dc_box .dcok{color:var(--green,#1f8a4c);font-weight:700}#dc_box .dcbad{color:var(--brick,#b23a2b);font-weight:700}'+
'#dc_box summary{cursor:pointer;font:700 15px "Libre Franklin",Arial,sans-serif;padding:12px 0;color:var(--navy,#14233c);border-top:1px solid var(--line,#dfe3ea)}';
function fondateur(){return (window.MES_ROLES||[]).indexOf("fondateur")>=0&&!grid.hidden;}
/* visible sur l'accueil seulement (le menu ne gère pas ce bloc : ce n'est pas une rubrique) */
function sync(){
  if(!fondateur()){if(!box.hidden)box.hidden=true;if(charge){charge=false;Q=[];box.innerHTML="";}return;}
  if(!charge){charge=true;charger();}
  var h=grid.querySelector(".nvh"),cacher=!!(h&&h.hidden)||!box.firstChild;
  if(box.hidden!==cacher)box.hidden=cacher;
  var d=$("c_dem");box.querySelectorAll("[data-dcdem]").forEach(function(a){var c=!d||d.hidden;if(a.hidden!==c)a.hidden=c;});
}
function plus_tard(){clearTimeout(plan);plan=setTimeout(sync,40);}
function titre(){var n=Q.filter(function(q){return !q.repondu;}).length,t=$("dc_t");if(t)t.textContent=n?"Décisions à prendre ("+n+")":"Décisions à prendre : tout est tranché";}
function question(q){
  var conseil=/\bau conseil\b/i.test(q.question);
  return '<div class="dcq" data-dcq="'+q.id+'"><p>'+esc(q.question)+'</p><div class="dcc">'+(q.options||[]).map(function(o,i){
      var aide="Inscrit cette réponse, datée, à votre nom. Elle ne se modifie plus ici."+(o.pourquoi?" Argument : "+o.pourquoi:"");
      return '<button type="button" data-dci="'+i+'"'+(o.recommande?' class="rec"':'')+' title="'+esc(aide)+'" data-aide="'+esc(aide)+'">'+esc(o.libelle)+(o.recommande?'<small>recommandé</small>':'')+'</button>';}).join("")+'</div>'+
    (((q.options||[])[0]||{}).pourquoi?'<div class="dcm">Pourquoi : '+esc(q.options[0].pourquoi)+'</div>':'')+
    (conseil?'<div class="dcm">À soumettre au conseil : votre choix ne vaut pas décision du conseil.</div>':'')+
    '<div class="dcm">'+(q.demande_id?'<a href="#/association/demandes" data-dcdem="'+q.demande_id+'" data-aide="Ouvre la demande liée dans « Demandes et coûts ».">Voir la demande n° '+q.demande_id+'</a>':'')+'<span role="status"></span></div></div>';
}
function charger(){
  window.ACRB_SB.rpc("acrb_decisions_liste").then(function(x){
    if(!charge)return;
    if(x.error){ /* base pas encore à jour : la carte ne s'affiche pas */
      if(!/does not exist|schema cache|PGRST202/i.test(x.error.message+" "+(x.error.code||"")))box.innerHTML='<h2 id="dc_t">Décisions à prendre</h2><p class="dcbad">'+esc(x.error.message)+'</p>';
      sync();return;}
    Q=(x.data&&x.data.questions)||[];
    if(!Q.length){box.innerHTML="";sync();return;}
    var a=Q.slice(0,3),r=Q.slice(3);
    box.innerHTML='<h2 id="dc_t"></h2>'+a.map(question).join("")+(r.length?'<details><summary data-aide="Montre les questions suivantes.">'+(r.length>1?'Voir les '+r.length+' autres questions':'Voir 1 autre question')+'</summary>'+r.map(question).join("")+'</details>':'');
    titre();sync();
  });
}
function repondre(b){
  var bloc=b.closest("[data-dcq]"),q=Q.filter(function(z){return String(z.id)===bloc.getAttribute("data-dcq");})[0],o=q&&q.options[+b.getAttribute("data-dci")];if(!o)return;
  var st=bloc.querySelector('[role="status"]'),tous=bloc.querySelectorAll("button");
  tous.forEach(function(z){z.disabled=true;});st.className="";st.textContent="…";
  window.ACRB_SB.rpc("acrb_decision_repondre",{p_id:q.id,p_choix:o.libelle}).then(function(y){
    if(y.error){tous.forEach(function(z){z.disabled=false;});st.className="dcbad";st.textContent="Non enregistré : "+(self.ACRB_DS?ACRB_DS.h(y.error):y.error.message);return;}
    q.repondu=true;st.className="dcok";st.textContent="✓ Inscrit : « "+o.libelle+" », à "+new Date().toLocaleTimeString("fr-BE",{hour:"2-digit",minute:"2-digit"});titre();
    if(window.DEMANDES&&window.DEMANDES.recharger)window.DEMANDES.recharger();
  });
}
function demarrer(){
  grid=$("grid");box=$("dc_box");if(!grid||!box||!window.ACRB_SB)return;
  var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
  box.addEventListener("click",function(e){
    var a=e.target.closest("[data-dcdem]");if(a){if(window.DEMANDES&&window.DEMANDES.voir)window.DEMANDES.voir(+a.getAttribute("data-dcdem"));return;}
    var b=e.target.closest("button[data-dci]");if(b&&!b.disabled)repondre(b);});
  var obs=new MutationObserver(plus_tard);
  obs.observe(grid,{attributes:true,attributeFilter:["hidden"],subtree:true,childList:true});
  if($("who_s"))obs.observe($("who_s"),{childList:true});
  window.addEventListener("hashchange",plus_tard);window.addEventListener("popstate",plus_tard);
  sync();
}
demarrer();
})();
