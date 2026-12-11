// Banc de la file de corrections (demande 125) : faux GitHub en mémoire, aucun appel réseau.
// Usage : node .porte/banc_file.mjs   → « TOUS VERTS »
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process'
const ici = path.dirname(new URL(import.meta.url).pathname)
let ok = 0, ko = 0; const v = (c, m) => { c ? ok++ : ko++; console.log((c ? 'vert ' : 'ROUGE') + ' ' + m) }
function cas(nom, { robot, porte, ouverts }) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'bancfile-'))
  fs.mkdirSync(d + '/robot'); fs.mkdirSync(d + '/porte')
  fs.writeFileSync(d + '/robot/rapport.json', JSON.stringify(robot)); fs.writeFileSync(d + '/porte/rapport.json', JSON.stringify(porte))
  fs.writeFileSync(d + '/etat.json', JSON.stringify({ ouverts, appels: [] }))
  // faux fetch chargé avant file.mjs : il lit et écrit etat.json
  fs.writeFileSync(d + '/faux.mjs', `import fs from 'fs'; const F=${JSON.stringify(d + '/etat.json')};
globalThis.fetch = async (u, o = {}) => { const e = JSON.parse(fs.readFileSync(F,'utf8')); const m = o.method || 'GET', p = u.replace(/^.*\\/repos\\/[^/]+\\/[^/]+/, ''); e.appels.push(m + ' ' + p); let rep = {};
  if (m === 'GET' && p.startsWith('/issues?')) rep = /page=1\\b/.test(p) ? e.ouverts.map(i => ({ number: i.n, title: i.titre })) : [];
  if (m === 'POST' && p === '/issues') { const b = JSON.parse(o.body); e.ouverts.push({ n: 1000 + e.ouverts.length, titre: b.title }); e.crees = (e.crees || []).concat(b.title) }
  if (m === 'PATCH') { const n = +p.split('/')[2]; e.ouverts = e.ouverts.filter(i => i.n !== n); e.fermes = (e.fermes || []).concat(n) }
  fs.writeFileSync(F, JSON.stringify(e)); return { ok: true, status: 200, json: async () => rep, text: async () => '' } }`)
  execFileSync(process.execPath, ['--import', d + '/faux.mjs', ici + '/file.mjs', d], { env: { ...process.env, GH_TOKEN: 'x' }, stdio: 'pipe' })
  return JSON.parse(fs.readFileSync(d + '/etat.json', 'utf8'))
}
const R = t => '[porte] ' + t
// 1. nuit normale
let e = cas('normal', {
  robot: { valable: true, rouges: [] },
  porte: { valable: true, rouges: ['a.html|bureau|http|429', 'b.html|android|grille|petit 75x14 « GitHub Pages »', 'c.html|bureau|debordement', 'd.html|bureau|lent'], nouveaux: [] },
  ouverts: [{ n: 1, titre: R('c.html|bureau|debordement') }, { n: 2, titre: R('x.html|bureau|lien|429 /acrb/') }, { n: 3, titre: R('vieux.html|bureau|debordement') }, { n: 4, titre: '[porte] Retour arrière automatique du abc1234' }, { n: 5, titre: 'Question humaine sans préfixe' }]
})
v(!(e.crees || []).some(t => /429|GitHub Pages/.test(t)), 'aucun ticket créé pour un refus de l’hébergeur (429 / page « GitHub Pages »)')
v((e.crees || []).includes(R('d.html|bureau|lent')), 'un vrai rouge nouveau devient un ticket')
v(!(e.crees || []).includes(R('c.html|bureau|debordement')), 'pas de doublon pour un rouge déjà en ticket')
v((e.fermes || []).includes(2), 'l’ancien faux ticket 429 est fermé')
v((e.fermes || []).includes(3), 'le ticket dont le rouge a disparu est fermé')
v(!(e.fermes || []).includes(1), 'le ticket d’un rouge toujours présent reste ouvert')
v(!(e.fermes || []).includes(4), 'un ticket de retour arrière n’est jamais fermé seul')
v(!(e.fermes || []).includes(5), 'un ticket écrit par un humain n’est jamais fermé seul')
// 2. porte non valable : on ne ferme rien
e = cas('nonvalable', { robot: { valable: true, rouges: [] }, porte: { valable: false }, ouverts: [{ n: 3, titre: R('vieux.html|bureau|debordement') }] })
v(!(e.fermes || []).length, 'nuit non valable : aucun ticket fermé (on ne conclut rien)')
// 3. logique « écran limité » de la porte, recopiée telle quelle
const src = fs.readFileSync(ici + '/porte.mjs', 'utf8')
const ligne = src.split('\n').find(l => l.startsWith('const limite = r =>')); v(!!ligne, 'la porte contient la règle des écrans limités')
const limite = eval(ligne.replace('const limite = ', '(') + ')')
v(limite('a|bureau|http|429') && limite('a|bureau|lien|429 /acrb/') && limite('a|bureau|requete|429 /x') && limite('a|bureau|grille|petit 75x14 « GitHub Pages »'), 'porte : 429 et page d’erreur de l’hébergeur reconnus')
v(!limite('a|bureau|http|404') && !limite('a|bureau|lent') && !limite('a|bureau|requete|500 /x'), 'porte : un vrai défaut (404, 500, lenteur) reste un rouge')
v(/st !== 429 \|\| essai/.test(src), 'porte : un écran refusé (429) est réessayé une fois après 20 s')
v(/for \(let essai = 0; essai < 3; essai\+\+\)/.test(src) && /lien:injoignable/.test(src), 'porte : un lien injoignable est revérifié (3 essais) avant de devenir un rouge (retour arrière à tort du 11/12)')
{ const vs = fs.readFileSync(ici + '/valeur.mjs', 'utf8'), l = vs.split('\n').find(x => x.startsWith('const tri = ')); const avant = [475, 2, 2, 2, 2, 7, 4].map(total => ({ total }))
  const moy = eval(l.replace(/^const tri = /, '(() => { const tri = ').replace(/, moy = (.*)$/, '; return $1 })()'))
  v(moy === 2 && !(2 < moy / 2), 'valeur : un pic isolé (import du 06/12) ne fait plus croire à une chute d’activité (médiane = 2)') }
console.log(ko ? `ROUGE : ${ko} échec(s) sur ${ok + ko}` : `TOUS VERTS : ${ok} contrôles`); process.exit(ko ? 1 : 0)
