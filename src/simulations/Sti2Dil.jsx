import { useState } from "react";
import { declarerDefis } from "../suivi";
import { KIT, Formule } from "../commun";
import { TpCoquille, Bouton, Rangee, Puce, Grille } from "./TpCoquille";
import * as M from "./sti2DilModele";
import { ORANGE, BLEU } from "./Sti2dPileCommun";
import { ScenePhmetre, SceneDilution, CarteMesurePh, CarteDilution, CartePhDil } from "./Sti2DilScenes";

// ====================================================
// SIM 510 — TP « Mesurer un pH et réaliser une dilution » (terminale STI2D, « Réactions chimiques acido-basiques »).
//  Capacités et modèle : en-tête de sti2DilModele.js.
// ====================================================
const { NB, nbf, fixe, SOLUTIONS, FACTEURS, FIOLES, PIPETTES } = M;
const SIM_ID = 510, CLE = 'sti2-dil-p1';
declarerDefis(SIM_ID, [['conc', 'Concentration'], ['volume', 'Volume à prélever'], ['facteur', 'Facteur de dilution'], ['phdil', 'pH après dilution']]);
const F_H = <Formule><mrow><mo>[</mo><msub><mi>H</mi><mn>3</mn></msub><msup><mi>O</mi><mo>+</mo></msup><mo>]</mo></mrow><mo>=</mo><msup><mn>10</mn><mrow><mo>−</mo><mi>pH</mi></mrow></msup></Formule>;
const F_DIL = <Formule><msub><mi>c</mi><mn>1</mn></msub><mo>×</mo><msub><mi>V</mi><mn>1</mn></msub><mo>=</mo><msub><mi>c</mi><mn>2</mn></msub><mo>×</mo><msub><mi>V</mi><mn>2</mn></msub></Formule>;
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };

export function SimulationDilutionSti2() {
  const [vu, setVu] = useState({ etal: false, mere: false, pip: false, trait: false, fille: false });
  const note = k => setVu(o => ({ ...o, [k]: true }));
  const ETAPES = [
    { id: 'but', titre: 'Avant la mesure',
      texte: <>Ce TP mesure le pH d’un acide, puis prépare une solution dix fois moins concentrée. <strong>Acide : lunettes et blouse.</strong></>,
      tache: { type: 'qcm', q: 'Que faut-il faire avant de mesurer un pH ?', ordreFixe: true, bonne: 2, options: ['chauffer la solution à 100 °C', 'sécher la sonde avec une flamme', 'étalonner le pH-mètre avec des tampons'],
        expl: 'Sans étalonnage, l’appareil peut donner une valeur décalée.', indice: 'L’appareil doit connaître des valeurs sûres.' } },
    { id: 'etal', titre: 'Étalonner',
      texte: <>Plongez la sonde dans les tampons <strong>pH 7</strong> puis <strong>pH 4</strong>, en la rinçant entre les deux.<Rangee><Bouton actif={vu.etal} onClick={() => note('etal')}>Étalonner</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.etal, consigne: vu.etal ? 'Appareil étalonné.' : 'Étalonnez l’appareil.' } },
    { id: 'mere', titre: 'Mesurer la solution mère',
      texte: <>Mesurez le pH de l’acide chlorhydrique.<Rangee><Bouton actif={vu.mere} onClick={() => note('mere')}>Mesurer le pH</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.mere, consigne: vu.mere ? 'pH = 2,00.' : 'Mesurez le pH.' } },
    { id: 'conc', titre: 'La concentration',
      retenirTitre: 'Mesurer un pH', retenir: <CarteMesurePh/>,
      texte: <>Vous lisez <strong>pH = 2,00</strong>.{F_H}</>,
      tache: { type: 'qcm', q: 'La concentration en ions H₃O⁺ vaut :', ordreFixe: true, bonne: 0, options: ['1,0 × 10⁻² mol·L⁻¹', '2,0 mol·L⁻¹', '1,0 × 10² mol·L⁻¹'],
        expl: '10 à la puissance moins 2 donne 0,010 mol·L⁻¹.', indice: '10^(−2).' } },
    { id: 'verrerie', titre: 'Choisir la verrerie',
      texte: <>On veut <strong>100{NB}mL</strong> de solution à <strong>1,0 × 10⁻³{NB}mol·L⁻¹</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle verrerie pour être précis ?', ordreFixe: true, bonne: 1, options: ['une éprouvette et un bécher gradués', 'une pipette jaugée et une fiole jaugée', 'un erlenmeyer et un compte-gouttes'],
        expl: 'La pipette jaugée prélève et la fiole jaugée ajuste le volume final.', indice: 'La verrerie « jaugée » est la plus précise.' } },
    { id: 'volume', titre: 'Le volume à prélever',
      retenirTitre: 'Réussir une dilution', retenir: <CarteDilution/>,
      texte: <>Mère : <strong>1,0 × 10⁻²{NB}mol·L⁻¹</strong>. Fille : 100{NB}mL à <strong>1,0 × 10⁻³{NB}mol·L⁻¹</strong>.{F_DIL}</>,
      tache: { type: 'num', q: 'Volume de solution mère à prélever', unite: 'mL', vrai: 10, tol: 0.01, affiche: v => nbf(v, 1), aide: 'La quantité de soluté se conserve.',
        calcul: () => ['F = frac(1,0 × 10^(-2)|1,0 × 10^(-3)) = 10', 'V = frac(100 mL|10) = 10,0 mL'], pieges: [[1000, 'Divisez le volume de la fiole par le facteur.'], [1, 'La fiole fait 100 mL.']], expl: 'Il faut 10,0 mL de mère.', indice: '100 divisé par 10.' } },
    { id: 'pipette', titre: 'Prélever',
      texte: <>Prélevez <strong>10,0{NB}mL</strong> avec la pipette jaugée et un pipeteur, puis versez dans la fiole.<Rangee><Bouton actif={vu.pip} onClick={() => note('pip')}>Prélever et verser</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.pip, consigne: vu.pip ? 'Les 10,0 mL sont dans la fiole.' : 'Prélevez à la pipette jaugée.' } },
    { id: 'trait', titre: 'Compléter au trait',
      texte: <>Ajoutez de l’eau distillée jusqu’au trait (le bas du ménisque), bouchez et agitez.<Rangee><Bouton actif={vu.trait} onClick={() => note('trait')}>Compléter et agiter</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.trait, consigne: vu.trait ? 'La solution fille est prête et homogène.' : 'Complétez au trait.' } },
    { id: 'prevoir', titre: 'Prévoir le pH',
      retenirTitre: 'Dilution et pH', retenir: <CartePhDil/>,
      texte: <>La solution mère avait un <strong>pH de 2,00</strong>. Elle est diluée <strong>10 fois</strong>.</>,
      tache: { type: 'qcm', q: 'Le pH de la fille sera environ :', ordreFixe: true, bonne: 2, options: ['0,20', '1,00', '3,00'],
        expl: 'La concentration en H₃O⁺ est divisée par 10, le pH augmente de 1.', indice: 'Moins d’ions H₃O⁺ : solution moins acide.' } },
    { id: 'fille', titre: 'Vérifier',
      texte: <>Rincez la sonde, puis mesurez la solution fille.<Rangee><Bouton actif={vu.fille} onClick={() => note('fille')}>Mesurer le pH</Bouton></Rangee></>,
      tache: { type: 'action', ok: vu.fille, consigne: vu.fille ? 'pH = 3,00 : la dilution est réussie.' : 'Mesurez la solution fille.' } },
    { id: 'base', titre: 'Avec une base',
      texte: <>Une soude de <strong>pH 12</strong> est diluée 10 fois.</>,
      tache: { type: 'qcm', q: 'Son pH devient :', ordreFixe: true, bonne: 0, options: ['11', '12', '13'],
        expl: 'Diluer une base fait baisser son pH vers 7.', indice: 'Diluer rapproche de la neutralité.' } },
    { id: 'securite', titre: 'En sécurité',
      texte: <>Vous devez diluer un acide concentré.</>,
      tache: { type: 'qcm', q: 'Quel est le bon geste ?', ordreFixe: true, bonne: 1, options: ['verser vite l’eau dans l’acide concentré', 'verser l’acide dans l’eau, doucement', 'pipeter l’acide à la bouche, lunettes mises'],
        expl: 'La dilution chauffe : on verse l’acide dans beaucoup d’eau, jamais l’inverse, et on ne pipette jamais à la bouche.', indice: 'La chaleur dégagée peut projeter de l’acide.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>étalonner, rincer, mesurer{NB};</li><li>prélever à la pipette jaugée, compléter la fiole au trait{NB};</li><li>diluer 10 fois change le pH d’environ 1 unité, sans dépasser 7.</li></ul>
        <div style={{ marginTop: 6 }}>À vous : essayez d’autres solutions et facteurs.</div></>,
      tache: null },
  ];
  const sceneGuide = (idE, _r, etroit) => {
    const ph = p => <ScenePhmetre etroit={etroit} {...p}/>, dil = p => <SceneDilution etroit={etroit} {...p}/>;
    if (idE === 'but') return ph({});
    if (idE === 'etal') return ph({ etiquette: 'tampons', etalonne: vu.etal, pH: vu.etal ? 4 : undefined });
    if (idE === 'mere' || idE === 'conc') return ph({ etiquette: 'acide', etalonne: true, pH: vu.mere || idE === 'conc' ? 2 : undefined });
    if (idE === 'verrerie' || idE === 'volume') return dil({ etape: 0 });
    if (idE === 'pipette') return dil({ etape: vu.pip ? 2 : 1 });
    if (idE === 'trait') return dil({ etape: vu.trait ? 4 : 2 });
    if (idE === 'prevoir') return dil({ etape: 4 });
    if (idE === 'fille') return ph({ etiquette: 'solution fille', etalonne: true, pH: vu.fille ? 3 : undefined });
    if (idE === 'base') return ph({ etiquette: 'soude', etalonne: true, pH: 12 });
    return ph({ etiquette: 'solution fille', etalonne: true, pH: 3 });
  };

  // ════════════════ TP LIBRE ════════════════
  const [sol, setSol] = useState('acide à 0,010 mol/L'), [F, setF] = useState(10), [fiole, setFiole] = useState(100), [etalonne, setEtalonne] = useState(true), [prep, setPrep] = useState(false), [releves, setReleves] = useState([]), [dernier, setDernier] = useState(null);
  const s = SOLUTIONS[sol], prel = M.aPrelever(fiole, F), possible = PIPETTES.includes(prel), c = prep ? s.c / F : s.c;
  const changer = fn => v => { fn(v); setPrep(false); setDernier(null); };
  const mesurer = () => { const r = { nom: prep ? `${sol}, diluée ${F} fois` : sol, ph: M.mesurePh(c, s.acide, etalonne) }; setDernier(r.ph); setReleves(l => [...l, { ...r, et: etalonne }].slice(-6)); };
  const exploration = etroit => (
    <div className="tp-ex">
      <div className="tp-col"><div><ScenePhmetre pH={dernier ?? undefined} etiquette={prep ? 'solution fille' : 'solution mère'} etalonne={etalonne} etroit={etroit}/></div>
        <div><SceneDilution etape={prep ? 4 : 0} preleve={prel} fiole={fiole} etroit={etroit}/></div></div>
      <div className="tp-col">
        <Rangee titre="Solution mère">{Object.keys(SOLUTIONS).map(k => <Bouton key={k} actif={sol === k} onClick={() => changer(setSol)(k)}>{k}</Bouton>)}</Rangee>
        <Rangee titre="pH-mètre"><Bouton actif={etalonne} onClick={() => { setEtalonne(true); setDernier(null); }}>étalonné</Bouton><Bouton actif={!etalonne} onClick={() => { setEtalonne(false); setDernier(null); }}>non étalonné</Bouton></Rangee>
        <Rangee titre="Diluer (facteur)">{FACTEURS.map(k => <Bouton key={k} actif={F === k} onClick={() => changer(setF)(k)}>{k}</Bouton>)}</Rangee>
        <Rangee titre="Fiole jaugée">{FIOLES.map(k => <Bouton key={k} actif={fiole === k} onClick={() => changer(setFiole)(k)}>{k}{NB}mL</Bouton>)}</Rangee>
        <Grille><Puce nom="à prélever" couleur={ORANGE}>{nbf(prel)}{NB}mL</Puce><Puce nom="verrerie">{possible ? 'pipette' : 'à revoir'}</Puce></Grille>
        {!possible && <div style={lbl}>Pas de pipette usuelle de {nbf(prel)}{NB}mL : changez la fiole ou le facteur.</div>}
        <Rangee><Bouton actif={prep} disabled={!possible || prep} onClick={() => { setPrep(true); setDernier(null); }}>Préparer la solution fille</Bouton><Bouton onClick={mesurer}>Mesurer le pH</Bouton>{prep && <Bouton onClick={() => { setPrep(false); setDernier(null); }}>Revenir à la mère</Bouton>}</Rangee>
        {releves.length > 0 && <div style={lbl}><strong>Mes mesures</strong><ul style={{ margin: '4px 0', paddingLeft: 18 }}>{releves.map((r, i) => <li key={i}>{r.nom} : pH <strong style={{ color: BLEU }}>{fixe(r.ph, 2)}</strong>{r.et ? '' : ' (non étalonné)'}</li>)}</ul></div>}
      </div>
    </div>);

  const DEFIS = [
    { g: 'conc', nom: 'Concentration', unite: 'mmol·L⁻¹', rate: 'Calculez 10^(−pH) puis convertissez en mmol.', aide: <>[H₃O⁺] = 10^(−pH) en mol·L⁻¹, puis × 1 000 pour des mmol·L⁻¹.</>,
      enonce: d => <>Un pH-mètre étalonné affiche <strong>{fixe(d.ph, 2)}</strong>. Quelle est la concentration en H₃O⁺, en mmol·L⁻¹ ?</>,
      corrige: d => <>[H₃O⁺] = 10^(−{fixe(d.ph, 2)}) mol·L⁻¹ = {nbf(d.vrai)} mmol·L⁻¹</>, scene: (d, gagne, etroit) => <ScenePhmetre pH={d.ph} etalonne etroit={etroit}/> },
    { g: 'volume', nom: 'Volume à prélever', unite: 'mL', rate: 'Volume de la fiole divisé par le facteur.', aide: F_DIL,
      enonce: d => <>On dilue <strong>{d.F} fois</strong> dans une fiole de <strong>{d.V}{NB}mL</strong>. Quel volume de solution mère prélever, en mL ?</>,
      corrige: d => <>V = {d.V} divisé par {d.F} = {nbf(d.vrai)} mL</>, scene: (d, gagne, etroit) => <SceneDilution muet etroit={etroit}/> },
    { g: 'facteur', nom: 'Facteur', unite: '', rate: 'Concentration mère divisée par concentration fille.', aide: <>F = c mère divisée par c fille.</>,
      enonce: d => <>La mère est à <strong>{nbf(d.c1, 3)}{NB}mol·L⁻¹</strong>, la fille à <strong>{nbf(d.c2, 3)}{NB}mol·L⁻¹</strong>. Quel est le facteur de dilution ?</>,
      corrige: d => <>F = {nbf(d.c1, 3)} divisé par {nbf(d.c2, 3)} = {nbf(d.vrai)}</>, scene: (d, gagne, etroit) => <SceneDilution muet etroit={etroit}/> },
    { g: 'phdil', nom: 'pH après', unite: '', rate: 'Diluer 10 fois ajoute 1 au pH d’un acide.', aide: <>Chaque division par 10 de [H₃O⁺] augmente le pH de 1.</>,
      enonce: d => <>Un acide de pH <strong>{fixe(d.ph, 1)}</strong> est dilué <strong>{d.F} fois</strong>. Quel pH attendre ?</>,
      corrige: d => <>pH = {fixe(d.ph, 1)} + {Math.log10(d.F)} = {fixe(d.vrai, 1)}</>, scene: (d, gagne, etroit) => <ScenePhmetre muet etroit={etroit}/> },
  ];
  return <TpCoquille simId={SIM_ID} cle={CLE} titre="TP : mesurer un pH, réaliser une dilution" accroche="Étalonnez un pH-mètre, mesurez un acide, puis préparez une solution dix fois moins concentrée et vérifiez."
    etapes={ETAPES} sceneGuide={sceneGuide} exploration={exploration} defis={DEFIS} tirage={M.tirageDefi}
    hypotheses={<><li><strong>Acide fort et base forte</strong> à 25 °C, solutions diluées ; concentrations jusqu’à 0,1 mol·L⁻¹.</li><li><strong>pH-mètre non étalonné</strong> : décalage de 0,3 unité, choisi pour la simulation.</li><li>Les volumes prélevés supposent une pipette jaugée ou graduée adaptée.</li></>}
    essayer={['Que change un pH-mètre non étalonné ?', 'Diluez dix fois puis cent fois : de combien le pH varie-t-il ?', 'Que se passe-t-il avec la soude ?']}
    retenir={<>{F_H}{F_DIL}</>}/>;
}
