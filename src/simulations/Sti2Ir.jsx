import { useState } from "react";
import { declarerDefis } from "../suivi";
import { Formule } from "../commun";
import { TpCoquille, Bouton, Rangee, Puce, Grille } from "./TpCoquille";
import * as M from "./sti2IrModele";
import { ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneLiaison, CarteChaine, CarteSupports, CarteDebit } from "./Sti2IrScenes";

// ====================================================
// SIM 516 — TP « Transmettre un message : infrarouge, radio, fibre » (terminale STI2D, « Ondes électromagnétiques »).
//  Capacités et modèle : en-tête de sti2IrModele.js.
// ====================================================
const { NB, nbf } = M;
const SIM_ID = 516, CLE = 'sti2-ir-p1';
declarerDefis(SIM_ID, [['support', 'Choisir le support'], ['duree', 'Durée d’envoi'], ['bits', 'Nombre de bits'], ['lambda', 'Longueur d’onde radio']]);
const F_D = <Formule><mi>t</mi><mo>=</mo><mfrac><mi>N</mi><mi>D</mi></mfrac></Formule>;
const F_L = <Formule><mi>λ</mi><mo>=</mo><mfrac><mi>c</mi><mi>f</mi></mfrac></Formule>;

export function SimulationTransmissionSti2() {
  const [vu, setVu] = useState({ ir: false, carton: false, radio: false, mur: false, fibre: false, plie: false });
  const note = k => setVu(o => ({ ...o, [k]: true }));
  const bouton = (k, texte) => <Rangee><Bouton actif={vu[k]} onClick={() => note(k)}>{texte}</Bouton></Rangee>;
  const ETAPES = [
    { id: 'but', titre: 'La chaîne de transmission',
      texte: <>On veut envoyer le message <strong>1011</strong> d’un boîtier à un autre.</>,
      tache: { type: 'qcm', q: 'De quoi a-t-on besoin ?', ordreFixe: true, bonne: 1, options: ['d’un émetteur et d’une pile seule', 'd’un émetteur, d’un canal et d’un récepteur', 'd’un récepteur et d’un interrupteur'],
        expl: 'Une transmission relie un émetteur à un récepteur par un canal : l’air ou une fibre.', indice: 'Trois éléments.' } },
    { id: 'ir', titre: 'Par infrarouge',
      retenirTitre: 'Une transmission', retenir: <CarteChaine/>,
      texte: <>Envoyez le message par une diode infrarouge à <strong>1{NB}m</strong>, sans obstacle.{bouton('ir', 'Envoyer en infrarouge')}</>,
      tache: { type: 'action', ok: vu.ir, consigne: vu.ir ? 'Le récepteur lit 1011.' : 'Envoyez le message.' } },
    { id: 'carton', titre: 'Un obstacle',
      texte: <>Placez un carton entre les deux boîtiers.{bouton('carton', 'Placer le carton et envoyer')}</>,
      tache: { type: 'action', ok: vu.carton, consigne: vu.carton ? 'Rien n’est reçu.' : 'Essayez avec le carton.' } },
    { id: 'qir', titre: 'Pourquoi ?',
      texte: <>Avec le carton, l’infrarouge ne passe pas.</>,
      tache: { type: 'qcm', q: 'Que faut-il à l’infrarouge ?', ordreFixe: true, bonne: 0, options: ['un trajet dégagé entre les deux', 'un mur pour le réfléchir toujours', 'un fil électrique entre les deux'],
        expl: 'L’infrarouge est un rayonnement proche de la lumière : un objet opaque l’arrête.', indice: 'Comme une lampe torche.' } },
    { id: 'radio', titre: 'Par radio',
      texte: <>Passez en radio, avec le même carton.{bouton('radio', 'Envoyer par radio')}</>,
      tache: { type: 'action', ok: vu.radio, consigne: vu.radio ? 'Le message passe.' : 'Envoyez par radio.' } },
    { id: 'mur', titre: 'Plus loin, un mur',
      texte: <>Essayez à <strong>10{NB}m</strong> à travers un mur.{bouton('mur', 'Envoyer à travers le mur')}</>,
      tache: { type: 'action', ok: vu.mur, consigne: vu.mur ? 'Le message passe encore, avec un niveau plus faible.' : 'Envoyez à travers le mur.' } },
    { id: 'qradio', titre: 'Comparer',
      retenirTitre: 'Trois supports', retenir: <CarteSupports/>,
      texte: <>La radio traverse le carton et le mur.</>,
      tache: { type: 'qcm', q: 'Quel support pour un capteur derrière un mur ?', ordreFixe: true, bonne: 2, options: ['l’infrarouge, car il est invisible', 'la lumière visible d’une lampe', 'l’onde radio, qui traverse le mur'],
        expl: 'La radio convient quand l’émetteur et le récepteur ne se voient pas.', indice: 'Qui passe le mur ?' } },
    { id: 'fibre', titre: 'Par fibre optique',
      texte: <>Reliez les boîtiers par <strong>50{NB}m</strong> de fibre.{bouton('fibre', 'Envoyer par la fibre')}</>,
      tache: { type: 'action', ok: vu.fibre, consigne: vu.fibre ? 'Le signal arrive presque intact (95 %).' : 'Envoyez par la fibre.' } },
    { id: 'plie', titre: 'Plier la fibre',
      texte: <>Faites une boucle très serrée dans la fibre.{bouton('plie', 'Plier et envoyer')}</>,
      tache: { type: 'action', ok: vu.plie, consigne: vu.plie ? 'Le message est perdu.' : 'Pliez la fibre.' } },
    { id: 'qfibre', titre: 'La fibre',
      texte: <>Pliée serré, la fibre laisse échapper la lumière.</>,
      tache: { type: 'qcm', q: 'Dans une fibre droite, la lumière reste dedans grâce :', ordreFixe: true, bonne: 1, options: ['à l’absorption par la gaine', 'à la réflexion totale sur la paroi', 'à une aimantation de la fibre'],
        expl: 'La lumière se réfléchit totalement sur la paroi et suit la fibre ; une courbure trop forte l’en laisse sortir.', indice: 'La lumière rebondit.' } },
    { id: 'debit', titre: 'Combien de temps ?',
      retenirTitre: 'Durée d’envoi', retenir: <CarteDebit/>,
      texte: <>Un fichier de <strong>16{NB}000 bits</strong> est envoyé à <strong>4{NB}000 bit/s</strong>.{F_D}</>,
      tache: { type: 'num', q: 'Durée de transmission', unite: 's', vrai: 4, tol: 0.02, affiche: v => nbf(v), aide: 'Nombre de bits divisé par le débit.',
        calcul: () => ['t = frac(16 000|4 000) = 4,0 s'], pieges: [[0.25, 'Le rapport est inversé.'], [64000000, 'Divisez au lieu de multiplier.']], expl: 'Il faut 4 secondes.', indice: '16 000 divisé par 4 000.' } },
    { id: 'choix', titre: 'Choisir',
      texte: <>On relie deux villes distantes de 200{NB}km, avec un très grand débit.</>,
      tache: { type: 'qcm', q: 'Quel support choisir ?', ordreFixe: true, bonne: 2, options: ['l’infrarouge d’une télécommande', 'un petit module radio domestique', 'la fibre optique avec des relais'],
        expl: 'La fibre porte de grandes quantités d’informations sur de longues distances, avec des répéteurs.', indice: 'Longue distance et grand débit.' } },
    { id: 'bilan', titre: 'Ce qu’on retient',
      texte: <><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>infrarouge : en ligne droite{NB};</li><li>radio : franchit des obstacles{NB};</li><li>fibre : guide la lumière, peu de pertes.</li></ul></>,
      tache: null },
  ];
  const sceneGuide = (idE, _r, etroit) => {
    const sc = p => <SceneLiaison etroit={etroit} {...p}/>;
    if (idE === 'but') return sc({ support: 'infrarouge' });
    if (idE === 'ir') return sc({ envoye: vu.ir });
    if (idE === 'carton') return sc({ obstacle: vu.carton ? 'carton' : 'aucun', envoye: true });
    if (idE === 'qir') return sc({ obstacle: 'carton', envoye: true });
    if (idE === 'radio') return sc({ support: vu.radio ? 'radio' : 'infrarouge', obstacle: 'carton', envoye: true });
    if (idE === 'mur') return sc({ support: 'radio', obstacle: vu.mur ? 'mur' : 'carton', dist: vu.mur ? 10 : 1, envoye: true });
    if (idE === 'qradio') return sc({ support: 'radio', obstacle: 'mur', dist: 10, envoye: true });
    if (idE === 'fibre') return sc({ support: 'fibre', dist: 50, envoye: vu.fibre });
    if (idE === 'plie') return sc({ support: 'fibre', dist: 50, obstacle: vu.plie ? 'fibre pliée' : 'aucun', envoye: true });
    if (idE === 'qfibre') return sc({ support: 'fibre', dist: 50, obstacle: 'fibre pliée', envoye: true });
    return sc({ support: 'fibre', dist: 50, envoye: true });
  };

  // ════════════════ TP LIBRE ════════════════
  const [support, setSupport] = useState('infrarouge'), [obstacle, setObstacle] = useState('aucun'), [dist, setDist] = useState(1), [envoye, setEnvoye] = useState(false);
  const change = f => v => { f(v); setEnvoye(false); };
  const obstaclesDe = s => M.OBSTACLES.filter(o => (s === 'fibre' ? o === 'aucun' || o === 'fibre pliée' : o !== 'fibre pliée'));
  const exploration = etroit => (
    <div className="tp-ex">
      <div className="tp-col"><SceneLiaison support={support} obstacle={obstacle} dist={dist} envoye={envoye} etroit={etroit}/></div>
      <div className="tp-col">
        <Rangee titre="Support">{M.SUPPORTS.map(k => <Bouton key={k} actif={support === k} onClick={() => { change(setSupport)(k); setObstacle('aucun'); }}>{k}</Bouton>)}</Rangee>
        <Rangee titre="Obstacle">{obstaclesDe(support).map(k => <Bouton key={k} actif={obstacle === k} onClick={() => change(setObstacle)(k)}>{k}</Bouton>)}</Rangee>
        <Rangee titre="Distance">{M.DISTANCES.map(k => <Bouton key={k} actif={dist === k} onClick={() => change(setDist)(k)}>{k}{NB}m</Bouton>)}</Rangee>
        <Rangee><Bouton onClick={() => setEnvoye(true)}>Envoyer 1011</Bouton></Rangee>
        {envoye && <Grille><Puce nom="niveau reçu" couleur={ORANGE}>{M.niveau(support, obstacle, dist)}{NB}%</Puce><Puce nom="message" couleur={BLEU}>{M.recu(support, obstacle, dist)}</Puce></Grille>}
      </div>
    </div>);

  const DEFIS = [
    { g: 'support', nom: 'Support', unite: '', choix: M.SUPPORTS, rate: 'Pensez à la distance, aux obstacles et au débit.', aide: <>Infrarouge : ligne droite. Radio : murs. Fibre : loin, grand débit.</>,
      enonce: d => <>{d.t} <strong>Quel support ?</strong></>, corrige: d => <>Réponse : {d.vrai}.</>, scene: (d, g, etroit) => <SceneLiaison support="radio" muet etroit={etroit}/> },
    { g: 'duree', nom: 'Durée', unite: 's', rate: 'Nombre de bits divisé par le débit.', aide: F_D,
      enonce: d => <><strong>{nbf(d.bits, 0)} bits</strong> sont envoyés à <strong>{nbf(d.debit, 0)} bit/s</strong>. Quelle durée, en s ?</>,
      corrige: d => <>t = {nbf(d.bits, 0)} divisé par {nbf(d.debit, 0)} = {nbf(d.vrai)} s</>, scene: (d, g, etroit) => <SceneLiaison support="fibre" muet etroit={etroit}/> },
    { g: 'bits', nom: 'Nombre de bits', unite: 'bits', rate: 'Débit multiplié par la durée.', aide: <>N = D × t.</>,
      enonce: d => <>À <strong>{nbf(d.debit, 0)} bit/s</strong> pendant <strong>{d.t}{NB}s</strong>, combien de bits passent ?</>,
      corrige: d => <>N = {nbf(d.debit, 0)} × {d.t} = {nbf(d.vrai, 0)} bits</>, scene: (d, g, etroit) => <SceneLiaison support="infrarouge" muet etroit={etroit}/> },
    { g: 'lambda', nom: 'Longueur d’onde', unite: 'm', rate: 'c divisé par f, avec f en hertz.', aide: F_L,
      enonce: d => <>Un module radio émet à <strong>{d.f}{NB}MHz</strong>. Longueur d’onde, en m ? (c = 3,0 × 10⁸ m/s)</>,
      corrige: d => <>λ = 3,0 × 10⁸ divisé par {d.f} × 10⁶ = {nbf(d.vrai)} m</>, scene: (d, g, etroit) => <SceneLiaison support="radio" muet etroit={etroit}/> },
  ];
  return <TpCoquille simId={SIM_ID} cle={CLE} titre="TP : transmettre par infrarouge, radio ou fibre" accroche="Envoyez un message codé d’un boîtier à l’autre, ajoutez des obstacles et comparez trois supports."
    etapes={ETAPES} sceneGuide={sceneGuide} exploration={exploration} defis={DEFIS} tirage={M.tirageDefi}
    hypotheses={<><li><strong>Niveaux reçus</strong> et seuil de 20{NB}% : valeurs inventées, en ordres de grandeur.</li><li>L’infrarouge est supposé sans réflexion utile sur les murs.</li><li>Les longues liaisons par fibre utilisent des répéteurs, non représentés.</li></>}
    essayer={['Quel support passe le carton ?', 'La distance change-t-elle beaucoup la fibre ?', 'Que se passe-t-il en infrarouge à 50 m ?']}
    retenir={<>{F_D}{F_L}</>}/>;
}
