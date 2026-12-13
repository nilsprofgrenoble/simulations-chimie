import { useId } from 'react';
import { KIT } from '../commun';
import { temperature, marches, DUREE, SEUIL_BAS, SEUIL_HAUT } from './torBainCourbe';

// Schémas des exercices « régulation tout ou rien d'un bain chauffé » (torBainExos.js).
//   vue 'lecture' : température mesurée T(t) et, alignée dessous, la commande du relais (marche / arrêt) ; aucun seuil tracé (l'élève les lit).
//   vue 'chronos' : la même courbe T(t) et trois chronogrammes de commande A, B, C proposés par des élèves (le bon est B).
//   vue 'regle'   : échelle de température avec les deux seuils et l'évolution récente de la mesure (47 °C puis 50 °C).
//   vue 'montage' : bain, résistance, sonde, carte Arduino et relais (situation seule, aucune valeur).
// Lisibilité téléphone : viewBox de 360 de large, textes ≥ 13 (≈ 12 px affichés à 390 px).
const TR = '#334155', GRIS = '#64748b', BLEU = '#2563eb', ROUGE = '#dc2626', VIOLET = '#7c3aed', EAU = '#bfdbfe';
const boite = { background: 'white', border: `1px solid ${KIT.bord}`, borderRadius: 8, padding: 6 };
const nb = v => String(v).replace('.', ',');

const L = 58, R = 10, W = 360 - L - R;                    // zone des graphiques
const X = t => L + (t / DUREE) * W;
const TBAS = 46, THAUT = 54;

function Grille({ y0, y1, fort = false }) {
  const l = [];
  for (let k = 0; k <= DUREE * 2; k++) l.push(<line key={k} x1={X(k / 2)} y1={y0} x2={X(k / 2)} y2={y1} stroke={k % 2 ? '#eef2f7' : '#d5dce6'} strokeWidth={k % 2 ? 1 : fort ? 1.2 : 1}/>);
  return <g>{l}</g>;
}

// courbe T(t) : cadre de y0 à y0 + H
function PanneauT({ y0, H = 150 }) {
  const Y = T => y0 + H - ((T - TBAS) / (THAUT - TBAS)) * H;
  const pts = [];
  for (let i = 0; i <= 280; i++) { const t = (i / 280) * DUREE; pts.push(`${X(t).toFixed(1)},${Y(temperature(t)).toFixed(1)}`); }
  const ly = [];
  for (let T = TBAS; T <= THAUT; T++) ly.push(<g key={T}><line x1={L} y1={Y(T)} x2={L + W} y2={Y(T)} stroke={T % 2 ? '#eef2f7' : '#d5dce6'}/><text x={L - 6} y={Y(T) + 4.5} fontSize="13" textAnchor="end" fill={TR}>{T}</text></g>);
  return <g>
    <Grille y0={y0} y1={y0 + H}/>
    {ly}
    <line x1={L} y1={y0} x2={L} y2={y0 + H} stroke={TR} strokeWidth="1.5"/><line x1={L} y1={y0 + H} x2={L + W} y2={y0 + H} stroke={TR} strokeWidth="1.5"/>
    <text x={L + 6} y={y0 - 6} fontSize="13.5" fontWeight="700" fill="#0f172a">T (°C)</text>
    <polyline points={pts.join(' ')} fill="none" stroke={ROUGE} strokeWidth="2.6" strokeLinejoin="round"/>
    <text x={L + W} y={y0 - 6} fontSize="13" textAnchor="end" fill={ROUGE}>température mesurée par la sonde</text>
  </g>;
}

function AxeTemps({ y }) {
  const l = [];
  for (let t = 0; t <= DUREE; t += 2) l.push(<text key={t} x={X(t)} y={y + 16} fontSize="13" textAnchor="middle" fill={TR}>{t}</text>);
  return <g>{l}<text x={L + W} y={y + 33} fontSize="13.5" fontWeight="700" textAnchor="end" fill="#0f172a">t (min)</text></g>;
}

// chronogramme marche / arrêt de y0 à y0 + H
function Chrono({ y0, H = 38, cas = 'bon', nom, couleur = VIOLET, etiquettes = true }) {
  const haut = y0 + 6, bas = y0 + H - 4;
  const ints = marches(cas);
  let d = `M${X(0)},${ints[0] && ints[0][0] === 0 ? haut : bas}`;
  let etat = ints[0] && ints[0][0] === 0;
  for (const [a, b] of ints) {
    if (!etat) d += ` L${X(a)},${bas} L${X(a)},${haut}`;
    d += ` L${X(b)},${haut}`;
    if (b < DUREE) { d += ` L${X(b)},${bas}`; etat = false; } else etat = true;
  }
  if (!etat) d += ` L${X(DUREE)},${bas}`;
  return <g>
    <rect x={L} y={y0} width={W} height={H} fill="#faf5ff" opacity="0.5"/>
    <Grille y0={y0} y1={y0 + H}/>
    <line x1={L} y1={y0} x2={L} y2={y0 + H} stroke={TR} strokeWidth="1.2"/>
    {etiquettes && <><text x={L - 6} y={haut + 4.5} fontSize="13" textAnchor="end" fill={TR}>marche</text><text x={L - 6} y={bas + 2} fontSize="13" textAnchor="end" fill={TR}>arrêt</text></>}
    {nom && <text x={8} y={y0 + H / 2 + 6} fontSize="18" fontWeight="800" fill={couleur}>{nom}</text>}
    <path d={d} fill="none" stroke={couleur} strokeWidth="2.6" strokeLinejoin="round"/>
  </g>;
}

function Lecture() {
  return <svg viewBox="0 0 360 300" role="img" aria-label="Enregistrement : température mesurée en fonction du temps (de 46 à 54 °C, sur 14 minutes) et, en dessous, état du relais (marche ou arrêt)" style={{ width: '100%', maxWidth: 460, display: 'block', margin: '0 auto' }}>
    <PanneauT y0={22}/>
    <text x={L + W} y={200} fontSize="13" textAnchor="end" fill={VIOLET}>commande du relais</text>
    <Chrono y0={206} H={44} etiquettes/>
    <AxeTemps y={250}/>
  </svg>;
}

function Chronos() {
  return <svg viewBox="0 0 360 400" role="img" aria-label="Température mesurée en fonction du temps sur 14 minutes, et trois chronogrammes de commande du relais notés A, B et C" style={{ width: '100%', maxWidth: 460, display: 'block', margin: '0 auto' }}>
    <PanneauT y0={22} H={140}/>
    <AxeTemps y={162}/>
    <text x={L + W} y={214} fontSize="13" textAnchor="end" fill={VIOLET}>commande du relais proposée par trois élèves</text>
    <Chrono y0={222} cas="monte" nom="A" etiquettes={false}/>
    <Chrono y0={274} cas="bon" nom="B" etiquettes={false} couleur="#0f766e"/>
    <Chrono y0={326} cas="inverse" nom="C" etiquettes={false} couleur="#b45309"/>
    <text x={L + 4} y={388} fontSize="13" fill={GRIS}>trait haut : marche ; trait bas : arrêt</text>
  </svg>;
}

function Regle() {
  const u = useId().replace(/:/g, '');
  const y0 = 20, H = 200, Y = T => y0 + H - ((T - TBAS) / (THAUT - TBAS)) * H, xa = 96;
  const gr = [];
  for (let T = TBAS; T <= THAUT; T++) gr.push(<g key={T}><line x1={xa - 6} y1={Y(T)} x2={xa} y2={Y(T)} stroke={TR}/><text x={xa - 10} y={Y(T) + 4.5} fontSize="13" textAnchor="end" fill={TR}>{T}</text></g>);
  return <svg viewBox="0 0 360 250" role="img" aria-label="Échelle de température de 46 à 54 °C avec le seuil bas à 48 °C et le seuil haut à 52 °C ; la mesure valait 47 °C il y a 2 minutes et vaut 50 °C maintenant" style={{ width: '100%', maxWidth: 440, display: 'block', margin: '0 auto' }}>
    <defs><marker id={`${u}f`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={ROUGE}/></marker></defs>
    <line x1={xa} y1={y0} x2={xa} y2={y0 + H} stroke={TR} strokeWidth="1.6"/>
    {gr}
    <text x={xa + 8} y={y0 + 8} fontSize="13.5" fontWeight="700" fill="#0f172a">T (°C)</text>
    {[[SEUIL_HAUT, 'seuil haut'], [SEUIL_BAS, 'seuil bas']].map(([T, n]) => <g key={T}>
      <line x1={xa} y1={Y(T)} x2={350} y2={Y(T)} stroke={BLEU} strokeWidth="1.8" strokeDasharray="7 5"/>
      <text x={350} y={Y(T) - 6} fontSize="13.5" textAnchor="end" fill={BLEU}>{n} : {T} °C</text></g>)}
    <circle cx={150} cy={Y(47)} r="6" fill={ROUGE} stroke="white" strokeWidth="1.5"/>
    <text x={162} y={Y(47) + 5} fontSize="13.5" fill="#0f172a">il y a 2 min : 47 °C</text>
    <line x1={156} y1={Y(47) - 8} x2={222} y2={Y(50) + 9} stroke={ROUGE} strokeWidth="2.2" markerEnd={`url(#${u}f)`}/>
    <circle cx={228} cy={Y(50)} r="6" fill={ROUGE} stroke="white" strokeWidth="1.5"/>
    <text x={228} y={Y(50) - 12} fontSize="13.5" fontWeight="700" textAnchor="middle" fill="#0f172a">maintenant : {nb(50)} °C</text>
  </svg>;
}

function Montage() {
  const u = useId().replace(/:/g, '');
  return <svg viewBox="0 0 360 200" role="img" aria-label="Bain d'eau dans un bécher avec une résistance chauffante et une sonde de température ; la sonde est reliée à une carte Arduino, qui commande un relais ; le relais alimente la résistance" style={{ width: '100%', maxWidth: 440, display: 'block', margin: '0 auto' }}>
    <defs><marker id={`${u}f`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={TR}/></marker></defs>
    {/* bécher et eau */}
    <rect x="28" y="84" width="124" height="90" fill={EAU}/>
    <path d="M20,58 L24,62 L24,174 Q24,180 30,180 L150,180 Q156,180 156,174 L156,62 L160,58" fill="none" stroke={TR} strokeWidth="3"/>
    <line x1="24" y1="84" x2="156" y2="84" stroke={BLEU} strokeWidth="1.5"/>
    <text x="66" y="168" fontSize="13" textAnchor="middle" fill="#1e3a8a">eau</text>
    {/* résistance chauffante (serpentin) */}
    <path d="M100,50 L100,146 q6,-9 12,0 t12,0 t12,0 L136,50" fill="none" stroke="#b45309" strokeWidth="3.2" strokeLinejoin="round"/>
    <text x="98" y="42" fontSize="13" textAnchor="middle" fill="#b45309">résistance</text>
    {/* sonde */}
    <line x1="48" y1="44" x2="48" y2="150" stroke="#0f172a" strokeWidth="5" strokeLinecap="round"/>
    <text x="56" y="76" fontSize="13" fill="#0f172a">sonde</text>
    {/* carte et relais */}
    <rect x="224" y="24" width="122" height="46" rx="6" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.8"/>
    <text x="285" y="44" fontSize="13.5" fontWeight="700" textAnchor="middle" fill="#075985">carte Arduino</text>
    <text x="285" y="61" fontSize="13" textAnchor="middle" fill="#075985">programme à seuils</text>
    <rect x="236" y="124" width="98" height="40" rx="6" fill="#f5f3ff" stroke={VIOLET} strokeWidth="1.8"/>
    <text x="285" y="149" fontSize="13.5" fontWeight="700" textAnchor="middle" fill="#5b21b6">relais</text>
    {/* liaisons */}
    <path d="M48,44 L48,12 L212,12 L212,40 L221,40" fill="none" stroke={TR} strokeWidth="1.6" markerEnd={`url(#${u}f)`}/>
    <text x="130" y="28" fontSize="13" textAnchor="middle" fill={TR}>mesure</text>
    <line x1="285" y1="72" x2="285" y2="121" stroke={TR} strokeWidth="1.6" markerEnd={`url(#${u}f)`}/>
    <text x="291" y="101" fontSize="13" fill={TR}>commande</text>
    <path d="M236,144 L196,144 L196,34 L136,34 L136,50" fill="none" stroke="#b45309" strokeWidth="1.8" strokeDasharray="5 3"/>
    <text x="202" y="104" fontSize="13" fill="#b45309">alimente</text>
  </svg>;
}

export function SchemaTorBain({ vue = 'lecture' }) {
  return <div style={boite} data-schema="torBain">
    {vue === 'lecture' && <Lecture/>}
    {vue === 'chronos' && <Chronos/>}
    {vue === 'regle' && <Regle/>}
    {vue === 'montage' && <Montage/>}
  </div>;
}
