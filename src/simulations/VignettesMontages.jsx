// ════════════════════════════════════════════════════════════════════════════
//  Vignettes des exercices « construire un montage » d'un chapitre sans simulation (ex. BTS « Protocoles ») :
//  le montage de référence dessiné en petit, comme les cartes des simulations. Chargé à part (React.lazy) : le moteur
//  des montages n'est téléchargé que sur les pages de chapitre qui l'affichent.
// ════════════════════════════════════════════════════════════════════════════
import { useMemo } from 'react';
import { EXERCICES } from './exosMontages.js';
import { referenceMontage, pieceSvg, pinceSvg, boitePiece, estTuyau, BANC } from './montageExo.js';
import { Pic } from '../Pictos';

const COURTS = {
  'btsmont-soxhlet': 'Extraction au Soxhlet', 'btsmont-lavage-dcm': 'Lavage à l’ampoule à décanter', 'btsmont-deanstark-acetal': 'Montage de Dean-Stark',
  'btsmont-fractionnee': 'Distillation fractionnée', 'btsmont-acylation-froid': 'Ajout à froid, à l’abri de l’humidité', 'btsmont-distillation-vide': 'Distillation sous pression réduite',
  'btsmont-recristallisation': 'Recristallisation', 'btsmont-colonne': 'Chromatographie sur colonne',
};
const PAR_ID = Object.fromEntries(EXERCICES.map(e => [e.id, e]));

function Dessin({ id, uid }) {
  const l = useMemo(() => { const ex = PAR_ID[id]; const st = ex && ex.construire().etapes.find(x => x.type === 'montage'); return st ? referenceMontage(st) : null; }, [id]);
  if (!l) return <Pic n="testtube" t={40} style={{ margin: 0 }}/>;
  const bs = l.filter(p => !estTuyau(p)).map(boitePiece);
  const x0 = Math.min(...bs.map(b => b.x)) - 24, x1 = Math.max(...bs.map(b => b.x + b.w)) + 24, y0 = Math.min(...bs.map(b => b.y)) - 14, y1 = BANC + 12;
  // cadre 16/10 centré sur le montage
  const w = x1 - x0, h = y1 - y0, W = Math.max(w, h * 1.6), H = W / 1.6, cx = (x0 + x1) / 2;
  const tri = [...l].sort((a, b) => (a.v === 'potence' ? -1 : 0) - (b.v === 'potence' ? -1 : 0));
  return <svg viewBox={`${cx - W / 2} ${y1 - H} ${W} ${H}`} width="100%" height="100%" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
    <rect x={cx - W / 2} y={BANC} width={W} height="40" fill="#c08a55"/>
    {tri.map((p, i) => <g key={p.uid} dangerouslySetInnerHTML={{ __html: pieceSvg(p, `${uid}${i}`) }}/>)}
    {l.filter(p => p.v === 'potence').map((p, i) => <g key={`c${p.uid}`} dangerouslySetInnerHTML={{ __html: pinceSvg(p, `${uid}c${i}`) }}/>)}
  </svg>;
}

export default function VignettesMontages({ exos, prog, ouvrir }) {
  return <div className="en-sims" data-montages-chapitre>
    {exos.map((e, k) => (
      <button key={e.cle} type="button" className="en-simcarte" data-montage-vignette={e.ex} onClick={() => ouvrir(e)}>
        <span className="en-simcarte-img" style={{ background: '#f8fafc' }}><Dessin id={e.ex} uid={`vm${k}`}/></span>
        <span className="en-simcarte-nom"><span>{COURTS[e.ex] || e.titre.replace(/^Schématiser un montage — /, '')}</span>{prog[e.cle] ? <Pic n="ok"/> : <span aria-hidden="true" style={{ fontSize: 12 }}><Pic n="play"/></span>}</span>
      </button>))}
  </div>;
}
