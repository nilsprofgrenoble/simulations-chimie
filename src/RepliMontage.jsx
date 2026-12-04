import { useEffect } from 'react';
import './repliMontage.css';

// Téléphone, parcours guidé : quand la question commence à plus de 1,5 écran du haut parce qu'un gros bloc de présentation
// (montage, matériel, atelier) est placé avant elle, ce bloc est replié par défaut derrière un bouton « Voir le montage ».
// Rien n'est supprimé : le bloc reste dans la page (simplement masqué), il se rouvre à tout moment, et ses réglages sont conservés.
const TELEPHONE = typeof window !== 'undefined' ? window.matchMedia('(max-width: 700px)') : null;
const ECRANS = 1.5, HAUT_MIN = 0.45; // la question doit commencer au-delà de 1,5 écran ; un bloc replié fait au moins 45 % de l'écran

function repere(carte) {
  const H = window.innerHeight;
  if (carte.getBoundingClientRect().top + window.scrollY <= ECRANS * H) return [];
  for (let e = carte; e && e.id !== 'zone-simulation'; e = e.parentElement) {
    const p = e.parentElement; if (!p) break;
    const hauts = [];
    for (const c of p.children) {
      if (c === e) break;
      if (c.contains(carte) || c.classList.contains('repli-bouton')) continue;
      if (c.getBoundingClientRect().height >= HAUT_MIN * H) hauts.push(c);
    }
    if (hauts.length) return hauts;
  }
  return [];
}

function actualiser() {
  const marques = [...document.querySelectorAll('[data-repli]')];
  const carte = document.querySelector('#zone-simulation [data-carte-parcours]');
  if (!TELEPHONE || !TELEPHONE.matches || !carte) { nettoyer(); return; }
  let blocs = marques;
  if (!blocs.length) { blocs = repere(carte); blocs.forEach((b) => b.setAttribute('data-repli', '')); }
  if (!blocs.length) return;
  const premier = blocs[0];
  let bouton = premier.previousElementSibling;
  if (!bouton || !bouton.classList.contains('repli-bouton')) {
    document.querySelectorAll('.repli-bouton').forEach((b) => b.remove());
    bouton = document.createElement('button'); bouton.type = 'button'; bouton.className = 'repli-bouton';
    bouton.addEventListener('click', () => {
      const ouvre = !premier.hasAttribute('data-repli-ouvert');
      blocs.forEach((b) => { if (ouvre) b.setAttribute('data-repli-ouvert', ''); else b.removeAttribute('data-repli-ouvert'); });
      majTexte(bouton, ouvre);
    });
    premier.before(bouton);
  }
  majTexte(bouton, premier.hasAttribute('data-repli-ouvert'));
}
function majTexte(bouton, ouvert) {
  const t = ouvert ? 'Masquer le montage ▴' : 'Voir le montage ▾';
  if (bouton.textContent !== t) { bouton.textContent = t; bouton.setAttribute('aria-expanded', String(ouvert)); }
}
function nettoyer() {
  document.querySelectorAll('.repli-bouton').forEach((b) => b.remove());
  document.querySelectorAll('[data-repli]').forEach((b) => { b.removeAttribute('data-repli'); b.removeAttribute('data-repli-ouvert'); });
}

export default function RepliMontage({ cle }) {
  useEffect(() => {
    if (!TELEPHONE) return undefined;
    nettoyer();
    let t = null;
    const planifier = () => { clearTimeout(t); t = setTimeout(actualiser, 400); };
    const obs = new MutationObserver(planifier);
    obs.observe(document.getElementById('zone-simulation') || document.body, { childList: true, subtree: true });
    TELEPHONE.addEventListener('change', planifier);
    planifier();
    return () => { obs.disconnect(); clearTimeout(t); TELEPHONE.removeEventListener('change', planifier); nettoyer(); };
  }, [cle]);
  return null;
}
