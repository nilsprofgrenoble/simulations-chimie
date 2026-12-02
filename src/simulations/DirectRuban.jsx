// ═══════════════════════════════════════════════════════════════════════════
//  AIDE PAS À PAS des « Questions en direct » (suivi professeur) :
//   • RubanEtapes : cinq étapes discrètes, celle en cours est surlignée avec une phrase d'aide (masquable, mémorisé sur l'appareil) ;
//   • CarteAvantLancer : ce qu'il faut savoir avant la première séance, avec le bouton « Essayer sans élèves » ;
//   • BandeauEssai : rappel permanent que la séance d'essai est fictive.
// ═══════════════════════════════════════════════════════════════════════════
import { useState } from "react";
import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { ETAPES_DIRECT, lireMemo, ecrireMemo, dejaLance, essaiFait, consigneBarre } from "./directEtapes";

const ACCENT = '#0b4f94', GRIS = '#475569';

export function RubanEtapes({ etape, sansAide }) {
  const [masque, setMasque] = useState(() => lireMemo('direct-ruban-masque') === '1');
  const regler = m => { setMasque(m); ecrireMemo('direct-ruban-masque', m ? '1' : null); };
  if (masque) return <p style={{ margin: '6px 0' }}><button type="button" data-ruban-afficher onClick={() => regler(false)} style={{ background: 'none', border: 0, padding: 0, color: ACCENT, fontWeight: 700, fontSize: 13.5, cursor: 'pointer', textDecoration: 'underline' }}>Afficher l’aide pas à pas</button></p>;
  return (
    <div data-ruban-etapes role="group" aria-label="Étapes d’une séance en direct" style={{ margin: '8px 0', padding: '10px 14px', background: '#f8fafc', border: `1px solid ${KIT.bord}`, borderRadius: 12 }}>
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        {ETAPES_DIRECT.map(([nom], i) => {
          const fait = i < etape, courante = i === etape;
          return (
            <li key={nom} aria-current={courante ? 'step' : undefined} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: courante ? 800 : 600, color: courante ? ACCENT : fait ? '#15803d' : '#94a3b8' }}>
              <span aria-hidden="true" style={{ width: 22, height: 22, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: courante ? '#fff' : fait ? '#15803d' : '#94a3b8', background: courante ? ACCENT : fait ? '#dcfce7' : '#e2e8f0' }}>{fait ? '✓' : i + 1}</span>
              {nom}{i < ETAPES_DIRECT.length - 1 && <span aria-hidden="true" style={{ color: '#cbd5e1', margin: '0 2px' }}>›</span>}
            </li>);
        })}
        <li style={{ marginLeft: 'auto' }}><button type="button" data-ruban-masquer onClick={() => regler(true)} style={{ background: 'none', border: 0, padding: 0, color: GRIS, fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }}>Masquer</button></li>
      </ol>
      {!sansAide && etape < ETAPES_DIRECT.length && <p data-ruban-aide style={{ margin: '8px 0 0', fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}><b>{ETAPES_DIRECT[etape][0]} :</b> {ETAPES_DIRECT[etape][1]}</p>}
    </div>);
}

// ─── BARRE D'ACTION : toujours visible en haut pendant la séance ; dit où on en est et propose UN seul bouton, le bon ───
const ETATS_BARRE = { prete: ['Prête', '#475569', '#e2e8f0'], ouverte: ['Ouverte aux élèves', '#14532d', '#bbf7d0'], fermee: ['Réponses fermées', '#7c2d12', '#fed7aa'], corrigee: ['Corrigée', '#1e3a8a', '#bfdbfe'] };
export function BarreAction({ q, rang, total, nbRep, nbEleves, suivante, action, secondaire, onProjeter, occupe }) {
  const [lib, fg, bg] = ETATS_BARRE[q.etat];
  return (
    <div data-barre-action role="region" aria-label="Prochaine étape" style={{ position: 'sticky', top: 0, zIndex: 5, margin: '8px 0', padding: '12px 16px', background: '#fff', border: `2px solid ${ACCENT}`, borderRadius: 14, boxShadow: '0 4px 14px rgba(15,23,42,0.12)', display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
      <div style={{ flex: '1 1 280px', minWidth: 0 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <b style={{ fontSize: 17 }}>Question {rang + 1} sur {total}</b>
          <span style={{ padding: '2px 10px', borderRadius: 10, fontWeight: 800, fontSize: 13, color: fg, background: bg }}>{lib}</span>
          {q.etat === 'ouverte' && <b data-compteur-reponses style={{ fontSize: 15, color: ACCENT }}>{nbRep} / {nbEleves} ont répondu</b>}
        </div>
        <p data-consigne style={{ margin: '4px 0 0', fontSize: 14.5, color: KIT.txt, lineHeight: 1.45 }}>{consigneBarre({ q, nbRep, nbEleves, suivante })}</p>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        {secondaire && <button type="button" onClick={secondaire.fn} disabled={occupe} style={styleBouton(false, GRIS)}>{secondaire.lib}</button>}
        <button type="button" data-projeter-barre onClick={onProjeter} style={styleBouton(false, ACCENT)}><Pic n="eye"/>Projeter</button>
        <button type="button" data-action-principale onClick={action.fn} disabled={occupe} style={{ ...styleBouton(true, action.couleur), fontSize: 17, padding: '12px 22px' }}>{action.lib}</button>
      </div>
    </div>);
}

export function CarteAvantLancer({ onEssai, occupe }) {
  // Une fois une vraie séance lancée, la carte se réduit à un lien discret
  const fait = essaiFait();
  const coche = <span data-essai-fait style={{ color: '#15803d', fontWeight: 800 }}>✓ Essai terminé</span>;
  if (dejaLance()) return <p style={{ margin: '0 0 10px', fontSize: 13.5, color: GRIS }}>{fait ? <>{coche}. Envie de le refaire ? <button type="button" data-essai-direct onClick={onEssai} disabled={occupe} style={{ background: 'none', border: 0, padding: 0, color: ACCENT, fontWeight: 700, fontSize: 13.5, cursor: 'pointer', textDecoration: 'underline' }}>Refaire l’essai</button></> : <>Envie de revoir le déroulé ? <button type="button" data-essai-direct onClick={onEssai} disabled={occupe} style={{ background: 'none', border: 0, padding: 0, color: ACCENT, fontWeight: 700, fontSize: 13.5, cursor: 'pointer', textDecoration: 'underline' }}>Essayer sans élèves</button></>}</p>;
  return (
    <div data-avant-lancer style={{ display: 'grid', gap: 8, maxWidth: 640, margin: '0 0 12px', padding: '12px 16px', border: `1px solid ${KIT.bord}`, borderRadius: 14, background: '#f8fafc' }}>
      <b style={{ fontSize: 15.5 }}>Avant votre première séance</b>
      {fait && <div style={{ fontSize: 14.5 }}>{coche} : vous avez déjà fait le tour avec la séance fictive.</div>}
      <ul style={{ margin: 0, paddingLeft: 20, color: KIT.txt, fontSize: 14.5, lineHeight: 1.6 }}>
        <li>Les élèves répondent <b>sur leur téléphone ou ordinateur, connectés avec l’identifiant que vous leur remettez</b> (onglet « Élèves » : « Imprimer les fiches » donne identifiants et QR codes ; deux minutes en début de cours).</li>
        <li>Vous gardez <b>cet écran</b> (qui a répondu, nominativement) et vous <b>projetez</b> la question avec le bouton « Projeter » : la projection est anonyme.</li>
        <li>Une séance se déroule en quatre temps : <b>Lancer, Choisir, Questions</b> (pour chacune : ouvrir, fermer les réponses, corriger) et <b>Terminer</b>.</li>
      </ul>
      <div><button type="button" data-essai-direct onClick={onEssai} disabled={occupe} style={styleBouton(!fait, ACCENT)}>{fait ? 'Refaire l’essai' : 'Essayer sans élèves (2 minutes)'}</button></div>
      <small style={{ color: GRIS }}>Une séance fictive avec une classe imaginaire (30 élèves, réglable) : vous utilisez les vrais boutons, rien n’est enregistré.</small>
    </div>);
}

export function BravoEssai({ onVraie, onRefaire, libelle, texte }) {
  return (
    <div data-bravo-essai role="status" style={{ display: 'grid', gap: 10, maxWidth: 640, margin: '8px 0', padding: '16px 18px', background: '#f0fdf4', border: '2px solid #86efac', borderRadius: 14 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <span aria-hidden="true" style={{ flex: 'none', width: 38, height: 38, borderRadius: '50%', background: '#15803d', color: '#fff', fontSize: 22, fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>✓</span>
        <b style={{ fontSize: 18, color: '#14532d' }}>Bravo, vous avez fait le tour !</b>
      </div>
      <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5, color: KIT.txt }}>{texte || 'Vous venez de mener une séance complète, de « Lancer » à « Terminer ». Vous êtes prêt pour une vraie séance avec votre classe : les mêmes boutons, avec vos élèves à la place des élèves fictifs.'}</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" data-vraie-seance onClick={onVraie} style={styleBouton(true, '#15803d')}>{libelle || 'Lancer une vraie séance'}</button>
        <button type="button" data-refaire-essai onClick={onRefaire} style={styleBouton(false, GRIS)}>Refaire l’essai</button>
      </div>
    </div>);
}

export function BandeauEssai({ onQuitter, libelle, nb = 30 }) {
  return (
    <div data-bandeau-essai role="status" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', margin: '0 0 10px', padding: '8px 14px', background: '#fef3c7', border: '1px solid #fcd34d', borderRadius: 12, color: '#78350f', fontSize: 14 }}>
      <span><b>Séance d’essai</b> : {nb} élèves fictifs répondent peu à peu. Suivez le ruban ci-dessous ; rien n’est enregistré.</span>
      <button type="button" data-quitter-essai onClick={onQuitter} style={styleBouton(false, '#78350f')}>{libelle || 'Quitter l’essai'}</button>
    </div>);
}
