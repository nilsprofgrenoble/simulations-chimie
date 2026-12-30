// « À quoi ça sert ? » : un objet du quotidien à démonter, relié à un chapitre et à un métier.
// Carte : vignette animée 360×225 (src/assets/objets/<cle>.gif et .jpg), même style que les cartes de simulation (.en-simcarte).
// Métiers : nommer le domaine (« la maintenance biomédicale »), jamais une personne au masculin ou au féminin ; présenter une femme scientifique.
// Ajouter un objet : un moteur src/objets/<cle>.js (monter(racine) renvoie de quoi l'arrêter ; moule commun : outils.js), les deux vignettes, une entrée dans OBJETS,
// et le chapitre dans CHAPITRES_OBJETS (src/simulations/Entrainement.jsx).
// Page ?sim=603&objet=oxymetre ; EncartObjet : en haut du chapitre.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Pic } from './Pictos';
import './objets/objets.css';

const VIGNETTES = import.meta.glob('./assets/objets/*.{gif,jpg}', { eager: true, query: '?url', import: 'default' });

const OBJETS = [
  { cle: 'oxymetre', chap: 'tstl-spectroscopies', nom: 'L’oxymètre de pouls', sur: 'L’absorbance, à quoi ça sert ?', texte: 'Cette pince mesure la part de l’hémoglobine qui porte du dioxygène, sans piqûre.', appel: 'Une pince qui lit le dioxygène du sang à travers le doigt, avec de la lumière.', charger: () => import('./objets/oxymetre').then(m => m.monterOxymetre) },
  { cle: 'bouilloire', chap: 'tstl-solubilite', nom: 'La bouilloire entartrée', sur: 'Un produit de solubilité, à quoi ça sert ?', texte: 'L’eau versée est limpide, et pourtant une croûte blanche se forme au fond. Le calcaire y était déjà, dissous.', appel: 'Pourquoi le calcaire se dépose-t-il quand l’eau chauffe ?', charger: () => import('./objets/bouilloire').then(m => m.monterBouilloire) },
  { cle: 'vinaigre', chap: 'tstl-acides-bases', nom: 'Le vinaigre à 8 degrés', sur: 'Un titrage, à quoi ça sert ?', texte: 'Ce degré n’a rien à voir avec la température ni avec l’alcool. Il se vérifie avec un peu de soude.', appel: 'Que veut dire ce 8° ? Vérifions l’étiquette goutte à goutte.', charger: () => import('./objets/vinaigre').then(m => m.monterVinaigre) },
  { cle: 'impedance', chap: 'tstl-conductivite', nom: 'La balance impédancemètre', sur: 'Une conductance, à quoi ça sert ?', texte: 'Elle fait passer un courant minuscule d’un pied à l’autre, et en tire une estimation de la graisse du corps.', appel: 'Comment devine-t-elle la part de graisse du corps ?', charger: () => import('./objets/impedance').then(m => m.monterImpedance) },
  { cle: 'javel', chap: 'tstl-oxydoreduction', nom: 'L’eau de Javel', sur: 'Un oxydant, à quoi ça sert ?', texte: 'Un oxydant puissant, qui s’épuise tout seul au fond du placard. Un titrage dit ce qu’il en reste.', appel: 'Pourquoi la date sur la bouteille compte-t-elle ?', charger: () => import('./objets/javel').then(m => m.monterJavel) },
  { cle: 'paracetamol', chap: 'tstl-synthese-organique', nom: 'Le paracétamol', sur: 'Un rendement, à quoi ça sert ?', texte: 'Une seule réaction suffit pour le fabriquer. Le plus long est de le purifier et de prouver qu’il est pur.', appel: 'Du mélange réactionnel au comprimé pur : que perd-on en route ?', charger: () => import('./objets/paracetamol').then(m => m.monterParacetamol) },
  { cle: 'chateau', chap: 'tstl-fluides', nom: 'Le château d’eau', sur: 'La pression d’un liquide, à quoi ça sert ?', texte: 'Une réserve d’eau perchée en haut d’une tour : c’est elle qui pousse l’eau jusqu’à votre robinet.', appel: 'Pourquoi percher l’eau si haut ?', charger: () => import('./objets/chateau').then(m => m.monterChateau) },
  { cle: 'bijou', chap: 'tstl-electrolyse', nom: 'Le bijou plaqué or', sur: 'Une électrolyse, à quoi ça sert ?', texte: 'Du laiton recouvert de quelques millièmes de millimètre d’or. Le courant électrique dépose l’or atome par atome.', appel: 'Combien d’or y a-t-il vraiment sur cette bague ?', charger: () => import('./objets/bijou').then(m => m.monterBijou) },
  { cle: 'guitare', chap: 'tstl-ondes-stationnaires', nom: 'La guitare électrique', sur: 'Une onde stationnaire, à quoi ça sert ?', texte: 'Six cordes d’acier, des aimants et du fil de cuivre. La note se joue dans la corde, le son sort de l’amplificateur.', appel: 'Pourquoi une même corde donne-t-elle plusieurs notes ?', charger: () => import('./objets/guitare').then(m => m.monterGuitare) },
  { cle: 'thermique', chap: 'tstl-ondes-rayonnement', nom: 'La caméra thermique', sur: 'Le rayonnement d’un corps, à quoi ça sert ?', texte: 'Tout ce qui nous entoure émet un rayonnement invisible. Cette caméra le capte et en déduit une température.', appel: 'Comment voir la chaleur s’échapper d’une maison ?', charger: () => import('./objets/thermique').then(m => m.monterThermique) },
  { cle: 'pac', chap: 'tstl-thermique', nom: 'La pompe à chaleur', sur: 'Un cycle thermodynamique, à quoi ça sert ?', texte: 'Elle prend de l’énergie dehors, même en hiver, et la donne à la maison. Elle consomme bien moins d’électricité qu’un radiateur électrique.', appel: 'Comment prendre de la chaleur à un air froid ?', charger: () => import('./objets/pac').then(m => m.monterPac) },
  { cle: 'quartz', chap: 'tstl-ondes-oscillateurs', nom: 'La montre à quartz', sur: 'Un oscillateur, à quoi ça sert ?', texte: 'Un diapason de quartz, plus petit qu’un grain de riz, vibre 32 768 fois par seconde. La montre compte ses vibrations.', appel: 'Qu’est-ce qui bat 32 768 fois par seconde ?', charger: () => import('./objets/quartz').then(m => m.monterQuartz) },
  { cle: 'doppler', chap: 'tstl-ondes', nom: 'L’échographe Doppler', sur: 'L’effet Doppler, à quoi ça sert ?', texte: 'Une sonde posée sur la peau envoie des ultrasons et écoute leur écho. Elle en tire la vitesse du sang.', appel: 'Comment mesurer la vitesse du sang à travers la peau ?', charger: () => import('./objets/doppler').then(m => m.monterDoppler) },
  { cle: 'pluie', chap: 'tstl-ondes-refraction', nom: 'Le détecteur de pluie', sur: 'La réflexion totale, à quoi ça sert ?', texte: 'Caché derrière le rétroviseur, il envoie de la lumière invisible dans le pare-brise. Une goutte suffit à la laisser s’échapper.', appel: 'Comment un pare-brise sent-il une goutte ?', charger: () => import('./objets/pluie').then(m => m.monterPluie) },
  { cle: 'jumelles', chap: 'tstl-ondes-observer', nom: 'Les jumelles', sur: 'Un grossissement, à quoi ça sert ?', texte: 'Deux lunettes côte à côte, avec des prismes pour remettre l’image à l’endroit.', appel: 'Que veut dire « 8 × 42 » sur la molette ?', charger: () => import('./objets/jumelles').then(m => m.monterJumelles) },
  { cle: 'webb', chap: 'tstl-ondes-telescope', nom: 'Le télescope James-Webb', sur: 'Un miroir concave, à quoi ça sert ?', texte: 'Dix-huit miroirs dorés n’en forment qu’un seul, large de 6,5 m, protégé du Soleil par un écran grand comme un court de tennis.', appel: 'Pourquoi un miroir aussi grand, et aussi froid ?', charger: () => import('./objets/webb').then(m => m.monterWebb) },
  { cle: 'fibre', chap: 'tstl-ondes-transmission', nom: 'La fibre optique', sur: 'Une réflexion totale, à quoi ça sert ?', texte: 'Un fil de verre fin comme un cheveu guide la lumière sur des dizaines de kilomètres.', appel: 'Jusqu’où la lumière va-t-elle avant de s’épuiser ?', charger: () => import('./objets/fibre').then(m => m.monterFibre) },
  { cle: 'lcd', chap: 'tstl-ondes-stockage', nom: 'L’écran de la calculatrice', sur: 'La polarisation, à quoi ça sert ?', texte: 'Il ne produit aucune lumière : il laisse passer celle de la pièce, ou il l’arrête.', appel: 'Comment un segment devient-il noir ?', charger: () => import('./objets/lcd').then(m => m.monterLcd) },
  { cle: 'essence', chap: 'tstl-mesure', nom: 'La pompe à essence', sur: 'Une incertitude, à quoi ça sert ?', texte: 'Des pistons, un disque à fentes, un compteur. Tous les ans, on vérifie qu’elle ne se trompe pas de plus de 0,5 %.', appel: '« 20,00 litres » affichés : combien en vrai ?', charger: () => import('./objets/essence').then(m => m.monterEssence) },
  { cle: 'micro', chap: 'tstl-signaux', nom: 'Le message vocal', sur: 'La numérisation, à quoi ça sert ?', texte: 'Dans le téléphone, une membrane plus petite qu’une tête d’épingle suit les vibrations de l’air. Une puce la mesure des milliers de fois par seconde.', appel: 'Comment une voix devient-elle des 0 et des 1 ?', charger: () => import('./objets/micro').then(m => m.monterMicro) },
  { cle: 'imprimante', chap: 'tstl-controle', nom: 'L’imprimante 3D', sur: 'Un moteur pas à pas, à quoi ça sert ?', texte: 'Elle dépose un fil de plastique fondu, couche après couche. Elle ne mesure pas sa position : elle compte ses pas.', appel: 'Comment se place-t-elle au dixième de millimètre ?', charger: () => import('./objets/imprimante').then(m => m.monterImprimante) },
  { cle: 'couveuse', chap: 'tstl-regulation', nom: 'La couveuse', sur: 'Une régulation, à quoi ça sert ?', texte: 'Un air tiède, humide et très stable, pour un bébé né trop tôt. Un régulateur corrige la température sans relâche.', appel: 'Comment tenir la température au plus juste ?', charger: () => import('./objets/couveuse').then(m => m.monterCouveuse) },
  { cle: 'lavande', chap: 'tstl-distillation', nom: 'L’huile essentielle de lavande', sur: 'Une distillation, à quoi ça sert ?', texte: 'De la vapeur traverse les fleurs, emporte leur odeur, puis redevient liquide. L’huile flotte : il n’y a plus qu’à la recueillir.', appel: 'Comment sortir une odeur d’une fleur ?', charger: () => import('./objets/lavande').then(m => m.monterLavande) },
  { cle: 'sel', chap: 'tstl-cristallisation', nom: 'Le sel de mer', sur: 'La solubilité, à quoi ça sert ?', texte: 'L’eau de mer passe de bassin en bassin et s’évapore. Dans le dernier, elle ne peut plus garder son sel dissous.', appel: 'Pourquoi le sel n’apparaît-il que dans les derniers bassins ?', charger: () => import('./objets/sel').then(m => m.monterSel) },
  { cle: 'ceinture', chap: '2gt-forces', nom: 'La ceinture de sécurité', sur: 'Le principe d’inertie, à quoi ça sert ?', texte: 'Un enrouleur caché dans la carrosserie laisse filer la sangle, sauf quand il faut vous retenir.', appel: 'Comment sait-elle qu’il faut se bloquer ? Une simple bille suffit.', charger: () => import('./objets/ceinture').then(m => m.monterCeinture) },
  { cle: 'ecouteur', chap: '2gt-son', nom: 'L’écouteur sans fil', sur: 'Une vibration, à quoi ça sert ?', texte: 'Une membrane plus petite qu’une pièce de monnaie avance et recule des centaines de fois par seconde pour vous faire entendre une voix.', appel: 'Une bobine, un aimant, une membrane : comment en sort-il de la musique ?', charger: () => import('./objets/ecouteur').then(m => m.monterEcouteur) },
  { cle: 'photo', chap: '2gt-lumiere', nom: 'L’appareil photo du téléphone', sur: 'Une lentille convergente, à quoi ça sert ?', texte: 'Des lentilles minuscules se déplacent d’une fraction de millimètre pour former une image nette sur un capteur.', appel: 'Que se passe-t-il quand le téléphone fait la mise au point ?', charger: () => import('./objets/photo').then(m => m.monterPhoto) },
  { cle: 'joystick', chap: '2gt-circuits', nom: 'Le joystick de la manette', sur: 'La loi d’Ohm, à quoi ça sert ?', texte: 'La manette ne sait pas où est votre pouce : elle mesure deux tensions et en déduit l’inclinaison de la tige.', appel: 'Pourquoi le personnage avance-t-il parfois tout seul ?', charger: () => import('./objets/joystick').then(m => m.monterJoystick) },
  { cle: 'radar', chap: '2gt-mesure', nom: 'Le radar routier', sur: 'Une incertitude, à quoi ça sert ?', texte: 'Il mesure une vitesse à distance, et la loi en tire des conséquences. Il faut donc savoir de combien il peut se tromper.', appel: 'Pourquoi la vitesse retenue n’est-elle pas la vitesse mesurée ?', charger: () => import('./objets/radar').then(m => m.monterRadar) },
  { cle: 'boisson', chap: '2gt-solutions', nom: 'La boisson énergisante', sur: 'Une concentration, à quoi ça sert ?', texte: 'De l’eau, beaucoup de sucre et très peu de caféine : tout se joue dans les quantités dissoutes.', appel: 'Que contient vraiment une canette ? Séparons tout ce qui y est dissous.', charger: () => import('./objets/boisson').then(m => m.monterBoisson) },
  { cle: 'batterie', chap: '2gt-microscopique', nom: 'La batterie du téléphone', sur: 'Un ion, à quoi ça sert ?', texte: 'Elle stocke l’énergie sous forme chimique : des ions lithium changent de côté quand on l’utilise.', appel: 'Où va le lithium quand la batterie se vide ?', charger: () => import('./objets/batterie').then(m => m.monterBatterie) },
  { cle: 'refrigerateur', chap: '2gt-transformation-physique', nom: 'Le réfrigérateur', sur: 'Un changement d’état, à quoi ça sert ?', texte: 'Il ne fabrique pas de froid : il fait bouillir un liquide pour prendre de l’énergie aux aliments et la rejeter dans la cuisine.', appel: 'Un liquide qui bout à −12 °C, à la pression de l’air : voilà le secret.', charger: () => import('./objets/refrigerateur').then(m => m.monterFrigo) },
  { cle: 'chaufferette', chap: '2gt-transformation-chimique', nom: 'La chaufferette de poche', sur: 'Une réaction chimique, à quoi ça sert ?', texte: 'Du fer qui rouille, très vite et au bon moment, pour garder les mains au chaud.', appel: 'Pourquoi ne chauffe-t-elle qu’une fois le sachet ouvert ?', charger: () => import('./objets/chaufferette').then(m => m.monterChaufferette) },
  { cle: 'prise', chap: '2gt-transformation-nucleaire', nom: 'Derrière la prise électrique', sur: 'Un noyau d’atome, à quoi ça sert ?', texte: 'En France, environ les deux tiers de l’électricité viennent de noyaux d’uranium que l’on casse. Remontons le fil.', appel: 'Suivez le courant à l’envers, de la prise jusqu’au noyau d’uranium.', charger: () => import('./objets/prise').then(m => m.monterPrise) },
  { cle: 'capture', chap: '2gt-mouvement', nom: 'La capture de mouvement', sur: 'Une trajectoire, à quoi ça sert ?', texte: 'Des petites boules, des caméras et beaucoup d’images : le mouvement d’une personne devient celui d’un personnage.', appel: 'Comment un personnage de jeu apprend-il à courir ?', charger: () => import('./objets/capture').then(m => m.monterCapture) },
];

function Objet({ o, onFermer }) {
  const ref = useRef(null);
  useEffect(() => { let parti = false, arret = null; o.charger().then(monter => { if (!parti && ref.current) arret = monter(ref.current); }); return () => { parti = true; if (arret) arret(); }; }, [o]);
  return (
    <div className="obj sans-zoom" data-objet={o.cle}><main>
      <div className="obj-tete"><div><div className="sur">{o.sur}</div><h1>{o.nom}</h1></div>
        {onFermer && <button type="button" data-fermer onClick={onFermer}>Fermer</button>}</div>
      <p>{o.texte}</p>
      <div ref={ref} style={{ display: 'grid', gap: 10, minWidth: 0 }}><nav className="obj-nav" aria-label="Étapes"/><div className="obj-vue"/></div>
    </main></div>);
}

export function EncartObjet({ chap }) {
  const o = OBJETS.find(x => x.chap === chap), [ouvert, setOuvert] = useState(false);
  useEffect(() => {
    if (!ouvert) return undefined;
    const f = e => { if (e.key === 'Escape') setOuvert(false); }, h = document.documentElement, avant = h.style.overflow;
    h.style.overflow = 'hidden'; window.addEventListener('keydown', f);
    return () => { window.removeEventListener('keydown', f); h.style.overflow = avant; };
  }, [ouvert]);
  if (!o) return null;
  return (<>
    <div data-encart-objet style={{ marginBottom: 16 }}>
      <div className="obj-titre"><Pic n="bulb"/>À quoi ça sert ?</div>
      <button type="button" className="en-simcarte obj-carte" onClick={() => setOuvert(true)}>
        <span className="en-simcarte-img"><img className="anim" src={VIGNETTES[`./assets/objets/${o.cle}.gif`]} alt=""/><img className="fixe" src={VIGNETTES[`./assets/objets/${o.cle}.jpg`]} alt=""/></span>
        <span className="obj-carte-txt"><b>{o.nom}</b><span>{o.appel}</span><i>Démonter <span aria-hidden="true"><Pic n="play"/></span></i></span>
      </button>
    </div>
    {ouvert && createPortal(<div className="obj-plein" role="dialog" aria-modal="true" aria-label={o.nom}><Objet o={o} onFermer={() => setOuvert(false)}/></div>, document.body)}
  </>);
}

export function SimulationObjets() {
  let cle = null;
  try { cle = new URLSearchParams(window.location.search).get('objet'); } catch { /* adresse illisible : premier objet */ }
  return <Objet o={OBJETS.find(x => x.cle === cle) || OBJETS[0]}/>;
}
