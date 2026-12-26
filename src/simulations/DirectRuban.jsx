// ═══════════════════════════════════════════════════════════════════════════
//  AIDE PAS À PAS des « Questions en direct » (suivi professeur) :
//   • RubanEtapes : cinq étapes discrètes, celle en cours est surlignée avec une phrase d'aide (masquable, mémorisé sur l'appareil) ;
//   • CarteAvantLancer : ce qu'il faut savoir avant la première séance, avec le bouton « Essayer sans élèves » ;
//   (accueil, bandeau, conseils et fin de l'essai : EssaiParcours.jsx)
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
          {q.etat === 'ouverte' && <b data-compteur-reponses style={{ fontSize: 15, color: ACCENT }}>{nbEleves ? `${nbRep} / ${nbEleves} ont répondu` : `${nbRep} réponse${nbRep > 1 ? 's' : ''}`}</b>}
        </div>
        <p data-consigne style={{ margin: '4px 0 0', fontSize: 14.5, color: KIT.txt, lineHeight: 1.45 }}>{consigneBarre({ q, nbRep, nbEleves, suivante })}</p>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        {secondaire && <button type="button" onClick={secondaire.fn} disabled={occupe} style={styleBouton(false, GRIS)}>{secondaire.lib}</button>}
        <button type="button" data-projeter-barre onClick={onProjeter} style={styleBouton(false, ACCENT)}><Pic n="projector"/>Au tableau</button>
        <button type="button" data-action-principale onClick={action.fn} disabled={occupe} style={{ ...styleBouton(true, action.couleur), fontSize: 17, padding: '12px 22px' }}>{action.lib}</button>
      </div>
    </div>);
}

export function CarteAvantLancer({ onEssai, occupe, dejaServeur }) {
  // Une fois une vraie séance lancée, la carte se réduit à un lien discret
  const fait = essaiFait();
  const coche = <span data-essai-fait style={{ color: '#15803d', fontWeight: 800 }}>✓ Essai terminé</span>;
  // dejaLance() : mémoire de cet appareil ; dejaServeur : séance déjà lancée avec ce compte, sur n'importe quel appareil
  if (dejaLance() || dejaServeur) return <p style={{ margin: '0 0 10px', fontSize: 13.5, color: GRIS }}>Envie de revoir le déroulé ? <button type="button" data-essai-direct onClick={onEssai} disabled={occupe} style={{ background: 'none', border: 0, padding: 0, color: ACCENT, fontWeight: 700, fontSize: 13.5, cursor: 'pointer', textDecoration: 'underline' }}>Essayer sans élèves</button></p>;
  return (
    // Repliée : la préparation de la séance doit rester sous les yeux
    <details data-avant-lancer style={{ maxWidth: 760, margin: '0 0 12px', padding: '0 14px', border: `1px solid ${KIT.bord}`, borderRadius: 14, background: '#f8fafc' }}>
      <summary style={{ cursor: 'pointer', fontSize: 15, fontWeight: 800, color: ACCENT, minHeight: 44, display: 'flex', alignItems: 'center' }}>{fait ? '✓ Essai terminé · revoir le déroulé ▾' : 'Première séance ? Le déroulé et un essai ▾'}</summary>
      <div style={{ display: 'grid', gap: 8, paddingBottom: 12 }}>
      {fait && <div style={{ fontSize: 14.5 }}>{coche} : vous avez déjà fait le tour avec la séance fictive.</div>}
      <ul style={{ margin: 0, paddingLeft: 20, color: KIT.txt, fontSize: 14.5, lineHeight: 1.6 }}>
        <li>Les élèves répondent <b>sur leur téléphone ou ordinateur, connectés avec l’identifiant que vous leur remettez</b> (onglet « Élèves » : « Imprimer les fiches » donne identifiants et QR codes ; deux minutes en début de cours).</li>
        <li>Vous gardez <b>cet écran</b> (qui a répondu, nominativement) et vous <b>projetez</b> la question avec le bouton « Passer au tableau » : la projection est anonyme.</li>
        <li>Une séance se déroule en quatre temps : <b>Lancer, Choisir, Questions</b> (pour chacune : ouvrir, fermer les réponses, corriger) et <b>Terminer</b>.</li>
      </ul>
      <div><button type="button" data-essai-direct onClick={onEssai} disabled={occupe} style={styleBouton(!fait, ACCENT)}>{fait ? 'Refaire l’essai' : 'Essayer sans élèves (2 minutes)'}</button></div>
      <small style={{ color: GRIS }}>Une séance fictive avec une classe imaginaire (30 élèves) : vous utilisez les vrais boutons, rien n’est enregistré.</small>
      </div>
    </details>);
}
