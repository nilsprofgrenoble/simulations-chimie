/* eslint-disable react-refresh/only-export-components */
// Schémas des exercices de transferts thermiques (TSTL) : neutres, ils montrent le montage et jamais le résultat.
import { ChaudiereSchema } from './ChaudiereSchema';

const BLEU = '#0369a1', ROUGE = '#dc2626', ENCRE = '#334155';
const Cadre = ({ h, titre, children }) => (
  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 6 }}>
    <svg viewBox={`0 0 420 ${h}`} role="img" aria-label={titre} style={{ width: '100%', maxWidth: 420, display: 'block', margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>{children}</svg>
  </div>);
const T = ({ x, y, a = 'middle', c = '#0f172a', g, children }) => <text x={x} y={y} textAnchor={a} fontSize="15" fontWeight={g ? 700 : 400} fill={c}>{children}</text>;
const Fl = ({ x1, y1, x2, y2, c }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = d => `${x2 - 11 * Math.cos(a + d)},${y2 - 11 * Math.sin(a + d)}`;
  return <g><line x1={x1} y1={y1} x2={x2 - 6 * Math.cos(a)} y2={y2 - 6 * Math.sin(a)} stroke={c} strokeWidth="3.5"/><polygon points={`${x2},${y2} ${p(0.45)} ${p(-0.45)}`} fill={c}/></g>;
};
const Trait = ({ x1, y1, x2, y2 }) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={ENCRE} strokeWidth="1.3"/>;

function Thermos() {
  return (
    <Cadre h={250} titre="Coupe d’un thermos : une boisson chaude, deux parois de verre argentées séparées par du vide, un bouchon">
      <rect x="150" y="18" width="80" height="26" rx="6" fill="#475569"/>
      <path d="M130 40 V205 Q130 232 160 232 H220 Q250 232 250 205 V40" fill="#e2e8f0" stroke="#64748b" strokeWidth="4"/>
      <path d="M152 40 V198 Q152 212 168 212 H212 Q228 212 228 198 V40" fill="#fed7aa" stroke="#64748b" strokeWidth="4"/>
      <path d="M135 44 V204 Q135 227 160 227 H220 Q245 227 245 204 V44 M147 44 V198 Q147 217 168 217 H212 Q233 217 233 198 V44" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 3"/>
      <T x="190" y="128">boisson</T><T x="190" y="146">chaude</T>
      <Trait x1="232" y1="36" x2="292" y2="30"/><T x="296" y="35" a="start">bouchon</T>
      <Trait x1="241" y1="90" x2="288" y2="80"/><T x="292" y="84" a="start" g>vide</T>
      <Trait x1="250" y1="140" x2="288" y2="140"/><T x="292" y="145" a="start">verre</T>
      <Trait x1="146" y1="100" x2="108" y2="92"/><T x="104" y="90" a="end">couche</T><T x="104" y="108" a="end">d’argent</T>
      <T x="60" y="200" c={BLEU}>air extérieur</T>
    </Cadre>);
}

function ChambreFroide() {
  return (
    <Cadre h={230} titre="Une chambre froide : parois isolantes d’épaisseur e, intérieur à −18 °C, extérieur à 25 °C, groupe frigorifique">
      <rect x="110" y="35" width="200" height="160" fill="#fde68a" stroke="#a16207" strokeWidth="2"/>
      <rect x="132" y="57" width="156" height="116" fill="#e0f2fe" stroke="#a16207" strokeWidth="2"/>
      <T x="210" y="100" g c={BLEU}>intérieur</T><T x="210" y="120" c={BLEU}>−18 °C</T>
      <T x="58" y="100" g>extérieur</T><T x="58" y="120">25 °C</T>
      <Trait x1="121" y1="180" x2="86" y2="206"/><T x="82" y="218">mousse isolante</T>
      <path d="M288 215 H310 M288 210 V220 M310 210 V220" stroke={ENCRE} strokeWidth="1.5"/><T x="330" y="220" a="start">e</T>
      <rect x="310" y="50" width="100" height="46" rx="8" fill="#fff" stroke={ENCRE} strokeWidth="2"/><T x="360" y="69">groupe</T><T x="360" y="87">frigorifique</T>
      <path d="M288 74 H310" stroke={ENCRE} strokeWidth="3"/>
      <Fl x1="360" y1="96" x2="360" y2="145" c={ROUGE}/><T x="360" y="165" c={ROUGE}>chaleur</T><T x="360" y="183" c={ROUGE}>rejetée</T>
    </Cadre>);
}

// Un montage d’échangeur tubulaire : contre = les deux fluides circulent en sens opposés
const Tubes = ({ y, contre }) => (
  <g>
    <rect x="90" y={y} width="240" height="62" rx="8" fill="#e0f2fe" stroke={BLEU} strokeWidth="2.5"/>
    <rect x="70" y={y + 20} width="280" height="22" fill="#fecaca" stroke={ROUGE} strokeWidth="2"/>
    <Fl x1="18" y1={y + 31} x2="68" y2={y + 31} c={ROUGE}/><Fl x1="352" y1={y + 31} x2="402" y2={y + 31} c={ROUGE}/>
    {contre ? <><Fl x1="300" y1={y + 10} x2="120" y2={y + 10} c={BLEU}/><Fl x1="300" y1={y + 52} x2="120" y2={y + 52} c={BLEU}/></>
      : <><Fl x1="120" y1={y + 10} x2="300" y2={y + 10} c={BLEU}/><Fl x1="120" y1={y + 52} x2="300" y2={y + 52} c={BLEU}/></>}
  </g>);
function Montages() {
  return (
    <Cadre h={224} titre="Deux montages d’un échangeur tubulaire : à co-courant les deux fluides vont dans le même sens, à contre-courant en sens opposés">
      <T x="210" y="18" g>à co-courant</T><Tubes y={28}/>
      <T x="210" y="122" g>à contre-courant</T><Tubes y={132} contre/>
      <T x="90" y="214" c={ROUGE} g>rouge : eau chaude</T><T x="332" y="214" c={BLEU} g>bleu : eau froide</T>
    </Cadre>);
}

function EssaiEchangeur() {
  return (
    <Cadre h={200} titre="Essai d’un échangeur à contre-courant : l’eau froide entre à Te et sort à Ts, à travers une surface d’échange S">
      <rect x="90" y="60" width="240" height="84" rx="10" fill="#e0f2fe" stroke={BLEU} strokeWidth="2.5"/>
      <rect x="70" y="88" width="280" height="28" fill="#fecaca" stroke={ROUGE} strokeWidth="2"/>
      <Fl x1="16" y1="102" x2="68" y2="102" c={ROUGE}/><Fl x1="352" y1="102" x2="404" y2="102" c={ROUGE}/>
      <T x="40" y="88" c={ROUGE}>fluide</T><T x="40" y="132" c={ROUGE}>chaud</T>
      <Fl x1="404" y1="72" x2="332" y2="72" c={BLEU}/><Fl x1="88" y1="72" x2="16" y2="72" c={BLEU}/>
      <T x="370" y="30" c={BLEU} g>eau froide</T><T x="370" y="49" c={BLEU}>entrée Tₑ</T><T x="92" y="30" c={BLEU} g>eau tiédie</T><T x="92" y="49" c={BLEU}>sortie Tₛ</T>
      <Trait x1="210" y1="116" x2="210" y2="168"/><T x="210" y="186" g>surface d’échange S</T><T x="210" y="14">(ici à contre-courant)</T>
    </Cadre>);
}

function Condenseur() {
  return (
    <Cadre h={220} titre="Condenseur : de la vapeur d’eau à 100 °C entre, ressort liquide, et chauffe de l’eau froide qui circule dans un serpentin">
      <rect x="130" y="40" width="160" height="140" rx="22" fill="#f1f5f9" stroke={ENCRE} strokeWidth="3"/>
      <path d="M100 75 H260 V105 H160 V135 H320" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinejoin="round"/>
      <Fl x1="30" y1="75" x2="100" y2="75" c={BLEU}/><T x="60" y="60" c={BLEU}>eau froide</T>
      <Fl x1="320" y1="135" x2="392" y2="135" c={ROUGE}/><T x="360" y="120" c={ROUGE}>eau chaude</T>
      <Fl x1="210" y1="6" x2="210" y2="40" c="#7c3aed"/><T x="222" y="20" a="start" c="#7c3aed" g>vapeur à 100 °C</T>
      <Fl x1="210" y1="180" x2="210" y2="214" c={BLEU}/><T x="222" y="204" a="start" c={BLEU}>eau liquide à 100 °C</T>
    </Cadre>);
}

function Mur({ a = 'couche 1', b = 'couche 2' }) {
  return (
    <Cadre h={215} titre={`Mur à deux couches, ${a} puis ${b}, d’épaisseurs e1 et e2, entre une face chaude et une face froide`}>
      <rect x="140" y="30" width="60" height="130" fill="#fde68a" stroke={ENCRE} strokeWidth="2"/>
      <rect x="200" y="30" width="90" height="130" fill="#fdba74" stroke={ENCRE} strokeWidth="2"/>
      <T x="170" y="22" g>{a}</T><T x="250" y="22" g>{b}</T>
      <Fl x1="80" y1="95" x2="345" y2="95" c={ROUGE}/><T x="375" y="100" c={ROUGE} g>P</T>
      <T x="70" y="60">face chaude</T><T x="360" y="60">face froide</T>
      <path d="M140 172 H200 M140 166 V178 M200 166 V178 M200 172 H290 M290 166 V178" stroke={ENCRE} strokeWidth="1.5"/>
      <T x="170" y="196">e₁</T><T x="245" y="196">e₂</T>
    </Cadre>);
}

const Ch = ({ vapeur, gaz }) => (
  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 6, maxWidth: 434 }}>
    <ChaudiereSchema anime={false} vapeur={vapeur} flamme={0.8}
      entree={['eau', 'd’alimentation']} sortie={vapeur ? ['vapeur', '100 °C'] : ['eau chaude']}
      recu={['chaleur', 'reçue']} pertes={gaz ? ['fumées', 'pertes'] : null} combustible={[gaz ? 'gaz + air' : 'brûleur']}/>
  </div>);

export const DESSINS_THERMIQUE = { thermos: Thermos, chambreFroide: ChambreFroide, montagesEchangeur: Montages, essaiEchangeur: EssaiEchangeur, condenseur: Condenseur, murCouches: Mur, chaudiereExo: Ch };
