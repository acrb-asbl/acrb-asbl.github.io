/* Demande 142, lots E4 et E7 : documents PDF d'un engagement (contrat, bilan), par le moteur commun doc-acrb.js. */
(function(){
function eur(n){return Number(n||0).toLocaleString("fr-BE",{minimumFractionDigits:2,maximumFractionDigits:2})+" €";}
function dl(s){return s?new Date(s).toLocaleDateString("fr-BE"):"";}
window.ENGPDF={
  contrat:function(c){
    var S=c.signatures||c.signataires||{};
    function sig(k,t){var x=S[k];return [t,x?x.nom+" ("+x.qualite+")":"",x?"Signé par lien le "+dl(x.le):"Signature en attente"];}
    var B=[{h:"Contrat de prestation "+c.numero},
      {kv:[["Association","ACRB asbl, BCE 0468.701.030"],["Prestataire",c.prestataire+(c.prestataire_bce?", BCE "+c.prestataire_bce:"")],["Montant TVAC",eur(c.montant_tvac)],["Durée",c.duree_mois+" mois"]]},
      {h2:"1. Mission"},{p:c.mission},{h2:"2. Cahier des charges"},{p:c.cahier},{h2:"3. Feuille de route et paiements"},
      {table:{cols:["Livrable","Échéance","Montant TVAC"],w:[4,1.5,1.5],rows:(c.livrables||[]).map(function(l){return [l.titre,dl(l.echeance),eur(l.montant)];})}},
      {p:"Chaque montant n’est payable qu’après acceptation écrite du livrable correspondant et sur facture. Le total payé ne dépasse jamais le montant du contrat."},
      {sig:[sig("acrb","Pour l’ACRB"),sig("prestataire","Pour le prestataire")]}];
    if(c.empreinte)B.push({pi:"Empreinte du texte signé (SHA-256) : "+c.empreinte});
    return window.DOCACRB.pdf(B,"Contrat "+c.numero,{reference:c.numero,date:"Bruxelles, "+dl(new Date())});
  }
};
})();
