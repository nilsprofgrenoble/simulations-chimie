// ═══════════════════════════════════════════════════════════════════════════
//  PARCOURS D'ESSAI DES « QUESTIONS EN DIRECT » (page 349 et essai depuis « Mes classes »)
//  Un collègue découvre seul, chez lui, en deux minutes ; le lendemain il le fait avec ses élèves.
//   • AccueilEssai : ce qui va se passer (trois images), un seul bouton ;
//   • BandeauEssai : rappel discret pendant l'essai ;
//   • ConseilEssai : une phrase pour comprendre ce qu'on voit, selon l'étape ;
//   • FinEssai : bravo, puis les trois étapes pour le faire en classe (compte, chapitre, code).
//  Pictogrammes dessinés (Pictos.jsx), jamais d'emoji.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect } from "react";
import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { BANQUE_DIRECT } from "./directBanque";

const ACCENT = '#0b4f94', GRIS = '#475569', VERT = '#15803d';
const titreStyle = { fontFamily: "'Outfit', sans-serif", fontWeight: 800, letterSpacing: '-0.01em', color: '#0c1a2e', margin: 0, lineHeight: 1.2 };

// Trois étapes illustrées, côte à côte sur un grand écran, l'une sous l'autre sur un téléphone
export function EtapesIllustrees({ etapes, numerotees = false }) {
  return (
    <ol data-etapes-illustrees style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
      {etapes.map(({ icone, titre, texte, fait }, i) => (
        <li key={titre} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', padding: '14px 16px', background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 16, opacity: fait ? 0.6 : 1 }}>
          <span aria-hidden="true" style={{ position: 'relative', flex: 'none', width: 56, height: 56, borderRadius: 16, background: '#eaf2fb', color: ACCENT, display: 'grid', placeItems: 'center' }}>
            <Pic n={icone} t={34} />
            {numerotees && <span style={{ position: 'absolute', top: -7, left: -7, width: 24, height: 24, borderRadius: '50%', background: fait ? VERT : ACCENT, color: '#fff', fontSize: 13, fontWeight: 800, display: 'grid', placeItems: 'center', border: '2px solid #fff' }}>{fait ? <Pic n="check" t={14} style={{ strokeWidth: 3 }} /> : i + 1}</span>}
          </span>
          <span style={{ minWidth: 0 }}>
            <b style={{ display: 'block', fontSize: 16, color: KIT.txt, lineHeight: 1.3 }}>{titre}</b>
            <span style={{ display: 'block', marginTop: 3, fontSize: 14.5, color: GRIS, lineHeight: 1.45 }}>{texte}</span>
          </span>
        </li>))}
    </ol>);
}

const grosBouton = (couleur = ACCENT) => ({ ...styleBouton(true, couleur), fontSize: 17.5, padding: '14px 26px', borderRadius: 14, display: 'inline-flex', alignItems: 'center', gap: 8 });
const lien = { background: 'none', border: 0, padding: 0, color: ACCENT, fontWeight: 700, fontSize: 'inherit', fontFamily: 'inherit', cursor: 'pointer', textDecoration: 'underline' };

export function AccueilEssai({ nbQuestions, nbEleves, onCommencer, occupe, autre, choixChapitre }) {
  return (
    <section data-accueil-essai style={{ display: 'grid', gap: 18, padding: 'clamp(16px, 3vw, 28px)', background: 'linear-gradient(160deg, #eaf2fb 0%, #f8fafc 60%)', border: `1px solid ${KIT.bord}`, borderRadius: 22 }}>
      <div>
        <h2 style={{ ...titreStyle, fontSize: 'clamp(22px, 3.2vw, 30px)' }}>Une séance en direct, comme en classe</h2>
        <p style={{ margin: '8px 0 0', fontSize: 16, color: KIT.txt, lineHeight: 1.55, maxWidth: 660 }}>Vous êtes le professeur, une classe imaginaire de {nbEleves} élèves répond… et vous êtes aussi l’un d’eux. {nbQuestions} questions de votre chapitre, deux minutes, sans compte&nbsp;: rien n’est enregistré.</p>
      </div>
      <EtapesIllustrees etapes={[
        { icone: 'projector', titre: 'Vous projetez la question', texte: 'Au tableau, sans aucun nom d’élève.' },
        { icone: 'phone', titre: 'Les élèves répondent', texte: 'Sur leur téléphone ou un ordinateur, en quelques secondes.' },
        { icone: 'bars', titre: 'Vous corrigez ensemble', texte: 'La répartition des réponses, la correction, puis le top 5.' },
      ]} />
      {choixChapitre && <div data-chapitre-essai style={{ display: 'grid', gap: 6, maxWidth: 660 }}>
        <b style={{ fontSize: 15.5, color: KIT.txt }}>Votre chapitre</b>
        {choixChapitre}
      </div>}
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" data-commencer-essai onClick={onCommencer} disabled={occupe} style={{ ...grosBouton(), flex: '1 1 240px', maxWidth: 340, justifyContent: 'center' }}><Pic n="play" style={{ '--ia': '#ffc857' }} />Commencer l’essai</button>
        {autre && <span style={{ fontSize: 14.5, color: GRIS }}>{autre.texte} <button type="button" data-autre-essai onClick={autre.fn} style={lien}>{autre.lib}</button></span>}
      </div>
    </section>);
}

export function BandeauEssai({ nbEleves, onQuitter, libQuitter = 'Quitter l’essai' }) {
  return (
    <div data-bandeau-essai role="status" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', margin: '0 0 8px', padding: '6px 8px 6px 12px', background: '#fef3c7', border: '1px solid #fcd34d', borderRadius: 12, color: '#78350f', fontSize: 14 }}>
      <span style={{ flex: '1 1 220px', display: 'flex', gap: 8, alignItems: 'center' }}><Pic n="users" t={20} style={{ '--ia': '#fcd34d' }} /><span><b>Essai</b> · classe imaginaire de {nbEleves} élèves · rien n’est enregistré</span></span>
      <button type="button" data-quitter-essai onClick={onQuitter} style={{ ...lien, color: '#78350f', fontSize: 14 }}>{libQuitter}</button>
    </div>);
}

// Une phrase pour savoir quoi faire, selon le moment de la question (pendant l'essai seulement)
const g = t => `«\u00a0${t}\u00a0»`;
const CONSEILS = {
  prete: `La question est au tableau, mais les élèves ne peuvent pas encore répondre. Cliquez sur ${g('Ouvrir aux élèves')}.`,
  ouverte: `Les réponses arrivent. Répondez vous aussi sur le téléphone de l’élève 1, puis cliquez sur ${g('Fermer les réponses')}.`,
  fermee: `Plus personne ne peut répondre. ${g('Afficher la correction')} montre la répartition et la bonne réponse, au tableau et sur chaque téléphone.`,
  corrigee: `Chaque élève voit sur son téléphone s’il a juste. Continuez avec ${g('Question suivante')}.`,
  fin: 'Au tableau, le top 5 de la séance (des numéros, jamais de noms). Sur son téléphone, chaque élève voit son propre bilan.',
};
export function ConseilEssai({ etat, derniere }) {
  const t = etat === 'corrigee' && derniere ? `C’était la dernière question. ${g('Terminer et montrer le classement')} affiche le top 5.` : CONSEILS[etat];
  if (!t) return null;
  return (
    <p data-conseil-essai aria-live="polite" style={{ display: 'flex', gap: 10, alignItems: 'flex-start', margin: '0 0 12px', padding: '12px 16px', background: '#eaf2fb', borderRadius: 14, fontSize: 15.5, lineHeight: 1.5, color: KIT.txt, fontWeight: 600 }}>
      <span style={{ color: ACCENT, flex: 'none', marginTop: 1 }}><Pic n="bulb" t={22} /></span><span>{t}</span>
    </p>);
}

// Fin de l'essai : bravo, puis comment faire avec sa classe. `prof` : déjà inscrit (l'étape « compte » est faite).
// Ce que contient réellement la banque (chiffres calculés, jamais écrits à la main)
function statsBanque() {
  let n = 0, calculs = 0, figures = 0; const niv = { 1: 0, 2: 0, 3: 0 };
  const chapitres = Object.values(BANQUE_DIRECT);
  for (const c of chapitres) for (const q of c.questions) { n++; if (q.type === 'num') calculs++; if (q.figure) figures++; niv[q.niv || 1]++; }
  return { n, calculs, figures, niv, nbChap: chapitres.length };
}
const espace = x => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
export function ApercuBanque() {
  const { n, calculs, niv, nbChap } = statsBanque();
  const pc = x => Math.round(100 * x / n);
  const barre = (parts) => (
    <div role="img" aria-label={parts.map(p => `${p.lib} : ${p.pc} %`).join(', ')} style={{ display: 'flex', height: 12, borderRadius: 8, overflow: 'hidden', background: '#e2e8f0' }}>
      {parts.map(p => <span key={p.lib} style={{ width: `${p.pc}%`, background: p.c }} />)}
    </div>);
  const legende = parts => <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', marginTop: 6, fontSize: 13.5, color: KIT.txt }}>{parts.map(p => <span key={p.lib}><b style={{ color: p.c }}>{p.pc}&nbsp;%</b> {p.lib}</span>)}</div>;
  const type = [{ lib: 'questions qualitatives', pc: pc(n - calculs), c: '#0b4f94' }, { lib: 'calculs courts', pc: 100 - pc(n - calculs), c: '#b45309' }];
  const diff = [{ lib: 'faciles', pc: pc(niv[1]), c: '#15803d' }, { lib: 'moyennes', pc: pc(niv[2]), c: '#0b4f94' }, { lib: 'difficiles', pc: 100 - pc(niv[1]) - pc(niv[2]), c: '#7c3aed' }];
  return (
    <div data-apercu-banque style={{ display: 'grid', gap: 12, padding: '14px 16px', background: '#fff', border: '1px solid #bbf7d0', borderRadius: 16 }}>
      <div>
        <div style={{ ...titreStyle, fontSize: 17 }}>Ces 3 questions ne sont qu’un aperçu</div>
        <p style={{ margin: '4px 0 0', fontSize: 14.5, color: KIT.txt, lineHeight: 1.5 }}>La banque compte <b>{espace(n)} questions</b> dans <b>{nbChap} chapitres</b>, de la seconde au BTS. Elles sont rattachées une à une aux capacités exigibles du programme : <b>aucune capacité n’est laissée de côté</b>.</p>
      </div>
      <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        <div><div style={{ fontSize: 13.5, fontWeight: 700, color: GRIS, marginBottom: 5 }}>Qualitatif ou calcul</div>{barre(type)}{legende(type)}</div>
        <div><div style={{ fontSize: 13.5, fontWeight: 700, color: GRIS, marginBottom: 5 }}>Facile, moyen ou difficile</div>{barre(diff)}{legende(diff)}</div>
      </div>
      <p style={{ margin: 0, fontSize: 14, color: GRIS, lineHeight: 1.5 }}>Pour chaque chapitre, vous filtrez par sous-thème, par type (qualitatif ou calcul) et par difficulté, ou vous laissez la séance express choisir 5 questions pour vous. Plusieurs questions s’appuient sur un schéma.</p>
    </div>);
}
export function FinEssai({ prof, nbExpress, onVraie, libVraie, onRefaire, chapitre }) {
  useEffect(() => { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch { /* sans défilement */ } }, []);
  return (
    <section data-bravo-essai role="status" style={{ display: 'grid', gap: 18, padding: 'clamp(16px, 3vw, 28px)', background: 'linear-gradient(160deg, #f0fdf4 0%, #f8fafc 65%)', border: '2px solid #86efac', borderRadius: 22 }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <span aria-hidden="true" style={{ flex: 'none', width: 52, height: 52, borderRadius: '50%', background: VERT, color: '#fff', display: 'grid', placeItems: 'center' }}><Pic n="check" t={30} style={{ strokeWidth: 2.6 }} /></span>
        <div>
          <h2 style={{ ...titreStyle, fontSize: 'clamp(21px, 3vw, 28px)', color: '#14532d' }}>Bravo, vous avez mené une séance complète</h2>
          <p style={{ margin: '4px 0 0', fontSize: 15.5, color: KIT.txt }}>Avec vos élèves, c’est exactement la même chose. Pour le faire en classe&nbsp;:</p>
        </div>
      </div>
      <ApercuBanque />
      <EtapesIllustrees numerotees etapes={[
        { icone: 'userplus', titre: prof ? 'Votre compte est prêt' : 'Créez votre compte', texte: prof ? 'Vous êtes connecté comme enseignant.' : 'Deux minutes, avec votre adresse académique. Gratuit.', fait: prof },
        { icone: 'book', titre: chapitre ? 'Votre chapitre est retenu' : 'Choisissez un chapitre', texte: chapitre ? `«\u00a0${chapitre}\u00a0»\u00a0: ${nbExpress} questions prêtes, de la plus facile à la plus difficile.` : `${nbExpress} questions sont prêtes, de la plus facile à la plus difficile.` },
        { icone: 'qr', titre: 'Affichez le code', texte: 'Vos élèves le tapent sur leur téléphone, sans compte ni mot de passe.' },
      ]} />
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" data-vraie-seance onClick={onVraie} style={{ ...grosBouton(VERT), flex: '1 1 260px', maxWidth: 440, justifyContent: 'center' }}><Pic n={prof ? 'qr' : 'userplus'} style={{ '--ia': '#86efac' }} />{libVraie}</button>
        <button type="button" data-refaire-essai onClick={onRefaire} style={lien}>Refaire l’essai</button>
      </div>
      <p style={{ margin: 0, fontSize: 13.5, color: GRIS, lineHeight: 1.5 }}>Plus tard, si vous créez vos classes, chaque élève se connecte avec un identifiant et garde ses étoiles et ses conseils d’une séance à l’autre.</p>
    </section>);
}
