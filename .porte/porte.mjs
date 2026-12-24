// PORTE de publication de la plateforme ACRB. Lecture seule garantie (aucune écriture ne sort du navigateur).
// 1. balayage des écrans publiés (iPhone 13 sur WebKit, Pixel 7 sur Chromium), sans session, clics sur les boutons sans effet engageant
// 2. parcours du trésorier sur l'espace privé (session et base simulées dans le navigateur : la vraie page, les vrais boutons)
// 3. aucune donnée d'essai restante dans la vraie base
// Cliquet : un rouge déjà connu (.porte/rouges-connus.json) ne bloque pas ; tout rouge nouveau bloque.
// Usage : node .porte/porte.mjs <base> <sortie>   → code 0 = vert, 1 = rouge, 2 = test non valable (site injoignable)
import { createRequire } from 'module'
import fs from 'fs'
import path from 'path'
const require = createRequire(process.env.PW_PACKAGE || import.meta.url)
const { chromium, webkit, devices } = require('playwright')
const [BASE0 = 'https://acrb-asbl.github.io', OUT = 'porte-sortie'] = process.argv.slice(2)
const BASE = BASE0.replace(/\/$/, '')
const DIR = path.dirname(new URL(import.meta.url).pathname)
fs.mkdirSync(OUT, { recursive: true })
const SB = 'https://movoukcjirtjnqjgwndw.supabase.co', CLE = 'sb_publishable_jVXX4nAfC5F0wzj_FedaAQ_WhzzN_O6'
const PAGES = ['index.html', 'acrb/index.html', 'acrb/index-nl.html', 'acrb/annuaire.html', 'acrb/fiche.html', 'acrb/valider.html', 'acrb/confidentialite.html', 'espace/ca.html',
  'shopping/index.html', 'shopping/fiche.html', 'shopping/guide.html', 'quartier/index.html', 'stagiaires/index.html', 'espace/index.html', 'espace/commercant.html', 'espace/terrain.html', 'espace/signer.html', 'acrb/emplacements.html', 'acrb/domiciliation.html', 'shopping/c/2004445216.html', 'acrb/newsletter.html']
// faute du 25/11 : le bouton « Prix de l'aide de l'IA » coupé sur ordinateur et les rubriques suivantes inaccessibles ; la porte teste aussi l'écran d'ordinateur
const PROFILS = { iphone13: [webkit, devices['iPhone 13']], android: [chromium, devices['Pixel 7']], bureau: [chromium, { viewport: { width: 1366, height: 800 }, deviceScaleFactor: 1 }] }
const DANGER = /envoyer|supprim|retir|valider|signer|payer|publier|enregistr|émettre|emettre|confirmer|google|déconnect|deconnect|inscri|ajouter|créer|creer|adhérer|adherer|commander|voter|demander|ouvrir le vote|relier|déposer|deposer|annuler|lien de connexion|invitation/i
const ECRITURE = /\/rest\/v1\/rpc\/[a-z_]*(creer|ajout|maj|inscri|signal|adher|demande|soumet|enregistr|envoy|valid|retir|regler|import|bulk|utiliser|voter|annuler|pousser|rectifier|rappels)|\/rest\/v1\/(?!rpc)|\/storage\/v1\/object\/(?!sign|public)|\/functions\/v1\//i
// clé d'un rouge pour le cliquet : sans les chiffres qui varient d'une machine à l'autre (pixels, millisecondes)
// clé stable : sans pixels ni millisecondes, et le nom du commerce cliqué (tiré au hasard) remplacé par « fiche »
const cle = (pg, pr, x) => pg + '|' + pr + '|' + x.split(':')[0] + (/^(debordement|lent)/.test(x) ? '' : '|' + x.slice(x.indexOf(':') + 1, x.indexOf(':') + 60).replace(/\s+/g, ' ').replace(/« N° [^»]*»/, '« fiche »'))
const t0 = Date.now(), rouges = [], ecrans = [], bloquees = []

// santé : si le site ne répond pas, le test n'est pas valable (on ne conclut rien)
let sante = true
for (let i = 0; i < 3; i++) { try { const r = await fetch(BASE + '/index.html'); if (r.status >= 400) sante = false } catch { sante = false } }
if (!sante) { fs.writeFileSync(OUT + '/rapport.json', JSON.stringify({ base: BASE, valable: false })); console.log('FIN NON VALABLE : site injoignable'); process.exit(2) }

async function garde(ctx) {
  await ctx.route('**/*', r => {
    const q = r.request(), m = q.method(), u = q.url()
    if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return r.continue()
    if (u.startsWith(SB) && !ECRITURE.test(u)) return r.continue()   // lectures par fonction (annuaire, guide…)
    bloquees.push(m + ' ' + u.replace(SB, '').split('?')[0]); return r.abort()
  })
}

// faute du 25/11 (bouton « Signaler une erreur » caché sous « Demander une modification ») : un bouton fixe à l'écran doit rester visible et touchable, jamais recouvert par un autre
const CACHES_FIXES = () => [...document.querySelectorAll('button,a[href]')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').filter(e => { let z = e; while (z && z !== document.body) { if (getComputedStyle(z).position === 'fixed') return true; z = z.parentElement } return false })
  .filter(e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight) return false
    return [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 6, r.top + r.height / 2], [r.right - 6, r.top + r.height / 2]].filter(([x, y]) => x >= 0 && x <= innerWidth && y >= 0 && y <= innerHeight).some(([x, y]) => { const h = document.elementFromPoint(x, y); return h && !e.contains(h) && !h.contains(e) }) })
  .map(e => (e.innerText || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 40))
async function ecran(moteur, prof, pg) {
  const ctx = await moteur.newContext({ ...prof[1], locale: 'fr-BE' }); await garde(ctx)
  const p = await ctx.newPage(); const pb = []
  p.on('console', m => { if (m.type() === 'error' && !/ERR_ABORTED|ERR_FAILED|net::|Failed to load resource|access control checks/i.test(m.text())) pb.push('console:' + m.text().slice(0, 120)) })
  p.on('pageerror', e => { if (!/maps\.googleapis|maps\/api|Could not load "util"|access control checks/i.test(e.message)) pb.push('script:' + e.message.slice(0, 120)) })
  p.on('response', s => { const u = s.url(); if (s.status() >= 400 && (u.startsWith(BASE) || u.startsWith(SB)) && !u.endsWith('/favicon.ico')) pb.push('requete:' + s.status() + ' ' + u.replace(BASE, '').replace(SB, '').split('?')[0]) })
  p.on('dialog', d => d.dismiss().catch(() => {}))
  let st = 0; const s0 = Date.now()
  // GitHub Pages limite le nombre de requêtes (429) : on attend et on réessaie une fois avant de conclure (demande 125)
  for (let essai = 0; essai < 2; essai++) { try { const r = await p.goto(BASE + '/' + pg, { waitUntil: 'load', timeout: 30000 }); st = r ? r.status() : 0; await p.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {}) } catch (e) { pb.push('ouverture:' + e.message.slice(0, 80)) }
    if (st !== 429 || essai) break; await p.waitForTimeout(20000) }
  const ms = Date.now() - s0; await p.waitForTimeout(600)
  if (st >= 400) pb.push('http:' + st)
  // faute du 25/11 : sur téléphone le navigateur élargit sa fenêtre pour englober une page trop large ; le débordement se mesure contre la largeur de l'écran
  const LARG = prof[1].viewport.width
  const m = await p.evaluate((W) => ({ texte: document.body.innerText.trim().length, debord: Math.max(document.documentElement.scrollWidth, innerWidth) - W,
    // bouton ou lien coupé par un conteneur qui défile ou masque (barre d'onglets) : on ne le voit pas, on ne l'atteint pas
    caches: [...document.querySelectorAll('a,button,[role=tab]')].filter(e => e.offsetParent !== null && e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(); let a = e.parentElement
      while (a && a !== document.body) { const cs = getComputedStyle(a); if (/(auto|scroll|hidden)/.test(cs.overflowX)) { const q = a.getBoundingClientRect(); if (r.right > q.right + 2 || r.left < q.left - 2) return (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 40) } a = a.parentElement }
      return null }).filter(Boolean),
    liens: [...new Set([...document.querySelectorAll('a[href]')].map(a => a.href.split('#')[0]))] }), LARG).catch(() => ({ texte: 0, debord: 0, liens: [] }))
  for (const t of await p.evaluate(CACHES_FIXES).catch(() => [])) pb.push('bouton caché:« ' + t + ' » recouvert par un autre')
  if (m.texte < 40) pb.push('vide:ecran vide')
  if (m.debord > 2) pb.push('debordement:' + m.debord + ' px')
  // sur téléphone on fait défiler du doigt ; sur ordinateur, un bouton hors du cadre d'une barre qui défile est introuvable
  if (prof[2] === 'bureau') for (const t of [...new Set(m.caches || [])].slice(0, 5)) pb.push('bouton coupé:« ' + t + ' »')
  // un lien est vérifié deux fois avant de conclure : une coupure passagère de l'hébergeur n'est pas un lien cassé (retour arrière à tort du 11/12, demande 125)
  for (const l of m.liens) { if (!l.startsWith(BASE + '/')) continue; let st = 0
    for (let essai = 0; essai < 3; essai++) { try { const g = await ctx.request.get(l, { timeout: 15000 }); st = g.status() } catch { st = 0 } if (st && st < 400) break; if (st >= 400 && st !== 429 && st < 500) break; await new Promise(r => setTimeout(r, 4000 * (essai + 1))) }
    if (!st) pb.push('lien:injoignable ' + l.replace(BASE, '')); else if (st >= 400) pb.push('lien:' + st + ' ' + l.replace(BASE, '')) }
  const sel = 'button:visible,[role=button]:visible,summary:visible,[role=tab]:visible'
  const n = Math.min(await p.locator(sel).count().catch(() => 0), 30); let clics = 0
  for (let i = 0; i < n; i++) {
    const el = p.locator(sel).nth(i)
    let info; try { info = await el.evaluate(e => ({ t: (e.innerText || e.getAttribute('aria-label') || e.title || '').trim().slice(0, 40), sub: e.tagName === 'BUTTON' && (e.type || 'submit') === 'submit' && !!e.form })) } catch { continue }
    if (info.sub || DANGER.test(info.t)) continue
    const avant = pb.length, u0 = p.url()
    try { await el.click({ timeout: 2500 }); clics++; await p.waitForTimeout(300) } catch { continue }
    if (pb.length > avant) pb.push('clic:« ' + info.t + ' »')
    if (p.url().split('#')[0] !== u0.split('#')[0]) { await p.goto(u0, { waitUntil: 'load', timeout: 20000 }).catch(() => {}); await p.waitForTimeout(400) }
  }
  // 28/11 (récidive NL #contact : 36 px de débordement invisible au premier onglet) : chaque section affichée à part (data-page) est mesurée
  // une à une ; sur le site de l'association, chaque élément visible doit avoir son explication (demande 18).
  const sansAide = () => p.evaluate(() => [...document.querySelectorAll('a[href],button,summary,select,input:not([type=hidden]),textarea')].filter(e => e.offsetParent !== null && e.getClientRects().length && !e.closest('[data-aide]') && !e.classList.contains('aide-btn')).map(e => (e.innerText || e.getAttribute('aria-label') || e.placeholder || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40))).catch(() => [])
  if (/^(acrb\/index|shopping\/(index|fiche|guide)|quartier\/|stagiaires\/)/.test(pg)) for (const t of (await sansAide()).slice(0, 3)) pb.push('sans explication au survol:« ' + t + ' » (page)')
  for (const sid of await p.$$eval('[data-page][id]', l => l.map(x => x.id)).catch(() => [])) {
    await p.evaluate(h => { location.hash = h }, '#' + sid).catch(() => {}); await p.waitForTimeout(250)
    const d = await p.evaluate(W => Math.max(document.documentElement.scrollWidth, innerWidth) - W, LARG).catch(() => 0)
    if (d > 2) pb.push('debordement:' + d + ' px (#' + sid + ')')
    if (/^(acrb\/index|shopping\/(index|fiche|guide)|quartier\/|stagiaires\/)/.test(pg)) for (const t of (await p.evaluate(() => [...document.querySelectorAll('a[href],button,summary,select,input:not([type=hidden]),textarea')].filter(e => e.offsetParent !== null && e.getClientRects().length && !e.closest('[data-aide]') && !e.classList.contains('aide-btn')).map(e => (e.innerText || e.getAttribute('aria-label') || e.placeholder || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40))).catch(() => [])).slice(0, 3)) pb.push('sans explication au survol:« ' + t + ' » (#' + sid + ')')
  }
  // ordre du cerveau 1464 (28/11, grille humaine) : liens et boutons d'au moins 32 px (hors liens dans une phrase), texte d'au moins 12 px, aucun texte coupé par « … ».
  if (/^(acrb\/|shopping\/|quartier\/|stagiaires\/|espace\/(index|commercant)?)/.test(pg) || pg === '') {
    const g = await p.evaluate(() => { const out = []; const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && (e.offsetParent !== null || cs.position === 'fixed') }
      const nm = e => (e.getAttribute('aria-label') || e.innerText || e.value || e.id || '').trim().replace(/\s+/g, ' ').slice(0, 40)
      for (const e of document.querySelectorAll('a[href],button,input:not([type=hidden]),select,[role=button]')) { if (!vis(e) || e.closest('.leaflet-container') || e.tabIndex < 0) continue; const r = e.getBoundingClientRect(); const pe = e.parentElement
        if (/^(P|LI|SPAN|SMALL|DD|TD)$/.test(pe.tagName) && pe.innerText.trim().length > e.innerText.trim().length + 3 && !pe.closest('nav,header,.topbar,.top,footer')) continue
        if (r.height < 32 || r.width < 32) { const l = e.closest('label'); const rr = l ? l.getBoundingClientRect() : r; if (rr.height < 32 || rr.width < 32) out.push('petit ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' « ' + nm(e) + ' »') } }
      for (const e of document.querySelectorAll('h1,h2,h3,h4,h5,p,span,a,button,b,strong,small,li,td,th,label,div,i,em,mark,time,dd,dt')) { if (!vis(e) || e.closest('.leaflet-container,[aria-hidden=true]')) continue; if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue; const cs = getComputedStyle(e)
        if (parseFloat(cs.fontSize) < 12) out.push('texte ' + cs.fontSize + ' « ' + nm(e) + ' »')
        if (cs.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 2) out.push('coupé « ' + nm(e) + ' »') }
      return [...new Set(out)].slice(0, 6) })
    for (const x of g) pb.push('grille:' + x)
  }
  // 03/12 (Karim) : « Signaler une erreur » ne doit jamais faire perdre de vue ce que l'utilisateur veut signaler.
  // On descend au milieu de la page, on note le bloc regardé, on ouvre le cadre : la page ne bouge pas et ce bloc reste visible au-dessus du cadre.
  if (await p.locator('#sg_btn').count().catch(() => 0)) {
    try {
      await p.goto(BASE + '/' + pg, { waitUntil: 'load', timeout: 20000 }); await p.waitForTimeout(400)
      // 03/12 soir : une page qui se recharge en continu (annuaire en ligne) faussait la mesure -> 3 essais ; rouge seulement si les 3 échouent (un vrai défaut échoue à chaque fois).
      let r = null, ok = false
      for (let essai = 0; essai < 3 && !ok; essai++) {
        r = await p.evaluate(async () => { const h = document.documentElement.scrollHeight; scrollTo({ top: Math.max(0, h / 2 - innerHeight / 2), behavior: 'instant' }); await new Promise(f => setTimeout(f, 900))
          const b = document.getElementById('sg_btn'); if (!b || b.hidden || scrollY < 50) return null
          const vu = document.elementFromPoint(innerWidth / 2, innerHeight * 0.3); if (!vu) return null; const t0 = vu.getBoundingClientRect().top
          await new Promise(f => setTimeout(f, 300)); if (!vu.isConnected || Math.abs(vu.getBoundingClientRect().top - t0) > 4) return { instable: true }
          b.click(); await new Promise(f => setTimeout(f, 400))
          if (!vu.isConnected) { document.getElementById('sg_x').click(); return { instable: true } }
          const q = vu.getBoundingClientRect(), pn = document.getElementById('sg_pan').getBoundingClientRect(), bouge = Math.abs(q.top - t0); document.getElementById('sg_x').click()
          return { bouge, visible: q.top < pn.top - 10 && q.bottom > 0 } })
        ok = !r || (!r.instable && r.bouge <= 60 && r.visible)
        if (!ok) await p.waitForTimeout(700)
      }
      if (!ok && r && !r.instable) pb.push('signaler: le contenu regardé disparaît de l\'écran à l\'ouverture du cadre')
    } catch (e) {}
  }
  // LOI 26 (Karim 03/12, ordre bus 5018) : toute liste de lieux propose « Autour de moi », du plus proche au plus loin.
  if (/^(acrb\/|shopping\/|quartier\/|stagiaires\/)/.test(pg) || pg === '') {
    const l26 = await p.evaluate(() => { const rx = /^(Rue|Place|Avenue|Av\.|Boulevard|Bd|Chaussée|Quai|Square|Galerie|Impasse|[A-Z][a-zé]+(straat|laan|plein))\b[^,]{0,60}\d/
      const cartes = new Set(); document.querySelectorAll('body *').forEach(e => { if (e.children.length === 0 && rx.test((e.textContent || '').trim())) { const c = e.closest('article,li,.card,[class*=card],[class*=shop],tr'); if (c) cartes.add(c) } })
      const iti = document.querySelectorAll('a[href*="google.com/maps"],a[href*="maps.apple"],a[href^="geo:"]').length
      const bouton = [...document.querySelectorAll('button,a,[role=button]')].some(e => /autour de moi|près de moi|pres de moi|rond mij|in de buurt|near me/i.test((e.innerText || '') + ' ' + (e.getAttribute('aria-label') || '') + ' ' + (e.title || '')))
      return { n: Math.max(cartes.size, iti), bouton } }).catch(() => null)
    if (l26 && l26.n >= 3 && !l26.bouton) pb.push('loi26: ' + l26.n + ' lieux listés sans bouton « Autour de moi »')
  }
  // Demande 101 (Karim 04/12) : anonymat des administrateurs sur toute page publique. Les noms ne sont jamais écrits ici : seulement leurs empreintes.
  if (!/^espace\//.test(pg)) {
    const ANON = new Set(["b6b242be52bc901d","b6f008d6e8080a64","307fe0c51ba21fb5","0df4086dab199d95","e8eb7ca1369dbcd2","14deee0352f069b4","1e62bf418f95e9e8","76713d747de6bbd1","5fdeaf017176c790","b599bea547428ae1","67ba72fea24a6dc2","f046cae6090e73c9","f8bca1d7f19c5fbe","3553a650fc4e169b","f0c433a7322143c8","cdf71c4adfeaa380","aed32c53fbebedfc","d871714a4fb0b9e6","6f8f6695bc1dba44","0ae40de329b7ffc4","aa893e6368b99289"])
    const txt = await p.evaluate(() => document.body.textContent + ' ' + document.title).catch(() => '')
    const mots = txt.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim().split(' ')
    const { createHash } = await import('node:crypto')
    const h = t => createHash('sha256').update(t).digest('hex').slice(0, 16)
    let trouve = 0
    for (let i = 0; i < mots.length; i++) for (let k = 1; k <= 3 && i + k <= mots.length; k++) if (ANON.has(h(mots.slice(i, i + k).join(' ')))) trouve++
    if (trouve) pb.push('anonymat: ' + trouve + ' nom(s) d\'administrateur visible(s) sur une page publique')
  }
  // ordre du cerveau 1122 (28/11, test humain) : après Entrée dans une recherche, le mot tapé reste lisible (champ ni écrasé ni recouvert)
  // et aucun bloc hors sujet (« À la une », vitrine) ne reste au-dessus des résultats.
  if (await p.locator('input[type=search]:visible').count().catch(() => 0)) {
    try {
      await p.goto(BASE + '/' + pg, { waitUntil: 'load', timeout: 20000 }); await p.waitForTimeout(500)
      const qs = p.locator('input[type=search]:visible').first(); const w0 = (await qs.boundingBox()).width
      await qs.click(); await qs.fill(''); await p.keyboard.type('caftan'); await p.keyboard.press('Enter'); await p.waitForTimeout(1500)
      const r = await qs.evaluate((e, w0) => { const b = e.getBoundingClientRect(); const x = b.left + Math.min(40, b.width / 3), y = b.top + b.height / 2; const h = document.elementFromPoint(x, y)
        return { val: e.value, larg: b.width, w0, couvert: !!h && h !== e && !e.contains(h), aide: !!(e.parentNode.querySelector('.aide-sous')),
          horsSujet: [...document.querySelectorAll('#featured,#vitrine')].filter(x => !x.hidden && x.offsetParent !== null).map(x => x.id) } }, w0)
      if (r.val !== 'caftan' || r.larg < Math.min(120, r.w0 * 0.6) || r.couvert || r.aide) pb.push('recherche:mot tapé illisible après Entrée (largeur ' + Math.round(r.larg) + ' px)')
      for (const id of r.horsSujet) pb.push('recherche:bloc hors sujet visible (#' + id + ')')
    } catch (e) { pb.push('recherche:parcours impossible ' + e.message.slice(0, 60)) }
  }
  await p.screenshot({ path: `${OUT}/${prof[2]}_${pg.replace(/\//g, '_')}.png` }).catch(() => {})
  await ctx.close()
  const uniq = [...new Set(pb)]
  ecrans.push({ page: pg, profil: prof[2], http: st, ms, clics, problemes: uniq })
  for (const x of uniq) rouges.push(cle(pg, prof[2], x))
  console.log(`${uniq.length ? 'ROUGE' : 'vert '} ${prof[2].padEnd(8)} ${pg.padEnd(26)} ${st} ${ms} ms, ${clics} clics${uniq.length ? ' | ' + uniq.join(' ; ') : ''}`)
}

// parcours du trésorier : vraie page de l'espace, session et réponses de la base simulées dans le navigateur (aucune requête ne part)
async function tresorier(moteur, prof) {
  const ctx = await moteur.newContext({ ...prof[1], locale: 'fr-BE' }); const pb = []
  const user = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'robot-tresorier@example.invalid', app_metadata: { provider: 'google' }, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' }
  const now = Math.floor(Date.now() / 1000)
  const sess = { access_token: 'robot.' + now, token_type: 'bearer', expires_in: 3600, expires_at: now + 3600, refresh_token: 'robot', user }
  await ctx.addInitScript(s => { try { localStorage.setItem('sb-movoukcjirtjnqjgwndw-auth-token', s) } catch (e) {} }, JSON.stringify(sess))
  await ctx.route(SB + '/**', r => {
    const u = r.request().url()
    if (/\/auth\/v1\/user/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(user) })
    if (/\/auth\/v1\/token/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(sess) })
    if (/rpc\/acrb_mes_roles/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(['tresorier', 'ca', 'admin', 'fondateur', 'commercant', 'terrain_troncon']) })
    if (/rpc\/acrb_scrutins_liste/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ moi: 3, en_attente: [], scrutins: [{ id: 1, titre: 'Essai porte', statut: 'ouvert', secret: true, electeurs: [{ id: 3, nom: 'Robot' }], offres: [{ id: 1, prestataire: 'Offre A', notes: [] }, { id: 2, prestataire: 'Offre B', notes: [] }], bulletins: [], cree_le: '2026-01-01T00:00:00Z' }] }) })
    if (/rpc\/acrb_note_offre/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: 'null' })
    if (/rpc\/acrb_journees_liste/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ journees: [{ id: 1, jour: '2027-04-10', statut: 'a_confirmer', source: 'Essai porte' }, { id: 2, jour: '2027-05-01', statut: 'a_confirmer', source: 'Essai porte' }, { id: 3, jour: '2027-06-19', statut: 'confirmee', confirmee_le: '2026-11-27T20:00:00Z', source: 'Essai porte' }], groupes: [{ id: 1, organisation: 'Association essai Paris', type: 'association', pays: 'France', ville: 'Paris', email: 'groupe@example.invalid', statut: 'actif', source: 'formulaire', taille_groupe: 50, interets: ['journees'], cree_le: '2026-11-27T20:00:00Z' }], alertes_en_attente: 0 }) })
    if (/rpc\/acrb_journee_confirmer/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ courriels_prepares: 1 }) })
    if (/rpc\/acrb_groupe_inscrire/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 2, organisation: 'Groupe porte' }) })
    if (/rpc\/acrb_pingen_etat/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ relie: false, courriers: [] }) })
    if (/rpc\//.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    if (/\/rest\/v1\//.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
    return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
  })
  const p = await ctx.newPage()
  p.on('pageerror', e => { if (!/maps\.googleapis|maps\/api|Could not load "util"|access control checks/i.test(e.message)) pb.push('script:' + e.message.slice(0, 120)) })
  await p.goto(BASE + '/espace/index.html', { waitUntil: 'load', timeout: 30000 }).catch(e => pb.push('ouverture:' + e.message.slice(0, 80)))
  await p.waitForFunction(() => /Trésorier/.test((document.getElementById('who_s') || {}).innerText || '') && (document.getElementById('co_lien') || {}).innerText !== 'Chargement…', null, { timeout: 20000 }).catch(() => {})
  await p.waitForTimeout(800)
  // chaque rubrique s'atteint par le menu, comme un humain : la section, puis la rubrique ; on vérifie qu'elle s'affiche
  const vis = id => p.evaluate(i => { const x = document.getElementById(i); return !!x && x.offsetParent !== null }, id).catch(() => false)
  const ouvrir = async id => {
    const h = await p.evaluate(i => { const a = document.querySelector('.nv [data-nav-go="' + i + '"]'); return a ? a.getAttribute('href') : '' }, id).catch(() => '')
    if (!h) return vis(id)
    const sec = h.split('/').slice(0, 2).join('/')
    try { await p.click(`.nv .r1 a[href="${sec}"]`, { timeout: 4000 }); await p.waitForTimeout(150)
      if (await p.isVisible(`.nv .r2 a[href="${h}"]`)) { await p.click(`.nv .r2 a[href="${h}"]`, { timeout: 4000 }); await p.waitForTimeout(150) } } catch (e) { pb.push('menu:' + id + ' inaccessible') }
    return vis(id)
  }
  const v = await p.evaluate(() => ({ acces: (document.getElementById('who_s') || {}).innerText || '', treso: document.body.classList.contains('treso'), menu: !!document.querySelector('.nv:not([hidden]) .r1 a') })).catch(() => ({}))
  if (!v.menu) pb.push('menu:absent')
  v.cotisations = await ouvrir('c_fac'); v.facturer = (await vis('fac_nouv')) || (await vis('facadd'))  // 05/12 : « Facture rapide » repliée sous l'unique bouton « Nouvelle facture » (demande 110)
  v.votes = await ouvrir('c_votes')
  // faute du 18/11 : un bouton qui agit sans rien montrer près de lui passe pour mort. Chaque bouton d'enregistrement doit afficher sa confirmation à côté de lui.
  try { await p.fill('#vo_nt_1', 'note de la porte'); await p.click('[data-note="1"]', { timeout: 4000 })
    await p.waitForFunction(() => { const e = document.getElementById('vo_nok_1'); if (!e || !/Enregistrée/.test(e.innerText)) return false; const r = e.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight }, null, { timeout: 6000 })
  } catch (e) { pb.push('bouton muet:Enregistrer ma note (aucune confirmation visible à côté)') }
  // demande 58 (27/11) : « Confirmée par la commune » en deux touchers, puis confirmation visible à côté (INV-001)
  v.journees = await ouvrir('c_jour')
  try { await p.click('[data-cf="1"]', { timeout: 4000 }); await p.click('[data-cf="1"]', { timeout: 4000 })
    await p.waitForFunction(() => { const e = document.querySelector('#jc_msg [role=status]'); if (!e) return false; const r = e.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight }, null, { timeout: 5000 })
  } catch (e) { pb.push('bouton muet:Confirmée par la commune (aucune confirmation visible)') }
  v.groupes = await ouvrir('c_grp')
  v.courrier = await ouvrir('c_courrier'); v.relier = (await vis('co_form')) || await p.evaluate(() => (document.getElementById('co_cfg') || {}).open === true).catch(() => false)
  v.debord = await p.evaluate((W) => Math.max(document.documentElement.scrollWidth, innerWidth) - W, prof[1].viewport.width).catch(() => 0)
  for (const t of await p.evaluate(CACHES_FIXES).catch(() => [])) pb.push('bouton caché:« ' + t + ' » recouvert par un autre')
  // faute du 25/11 : chaque section du menu, puis chacune de ses rubriques, doit être visible en entier et cliquable (pas coupée, pas cachée sous un défilement)
  const sections = await p.$$eval('.nv .r1 a', l => l.map(a => a.getAttribute('href'))).catch(() => [])
  for (const sec of sections) {
    try { await p.click(`.nv .r1 a[href="${sec}"]`, { timeout: 4000 }); await p.waitForTimeout(200) } catch { pb.push('menu:section « ' + sec + ' » non cliquable'); continue }
    const coupes = await p.evaluate(() => { const nv = document.querySelector('.nv'), q = nv.getBoundingClientRect()
      return [...nv.querySelectorAll('.r2 a')].filter(a => a.offsetParent !== null).filter(a => { const r = a.getBoundingClientRect(); let z = a.parentElement, coupe = r.right > q.right + 1 || r.left < q.left - 1
        while (!coupe && z && z !== nv) { const cs = getComputedStyle(z); if (/(auto|scroll|hidden)/.test(cs.overflowX)) { const w = z.getBoundingClientRect(); coupe = r.right > w.right + 1 || r.left < w.left - 1 } z = z.parentElement }
        return coupe }).map(a => a.innerText.trim().slice(0, 40)) }).catch(() => [])
    for (const t of coupes) pb.push('menu:rubrique coupée ou inaccessible « ' + t + ' »')
    // récidive du 25/11 : chaque onglet, rubrique, bouton, lien, liste ou volet visible doit avoir son petit carré d'explication au survol
    const rubs = await p.$$eval('.nv .r2 a', l => l.map(a => a.getAttribute('href'))).catch(() => [])
    for (const r of (rubs.length ? rubs : [null])) {
      if (r) { await p.click(`.nv .r2 a[href="${r}"]`, { timeout: 3000 }).catch(() => {}); await p.waitForTimeout(350); /* modules de Gestion chargés à la demande (demande 132, lot 6) : on laisse le module arriver et son aide s'attacher */ await p.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {}); await p.waitForTimeout(250) }
      const sans = await p.evaluate(() => [...document.querySelectorAll('a[href],button,summary,select,[role=tab]')].filter(e => e.offsetParent !== null && e.getClientRects().length && !e.closest('[data-aide]') && !e.classList.contains('aide-btn')).map(e => (e.innerText || e.getAttribute('aria-label') || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40))).catch(() => [])
      for (const t of sans.slice(0, 5)) pb.push('sans explication au survol:« ' + t + ' » (' + (r || sec) + ')')
      // faute du 25/11 : champ ou bouton écrasé (trop étroit pour être lu ou tapé, texte qui déborde de son bouton)
      const ecrases = await p.evaluate(() => [...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=file]),select,textarea,button,a.btn')].filter(e => e.offsetParent !== null && e.getClientRects().length).filter(e => { const r = e.getBoundingClientRect(); if (r.width < 1) return false
        const t = (e.innerText || e.placeholder || '').trim(); return (/INPUT|SELECT|TEXTAREA/.test(e.tagName) ? (r.width < 56 || r.height < 30) : (r.width < 24 && t.length > 2)) || (e.tagName !== 'INPUT' && e.tagName !== 'SELECT' && e.tagName !== 'TEXTAREA' && e.scrollWidth > e.clientWidth + 3) }).map(e => (e.innerText || e.placeholder || e.name || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40))).catch(() => [])
      for (const t of ecrases.slice(0, 5)) pb.push('élément écrasé:« ' + t + ' » (' + (r || sec) + ')')
    }
  }
  if (!/Trésorier/.test(v.acces || '')) pb.push('tresorier:rôle non affiché')
  if (!v.treso) pb.push('tresorier:mode trésorier inactif')
  if (!v.cotisations || !v.facturer) pb.push('tresorier:facturation invisible')
  if (!v.votes) pb.push('tresorier:votes invisibles')
  if (!v.courrier || !v.relier) pb.push('tresorier:courrier postal invisible')
  if (!v.journees) pb.push('tresorier:journées commerçantes invisibles')
  if (!v.groupes) pb.push('tresorier:groupes de visiteurs invisibles')
  if (v.debord > 2) pb.push('debordement:' + v.debord + ' px')
  await p.screenshot({ path: `${OUT}/${prof[2]}_parcours_tresorier.png` }).catch(() => {})
  await ctx.close()
  ecrans.push({ page: 'parcours-tresorier', profil: prof[2], etat: v, problemes: pb })
  for (const x of pb) rouges.push(cle('parcours-tresorier', prof[2], x))
  console.log(`${pb.length ? 'ROUGE' : 'vert '} ${prof[2].padEnd(8)} parcours du trésorier${pb.length ? ' | ' + pb.join(' ; ') : ''}`)
}


// récidive du 26/11 (barre d'onglets de « Mon espace commerçant » coupée sur ordinateur : « Mes coordonnées » et « Historique » hors cadre) :
// les écrans CONNECTÉS n'étaient jamais regardés par la porte. Chaque espace connecté est ouvert avec une session simulée, chaque onglet
// est ouvert, et les mêmes contrôles visuels s'appliquent : débordement, bouton coupé par son conteneur, bouton caché, élément écrasé.
const ESPACE_COM = { personnes: [{ id: '00000000-0000-4000-8000-0000000000a1', nom: 'Robot Porte', prenom: 'Robot', email: 'robot-connecte@example.invalid', gsm: '+32400000000', langue: 'fr' }],
  magasins: [{ id: '00000000-0000-4000-8000-0000000000b1', enseigne: 'Commerce de la porte', rue: 'Rue de Brabant', numero: '1', code_postal: '1030', commune: 'Schaerbeek', rubrique: 'Mode', statut: 'actif', valide: false, cree_le: '2026-11-01T10:00:00Z' }],
  societes: [{ id: '00000000-0000-4000-8000-0000000000c1', denomination: 'Société de la porte', forme: 'SRL', bce: '0000.000.000' }], photos: [], factures: [], versions: [], journal: [], reglages: {} }
const CONNECTES = [['espace/commercant.html', ['commercant'], { acrb_mon_espace: ESPACE_COM, acrb_dom_etat: { nom: 'Robot Porte', actif: true, voies: { mollie: true, banque: true }, creancier: { nom: 'ACRB asbl', adresse: 'Rue de Brabant, 1030 Schaerbeek', ics: 'BE25ZZZ0468701030' }, delai_jours: 5, mandat: null, adresse: '1 Rue de Brabant, 1030 Schaerbeek', a_payer: [{ id: 1, numero: 'F-2027-0001', objet: 'Cotisation 2027', montant: 200, echeance: '2027-01-31', prelevement: null }], prelevements: [] }, acrb_jc_moi: [{ id: 1, jour: '2027-04-10', statut: 'confirmee', en_regle: true, cloture: false, tire: false, vacants: 3, dates: { externes_avant: '2027-03-11', facades_avant: '2027-03-21', cloture: '2027-03-24', tirage: '2027-03-26', paiement_avant: '2027-04-02' }, magasins: [{ id: '00000000-0000-4000-8000-0000000000b1', enseigne: 'Commerce de la porte', numero: '1', facade: false, candidature: null }, { id: '00000000-0000-4000-8000-0000000000b2', enseigne: 'Deuxième commerce de la porte, nom long', numero: '212', facade: true, candidature: { id: 7, statut: 'acceptee', rang: null, emplacement: null } }] }, { id: 2, jour: '2027-05-01', statut: 'a_confirmer', en_regle: false, cloture: false, tire: false, vacants: 0, dates: { externes_avant: '2027-04-01', facades_avant: '2027-04-11', cloture: '2027-04-14', tirage: '2027-04-16', paiement_avant: '2027-04-23' }, magasins: [] }], acrb_candidature_etat: { eligibilite: { membre: false, annee: '2026', en_poste: 6, places: 9, vacants: 0, voie: 'election', prochaine_ag: { id: 1, numero: 'AG-ESSAI', date: '2027-01-21', convocation_avant: '2027-01-06' } }, candidatures: [] } }], ['espace/terrain.html', ['ca', 'admin'], {}]]
async function connecte(moteur, prof, pg, roles, rep) {
  const ctx = await moteur.newContext({ ...prof[1], locale: 'fr-BE' }); const pb = []
  const user = { id: '00000000-0000-4000-8000-000000000002', aud: 'authenticated', role: 'authenticated', email: 'robot-connecte@example.invalid', app_metadata: { provider: 'google' }, user_metadata: { full_name: 'Robot Porte' }, created_at: '2026-01-01T00:00:00Z' }
  const now = Math.floor(Date.now() / 1000), sess = { access_token: 'robot.' + now, token_type: 'bearer', expires_in: 3600, expires_at: now + 3600, refresh_token: 'robot', user }
  await ctx.addInitScript(s => { try { localStorage.setItem('sb-movoukcjirtjnqjgwndw-auth-token', s) } catch (e) {} }, JSON.stringify(sess))
  await ctx.route(SB + '/**', r => { const u = r.request().url(), j = o => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) })
    if (/\/auth\/v1\/user/.test(u)) return j(user); if (/\/auth\/v1\/token/.test(u)) return j(sess); if (/rpc\/acrb_mes_roles/.test(u)) return j(roles)
    const f = (u.match(/rpc\/([a-z_]+)/) || [])[1]; if (f && rep && rep[f] !== undefined) return j(rep[f])
    if (/rpc\//.test(u) || /\/rest\/v1\//.test(u)) return j([]); return j({}) })
  const p = await ctx.newPage()
  p.on('pageerror', e => { if (!/maps\.googleapis|maps\/api|Could not load "util"|access control checks/i.test(e.message)) pb.push('script:' + e.message.slice(0, 120)) })
  await p.goto(BASE + '/' + pg, { waitUntil: 'load', timeout: 30000 }).catch(e => pb.push('ouverture:' + e.message.slice(0, 80)))
  await p.waitForTimeout(2500)
  const W = prof[1].viewport.width
  const regarde = async (ou) => {
    const m = await p.evaluate((W) => ({ debord: Math.max(document.documentElement.scrollWidth, innerWidth) - W,
      coupes: [...document.querySelectorAll('a,button,[role=tab]')].filter(e => e.offsetParent !== null && e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(); let a = e.parentElement
        while (a && a !== document.body) { const cs = getComputedStyle(a); if (/(auto|scroll|hidden)/.test(cs.overflowX) && !/(x|both)/.test(cs.scrollSnapType || '')) { const q = a.getBoundingClientRect(); if (r.right > q.right + 2 || r.left < q.left - 2) return (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 40) } a = a.parentElement }
        return null }).filter(Boolean),
      ecrases: [...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=file]),select,textarea,button,a.btn')].filter(e => e.offsetParent !== null && e.getClientRects().length).filter(e => { const r = e.getBoundingClientRect(); const t = (e.innerText || e.placeholder || '').trim()
        return (/INPUT|SELECT|TEXTAREA/.test(e.tagName) ? (r.width < 56 || r.height < 30) : (r.width < 24 && t.length > 2)) || (!/INPUT|SELECT|TEXTAREA/.test(e.tagName) && e.scrollWidth > e.clientWidth + 3) }).map(e => (e.innerText || e.placeholder || e.name || e.tagName).trim().slice(0, 40)) }), W).catch(() => ({ debord: 0, coupes: [], ecrases: [] }))
    if (m.debord > 2) pb.push('debordement:' + m.debord + ' px (' + ou + ')')
    for (const t of [...new Set(m.coupes)].slice(0, 5)) pb.push('bouton coupé:« ' + t + ' » (' + ou + ')')
    for (const t of [...new Set(m.ecrases)].slice(0, 5)) pb.push('élément écrasé:« ' + t + ' » (' + ou + ')')
    for (const t of await p.evaluate(CACHES_FIXES).catch(() => [])) pb.push('bouton caché:« ' + t + ' » recouvert par un autre (' + ou + ')')
  }
  await regarde('ouverture')
  const onglets = await p.$$eval('[role=tab],.tabs button', l => l.filter(e => e.offsetParent !== null).map((e, i) => i)).catch(() => [])
  for (const i of onglets.slice(0, 15)) { try { await p.locator('[role=tab]:visible,.tabs button:visible').nth(i).click({ timeout: 3000 }); await p.waitForTimeout(350); await regarde('onglet ' + (i + 1)) } catch { pb.push('onglet:' + (i + 1) + ' non cliquable') } }
  await p.screenshot({ path: `${OUT}/${prof[2]}_connecte_${pg.replace(/\//g, '_')}.png` }).catch(() => {})
  await ctx.close()
  const uniq = [...new Set(pb)]
  ecrans.push({ page: 'connecte:' + pg, profil: prof[2], problemes: uniq })
  for (const x of uniq) rouges.push(cle('connecte:' + pg, prof[2], x))
  console.log(`${uniq.length ? 'ROUGE' : 'vert '} ${prof[2].padEnd(8)} connecté ${pg}${uniq.length ? ' | ' + uniq.join(' ; ') : ''}`)
}

const wk = await webkit.launch(), ch = await chromium.launch()
setTimeout(() => { console.log('FIN ROUGE : la porte a dépassé 20 minutes'); process.exit(1) }, 20 * 60 * 1000).unref()
const moteurs = { iphone13: wk, android: ch, bureau: ch }
for (const [k, v] of Object.entries(PROFILS)) v[2] = k
const jobs = []
for (const k of Object.keys(PROFILS)) { if (process.env.PORTE_SEUL === 'connecte') { for (const [pg, ro, rep] of CONNECTES) jobs.push(() => connecte(moteurs[k], PROFILS[k], pg, ro, rep)); continue }
  for (const pg of PAGES) jobs.push(() => ecran(moteurs[k], PROFILS[k], pg)); jobs.push(() => tresorier(moteurs[k], PROFILS[k])); for (const [pg, ro, rep] of CONNECTES) jobs.push(() => connecte(moteurs[k], PROFILS[k], pg, ro, rep)) }
// chaque écran a 2 minutes au plus : un écran qui fige devient un rouge, jamais une porte bloquée
const delai = (f, n) => { let t; return Promise.race([f(), new Promise(r => { t = setTimeout(() => { rouges.push('delai|' + n + '|fige'); console.log('ROUGE délai dépassé ' + n); r() }, 120000) })]).finally(() => clearTimeout(t)) }
let i = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (i < jobs.length) { const k = i++; await delai(jobs[k], 'tache-' + k) } }))
await wk.close(); await ch.close()

// données d'essai restantes dans la vraie base
let essais = null
try { const r = await fetch(SB + '/rest/v1/rpc/acrb_essais_restants', { method: 'POST', headers: { apikey: CLE, Authorization: 'Bearer ' + CLE, 'Content-Type': 'application/json' }, body: '{}' })
  essais = await r.json(); if (!r.ok) throw new Error(JSON.stringify(essais)) } catch (e) { rouges.push('base|-|essais|vérification impossible'); console.log('ROUGE données d’essai : vérification impossible ' + e.message) }
if (essais) { const reste = Object.entries(essais).filter(([, n]) => n > 0); for (const [k, n] of reste) rouges.push('base|-|essais|' + k); console.log(`${reste.length ? 'ROUGE' : 'vert '} données d'essai restantes : ${JSON.stringify(essais)}`) }
// contrôle des comptes (ordre du cerveau 302, B4) : SIGNAL orange, non bloquant, tant que le fondateur n'a pas décidé la recopie des comptes (B5)
let comptes = null
try { const r = await fetch(SB + '/rest/v1/rpc/acrb_porte_comptes', { method: 'POST', headers: { apikey: CLE, Authorization: 'Bearer ' + CLE, 'Content-Type': 'application/json' }, body: '{}' })
  comptes = await r.json(); if (!r.ok) throw new Error(JSON.stringify(comptes)) } catch (e) { comptes = null; console.log('ORANGE comptes : vérification impossible ' + e.message) }
if (comptes) console.log(`${comptes.acces_sans_compte > 0 ? 'ORANGE' : 'vert  '} comptes : ${comptes.comptes} compte(s), ${comptes.acces_actifs} accès actif(s), ${comptes.acces_sans_compte} accès sans compte (signal, non bloquant)`)
if (bloquees.length) console.log('écritures bloquées par la garde : ' + [...new Set(bloquees)].join(', '))

// limite de GitHub (429) : un écran refusé par l'hébergeur n'est pas testé ; ses constats sont « non valables », jamais des rouges (demande 125 : 96 faux tickets les 10-11/12)
const limite = r => /\|429\b|\|requete\|429|« GitHub Pages »/.test(r)
const ecranDe = r => r.split('|').slice(0, 2).join('|')
const ecransLimites = new Set(rouges.filter(limite).map(ecranDe))
const limites = [...new Set(rouges.filter(r => ecransLimites.has(ecranDe(r))))]
for (let k = rouges.length - 1; k >= 0; k--) if (ecransLimites.has(ecranDe(rouges[k]))) rouges.splice(k, 1)
if (limites.length) console.log(`NON VALABLE (limite de l'hébergeur, 429) : ${ecransLimites.size} écran(s) non testé(s) : ${[...ecransLimites].join(', ')}`)
// cliquet
const connus = fs.existsSync(DIR + '/rouges-connus.json') ? JSON.parse(fs.readFileSync(DIR + '/rouges-connus.json', 'utf8')) : []
const nouveaux = [...new Set(rouges)].filter(r => !connus.includes(r))
const gueris = connus.filter(r => !rouges.includes(r) && !ecransLimites.has(ecranDe(r)))
fs.writeFileSync(OUT + '/rapport.json', JSON.stringify({ base: BASE, valable: true, secondes: Math.round((Date.now() - t0) / 1000), ecrans, rouges: [...new Set(rouges)], nouveaux, gueris, limites, ecransLimites: [...ecransLimites], ecrituresBloquees: [...new Set(bloquees)], essais, comptes }, null, 1))
fs.writeFileSync(OUT + '/nouveaux.txt', nouveaux.join('\n'))
console.log(`FIN ${nouveaux.length ? 'ROUGE' : 'VERT'} : ${ecrans.length} écrans, ${rouges.length} rouge(s) dont ${nouveaux.length} nouveau(x), ${gueris.length} guéri(s), ${bloquees.length} écriture(s) bloquée(s), ${Math.round((Date.now() - t0) / 1000)} s`)
if (nouveaux.length) console.log('NOUVEAUX ROUGES :\n' + nouveaux.join('\n'))
process.exit(nouveaux.length ? 1 : 0)
