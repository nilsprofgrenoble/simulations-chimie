import { T_STUDENT, NU_TABLE } from './justesseModele';
// Schémas des cartes « À retenir » de la simulation 433 « Justesse et valeurs aberrantes » (viewBox 300 de large, texte ≥ 12,5).
const BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c', ROUGE = '#dc2626', VERT = '#15803d', GRIS = '#475569', INK = '#0f172a', VIOLET = '#7c3aed';
const Cadre = ({ h, label, children }) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '0 auto' }}>
    <rect x="1.5" y="1.5" width="297" height={h - 3} rx="12" fill="#f8fafc" stroke="#e2e8f0"/>{children}</svg>);
const Sub = ({ children }) => <tspan fontSize="0.74em" dy="0.32em">{children}</tspan>;
const Back = () => <tspan dy="-0.32em">{"\u200b"}</tspan>;
const Pts = ({ xs, y, c }) => xs.map((x, i) => <circle key={i} cx={x} cy={y - (i % 2) * 9} r="5" fill={c} fillOpacity="0.88" stroke="#fff" strokeWidth="1"/>);
const stu = (xc, k, y, h, nu, z0 = -3.6, z1 = 3.6) => { const f = t => Math.pow(1 + t * t / nu, -(nu + 1) / 2); const p = []; for (let z = z0; z <= z1 + 1e-9; z += 0.1) p.push(`${xc + z * k},${y - h * f(z)}`); return p.join(' '); };

// 1. Justesse et fidélité
export const SvgRetenirJustesse = () => (
  <Cadre h={196} label="Deux séries de mesures d’un matériau de référence : la première est décalée par rapport à la valeur de référence (erreur systématique, défaut de justesse) ; la seconde est dispersée autour de la référence (erreur aléatoire, défaut de fidélité).">
    <text x="16" y="24" fontSize="13" fontWeight="700" fill={ORANGEF}>décalée : erreur systématique</text>
    <line x1="120" x2="120" y1="32" y2="84" stroke={VERT} strokeWidth="2.4"/><text x="124" y="46" fontSize="12.5" fontWeight="700" fill={VERT}>référence</text>
    <Pts xs={[176, 184, 190, 196, 202]} y={70} c={BLEU}/>
    <text x="150" y="100" textAnchor="middle" fontSize="13" fill={INK}>moyenne ≠ référence : manque de justesse</text>
    <line x1="16" x2="284" y1="110" y2="110" stroke="#e2e8f0"/>
    <text x="16" y="130" fontSize="13" fontWeight="700" fill={VIOLET}>dispersée : erreur aléatoire</text>
    <line x1="150" x2="150" y1="138" y2="170" stroke={VERT} strokeWidth="2.4"/>
    <Pts xs={[96, 120, 138, 160, 184, 206]} y={164} c={VIOLET}/>
    <text x="150" y="188" textAnchor="middle" fontSize="13" fill={INK}>résultats dispersés : manque de fidélité</text>
  </Cadre>);

// 2. Écart réduit t
export const SvgRetenirEcartReduit = () => (
  <Cadre h={184} label="L’écart entre la moyenne et la valeur de référence est comparé à l’incertitude-type de la moyenne : t est l’écart exprimé en nombre d’incertitudes-types.">
    <line x1="60" x2="60" y1="26" y2="96" stroke={VERT} strokeWidth="2.4"/><text x="60" y="20" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>référence</text>
    <line x1="60" x2="190" y1="48" y2="48" stroke={ORANGE} strokeWidth="2.4"/><path d="M190 48 l-9 -5 v10 z" fill={ORANGE}/><text x="125" y="40" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ORANGEF}>écart</text>
    <line x1="168" x2="212" y1="78" y2="78" stroke={VIOLET} strokeWidth="3.5" strokeLinecap="round"/><path d="M190 68 l8 10 l-8 10 l-8 -10 z" fill="#fff" stroke={VIOLET} strokeWidth="2.4"/>
    <text x="236" y="82" fontSize="12.5" fontWeight="700" fill={VIOLET}>± u</text>
    <line x1="30" x2="270" y1="104" y2="104" stroke={GRIS}/>
    <rect x="30" y="118" width="240" height="46" rx="8" fill="#fff" stroke="#cbd5e1"/>
    <text x="52" y="152" fontSize="15" fontWeight="700" fill={INK}>t =</text>
    <line x1="86" x2="168" y1="147" y2="147" stroke={INK} strokeWidth="1.5"/>
    <text x="127" y="141" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>|x̄ − x<Sub>ref</Sub><Back/>|</text>
    <text x="127" y="163" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>u</text>
    <text x="184" y="152" fontSize="14" fontWeight="700" fill={INK}>avec u =</text>
    <line x1="246" x2="262" y1="147" y2="147" stroke={INK} strokeWidth="1.5"/><text x="254" y="141" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>s</text><text x="254" y="163" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>√n</text>
    <text x="150" y="178" textAnchor="middle" fontSize="12.5" fill={GRIS}>t : écart en nombre d’incertitudes-types</text>
  </Cadre>);

// 3. Règle de décision du test de Student
export const SvgRetenirRegle = () => (
  <Cadre h={188} label="Courbe de Student : si t dépasse la valeur critique en valeur absolue, on rejette l’hypothèse que la méthode est juste, avec un risque choisi de se tromper ; sinon on ne rejette pas.">
    <polygon points={[`${150 - 5 * 24},128`, ...stu(150, 24, 128, 70, 5, -5, -2.571).split(' '), `${150 - 2.571 * 24},128`].join(' ')} fill="#fed7aa"/>
    <polygon points={[`${150 + 2.571 * 24},128`, ...stu(150, 24, 128, 70, 5, 2.571, 5).split(' '), `${150 + 5 * 24},128`].join(' ')} fill="#fed7aa"/>
    <polyline points={stu(150, 24, 128, 70, 5, -5, 5)} fill="none" stroke={BLEU} strokeWidth="2.4"/>
    <line x1="20" x2="280" y1="128" y2="128" stroke={GRIS}/>
    {[-1, 1].map(s => <line key={s} x1={150 + s * 2.571 * 24} x2={150 + s * 2.571 * 24} y1="62" y2="128" stroke={ROUGE} strokeWidth="2.2"/>)}
    <text x="150" y="58" textAnchor="middle" fontSize="13" fontWeight="700" fill={VERT}>t ≤ t<Sub>c</Sub><Back/> : pas de rejet</text>
    <text x="52" y="116" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ORANGEF}>rejet</text><text x="248" y="116" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ORANGEF}>rejet</text>
    <text x="150" y="150" textAnchor="middle" fontSize="13" fill={INK}>t<Sub>c</Sub><Back/> lu dans la table (ν = n − 1, risque α)</text>
    <text x="150" y="172" textAnchor="middle" fontSize="12.5" fill={GRIS}>rejet : écart significatif, avec un risque α</text>
  </Cadre>);

// 4. Petits effectifs : t_c décroît avec n
export const SvgRetenirEffectifs = () => {
  const ks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], X = k => 34 + k * 26, Y = v => 148 - (Math.min(v, 14) - 1.5) * 8.6;
  return (<Cadre h={196} label="Valeur critique de Student à 5 % selon le nombre de degrés de liberté : très grande pour de petits échantillons (12,7 pour ν = 1), elle se rapproche de 2 quand n augmente.">
    <line x1="30" x2="280" y1="148" y2="148" stroke={GRIS}/><line x1="30" x2="30" y1="28" y2="148" stroke={GRIS}/>
    <line x1="30" x2="280" y1={Y(1.96)} y2={Y(1.96)} stroke={GRIS} strokeDasharray="4 4"/><text x="282" y={Y(1.96) - 4} textAnchor="end" fontSize="12.5" fill={GRIS}>1,96 (loi normale)</text>
    <polyline points={ks.map(k => `${X(k)},${Y(T_STUDENT[0.05][k])}`).join(' ')} fill="none" stroke={BLEU} strokeWidth="2.4"/>
    {ks.map(k => <circle key={k} cx={X(k)} cy={Y(T_STUDENT[0.05][k])} r="3.8" fill={BLEU}/>)}
    {[0, 2, 4, 9].map(k => <text key={k} x={X(k)} y="166" textAnchor="middle" fontSize="12.5" fill={GRIS}>{NU_TABLE[k]}</text>)}
    <text x="155" y="184" textAnchor="middle" fontSize="12.5" fill={GRIS}>ν = n − 1</text>
    <text x="40" y="40" fontSize="13" fontWeight="700" fill={INK}>t<Sub>c</Sub><Back/> (risque 5 %)</text>
    <text x="150" y="82" fontSize="12.5" fontWeight="700" fill={ORANGEF}>peu de mesures : t<Sub>c</Sub><Back/> grand</text>
  </Cadre>);
};

// 5. Dixon
export const SvgRetenirDixon = () => (
  <Cadre h={196} label="Test de Dixon : le rapport r de l’écart entre la valeur suspecte et sa voisine sur l’étendue de la série est comparé à une valeur critique de la table.">
    <line x1="30" x2="270" y1="92" y2="92" stroke={GRIS}/>
    <Pts xs={[48, 62, 70, 82, 96, 104]} y={84} c={BLEU}/>
    <circle cx="246" cy="84" r="6.5" fill="#fff" stroke={ORANGE} strokeWidth="3"/>
    <line x1="104" x2="246" y1="112" y2="112" stroke={ORANGE} strokeWidth="2.4"/><line x1="104" x2="104" y1="106" y2="118" stroke={ORANGE} strokeWidth="2.2"/><line x1="246" x2="246" y1="106" y2="118" stroke={ORANGE} strokeWidth="2.2"/>
    <text x="175" y="106" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ORANGEF}>écart</text>
    <line x1="48" x2="246" y1="40" y2="40" stroke={GRIS} strokeWidth="2.2"/><line x1="48" x2="48" y1="34" y2="46" stroke={GRIS} strokeWidth="2.2"/><line x1="246" x2="246" y1="34" y2="46" stroke={GRIS} strokeWidth="2.2"/>
    <text x="147" y="31" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={GRIS}>étendue</text>
    <rect x="30" y="130" width="240" height="40" rx="8" fill="#fff" stroke="#cbd5e1"/>
    <text x="44" y="156" fontSize="15" fontWeight="700" fill={INK}>r =</text>
    <line x1="72" x2="128" y1="151" y2="151" stroke={INK} strokeWidth="1.5"/><text x="100" y="145" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={INK}>écart</text><text x="100" y="164" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={INK}>étendue</text>
    <text x="138" y="156" fontSize="14" fontWeight="700" fill={INK}>; r &gt; Q<Sub>c</Sub><Back/> : suspecte</text>
    <text x="150" y="188" textAnchor="middle" fontSize="12.5" fill={GRIS}>Q<Sub>c</Sub><Back/> lu dans la table (n, α)</text>
  </Cadre>);

// 6. Deux erreurs possibles d'un test
export const SvgRetenirRisques = () => (
  <Cadre h={206} label="Tableau des décisions d’un test : rejeter à tort une méthode juste est l’erreur de première espèce, de probabilité α ; ne pas détecter un biais réel est l’erreur de seconde espèce.">
    <text x="150" y="22" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK}>Deux façons de se tromper</text>
    <text x="150" y="46" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={GRIS}>réalité</text>
    <text x="118" y="66" textAnchor="middle" fontSize="12.5" fill={GRIS}>méthode juste</text><text x="218" y="66" textAnchor="middle" fontSize="12.5" fill={GRIS}>biais réel</text>
    <text x="40" y="104" textAnchor="middle" fontSize="12.5" fill={GRIS}>rejet</text><text x="40" y="154" textAnchor="middle" fontSize="12.5" fill={GRIS}>pas de rejet</text>
    <rect x="70" y="74" width="96" height="46" rx="6" fill="#fee2e2" stroke={ROUGE}/><text x="118" y="94" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ROUGE}>1re espèce</text><text x="118" y="111" textAnchor="middle" fontSize="12.5" fill={ROUGE}>probabilité α</text>
    <rect x="170" y="74" width="96" height="46" rx="6" fill="#dcfce7" stroke={VERT}/><text x="218" y="102" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>bonne décision</text>
    <rect x="70" y="124" width="96" height="46" rx="6" fill="#dcfce7" stroke={VERT}/><text x="118" y="152" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>bonne décision</text>
    <rect x="170" y="124" width="96" height="46" rx="6" fill="#ffedd5" stroke={ORANGE}/><text x="218" y="144" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ORANGEF}>2e espèce</text><text x="218" y="161" textAnchor="middle" fontSize="12.5" fill={ORANGEF}>biais non vu</text>
    <text x="150" y="192" textAnchor="middle" fontSize="12.5" fill={GRIS}>pas de rejet ne prouve pas la justesse</text>
  </Cadre>);
