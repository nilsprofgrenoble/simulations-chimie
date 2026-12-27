// ====================================================
//  « SELON VOUS », série « acides » : deux béchers côte à côte, acide chlorhydrique et acide éthanoïque. Textes et nombres : selonAcides.js.
// ====================================================
const TXT = '#1e293b', FOND = '#eff6ff', ROUGE = '#dc2626', GRIS = '#94a3b8', BLEU = '#1d4ed8', NOMS = ['HCl', 'CH₃COOH'];
const fr = v => v.toFixed(1).replace('.', ',');
const Mot = ({ x, y, a = 'middle', s = 15, c = TXT, children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="700" fill={c}>{children}</text>;
const Becher = ({ x, y, l, h, eau = 0.8 }) => <><rect x={x} y={y + h * (1 - eau)} width={l} height={h * eau} fill="#dbeafe"/><path d={`M${x} ${y}V${y + h - 6}Q${x} ${y + h} ${x + 6} ${y + h}H${x + l - 6}Q${x + l} ${y + h} ${x + l} ${y + h - 6}V${y}`} fill="none" stroke="#475569" strokeWidth="2.5"/></>;
const Cadran = ({ x, y, l, children, s = 16 }) => <><rect x={x - l / 2} y={y - 14} width={l} height="28" rx="6" fill={TXT}/><text x={x} y={y + 6} textAnchor="middle" fontSize={s} fontWeight="700" fill="#fff">{children}</text></>;

/** Petit schéma d'une réponse possible. */
export function SchemaAcides({ a, o }) {
  if (a.montage === 'soude') {
    return <svg viewBox="0 0 240 124" aria-hidden="true" style={{ width: '100%', display: 'block' }}>
      {o.ml.map((v, i) => { const x = 65 + i * 110, h = v * 5; return <g key={i}><rect x={x - 13} y={94 - h} width="26" height={h} fill="#60a5fa"/><path d={`M${x - 13} 14V94H${x + 13}V14`} fill="none" stroke="#475569" strokeWidth="2.5"/><path d={[5, 10, 15].map(k => `M${x - 13} ${94 - k * 5}h8`).join('')} stroke="#475569" strokeWidth="2"/><Mot x={x + 20} y={99 - h} a="start" s={14} c={BLEU}>{v} mL</Mot><Mot x={x} y={115} s={14}>{NOMS[i]}</Mot></g>; })}</svg>;
  }
  return <svg viewBox="0 0 240 124" aria-hidden="true" style={{ width: '100%', display: 'block' }}>
    {[o.g, o.d].map((b, i) => { const x = 68 + i * 104; return <g key={i}><Becher x={x - 41} y={26} l={82} h={70}/><Cadran x={x} y={66} l={72} s={o.mots ? 13.5 : 15}>{o.mots ? o.mots[i] : `pH ${fr(b.ph)}`}</Cadran><Mot x={x} y={115} s={14}>{NOMS[i]}</Mot></g>; })}</svg>;
}

export function SituationAcides({ a }) {
  return <svg viewBox="0 0 480 150" role="img" aria-label={`Acide chlorhydrique, ${a.sous[0]} ; acide éthanoïque, ${a.sous[1]}.`} style={{ width: '100%', maxWidth: 480, display: 'block', margin: '0 auto', borderRadius: 12, background: FOND }}>
    {[130, 350].map((x, i) => <g key={i}><Becher x={x - 62} y={14} l={124} h={84}/><Mot x={x} y={66} s={16}>{a.sous[i]}</Mot><Mot x={x} y={120} s={16}>{NOMS[i]}</Mot><Mot x={x} y={140} s={15}>{i ? 'acide faible' : 'acide fort'}</Mot></g>)}</svg>;
}

// Places régulières, un peu décalées, dans un ordre mélangé : les espèces ne sont jamais rangées par type
const hasard = n => { const v = Math.sin(n * 91.7 + 13.3) * 43758.5; return v - Math.floor(v); };
const PLACES = n => { const col = n > 25 ? 7 : 5, lig = Math.ceil(n / col); return Array.from({ length: n }, (_, k) => ({ x: (k % col + 0.5 + (hasard(k) - 0.5) * 0.35) / col, y: (Math.floor(k / col) + 0.5 + (hasard(k + 60) - 0.5) * 0.35) / lig })); };
const ORDRE = n => Array.from({ length: n }, (_, k) => k).sort((p, q) => hasard(p + 7) - hasard(q + 7));

/** Le contenu des deux béchers à la date t : les molécules réagissent avec l'eau (pH), ou avec la soude versée (titrage). */
export function PisteAcides({ a, o, t, nom }) {
  const p = Math.min(1, t / (a.duree * 0.8)), soude = a.montage === 'soude';
  const desc = soude ? `${nom} : ${o.ml[0]} mL de soude pour l’acide chlorhydrique, ${o.ml[1]} mL pour l’acide éthanoïque.` : `${nom} : pH ${fr(o.g.ph)} pour l’acide chlorhydrique, pH ${fr(o.d.ph)} pour l’acide éthanoïque.`;
  return <svg viewBox="0 0 480 236" role="img" aria-label={desc} style={{ width: '100%', display: 'block', borderRadius: 10, background: FOND }}>
    {[124, 356].map((x, i) => {
      const X = x - 84, Y = 40, L = 168, H = 132, dans = q => ({ cx: X + 8 + q.x * (L - 16), cy: Y + 30 + q.y * (H - 38) });
      let points, cadran, sous;
      if (soude) {
        const verse = Math.min(o.ml[i], Math.floor(p * 15.999)), fini = p >= 1, reste = a.n - verse, trop = verse - a.n, n = Math.max(a.n, verse), places = PLACES(15), ordre = ORDRE(15);
        points = Array.from({ length: n }, (_, k) => ({ ...dans(places[ordre[k]]), c: k >= a.n ? 'trop' : k < verse ? 'base' : i ? 'ah' : 'h' }));
        cadran = `${verse} mL`; sous = fini && reste > 0 ? 'il reste de l’acide' : fini && trop > 0 ? 'soude en trop' : verse === a.n ? 'équivalence' : '';
      } else {
        const b = i ? o.d : o.g, n = b.h + b.ah, places = PLACES(n), ordre = ORDRE(n), faits = Math.round(p * b.h);
        points = Array.from({ length: n }, (_, k) => ({ ...dans(places[ordre[k]]), c: k < faits ? 'h' : 'ah' })); cadran = p >= 1 ? `pH ${fr(b.ph)}` : 'pH …'; sous = a.sous[i];
      }
      return <g key={i} data-becher={cadran}><Cadran x={x} y={20} l={92} s={18}>{cadran}</Cadran><Becher x={X} y={Y} l={L} h={H} eau={0.86}/>
        {points.map((q, k) => (q.c === 'base' ? <circle key={k} cx={q.cx} cy={q.cy} r="5.5" fill="#fff" stroke={BLEU} strokeWidth="2.5"/> : q.c === 'trop' ? <rect key={k} x={q.cx - 5.5} y={q.cy - 5.5} width="11" height="11" fill={BLEU}/> : <circle key={k} cx={q.cx} cy={q.cy} r={q.c === 'h' ? 7 : 6} fill={q.c === 'h' ? ROUGE : GRIS} stroke={q.c === 'h' ? '#7f1d1d' : '#475569'} strokeWidth="1.5"/>))}
        <Mot x={x} y={194} s={16.5}>{NOMS[i]}</Mot><Mot x={x} y={218} s={15.5} c={soude && /reste|trop/.test(sous) ? '#b91c1c' : TXT}>{sous}</Mot></g>;
    })}</svg>;
}

export const LegendeAcides = ({ a }) => <><span><b style={{ color: ROUGE }}>●</b> H₃O⁺</span><span><b style={{ color: GRIS }}>●</b> {a.montage === 'soude' ? 'CH₃COOH' : 'acide qui n’a pas réagi avec l’eau'}</span>
  {a.montage === 'soude' && <><span><b style={{ color: BLEU }}>○</b> a réagi avec la soude</span><span><b style={{ color: BLEU }}>■</b> HO⁻ en trop</span></>}
  {a.montage === 'ph' && <span>Les ions Cl⁻ et CH₃COO⁻ ne sont pas dessinés.</span>}
  {a.reduit && <span>Les molécules CH₃COOH sont en réalité bien plus nombreuses que sur le dessin.</span>}</>;
