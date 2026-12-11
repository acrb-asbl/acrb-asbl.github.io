// FILE QUI SE REMPLIT SEULE : chaque rouge devient une tâche de correction (ticket GitHub), sans doublon.
// Usage : node .porte/file.mjs <dossier-sortie>  (lit rapport-robot.json, porte/rapport.json, alerte-valeur.md)
import fs from 'fs'
import { etiquette, ouverts as listeOuverts, ticket, fermer } from './github.mjs'
// Demande 125 : un refus de l'hébergeur (429) n'est jamais un défaut ; un ticket dont le rouge a disparu se ferme seul.
export const limite = t => /\b429\b|« GitHub Pages »/.test(t)
const D = process.argv[2] || 'sortie-nuit'
for (const [n, c] of [['correction', 'd73a4a'], ['retour-arriere', 'b60205'], ['robot', '0e8a16']]) await etiquette(n, c)
const liste = await listeOuverts(), ouverts = liste.map(i => i.titre)
const taches = []
const lire = f => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null
const robot = lire(D + '/robot/rapport.json')
if (robot && robot.valable) for (const r of robot.rouges || []) for (const p of r.problemes) taches.push({ titre: `[robot] ${r.url} : ${p.slice(0, 90)}`, corps: `Écran : https://acrb-asbl.github.io/acrb${r.url}\nProblème : ${p}\nTrouvé par le robot universel de la nuit (lecture seule).`, labels: 'correction,robot' })
const porte = lire(D + '/porte/rapport.json')
if (porte && porte.valable) for (const r of porte.rouges || []) taches.push({ titre: `[porte] ${r.slice(0, 110)}`, corps: `Rouge trouvé par la porte sur le site en ligne${(porte.nouveaux || []).includes(r) ? ' (nouveau)' : ' (déjà connu, toléré par le cliquet)'}.\nClé : ${r}`, labels: 'correction' })
if (fs.existsSync(D + '/alerte-valeur.md')) taches.push({ titre: `[valeur] Baisse d'activité ${new Date(Date.now() - 864e5).toISOString().slice(0, 10)}`, corps: fs.readFileSync(D + '/alerte-valeur.md', 'utf8'), labels: 'retour-arriere' })
let crees = 0, limitees = 0, fermes = 0
for (let k = taches.length - 1; k >= 0; k--) if (limite(taches[k].titre)) { taches.splice(k, 1); limitees++ }
const voulus = new Set(taches.map(t => t.titre))
// fermeture des tickets guéris : seulement si les deux rapports de la nuit sont valables (sinon on ne conclut rien)
if (robot && robot.valable && porte && porte.valable) for (const i of liste) {
  if (!/^\[(porte|robot)\] /.test(i.titre) || voulus.has(i.titre)) continue
  if (/Retour arrière automatique/.test(i.titre)) continue
  await fermer(i.n, limite(i.titre) ? 'Fermé automatiquement : refus temporaire de l’hébergeur (429), pas un défaut du site (demande 125).' : 'Fermé automatiquement : ce rouge n’apparaît plus dans la veille de la nuit (robot et porte valables). Il se rouvrira seul s’il revient.'); fermes++ }
for (const t of taches) { if (ouverts.includes(t.titre)) continue; await ticket(t.titre, t.corps, t.labels.split(',')); ouverts.push(t.titre); crees++ }
console.log(`${taches.length} rouge(s), ${crees} nouvelle(s) tâche(s) de correction créée(s), ${fermes} ticket(s) guéri(s) fermé(s), ${limitees} constat(s) non valable(s) (429) écarté(s)`)
fs.writeFileSync(D + '/file.json', JSON.stringify({ rouges: taches.length, crees, fermes, limitees, ouverts: liste.length - fermes + crees }))
