// Regard logique de la porte (ordre cerveau 1721, 28/11/2026 ; contrôle regard_logique.py du cerveau, fixé : les bulles en position fixe n'étaient jamais vues).
// Banc ordre 1721 : mode terrain connecté (session et base simulées), 3 appareils, regard logique + scénarios du fondateur.
import { createRequire } from 'module'; const require = createRequire(process.env.PW_PACKAGE || import.meta.url);
const { chromium, devices } = require('playwright'); import fs from 'fs'
const BASE = process.argv[2] || 'http://localhost:8771', OUT = process.argv[3] || '/tmp/t1721'; fs.mkdirSync(OUT, { recursive: true })
const SB = 'https://movoukcjirtjnqjgwndw.supabase.co'
const JS = String.raw`()=>{const out=[];const T=[...document.querySelectorAll('body *')].filter(e=>e.children.length===0&&e.getClientRects().length&&e.innerText&&e.innerText.trim());
const txt=T.map(e=>e.innerText.trim());
T.forEach((e,i)=>{const t=txt[i];/* ordre 1761 : noms propres à majuscule interne (OliGo, WhatsApp…) et « : » suivi d'un lien ou bouton ne sont pas des défauts */const tc=t.replace(/\b(OliGo|BelgiStat|GitHub|jsDelivr|DeepSeek|WhatsApp|YouTube|TikTok|LinkedIn|PayPal|iPhone|McDonald's|GoDaddy|OpenStreetMap)\b/g,'');if(/[a-zà-ÿ][A-Z][a-zà-ÿ]|\d[A-ZÀ-Ý][a-zà-ÿ]|[a-zà-ÿ]n°/.test(tc))out.push(['mots_colles',t.slice(0,80)]);
 if(/(·|-|,)\s*$/.test(t)||(/:\s*$/.test(t)&&!(e.nextElementSibling||(e.parentElement&&e.parentElement.nextElementSibling))))out.push(['separateur_orphelin',t.slice(0,80)]);
 if(/autres? activités? · n°|\bundefined\b|\bnull\b|\[object/i.test(t)||/\bNaN\b/.test(t))out.push(['nom_provisoire_ou_vide',t.slice(0,80)]);});
const corps=document.body.innerText;if(/\b0\s*\/\s*0\b/.test(corps)&&/(entièrement validé|tout est validé|terminé)/i.test(corps))out.push(['succes_sur_vide','0/0 affiché avec un message de réussite']);
const fixes=[...document.querySelectorAll('body *')].filter(e=>{const p=getComputedStyle(e).position;const cs=getComputedStyle(e);return(p==='fixed'||p==='sticky')&&cs.visibility!=='hidden'&&+cs.opacity>0.05&&e.getClientRects().length&&e.getBoundingClientRect().width<innerWidth*0.6});
fixes.forEach(f=>{const r=f.getBoundingClientRect();T.forEach(e=>{if(f.contains(e))return;const q=e.getBoundingClientRect();if(q.right>r.left&&q.left<r.right&&q.bottom>r.top&&q.top<r.bottom)out.push(['flottant_sur_texte',(f.innerText||f.className||f.tagName).slice(0,30)+' couvre « '+e.innerText.trim().slice(0,30)+' »'])})});
if(document.documentElement.scrollWidth>innerWidth+1)out.push(['debordement',document.documentElement.scrollWidth+'px']);
return out}`
const TIP = "()=>[...document.querySelectorAll('[role=tooltip],.tooltip,.tip,[class*=bulle],[class*=tooltip]')].filter(e=>!e.hidden&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&e.innerText.trim()).map(e=>e.innerText.trim().slice(0,90))"
const PROF = [['iPhoneSE', devices['iPhone SE']], ['Android', devices['Pixel 7']], ['PC1920', { viewport: { width: 1920, height: 1080 } }]]
let rouges = 0; const R = (p, m) => { rouges++; console.log('ROUGE', p, m) }
for (const [nom, dev] of PROF) {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...dev, locale: 'fr-BE' })
  const user = { id: 'u1', aud: 'authenticated', role: 'authenticated', email: 'robot@example.invalid', user_metadata: { full_name: 'karim E.' } }
  const now = Math.floor(Date.now() / 1000), sess = { access_token: 'robot.' + now, expires_at: now + 3600, user }
  await ctx.addInitScript(s => { try { localStorage.setItem('sb-movoukcjirtjnqjgwndw-auth-token', s); if (!localStorage.getItem('acrb_tr')) localStorage.setItem('acrb_tr', JSON.stringify(['RUE ROGIER', 6])) } catch (e) {} }, JSON.stringify(sess))
  await ctx.route(SB + '/**', r => { const u = r.request().url(), j = o => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) })
    if (/acrb_mes_roles/.test(u)) return j(['ca', 'admin']); if (/acrb_troncons_etat/.test(u)) return j({ equipe: true, troncons: [{ rue: 'RUE ROGIER', troncon: 6, attribution: { nom: 'karim E.', moi: true } }] })
    if (/acrb_troncon_valider|acrb_valider2/.test(u)) return j({ valide_le: '2026-11-28', n: 0 }); return j([]) })
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { console.log('  dialogue:', d.message().split('\n')[0].slice(0, 120)); d.dismiss() })
  await p.goto(BASE + '/espace/terrain.html', { waitUntil: 'load' }); await p.waitForTimeout(2500)
  const regard = async (etat) => { /* une bulle d'aide au survol suit la souris du robot, pas la page : on retire la souris et on attend que la bulle se ferme, comme pour les messages passagers */ await p.mouse.move(1, 1).catch(() => {}); await p.waitForFunction(() => ![...document.querySelectorAll('.aide-bulle')].some(b => !b.hidden && b.getClientRects().length), null, { timeout: 5000 }).catch(() => {}); await p.waitForFunction(() => ![...document.querySelectorAll('.toast')].some(t => +getComputedStyle(t).opacity > 0.05), null, { timeout: 7000 }).catch(() => {}); const f = await p.evaluate(eval(JS)); for (const x of f) R(nom + ' ' + etat, x.join(' : ')); await p.screenshot({ path: `${OUT}/${nom}_${etat}.png` }) }
  await regard('fiche')
  // 13 : prénom ; 12 : champ chercher entier
  const who = await p.textContent('#who'); if (!/^Karim E\./.test(who)) R(nom, 'prénom : ' + who)
  const q = await p.evaluate(() => { const r = document.getElementById('q').getBoundingClientRect(); return r.right <= innerWidth && r.width >= 110 }); if (!q) R(nom, 'champ Chercher coupé')
  // 10-11 : aucun ⚠ flottant
  const fl = await p.evaluate(() => getComputedStyle(document.getElementById('sg_btn')).position); if (fl === 'fixed') R(nom, 'bouton ⚠ flottant')
  const deb = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (deb > 1) R(nom, "débordement horizontal " + deb + " px")
  const coupe = await p.evaluate(() => [...document.querySelectorAll(".top button,.top input")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) }).map(e => e.id || e.innerText).join(", ")); if (coupe) R(nom, "barre du haut coupée : " + coupe)
  // 1-3 : bulles après des touchers / clics sur tous les boutons de la barre
  for (const sel of ['#where', '#pk_x', '#trnext', '#trprev', '#viewbtn', '#todo', '#viewbtn']) {
    try { const bb = await p.locator(sel).boundingBox({ timeout: 1500 }).catch(() => null); if (!bb) continue
      if (nom === 'PC1920') await p.click(sel, { timeout: 2000 }); else { await p.tap(sel, { timeout: 2000 }); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2) } // iOS simule un survol souris après le toucher
      await p.waitForTimeout(700); if (nom !== 'PC1920') { const v0 = await p.evaluate(eval(TIP)); if (v0.length) R(nom, `bulle affichée au toucher sur ${sel} : ${v0[0]}`); await p.tap('.wrap', { position: { x: 5, y: 5 }, timeout: 1500 }).catch(() => {}); await p.waitForTimeout(600) }
      const vis = await p.evaluate(eval(TIP)); if (vis.length && nom !== 'PC1920') R(nom, `bulle restée après ${sel} : ${vis[0]}`)
      if (nom === 'PC1920' && vis.length) { await p.mouse.move(5, 1000); await p.waitForTimeout(3300); const v2 = await p.evaluate(eval(TIP)); if (v2.length) R(nom, 'bulle restée après 3 s : ' + v2[0]) }
      const w = await p.textContent('#w_t'); for (const t of vis) { const m = t.match(/(Rue|Place|Avenue) [A-ZÀ-Ý][\w'\-]+( · Tronçon \d+)?/); if (m && !w.includes(m[0].replace(/^Vous travaillez sur · /, ''))) R(nom, 'bulle contredit l’écran : ' + t) }
    } catch (e) { }
  }
  await regard('liste')
  // 5-6 : chercher un tronçon vide (hors rayon) ; s'il n'y en a pas, forcer avec une recherche vide de résultat
  const vide = await p.evaluate(() => { for (const rk of STREETS) for (const t of (TR[rk] || [])) if (!trPool(rk, t.i).length) return [rk, t.i]; return null })
  if (vide) { await p.evaluate(v => setTr(v[0], v[1], true), vide); await p.waitForTimeout(400); const txt = await p.innerText('#main'); const ws = await p.textContent('#w_s')
    if (/validé/i.test(txt) || /0 \/ 0/.test(ws + txt)) R(nom, 'tronçon vide annoncé validé : ' + txt.slice(0, 80))
    if (!/Aucun commerce recensé ici/.test(txt)) R(nom, 'tronçon vide sans le bon message'); await regard('troncon_vide') }
  else console.log('  (aucun tronçon vide dans le rayon actuel)')
  // 7 : validation groupée sans passage = interdite
  await p.evaluate(() => { setTr('RUE ROGIER', 6, true); view = 'card'; render() }); await p.waitForTimeout(300)
  const td = await p.$('#trdone'); if (td) { await td.click(); await p.waitForTimeout(400); const t = await p.textContent('#toast'); if (!/au moins un commerce/.test(t)) R(nom, 'validation groupée sans passage acceptée : ' + t) }
  // 8-9 : nom provisoire et rubrique manquante dans la liste
  await p.evaluate(() => { todoOnly = false; setTr('RUE DE BRABANT', 0, true); view = 'list'; render() }); await p.waitForTimeout(400)
  const L = await p.innerText('#main'); if (/· n° \d+/.test(L.split('\n').filter(l => !/^Rue|^Place|^Avenue|^Tronçon/i.test(l)).join('\n'))) R(nom, 'nom provisoire « … · n° » encore affiché'); if (/ · \s*$/m.test(L)) R(nom, 'séparateur orphelin')
  await regard('liste_rue')
  // sélecteur de tronçons ouvert
  await p.evaluate(() => openPicker()); await p.waitForTimeout(400); await regard('selecteur')
  for (const e of errs) R(nom, 'erreur script : ' + e)
  await b.close(); console.log('fin', nom)
}
// Ordre 1761 : le même regard sur TOUTES les pages publiques, en iPhone 375 px (flottants sur texte, mots collés, séparateurs, valeurs vides, débordement)
{ const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'], locale: 'fr-BE' })
  await ctx.route('**/*', r => r.request().method() === 'GET' || r.request().method() === 'HEAD' ? r.continue() : r.abort())
  for (const pg of ['', 'acrb/index-nl.html', 'shopping/index.html', 'shopping/fiche.html', 'shopping/guide.html', 'quartier/index.html', 'stagiaires/index.html', 'espace/index.html', 'espace/signer.html', 'espace/decision.html', 'acrb/confidentialite.html']) {
    const p = await ctx.newPage(); await p.goto(BASE + '/' + pg, { waitUntil: 'load', timeout: 45000 }).catch(() => {}); await p.waitForTimeout(1800)
    for (const y of [0, 900, 2400]) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(250); const f = await p.evaluate(eval(JS)).catch(() => []); for (const x of f) R('public ' + (pg || 'accueil') + ' @' + y, x.join(' : ')) }
    // Faute du 29/11 (ronde BOUCLE-99 de 1 h 17) : un cadre ouvert ne doit jamais recouvrir les boutons de la page
    if (await p.$('#sg_btn')) { await p.evaluate(() => scrollTo(0, 0)); await p.click('#sg_btn', { timeout: 3000 }).catch(() => {}); await p.waitForTimeout(300)
      const cach = await p.evaluate(() => { const pn = document.getElementById('sg_pan'); if (!pn || pn.hidden) return []; return [...document.querySelectorAll('button,a[href],[role=button]')].filter(e => !pn.contains(e) && e.getClientRects().length).filter(e => { const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && pn.contains(t) }).map(e => (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 30)) })
      // 03/12 (Karim) : le cadre fixe en bas est permis s'il prend moins de la moitié de l'écran et si la page reçoit une marge égale (tout reste atteignable)
      const bas = await p.evaluate(() => { const pn = document.getElementById('sg_pan'); if (!pn || pn.hidden || getComputedStyle(pn).position !== 'fixed') return null; const h = pn.getBoundingClientRect().height; return { part: h / innerHeight, marge: parseFloat(getComputedStyle(document.body).paddingBottom) >= h - 4 } })
      if (bas) { if (bas.part > 0.5 || !bas.marge) R('public ' + (pg || 'accueil'), 'cadre Signaler : plus de la moitié de l\'écran ou contenu inatteignable (' + Math.round(bas.part * 100) + ' %)') }
      else if (cach.length) R('public ' + (pg || 'accueil'), 'cadre Signaler ouvert posé sur ' + cach.length + ' bouton(s) : ' + cach.slice(0, 3).join(', ')) }
    if (!pg) await p.screenshot({ path: `${OUT}/iPhone_accueil.png` }); await p.close() }
  await b.close(); console.log('fin pages publiques') }
console.log(rouges ? `FIN ROUGE : ${rouges} aberration(s) logique(s)` : 'FIN VERT : regard logique');process.exit(rouges ? 1 : 0)
