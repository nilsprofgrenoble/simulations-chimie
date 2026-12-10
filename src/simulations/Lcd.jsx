import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState, useEffect } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./lcdModele";
import { SceneLcd } from "./LcdScene";
import { Afficheur7 } from "./LcdAfficheur";
import { SvgSansTensionCarte, SvgSousTensionCarte, SvgCouchesCarte } from "./LcdSchemas";
import { useLecture, useEtroit, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 345 — « Afficheur à cristaux liquides » (terminale STL, SPCL, Ondes, séquence 17 : stocker, lire et afficher l’information).
//  Une idée : entre deux filtres croisés, une cellule de cristal liquide fait tourner (sans tension) ou non (sous tension) la direction de polarisation ; la zone est donc claire ou sombre, et chaque segment se commande par sa tension.
//  Capacités visées (jamais affichées à l’élève) : expliquer le principe d’un afficheur à cristaux liquides ; décrire le rôle de chaque couche (polariseur, cristal liquide, électrodes, analyseur).
//  Modèle : lcdModele.js. Prérequis : simulation 344 (polariseur et analyseur). Deuxième des cinq simulations de la séquence 17.
// ====================================================
const BLEU = '#0369a1', VIOLET = '#7c3aed';
const SIM_ID = 345, CLE_GUIDE = 'lcd-guide-v1';
declarerDefis(SIM_ID, [['seg', 'Écrire un chiffre sur l’afficheur'], ['ana', 'Choisir l’analyseur d’un afficheur « inversé »']]);
const IDS = ['couches', 'croises', 'helice', 'clair', 'tension', 'sombre', 'segments', 'inverse', 'vue', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const NB = '\u00a0';
const DEF = {
  couches: { cristal: true, tens: false, aP: 0, aA: 90, statut: false }, croises: { cristal: false, tens: false, aP: 0, aA: 90, statut: false },
  helice: { cristal: true, tens: false, aP: 0, aA: 90, statut: false }, clair: { cristal: true, tens: false, aP: 0, aA: 90, statut: false },
  tension: { cristal: true, tens: false, aP: 0, aA: 90, bouton: true, statut: false }, sombre: { cristal: true, tens: true, aP: 0, aA: 90, bouton: true, statut: false },
  segments: { afficheur: true }, inverse: { cristal: true, tens: false, aP: 0, aA: 0, bouton: true, statut: false },
  vue: { cristal: true, tens: false, aP: 0, aA: 90, bouton: true, statut: false }, fin: { cristal: true, tens: false, aP: 0, aA: 90, bouton: true, dragA: true, statut: true },
};

// Valeur qui rejoint progressivement sa cible (0 ou 1) : les molécules s’alignent en une fraction de seconde.
function useProgressif(cible) {
  const [v, setV] = useState(cible), ref = useRef(cible);
  useEffect(() => {
    let id;
    const pas = () => { const d = cible - ref.current; if (Math.abs(d) < 0.01) { ref.current = cible; setV(cible); return; } ref.current += Math.sign(d) * Math.min(Math.abs(d), 0.07); setV(ref.current); id = requestAnimationFrame(pas); };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [cible]);
  return v;
}

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: BLEU }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: BLEU, touchAction: 'pan-y' }}/>
    </div>);
}

function PanneauLcd({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const [tens, setTens] = useState(cfg.tens ?? false), [aP, setAP] = useState(cfg.aP ?? 0), [aA, setAA] = useState(cfg.aA ?? 90), [seg, setSeg] = useState([]);
  const touche = useRef(false);
  useEffect(() => { if (!complet || cfg.bouton === false || (cfg.tens ?? false)) return undefined; const id = setInterval(() => { if (!touche.current) setTens(v => !v); }, 3200); return () => clearInterval(id); }, [complet]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = useProgressif(tens ? 1 : 0);
  const sans = M.chaine({ angleP: aP, angleA: aA, rot: 90 }), inverse = sans.I < 0.25;
  const bascule = k => setSeg(v => (v.includes(k) ? v.filter(x => x !== k) : [...v, k]));
  const chiffre = d => setSeg(M.segmentsDe(d));
  const afficheur = (cfg.afficheur || complet) && (
    <div style={{ marginTop: complet ? 14 : 0 }}>
      <div style={{ ...lbl, fontWeight: 700, marginBottom: 6 }}>{complet ? 'Afficheur à sept segments' : 'Cliquez sur un segment pour le mettre sous tension.'}</div>
      <Afficheur7 actifs={seg} onBascule={bascule} inverse={inverse} aria="Afficheur à sept segments : cliquez sur un segment pour le mettre sous tension ou non." taille={complet ? 170 : 210}/>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
        {complet && [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => <button key={d} type="button" onClick={() => chiffre(d)} style={{ ...stylePetitBouton(false, BLEU), minWidth: 44, minHeight: 44 }}>{d}</button>)}
        <button type="button" onClick={() => setSeg([])} style={{ ...stylePetitBouton(false, '#475569'), minHeight: 44 }}>Tout effacer</button>
      </div>
      <div style={{ ...lbl, textAlign: 'center', marginTop: 6, color: KIT.txt2 }}>{inverse ? 'Filtres parallèles : un segment sous tension devient clair.' : 'Filtres croisés : un segment sous tension devient sombre.'}</div>
    </div>);
  if (cfg.afficheur && !complet) return <div ref={racine}>{afficheur}</div>;
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneLcd angleP={aP} angleA={aA} s={s} cristal={cfg.cristal !== false} t={lec.t} etroit={etroit} onAngleA={complet || cfg.dragA ? setAA : null} onAngleP={complet ? setAP : null} montreStatut={complet || cfg.statut !== false}
        aria="Coupe d’un point d’afficheur : un rétroéclairage, un polariseur, une cellule de cristal liquide entre deux électrodes, un analyseur et un écran ; les petits traits jaunes montrent la direction de polarisation de la lumière ; les bâtonnets violets sont les molécules du cristal liquide."/>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, BLEU)}>▶ Lecture</button>}
        {(complet || cfg.bouton) && <button type="button" aria-pressed={tens} onClick={() => { touche.current = true; setTens(v => !v); }} style={{ ...styleBouton(true, tens ? VIOLET : '#475569'), minHeight: 44 }}>{tens ? 'Tension appliquée : retirer' : 'Appliquer la tension'}</button>}
      </div>
      {complet && <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 10 }}>
        <Curseur id="lcd-ap" label="Axe du polariseur" min={0} max={179} step={1} val={Math.round(aP)} onChange={setAP} fmt={x => `${x}°`}/>
        <Curseur id="lcd-aa" label="Axe de l’analyseur" min={0} max={179} step={1} val={Math.round(aA)} onChange={setAA} fmt={x => `${x}°`}/>
      </div>}
      {complet && afficheur}
    </div>);
}

export function SimulationLcd() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('seg');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const racineD = useRef(null), etroitD = useEtroit(racineD, 560), lecD = useLecture(1e6, true);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'couches', titre: 'Un point d’afficheur',
      texte: <>Un afficheur à cristaux liquides (calculatrice, montre, écran) est formé de zones qui sont <strong>claires</strong> ou <strong>sombres</strong>. La lumière d’un <strong>rétroéclairage</strong> traverse trois éléments : un <strong>polariseur</strong>, une cellule de <strong>cristal liquide</strong> et un <strong>analyseur</strong>. On les a déjà rencontrés : le polariseur et l’analyseur sont les filtres de la simulation précédente.</>,
      tache: { type: 'qcm', q: 'Quel est le rôle du polariseur, placé à l’entrée ?', options: ['rendre la lumière polarisée rectilignement', 'produire la lumière à partir du courant électrique', 'faire tourner la polarisation de la lumière de 90°', 'colorer la lumière en rouge, vert ou bleu'], bonne: 0,
        expl: 'Le rétroéclairage envoie de la lumière naturelle. Le polariseur ne garde qu’une direction : la lumière devient polarisée rectilignement.', indice: 'Souvenez-vous de la lumière naturelle devant un polariseur.' } },
    { id: 'croises', titre: 'Deux filtres croisés',
      texte: <>Retirons d’abord le cristal liquide. Le polariseur est <strong>vertical</strong> et l’analyseur <strong>horizontal</strong> : les filtres sont <strong>croisés</strong>. Regardez la direction des petits traits jaunes avant et après l’analyseur.</>,
      tache: { type: 'qcm', q: 'Sans cristal liquide entre les filtres croisés, que voit-on sur l’écran ?', options: ['rien : la lumière est éteinte', 'la même lumière qu’avant', 'une lumière atténuée', 'une lumière horizontale'], bonne: 0,
        expl: 'Après le polariseur, la lumière est verticale ; l’analyseur horizontal ne laisse passer aucune vibration verticale : c’est l’extinction.', indice: 'Souvenez-vous de ce qui se passe avec des axes perpendiculaires.' } },
    { id: 'helice', titre: 'Le cristal liquide',
      texte: <>On remet le <strong>cristal liquide</strong> : ses molécules sont allongées (les bâtonnets violets). Entre deux plaques, <strong>sans tension</strong>, elles forment une <strong>hélice</strong> : leur direction tourne peu à peu d’une plaque à l’autre. La lumière suit l’hélice. Regardez les traits jaunes dans la cellule.</>,
      tache: { type: 'qcm', q: 'Sans tension, de quel angle tourne la direction de polarisation dans la cellule ?', options: ['90°', '0° : elle ne tourne pas', '45°', '180°'], bonne: 0,
        expl: 'L’hélice fait faire un quart de tour aux molécules, et la polarisation suit : elle tourne de 90°, de verticale à horizontale.', indice: 'Comparez la direction des traits avant et après la cellule.' } },
    { id: 'clair', titre: 'Sans tension',
      texte: <>La lumière sort de la cellule polarisée <strong>horizontalement</strong>. L’analyseur, lui aussi horizontal, est placé juste derrière. L’écran est <strong>éclairé</strong> : la zone est <strong>claire</strong>.</>,
      tache: { type: 'qcm', q: 'Pourquoi la lumière traverse-t-elle l’analyseur ?', options: ['sa polarisation est parallèle à l’axe de l’analyseur', 'elle est naturelle, donc l’analyseur la laisse passer', 'l’analyseur est transparent à toutes les lumières visibles', 'elle n’est pas polarisée, donc rien ne la bloque'], bonne: 0,
        expl: 'Le cristal a tourné la polarisation de 90° : elle est maintenant dans la direction de l’axe de l’analyseur, qui la laisse passer.', indice: 'Comparez la direction de la lumière à la sortie du cristal avec l’axe de l’analyseur.' } },
    { id: 'tension', titre: 'On applique une tension',
      retenirTitre: 'À retenir : sans tension, zone claire', retenir: <><SvgSansTensionCarte/><ul style={ULS}>
        <li>Sans tension, le cristal liquide en <strong>hélice</strong> fait tourner la polarisation de <strong>90°</strong>.</li>
        <li>Filtres croisés : la lumière passe, la zone est <strong>claire</strong>.</li></ul></>,
      texte: <>Une <strong>tension</strong> est appliquée entre les deux plaques (les électrodes) : un <strong>champ électrique</strong> apparaît. Cliquez sur « <strong>Appliquer la tension</strong> » et regardez les molécules : elles <strong>s’alignent le long du champ</strong>, l’hélice disparaît.</>,
      tache: { type: 'qcm', q: 'Sous tension, que devient la direction de polarisation en sortie du cristal ?', options: ['elle ne tourne plus : c’est celle du polariseur', 'elle tourne encore de 90°, comme sans tension', 'elle tourne de 180° au passage du cristal', 'la lumière devient naturelle (non polarisée) en sortie'], bonne: 0,
        expl: 'Sans hélice, rien ne fait tourner la polarisation : elle reste verticale, comme à la sortie du polariseur.', indice: 'Regardez les traits jaunes dans la cellule quand les molécules sont alignées.' } },
    { id: 'sombre', titre: 'Sous tension : zone sombre',
      texte: <>La tension est maintenant appliquée (vous pouvez la retirer et la remettre avec le bouton). La lumière sort de la cellule polarisée <strong>verticalement</strong>, et l’analyseur est <strong>horizontal</strong>.</>,
      tache: { type: 'qcm', q: 'Pourquoi la zone sous tension est-elle sombre ?', options: ['sa polarisation est perpendiculaire à l’axe de l’analyseur : extinction', 'le cristal sous tension absorbe toute la lumière qui le traverse', 'la lampe s’éteint dès que la tension est appliquée', 'l’analyseur tourne tout seul sous l’effet de la tension'], bonne: 0,
        expl: 'La lumière vibre verticalement alors que l’analyseur ne laisse passer que l’horizontale : plus rien ne passe, la zone est sombre.', indice: 'Souvenez-vous des filtres croisés de l’étape 2.' } },
    { id: 'segments', titre: 'Écrire un chiffre',
      retenirTitre: 'À retenir : sous tension, zone sombre', retenir: <><SvgSousTensionCarte/><ul style={ULS}>
        <li>Sous tension, les molécules <strong>s’alignent</strong> : la polarisation n’est plus tournée.</li>
        <li>Filtres croisés : l’analyseur <strong>éteint</strong> la lumière, la zone est <strong>sombre</strong>.</li></ul></>,
      texte: <>Un afficheur à <strong>sept segments</strong> est formé de sept zones, chacune avec ses <strong>électrodes</strong>. Un segment mis sous tension devient sombre. <strong>Cliquez sur les segments</strong> pour écrire un chiffre.</>,
      tache: { type: 'qcm', q: 'Combien de segments faut-il mettre sous tension pour écrire le chiffre 7 ?', options: ['3', '4', '5', '7'], bonne: 0,
        expl: 'Le 7 s’écrit avec trois segments : le segment du haut et les deux de droite (a, b et c).', indice: 'Dessinez le 7 : une barre en haut et un trait à droite (deux segments).' } },
    { id: 'inverse', titre: 'Filtres parallèles',
      texte: <>Certains afficheurs ont des filtres <strong>parallèles</strong> : ici l’analyseur a le même axe que le polariseur. Le cristal fait toujours tourner la polarisation de 90° quand il n’y a <strong>pas de tension</strong>. Appliquez ou retirez la tension et observez.</>,
      tache: { type: 'qcm', q: 'Avec des filtres parallèles, la zone sans tension est :', options: ['sombre', 'claire', 'colorée', 'à moitié éclairée'], bonne: 0,
        expl: 'Sans tension, la polarisation tourne de 90° : elle devient perpendiculaire à l’axe de l’analyseur, donc éteinte. C’est l’inverse d’un afficheur à filtres croisés.', indice: 'Après la cellule, la lumière est-elle parallèle ou perpendiculaire à l’axe de l’analyseur ?' } },
    { id: 'vue', titre: 'Les couches de l’afficheur',
      texte: <>Résumons : le rétroéclairage produit la lumière ; le polariseur la polarise ; le cristal liquide, commandé par la <strong>tension</strong> des électrodes, fait tourner ou non sa polarisation ; l’analyseur laisse passer ou arrête la lumière.</>,
      tache: { type: 'qcm', q: 'Dans quel ordre la lumière traverse-t-elle ces éléments ?', options: ['polariseur, cristal liquide, analyseur', 'analyseur, cristal liquide, polariseur', 'cristal liquide, polariseur, analyseur', 'polariseur, analyseur, cristal liquide'], bonne: 0,
        expl: 'La lumière est d’abord polarisée (polariseur), puis sa polarisation est tournée ou non (cristal liquide), puis elle est analysée (analyseur).', indice: 'Suivez le trajet de la lumière, de gauche à droite sur le schéma.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'À retenir : les couches d’un afficheur', retenir: <><SvgCouchesCarte/><ul style={ULS}>
        <li>Rétroéclairage, <strong>polariseur</strong>, <strong>cristal liquide</strong> entre deux électrodes, <strong>analyseur</strong>.</li>
        <li>La <strong>tension</strong> choisit si la polarisation tourne : elle commande chaque zone, claire ou sombre.</li></ul></>,
      texte: <>Vous savez expliquer comment un afficheur à cristaux liquides produit des zones claires et sombres, et le rôle de chaque couche. Explorez librement ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'seg' ? { genre: 'seg', d: M.tirageDefiSeg(), actifs: [], verifie: false, corr: false } : (() => { const d = M.tirageDefiAna(); return { genre: 'ana', d, A: d.A0, rep: '', verifie: false, corr: false }; })());
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierA = () => { const r = M.diagDefiSeg(defi.d, defi.actifs); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterA(r.ok); };
  const verifierB = () => { const r = M.diagDefiAna(defi.d, lireNombre(defi.rep)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterB(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const boutonsDefi = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button id="lcd-verif-b" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const voletDefi = defi && (() => {
    const d = defi.d;
    if (defi.genre === 'seg') {
      const bascule = k => modifie({ actifs: defi.actifs.includes(k) ? defi.actifs.filter(x => x !== k) : [...defi.actifs, k] });
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : écrire un chiffre</div>
        <div style={{ ...lbl, marginBottom: 8 }}>L’afficheur a des <strong>filtres croisés</strong> : un segment sous tension devient <strong>sombre</strong>. Mettez sous tension les segments qui forment le chiffre <strong>{d.d}</strong>, puis vérifiez. (Le 7 s’écrit avec trois segments.)</div>
        <Afficheur7 actifs={defi.actifs} onBascule={bascule} aria={`Afficheur à sept segments : mettez sous tension les segments qui forment le chiffre ${d.d}.`}/>
        <IndiceDefi cache={false}>Dessinez le chiffre {d.d} avec des barres : chaque barre est un segment à cliquer.</IndiceDefi>
        {boutonsDefi(verifierA, 'seg')}
        {retour(defi.ok, `✓ Correct : le chiffre ${d.d} s’écrit avec ${M.nbSegments(d.d)} segments.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>Pour le chiffre {d.d}, il faut mettre sous tension les segments <strong>{M.segmentsDe(d.d).join(', ')}</strong> ({M.nbSegments(d.d)} segments).</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : un afficheur « inversé »</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Le polariseur d’un afficheur a son axe à <strong>{d.th}°</strong> (angle mesuré depuis la verticale). On veut que la zone <strong>sans tension</strong> soit <strong>sombre</strong>. Quel angle doit avoir l’<strong>axe de l’analyseur</strong>, en degrés (entre 0° et 180°) ? Vous pouvez faire glisser l’analyseur pour essayer.</div>
      <div ref={racineD}><StyleAnim/><SceneLcd angleP={d.th} angleA={defi.A} s={0} t={lecD.t} etroit={etroitD} onAngleA={a => setDefi(x => ({ ...x, A: a }))} montreStatut={false} aria="Coupe d’un point d’afficheur sans tension : on peut tourner l’axe de l’analyseur."/></div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>Axe de l’analyseur = <input value={defi.rep} aria-label="Axe de l’analyseur" inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('lcd-verif-b')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 120, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : '#cbd5e1'}`, fontSize: 15 }}/> °</label>
      <IndiceDefi cache={false}>Sans tension, la lumière sort de la cellule à {M.mod180(d.th + 90)}° ; pour l’éteindre, l’analyseur doit lui être perpendiculaire.</IndiceDefi>
      {boutonsDefi(verifierB, 'ana')}
      {retour(defi.ok, `✓ Correct : ${d.rep}° (ou ${d.rep + 180}°), le même axe que le polariseur.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>Sortie de la cellule : {d.th}° + 90° = {M.mod180(d.th + 90)}°. Pour l’éteindre, l’analyseur doit être perpendiculaire : {M.mod180(d.th + 90)}° {d.th + 90 >= 180 ? '−' : '+'} 90° = <strong>{d.rep}{NB}°</strong>, soit l’axe du polariseur.</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Filtres idéaux</strong> et lumière d’une seule couleur : le polariseur et l’analyseur laissent passer entièrement la direction de leur axe et arrêtent la direction perpendiculaire.</li>
      <li><strong>Cellule « en hélice »</strong> : sans tension, la polarisation tourne de <strong>exactement 90°</strong> (l’épaisseur de la couche est choisie pour cela) ; sous tension, elle ne tourne plus du tout. En vrai, la rotation dépend un peu de la couleur et les molécules ne s’alignent complètement qu’à forte tension.</li>
      <li><strong>Schéma</strong> : la coupe n’est pas à l’échelle (la couche de cristal fait quelques micromètres) ; chaque bâtonnet violet représente une molécule, vue de côté.</li>
      <li><strong>Éclairage</strong> : on étudie un afficheur éclairé par l’arrière. Une montre ou une calculatrice réfléchit la lumière ambiante avec un miroir placé derrière : le principe est le même.</li>
      <li><strong>Afficheur</strong> : le 7 s’écrit avec trois segments, le 6 et le 9 avec leur « queue » (six segments).</li>
      <li><strong>Défis</strong> : angle d’analyseur accepté à 8° près (lecture sur la scène) ; chiffre : les segments doivent être exactement ceux du chiffre.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Axes croisés, sans tension puis sous tension : la zone est-elle claire ou sombre ?</li>
        <li>Mettez l’analyseur à 0° (parallèle au polariseur) : que devient chaque cas ?</li>
        <li>Tournez ensemble le polariseur et l’analyseur en gardant 90° d’écart : l’afficheur change-t-il ?</li>
        <li>Écrivez le chiffre 8, puis le 1 : combien de segments sont sous tension dans chaque cas ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Sans tension, le cristal liquide en hélice tourne la polarisation de 90° ; sous tension, il ne la tourne plus.</li>
        <li>Filtres croisés : zone claire sans tension, sombre sous tension. Filtres parallèles : l’inverse.</li>
        <li>Chaque segment a ses électrodes : on l’éclaire ou on l’assombrit en le commandant par la tension.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .lcd-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .lcd-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .lcd-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .lcd-in { animation: lcd-fondu 0.35s ease-out; } @keyframes lcd-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Afficheur à cristaux liquides</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment une zone d’un afficheur devient-elle claire ou sombre quand on applique une tension ?</div>
      {!enExplore && <div className={`lcd-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'seg' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['seg', 'Écrire un chiffre'], ['ana', 'Afficheur inversé']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="lcd-in" key="scene"><PanneauLcd key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauLcd cfg={{ cristal: true, tens: false, aP: 0, aA: 90 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
