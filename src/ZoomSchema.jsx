import { useEffect } from 'react';
import './zoomSchema.css';

// Téléphone seulement : un schéma s'ouvre en plein écran (zoom à deux doigts, déplacement, double toucher, rotation du téléphone, bouton Fermer).
// Un petit bouton « agrandir » est ajouté sur chaque schéma ; un toucher direct sur un dessin FIXE (role="img", sans élément cliquable) l'ouvre aussi.
// Rien n'est modifié dans les simulations : on copie le dessin (le schéma d'origine reste en place, aucun comportement n'est touché).
const TELEPHONE = typeof window !== 'undefined' ? window.matchMedia('(max-width: 700px)') : null;
const BTN = 'zoom-schema-btn';

function eligible(svg) {
  if (!svg.isConnected || svg.closest('.zoom-ov, button, a, label, .scene-bouton, nav, header, .sans-zoom')) return false;
  if (!svg.closest('#zone-simulation')) return false;
  const r = svg.getBoundingClientRect();
  return r.width >= 140 && r.height >= 70 && svg.querySelector('text') !== null;
}

function ouvrir(source) {
  if (document.querySelector('.zoom-ov')) return;
  const ov = document.createElement('div'); ov.className = 'zoom-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Schéma en plein écran');
  const barre = document.createElement('div'); barre.className = 'zoom-barre';
  const aide = document.createElement('span'); aide.className = 'zoom-aide'; aide.textContent = 'Pincez pour zoomer · double toucher pour revenir';
  const fermer = document.createElement('button'); fermer.type = 'button'; fermer.className = 'zoom-fermer'; fermer.textContent = '✕ Fermer';
  barre.append(aide, fermer);
  const scene = document.createElement('div'); scene.className = 'zoom-scene';
  const pan = document.createElement('div'); pan.className = 'zoom-pan';
  const svg = source.cloneNode(true);
  svg.removeAttribute('width'); svg.removeAttribute('height');
  if (!svg.getAttribute('viewBox')) { const r = source.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${Math.round(r.width)} ${Math.round(r.height)}`); }
  svg.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id')); // pas d'identifiants en double dans la page
  ['max-width', 'max-height', 'min-width', 'min-height'].forEach((p) => svg.style.removeProperty(p));
  svg.classList.add('zoom-svg'); svg.setAttribute('aria-hidden', 'true');
  pan.append(svg); scene.append(pan); ov.append(barre, scene);
  document.body.append(ov);
  const ancienOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';

  // Zoom / déplacement : transform = translate(x,y) scale(s) autour du centre de la zone
  let s = 1, x = 0, y = 0;
  const pts = new Map(); let pince = null, dernierToucher = 0, bouge = false;
  const appliquer = () => {
    const w = scene.clientWidth, h = scene.clientHeight, mx = ((s - 1) * w) / 2, my = ((s - 1) * h) / 2;
    x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
    pan.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  };
  const centre = () => { const r = scene.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const debutPince = () => {
    const [a, b] = [...pts.values()], c = centre(), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    pince = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, s0: s, u: { x: (m.x - c.x - x) / s, y: (m.y - c.y - y) / s } };
  };
  scene.addEventListener('pointerdown', (e) => {
    scene.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); bouge = false;
    if (pts.size === 2) debutPince(); else pince = null;
  });
  scene.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) return;
    const nx = e.clientX, ny = e.clientY;
    if (pts.size === 2 && pince) {
      pts.set(e.pointerId, { x: nx, y: ny });
      const [a, b] = [...pts.values()], c = centre(), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      s = Math.max(1, Math.min(8, (pince.s0 * Math.hypot(a.x - b.x, a.y - b.y)) / pince.d0));
      x = m.x - c.x - s * pince.u.x; y = m.y - c.y - s * pince.u.y; bouge = true; appliquer();
    } else if (pts.size === 1 && s > 1) {
      x += nx - p.x; y += ny - p.y; pts.set(e.pointerId, { x: nx, y: ny }); bouge = true; appliquer();
    } else pts.set(e.pointerId, { x: nx, y: ny });
  });
  const fin = (e) => {
    const p = pts.get(e.pointerId); pts.delete(e.pointerId); if (pts.size < 2) pince = null;
    if (e.type === 'pointerup' && p && !bouge && pts.size === 0) { // double toucher : zoom ×2,5 à l'endroit touché, ou retour à 1
      const t = Date.now();
      if (t - dernierToucher < 320) {
        if (s > 1) { s = 1; x = 0; y = 0; } else { const c = centre(); s = 2.5; x = -(p.x - c.x) * (s - 1); y = -(p.y - c.y) * (s - 1); }
        appliquer(); dernierToucher = 0;
      } else dernierToucher = t;
    }
  };
  scene.addEventListener('pointerup', fin); scene.addEventListener('pointercancel', fin);
  const surRotation = () => { s = 1; x = 0; y = 0; appliquer(); }; // le schéma se réajuste seul à la nouvelle orientation
  window.addEventListener('resize', surRotation);
  const clavier = (e) => { if (e.key === 'Escape') fermerTout(); };
  document.addEventListener('keydown', clavier);
  function fermerTout() {
    window.removeEventListener('resize', surRotation); document.removeEventListener('keydown', clavier);
    document.documentElement.style.overflow = ancienOverflow; ov.remove();
  }
  fermer.addEventListener('click', fermerTout);
  fermer.focus({ preventScroll: true });
}

// Ajoute (ou retire) les boutons « agrandir »
function balayer() {
  const actif = TELEPHONE && TELEPHONE.matches;
  document.querySelectorAll('.' + BTN).forEach((b) => { const s = b.previousElementSibling; if (!actif || !s || s.tagName.toLowerCase() !== 'svg' || !eligible(s)) b.remove(); });
  if (!actif) return;
  document.querySelectorAll('#zone-simulation svg').forEach((svg) => {
    if (!eligible(svg)) return;
    const suivant = svg.nextElementSibling; if (suivant && suivant.classList.contains(BTN)) return;
    const parent = svg.parentElement; if (!parent) return;
    if (!parent.hasAttribute('data-zoom-parent') && getComputedStyle(parent).position === 'static') parent.setAttribute('data-zoom-parent', '');
    const b = document.createElement('button'); b.type = 'button'; b.className = BTN; b.textContent = '⤢'; b.setAttribute('aria-label', 'Agrandir le schéma en plein écran'); b.title = 'Agrandir le schéma';
    b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); ouvrir(svg); });
    svg.after(b);
  });
}

export default function ZoomSchema({ cle }) {
  useEffect(() => {
    if (!TELEPHONE) return undefined;
    let t = null;
    const planifier = () => { clearTimeout(t); t = setTimeout(balayer, 500); };
    const obs = new MutationObserver(planifier);
    const zone = document.getElementById('zone-simulation') || document.body;
    obs.observe(zone, { childList: true, subtree: true });
    // toucher direct sur un dessin fixe (aucun élément cliquable dedans)
    const surClic = (e) => {
      if (!TELEPHONE.matches || !(e.target instanceof Element)) return;
      const svg = e.target.closest('svg'); if (!svg || svg.getAttribute('role') !== 'img' || !eligible(svg)) return;
      for (let n = e.target; n && n !== svg.parentElement; n = n.parentElement) { if (getComputedStyle(n).cursor === 'pointer') return; }
      ouvrir(svg);
    };
    document.addEventListener('click', surClic);
    TELEPHONE.addEventListener('change', planifier);
    planifier();
    return () => { obs.disconnect(); clearTimeout(t); document.removeEventListener('click', surClic); TELEPHONE.removeEventListener('change', planifier); document.querySelectorAll('.' + BTN).forEach((b) => b.remove()); document.querySelectorAll('[data-zoom-parent]').forEach((e) => e.removeAttribute('data-zoom-parent')); };
  }, [cle]);
  return null;
}
