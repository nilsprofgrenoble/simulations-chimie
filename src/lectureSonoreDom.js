// Extraction du texte d'une carte de parcours : partagée par le bouton de lecture sonore et par la fabrication des enregistrements
// (les deux doivent produire EXACTEMENT les mêmes phrases, donc les mêmes empreintes).
import { prononcer, decouperPhrases, empreinte, texteOral } from "./lectureSonore";

const BLOCS = new Set(['div', 'p', 'li', 'ul', 'ol', 'br', 'tr', 'td', 'details', 'summary', 'h1', 'h2', 'h3', 'h4']);

// Texte d'un bloc tel qu'à l'écran, avec la correspondance entre positions du texte et nœuds du DOM.
// Une formule (MathML) devient un caractère \uE000 ; les schémas et pictos sont ignorés.
export function extraire(el) {
  let texte = '';
  const segs = [];
  const virtuel = c => { segs.push({ noeud: null, debut: texte.length }); texte += c; };
  const aller = n => {
    if (n.nodeType === 3) { segs.push({ noeud: n, debut: texte.length }); texte += n.nodeValue; return; }
    if (n.nodeType !== 1) return;
    const t = n.nodeName.toLowerCase();
    if (t === 'math') { virtuel('\uE000'); return; }
    if (['svg', 'script', 'style', 'button', 'input'].includes(t) || n.getAttribute('aria-hidden') === 'true') return;
    n.childNodes.forEach(aller);
    if (BLOCS.has(t)) virtuel(' ');
  };
  aller(el);
  return { texte, segs };
}

export function longueur(s) { return s.noeud ? s.noeud.nodeValue.length : 1; }

// Plage DOM correspondant aux positions [debut, fin[ du texte extrait
export function plage(segs, debut, fin) {
  let a = segs.findIndex(s => s.noeud && s.debut + longueur(s) > debut);
  let b = -1;
  for (let k = segs.length - 1; k >= 0; k--) if (segs[k].noeud && segs[k].debut < fin) { b = k; break; }
  if (a < 0 || b < 0 || a > b) return null;
  const r = document.createRange();
  r.setStart(segs[a].noeud, Math.max(0, debut - segs[a].debut));
  r.setEnd(segs[b].noeud, Math.min(longueur(segs[b]), fin - segs[b].debut));
  return r;
}


// Phrases à lire d'une carte : blocs marqués data-lecture, dans l'ordre de l'écran
export function phrasesDeLaCarte(racine) {
  const blocs = Array.from(racine ? racine.querySelectorAll('[data-lecture]') : []);
  const phrases = [];
  blocs.forEach(bloc => {
    const { texte, segs } = extraire(bloc);
    decouperPhrases(texte).forEach(p => { const parle = prononcer(texteOral(p.texte)); if (parle) phrases.push({ ...p, bloc, segs, parle, h: empreinte(parle) }); });
  });
  return { phrases, blocs };
}
