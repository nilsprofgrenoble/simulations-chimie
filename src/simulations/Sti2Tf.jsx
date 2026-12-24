import { useState } from "react";
import { declarerDefis } from "../suivi";
import { Formule } from "../commun";
import { TpCoquille, Bouton, Rangee, Puce, Grille } from "./TpCoquille";
import * as M from "./sti2TfModele";
import { ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneTransfo, CarteRapport, CarteRendement, CarteIsolation } from "./Sti2TfScenes";

// ====================================================
// SIM 515 — TP « Mesurer un transformateur » (terminale STI2D, « Énergie électrique »).
//  Capacité et modèle : en-tête de sti2TfModele.js.
// ====================================================
const { NB, nbf, fixe, U1, M_TF } = M;
const SIM_ID = 515, CLE = 'sti2-tf-p1';
declarerDefis(SIM_ID, [['rapport', 'Rapport de transformation'], ['tension', 'Tension au secondaire'], ['rendement', 'Rendement'], ['type', 'Quel transformateur ?']]);
const F_M = <Formule><mi>m</mi><mo>=</mo><mfrac><msub><mi>U</mi><mn>2</mn></msub><msub><mi>U</mi><mn>1</mn></msub></mfrac></Formule>;
const F_ETA = <Formule><mi>η</mi><mo>=</mo><mfrac><msub><mi>P</mi><mn>2</mn></msub><msub><mi>P</mi><mn>1</mn></msub></mfrac></Formule>;

export function SimulationTransfoSti2() {
  const [vu, setVu] = useState({ tension: false, continu: false, charge: false, double: false });
  const note = k => setVu(o => ({ ...o, [k]: true }));
  const bouton = (k, texte) => <Rangee><Bouton actif={vu[k]} onClick={() => note(k)}>{texte}</Bouton></Rangee>;
  const ETAPES = [
    { id: 'but', titre: 'Avant de brancher',
      texte: <>On veut mesurer un petit transformateur de TP, alimenté en <strong>basse tension</strong> ({U1}{NB}V).</>,
      tache: { type: 'qcm', q: 'Quelle alimentation faut-il au primaire ?', ordreFixe: true, bonne: 0, options: ['une tension alternative sinusoïdale', 'une tension continue de pile', 'aucune, il fonctionne tout seul'],
        expl: 'Un transformateur a besoin d’un courant qui varie pour fonctionner.', indice: 'Le champ magnétique doit varier.' } },
    { id: 'tension', titre: 'À vide',
      texte: <>Branchez un voltmètre au primaire et un au secondaire, sans charge.{bouton('tension', 'Mettre sous tension')}</>,
      tache: { type: 'action', ok: vu.tension, consigne: vu.tension ? 'U₁ = 24,0 V et U₂ = 12,0 V.' : 'Mettez sous tension.' } },
    { id: 'rapport', titre: 'Le rapport',
      texte: <><strong>U₁ = 24,0{NB}V</strong> et <strong>U₂ = 12,0{NB}V</strong> à vide.{F_M}</>,
      tache: { type: 'num', q: 'Rapport de transformation m', unite: '', vrai: M_TF, tol: 0.02, affiche: v => nbf(v), aide: 'Tension secondaire divisée par tension primaire.',
        calcul: () => ['m = frac(12,0|24,0) = 0,50'], pieges: [[2, 'Le rapport est inversé.']], expl: 'La tension est divisée par 2.', indice: '12 divisé par 24.' } },
    { id: 'type', titre: 'Quel rôle ?',
      retenirTitre: 'Rapport de transformation', retenir: <CarteRapport/>,
      texte: <><strong>m = 0,50</strong>.</>,
      tache: { type: 'qcm', q: 'Ce transformateur est :', ordreFixe: true, bonne: 2, options: ['élévateur de tension', 'un isolement sans changement', 'abaisseur de tension'],
        expl: 'm plus petit que 1 : la tension de sortie est plus faible.', indice: 'Comparez U₂ à U₁.' } },
    { id: 'continu', titre: 'Et en continu ?',
      texte: <>Remplacez la source par une tension continue de {U1}{NB}V.{bouton('continu', 'Passer en continu')}</>,
      tache: { type: 'action', ok: vu.continu, consigne: vu.continu ? 'Au secondaire : 0 V.' : 'Essayez en continu.' } },
    { id: 'charge', titre: 'Avec une charge',
      texte: <>Revenez en alternatif, branchez une résistance au secondaire, un ampèremètre et un wattmètre.{bouton('charge', 'Brancher la charge')}</>,
      tache: { type: 'action', ok: vu.charge, consigne: vu.charge ? 'U₂ = 11,4 V, I₂ = 1,00 A, P₁ = 12,5 W.' : 'Branchez la charge.' } },
    { id: 'p2', titre: 'La puissance fournie',
      texte: <><strong>U₂ = 11,4{NB}V</strong> et <strong>I₂ = 1,00{NB}A</strong> (charge résistive).</>,
      tache: { type: 'num', q: 'Puissance P₂ fournie à la charge', unite: 'W', vrai: 11.4, tol: 0.02, affiche: v => nbf(v), aide: 'Pour une résistance, P₂ = U₂ × I₂.',
        calcul: () => ['P₂ = 11,4 × 1,00 = 11,4 W'], pieges: [[12.4, 'Multipliez au lieu d’additionner.']], expl: 'La charge reçoit 11,4 W.', indice: 'P = U × I.' } },
    { id: 'eta', titre: 'Le rendement',
      texte: <><strong>P₂ = 11,4{NB}W</strong> et le wattmètre affiche <strong>P₁ = 12,5{NB}W</strong>.{F_ETA}</>,
      tache: { type: 'num', q: 'Rendement, en %', unite: '%', vrai: 91.2, tol: 0.015, affiche: v => nbf(v, 0), aide: 'P₂ divisé par P₁, puis × 100.',
        calcul: () => ['η = frac(11,4|12,5) = 0,91', 'η ≈ 91 %'], pieges: [[110, 'Le rapport est inversé.'], [0.91, 'Donnez le résultat en pourcentage.']], expl: 'Le transformateur transmet environ 91 % de l’énergie reçue.', indice: '11,4 divisé par 12,5.' } },
    { id: 'pertes', titre: 'Où va le reste ?',
      retenirTitre: 'Rendement', retenir: <CarteRendement/>,
      texte: <>Il manque <strong>1,1{NB}W</strong>.</>,
      tache: { type: 'qcm', q: 'Ces watts sont :', ordreFixe: true, bonne: 1, options: ['stockés dans le noyau pour plus tard', 'perdus en chaleur dans le transformateur', 'renvoyés vers la source sans effet'],
        expl: 'Les fils chauffent et le noyau aussi : ce sont les pertes.', indice: 'Le transformateur tiédit.' } },
    { id: 'double', titre: 'Plus de courant',
      texte: <>Ajoutez une résistance pour faire passer <strong>2,00{NB}A</strong>.{bouton('double', 'Augmenter la charge')}</>,
      tache: { type: 'action', ok: vu.double, consigne: vu.double ? 'U₂ = 10,8 V et P₁ = 24,5 W.' : 'Augmentez la charge.' } },
    { id: 'compare', titre: 'Comparer',
      texte: <>À 2,00{NB}A, le rendement vaut <strong>88{NB}%</strong> (91{NB}% à 1,00{NB}A).</>,
      tache: { type: 'qcm', q: 'Pourquoi le rendement baisse-t-il ?', ordreFixe: true, bonne: 0, options: ['les pertes dans les fils croissent avec I²', 'le rapport m double avec le courant', 'la source fournit une tension continue'],
        expl: 'Les fils dissipent une puissance proportionnelle au carré du courant.', indice: 'Pensez à l’effet Joule.' } },
    { id: 'isolation', titre: 'Sécurité',
      texte: <>Les deux bobines ne sont reliées par aucun fil.</>,
      tache: { type: 'qcm', q: 'Comment appelle-t-on cette séparation ?', ordreFixe: true, bonne: 2, options: ['un court-circuit', 'une mise à la terre', 'une isolation galvanique'],
        expl: 'L’énergie passe par le champ magnétique, sans contact électrique entre les deux circuits.', indice: 'Aucun fil commun.' } },
    { id: 'bilan', titre: 'Ce qu’on retient',
      retenirTitre: 'Isolation', retenir: <CarteIsolation/>,
      texte: <><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>m = U₂ par U₁, à vide{NB};</li><li>rendement = P₂ par P₁{NB};</li><li>le transformateur ne fonctionne qu’en alternatif.</li></ul></>,
      tache: null },
  ];
  const sceneGuide = (idE, _r, etroit) => {
    const tf = p => <SceneTransfo etroit={etroit} {...p}/>;
    const vide = { U1v: U1, U2v: M.secondaire(0) };
    if (idE === 'but') return tf({});
    if (idE === 'tension') return tf(vu.tension ? vide : {});
    if (idE === 'rapport' || idE === 'type') return tf(vide);
    if (idE === 'continu') return tf(vu.continu ? { source: 'continu', U1v: U1, U2v: 0 } : vide);
    if (idE === 'charge') return tf(vu.charge ? { charge: true, U1v: U1, U2v: M.secondaire(1), I2v: 1, P1v: M.P1(1) } : vide);
    if (idE === 'double') return tf(vu.double ? { charge: true, U1v: U1, U2v: M.secondaire(2), I2v: 2, P1v: M.P1(2) } : { charge: true, U1v: U1, U2v: M.secondaire(1), I2v: 1, P1v: M.P1(1) });
    if (idE === 'compare') return tf({ charge: true, U1v: U1, U2v: M.secondaire(2), I2v: 2, P1v: M.P1(2) });
    return tf({ charge: true, U1v: U1, U2v: M.secondaire(1), I2v: 1, P1v: M.P1(1) });
  };

  // ════════════════ TP LIBRE ════════════════
  const [I2, setI2] = useState(0), [source, setSource] = useState('alternatif');
  const alt = source === 'alternatif';
  const exploration = etroit => (
    <div className="tp-ex">
      <div className="tp-col"><SceneTransfo source={source} charge={I2 > 0} U1v={U1} U2v={alt ? M.secondaire(I2) : 0} I2v={alt ? I2 : 0} P1v={alt ? M.P1(I2) : 0} etroit={etroit}/></div>
      <div className="tp-col">
        <Rangee titre="Alimentation">{['alternatif', 'continu'].map(k => <Bouton key={k} actif={source === k} onClick={() => setSource(k)}>{k}</Bouton>)}</Rangee>
        <Rangee titre="Courant demandé par la charge">{M.COURANTS.map(k => <Bouton key={k} actif={I2 === k} onClick={() => setI2(k)}>{k === 0 ? 'à vide' : `${nbf(k)} A`}</Bouton>)}</Rangee>
        {alt ? <Grille><Puce nom={I2 === 0 ? 'm (à vide)' : 'U₂ par U₁'} couleur={ORANGE}>{fixe(M.secondaire(I2) / U1, 2)}</Puce><Puce nom="P₂">{fixe(M.P2(I2), 1)}{NB}W</Puce><Puce nom="rendement" couleur={BLEU}>{I2 > 0 ? `${nbf(M.rendement(I2) * 100, 0)} %` : '–'}</Puce><Puce nom="pertes">{fixe(M.P1(I2) - M.P2(I2), 1)}{NB}W</Puce></Grille> : <div style={{ fontSize: 14 }}>En continu, rien ne passe au secondaire. Ne laissez pas un vrai transformateur alimenté en continu : il chaufferait.</div>}
      </div>
    </div>);

  const DEFIS = [
    { g: 'rapport', nom: 'Rapport', unite: '', rate: 'U₂ divisée par U₁.', aide: F_M,
      enonce: d => <>À vide : <strong>U₁ = {nbf(d.u1)}{NB}V</strong> et <strong>U₂ = {nbf(d.u2)}{NB}V</strong>. Que vaut m ?</>,
      corrige: d => <>m = {nbf(d.u2)} divisé par {nbf(d.u1)} = {nbf(d.vrai)}</>, scene: (d, g, etroit) => <SceneTransfo muet etroit={etroit}/> },
    { g: 'tension', nom: 'Tension', unite: 'V', rate: 'U₂ = m × U₁.', aide: <>U₂ = m × U₁.</>,
      enonce: d => <>Un transformateur de rapport <strong>m = {nbf(d.m)}</strong> est sous <strong>{d.u1}{NB}V</strong>. Quelle tension U₂ à vide, en V ?</>,
      corrige: d => <>U₂ = {nbf(d.m)} × {d.u1} = {nbf(d.vrai)} V</>, scene: (d, g, etroit) => <SceneTransfo muet etroit={etroit}/> },
    { g: 'rendement', nom: 'Rendement', unite: '%', rate: 'P₂ divisée par P₁, puis × 100.', aide: F_ETA,
      enonce: d => <>Le transformateur reçoit <strong>{nbf(d.p1)}{NB}W</strong> et fournit <strong>{nbf(d.p2)}{NB}W</strong>. Quel rendement, en % ?</>,
      corrige: d => <>η = {nbf(d.p2)} divisé par {nbf(d.p1)} = {nbf(d.vrai, 0)} %</>, scene: (d, g, etroit) => <SceneTransfo charge muet etroit={etroit}/> },
    { g: 'type', nom: 'Type', unite: '', choix: ['abaisseur', 'isolement', 'élévateur'], rate: 'Comparez m à 1.', aide: <>m &lt; 1 abaisseur ; m = 1 isolement ; m &gt; 1 élévateur.</>,
      enonce: d => <>Un transformateur a un rapport <strong>m = {nbf(d.m)}</strong>. Lequel est-ce ?</>,
      corrige: d => <>m = {nbf(d.m)} : {d.vrai}.</>, scene: (d, g, etroit) => <SceneTransfo muet etroit={etroit}/> },
  ];
  return <TpCoquille simId={SIM_ID} cle={CLE} titre="TP : mesurer un transformateur" accroche="Mesurez le rapport de transformation à vide, puis le rendement en charge avec un wattmètre."
    etapes={ETAPES} sceneGuide={sceneGuide} exploration={exploration} defis={DEFIS} tirage={M.tirageDefi}
    hypotheses={<><li><strong>Transformateur</strong> inventé : rapport 0,50, pertes dans le fer de 0,5{NB}W et résistance ramenée au secondaire de 0,6{NB}Ω.</li><li>La charge est une résistance : P₂ = U₂ × I₂.</li><li>TP en basse tension : jamais sur le secteur.</li></>}
    essayer={['Quel courant donne le meilleur rendement ?', 'Comment varie U₂ quand le courant augmente ?', 'Que se passe-t-il en continu ?']}
    retenir={<>{F_M}{F_ETA}</>}/>;
}
