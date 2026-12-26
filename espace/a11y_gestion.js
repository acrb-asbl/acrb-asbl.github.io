/* Demande 149, lot 11 : tableaux qui défilent atteignables au clavier, lien d'évitement qui place le focus. */
(function () {
  var ZONES = ".tvs,.dmscroll,.tv_pers"
  function regions () {
    var l = document.querySelectorAll(ZONES)
    for (var i = 0; i < l.length; i++) {
      var e = l[i]
      if (!e.hasAttribute("tabindex")) e.setAttribute("tabindex", "0")
      if (!e.hasAttribute("role")) e.setAttribute("role", "region")
      if (!e.hasAttribute("aria-label") && !e.hasAttribute("aria-labelledby")) e.setAttribute("aria-label", "Tableau : flèches gauche et droite pour faire défiler")
    }
  }
  var t = null
  function plus_tard () { if (t) return; t = setTimeout(function () { t = null; regions() }, 120) }
  try { new MutationObserver(plus_tard).observe(document.documentElement, { childList: true, subtree: true }) } catch (e) {}
  regions()
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a.evit"); if (!a) return
    ev.preventDefault(); var c = document.getElementById("contenu"); if (!c) return
    c.focus({ preventScroll: true }); c.scrollIntoView({ block: "start" })
  })
})()
