/* Demande 149, lot 6 « Une seule maison » : briques communes aux trois espaces (portails, Gestion, espace commerçant).
   - ACRB_DS.h(erreur)        : message humain (français ou néerlandais) à partir de n'importe quelle erreur technique ;
   - ACRB_DS.bandeau(texte, type) : message en bandeau (ok, info, err), à la place de alert() ;
   - ACRB_DS.confirmer(texte, options) : confirmation dessinée (promesse) ;
   - ACRB_DS.squelette(n) / ACRB_DS.vide(element, options) : chargement et état vide avec le geste suivant.
   window.alert est remplacé par le bandeau ; un filet protège aussi tout texte technique écrit dans la page.
   Le fichier est fabriqué par bce/lots/ds.py : le bloc ERREURS reçoit bce/erreurs_fr_nl.json. Aucun secret ici. */
(function () {
  if (window.ACRB_DS) return;
  var E = /*ERREURS*/ {"defaut":{"fr":"Quelque chose n’a pas marché. Réessayez dans un instant ; si cela revient, utilisez « Signaler une erreur ».","nl":"Er is iets misgegaan. Probeer het zo opnieuw; blijft het gebeuren, gebruik dan « Een fout melden »."},"regles":[{"id":"reseau","re":"failed to fetch|networkerror|network request failed|load failed|err_internet|err_network|network error|fetch failed|the internet connection|econnreset|socket hang up|net::","fr":"Pas de connexion pour l’instant. Vérifiez votre réseau, puis réessayez.","nl":"Geen verbinding op dit moment. Controleer uw netwerk en probeer opnieuw."},{"id":"delai","re":"statement timeout|canceling statement|timed out|timeout|57014|gateway time-?out|\\b504\\b|aborterror|the operation was aborted","fr":"Cela prend plus de temps que prévu. Réessayez dans un instant.","nl":"Het duurt langer dan verwacht. Probeer het zo opnieuw."},{"id":"session","re":"jwt|invalid_grant|refresh token|not authenticated|auth session missing|session (is )?(expired|missing)|invalid claim|pgrst30[0-9]|autoriseringsgegevens|invalid login|invalid api key|apikey","fr":"Votre connexion a expiré. Reconnectez-vous, puis recommencez.","nl":"Uw aanmelding is verlopen. Meld u opnieuw aan en probeer het nog eens."},{"id":"droit","re":"row-level security|violates row-level|permission denied|42501|insufficient[_ ]privilege|not allowed|forbidden|\\b403\\b|new row violates","fr":"Vous n’avez pas le droit de faire cela avec votre rôle actuel.","nl":"Met uw huidige rol mag u dit niet doen."},{"id":"doublon","re":"duplicate key|already exists|23505|unique constraint|violates unique","fr":"Cette information existe déjà. Rien n’a été créé en double.","nl":"Deze gegevens bestaan al. Er is niets dubbel aangemaakt."},{"id":"lien","re":"foreign key|23503|still referenced|is not present in table","fr":"Cet élément est lié à d’autres données ; il ne peut pas être modifié ou supprimé ainsi.","nl":"Dit item is gekoppeld aan andere gegevens en kan zo niet worden gewijzigd of verwijderd."},{"id":"obligatoire","re":"null value in column|23502|not-null constraint|violates not-null","fr":"Un champ obligatoire est vide. Complétez le formulaire, puis réessayez.","nl":"Een verplicht veld is leeg. Vul het formulier aan en probeer opnieuw."},{"id":"contrainte","re":"check constraint|23514|violates check|exclusion constraint|23P01","fr":"Une valeur saisie n’est pas acceptée. Relisez le formulaire, puis réessayez.","nl":"Een ingevulde waarde wordt niet aanvaard. Controleer het formulier en probeer opnieuw."},{"id":"format","re":"invalid input syntax|22P02|invalid input value|22007|22008|date/time field|out of range|22003|numeric field overflow|value too long|22001|cannot cast|malformed|invalid (uuid|json|date|email)|unterminated|json\\.parse|unexpected token|unexpected end of (json|input)|is not valid json","fr":"Une valeur saisie n’a pas le bon format. Relisez le formulaire, puis réessayez.","nl":"Een ingevulde waarde heeft niet de juiste vorm. Controleer het formulier en probeer opnieuw."},{"id":"absent","re":"does not exist|could not find the .* in the schema cache|schema cache|pgrst20[0-9]|pgrst1[0-9][0-9]|42883|42p01|42703|undefined_function|undefined_table|undefined_column|no function matches|could not find the function|not found in the schema|relation .* does not exist|column .* does not exist","fr":"Cette fonction n’est pas encore disponible. L’équipe en est informée ; réessayez plus tard.","nl":"Deze functie is nog niet beschikbaar. Het team is op de hoogte; probeer het later opnieuw."},{"id":"aucune_ligne","re":"pgrst116|json object requested, multiple|no rows|0 rows|cannot coerce the result|returned more than one","fr":"L’élément demandé est introuvable (ou a déjà été modifié). Rechargez la page.","nl":"Het gevraagde item is niet gevonden (of al gewijzigd). Laad de pagina opnieuw."},{"id":"trop","re":"too many requests|\\b429\\b|rate limit|over_(email|sms)_send_rate|too many","fr":"Trop de demandes en peu de temps. Patientez une minute, puis réessayez.","nl":"Te veel aanvragen in korte tijd. Wacht een minuut en probeer opnieuw."},{"id":"serveur","re":"internal server error|\\b500\\b|\\b502\\b|\\b503\\b|bad gateway|service unavailable|unexpected_failure|database error|deadlock|40p01|40001|could not serialize|too many connections|connection (refused|terminated|closed)|server closed|edge function returned|functionshttperror|functionsfetcherror|functionsrelayerror","fr":"Le service est momentanément indisponible. Réessayez dans quelques minutes.","nl":"De dienst is tijdelijk niet beschikbaar. Probeer het over enkele minuten opnieuw."},{"id":"fichier","re":"storageapierror|bucket|payload too large|\\b413\\b|exceeded the maximum allowed size|mime type|file size|object not found|resource already exists","fr":"Le fichier n’a pas pu être envoyé. Vérifiez qu’il est une image ou un PDF de moins de 10 Mo, puis réessayez.","nl":"Het bestand kon niet worden verzonden. Controleer of het een afbeelding of pdf is van minder dan 10 MB en probeer opnieuw."},{"id":"sms","re":"twilio|\\bverify\\b|\\botp\\b|token has expired or is invalid|invalid otp|\\bsms\\b|\\bphone\\b","fr":"Le code n’est pas bon ou n’est plus valable. Demandez un nouveau code.","nl":"De code is onjuist of niet meer geldig. Vraag een nieuwe code aan."},{"id":"courriel","re":"invalid (format|email)|email address .* is invalid|email_address_invalid|unable to validate email","fr":"Cette adresse courriel n’est pas valable. Vérifiez-la, puis réessayez.","nl":"Dit e-mailadres is niet geldig. Controleer het en probeer opnieuw."},{"id":"js","re":"typeerror|referenceerror|syntaxerror|rangeerror|is not a function|is not defined|cannot read propert|cannot set propert|undefined|\\bnull\\b|is not iterable|object object|\\[object|nan\\b|stack|at .*\\(.*:\\d+:\\d+\\)","fr":"Quelque chose n’a pas marché à l’écran. Rechargez la page ; si cela revient, utilisez « Signaler une erreur ».","nl":"Er ging iets mis op het scherm. Laad de pagina opnieuw; blijft het gebeuren, gebruik « Een fout melden »."},{"id":"sql","re":"sqlstate|pl/pgsql|context:|\\bpg_|\\bselect\\b.*\\bfrom\\b|\\binsert into\\b|\\bupdate\\b .* \\bset\\b|relation \"|syntax error at|operator does not exist|function .*\\(.*\\)|column \"|violates|constraint|postgres|supabase|postgrest|query returned|ambiguous|policy|rpc","fr":"L’enregistrement n’a pas abouti. Réessayez ; si cela revient, utilisez « Signaler une erreur ».","nl":"Het opslaan is niet gelukt. Probeer opnieuw; blijft het gebeuren, gebruik « Een fout melden »."}],"brut":"violates|pgrst\\d|\\bjwt\\b|duplicate key|does not exist|permission denied|row-level security|invalid input syntax|failed to fetch|networkerror|load failed|typeerror|referenceerror|syntaxerror|rangeerror|sqlstate|schema cache|null value in column|is not a function|is not defined|cannot read propert|\\bundefined\\b|statement timeout|unexpected token|unexpected end of|invalid_grant|authapierror|storageapierror|functionshttperror|new row for relation|operator does not exist|pl/pgsql|\\[object object\\]|internal server error|bad gateway|\\b(4|5)\\d\\d\\b \\(?(bad|not|forbidden|unauthorized|internal|service)|constraint|\\bpostgres|\\bpostgrest|\\bsupabase\\b|\\bstack trace","humain":"[àâäçéèêëîïôöùûüœÀÂÇÉÈÊËÎÏÔÙÛÜŒ’«»]|\\b(le|la|les|un|une|des|du|de|d’|pas|est|vous|votre|vos|ne|n’|pour|avec|sans|doit|déjà|aucun|aucune|impossible|non|merci|trop|réservé|indiquez|choisissez|cette|cet|ce|ces|il|elle|sur|dans|par|ou|et|en|au|aux|que|qui|plus|moins|seul|seule|faut|peut|erreur|veuillez|introuvable|refusé|saisissez|expiré)\\b|\\b(niet|kan|geen|het|een|de|uw|voor|met|zonder|moet|al|deze|dit|ongeldig|probeer)\\b"} /*FIN*/;
  var RE = E.regles.map(function (r) { return { re: new RegExp(r.re, "i"), fr: r.fr, nl: r.nl, id: r.id }; });
  var BRUT = new RegExp(E.brut, "i"), HUMAIN = new RegExp(E.humain, "i");
  function langue() { var l = (document.documentElement.getAttribute("lang") || "fr").slice(0, 2).toLowerCase(); return l === "nl" ? "nl" : "fr"; }
  function texte(e) {
    if (e == null) return "";
    if (typeof e === "string") return e;
    if (typeof e === "object") {
      var m = e.message || e.error_description || e.msg || e.details || e.hint || e.error || e.code;
      if (m && typeof m === "object") return texte(m);
      var c = e.code && String(e.code);
      return (m ? String(m) : "") + (c && (!m || String(m).indexOf(c) < 0) ? " " + c : "");
    }
    return String(e);
  }
  function nettoyer(m) {
    return m.replace(/^\s*(error|erreur)\s*:\s*/i, "").replace(/\s*\(?SQLSTATE\s*\w+\)?/ig, "").replace(/\n\s*(CONTEXT|DETAIL|HINT|WHERE)\s*:[\s\S]*$/i, "").replace(/\s+/g, " ").trim();
  }
  /* Une erreur technique devient une phrase humaine ; un message déjà rédigé en français par la base passe tel quel. */
  function h(e) {
    var l = langue(), m = nettoyer(texte(e));
    if (!m) return E.defaut[l];
    var brut = BRUT.test(m);
    if (!brut && HUMAIN.test(m) && m.length < 400) return m;
    for (var i = 0; i < RE.length; i++) if (RE[i].re.test(m)) return RE[i][l];
    return E.defaut[l];
  }
  function balise(t, a, c, tx) { var x = document.createElement(t); if (a) for (var k in a) x.setAttribute(k, a[k]); if (c) x.className = c; if (tx != null) x.textContent = tx; return x; }
  var T = { fermer: { fr: "Fermer", nl: "Sluiten" }, fermer_aide: { fr: "Fermer ce message", nl: "Dit bericht sluiten" }, ok: { fr: "Confirmer", nl: "Bevestigen" }, non: { fr: "Annuler", nl: "Annuleren" }, ok_aide: { fr: "Confirmer et continuer", nl: "Bevestigen en doorgaan" }, non_aide: { fr: "Annuler, rien ne change", nl: "Annuleren, er verandert niets" } };
  function zone() {
    var z = document.getElementById("ds-bandeaux");
    if (z) return z;
    z = balise("div", { id: "ds-bandeaux", "aria-live": "polite" }, "ds-bandeaux");
    (document.body || document.documentElement).appendChild(z);
    return z;
  }
  var ICONES = { ok: "✓", info: "i", err: "!" };
  function bandeau(txt, type, opt) {
    opt = opt || {}; type = type === "ok" || type === "err" ? type : "info";
    if (!document.body) { document.addEventListener("DOMContentLoaded", function () { bandeau(txt, type, opt); }); return null; }
    var l = langue(), z = zone();
    var s = String(txt == null ? "" : txt).replace(/^\s*✓\s*/, "");
    var deja = z.querySelectorAll(".ds-bandeau");
    for (var i = 0; i < deja.length; i++) if (deja[i].getAttribute("data-t") === s) { deja[i].parentNode.removeChild(deja[i]); }
    var b = balise("div", { role: type === "err" ? "alert" : "status", "data-t": s }, "ds-bandeau ds-" + type);
    b.appendChild(balise("span", { "aria-hidden": "true" }, "ds-ico", ICONES[type]));
    b.appendChild(balise("span", null, "ds-txt", s));
    var f = balise("button", { type: "button", title: T.fermer_aide[l], "data-aide": T.fermer_aide[l], "aria-label": T.fermer[l] }, "ds-x", "×");
    f.onclick = function () { if (b.parentNode) b.parentNode.removeChild(b); };
    b.appendChild(f);
    z.appendChild(b);
    while (z.children.length > 4) z.removeChild(z.firstChild);
    var duree = opt.duree != null ? opt.duree : (type === "err" ? 0 : 7000);
    if (duree) setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, duree);
    return b;
  }
  /* alert() natif remplacé : le texte technique passe par h(), le ton se déduit du début de la phrase. */
  function alerte(m) {
    var s = nettoyer(texte(m)), tech = BRUT.test(s);
    var type = /^✓|^(enregistré|envoyé|copié|ajouté|supprimé|retiré|créé)/i.test(s) ? "ok" : (tech || /^(non |impossible|échec|erreur|refus|invalide|attention|ne )|impossible|échou|refus|n’a pas|n'a pas|introuvable|expiré/i.test(s) ? "err" : "info");
    bandeau(tech ? h(s) : s.replace(/^✓\s*/, ""), type);
  }
  try { window.alert = alerte; } catch (e) {}
  function confirmer(txt, opt) {
    opt = opt || {}; var l = langue();
    return new Promise(function (res) {
      var av = document.activeElement;
      var fond = balise("div", null, "ds-fond"), bo = balise("div", { role: "alertdialog", "aria-modal": "true", "aria-label": String(txt) }, "ds-boite");
      bo.appendChild(balise("p", null, "ds-q", String(txt)));
      var ligne = balise("div", null, "ds-acts");
      var non = balise("button", { type: "button", title: T.non_aide[l], "data-aide": T.non_aide[l] }, "ds-b", opt.non || T.non[l]);
      var ok = balise("button", { type: "button", title: opt.aide || T.ok_aide[l], "data-aide": opt.aide || T.ok_aide[l] }, "ds-b ds-p" + (opt.danger ? " ds-danger" : ""), opt.ok || T.ok[l]);
      function fin(v) { document.removeEventListener("keydown", cl, true); if (fond.parentNode) fond.parentNode.removeChild(fond); try { av && av.focus && av.focus(); } catch (e) {} res(v); }
      function cl(ev) { if (ev.key === "Escape") { ev.preventDefault(); fin(false); } if (ev.key === "Tab") { var q = [non, ok], i = q.indexOf(document.activeElement); ev.preventDefault(); q[(i + (ev.shiftKey ? q.length - 1 : 1)) % q.length].focus(); } }
      non.onclick = function () { fin(false); }; ok.onclick = function () { fin(true); };
      ligne.appendChild(non); ligne.appendChild(ok); bo.appendChild(ligne); fond.appendChild(bo);
      document.addEventListener("keydown", cl, true);
      document.body.appendChild(fond); (opt.danger ? non : ok).focus();
    });
  }
  function squelette(n) { var s = ""; n = n || 3; for (var i = 0; i < n; i++) s += '<div class="ds-sq" style="width:' + (100 - (i * 17) % 40) + '%"></div>'; return '<div class="ds-sqs" role="status" aria-busy="true" aria-label="' + (langue() === "nl" ? "Laden" : "Chargement") + '">' + s + "</div>"; }
  function vide(el, o) {
    o = o || {}; if (!el) return;
    el.textContent = ""; el.classList.add("ds-vide");
    if (o.titre) el.appendChild(balise("b", null, "ds-vt", o.titre));
    if (o.texte) el.appendChild(balise("span", null, "ds-vx", o.texte));
    if (o.geste && o.geste.libelle) {
      var g = balise(o.geste.href ? "a" : "button", o.geste.href ? { href: o.geste.href } : { type: "button" }, "ds-b ds-p", o.geste.libelle);
      g.setAttribute("title", o.geste.aide || o.geste.libelle); g.setAttribute("data-aide", o.geste.aide || o.geste.libelle);
      if (o.geste.onclick) g.onclick = o.geste.onclick; el.appendChild(g);
    }
  }
  /* Filet : tout texte technique qui arrive dans la page est remplacé par sa phrase humaine (sauf [data-brut], pre, code, textarea). */
  var IGNORE = "script,style,pre,code,textarea,[data-brut],.brut,noscript";
  var CHARGE = /^(chargement|laden)(\s+en\s+cours)?\s*(…|\.{2,3})?$/i, VIDE = /^(aucun|aucune|rien|pas encore|pas de|geen)\b.{0,90}$/i;
  function filet(n) {
    if (!n) return;
    if (n.nodeType === 3) {
      var p = n.parentNode, v = n.nodeValue;
      if (!v || v.length > 600 || !p || (p.closest && p.closest(IGNORE)) || !BRUT.test(v)) return;
      var m = v.match(BRUT), i = m.index, k = v.lastIndexOf(": ", i), pre = k >= 0 ? v.slice(0, k + 2) : "";
      n.nodeValue = pre + h(v.slice(pre.length));
      return;
    }
    if (n.nodeType !== 1) return;
    if (n.matches && n.matches(IGNORE)) return;
    var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT, null), t, liste = [];
    while ((t = w.nextNode())) liste.push(t);
    for (var i2 = 0; i2 < liste.length; i2++) filet(liste[i2]);
    var cand = (n.matches && n.matches("p,div,li,span,td") ? [n] : []).concat([].slice.call(n.querySelectorAll ? n.querySelectorAll("p,div,li,span,td") : []));
    for (var j = 0; j < cand.length; j++) {
      var c = cand[j];
      if (c.children.length || c.closest(IGNORE)) continue;
      var tx = (c.textContent || "").trim();
      if (!tx || tx.length > 100) { c.classList.remove("ds-charge"); continue; }
      if (CHARGE.test(tx)) { c.classList.add("ds-charge"); c.setAttribute("role", "status"); c.setAttribute("aria-busy", "true"); }
      else {
        c.classList.remove("ds-charge");
        if (c.tagName !== "TD" && c.tagName !== "SPAN" && VIDE.test(tx) && !c.closest("button,label,select,option,a,.ds-bandeau")) c.classList.add("ds-vide");
      }
    }
  }
  var file = [], prog = 0;
  function passe() { prog = 0; var l = file; file = []; for (var i = 0; i < l.length; i++) if (l[i].isConnected !== false) { try { filet(l[i]); } catch (e) {} } }
  function demarrer() {
    if (!window.MutationObserver || !document.body) return;
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === "characterData") file.push(m.target.parentNode || m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) file.push(m.addedNodes[j].nodeType === 3 ? m.target : m.addedNodes[j]);
      }
      if (!prog) prog = setTimeout(passe, 40);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    filet(document.body);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer); else demarrer();
  window.ACRB_DS = { h: h, bandeau: bandeau, confirmer: confirmer, squelette: squelette, vide: vide, alerte: alerte, langue: langue, version: 1 };
})();
