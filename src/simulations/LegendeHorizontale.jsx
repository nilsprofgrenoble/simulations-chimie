import { useRef, useState } from "react";
import { KIT, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";

// Boucle de régulation à compléter, disposée à l'horizontale comme dans les annales : les titres sont donnés, l'élève dépose les éléments
// de la situation (étiquettes) dans les cadres « … ». Glisser-déposer (souris ou doigt) ; sinon toucher une étiquette puis toucher un cadre.
// zones : [{ id, bonne }] ; termes : [[id, texte]] ; valeur : { idZone: idTerme } ; onChange(nouvelleValeur)
const W = 640, H = 350, ENCRE = '#0f172a', GRIS = '#475569', VERT = '#15803d', ROUGE = '#b91c1c';
// Emplacement des cadres, en unités du dessin (x, y, largeur, hauteur)
export const CADRES = {
  consigne: [4, 162, 84, 48], regulateur: [92, 128, 116, 48], actionneur: [286, 128, 116, 48],
  reglante: [360, 52, 120, 56], perturbation: [500, 6, 130, 44], reglee: [520, 188, 118, 56], capteur: [286, 262, 116, 48],
};
const pct = ([x, y, w, h]) => ({ left: `${x / W * 100}%`, top: `${y / H * 100}%`, width: `${w / W * 100}%`, height: `${h / H * 100}%` });
const Fl = ({ x1, y1, x2, y2 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a);
  return <g><line x1={x1} y1={y1} x2={x2 - 9 * c} y2={y2 - 9 * s} stroke={ENCRE} strokeWidth="2.4"/><polygon points={`${x2},${y2} ${x2 - 12 * c - 6 * s},${y2 - 12 * s + 6 * c} ${x2 - 12 * c + 6 * s},${y2 - 12 * s - 6 * c}`} fill={ENCRE}/></g>;
};
const T = ({ x, y, t, a = 'middle', w = 600 }) => <text x={x} y={y} fontSize="15" fontWeight={w} fill={ENCRE} textAnchor={a}>{t}</text>;

export default function LegendeHorizontale({ zones, termes, valeur, onChange, corrige, voir, nomProcede = 'Procédé' }) {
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
      position: 'absolute', ...pct(CADRES[z.id]), boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
      fontSize: 12.5, fontWeight: 700, lineHeight: 1.2, padding: 2, borderRadius: 8, cursor: 'pointer', touchAction: 'manipulation', overflow: 'hidden',
      border: s === 'vide' ? `2px dashed ${choisi ? ORANGE_GUIDE : '#94a3b8'}` : `2px solid ${s === 'bon' ? VERT : s === 'faux' ? ROUGE : '#0b4f94'}`,
      background: s === 'bon' ? '#dcfce7' : s === 'faux' ? '#fee2e2' : s === 'plein' ? '#e0f2fe' : choisi ? '#fff7ed' : 'rgba(255,255,255,0.85)',
      color: s === 'bon' ? '#14532d' : s === 'faux' ? '#7f1d1d' : ENCRE,
    };
  };
  return (
    <div data-legende style={{ userSelect: 'none' }}>
      <div style={{ overflowX: 'auto', border: `1px solid ${KIT.bord}`, borderRadius: 8, background: 'white' }}>
      <div style={{ position: 'relative', width: '100%', minWidth: 580, maxWidth: 700, margin: '0 auto' }}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Boucle de régulation horizontale : régulateur, actionneur, procédé, capteur ; les cadres en pointillés sont à compléter" style={{ width: '100%', display: 'block' }}>
          <T x={48} y={136} t="consigne W" w={400}/>
          <Fl x1={4} y1={152} x2={92} y2={152}/>
          <rect x="92" y="108" width="116" height="84" rx="6" fill="white" stroke={ENCRE} strokeWidth="2.4"/><T x={150} y={124} t="régulateur :" w={700}/>
          <Fl x1={208} y1={152} x2={286} y2={152}/><T x={247} y={96} t="signal de" a="middle" w={400}/><T x={247} y={113} t="commande Y" a="middle" w={400}/>
          <rect x="286" y="108" width="116" height="84" rx="6" fill="white" stroke={ENCRE} strokeWidth="2.4"/><T x={344} y={124} t="actionneur :" w={700}/>
          <Fl x1={402} y1={152} x2={470} y2={152}/><T x={420} y={44} t="grandeur réglante :" a="middle" w={400}/>
          <rect x="470" y="108" width="140" height="84" rx="6" fill="white" stroke={ENCRE} strokeWidth="2.6"/><T x={540} y={146} t={nomProcede} w={800}/>
          
          <Fl x1={540} y1={52} x2={540} y2={108}/>
          <Fl x1={610} y1={152} x2={636} y2={152}/>
          <polyline points="574,152 574,222" fill="none" stroke={ENCRE} strokeWidth="2.4"/>
          <T x={576} y={258} t="grandeur réglée :" w={400}/>
          <polyline points="574,152 574,286 410,286" fill="none" stroke={ENCRE} strokeWidth="2.4" strokeLinejoin="round"/><Fl x1={420} y1={286} x2={402} y2={286}/>
          <rect x="286" y="244" width="116" height="84" rx="6" fill="white" stroke={ENCRE} strokeWidth="2.4"/><T x={344} y={260} t="capteur de :" w={700}/>
          <polyline points="286,286 150,286 150,196" fill="none" stroke={ENCRE} strokeWidth="2.4" strokeLinejoin="round"/><Fl x1={150} y1={210} x2={150} y2={192}/><T x={218} y={340} t="signal de mesure X" w={400}/>
          <T x={560} y={30} t="grandeur perturbatrice :" a="middle" w={400}/>
        </svg>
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
