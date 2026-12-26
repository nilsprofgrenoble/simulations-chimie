import { useEffect } from 'react';
import './sceneGuide.css';

// Point 3 (téléphone) : en parcours guidé, le schéma (la « scène » manipulée) est repéré à partir de la carte de question :
// c'est, sur le plus proche ancêtre commun, la branche voisine qui contient un grand schéma. Si elle vient APRÈS la carte,
// on la marque (data-scene-haut) ; le CSS la colle en bas de l'écran, en taille réduite, avec un bouton pour la replier.
// Seul l'ordre d'affichage change (CSS « order »), le contenu et le code des simulations ne sont pas touchés.
const grandSchema = (c) => [...c.querySelectorAll('svg, canvas, img')].some((e) => {
  if (e.closest('button, [data-carte-parcours], [data-pari]')) return false;
  const r = e.getBoundingClientRect(); return r.width >= 150 && r.height >= 90;
});
// Petit bouton « Replier / Voir le schéma » ajouté dans la scène (hors React : ajouté à nouveau s'il disparaît)
const lirePlie = () => { try { return window.localStorage.getItem('scene-plie') === '1'; } catch { return false; } };
function ajouterBouton(C) {
  let bouton = C.querySelector(':scope > .scene-bouton');
  if (!bouton) {
    bouton = document.createElement('button'); bouton.type = 'button'; bouton.className = 'scene-bouton';
    bouton.addEventListener('click', () => {
      const plie = !C.hasAttribute('data-scene-plie');
      if (plie) C.setAttribute('data-scene-plie', ''); else C.removeAttribute('data-scene-plie');
      bouton.textContent = plie ? 'Voir le schéma ▴' : 'Replier ▾'; bouton.setAttribute('aria-expanded', String(!plie));
      try { window.localStorage.setItem('scene-plie', plie ? '1' : '0'); } catch { /* stockage indisponible */ }
    });
    C.insertBefore(bouton, C.firstChild);
    if (lirePlie()) C.setAttribute('data-scene-plie', '');
  }
  const plie = C.hasAttribute('data-scene-plie'), txt = plie ? 'Voir le schéma ▴' : 'Replier ▾';
  if (bouton.textContent !== txt) { bouton.textContent = txt; bouton.setAttribute('aria-expanded', String(!plie)); }
}
// Légendes lisibles : un texte de schéma affiché sous 11 px à l'écran est agrandi, jusqu'à 11 px si cela ne fait pas chevaucher
// d'autres légendes (sinon 10, 9,5 ou 9 px), légende par légende. La taille est lue à l'écran, schéma réduit compris. Taille d'origine gardée dans data-fs0.
const PALIERS = [11, 10, 9.5, 9];
const chevauchements = (ts) => {
  const r = ts.map((t) => t.getBoundingClientRect()); let n = 0;
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
    if (r[i].width === 0 || r[j].width === 0) continue;
    if (r[i].left < r[j].right - 1 && r[j].left < r[i].right - 1 && r[i].top < r[j].bottom - 1 && r[j].top < r[i].bottom - 1) n++;
  }
  return n;
};
function agrandirTextes(C) {
  C.querySelectorAll('svg').forEach((svg) => {
    const ts = [...svg.querySelectorAll('text')].filter((t) => t.getScreenCTM && t.getScreenCTM() && t.getScreenCTM().a);
    if (!ts.length) return;
    const a = ts[0].getScreenCTM().a, cle = `${Math.round(a * 100)}:${ts.length}`;
    if (svg.dataset.fsCle === cle) return;
    ts.forEach((t) => { if (!t.dataset.fs0) t.dataset.fs0 = String(parseFloat(getComputedStyle(t).fontSize) || 0); });
    const fixer = (t, min) => { const fs0 = parseFloat(t.dataset.fs0), m = t.getScreenCTM().a; t.style.fontSize = min && fs0 * m < min ? `${(min / m).toFixed(2)}px` : ''; };
    ts.forEach((t) => fixer(t, 0));
    const base = chevauchements(ts);
    // légende par légende, de la plus petite à la plus grande : la plus grande taille (11, 10, 9,5 ou 9 px) qui ne crée aucun chevauchement
    [...ts].sort((x, y) => parseFloat(x.dataset.fs0) * x.getScreenCTM().a - parseFloat(y.dataset.fs0) * y.getScreenCTM().a).forEach((t) => {
      if (parseFloat(t.dataset.fs0) * t.getScreenCTM().a >= 11) return;
      for (const min of PALIERS) { fixer(t, min); if (chevauchements(ts) <= base) return; }
      fixer(t, 0);
    });
    svg.dataset.fsCle = cle;
  });
}
// Légende d'un schéma : bloc de texte placé APRÈS le dessin, sans aucun contrôle autour (un texte voisin d'un curseur ou d'un bouton n'est pas une légende)
const EN_LIGNE = new Set(['B', 'I', 'EM', 'STRONG', 'SUB', 'SUP', 'SPAN', 'MATH', 'BR', 'A', 'CODE', 'SMALL', 'MI', 'MN', 'MO', 'MROW', 'MSUB', 'MSUP', 'MSPACE']);
const CONTROLES = 'input, select, button, textarea';
function marquerLegendes(C) {
  const g = C.querySelector('svg, canvas, img'); if (!g) return;
  C.querySelectorAll('div, p, small, figcaption').forEach((e) => {
    if (e.hasAttribute('data-scene-legende')) return;
    if (g.contains(e) || e.contains(g) || !(g.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
    if (e.closest('svg, .scene-bouton, label') || e.textContent.trim().length < 15) return;
    if (e.querySelector('svg, canvas, img, ' + CONTROLES) || ![...e.children].every((c) => EN_LIGNE.has(c.tagName.toUpperCase()))) return;
    if (e.parentElement && e.parentElement.querySelector(CONTROLES)) return;
    e.setAttribute('data-scene-legende', '');
  });
}
// Schéma collé en bas : on n'affiche que le dessin ; à sa place normale (ou replié/libre), la légende reste visible
const cartes = new WeakMap();
function majLegendes() {
  const libre = !!racine.dataset.sceneLibre, bas = window.innerHeight - 50;
  document.querySelectorAll('[data-scene-haut]').forEach((C) => {
    const carte = cartes.get(C); if (!carte || !C.querySelector('[data-scene-legende]')) { C.removeAttribute('data-scene-compact'); return; }
    const compact = C.hasAttribute('data-scene-compact'), plein = compact ? Number(C.dataset.hPleine) : C.getBoundingClientRect().height;
    const collee = !libre && !C.hasAttribute('data-scene-plie') && carte.getBoundingClientRect().bottom + 8 + plein > bas + 1;
    if (collee && !compact) { C.dataset.hPleine = String(plein); C.setAttribute('data-scene-compact', ''); }
    else if (!collee && compact) C.removeAttribute('data-scene-compact');
  });
}
function reperer(zone) {
  const scenes = new Set(), parents = new Set();
  // ordinateur : rien à marquer (et on retire ce qui l'aurait été avant un changement de largeur)
  if (window.matchMedia('(max-width: 700px)').matches) zone.querySelectorAll('[data-carte-parcours]').forEach((carte) => {
    let branche = carte;
    while (branche.parentElement && branche.parentElement !== zone) {
      const A = branche.parentElement;
      const C = [...A.children].find((c) => c !== branche && (c.hasAttribute('data-scene-plie') || grandSchema(c)));
      if (C) {
        if (branche.compareDocumentPosition(C) & Node.DOCUMENT_POSITION_FOLLOWING) { scenes.add(C); parents.add(A); cartes.set(C, branche); }
        return;
      }
      branche = A;
    }
  });
  zone.querySelectorAll('[data-scene-haut]').forEach((e) => { if (!scenes.has(e)) { e.removeAttribute('data-scene-haut'); e.removeAttribute('data-scene-plie'); e.querySelector(':scope > .scene-bouton')?.remove(); } });
  zone.querySelectorAll('[data-scene-parent]').forEach((e) => { if (!parents.has(e)) { e.removeAttribute('data-scene-parent'); e.removeAttribute('data-scene-grille'); } });
  scenes.forEach((C) => { if (!C.hasAttribute('data-scene-haut')) C.setAttribute('data-scene-haut', ''); ajouterBouton(C); marquerLegendes(C); agrandirTextes(C); });
  majLegendes();
  parents.forEach((A) => {
    if (!A.hasAttribute('data-scene-parent')) A.setAttribute('data-scene-parent', '');
    // Parent en grille : un élément collant ne peut pas dépasser sa case ; on passe en colonne (même rendu, une seule colonne sur téléphone)
    if (!A.hasAttribute('data-scene-grille') && getComputedStyle(A).display === 'grid') A.setAttribute('data-scene-grille', '');
  });
}

// Case de réponse touchée : le schéma se décolle (html[data-scene-libre]) jusqu'à un défilement net ou un changement d'étape
const racine = document.documentElement;
function surFocus(e) {
  const t = e.target;
  if (!t || !t.matches || !t.matches('input:not([type="range"]):not([type="checkbox"]):not([type="radio"]), textarea') || !t.closest('#zone-simulation')) return;
  racine.dataset.sceneLibre = '1'; racine.dataset.sceneDepuis = String(Date.now()); racine.dataset.sceneY = String(Math.round(window.scrollY));
}
function surDefilement() {
  if (!racine.dataset.sceneLibre) return;
  const depuis = Number(racine.dataset.sceneDepuis);
  if (Date.now() - depuis < 1500) { racine.dataset.sceneY = String(Math.round(window.scrollY)); return; }   // le clavier fait défiler la page : on attend
  if (Math.abs(window.scrollY - Number(racine.dataset.sceneY)) > 80) liberer();
}
function liberer() { delete racine.dataset.sceneLibre; delete racine.dataset.sceneDepuis; delete racine.dataset.sceneY; }

export default function SceneGuide({ cle }) {
  useEffect(() => {
    document.addEventListener('focusin', surFocus);
    window.addEventListener('scroll', surDefilement, { passive: true });
    let image = null; const surImage = () => { if (image === null) image = requestAnimationFrame(() => { image = null; majLegendes(); document.querySelectorAll('[data-scene-haut]').forEach(agrandirTextes); }); };   // la taille du schéma change quand il se colle en haut : on recalcule les légendes agrandies
    window.addEventListener('scroll', surImage, { passive: true }); window.addEventListener('resize', surImage);
    let etape = null;
    const suivreEtape = () => { const c = document.querySelector('[data-carte-parcours]'); const v = c ? c.getAttribute('data-etape-parcours') : null; if (v !== etape) { etape = v; liberer(); document.querySelectorAll('[data-scene-compact]').forEach((e) => e.removeAttribute('data-scene-compact')); } };
    const minuteur = setInterval(suivreEtape, 500);
    return () => { document.removeEventListener('focusin', surFocus); window.removeEventListener('scroll', surDefilement); window.removeEventListener('scroll', surImage); window.removeEventListener('resize', surImage); clearInterval(minuteur); liberer(); };
  }, []);
  useEffect(() => {
    let attente = null;
    const balayer = () => { attente = null; const zone = document.getElementById('zone-simulation'); if (zone) reperer(zone); };
    const planifier = () => { if (attente === null) attente = setTimeout(balayer, 300); };
    planifier();
    const obs = new MutationObserver(planifier);
    obs.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', planifier);
    return () => { obs.disconnect(); window.removeEventListener('resize', planifier); if (attente !== null) clearTimeout(attente); };
  }, [cle]);
  return null;
}
