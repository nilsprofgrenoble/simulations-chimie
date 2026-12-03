import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./protocoleModele";
import { PosteScene, MiniEtiquette, Controle } from "./PosteScene";
import { SvgTenueCarte, SvgMesuresCarte, SvgSecoursCarte } from "./ProtocoleSchemas";

// ====================================================
// SIM 362 — « Analyser les consignes de sécurité d’un protocole » (première STL, SPCL, Chimie et développement durable : sécurité au laboratoire).
//  Idées : (1) une tenue de base vaut pour toute manipulation (blouse, lunettes, cheveux, chaussures, ni nourriture ni boisson) ;
//  (2) l’étiquette impose des mesures propres au produit : gants (P280, P281), hotte fenêtre baissée (H331, H335, H351, P260), aucune source de chaleur (pictogramme flamme, P210) ;
//  (3) on analyse un protocole en lisant l’étiquette de chaque produit ; (4) en cas d’accident : rincer à l’eau, prévenir l’enseignant (FDS, rubrique 4).
//  Capacités visées (jamais affichées à l’élève) : connaître et appliquer les principales règles de sécurité (EPI) ; analyser et respecter les consignes de sécurité d’un protocole.
//  Modèle : protocoleModele.js. Scène animée : PosteScene.jsx.
// ====================================================
const ROUGE = '#b91c1c';
const SIM_ID = 362, CLE_GUIDE = 'protocole-guide-v1';
declarerDefis(SIM_ID, [['anomalies', 'Repérer les anomalies du poste'], ['mesures', 'Mesures imposées par l’étiquette']]);
const IDS = ['tenue', 'lunettes', 'gants', 'hotte', 'fenetre', 'source', 'acide', 'protocole', 'secours', 'anomalies', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const E = (k, o = {}) => ({ ...M.etatConforme(k), ...o });
// Ce que montre la scène à chaque étape
const DEF = {
  tenue: { k: 'acetone', e: E('acetone', { blouse: false, cheveux: false, chaussures: false, boisson: true }), focus: ['blouse', 'cheveux', 'chaussures'] },
  lunettes: { k: 'acetone', e: E('acetone', { lunettes: false }), focus: ['lunettes'], demo: true },
  gants: { k: 'hcl', e: E('hcl', { gants: false }), focus: ['gants'], demo: true, etiq: true },
  hotte: { k: 'methanol', e: E('methanol', { place: 'loin' }), focus: ['hotte'], demo: true, etiq: true, surligne: ['H301+H311+H331'] },
  fenetre: { k: 'methanol', e: E('methanol', { fenetre: 'levee' }), focus: ['hotte'], demo: true },
  source: { k: 'acetone', e: E('acetone', { place: 'pres', plaque: 'allumee' }), focus: ['plaque'], demo: true, etiq: true, surligne: ['P210'] },
  acide: { k: 'hcl', e: E('hcl') },
  protocole: { protocole: true },
  secours: { k: 'acetone', e: E('acetone'), etiq: true, surligne: ['P305+P351+P338'] },
  anomalies: { k: 'hcl', e: E('hcl', { gants: false, place: 'loin', cheveux: false }) },
};
const MSG = { vapeursDangereuses: 'Les vapeurs dangereuses se répandent vers l’opérateur.', peau: 'Le produit atteint des mains non protégées.', yeux: 'Des gouttes peuvent atteindre des yeux non protégés.', inflammation: 'Les vapeurs inflammables rencontrent la plaque chauffante : risque d’inflammation.' };
const PROTOCOLE = ['Broyer un morceau de feuille d’épinard avec 5 mL de propanone, puis filtrer.', 'Déposer une goutte de l’extrait au bas d’une plaque de chromatographie.', 'Placer la plaque dans une cuve contenant 10 mL d’éluant (cyclohexane et propanone), puis refermer la cuve.', 'Laisser l’éluant monter, sortir la plaque, la sécher et relever les taches.'];

// ---------- le poste dans le parcours : scène, étiquette, bouton « Verser » ----------
function PanneauPoste({ cfg }) {
  const [essai, setEssai] = useState(0);
  const c = essai > 0 ? M.consequences(cfg.k, cfg.e) : null;
  const msgs = c ? Object.keys(MSG).filter(x => c[x]) : [];
  return (
    <div>
      <PosteScene k={cfg.k} e={cfg.e} focus={cfg.focus || []} essai={essai}/>
      {cfg.demo && <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', margin: '8px 0' }}>
        <button type="button" id="pr-verser" onClick={() => setEssai(n => n + 1)} style={styleBouton(true, '#0369a1')}>▶ Verser le produit</button>
        {c && <span role="status" aria-live="polite" style={{ fontSize: 14, fontWeight: 700, color: msgs.length ? '#b91c1c' : '#15803d', lineHeight: 1.5 }}>{msgs.length ? msgs.map(x => MSG[x]).join(' ') : 'Rien d’anormal : les protections sont en place.'}</span>}
      </div>}
      {cfg.etiq && <div style={{ marginTop: 8 }}><MiniEtiquette k={cfg.k} surligne={cfg.surligne || []} compact/></div>}
    </div>);
}
function BlocProtocole() {
  return (
    <div>
      <div style={{ border: `2px solid ${KIT.bord}`, borderRadius: 10, background: '#fff', padding: '8px 12px', maxWidth: 640, margin: '0 auto 10px', color: KIT.txt }}>
        <div style={{ fontWeight: 800, fontSize: 14, color: KIT.txt2 }}>PROTOCOLE : séparer les pigments d’une feuille d’épinard</div>
        <ol style={{ margin: '4px 0 0', paddingLeft: 20, lineHeight: 1.6, fontSize: 14.5 }}>{PROTOCOLE.map(l => <li key={l}>{l}</li>)}</ol>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10, maxWidth: 1000, margin: '0 auto' }}>
        {['acetone', 'cyclohexane'].map(k => <MiniEtiquette key={k} k={k} compact/>)}
      </div>
    </div>);
}

// ---------- exploration : un poste que l’on règle soi-même ----------
function Exploration() {
  const [k, setK] = useState('methanol'), [e, setE] = useState(() => M.etatDepart()), [essai, setEssai] = useState(0);
  const bascule = id => setE(x => id === 'hotte' ? { ...x, fenetre: x.fenetre === 'baissee' ? 'levee' : 'baissee' } : id === 'plaque' ? { ...x, plaque: x.plaque === 'allumee' ? 'eteinte' : 'allumee' }
    : id === 'flacon' ? { ...x, place: { hotte: 'loin', loin: 'pres', pres: 'hotte' }[x.place] } : { ...x, [id]: !x[id] });
  const sty = { width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' };
  const lab = { display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 };
  const puce = (id, texte, actif) => (
    <label key={id} style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, padding: '0 10px', borderRadius: 8, border: `1.5px solid ${actif ? '#0369a1' : KIT.bord}`, background: actif ? '#e0f2fe' : '#fff', fontSize: 14, color: KIT.txt, cursor: 'pointer' }}>
      <input type="checkbox" checked={actif} onChange={() => bascule(id)} style={{ width: 20, height: 20 }}/>{texte}</label>);
  const c = essai > 0 ? M.consequences(k, e) : null, msgs = c ? Object.keys(MSG).filter(x => c[x]) : [];
  const nAno = M.anomalies(k, e).length;
  return (
    <div>
      <style>{`.pr-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; } @media (min-width: 1000px) { .pr-ex { grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); } }`}</style>
      <div style={{ ...lbl, marginBottom: 8 }}>Réglez le poste comme vous le feriez au laboratoire : cliquez sur l’opérateur, la hotte, le flacon ou la plaque chauffante, ou utilisez les réglages. Choisissez ensuite un produit, puis appuyez sur « Verser » pour voir ce qui se passe.</div>
      <div className="pr-ex">
        <div>
          <PosteScene k={k} e={e} onToggle={bascule} essai={essai}/>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', margin: '8px 0' }}>
            <button type="button" id="pr-verser" onClick={() => setEssai(n => n + 1)} style={styleBouton(true, '#0369a1')}>▶ Verser le produit</button>
            <button type="button" onClick={() => { setE(M.etatDepart()); setEssai(0); }} style={styleBouton(false)}><Pic n="refresh"/>Remettre le poste à zéro</button>
            <button type="button" onClick={() => { setE(M.etatConforme(k)); setEssai(0); }} style={styleBouton(false, '#15803d')}>Voir un poste conforme</button>
          </div>
          {c && <div role="status" aria-live="polite" style={{ fontSize: 14, fontWeight: 700, color: msgs.length ? '#b91c1c' : '#15803d', lineHeight: 1.5, marginBottom: 6 }}>{msgs.length ? msgs.map(x => MSG[x]).join(' ') : 'Rien d’anormal : les protections sont en place.'}</div>}
          <div style={{ ...styleBoite, marginTop: 6 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Contrôle du poste : {nAno === 0 ? 'conforme' : `${nAno} anomalie${nAno > 1 ? 's' : ''}`}</div>
            <Controle k={k} e={e}/>
          </div>
        </div>
        <div>
          <div style={{ marginBottom: 8 }}><label htmlFor="pr-k" style={lab}>1. Quel produit ?</label>
            <select id="pr-k" value={k} onChange={ev => { setK(ev.target.value); setEssai(0); }} style={sty}>{M.SCENE_PRODUITS.map(x => <option key={x} value={x}>{M.nomP(x)}</option>)}</select></div>
          <div style={{ marginBottom: 8 }}><div style={lab}>2. Lisez l’étiquette du flacon</div><MiniEtiquette k={k} compact/></div>
          <div style={lab}>3. Votre tenue</div>
          <div style={{ display: 'grid', gap: 6, marginBottom: 8 }}>
            {puce('blouse', 'Blouse boutonnée', e.blouse)}{puce('lunettes', 'Lunettes de protection', e.lunettes)}{puce('gants', 'Gants', e.gants)}{puce('cheveux', 'Cheveux attachés', e.cheveux)}{puce('chaussures', 'Chaussures fermées', e.chaussures)}
          </div>
          <div style={lab}>4. Le poste</div>
          <div style={{ display: 'grid', gap: 6 }}>
            <select aria-label="Place du flacon" value={e.place} onChange={ev => setE(x => ({ ...x, place: ev.target.value }))} style={sty}>
              <option value="hotte">Flacon sous la hotte</option><option value="loin">Flacon sur la paillasse, loin de la plaque</option><option value="pres">Flacon sur la paillasse, contre la plaque</option></select>
            <select aria-label="Fenêtre de la hotte" value={e.fenetre} onChange={ev => setE(x => ({ ...x, fenetre: ev.target.value }))} style={sty}><option value="baissee">Fenêtre de la hotte baissée</option><option value="levee">Fenêtre de la hotte levée</option></select>
            <select aria-label="Plaque chauffante" value={e.plaque} onChange={ev => setE(x => ({ ...x, plaque: ev.target.value }))} style={sty}><option value="eteinte">Plaque chauffante éteinte</option><option value="allumee">Plaque chauffante allumée</option></select>
            {puce('boisson', 'Une boisson sur la paillasse', e.boisson)}
          </div>
        </div>
      </div>
    </div>);
}

export function SimulationProtocole() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('anomalies');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'tenue', titre: 'La tenue de base',
      texte: <>Avant de choisir un produit, une <strong>tenue de base</strong> est exigée de toute personne qui travaille au laboratoire, pour toute manipulation. Voici un poste de travail : l’opérateur est mal équipé. Les éléments de sa tenue sont entourés.</>,
      tache: { type: 'qcm', q: 'Quelle tenue de base porte-t-on pour toute manipulation ?', options: ['blouse ouverte, cheveux libres, chaussures ouvertes si le produit est peu dangereux', 'une blouse, mais les cheveux et les chaussures n’ont pas d’importance', 'blouse boutonnée, cheveux attachés, chaussures fermées', 'seulement des lunettes de protection'], bonne: 2,
        expl: 'Cette tenue ne dépend pas du produit : blouse en coton boutonnée, cheveux longs attachés, chaussures fermées. Elle protège la peau et les vêtements, et évite qu’un cheveu ou un vêtement flottant ne trempe dans un produit ou ne prenne feu.', indice: 'Cette tenue est exigée dans tous les cas : elle ne dépend pas du produit utilisé.' } },
    { id: 'lunettes', titre: 'Protéger les yeux',
      texte: <>Les yeux sont fragiles : une goutte suffit à les abîmer. Appuyez sur « Verser le produit » pour observer une manipulation de propanone par un opérateur qui ne porte pas de lunettes.</>,
      tache: { type: 'qcm', q: 'Quand porte-t-on les lunettes de protection ?', options: ['seulement avec les produits portant le pictogramme corrosion', 'seulement quand on chauffe un liquide', 'seulement avec les produits très toxiques (tête de mort)', 'pendant toute manipulation de produits, même peu dangereux'], bonne: 3,
        expl: 'Une projection est toujours possible : les lunettes se portent pendant toute manipulation, quel que soit le produit. L’étiquette peut les rappeler (P280), mais l’absence de pictogramme ne dispense pas de les porter.', indice: 'Une projection peut arriver avec n’importe quel liquide.' } },
    { id: 'gants', titre: 'Protéger les mains', retenirTitre: 'À retenir : la tenue de base', retenir: <><SvgTenueCarte/><ul style={ULS}><li>La tenue de base vaut pour toute manipulation, quel que soit le produit.</li></ul></>,
      texte: <>Certains produits attaquent la peau : l’étiquette impose alors des gants. Voici l’acide chlorhydrique concentré, manipulé sans gants (appuyez sur « Verser le produit »). Lisez l’étiquette du flacon.</>,
      tache: { type: 'qcm', q: 'Quelle ligne de l’étiquette impose le port de gants ?', options: ['P280 (porter des gants de protection…)', 'P260 (ne pas respirer les vapeurs)', 'H335 (peut irriter les voies respiratoires)', 'P304 + P340 (en cas d’inhalation, transporter la victime à l’extérieur)'], bonne: 0,
        expl: 'P280 est un conseil de prévention : il impose gants, vêtements de protection et protection des yeux. Les lignes H décrivent le danger ; P260 et P304 + P340 concernent les vapeurs.', indice: 'Un conseil qui demande de « porter » un équipement est un conseil de prévention (P2xx).' } },
    { id: 'hotte', titre: 'Les vapeurs dangereuses',
      texte: <>Le méthanol est manipulé ici sur la paillasse. Appuyez sur « Verser le produit » et regardez où vont ses vapeurs. Lisez ensuite l’étiquette : une de ses mentions de danger montre que les respirer est dangereux.</>,
      tache: { type: 'qcm', q: 'Quelle mention de l’étiquette impose de travailler sous la hotte ?', options: ['P210 : tenir à l’écart de la chaleur, des étincelles et des flammes', 'H331 : toxique en cas d’inhalation', 'P405 : garder le produit sous clef, dans une armoire fermée', 'P233 : maintenir le récipient fermé de manière étanche'], bonne: 1,
        expl: 'H331 signale un danger par inhalation : les vapeurs ne doivent pas être respirées, donc on travaille sous la hotte qui les aspire. P210 concerne la chaleur, P405 le rangement, P233 la fermeture du flacon.', indice: 'Cherchez une mention de danger (H) qui parle de respirer, donc d’inhalation.' } },
    { id: 'fenetre', titre: 'La fenêtre de la hotte',
      texte: <>Le flacon est maintenant sous la hotte, mais la fenêtre est relevée. Appuyez sur « Verser le produit » et observez le trajet des vapeurs.</>,
      tache: { type: 'qcm', q: 'Dans quelle position met-on la fenêtre de la hotte pour manipuler ?', options: ['complètement levée, pour mieux voir ce que l’on fait', 'retirée, pour travailler plus à l’aise sous la hotte', 'baissée : l’air entre alors par une ouverture réduite', 'peu importe : une hotte aspire tous les gaz, fenêtre levée ou non'], bonne: 2,
        expl: 'Fenêtre baissée, l’air entre par une ouverture réduite et entraîne les vapeurs vers l’aspiration. Fenêtre levée, l’aspiration est moins efficace et les vapeurs peuvent sortir vers l’opérateur.', indice: 'Regardez sur la scène où vont les vapeurs quand la fenêtre est levée.' } },
    { id: 'source', titre: 'Chaleur et produits inflammables',
      texte: <>La propanone est inflammable : son étiquette porte le pictogramme flamme. Ici, le flacon est posé contre une plaque chauffante allumée. Appuyez sur « Verser le produit », puis relisez la ligne P210.</>,
      tache: { type: 'qcm', q: 'Que faut-il faire avant de verser ce produit ?', options: ['éteindre la plaque et éloigner le flacon de toute source de chaleur', 'laisser la plaque allumée : une plaque n’a pas de flamme', 'refermer la fenêtre de la hotte, ce qui suffit à écarter le risque', 'mettre des gants, ce qui suffit à écarter le risque d’incendie'], bonne: 0,
        expl: 'Le pictogramme flamme et P210 imposent de tenir le produit à l’écart de la chaleur, des étincelles et des flammes : ses vapeurs sont inflammables et peuvent s’enflammer au contact d’une surface chaude, sans flamme.', indice: 'Relisez P210 : « tenir à l’écart de la chaleur, des surfaces chaudes… ».' } },
    { id: 'acide', titre: 'Diluer un acide concentré', retenirTitre: 'À retenir : l’étiquette impose des mesures', retenir: <><SvgMesuresCarte/><ul style={ULS}><li>Chaque mesure se lit sur une ligne de l’étiquette ; la FDS (rubrique 8) précise le type de gants.</li></ul></>,
      texte: <>Pour préparer une solution diluée, on mélange l’acide concentré à de l’eau. Ce mélange <strong>dégage de la chaleur</strong>. Voici l’acide chlorhydrique concentré, sous la hotte, fenêtre baissée, avec la tenue complète.</>,
      tache: { type: 'qcm', q: 'Comment mélange-t-on l’acide concentré et l’eau ?', options: ['chauffer l’acide pour qu’il se mélange plus vite', 'verser l’eau d’un seul coup sur l’acide concentré', 'verser les deux en même temps dans un flacon fermé', 'verser lentement l’acide dans l’eau, en remuant'], bonne: 3,
        expl: 'La dilution d’un acide concentré dégage de la chaleur. En versant lentement l’acide dans l’eau, en remuant, l’eau, plus abondante, absorbe la chaleur ; verser l’eau sur l’acide concentré peut provoquer des projections.', indice: 'L’eau, plus abondante, doit absorber la chaleur dégagée.' } },
    { id: 'protocole', titre: 'Analyser un protocole',
      texte: <>Analyser un protocole, c’est lire l’étiquette de <strong>chaque produit</strong> utilisé et en déduire les mesures à respecter. Voici un protocole et les étiquettes des deux liquides qu’il emploie. Les règles de la tenue de base s’appliquent en plus.</>,
      tache: { type: 'qcm', q: 'Parmi ces consignes, laquelle est imposée par les étiquettes pour ce protocole ?', options: ['porter des gants, comme l’exige le conseil P280 présent sur les deux étiquettes', 'éloigner les flammes et plaques chauffantes (pictogramme flamme, P210)', 'travailler sous la hotte, car les deux produits sont très toxiques par inhalation', 'garder les deux flacons sous clef, comme l’exige le conseil P405 des deux étiquettes'], bonne: 1,
        expl: 'Les deux étiquettes portent le pictogramme flamme et P210 : aucune flamme ni plaque chauffante allumée près des produits. Aucune ne porte P280 (gants), ni H331, H335, H351 ou P260 (hotte), ni P405.', indice: 'Cherchez les lignes que les deux étiquettes ont en commun.' } },
    { id: 'secours', titre: 'En cas d’accident',
      texte: <>Malgré les précautions, un accident peut arriver. La propanone provoque une sévère irritation des yeux (H319). Sur l’étiquette, le conseil <strong>P305 + P351 + P338</strong> dit quoi faire en cas de contact avec les yeux.</>,
      tache: { type: 'qcm', q: 'Du produit a été projeté dans l’œil d’un élève. Que faire tout de suite ?', options: ['frotter l’œil pour retirer le produit, puis attendre un moment', 'fermer l’œil et attendre que la douleur passe d’elle-même', 'rincer longuement à l’eau et prévenir l’enseignant', 'mettre quelques gouttes d’un autre produit pour neutraliser le premier'], bonne: 2,
        expl: 'On rince longuement à l’eau (rince-œil) et on prévient tout de suite l’enseignant. Frotter aggrave la lésion, et on n’ajoute jamais un autre produit. La rubrique 4 de la FDS donne la conduite à tenir.', indice: 'Relisez P305 + P351 + P338 : « rincer avec précaution à l’eau… ».' } },
    { id: 'anomalies', titre: 'Repérer les anomalies', retenirTitre: 'À retenir : en cas d’accident', retenir: <><SvgSecoursCarte/><ul style={ULS}><li>Rincer à l’eau, prévenir l’enseignant ; la FDS (rubrique 4) donne la conduite à tenir.</li></ul></>,
      texte: <>Voici un poste de travail avec de l’acide chlorhydrique concentré. Observez l’opérateur, le flacon et la hotte, et aidez-vous de l’étiquette : certaines mesures ne sont pas respectées.</>,
      tache: { type: 'qcm', q: 'Quelles sont les anomalies de ce poste ?', options: ['gants absents, flacon hors de la hotte, cheveux détachés', 'lunettes absentes, plaque chauffante allumée, blouse ouverte', 'chaussures ouvertes, fenêtre de la hotte levée, boisson sur la paillasse', 'aucune anomalie : seuls les produits très toxiques demandent ces précautions'], bonne: 0,
        expl: 'P280 impose des gants ; H335 et P260 imposent la hotte ; les cheveux longs doivent être attachés. La blouse, les lunettes et les chaussures sont en ordre, la plaque est éteinte et il n’y a pas de boisson.', indice: 'Comparez chaque élément de la tenue et du poste à ce que demande l’étiquette.' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Pour <strong>analyser un protocole</strong>, vous lisez l’étiquette de chaque produit : <strong>P280 ou P281</strong> pour les gants, <strong>H331, H335, H351 ou P260</strong> pour la hotte, <strong>pictogramme flamme et P210</strong> pour la chaleur. La <strong>tenue de base</strong> vaut toujours. En cas d’accident, on rince à l’eau et on prévient l’enseignant. Testez maintenant l’exploration, puis les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'anomalies' ? { genre: 'anomalies', d: M.tirageAnomalies(), rep: [], verifie: false } : { genre: 'mesures', d: M.tirageMesures(), rep: [], verifie: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const basculer = id => setDefi(d => ({ ...d, rep: d.rep.includes(id) ? d.rep.filter(x => x !== id) : [...d.rep, id], verifie: false, corr: false }));
  const verifier = () => {
    const r = defi.genre === 'anomalies' ? M.diagAnomalies(defi.d, defi.rep) : M.diagMesures(defi.d, defi.rep);
    setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); (defi.genre === 'anomalies' ? noterA : noterB)(r.ok);
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const caseA = (id, texte, actif) => (
    <label key={id} style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, padding: '0 10px', borderRadius: 8, border: `1.5px solid ${actif ? ROUGE : KIT.bord}`, background: actif ? '#fef2f2' : '#fff', fontSize: 14, color: KIT.txt, cursor: 'pointer' }}>
      <input type="checkbox" checked={actif} onChange={() => basculer(id)} style={{ width: 20, height: 20 }}/>{texte}</label>);
  const voletDefi = defi && (() => {
    const d = defi.d;
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button id="pr-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(x => ({ ...x, corr: !x.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    const statut = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? '✓ ' : '✗ '}{defi.ok ? 'Bravo. ' : ''}{defi.ok ? '' : 'Pas tout à fait : cliquez sur « Voir la correction ».'}</div>;
    if (defi.genre === 'anomalies') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : repérer les anomalies du poste</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Observez le poste de travail et l’étiquette du flacon. Cochez tout ce qui n’est <strong>pas conforme</strong> avec {M.nomP(d.k).toLowerCase()}. Il peut y en avoir une ou plusieurs.</div>
        <PosteScene k={d.k} e={d.e}/>
        <div style={{ margin: '8px 0' }}><MiniEtiquette k={d.k} compact/></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 6 }}>{M.OBJETS.map(([id, nom]) => caseA(id, nom, defi.rep.includes(id)))}</div>
        <IndiceDefi cache={false}>Comparez chaque élément du poste à la tenue de base, puis à ce que demande l’étiquette : gants (P280, P281), hotte (H331, H335, H351, P260), chaleur (pictogramme flamme, P210). Une plaque allumée ne gêne que près d’un produit inflammable.</IndiceDefi>
        {boutons}{statut}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagAnomalies(d, d.bonnes).msg}</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : mesures imposées par l’étiquette</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Un protocole demande de manipuler {M.nomP(d.k).toLowerCase()}. En plus de la tenue de base, quelles mesures l’étiquette impose-t-elle ? Cochez-les.</div>
      <MiniEtiquette k={d.k} compact/>
      <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>{M.MESURES.map(([id, nom]) => caseA(id, nom, defi.rep.includes(id)))}</div>
      <IndiceDefi cache={false}>Cherchez P280 ou P281 (gants) ; H331, H335, H351 ou P260 (hotte) ; le pictogramme flamme avec P210 (aucune source de chaleur). Si aucune de ces lignes n’est présente, ne cochez rien.</IndiceDefi>
      {boutons}{statut}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{M.diagMesures(d, d.bonnes).msg}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Mesures déduites de l’étiquette</strong> : gants si P280 ou P281 ; hotte si H331, H335, H351 ou P260 ; aucune source de chaleur si le pictogramme flamme et P210 sont présents. Une vraie FDS (rubrique 8) précise la matière des gants et peut demander davantage : lire toujours la fiche du flacon utilisé et le règlement du laboratoire.</li>
      <li><strong>Règles générales</strong> (blouse en coton boutonnée, lunettes, cheveux attachés, chaussures fermées, ni nourriture ni boisson) : elles valent pour toute manipulation, même d’un produit peu dangereux.</li>
      <li><strong>Scène simplifiée</strong> : un produit à la fois, sans montage ni verrerie chauffée. Les animations (vapeurs, projections, risque d’inflammation) sont qualitatives : elles montrent le sens des conséquences, pas leur importance.</li>
      <li><strong>Hotte</strong> : son efficacité dépend aussi de son débit et de l’encombrement ; ici, seule la position de la fenêtre est considérée.</li>
      <li><strong>Hors du sujet</strong> : le rangement et les incompatibilités (simulation « Lire une étiquette CLP ») et l’élimination des déchets ne sont pas traités ici.</li>
      <li><strong>Étiquettes</strong> : mentions H et conseils P d’après les libellés du règlement CLP ; les classements des produits sont des ordres de grandeur pédagogiques, à vérifier sur la fiche du fournisseur.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Choisissez le méthanol : que faut-il changer sur le poste pour qu’il devienne conforme ?</li>
        <li>Une plaque chauffante allumée est-elle toujours une anomalie ? Essayez avec la propanone, puis avec le permanganate de potassium.</li>
        <li>Comparez ce que montre « Verser » avec la fenêtre de la hotte baissée, puis levée.</li>
        <li>Quels produits n’exigent pas de gants d’après leur étiquette ? Porter quand même des gants est-il une anomalie ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Tenue de base pour toute manipulation : blouse en coton boutonnée, lunettes, cheveux attachés, chaussures fermées, ni nourriture ni boisson.</li>
        <li>L’étiquette impose des mesures propres au produit : gants (P280, P281), hotte fenêtre baissée (H331, H335, H351, P260), aucune source de chaleur (pictogramme flamme, P210).</li>
        <li>On verse l’acide concentré dans l’eau, lentement, en remuant.</li>
        <li>Accident : rincer à l’eau, prévenir l’enseignant, lire la rubrique 4 de la FDS.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .pr-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .pr-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .pr-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .pr-in { animation: pr-fondu 0.35s ease-out; } @keyframes pr-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Analyser les consignes de sécurité d’un protocole</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Tenue, hotte, chaleur : lire l’étiquette de chaque produit pour savoir quelles mesures respecter à la paillasse.</div>
      {!enExplore && <div className={`pr-l1${(enGuide && cfg) || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'anomalies' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['anomalies', 'Repérer les anomalies'], ['mesures', 'Mesures imposées']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="pr-in" key={idE}>{cfg.protocole ? <BlocProtocole/> : <PanneauPoste cfg={cfg}/>}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <Exploration/>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
