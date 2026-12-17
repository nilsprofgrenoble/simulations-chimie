import { useRef, useState } from "react";
import { KIT, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";

// Boucle de régulation à compléter, disposée à l'horizontale comme dans les annales : les titres sont donnés, l'élève dépose les éléments
// de la situation (étiquettes) dans les cadres « … ». Glisser-déposer (souris ou doigt) ; sinon toucher une étiquette puis toucher un cadre.
// zones : [{ id, bonne }] ; termes : [[id, texte]] ; valeur : { idZone: idTerme } ; onChange(nouvelleValeur)
const W = 700, H_BOUCLE = 350, H_CHAINE = 230, H_ECH = 270, H_DIST = 300, H_ELEC = 330, H_CORDE = 350, H_PILE = 384, H_REFR = 350, ENCRE = '#0f172a', GRIS = '#475569', VERT = '#15803d', ROUGE = '#b91c1c';
// Emplacement des cadres, en unités du dessin (x, y, largeur, hauteur)
const CADRES_BOUCLE = {
  consigne: [4, 162, 84, 48], regulateur: [98, 136, 104, 50], actionneur: [292, 136, 104, 50],
  reglante: [320, 56, 120, 48], perturbation: [470, 24, 130, 46], reglee: [602, 86, 94, 56], capteur: [292, 272, 104, 50],
};
// Chaîne de blocs : cinq cadres alignés ; les noms des signaux entre les blocs sont fournis par l'exercice (signaux)
const CADRES_ECH = { chE: [6, 62, 112, 46], chS: [582, 62, 112, 46], frE: [582, 166, 112, 46], frS: [6, 166, 112, 46] };
const CADRES_DIST = { ballon: [30, 252, 150, 40], colonne: [150, 78, 140, 40], thermo: [262, 4, 130, 34], refrigerant: [330, 158, 150, 40], recepteur: [530, 252, 150, 40] };
const CADRES_ELEC = { anode: [30, 112, 170, 46], cathode: [500, 112, 170, 46], oxy: [14, 276, 334, 44], red: [352, 276, 334, 44] };
// Corde vibrante fixée à ses deux extrémités, 3 fuseaux : nœuds en x = 60, 253,3, 446,7, 640 (fuseau = 193,3 unités)
const CADRES_CORDE = { noeud: [20, 6, 150, 40], ventre: [275, 6, 150, 40], entreNoeuds: [236, 196, 228, 40], longueur: [236, 296, 228, 40] };
// Pile zinc-cuivre : deux demi-piles reliées par un pont salin ; lames en x = 130 (gauche) et 570 (droite)
const CADRES_PILE = { poleG: [4, 104, 106, 34], poleD: [590, 104, 106, 34], fil: [150, 6, 400, 34], pont: [262, 172, 176, 78], nomG: [50, 334, 200, 38], nomD: [450, 334, 200, 38] };
// Réfraction à une interface plane : normale verticale en x = 350, interface en y = 190 ; i1 = 40°, i2 = 26° (mesurés depuis la normale)
const CADRES_REFR = { rIncident: [30, 14, 170, 38], normale: [390, 6, 150, 34], i1: [390, 102, 170, 38], i2: [96, 236, 170, 38], rRefracte: [452, 288, 170, 38] };
const CORDE = { x0: 60, x1: 640, y: 140, a: 62, n: 3 };
const coube = (signe) => { const { x0, x1, y, a, n } = CORDE; const pts = []; for (let i = 0; i <= 120; i++) { const x = x0 + (x1 - x0) * i / 120; pts.push(`${x.toFixed(1)},${(y - signe * a * Math.sin(Math.PI * n * i / 120)).toFixed(1)}`); } return 'M ' + pts.join(' L '); };
const CADRES_CHAINE = Object.fromEntries([0, 1, 2, 3, 4].map(i => [`bloc${i}`, [8 + i * 134, 118, 100, 64]]));
const pct = (h, [x, y, w, hh]) => ({ left: `${x / W * 100}%`, top: `${y / h * 100}%`, width: `${w / W * 100}%`, height: `${hh / h * 100}%` });
const Fl = ({ x1, y1, x2, y2 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a);
  return <g><line x1={x1} y1={y1} x2={x2 - 9 * c} y2={y2 - 9 * s} stroke={ENCRE} strokeWidth="2.4"/><polygon points={`${x2},${y2} ${x2 - 12 * c - 6 * s},${y2 - 12 * s + 6 * c} ${x2 - 12 * c + 6 * s},${y2 - 12 * s - 6 * c}`} fill={ENCRE}/></g>;
};
const T = ({ x, y, t, a = 'middle', w = 600 }) => <text x={x} y={y} fontSize="15" fontWeight={w} fill={ENCRE} textAnchor={a}>{t}</text>;

export default function LegendeHorizontale({ zones, termes, valeur, onChange, corrige, voir, nomProcede = 'Procédé', schema = 'boucle', signaux = [] }) {
  const H = schema === 'refraction' ? H_REFR : schema === 'pile' ? H_PILE : schema === 'corde' ? H_CORDE : schema === 'electrolyse' ? H_ELEC : schema === 'distillation' ? H_DIST : schema === 'echangeur' ? H_ECH : schema === 'chaine' ? H_CHAINE : H_BOUCLE, CADRES = schema === 'refraction' ? CADRES_REFR : schema === 'pile' ? CADRES_PILE : schema === 'corde' ? CADRES_CORDE : schema === 'electrolyse' ? CADRES_ELEC : schema === 'distillation' ? CADRES_DIST : schema === 'echangeur' ? CADRES_ECH : schema === 'chaine' ? CADRES_CHAINE : CADRES_BOUCLE;
  const [choisi, setChoisi] = useState(null);
  const [fantome, setFantome] = useState(null);   // { id, x, y } pendant un glisser
  const depart = useRef(null);
  const nom = id => termes.find(t => t[0] === id)?.[1];
  const place = new Set(Object.values(valeur));
  const poser = (zone, id) => {
    const v = { ...valeur };
    Object.keys(v).forEach(z => { if (v[z] === id) delete v[z]; });
    v[zone] = id; onChange(v); setChoisi(null);
  };
  const retirer = zone => { const v = { ...valeur }; delete v[zone]; onChange(v); };
  const zoneSous = (x, y) => document.elementsFromPoint(x, y).map(e => e.closest?.('[data-zone]')).find(Boolean)?.getAttribute('data-zone');

  const bas = e => { depart.current = { id: e.currentTarget.getAttribute('data-terme'), x: e.clientX, y: e.clientY, deplace: false }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sans effet */ } };
  const bouge = e => {
    const d = depart.current; if (!d) return;
    if (!d.deplace && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) d.deplace = true;
    if (d.deplace) setFantome({ id: d.id, x: e.clientX, y: e.clientY });
  };
  const lache = e => {
    const d = depart.current; depart.current = null; setFantome(null); if (!d) return;
    if (d.deplace) { const z = zoneSous(e.clientX, e.clientY); if (z) poser(z, d.id); } else setChoisi(c => (c === d.id ? null : d.id));
  };

  const etat = z => {
    const id = valeur[z.id];
    if (!corrige) return id ? 'plein' : 'vide';
    return id === z.bonne ? 'bon' : 'faux';
  };
  const styleCadre = z => {
    const s = etat(z);
    return {
      position: 'absolute', ...pct(H, CADRES[z.id]), boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
      fontSize: 12.5, fontWeight: 700, lineHeight: 1.2, padding: 2, borderRadius: 8, cursor: 'pointer', touchAction: 'manipulation', overflow: 'hidden',
      border: s === 'vide' ? `2px dashed ${choisi ? ORANGE_GUIDE : '#94a3b8'}` : `2px solid ${s === 'bon' ? VERT : s === 'faux' ? ROUGE : '#0b4f94'}`,
      background: s === 'bon' ? '#dcfce7' : s === 'faux' ? '#fee2e2' : s === 'plein' ? '#e0f2fe' : choisi ? '#fff7ed' : 'rgba(255,255,255,0.85)',
      color: s === 'bon' ? '#14532d' : s === 'faux' ? '#7f1d1d' : ENCRE,
    };
  };
  return (
    <div data-legende style={{ userSelect: 'none' }}>
      <div style={{ overflowX: 'auto', border: `1px solid ${KIT.bord}`, borderRadius: 8, background: 'white' }}>
      <div style={{ position: 'relative', width: '100%', minWidth: 580, maxWidth: 760, margin: '0 auto' }}>
        {schema === 'refraction' ? (
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Rayon lumineux qui passe d’un milieu 1 à un milieu 2 à travers une surface plane, avec la normale à la surface ; les cadres en pointillés sont à compléter" style={{ width: '100%', display: 'block' }}>
            <rect x="40" y="190" width="620" height="150" fill="#e0f2fe"/>
            <line x1="40" y1="190" x2="660" y2="190" stroke={ENCRE} strokeWidth="2.6"/>
            <T x={56} y={178} t="milieu 1 : indice n₁" a="start" w={700}/><T x={56} y={216} t="milieu 2 : indice n₂" a="start" w={700}/>
            <line x1="350" y1="26" x2="350" y2="340" stroke={GRIS} strokeWidth="1.8" strokeDasharray="7 5"/>
            <Fl x1={228} y1={45} x2={346} y2={186}/>
            <Fl x1={350} y1={190} x2={416} y2={325}/>
            <path d="M 350 110 A 80 80 0 0 0 298.6 128.7" fill="none" stroke={ENCRE} strokeWidth="2"/>
            <path d="M 350 270 A 80 80 0 0 0 385.1 261.9" fill="none" stroke={ENCRE} strokeWidth="2" transform="translate(0,0)"/>
            <circle cx="350" cy="190" r="4" fill={ENCRE}/>
            <line x1="200" y1="40" x2="243" y2="62" stroke={GRIS} strokeWidth="1.6"/>
            <line x1="390" y1="30" x2="353" y2="42" stroke={GRIS} strokeWidth="1.6"/>
            <line x1="390" y1="121" x2="326" y2="116" stroke={GRIS} strokeWidth="1.6"/>
            <line x1="266" y1="255" x2="368" y2="266" stroke={GRIS} strokeWidth="1.6"/>
            <line x1="452" y1="302" x2="400" y2="286" stroke={GRIS} strokeWidth="1.6"/>
          </svg>
        ) : schema === 'pile' ? (
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Pile zinc-cuivre : deux demi-piles reliées par un pont salin et par un fil avec un conducteur ohmique ; les cadres en pointillés sont à compléter" style={{ width: '100%', display: 'block' }}>
            <rect x="52" y="200" width="196" height="118" fill="#e0f2fe"/><rect x="452" y="200" width="196" height="118" fill="#dbeafe"/>
            <path d="M 50 150 L 50 308 Q 50 320 62 320 L 238 320 Q 250 320 250 308 L 250 150" fill="none" stroke={ENCRE} strokeWidth="2.4"/>
            <path d="M 450 150 L 450 308 Q 450 320 462 320 L 638 320 Q 650 320 650 308 L 650 150" fill="none" stroke={ENCRE} strokeWidth="2.4"/>
            <rect x="123" y="56" width="14" height="224" fill="#94a3b8" stroke={ENCRE} strokeWidth="1.8"/><rect x="563" y="56" width="14" height="224" fill="#c2763a" stroke={ENCRE} strokeWidth="1.8"/>
            <polyline points="130,56 130,56 300,56" fill="none" stroke={ENCRE} strokeWidth="2.4"/><polyline points="400,56 570,56" fill="none" stroke={ENCRE} strokeWidth="2.4"/>
            <rect x="300" y="42" width="100" height="28" rx="4" fill="white" stroke={ENCRE} strokeWidth="2.4"/><T x={350} y={62} t="R" w={700}/>
            <path d="M 210 250 L 210 140 Q 210 130 220 130 L 480 130 Q 490 130 490 140 L 490 250" fill="none" stroke={ENCRE} strokeWidth="19" strokeLinejoin="round"/>
            <path d="M 210 250 L 210 140 Q 210 130 220 130 L 480 130 Q 490 130 490 140 L 490 250" fill="none" stroke="#f1f5f9" strokeWidth="14" strokeLinejoin="round"/>
            <T x={350} y={108} t="pont salin" w={700}/>
            <T x={150} y={232} t="Zn²⁺" a="start" w={400}/><T x={150} y={300} t="Zn" a="start" w={700}/><T x={590} y={232} t="Cu²⁺" a="start" w={400}/><T x={590} y={300} t="Cu" a="start" w={700}/>
            <line x1="110" y1="121" x2="123" y2="112" stroke={GRIS} strokeWidth="1.6"/><line x1="590" y1="121" x2="577" y2="112" stroke={GRIS} strokeWidth="1.6"/>
            <line x1="130" y1="334" x2="130" y2="284" stroke={GRIS} strokeWidth="1.6"/><line x1="570" y1="334" x2="570" y2="284" stroke={GRIS} strokeWidth="1.6"/>
          </svg>
        ) : schema === 'corde' ? (
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Corde vibrante fixée à ses deux extrémités, avec trois fuseaux ; les cadres en pointillés sont à compléter" style={{ width: '100%', display: 'block' }}>
            {[60, 640].map(x => <g key={x}><line x1={x} y1={70} x2={x} y2={210} stroke={ENCRE} strokeWidth="3"/>{[0, 1, 2, 3, 4, 5, 6].map(k => <line key={k} x1={x} y1={76 + k * 20} x2={x + (x < 300 ? -12 : 12)} y2={90 + k * 20} stroke={GRIS} strokeWidth="1.6"/>)}</g>)}
            <path d={coube(-1)} fill="none" stroke="#1d4ed8" strokeWidth="3.4" strokeLinecap="round"/>
            {[60, 253.3, 446.7, 640].map(x => <circle key={x} cx={x} cy={CORDE.y} r="5" fill="white" stroke={ENCRE} strokeWidth="2.2"/>)}
            <line x1="350" y1="46" x2="350" y2="72" stroke={GRIS} strokeWidth="1.6"/>
            <line x1="110" y1="46" x2="248" y2="134" stroke={GRIS} strokeWidth="1.6"/>
            <line x1="253.3" y1="160" x2="253.3" y2="184" stroke={GRIS} strokeWidth="1.6"/><line x1="446.7" y1="160" x2="446.7" y2="184" stroke={GRIS} strokeWidth="1.6"/>
            <line x1="253.3" y1="190" x2="446.7" y2="190" stroke={ENCRE} strokeWidth="2"/><polygon points="253.3,190 263,185 263,195" fill={ENCRE}/><polygon points="446.7,190 437,185 437,195" fill={ENCRE}/>
            <line x1="60" y1="214" x2="60" y2="288" stroke={GRIS} strokeWidth="1.6"/><line x1="640" y1="214" x2="640" y2="288" stroke={GRIS} strokeWidth="1.6"/>
            <line x1="60" y1="286" x2="640" y2="286" stroke={ENCRE} strokeWidth="2"/><polygon points="60,286 70,281 70,291" fill={ENCRE}/><polygon points="640,286 630,281 630,291" fill={ENCRE}/>
          </svg>
        ) : schema === 'electrolyse' ? (
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Électrolyseur : générateur, deux électrodes plongées dans la solution ; les cadres en pointillés sont à compléter" style={{ width: '100%', display: 'block' }}>
            <rect x="290" y="14" width="120" height="44" rx="6" fill="white" stroke={ENCRE} strokeWidth="2.4"/>
            <T x={350} y={43} t="générateur" w={700}/><T x={276} y={32} t="+" w={800} a="end"/><T x={424} y={32} t="−" w={800} a="start"/>
            <polyline points="290,36 250,36 250,110" fill="none" stroke={ENCRE} strokeWidth="2.4"/><polyline points="410,36 450,36 450,110" fill="none" stroke={ENCRE} strokeWidth="2.4"/>
            <Fl x1={250} y1={90} x2={250} y2={60}/><Fl x1={450} y1={60} x2={450} y2={90}/>
            <T x={232} y={78} t="e⁻" a="end" w={400}/><T x={468} y={78} t="e⁻" a="start" w={400}/>
            <path d="M 190 120 L 190 250 Q 190 262 202 262 L 498 262 Q 510 262 510 250 L 510 120" fill="#f0f9ff" stroke={ENCRE} strokeWidth="2.4"/>
            <rect x="244" y="110" width="12" height="130" fill="#475569"/><rect x="444" y="110" width="12" height="130" fill="#475569"/>
            <circle cx="225" cy="200" r="4" fill="none" stroke={GRIS} strokeWidth="1.6"/><circle cx="232" cy="170" r="3" fill="none" stroke={GRIS} strokeWidth="1.6"/><circle cx="470" cy="190" r="3" fill="none" stroke={GRIS} strokeWidth="1.6"/><circle cx="478" cy="160" r="4" fill="none" stroke={GRIS} strokeWidth="1.6"/>
            <T x={350} y={226} t="eau acidifiée" w={400}/>
            <line x1="200" y1="150" x2="244" y2="150" stroke={GRIS} strokeWidth="1.6"/><line x1="500" y1="150" x2="456" y2="150" stroke={GRIS} strokeWidth="1.6"/>
            <line x1="180" y1="276" x2="228" y2="244" stroke={GRIS} strokeWidth="1.6"/><line x1="520" y1="276" x2="472" y2="244" stroke={GRIS} strokeWidth="1.6"/>
          </svg>
        ) : schema === 'distillation' ? (
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Montage de distillation fractionnée : les cadres en pointillés sont à compléter" style={{ width: '100%', display: 'block' }}>
            <rect x="56" y="232" width="108" height="14" rx="3" fill="#fde68a" stroke={ENCRE} strokeWidth="2"/>
            <circle cx="110" cy="186" r="46" fill="#eff6ff" stroke={ENCRE} strokeWidth="2.4"/>
            <path d="M 66 196 Q 110 210 154 196" fill="none" stroke="#2563eb" strokeWidth="2"/>
            <rect x="98" y="60" width="24" height="86" fill="white" stroke={ENCRE} strokeWidth="2.4"/>
            <path d="M 98 80 l 24 8 M 98 96 l 24 8 M 98 112 l 24 8" stroke={GRIS} strokeWidth="1.6"/>
            <rect x="98" y="46" width="250" height="20" rx="3" fill="white" stroke={ENCRE} strokeWidth="2.4"/>
            <line x1="228" y1="38" x2="228" y2="56" stroke={ENCRE} strokeWidth="3"/><circle cx="228" cy="58" r="4" fill="#dc2626"/>
            <polygon points="348,46 358,46 520,140 510,158 348,66" fill="#e0f2fe" stroke={ENCRE} strokeWidth="2.4"/>
            <path d="M 440 70 l -14 -2 M 500 120 l 12 4" stroke="#2563eb" strokeWidth="2"/>
            <polygon points="574,170 606,170 640,244 540,244" fill="white" stroke={ENCRE} strokeWidth="2.4" transform="translate(0,-4)"/>
            <path d="M 514 150 L 540 190 L 574 190" fill="none" stroke={ENCRE} strokeWidth="2" strokeDasharray="4 3"/>
            <line x1="150" y1="98" x2="122" y2="98" stroke={GRIS} strokeWidth="1.6"/><line x1="326" y1="38" x2="236" y2="58" stroke={GRIS} strokeWidth="1.6"/>
            <line x1="404" y1="158" x2="440" y2="104" stroke={GRIS} strokeWidth="1.6"/><line x1="605" y1="252" x2="605" y2="238" stroke={GRIS} strokeWidth="1.6"/><line x1="104" y1="252" x2="108" y2="236" stroke={GRIS} strokeWidth="1.6"/>
          </svg>
        ) : schema === 'echangeur' ? (
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Échangeur à contre-courant : quatre cadres en pointillés, aux entrées et sorties des deux fluides, sont à compléter" style={{ width: '100%', display: 'block' }}>
            <rect x="124" y="56" width="452" height="58" rx="6" fill="#fee2e2" stroke={ENCRE} strokeWidth="2.4"/>
            <rect x="124" y="160" width="452" height="58" rx="6" fill="#dbeafe" stroke={ENCRE} strokeWidth="2.4"/>
            <line x1="124" y1="137" x2="576" y2="137" stroke={GRIS} strokeWidth="1.6" strokeDasharray="5 4"/>
            <T x={350} y={32} t="fluide chaud (il se refroidit)" w={700}/><T x={350} y={250} t="fluide froid (il se réchauffe)" w={700}/>
            <Fl x1={200} y1={85} x2={500} y2={85}/><Fl x1={500} y1={189} x2={200} y2={189}/>
            <T x={350} y={141} t="paroi d’échange" w={400}/>
          </svg>
        ) : schema === 'chaine' ? (
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Chaîne de blocs à compléter : les cadres en pointillés sont à remplir" style={{ width: '100%', display: 'block' }}>
            {[0, 1, 2, 3, 4].map(i => <rect key={i} x={8 + i * 134} y="118" width="100" height="64" rx="6" fill="white" stroke={ENCRE} strokeWidth="2.4"/>)}
            {[0, 1, 2, 3].map(i => <Fl key={i} x1={108 + i * 134} y1={150} x2={142 + i * 134} y2={150}/>)}
            {signaux.map((t, i) => String(t).split('|').map((l, k, tab) => <T key={i + '-' + k} x={125 + i * 134} y={104 - (tab.length - 1 - k) * 17} t={l} w={400}/>))}
          </svg>
        ) : (
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Boucle de régulation horizontale : régulateur, actionneur, procédé, capteur ; les cadres en pointillés sont à compléter" style={{ width: '100%', display: 'block' }}>
            <T x={48} y={136} t="consigne W" w={400}/>
            <Fl x1={4} y1={152} x2={92} y2={152}/>
            <rect x="92" y="108" width="116" height="84" rx="6" fill="white" stroke={ENCRE} strokeWidth="2.4"/><T x={150} y={126} t="régulateur :" w={700}/>
            <Fl x1={208} y1={152} x2={286} y2={152}/><T x={247} y={82} t="signal de" w={400}/><T x={247} y={99} t="commande Y" w={400}/>
            <rect x="286" y="108" width="116" height="84" rx="6" fill="white" stroke={ENCRE} strokeWidth="2.4"/><T x={344} y={126} t="actionneur :" w={700}/>
            <Fl x1={402} y1={152} x2={470} y2={152}/><T x={380} y={44} t="grandeur réglante :" w={400}/>
            <rect x="470" y="108" width="130" height="84" rx="6" fill="white" stroke={ENCRE} strokeWidth="2.6"/><T x={535} y={156} t={nomProcede} w={800}/>
            <T x={535} y={14} t="grandeur perturbatrice :" w={400}/><Fl x1={535} y1={70} x2={535} y2={108}/>
            <Fl x1={600} y1={152} x2={694} y2={152}/><T x={648} y={78} t="grandeur réglée :" w={400}/>
            <polyline points="650,152 650,286 410,286" fill="none" stroke={ENCRE} strokeWidth="2.4" strokeLinejoin="round"/><Fl x1={420} y1={286} x2={402} y2={286}/>
            <rect x="286" y="244" width="116" height="84" rx="6" fill="white" stroke={ENCRE} strokeWidth="2.4"/><T x={344} y={262} t="capteur de :" w={700}/>
            <polyline points="286,286 150,286 150,196" fill="none" stroke={ENCRE} strokeWidth="2.4" strokeLinejoin="round"/><Fl x1={150} y1={210} x2={150} y2={192}/><T x={218} y={342} t="signal de mesure X" w={400}/>
        </svg>
        )}
        {zones.map(z => (
          <div key={z.id} data-zone={z.id} role="button" tabIndex={0} aria-label={`Cadre ${z.id}`} style={styleCadre(z)}
            onClick={() => { if (choisi) poser(z.id, choisi); else if (valeur[z.id]) retirer(z.id); }}
            onKeyDown={e => { if (e.key === 'Enter' && choisi) poser(z.id, choisi); }}>
            {valeur[z.id] ? nom(valeur[z.id]) : '…'}
          </div>))}
      </div>
      </div>
      <div data-banque style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '10px 0 2px', minHeight: 36 }}>
        {termes.filter(t => !place.has(t[0])).map(t => (
          <button key={t[0]} type="button" data-terme={t[0]} onPointerDown={bas} onPointerMove={bouge} onPointerUp={lache} onPointerCancel={() => { depart.current = null; setFantome(null); }}
            style={{ touchAction: 'none', cursor: 'grab', fontSize: 13.5, fontWeight: 700, padding: '6px 10px', borderRadius: 16, border: `2px solid ${choisi === t[0] ? ORANGE_GUIDE : '#0b4f94'}`, background: choisi === t[0] ? '#fff7ed' : 'white', color: ENCRE }}>
            {t[1]}
          </button>))}
        {place.size === termes.length && <span style={{ fontSize: 13, color: GRIS }}>Toutes les étiquettes sont posées : corrigez.</span>}
      </div>
      <div style={{ fontSize: 12.5, color: GRIS }}><Pic n="bulb"/>Glissez une étiquette dans un cadre, ou touchez l’étiquette puis le cadre. Touchez un cadre rempli pour reprendre son étiquette.</div>
      {corrige && voir && <div style={{ fontSize: 13.5, marginTop: 6 }}>{zones.filter(z => valeur[z.id] !== z.bonne).map(z => <div key={z.id}>→ {nom(z.bonne)}</div>)}</div>}
      {fantome && <div style={{ position: 'fixed', left: fantome.x, top: fantome.y, transform: 'translate(-50%,-120%)', pointerEvents: 'none', zIndex: 50, fontSize: 13.5, fontWeight: 700, padding: '6px 10px', borderRadius: 16, border: `2px solid ${ORANGE_GUIDE}`, background: 'white', boxShadow: '0 2px 8px rgba(0,0,0,.25)' }}>{nom(fantome.id)}</div>}
    </div>);
}
