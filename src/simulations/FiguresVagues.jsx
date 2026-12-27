/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct de TSTL (ondes, instruments, oscillateurs) : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, Texte, Fleche, Cadre, ligne, cartes, transfo } from './figuresBriques';

const d = (titre, texte, sous) => ligne(titre, texte, sous, 21);
const Oeil = ({ x = 330, y = 75 }) => <g><ellipse cx={x} cy={y} rx="42" ry="36" fill={EAU} stroke={MUR} strokeWidth="3" /><ellipse cx={x - 30} cy={y} rx="7" ry="18" fill="#fff" stroke={MUR} strokeWidth="2" /></g>;
const oeil = (titre, legende, gauche) => function Fig() {
  return <Cadre hauteur={150} titre={titre}><Oeil /><Fleche x1={60} y1={75} x2={270} y2={75} e={3} /><Texte x={150} y={55} taille={18} gras>{gauche}</Texte><Texte x={220} y={140} taille={17} gras>{legende}</Texte></Cadre>;
};
const Lentille = ({ x, y = 90, h = 60, nom }) => <g><Fleche x1={x} y1={y - h} x2={x} y2={y + h} double /><Texte x={x} y={y + h + 22} taille={16} gras>{nom}</Texte></g>;
const systeme = (titre, noms, sous) => function Fig() {
  return <Cadre hauteur={210} titre={titre}><path d="M20,90 H420" stroke={MUR} strokeWidth="2" strokeDasharray="8 5" />{noms.map(([x, n]) => <Lentille key={n} x={x} nom={n} />)}{sous && <Texte x={220} y={195} taille={17} gras>{sous}</Texte>}</Cadre>;
};
const onde = (titre, legende, sous) => function Fig() {
  let p = ''; for (let i = 0; i <= 200; i++) p += `${i ? 'L' : 'M'}${40 + i * 1.8},${(60 - 30 * Math.sin(i / 200 * 8 * Math.PI)).toFixed(1)} `;
  return <Cadre hauteur={150} titre={titre}><path d={p} fill="none" stroke={BLEU} strokeWidth="3" /><Texte x={220} y={118} taille={19} gras>{legende}</Texte>{sous && <Texte x={220} y={143} taille={17}>{sous}</Texte>}</Cadre>;
};
const Ressort = ({ x1, x2, y }) => { const n = 12, l = (x2 - x1) / n; let p = `M${x1},${y}`; for (let i = 0; i < n; i++) p += ` l${l / 2},${i % 2 ? 14 : -14} l${l / 2},${i % 2 ? -14 : 14}`; return <path d={p} fill="none" stroke={MUR} strokeWidth="2.5" />; };
const pendule = (titre, legende, sous, fleche) => function Fig() {
  return <Cadre hauteur={160} titre={titre}><path d="M40,30 V100 H400" fill="none" stroke={MUR} strokeWidth="4" /><Ressort x1={42} x2={230} y={75} /><rect x="230" y="50" width="60" height="50" rx="6" fill="#94a3b8" stroke={MUR} strokeWidth="2" />{fleche && <Fleche x1={300} y1={40} x2={360} y2={40} double />}<Texte x={220} y={128} taille={18} gras>{legende}</Texte>{sous && <Texte x={220} y={152} taille={16}>{sous}</Texte>}</Cadre>;
};
const amortie = (titre, legende) => function Fig() {
  let p = ''; for (let i = 0; i <= 200; i++) p += `${i ? 'L' : 'M'}${40 + i * 1.9},${(75 - 55 * Math.exp(-i / 70) * Math.cos(i / 200 * 10 * Math.PI)).toFixed(1)} `;
  return <Cadre hauteur={170} titre={titre}><Fleche x1={35} y1={75} x2={430} y2={75} /><path d={p} fill="none" stroke={BLEU} strokeWidth="3" /><Texte x={220} y={160} taille={18} gras>{legende}</Texte></Cadre>;
};
const resonance = (titre, legende) => function Fig() {
  return <Cadre hauteur={200} titre={titre}><Fleche x1={45} y1={160} x2={430} y2={160} /><Fleche x1={45} y1={160} x2={45} y2={15} /><path d="M50,140 C150,135 190,120 215,40 C225,20 235,20 245,40 C270,120 320,150 420,153" fill="none" stroke={BLEU} strokeWidth="4" /><Texte x={65} y={25} taille={16} gras anchor="start">amplitude</Texte><Texte x={420} y={185} taille={16} gras>f</Texte><Texte x={230} y={197} taille={17} gras>{legende}</Texte></Cadre>;
};

export const DESSINS_VAGUES = {
  // ondes
  'vg-int-retard': onde('Deux ondes de période 2,0 ms avec un retard de 3,0 ms.', 'T = 2,0 ms · retard = 3,0 ms'),
  'vg-marche': onde('Deux ondes lumineuses de 600 nm, différence de marche 1,2 µm.', 'λ = 600 nm · δ = 1,2 µm'),
  'vg-pas500': d('Réseau de 500 traits par millimètre.', '500 traits par millimètre'),
  'vg-spectro': cartes('Spectrophotomètre à réseau : lampe, réseau, fente, échantillon.', [['lampe', ''], ['réseau', ''], ['fente', ''], ['cuve', '']], 19),
  'vg-radar': d('Radar de 24,0 GHz vers un véhicule qui s’approche à 30 m par seconde.', 'fₑ = 24,0 GHz · v = 30 m·s⁻¹', 'véhicule qui s’approche · c = 3,00×10⁸ m·s⁻¹'),
  'vg-doppler-v': d('Émission à 10,0 GHz, décalage 1,5 kHz.', 'fₑ = 10,0 GHz · δf = 1,5 kHz', 'c = 3,00×10⁸ m·s⁻¹'),
  'vg-ambulance': transfo('Une ambulance s’approche d’un observateur immobile.', 'ambulance', 'observateur', 'l’ambulance s’approche'),
  'vg-etoile': transfo('Une étoile s’éloigne de la Terre.', 'Terre', 'étoile', 'l’étoile s’éloigne'),
  'vg-timbre': cartes('Un diapason et un violon jouent la même note.', [['diapason', 'même note'], ['violon', 'même note']], 22),
  'vg-niveau': d('Intensité 1,0×10⁻⁶ watt par mètre carré.', 'I = 1,0×10⁻⁶ W·m⁻²', 'I₀ = 1,0×10⁻¹² W·m⁻²'),
  'vg-80': d('Niveau sonore 80 dB.', 'L = 80 dB', 'I₀ = 1,0×10⁻¹² W·m⁻²'),
  'vg-machines': cartes('Deux machines identiques de 70 dB côte à côte.', [['machine 1', '70 dB'], ['machine 2', '70 dB']], 22),
  'vg-distance': transfo('On double la distance à une source sonore ponctuelle.', 'à d', 'à 2d', 'I ∝ 1 / d²'),
  'vg-sonde-f': transfo('On augmente la fréquence d’une sonde d’échographie.', 'f', 'f plus grande'),
  'vg-gel': cartes('Sonde, gel, peau.', [['sonde', ''], ['gel', '?'], ['peau', '']], 22),
  // observer
  'vg-repos': oeil('Un œil au repos.', 'œil emmétrope au repos', 'objet ?'),
  'vg-diametre': oeil('Objet de 2,0 mm observé à 50 cm.', 'objet de 2,0 mm', '50 cm'),
  'vg-separateur': oeil('Deux points vus sous un angle de 1×10⁻⁴ rad.', 'ε = 3×10⁻⁴ rad', 'angle 1×10⁻⁴ rad'),
  'vg-detail': oeil('Objet placé à 25 cm d’un œil de pouvoir séparateur 3×10⁻⁴ rad.', 'ε = 3×10⁻⁴ rad', 'd_m = 25 cm'),
  'vg-loupe': systeme('Loupe de distance focale 5,0 cm.', [[220, 'loupe']], 'f′ = 5,0 cm · d_m = 25 cm'),
  'vg-loupe10': systeme('Loupe marquée ×10.', [[220, 'loupe']], 'indication « × 10 » · d_m = 25 cm'),
  'vg-loupe-inf': systeme('Loupe : image à l’infini.', [[220, 'loupe']], 'image à l’infini'),
  'vg-loupe-pos': systeme('Objet à 4,0 cm devant une loupe de 5,0 cm de focale.', [[220, 'loupe']], 'f′ = 5,0 cm · OA = −4,0 cm'),
  'vg-micro': systeme('Microscope : objectif et oculaire.', [[120, 'objectif'], [330, 'oculaire']]),
  'vg-inter': d('Image intermédiaire de 4,0 mm pour un objet de 0,20 mm.', 'objet 0,20 mm → image 4,0 mm', 'objectif d’un microscope'),
  'vg-micro-g': systeme('Objectif de grandissement 40 et oculaire de grossissement 10.', [[120, 'objectif'], [330, 'oculaire']], '|γ₁| = 40 · G₂ = 10'),
  'vg-oculaire': systeme('Oculaire de 2,0 cm de focale.', [[220, 'oculaire']], 'f₂′ = 2,0 cm · d_m = 25 cm'),
  'vg-lunette': systeme('Lunette astronomique : objectif et oculaire.', [[90, 'objectif'], [370, 'oculaire']], 'astre à l’infini'),
  'vg-resolution': d('Deux points très proches observés au microscope.', 'deux points très proches', 'peut-on toujours les séparer ?'),
  'vg-lambda-res': cartes('Lumière et résolution d’un microscope.', [['λ courte', '?'], ['λ longue', '?']], 22),
  'vg-us': d('Ultrasons de 3,5 MHz, célérité 1540 m par seconde.', 'f = 3,5 MHz', 'c = 1 540 m·s⁻¹'),
  'vg-profond': d('Organe situé à 15 cm sous la peau.', 'organe à 15 cm sous la peau', 'quelle sonde ?'),
  // oscillateurs
  'vg-periode': amortie('Des oscillations de période 0,50 s.', 'période T = 0,50 s'),
  'vg-pendule': pendule('Pendule élastique horizontal.', 'masse accrochée à un ressort', '', true),
  'vg-m4': cartes('Même ressort, masse m puis 4m.', [['masse m', 'T₀'], ['masse 4m', '?']], 22),
  'vg-pseudo': amortie('L’amplitude diminue en oscillant.', 'amplitude qui diminue'),
  'vg-regimes': cartes('Trois régimes libres amortis.', [['pseudo-', 'périodique'], ['critique', ''], ['apério-', 'dique']], 20),
  'vg-tau': amortie('Amplitude décroissante exponentiellement.', 'A₀ = 5,0 cm · τ = 2,0 s'),
  'vg-analogie': cartes('Analogie mécanique et électrique.', [['frottements', 'mécanique'], ['?', 'électrique']], 22),
  'vg-ec': pendule('Masse de 0,200 kg à la vitesse 0,50 m par seconde.', 'm = 0,200 kg · v = 0,50 m·s⁻¹', 'à la position d’équilibre', true),
  'vg-equilibre': pendule('Passage par la position d’équilibre sans frottements.', 'passage à l’équilibre', 'sans frottements', true),
  'vg-lc': cartes('Circuit LC idéal : condensateur et bobine.', [['condensateur', 'C'], ['bobine', 'L']], 22),
  'vg-horloge': cartes('Balancier d’horloge et dispositif d’entretien.', [['balancier', ''], ['entretien', '?']], 22),
  'vg-apport': cartes('Énergie apportée supérieure à l’énergie dissipée.', [['apport', 'par période'], ['pertes', 'plus petites']], 22),
  'vg-force': transfo('Excitation sinusoïdale d’un oscillateur.', 'excitation f_exc', 'oscillateur f₀', 'régime permanent'),
  'vg-res': resonance('Courbe de résonance.', 'oscillateur forcé peu amorti'),
  'vg-choix': d('f₀ = 5,0 Hz, excitations à 2,0, 4,9 et 8,0 Hz.', 'f₀ = 5,0 Hz', 'excitations : 2,0 · 4,9 · 8,0 Hz'),
  'vg-amort': resonance('Courbe de résonance, amortissement augmenté.', 'si l’amortissement augmente ?'),
  'vg-q': resonance('Résonance de fréquence 500 Hz et de largeur 25 Hz.', 'f₀ = 500 Hz · Δf = 25 Hz'),
  'vg-df': resonance('Résonance à 1,0 kHz de facteur de qualité 50.', 'f₀ = 1,0 kHz · Q = 50'),
  'vg-qgrand': resonance('Oscillateur de grand facteur de qualité.', 'Q grand'),
  'vg-bande': resonance('Largeur de bande d’une résonance.', 'largeur de bande ?'),
  'vg-pertes': amortie('Un pendule réel dont l’amplitude diminue.', 'pendule réel'),
};
