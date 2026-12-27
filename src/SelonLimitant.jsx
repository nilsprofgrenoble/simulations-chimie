import { besoin, jetons } from './selonLimitant';

// ====================================================
//  « SELON VOUS », série « réactif limitant » : petit schéma d'une réponse, situation, transformation animée. Textes et jetons : selonLimitant.js.
//  Un cadre = l'équation réalisée une fois. En rouge et en pointillés : ce qu'il faudrait pour que le schéma choisi soit possible.
// ====================================================
const TXT = '#1e293b', ROUGE = '#b91c1c', VERT = '#15803d', FOND = '#eff6ff';
const COUL = [['#dbeafe', '#1d4ed8'], ['#ffedd5', '#c2410c']];
const large = f => 24 + 9 * [...f].length;
const Jeton = ({ x, y, f, fond, trait, absent, k = 1 }) => { const l = large(f) * k, h = 28 * k; return <g><rect x={x - l / 2} y={y - h / 2} width={l} height={h} rx={h / 2} fill={absent ? '#fff' : fond} stroke={absent ? ROUGE : trait} strokeWidth="2.2" strokeDasharray={absent ? '5 4' : undefined}/><text x={x} y={y + 5.5 * k} textAnchor="middle" fontSize={16 * k} fontWeight="700" fill={absent ? ROUGE : trait}>{f}</text></g>; };
const Reactif = ({ a, i, ...p }) => <Jeton f={a.reactifs[i].f} fond={COUL[i][0]} trait={COUL[i][1]} {...p}/>;
const Produit = p => <Jeton fond="#dcfce7" trait={VERT} {...p}/>;
const Mot = ({ x, y, a = 'start', s = 15, c = TXT, children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="700" fill={c}>{children}</text>;
// Une rangée de jetons à partir de x
const rangee = (liste, x, ecart = 6) => liste.map(f => { const l = large(f), c = x + l / 2; x += l + ecart; return c; });

const CAILLOUX = [[-16, 0], [12, 1], [-2, -12]];
function Erlen({ x, y, ballon, calcaire, h = 74 }) {     // y : le fond
  const r = [15, 21, 27][ballon - 1], haut = y - h;
  return <g><path d={`M${x} ${haut + 2}C${x - r * 1.5} ${haut - r * 0.9} ${x - r} ${haut - r * 2.3} ${x} ${haut - r * 2.3}S${x + r * 1.5} ${haut - r * 0.9} ${x} ${haut + 2}z`} fill="#fca5a5" stroke={ROUGE} strokeWidth="2"/>
    <path d={`M${x - 24} ${y - 28}L${x - 36} ${y - 4}Q${x - 37} ${y} ${x - 32} ${y}H${x + 32}Q${x + 37} ${y} ${x + 36} ${y - 4}L${x + 24} ${y - 28}z`} fill="#bfdbfe"/>
    {CAILLOUX.slice(0, calcaire).map(([u, v], i) => <path key={i} d={`M${x + u - 10} ${y - 2 + v * 0.9}l3 -9l8 -3l8 4l2 8z`} fill="#f5f5f4" stroke="#57534e" strokeWidth="1.8" strokeLinejoin="round"/>)}
    <path d={`M${x - 9} ${haut}V${haut + 22}L${x - 36} ${y - 5}Q${x - 38} ${y} ${x - 32} ${y}H${x + 32}Q${x + 38} ${y} ${x + 36} ${y - 5}L${x + 9} ${haut + 22}V${haut}`} fill="none" stroke="#475569" strokeWidth="2.5" strokeLinejoin="round"/></g>;
}

/** Petit schéma d'une réponse possible : l'état final. */
export function SchemaLimitant({ a, o }) {
  if (a.objet === 'ballon') {
    return <svg viewBox="0 0 240 150" aria-hidden="true" style={{ width: '100%', display: 'block' }}><Erlen x={70} y={142} ballon={besoin(a, o).fois} calcaire={o.reste[0]}/>
      {o.mots.map((m, i) => <Mot key={i} x={114} y={[62, 98, 116][i]} s={13.5}>{m}</Mot>)}</svg>;
  }
  const formes = a.produits.map(p => p.f), reste = o.reste.flatMap((n, i) => Array(n).fill(i)), xp = rangee(formes, 92), xr = rangee(reste.map(i => a.reactifs[i].f), 92);
  return <svg viewBox="0 0 240 122" aria-hidden="true" style={{ width: '100%', display: 'block' }}>
    <path d={a.objet === 'becher' ? 'M24 14V104Q24 112 32 112H208Q216 112 216 104V14' : 'M32 14H208Q216 14 216 22V104Q216 112 208 112H32Q24 112 24 104V22Q24 14 32 14z'} fill="#f8fafc" stroke="#64748b" strokeWidth="2.5"/>
    <Mot x={36} y={47} s={14} c={VERT}>formé</Mot>{formes.map((f, i) => <Produit key={f} x={xp[i]} y={42} f={f}/>)}
    <Mot x={36} y={89} s={14}>reste</Mot>{reste.length ? reste.map((i, k) => <Reactif key={k} a={a} i={i} x={xr[k]} y={84}/>) : <Mot x={92} y={89} s={14}>aucun réactif</Mot>}
  </svg>;
}

/** Les réactifs au départ. */
export function SituationLimitant({ a }) {
  const style = { width: '100%', maxWidth: 480, display: 'block', margin: '0 auto', borderRadius: 12, background: FOND };
  if (a.objet === 'ballon') {
    return <svg viewBox="0 0 480 150" role="img" aria-label="Un flacon fermé par un ballon. Il reste du calcaire au fond ; on en ajoute un morceau." style={style}><Erlen x={150} y={138} ballon={1} calcaire={1}/>
      <path d="M262 74l4 -12l11 -4l10 5l3 11z" fill="#f5f5f4" stroke="#57534e" strokeWidth="2" strokeLinejoin="round"/><path d="M252 82L206 112M206 112l5 -10M206 112l11 0" stroke={TXT} strokeWidth="2.5" fill="none" strokeLinecap="round"/><Mot x={300} y={74} s={16}>calcaire ajouté</Mot></svg>;
  }
  return <svg viewBox="0 0 480 104" role="img" aria-label={`Au départ : ${a.reactifs.map((r, i) => `${a.n0[i]} mol de ${r.f}`).join(' et ')}.`} style={style}>
    {a.reactifs.map((r, i) => <g key={i}><Mot x={96} y={38 + i * 40} a="end" s={16} c={COUL[i][1]}>{a.n0[i]} mol</Mot>{Array.from({ length: a.n0[i] }, (_, k) => <Reactif key={k} a={a} i={i} x={150 + k * 64} y={32 + i * 40}/>)}</g>)}</svg>;
}

const entre = (t, a, b) => { const p = Math.min(1, Math.max(0, (t - a) / (b - a))); return p * p * (3 - 2 * p); };
/** La transformation à la date t : les réactifs quittent la réserve (en haut) pour remplir des cadres, un cadre par réalisation de l'équation. */
export function PisteLimitant({ a, o, t, nom }) {
  const { fois, manque } = besoin(a, o), l = jetons(a, o), LC = 148, xc = n => 12 + n * (LC + 6), yc = 114, hc = 78;
  const complet = n => !l.some(j => j.lot === n && j.absent), dbt = n => a.debuts[n], fini = t >= a.duree - 0.2;
  const reserve = j => ({ x: 124 + j.k * Math.max(66, large(a.reactifs[j.i].f) + 8), y: 28 + j.i * 40 });
  const cible = j => ({ x: xc(j.lot) + LC / 2 + (j.place - (a.reactifs[j.i].c - 1) / 2) * (large(a.reactifs[j.i].f) + 6), y: yc + 21 + j.i * 36 });
  const restants = a.reactifs.map((r, i) => o.reste[i] && `${r.f}`).filter(Boolean), absents = a.reactifs.map((r, i) => manque[i] && `${r.f}`).filter(Boolean);
  const fin = absents.length ? `Impossible : il manque des ${absents.join(' et ')}` : `Il reste ${restants.join(' et ')}`;
  const mot = a.change && t >= a.change && t < dbt(1) ? 'On ajoute du calcaire' : fini ? fin.replace('des H₂', 'du H₂') : '';
  return <svg viewBox="0 0 480 226" role="img" aria-label={`${nom} : ${fini ? fin : 'en cours'}.`} data-manque={manque.join()} style={{ width: '100%', display: 'block', borderRadius: 10, background: FOND }}>
    {a.reactifs.map((r, i) => <Mot key={i} x={14} y={33 + i * 40} s={15} c={COUL[i][1]}>{r.f}</Mot>)}
    {Array.from({ length: fois }, (_, n) => t >= dbt(n) && <rect key={n} x={xc(n)} y={yc} width={LC} height={hc} rx="12" fill="#fff" stroke={complet(n) ? '#94a3b8' : ROUGE} strokeWidth="2.2" strokeDasharray={complet(n) ? undefined : '6 5'} data-cadre={complet(n) ? 'ok' : 'manque'}/>)}
    {l.map((j, cle) => {
      if (j.absent) return t >= dbt(j.lot) + 0.5 && <Reactif key={cle} a={a} i={j.i} {...cible(j)} absent/>;
      if (j.ajoute && t < a.change) return null;
      const r = reserve(j); if (j.lot < 0) return <Reactif key={cle} a={a} i={j.i} {...r}/>;
      if (complet(j.lot) && t >= dbt(j.lot) + 1) return null;
      const c = cible(j), p = entre(t, dbt(j.lot), dbt(j.lot) + 0.5);
      return <Reactif key={cle} a={a} i={j.i} x={r.x + (c.x - r.x) * p} y={r.y + (c.y - r.y) * p}/>;
    })}
    {Array.from({ length: fois }, (_, n) => {
      if (!complet(n) || t < dbt(n) + 1) return null;
      const f = a.produits.flatMap(p => Array(p.c).fill(p.f)), rangs = f.length > 2 ? [f.slice(0, 2), f.slice(2)] : [f];
      return rangs.map((rang, k) => {
        const tot = rang.reduce((x, q) => x + large(q) + 6, -6), X = rangee(rang, xc(n) + LC / 2 - tot / 2);
        return rang.map((q, i) => <Produit key={`${n}-${k}-${i}`} f={q} x={X[i]} y={rangs.length > 1 ? yc + 21 + k * 36 : yc + hc / 2}/>);
      });
    })}
    <Mot x={240} y={215} a="middle" s={17} c={fini && absents.length ? ROUGE : TXT}>{mot}</Mot>
  </svg>;
}

export const LegendeLimitant = ({ a }) => <><span>1 jeton : {a.jeton}</span><span>1 cadre : l’équation réalisée une fois</span></>;
