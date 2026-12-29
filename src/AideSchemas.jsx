// Schémas des exercices « L'aide qui s'efface » : une valeur n'apparaît qu'une fois la ligne qui la donne remplie.
import { Riche } from './AideTexte';

const GRIS = '#475569', ENCRE = '#0f172a', ORANGE = '#c2410c', VERT = '#15803d';
const Txt = ({ x, y, a = 'start', c = ENCRE, s = 14, children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="700" fill={c}>{children}</text>;
const Mot = ({ t }) => <Riche t={t} svg/>;
const Fleche = ({ x1, y1, x2, y2, c = ORANGE }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = d => `${x2 - 10 * Math.cos(a + d)},${y2 - 10 * Math.sin(a + d)}`;
  return <g stroke={c} fill={c}><line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="3" strokeLinecap="round"/><polygon points={`${x2},${y2} ${p(0.45)} ${p(-0.45)}`} stroke="none"/></g>;
};
const Cadre = ({ h, label, children }) => <svg viewBox={`0 0 320 ${h}`} className="ae-schema" role="img" aria-label={label}>{children}</svg>;

/** Liste « grandeur = valeur » à droite du dessin. */
const Valeurs = ({ liste, su, x = 160, y = 34, pas = 26 }) => liste.map(([sym, v, ligne], i) => {
  const vu = su(ligne), resultat = ligne === 'calcul';
  return <Txt key={sym} x={x} y={y + i * pas} c={resultat ? (vu ? VERT : ORANGE) : ENCRE}><Mot t={sym}/> = {vu ? v : '?'}</Txt>;
});

const PLEINE = 'M-6 40V62C-29 71 -34.5 84 -34.5 96C-34.5 107 -23 112.5 0 112.5C23 112.5 34.5 107 34.5 96C34.5 84 29 71 6 62V40Z';
const Fiole = ({ x, teinte }) => <g transform={`translate(${x} 0)`}>
  <path d="M-7 14V62C-30 70 -36 84 -36 96C-36 108 -24 114 0 114C24 114 36 108 36 96C36 84 30 70 7 62V14Z" fill="#fff"/>
  <path d={PLEINE} fill={teinte}/>
  <path d="M-10 40H10" stroke={GRIS} strokeWidth="1.5"/>
  <path d="M-7 14V62C-30 70 -36 84 -36 96C-36 108 -24 114 0 114C24 114 36 108 36 96C36 84 30 70 7 62V14" fill="none" stroke={GRIS} strokeWidth="2"/>
  <rect x="-9" y="6" width="18" height="9" rx="2" fill="#94a3b8"/></g>;

const DESSINS = {
  fiole: ({ s, su }) => <Cadre h={124} label="Fiole jaugée contenant la solution."><Fiole x={80} teinte="#bfdbfe"/><Valeurs liste={s.valeurs} su={su} x={140} y={38} pas={28}/></Cadre>,
  dilution: ({ s, su }) => <Cadre h={172} label="Un bécher de solution mère, à prélever, puis la fiole jaugée de la solution fille.">
    <g transform="translate(64 0)"><path d="M-31 52V107Q-31 114 -24 114H24Q31 114 31 107V52Z" fill="#fff"/><path d="M-30 70H30V107Q30 112.5 24 112.5H-24Q-30 112.5 -30 107Z" fill="#93c5fd"/>
      <path d="M-37 46Q-31 47 -31 53V107Q-31 114 -24 114H24Q31 114 31 107V46" fill="none" stroke={GRIS} strokeWidth="2"/><path d="M14 80h12M19 90h7M14 100h12" stroke={GRIS} strokeWidth="1.2"/></g>
    <Fiole x={256} teinte="#dbeafe"/>
    <Fleche x1={110} y1={76} x2={212} y2={76}/>
    <Txt x={160} y={60} a="middle" c={su('calcul') ? VERT : ORANGE}>{su('calcul') ? s.V0 : '?'}</Txt>
    <Txt x={64} y={134} a="middle">Mère</Txt><Txt x={256} y={134} a="middle">Fille</Txt>
    <Txt x={64} y={151} a="middle">{su('donnees') ? s.C0 : '?'}</Txt><Txt x={256} y={151} a="middle">{su('donnees') ? s.C1 : '?'}</Txt><Txt x={256} y={168} a="middle">{su('donnees') ? s.V1 : '?'}</Txt>
  </Cadre>,
  paroi: ({ s, su }) => <Cadre h={136} label="Une paroi traversée par un transfert thermique, du côté chaud vers le côté froid.">
    <rect x="50" y="10" width="44" height="116" fill="#e7d3b8" stroke={GRIS} strokeWidth="2"/>
    <path d="M50 34L74 10M50 62L94 18M50 90L94 46M50 118L94 74M70 126L94 102" stroke="#a8825a" strokeWidth="1.5"/>
    <Fleche x1={12} y1={68} x2={136} y2={68}/>
    <Valeurs liste={s.valeurs} su={su} x={156} y={34}/>
  </Cadre>,
  echangeur: ({ s, su }) => <Cadre h={152} label="Un échangeur thermique : l’eau circule dans un tube entouré d’un fluide chaud.">
    <rect x="34" y="18" width="252" height="52" rx="10" fill="#fed7aa" stroke={GRIS} strokeWidth="2"/>
    <rect x="12" y="32" width="296" height="24" fill="#bfdbfe" stroke={GRIS} strokeWidth="2"/>
    <Fleche x1={60} y1={44} x2={120} y2={44} c="#0b4f94"/><Fleche x1={196} y1={44} x2={256} y2={44} c="#0b4f94"/>
    <Valeurs liste={s.valeurs.slice(0, 2)} su={su} x={24} y={100}/><Valeurs liste={s.valeurs.slice(2)} su={su} x={180} y={100}/>
  </Cadre>,
  pac: ({ s, su }) => <Cadre h={140} label="Une pompe à chaleur reçoit de l’électricité et de l’énergie de l’air extérieur, et chauffe la maison.">
    <rect x="112" y="34" width="84" height="56" rx="10" fill="#e2e8f0" stroke={GRIS} strokeWidth="2"/><Txt x={154} y={67} a="middle">PAC</Txt>
    <path d="M232 92V52L268 26L304 52V92Z" fill="#fef3c7" stroke={GRIS} strokeWidth="2"/>
    <Fleche x1={24} y1={62} x2={106} y2={62} c="#0b4f94"/><Txt x={24} y={46} s={12.5}>air extérieur</Txt>
    <Fleche x1={154} y1={124} x2={154} y2={96} c="#a16207"/><Fleche x1={200} y1={62} x2={258} y2={62}/>
    <Valeurs liste={s.valeurs.slice(0, 1)} su={su} x={164} y={120}/><Valeurs liste={s.valeurs.slice(1, 2)} su={su} x={190} y={16}/><Valeurs liste={s.valeurs.slice(2)} su={su} x={16} y={120}/>
  </Cadre>,
  // axe des températures, les deux seuils et (parfois) la mesure ; mesure : [texte, position entre 0 et 1, zone, ligne]
  seuils: ({ s, su }) => {
    const [texte, pos, zone] = s.mesure || [];
    const y = zone === 0 ? 134 : zone === 2 ? 24 : 108 - Math.min(0.8, Math.max(0.2, pos || 0)) * 60;
    const seuil = (yy, nom, [v, ligne]) => <g><line x1="60" x2="200" y1={yy} y2={yy} stroke={GRIS} strokeWidth="2" strokeDasharray="6 4"/><Txt x={208} y={yy + 5} c={ligne && su(ligne) ? VERT : ENCRE}>{nom} : {!ligne || su(ligne) ? v : '?'}</Txt></g>;
    return <Cadre h={156} label="Un axe des températures avec le seuil bas et le seuil haut.">
      <Fleche x1={60} y1={150} x2={60} y2={8} c={GRIS}/><Txt x={20} y={20}>T</Txt>
      {seuil(48, 'haut', s.haut)}{seuil(108, 'bas', s.bas)}
      {s.consigne && <g><line x1="60" x2="200" y1="78" y2="78" stroke={ORANGE} strokeWidth="2"/><Txt x={208} y={83} c={ORANGE}>consigne : {s.consigne}</Txt></g>}
      {texte && <g><circle cx="110" cy={y} r="7" fill={ORANGE}/><Txt x={124} y={y + 5} c={ORANGE}>{texte}</Txt></g>}
    </Cadre>;
  },
  cycle: ({ s, su }) => {
    const L = 138, on = Math.round(L * s.part);
    return <Cadre h={112} label="Deux cycles successifs : chauffage allumé, puis éteint.">
      {[20, 20 + L].map(x => <g key={x}><rect x={x} y="34" width={on} height="30" fill="#fbbf24" stroke={GRIS} strokeWidth="1.5"/><rect x={x + on} y="34" width={L - on} height="30" fill="#e2e8f0" stroke={GRIS} strokeWidth="1.5"/></g>)}
      <rect x="20" y="10" width="13" height="13" fill="#fbbf24" stroke={GRIS}/><Txt x={39} y={22}>allumé {s.on}</Txt><rect x="180" y="10" width="13" height="13" fill="#e2e8f0" stroke={GRIS}/><Txt x={199} y={22}>éteint {s.off}</Txt>
      <path d={`M20 76v8H${20 + L}v-8`} fill="none" stroke={GRIS} strokeWidth="2"/>
      <Txt x={20 + L / 2} y={104} a="middle" c={su(s.periode[1]) ? VERT : ORANGE}>période : {su(s.periode[1]) ? s.periode[0] : '?'}</Txt>
    </Cadre>;
  },
  chateau: ({ s, su }) => <Cadre h={170} label="Une cuve remplie par une pompe et vidée par un robinet, entre deux niveaux.">
    <rect x="96" y="76" width="108" height="76" fill="#bfdbfe"/>
    <path d="M96 22V152H204V22" fill="none" stroke={GRIS} strokeWidth="3"/>
    <path d="M96 48H204M96 112H204" stroke={ORANGE} strokeWidth="2" strokeDasharray="6 4"/>
    <Txt x={212} y={53}>haut : {s.h2}</Txt><Txt x={212} y={117}>bas : {s.h1}</Txt>
    <Fleche x1={60} y1={14} x2={122} y2={38} c="#0b4f94"/><Txt x={6} y={16} s={13}>pompe</Txt><Txt x={6} y={33} s={13}>{s.pompe}</Txt>
    <Fleche x1={204} y1={142} x2={256} y2={160} c="#0b4f94"/><Txt x={214} y={138} s={13}>robinet</Txt><Txt x={260} y={166} s={13}>{s.robinet}</Txt>
    <Txt x={8} y={100} c={su(s.temps[1]) ? VERT : ORANGE}>t = {su(s.temps[1]) ? s.temps[0] : '?'}</Txt>
  </Cadre>,
};

export function Schema({ s, su }) { const D = DESSINS[s.type]; return <D s={s} su={su}/>; }
