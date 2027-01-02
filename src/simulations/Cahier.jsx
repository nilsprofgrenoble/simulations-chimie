// Cahier papier d’un parcours : les énoncés, les schémas et les questions, sans les corrigés, avec la place pour écrire.
// Chaque exercice est dessiné par son propre atelier, en mode « papier » (../papier.js) : mêmes valeurs qu’à l’écran.
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Papier } from '../papier';
import { Pic } from '../Pictos';
import { FiletSecurite } from '../FiletSecurite';
import { codeDe } from '../codeDe';
import { cleBase } from '../devoirs';
import { clesDe, NOM_PARCOURS, AVERTISSEMENT } from '../parcoursDS';
import { ENONCES } from './AtelierDonneesBanque';
import { SITUATIONS } from './AtelierSituationsBanque';
import { SCENARIOS } from './AtelierGraphiqueBanque';
import { FAMILLES as ANA } from './AtelierAnalyserBanque';
import { FAMILLES as VAL } from './AtelierValiderBanque';
import { FAMILLES as REA } from './AtelierRealiserBanque';
import { construireItemsSapp } from './sappParcours';
import { ExerciceDonnees, ExerciceSituation } from './AtelierDonnees';
import { ExerciceGraphique } from './AtelierGraphique';
import { ExerciceAna } from './AtelierAnalyser';
import { ExerciceVal } from './AtelierValider';
import { ExerciceRea } from './AtelierRealiser';

let sapp = null;
const dessin = it => {
  const ex = String(it.ex);
  if (it.atelier === 35) return <ExerciceGraphique id={ex} />;
  if (it.atelier === 34) {
    const s = (sapp ||= construireItemsSapp({ enonces: ENONCES, situations: SITUATIONS, scenarios: SCENARIOS })).find(x => x.id === ex);
    if (!s) return null;
    return s.type === 'graphique' ? <ExerciceGraphique id={s.brut} /> : s.type === 'donnees' ? <ExerciceDonnees id={s.brut} q={s.q} /> : <ExerciceSituation id={s.brut} />;
  }
  if (it.atelier === 36) { const f = REA.find(x => x.id === ex); return f ? <ExerciceRea id={f.id} titre={f.titre} detail="" /> : null; }
  const [fam, ...reste] = ex.split('.'), banque = it.atelier === 37 ? ANA : it.atelier === 77 ? VAL : null;
  const x = banque?.find(f => f.id === fam)?.liste.find(e => e.id === reste.join('.'));
  if (!x) return null;
  return it.atelier === 37 ? <ExerciceAna fam={fam} it={x} /> : <ExerciceVal fam={fam} it={x} />;
};

// Les pas à pas et les simulations restent à l’écran : leur intérêt est de réagir.
const exercicesCahier = (d, p, par) => clesDe(d, p).map(cle => par.get(cleBase(cle))).filter(it => it?.atelier && it.atelier !== 82);

export function Cahier({ d, p, par, onFermer }) {
  const liste = exercicesCahier(d, p, par);
  useEffect(() => {
    const titre = document.title; document.title = `${d.titre} - parcours ${p.toUpperCase()}`;   // nom proposé pour le PDF
    document.body.classList.add('avec-cahier');
    const echap = e => { if (e.key === 'Escape') onFermer(); };
    window.addEventListener('keydown', echap);
    return () => { document.title = titre; document.body.classList.remove('avec-cahier'); window.removeEventListener('keydown', echap); };
  }, [d, p, onFermer]);
  return createPortal(
    <div className="cahier" role="dialog" aria-modal="true" aria-label="Cahier à imprimer">
      <style>{`
        .cahier { position: fixed; inset: 0; z-index: 100002; overflow-y: auto; background: #fff; color: #000; text-align: left; }
        .cahier-page { max-width: 760px; margin: 0 auto; padding: 12px; }
        .cahier-barre { position: sticky; top: 0; z-index: 10; display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; padding: 10px; background: #f1f5f9; border-bottom: 1px solid #cbd5e1; }
        .cahier-barre button { min-height: 44px; border-radius: 12px; padding: 8px 18px; font: 800 15px Inter, system-ui, sans-serif; cursor: pointer; border: 1.5px solid #cbd5e1; background: #fff; }
        .cahier-exo { border-top: 2px solid #0b4f94; margin-top: 14px; padding-top: 6px; }
        .cahier [data-etape], .cahier [data-q] { margin-top: 6px !important; margin-bottom: 0 !important; padding: 8px 10px !important; }
        .cahier .hors-papier, .cahier [data-indice-schema], .cahier [data-methode] { display: none !important; }
        .cahier .atg-l1, .cahier .ata-l1 { display: block !important; }
        .cahier .atg-g, .cahier .ata-g { position: static !important; }
        .cahier .atg-g label { display: none !important; }
        .cahier .atg-g { max-width: 540px; }
        .cahier [data-bandeau-competence] { display: none !important; }
        .cahier-page button { pointer-events: none; }
        .cahier input, .cahier select { border: 0 !important; border-bottom: 1.5px dotted #475569 !important; border-radius: 0 !important; background: transparent !important; color: transparent !important; min-width: 130px; appearance: none; }
        .cahier input::placeholder { color: transparent; }
        .cahier-lignes { height: 60px; margin-top: 2px; background: repeating-linear-gradient(#fff 0 29px, #cbd5e1 29px 30px); }
        @media print {
          @page { margin: 12mm; }
          html, body.avec-cahier { height: auto !important; overflow: visible !important; background: #fff !important; }
          body.avec-cahier > *:not(.cahier) { display: none !important; }
          .cahier { position: static; overflow: visible; }
          .cahier-barre { display: none; }
          .cahier-page { max-width: none; padding: 0; zoom: .76; }
          .cahier h2 { break-after: avoid; }
          .cahier-exos { column-count: 2; column-gap: 22px; column-rule: 1px solid #cbd5e1; }
          .cahier-exo:has([data-legende]) { column-span: all; }   /* un schéma à compléter garde toute la largeur */
          .cahier-exo button:not([data-terme]) { padding-top: 4px !important; padding-bottom: 4px !important; min-height: 0 !important; margin-top: 0 !important; margin-bottom: 0 !important; }
          .cahier * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-shadow: none !important; }
          .cahier [data-etape], .cahier [data-q], .cahier svg, .cahier table, .cahier-lignes { break-inside: avoid; }
        }
      `}</style>
      <div className="cahier-barre">
        <button type="button" data-imprimer-cahier onClick={() => window.print()} style={{ background: '#f5a31a', borderColor: '#f5a31a', color: '#3a2500' }}><Pic n="printer" />Imprimer ou enregistrer en PDF</button>
        <button type="button" data-fermer-cahier onClick={onFermer}>Fermer</button>
      </div>
      <div className="cahier-page">
        <h1 style={{ font: '800 22px Outfit, Inter, sans-serif', margin: '6px 0' }}>{d.titre} : parcours {NOM_PARCOURS[p]}</h1>
        <p style={{ margin: '6px 0' }}>Nom : ……………………………… Classe : …………</p>
        <p style={{ border: '1.5px solid #111', padding: '8px 10px', fontSize: 14 }}><b>{AVERTISSEMENT}</b></p>
        <p style={{ fontSize: 14 }}>Cherche sur le papier, puis vérifie : sur paillasse-virtuelle.fr, connecte-toi et ouvre chaque exercice <b>depuis ta préparation</b> (bouton « Y aller »). Tu y retrouveras les mêmes valeurs.</p>
        <p style={{ fontSize: 14 }}>Quand une question dit « cliquez » ou « touchez », entoure, coche ou trace sur la feuille. Réponds dans l’ordre, sans lire les questions suivantes : elles donnent parfois des indices.</p>
        <Papier.Provider value={true}>
          <div className="cahier-exos">
          {liste.map((it, i) => (
            <section key={it.cle} className="cahier-exo" data-cahier-exo={codeDe(`${it.atelier}:${it.ex}`)}>
              <h2 style={{ fontSize: 17, margin: '0 0 6px' }}>Exercice {i + 1} sur {liste.length} · {codeDe(`${it.atelier}:${it.ex}`)}</h2>
              <FiletSecurite zone="cahier">{dessin(it)}</FiletSecurite>
              <div style={{ fontSize: 13, color: '#475569', marginTop: 10 }}>Mes calculs et ma rédaction :</div>
              <div className="cahier-lignes" />
            </section>
          ))}
          </div>
        </Papier.Provider>
      </div>
    </div>, document.body);
}
