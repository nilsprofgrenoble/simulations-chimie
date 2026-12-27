/* eslint-disable react-refresh/only-export-components */
// Schémas des questions de biochimie-biologie (1re STL) : ceux des simulations 503 et 511, sans la réponse.
import { SceneIode, SceneFehling, SceneMolecules, SceneEnzyme, SceneTrajet, Courbe } from './BbAmylaseScenes';
import { CourbeTemps, SceneBoucle, SANG, INS } from './BbGlycemieScenes';
import { T, BLEU, ORANGE, ROUGE, VIOLET } from './Sti2dPileCommun';
import * as A from './bbAmylaseModele';
import * as G from './bbGlycemieModele';

const Plaque = () => {
  const lignes = [['tube A', A.plaque(10, {})], ['tube B', A.plaque(10, { enzyme: 'bouillie' })]];
  return <svg viewBox="0 0 460 170" style={{ width: '100%', display: 'block' }} role="img" aria-label="Eau iodée sur deux tubes toutes les deux minutes : le tube A passe du bleu-noir au jaune, le tube B reste bleu-noir.">
    {lignes.map(([n, p], j) => <g key={n}><T x={14} y={46 + j * 60} a="start" s={17} halo={false}>{n}</T>{p.map((g, i) => <circle key={i} cx={114 + i * 62} cy={40 + j * 60} r="22" fill={A.teinte(g.X)} stroke="#94a3b8" strokeWidth="2"/>)}</g>)}
    {A.instants(10).map((m, i) => <T key={i} x={114 + i * 62} y={158} s={16} halo={false}>{m} min</T>)}
  </svg>;
};
const ACT = duree => <Courbe genre="T" courbes={[{ pts: A.courbeT(duree), c: ORANGE }]} note={`essai de ${duree} min`}/>;
const Journee = () => <CourbeTemps duree={1440} horaire courbes={[{ cle: 'G', im: G.journee(), c: SANG }]} repas={G.REPAS_JOUR.map(r => ({ t: r.t, nom: r.nom }))} ymax={1.8}/>;
const Test75 = () => <CourbeTemps duree={180} ymax={4.4} courbes={[['sain', BLEU, 'sujet A'], ['type1', VIOLET, 'sujet B'], ['type2', ROUGE, 'sujet C']].map(([s, c, nom]) => ({ cle: 'G', im: G.simuler({ sujet: G.SUJETS[s], repas: G.TEST75, duree: 180 }), c, nom }))}/>;
const Hormones = () => <CourbeTemps duree={180} ymax={2.6} unite="g/L et insuline en %" courbes={[{ cle: 'G', im: G.simuler({ repas: G.TEST75, duree: 180 }), c: SANG, nom: 'glycémie' }, { cle: 'I', im: G.simuler({ repas: G.TEST75, duree: 180 }), c: INS, nom: 'insuline' }]}/>;
const { capteur, ...SANS_CAPTEUR } = G.PIECES;

export const DESSINS_BB1 = {
  'bb1-molecules': () => <SceneMolecules t={0} compte={false}/>,
  'bb1-iode': () => <SceneIode fait={false}/>,
  'bb1-fehling': () => <SceneFehling fait/>,
  'bb1-plaque': Plaque,
  'bb1-courbe-t': () => ACT(10),
  'bb1-enzyme': () => <SceneEnzyme u={1}/>,
  'bb1-courbe-ph': () => <Courbe genre="pH" courbes={[{ pts: A.courbePH(10), c: BLEU }]} note="essai de 10 min"/>,
  'bb1-trajet': () => <SceneTrajet montre={3}/>,
  'bb1-journee': Journee,
  'bb1-test75': Test75,
  'bb1-hormones': Hormones,
  'bb1-boucle': () => <SceneBoucle cases={SANS_CAPTEUR}/>,
};
