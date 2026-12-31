// Schémas des exercices « L'aide qui s'efface » : une valeur n'apparaît qu'une fois la ligne qui la donne remplie.
import { Riche } from './AideTexte';
import { SchemaChimie, estChimie } from './AideSchemasChimie';

const GRIS = '#475569', ENCRE = '#0f172a', ORANGE = '#c2410c', VERT = '#15803d';
const Txt = ({ x, y, a = 'start', c = ENCRE, s = 14, children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="700" fill={c}>{[].concat(children).every(c => typeof c !== 'object') ? <Riche t={[].concat(children).join('')} svg/> : children}</text>;
const Mot = ({ t }) => <Riche t={t} svg/>;
const Fleche = ({ x1, y1, x2, y2, c = ORANGE }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = d => `${x2 - 10 * Math.cos(a + d)},${y2 - 10 * Math.sin(a + d)}`;
  return <g stroke={c} fill={c}><line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="3" strokeLinecap="round"/><polygon points={`${x2},${y2} ${p(0.45)} ${p(-0.45)}`} stroke="none"/></g>;
};
const Cadre = ({ h, label, children }) => <svg viewBox={`0 0 320 ${h}`} className="ae-schema" role="img" aria-label={label}>{children}</svg>;

/** Liste « grandeur = valeur » à droite du dessin. */
const Valeurs = ({ liste, su, x = 160, y = 34, pas = 26 }) => liste.map(([sym, v, ligne], i) => {
  const vu = !ligne || su(ligne), resultat = ligne === 'calcul';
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
    return <Cadre h={156} label="Un axe gradué avec le seuil bas et le seuil haut.">
      <Fleche x1={60} y1={150} x2={60} y2={8} c={GRIS}/><Txt x={20} y={20}>{s.axe || 'T'}</Txt>
      {seuil(48, 'haut', s.haut)}{seuil(108, 'bas', s.bas)}
      {s.consigne && <g><line x1="60" x2="200" y1="78" y2="78" stroke={ORANGE} strokeWidth="2"/><Txt x={208} y={83} c={ORANGE}>consigne : {s.consigne}</Txt></g>}
      {texte && <g><circle cx="110" cy={y} r="7" fill={ORANGE}/><Txt x={124} y={y + 5} c={ORANGE}>{texte}</Txt></g>}
    </Cadre>;
  },
  conduite: ({ s, su }) => <Cadre h={132} label="De l’eau circulant dans une conduite.">
    <rect x="16" y="20" width="288" height="40" fill="#bfdbfe" stroke={GRIS} strokeWidth="2"/><ellipse cx="304" cy="40" rx="8" ry="20" fill="#93c5fd" stroke={GRIS} strokeWidth="2"/>
    <Fleche x1={70} y1={40} x2={230} y2={40} c="#0b4f94"/><Valeurs liste={s.valeurs} su={su} x={24} y={84} pas={22}/></Cadre>,
  niveau: ({ s, su }) => <Cadre h={146} label="Une cuve de liquide avec un capteur de pression au fond.">
    <rect x="42" y="42" width="84" height="88" fill="#bfdbfe"/><path d="M42 14V130H126V14" fill="none" stroke={GRIS} strokeWidth="3"/><path d="M42 42H126" stroke="#0b4f94" strokeWidth="2"/>
    <rect x="70" y="122" width="28" height="14" rx="3" fill="#334155"/><Fleche x1={26} y1={88} x2={26} y2={44} c={GRIS}/><Fleche x1={26} y1={88} x2={26} y2={128} c={GRIS}/><Txt x={8} y={92}>h</Txt>
    <Valeurs liste={s.valeurs} su={su} x={150} y={46} pas={30}/></Cadre>,
  pompe: ({ s, su }) => <Cadre h={140} label="Une pompe qui fait circuler un liquide et augmente sa pression.">
    <path d="M14 62H86M134 62V24H190" fill="none" stroke="#93c5fd" strokeWidth="14"/><circle cx="110" cy="62" r="30" fill="#e2e8f0" stroke={GRIS} strokeWidth="3"/><path d="M98 46L134 62L98 78Z" fill="#0b4f94"/>
    <Fleche x1={20} y1={62} x2={70} y2={62} c="#0b4f94"/><Txt x={110} y={112} a="middle">pompe</Txt><Valeurs liste={s.valeurs} su={su} x={200} y={40} pas={30}/></Cadre>,
  ballon: ({ s, su }) => <Cadre h={134} label="Un ballon contenant un mélange d’eau et d’éthanol.">
    <path d="M70 12V52A40 40 0 1 0 98 52V12Z" fill="#fff"/><path d="M45 92Q84 82 123 92A40 40 0 0 1 45 92Z" fill="#bfdbfe"/><path d="M70 12V52A40 40 0 1 0 98 52V12" fill="none" stroke={GRIS} strokeWidth="2"/>
    <Valeurs liste={s.valeurs} su={su} x={146} y={46} pas={30}/></Cadre>,
  distillation: ({ s, su }) => <Cadre h={168} label="Une colonne à distiller : le mélange entre, le distillat sort en haut.">
    <rect x="124" y="22" width="34" height="104" rx="8" fill="#e2e8f0" stroke={GRIS} strokeWidth="2"/><path d="M124 48h34M124 74h34M124 100h34" stroke={GRIS}/>
    <Fleche x1={40} y1={86} x2={120} y2={86} c="#0b4f94"/><Fleche x1={158} y1={34} x2={238} y2={34}/>
    <Txt x={12} y={108}>mélange</Txt><Txt x={12} y={126} s={13}>{s.F}</Txt><Txt x={174} y={58}>distillat</Txt><Txt x={174} y={76} s={13}>{s.D}</Txt>
    <Txt x={160} y={156} a="middle" c={su('calcul') ? VERT : ORANGE}>éthanol récupéré : {su('calcul') ? s.resultat : '?'}</Txt></Cadre>,
  // température entre les deux seuils : arcs d’exponentielle (chauffage vers une asymptote haute, refroidissement vers la température ambiante). A : un point sur une montée ou une descente
  courbe: ({ s }) => {
    const [t0, , , t1] = s.niveaux, Y = v => 150 - ((v - t0) / (t1 - t0)) * 128;
    const e = s.haut - s.bas, chaud = s.haut + e, ambiant = Math.min(t0, s.bas) - 2 * e;
    const arc = (de, vers, limite, f) => limite - (limite - de) * ((limite - vers) / (limite - de)) ** f;
    const bouts = [[52, 100, t0, s.haut, chaud], [100, 138, s.haut, s.bas, ambiant], [138, 176, s.bas, s.haut, chaud], [176, 214, s.haut, s.bas, ambiant], [214, 252, s.bas, s.haut, chaud], [252, 290, s.haut, s.bas, ambiant]];
    const point = (i, f) => { const [x1, x2, de, vers, limite] = bouts[i]; return [x1 + (x2 - x1) * f, Y(arc(de, vers, limite, f))]; };
    const d = bouts.map((_, i) => Array.from({ length: 21 }, (__, k) => point(i, k / 20).map(n => n.toFixed(1)).join(' ')).join('L')).join('L');
    const A = point(s.A === 'monte' ? 2 : 3, 0.5);
    return <Cadre h={182} label={`Température en fonction du temps : elle oscille entre deux valeurs. Le point A est sur une ${s.A === 'monte' ? 'montée' : 'descente'}.`}>
      {s.niveaux.map(v => <g key={v}><path d={`M52 ${Y(v)}H306`} stroke="#cbd5e1" strokeDasharray="4 4"/><Txt x={46} y={Y(v) + 5} a="end" s={12}>{v}</Txt></g>)}
      <Fleche x1={52} y1={164} x2={52} y2={6} c={GRIS}/><Fleche x1={52} y1={164} x2={314} y2={164} c={GRIS}/>
      <Txt x={60} y={14} s={12}>T (°C)</Txt><Txt x={312} y={180} a="end" s={12}>temps</Txt>
      <path d={`M${d}`} fill="none" stroke="#0b4f94" strokeWidth="3" strokeLinejoin="round"/>
      <circle cx={A[0]} cy={A[1]} r="6" fill={ORANGE}/><Txt x={A[0] + 10} y={A[1] + 5} c={ORANGE}>A</Txt>
    </Cadre>;
  },
  // droite d’étalonnage h = f(V), tracée à l’échelle : les deux points relevés, puis la lecture à la tension mesurée
  tension: ({ s, su }) => {
    const X = V => 46 + (V / 1.7) * 258, Y = h => 150 - (h / 35) * 130, a = (s.h2 - s.h1) / (s.V2 - s.V1), b = s.h1 - a * s.V1, hm = a * s.Vm + b;
    return <Cadre h={186} label="Droite d’étalonnage : profondeur d’eau en fonction de la tension du capteur.">
      <Fleche x1={46} y1={150} x2={46} y2={8} c={GRIS}/><Fleche x1={46} y1={150} x2={316} y2={150} c={GRIS}/>
      <Txt x={54} y={14} s={12}>h (cm)</Txt><Txt x={316} y={182} a="end" s={12}>V (V)</Txt>
      {[10, 20, 30].map(h => <g key={h}><path d={`M42 ${Y(h)}h4`} stroke={GRIS} strokeWidth="2"/><Txt x={38} y={Y(h) + 4} a="end" s={11}>{h}</Txt></g>)}
      {[0.5, 1, 1.5].map(V => <g key={V}><path d={`M${X(V)} 150v4`} stroke={GRIS} strokeWidth="2"/><Txt x={X(V)} y={166} a="middle" s={11}>{V.toFixed(1).replace('.', ',')}</Txt></g>)}
      <path d={`M${X(-b / a)} ${Y(0)}L${X((33 - b) / a)} ${Y(33)}`} stroke="#0b4f94" strokeWidth="2.5"/>
      <circle cx={X(s.V1)} cy={Y(s.h1)} r="5" fill="#0b4f94"/><circle cx={X(s.V2)} cy={Y(s.h2)} r="5" fill="#0b4f94"/>
      <path d={su('h') ? `M${X(s.Vm)} 150V${Y(hm)}H46` : `M${X(s.Vm)} 150V${Y(hm)}`} fill="none" stroke={su('h') ? VERT : ORANGE} strokeWidth="2" strokeDasharray="4 4"/>
      <Txt x={232} y={136} s={13} c={su('h') ? VERT : ORANGE}>h = {su('h') ? s.resultat : '?'}</Txt>
    </Cadre>;
  },
  // chronogramme de la pompe (en marche ou à l’arrêt), à l’échelle du temps
  marche: ({ s, su }) => {
    const fin = s.t3 + 3, X = t => 62 + (t / fin) * 240, haut = 34, bas = 92;
    return <Cadre h={150} label="État de la pompe au cours du temps : en marche, puis arrêtée, puis de nouveau en marche.">
      <Fleche x1={62} y1={bas} x2={62} y2={10} c={GRIS}/><Fleche x1={62} y1={bas} x2={316} y2={bas} c={GRIS}/>
      <Txt x={56} y={haut + 4} a="end" s={11}>marche</Txt><Txt x={56} y={bas + 4} a="end" s={11}>arrêt</Txt><Txt x={316} y={bas - 8} a="end" s={11}>t (s)</Txt>
      <path d={`M62 ${bas}H${X(s.t1)}V${haut}H${X(s.t2)}V${bas}H${X(s.t3)}V${haut}H${X(fin)}`} fill="none" stroke="#0b4f94" strokeWidth="3"/>
      {[[s.t1, s.u1], [s.t2, s.u2], [s.t3, s.u3]].map(([t, u]) => <g key={u}><path d={`M${X(t)} ${bas}v5`} stroke={GRIS} strokeWidth="2"/><Txt x={X(t)} y={bas + 19} a="middle" s={11}>{u}</Txt></g>)}
      <Txt x={160} y={140} a="middle" s={13} c={su('calcul') ? VERT : ORANGE}>utilisation : {su('calcul') ? s.resultat : '?'}</Txt>
    </Cadre>;
  },
  // commande P = f(grandeur) : quatre paliers qui se tracent un à un (cycle d'hystérésis). actif : la zone à toucher.
  cycle: ({ s, su, actif, toucher }) => {
    const Y = { max: 56, 0: 158 }, B = 134, H = 224, ZONES = { gauche: [56, B], droite: [H, 308], aller: [B, H], retour: [B, H] };
    const COUL = { gauche: '#0b4f94', droite: '#0b4f94', aller: ORANGE, retour: '#7c3aed' };
    const trait = id => {
      const [x1, x2] = ZONES[id], y = Y[s[id]], m = (x1 + x2) / 2, sens = id === 'retour' ? -1 : 1;
      return <g key={id} data-trace={id}><path d={`M${x1} ${y}H${x2}`} stroke={COUL[id]} strokeWidth="4" strokeLinecap="round"/>
        {(id === 'aller' || id === 'retour') && <polygon points={`${m + 8 * sens},${y} ${m - 6 * sens},${y - 8} ${m - 6 * sens},${y + 8}`} fill={COUL[id]}/>}</g>;
    };
    const saut = (x, c) => <path d={`M${x} ${Y.max}V${Y[0]}`} stroke={c} strokeWidth="4" strokeLinecap="round"/>;
    const zone = actif && ZONES[actif];
    const nom = actif === 'aller' ? `la ${s.g} monte →` : actif === 'retour' ? `← la ${s.g} descend` : null;
    return <svg viewBox="0 0 320 200" className="ae-schema" role={actif ? 'group' : 'img'} aria-label="Commande : puissance P en fonction de la grandeur mesurée, avec les seuils bas et haut.">
      {zone && <rect x={zone[0]} y="30" width={zone[1] - zone[0]} height="142" fill="#fef9c3"/>}
      {[B, H].map(x => <path key={x} d={`M${x} 30V172`} stroke={GRIS} strokeWidth="1.5" strokeDasharray="5 4"/>)}
      <Fleche x1={56} y1={172} x2={56} y2={20} c={GRIS}/><Fleche x1={56} y1={172} x2={316} y2={172} c={GRIS}/>
      <Txt x={40} y={24}>P</Txt><Txt x={48} y={Y.max + 5} a="end" s={12}>P_max</Txt><Txt x={48} y={Y[0] + 5} a="end" s={12}>0</Txt>
      <Txt x={B} y={188} a="middle" s={12}>{s.bas}</Txt><Txt x={H} y={188} a="middle" s={12}>{s.haut}</Txt><Txt x={316} y={188} a="end" s={11} c={GRIS}>{s.axe}</Txt>
      {nom && <Txt x={(B + H) / 2} y={18} a="middle" s={12} c={COUL[actif]}>{nom}</Txt>}
      {su('aller') && su('droite') && saut(H, COUL.aller)}{su('retour') && su('gauche') && saut(B, COUL.retour)}
      {Object.keys(ZONES).filter(su).map(trait)}
      {zone && ['max', '0'].map(v => <g key={v} className="ae-palier" role="button" tabIndex="0" data-palier={v} aria-label={v === 'max' ? 'puissance maximale' : 'puissance nulle'}
        onClick={() => toucher(v)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toucher(v); } }}>
        <rect x={zone[0] + 2} y={Y[v] - 24} width={zone[1] - zone[0] - 4} height="48" fill="transparent"/>
        <path d={`M${zone[0] + 6} ${Y[v]}H${zone[1] - 6}`} stroke={ENCRE} strokeWidth="6" strokeDasharray="2 10" strokeLinecap="round"/></g>)}
    </svg>;
  },
  // boucle de régulation : chaque case se remplit avec la ligne correspondante
  boucle: ({ s, su }) => {
    const Case = (x, y, titre, id) => <g><rect x={x} y={y} width="146" height="54" rx="10" fill={su(id) ? '#f0fdf4' : '#fff'} stroke={su(id) ? VERT : GRIS} strokeWidth="2"/>
      <Txt x={x + 73} y={y + 20} a="middle" s={12.5}>{titre}</Txt>
      <Txt x={x + 73} y={y + 41} a="middle" s={s[id].length > 22 ? 9.5 : 11.5} c={su(id) ? VERT : ORANGE}>{su(id) ? s[id] : '?'}</Txt></g>;
    return <Cadre h={260} label="Boucle de régulation : la perturbation agit sur la grandeur réglée, que le capteur mesure pour commander l’actionneur.">
      {Case(168, 6, 'perturbation', 'pert')}{Case(6, 102, 'actionneur', 'act')}{Case(168, 102, 'grandeur réglée', 'reglee')}{Case(168, 198, 'capteur', 'capteur')}
      <Fleche x1={241} y1={60} x2={241} y2={100}/><Fleche x1={152} y1={129} x2={166} y2={129}/><Fleche x1={241} y1={156} x2={241} y2={196}/>
      <path d="M168 225H79" fill="none" stroke={ORANGE} strokeWidth="3"/><Fleche x1={79} y1={225} x2={79} y2={158}/>
    </Cadre>;
  },
};

export function Schema({ s, su, actif, toucher }) { if (estChimie(s.type)) return <SchemaChimie s={s} su={su}/>; const D = DESSINS[s.type]; return <D s={s} su={su} actif={actif} toucher={toucher}/>; }
