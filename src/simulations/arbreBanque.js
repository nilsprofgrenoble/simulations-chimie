// Arbre niveau → rubrique → [sous-rubrique] → chapitre des banques de questions en direct (pur, sans React ; utilisé par ChoixChapitreBanque.jsx).
// On reprend la hiérarchie et l'ordre du menu du site (src/chapitres.js) ; seuls les chapitres qui ont une banque apparaissent.
import { CHAPITRES, NIVEAUX_CHAPITRES } from "../chapitres.js";

const norm = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function arbreBanque(banque) {
  const connus = CHAPITRES.filter(c => banque[c.id]);
  const hors = Object.keys(banque).filter(id => !connus.some(c => c.id === id)).map(id => ({ id, niveau: banque[id].niveau, rubrique: banque[id].rubrique || 'Autres' }));   // sécurité : banque sans chapitre dans le menu
  const niveaux = [];
  for (const c of [...connus, ...hors]) {
    const n = NIVEAUX_CHAPITRES.find(x => x.key === c.niveau);
    let niv = niveaux.find(x => x.key === c.niveau);
    if (!niv) { niv = { key: c.niveau, label: n?.label || c.niveau, rubriques: [] }; niveaux.push(niv); }
    let rub = niv.rubriques.find(r => r.nom === c.rubrique);
    if (!rub) { rub = { nom: c.rubrique, groupes: [] }; niv.rubriques.push(rub); }
    const sous = c.sousRubrique || '';
    let g = rub.groupes.find(x => x.sous === sous);
    if (!g) { g = { sous, chapitres: [] }; rub.groupes.push(g); }
    const b = banque[c.id];
    g.chapitres.push({ id: c.id, titre: b.titre, nb: b.questions.length, themes: b.themes.map(t => t[1]), rubrique: c.rubrique, sous });
  }
  const ordreNiv = NIVEAUX_CHAPITRES.map(n => n.key);
  return niveaux.sort((a, b) => ordreNiv.indexOf(a.key) - ordreNiv.indexOf(b.key));
}

// Filtre l'arbre selon la recherche (tous les mots doivent se retrouver) ; sans recherche, renvoie l'arbre entier.
export function filtrerArbre(arbre, recherche) {
  const mots = norm(recherche).split(/\s+/).filter(Boolean);
  if (!mots.length) return arbre;
  const ok = c => { const t = norm([c.titre, c.rubrique, c.sous, ...c.themes].join(' ')); return mots.every(m => t.includes(m)); };
  return arbre
    .map(n => ({ ...n, rubriques: n.rubriques.map(r => ({ ...r, groupes: r.groupes.map(g => ({ ...g, chapitres: g.chapitres.filter(ok) })).filter(g => g.chapitres.length) })).filter(r => r.groupes.length) }))
    .filter(n => n.rubriques.length);
}

