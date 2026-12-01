import { useState, useEffect, useMemo } from "react";
import { KIT } from "../commun";
import { lireDevoirs } from "../devoirsServeur";
import { catalogueDevoirs as catalogue } from "./catalogue";
import { aReprendreEnClasse } from "../reprise";
import { suiviClasse, infoEcheance, finEcheance } from "../devoirs";
import { ACCENT } from "../theme";
import { syntheseClasse, JOURS_ACTIF, JOURS_RELANCE } from "../synthese";
import { Pic } from "../Pictos";
import { Etiquette } from "./DevoirsTP";

// ═══════════════════════════════════════════════════════════════════════════
//  SYNTHÈSE (suivi professeur) : la page d'accueil de la classe choisie. Chiffres de la semaine,
//  devoirs en cours, exercices à reprendre, élèves à relancer. Hypothèses : voir ../synthese.js et ../reprise.js.
// ═══════════════════════════════════════════════════════════════════════════
const ROSE = ACCENT;
const TONS = { retard: '#b91c1c', urgent: '#b45309', ok: '#2f7a52', aucune: '#64748b' };

const Tuile = ({ valeur, sur, libelle, aide, fond, ink }) => (
  <div style={{ background: fond, color: ink, borderRadius: 22, padding: '18px 20px', flex: '1 1 150px', minWidth: 150 }}>
    <div style={{ fontFamily: 'Outfit, Inter, sans-serif', fontSize: 44, fontWeight: 800, lineHeight: 1, letterSpacing: '-.03em' }}>{valeur}{sur !== undefined && <span style={{ fontSize: 22, fontWeight: 700, opacity: .85 }}> / {sur}</span>}</div>
    <div style={{ fontFamily: 'Outfit, Inter, sans-serif', fontSize: 17, fontWeight: 700, marginTop: 8 }}>{libelle}</div>
    <div style={{ fontSize: 13, opacity: .88, marginTop: 2 }}>{aide}</div>
  </div>);

const Carte = ({ titre, lien, onLien, children }) => (
  <div style={{ background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 22, padding: '18px 20px', flex: '1 1 300px', minWidth: 280 }}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8 }}>
      <b style={{ flex: 1, color: '#0c1a2e', fontSize: 18, fontFamily: 'Outfit, Inter, sans-serif', fontWeight: 800 }}>{titre}</b>
      {lien && <button onClick={onLien} style={{ background: 'none', border: 'none', color: ROSE, fontWeight: 700, fontSize: 13, cursor: 'pointer', padding: 0 }}>{lien} →</button>}
    </div>
    {children}
  </div>);

// tp : devoirs de TP de la classe (déjà lus par le parent) ; allerA(onglet, idTP) : ouvre un onglet, éventuellement directement sur un devoir de TP
export function SyntheseProf({ classe, eleves, lignes, allerA, onApercu, tp = [] }) {
  const [dev, setDev] = useState(null);
  useEffect(() => {
    let vivant = true;
    lireDevoirs(classe.id, 40).then(r => { if (vivant) setDev(r); });
    return () => { vivant = false; };
  }, [classe.id]);
  const items = useMemo(() => catalogue(), []);
  const S = useMemo(() => syntheseClasse(eleves, lignes), [eleves, lignes]);
  const R = useMemo(() => aReprendreEnClasse(eleves, lignes, items, JOURS_ACTIF, new Date(), 3), [eleves, lignes, items]);
  const devoirs = useMemo(() => {
    const sim = dev?.dispo ? dev.liste.map(d => {
      const s = suiviClasse(d, eleves, lignes), complet = s.effectif > 0 && s.termines === s.effectif;
      return { nature: 'sim', d, s, complet, e: infoEcheance(d.echeance, new Date(), complet), fin: d.echeance ? (finEcheance(d.echeance) || new Date(d.echeance)).getTime() : Infinity };
    }).filter(x => !x.complet) : [];
    const tps = tp.filter(d => d.publie_le && !(d.eleves > 0 && d.corriges >= d.eleves)).map(d => (
      { nature: 'tp', d, fin: d.echeance ? new Date(d.echeance).getTime() : Infinity }));
    return [...sim, ...tps].sort((a, b) => (a.fin === b.fin ? 0 : a.fin < b.fin ? -1 : 1)).slice(0, 4);
  }, [dev, eleves, lignes, tp]);
  // Copies de TP rendues et pas encore corrigées : ce qui attend l'enseignant en premier
  const aCorriger = useMemo(() => tp.filter(d => d.publie_le && d.rendus > d.corriges).map(d => ({ d, n: d.rendus - d.corriges })), [tp]);
  const totalCorriger = aCorriger.reduce((t, x) => t + x.n, 0);

  if (!eleves.length) return <div style={{ fontSize: 14, color: KIT.txt2 }}>Cette classe n’a pas encore d’élèves : ajoute-en avec « Ajouter … élèves » ci-dessus.</div>;
  return (
    <div>
      {totalCorriger > 0 && (
        <div data-a-corriger role="region" aria-label="Copies à corriger" style={{ background: '#fff7e6', border: '2px solid #f5a31a', borderRadius: 22, padding: '16px 20px', marginBottom: 14 }}>
          <div style={{ fontFamily: 'Outfit, Inter, sans-serif', fontSize: 20, fontWeight: 800, color: '#3a2500' }}><Pic n="clipboard"/> {totalCorriger} copie{totalCorriger > 1 ? 's' : ''} à corriger</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            {aCorriger.map(({ d, n }) => (
              <button key={d.id} onClick={() => allerA('devoirs', d.id)} data-corriger={d.id}
                style={{ background: '#f5a31a', color: '#3a2500', border: 'none', borderRadius: 12, padding: '8px 14px', fontWeight: 800, fontSize: 14, cursor: 'pointer' }}>{d.titre} · {n} →</button>))}
          </div>
        </div>)}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
        <Tuile valeur={S.actifs} sur={S.effectif} libelle="élèves actifs" aide={`séance dans les ${JOURS_ACTIF} derniers jours`} fond="#0b4f94" ink="#fff" />
        <Tuile valeur={S.reussis} libelle="exercices réussis" aide={`sur ${JOURS_ACTIF} jours`} fond="#f5a31a" ink="#3a2500" />
        <Tuile valeur={R.aReprendre.length + R.autres} libelle="à reprendre" aide="où plusieurs élèves bloquent" fond="#2cc4ae" ink="#04352d" />
        <Tuile valeur={S.aRelancer.length} libelle="à relancer" aide={`inactifs depuis ${JOURS_RELANCE} jours`} fond="#5b4bdb" ink="#fff" />
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {(dev?.dispo || tp.length > 0) && (
          <Carte titre="📌 Devoirs en cours" lien="Gérer" onLien={() => allerA('devoirs')}>
            {devoirs.length === 0 ? <div style={{ fontSize: 14, color: KIT.txt2 }}>{(dev?.liste.length || tp.length) ? '✅ Tous les devoirs sont terminés par toute la classe.' : (
              <div>Aucun devoir pour l’instant. Le plus simple : ouvrez une simulation et cliquez sur « 📌 Donner en devoir » (en haut à droite).
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                  <button onClick={() => allerA('devoirs')} style={{ background: ACCENT, color: '#fff', border: 'none', borderRadius: 8, padding: '6px 12px', fontWeight: 700, cursor: 'pointer' }}><Pic n="pin"/>Créer un devoir</button>
                  {onApercu && <button onClick={onApercu} style={{ background: '#fff', color: ACCENT, border: `2px solid ${ACCENT}`, borderRadius: 8, padding: '4px 10px', fontWeight: 700, cursor: 'pointer' }}><Pic n="eye"/>Voir ce que verront vos élèves</button>}
                </div>
              </div>)}</div> : devoirs.slice(0, 3).map(({ nature, d, s, e }) => (
              <div key={`${nature}${d.id}`} style={{ padding: '6px 0', borderTop: `1px dashed ${KIT.bord}`, fontSize: 14 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><b style={{ color: KIT.txt }}>{d.titre}</b><Etiquette type={nature} court /></div>
                {nature === 'sim'
                  ? <div style={{ fontSize: 13, color: KIT.txt2 }}>{s.termines} / {s.effectif} ont tout fait · <span style={{ color: TONS[e.ton], fontWeight: 700 }}>{e.texte}</span></div>
                  : <div style={{ fontSize: 13, color: KIT.txt2 }}>{d.rendus} / {d.eleves} rendu{d.rendus > 1 ? 's' : ''}{d.corriges > 0 ? ` · ${d.corriges} corrigé${d.corriges > 1 ? 's' : ''}` : ''}</div>}
              </div>))}
          </Carte>)}
        <Carte titre="🔁 À reprendre en classe" lien="Voir tout" onLien={() => allerA('reprendre')}>
          {R.aReprendre.length === 0 ? <div style={{ fontSize: 14, color: KIT.txt2 }}>{R.travailles === 0 ? 'Aucun exercice travaillé cette semaine.' : '✅ Rien ne pose problème à plusieurs élèves cette semaine.'}</div> : R.aReprendre.map(({ item, travailles, nbDiff }) => (
            <div key={item.cle} style={{ padding: '6px 0', borderTop: `1px dashed ${KIT.bord}`, fontSize: 14 }}>
              <b style={{ color: KIT.txt }}>{item.titre}</b>
              <div style={{ fontSize: 13, color: KIT.txt2 }}>{nbDiff} élève{nbDiff > 1 ? 's' : ''} sur {travailles} {nbDiff > 1 ? 'ont' : 'a'} eu du mal</div>
            </div>))}
        </Carte>
        <Carte titre="💤 À relancer" lien="Par élève" onLien={() => allerA('eleves')}>
          {S.aRelancer.length === 0 ? <div style={{ fontSize: 14, color: KIT.txt2 }}><Pic n="ok"/>Tous les élèves ont travaillé sur le site depuis {JOURS_RELANCE} jours.</div> : (
            <div style={{ fontSize: 14, lineHeight: 1.7 }}>
              {S.aRelancer.slice(0, 8).map(x => (
                <span key={x.identifiant} style={{ display: 'inline-block', margin: '0 6px 4px 0', padding: '1px 9px', borderRadius: 999, background: '#f1f5f9', border: `1px solid ${KIT.bord}`, color: KIT.txt }}>
                  {x.identifiant} <small style={{ color: KIT.txt2 }}>{x.jamais ? 'jamais connecté·e' : `${x.jours} j`}</small>
                </span>))}
              {S.aRelancer.length > 8 && <span style={{ fontSize: 13, color: KIT.txt2 }}>… et {S.aRelancer.length - 8} autre{S.aRelancer.length - 8 > 1 ? 's' : ''}</span>}
            </div>)}
        </Carte>
      </div>
      <details style={{ marginTop: 10, fontSize: 12.5, color: KIT.txt2 }}>
        <summary style={{ cursor: 'pointer', fontWeight: 700 }}><Pic n="info"/>Comment lire ces chiffres</summary>
        <p style={{ margin: '6px 0 0' }}>« Actifs » : au moins une séance dans les {JOURS_ACTIF} derniers jours ; « réussis » : un même exercice est compté une fois par élève. Ces chiffres viennent des séances enregistrées par le navigateur des élèves : un élève qui travaille hors du site, ou sans être connecté, n’apparaît pas comme actif. C’est une aide pour décider, pas une mesure exacte.</p>
      </details>
    </div>);
}
