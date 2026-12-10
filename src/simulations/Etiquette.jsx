import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import * as E from "./etiquetteModele";
import { Picto, PicSvg, SvgEtiquetteCarte, SvgPictosCarte, SvgHPCarte, SvgStockageCarte } from "./EtiquetteSchemas";
import { useEtroit } from "./exploAnim";

// ====================================================
// SIM 360 — « Lire une étiquette CLP » (première STL, SPCL, Chimie et développement durable : sécurité au laboratoire).
//  Idées : (1) une étiquette CLP a cinq zones (nom, pictogrammes, mention d’avertissement, mentions H, conseils P) ; (2) neuf pictogrammes, neuf dangers ;
//  (3) mention « Danger » (le plus grave) ou « Attention » ; (4) codes H : nature du danger (séries 2, 3, 4) et pictogramme qu’ils justifient ; codes P : que faire (séries 1 à 5) ;
//  (5) conseils de prévention (gants, lunettes), d’intervention (rinçage des yeux) ; (6) stockage : comburant ≠ inflammable, acide ≠ base, toxique sous clef.
//  Capacités visées (jamais affichées à l’élève) : analyser et respecter les consignes de sécurité avec pictogrammes et phrases H et P ; exploiter une étiquette CLP (propriétés et stockage).
//  Modèle : etiquetteModele.js. Libellés H et P : français officiel du règlement CLP ; classifications usuelles de produits courants, annoncées dans les hypothèses.
// ====================================================
const ORANGE = '#c2410c', ROUGE = '#b91c1c';
const SIM_ID = 360, CLE_GUIDE = 'etiquette-guide-v1';
declarerDefis(SIM_ID, [['picto', 'Reconnaître le danger d’un pictogramme'], ['stockage', 'Ranger deux produits']]);
const IDS = ['etiquette', 'picto', 'picto2', 'mention', 'hcode', 'hpicto', 'pcode', 'epi', 'accident', 'stock1', 'stock2', 'clef', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const COUL_H = { 2: '#c2410c', 3: '#be123c', 4: '#15803d' }, COUL_P = { 1: '#475569', 2: '#0369a1', 3: '#b45309', 4: '#6d28d9', 5: '#15803d' };
const DEF = {
  etiquette: { k: 'ethanol' }, picto: { k: 'ethanol', focus: 'picto' }, picto2: { k: 'kmno4', focus: 'picto' }, mention: { k: 'soude', focus: 'mention' },
  hcode: { k: 'cyclohexane', focus: 'h' }, hpicto: { k: 'cyclohexane', focus: 'h' }, pcode: { k: 'soude', focus: 'p' }, epi: { k: 'soude', focus: 'p' }, accident: { k: 'soude', focus: 'p' },
  stock1: { stock: ['ethanol', 'kmno4'] }, stock2: { stock: ['hcl', 'soude'] }, clef: { k: 'methanol', focus: 'picto' },
};
const EXPL_ZONE = {
  nom: 'Nom du produit : le nom et la formule de la substance identifient le contenu du flacon.',
  mention: 'Mention d’avertissement : « Danger » pour les dangers les plus graves, « Attention » pour les moins graves. Une étiquette porte l’une ou l’autre, jamais les deux.',
  h: 'Mentions de danger (codes H) : chaque phrase décrit la nature d’un danger. Touchez-en une : le pictogramme qu’elle justifie s’entoure.',
  p: 'Conseils de prudence (codes P) : chaque phrase dit quoi faire. La série du code indique quand : 1 général, 2 prévention, 3 intervention, 4 stockage, 5 élimination.',
  picto: 'Pictogrammes de danger : un losange à bord rouge avec un symbole noir ; le symbole donne le danger en un coup d’œil. Touchez-en un.',
};
function explication(k, sel) {
  const P = E.PRODUITS[k];
  if (!sel) return 'Touchez une zone de l’étiquette : elle s’explique ici.';
  if (sel.h) { const [tx, g] = E.HTXT[sel.h], s = E.serieH(sel.h); return `${sel.h.replace(/\+/g, ' + ')} : ${tx} Série ${s}xx : ${E.FAMILLES_H[s]}. Pictogramme associé : ${E.PICTOS[g].nom.toLowerCase()} (${E.PICTOS[g].court}).`; }
  if (sel.p) { const s = E.serieP(sel.p); return `${sel.p.replace(/\+/g, ' + ')} : série ${s}xx, conseil de ${E.FAMILLES_P[s]}.`; }
  if (sel.picto) { const g = E.PICTOS[sel.picto], n = E.PRODUITS[k].h.filter(h => E.picDe(h) === sel.picto); return `${g.nom} : produit ${g.danger}. Sur cette étiquette, il est justifié par ${n.map(h => h.replace(/\+/g, ' + ')).join(' ; ')}.`; }
  if (sel.zone === 'mention') return `${EXPL_ZONE.mention} Ici : « ${P.mention} ».`;
  return EXPL_ZONE[sel.zone];
}

// ---------- étiquette (HTML : elle s’adapte à la largeur) ----------
function Etiquette({ k, sel, onSel, focus, famille, anim, etroit }) {
  const P = E.PRODUITS[k], ts = etroit ? 46 : 58;
  const Z = (zone, enfants, extra = {}) => (
    <div role="button" tabIndex={0} aria-label={`Zone ${zone}`} onClick={() => onSel({ zone })} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSel({ zone }); } }}
      style={{ padding: '6px 8px', borderRadius: 8, cursor: 'pointer', outline: focus === zone ? '2.5px dashed #f59e0b' : 'none', outlineOffset: 1, opacity: focus && focus !== zone ? 0.55 : 1,
        background: sel && sel.zone === zone ? '#fff7ed' : 'transparent', ...extra }}>{enfants}</div>);
  const ligne = (code, texte, couleur, actif, onClick) => (
    <div key={code} role="button" tabIndex={0} onClick={e => { e.stopPropagation(); onClick(); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onClick(); } }}
      style={{ display: etroit ? 'block' : 'flex', gap: 8, alignItems: 'baseline', padding: '3px 6px', margin: '2px 0', borderRadius: 6, borderLeft: `5px solid ${famille ? couleur : 'transparent'}`, background: actif ? '#fef3c7' : 'transparent', fontSize: 13.5, lineHeight: 1.4, color: KIT.txt }}>
      <strong style={{ flex: '0 0 auto', whiteSpace: etroit ? 'normal' : 'nowrap', display: etroit ? 'block' : 'inline' }}>{code.replace(/\+/g, ' + ')}</strong><span>{texte}</span></div>);
  return (
    <div style={{ border: '3px solid #111827', borderRadius: 10, background: '#fff', padding: 8, maxWidth: 600, margin: '0 auto' }}>
      {Z('nom', <div style={{ fontSize: 16, color: KIT.txt }}><strong>{P.nom}</strong> <span style={{ color: KIT.txt2 }}>· {P.f} · {P.etat}</span></div>)}
      {Z('picto', P.pictos.length ? <div key={k} style={{ display: 'flex', gap: etroit ? 6 : 10, flexWrap: 'wrap', alignItems: 'center' }}>
        {P.pictos.map(g => <button key={g} type="button" aria-label={`Pictogramme : ${E.PICTOS[g].nom}`} onClick={e => { e.stopPropagation(); onSel({ zone: 'picto', picto: g }); }} style={{ border: 'none', background: 'transparent', padding: 2, cursor: 'pointer', minWidth: 44, minHeight: 44 }}>
          <Picto g={g} taille={ts} halo={!!(sel && sel.picto === g)} anim={anim} titre={false}/></button>)}</div>
        : <div style={lbl}>Aucun pictogramme sur cette étiquette.</div>, { marginTop: 4 })}
      {Z('mention', <div style={{ fontSize: 18, fontWeight: 800, color: ROUGE, letterSpacing: 0.5 }}>{P.mention}</div>, { marginTop: 4 })}
      {Z('h', <div>{P.h.map(c => ligne(c, E.HTXT[c][0], COUL_H[E.serieH(c)], !!(sel && ((sel.h === c) || (sel.picto && E.picDe(c) === sel.picto))), () => onSel({ zone: 'h', h: c, picto: E.picDe(c) })))}</div>, { marginTop: 4 })}
      {Z('p', <div>{P.p.map(c => ligne(c, E.PTXT[c], COUL_P[E.serieP(c)], !!(sel && sel.p === c), () => onSel({ zone: 'p', p: c })))}</div>, { marginTop: 4 })}
    </div>);
}

// ---------- scène de stockage : deux flacons ----------
function Flacon({ k, x, dx, anim }) {
  const P = E.PRODUITS[k], n = P.pictos.slice(0, 3), sz = n.length > 2 ? 24 : 30, tot = n.length * sz + (n.length - 1) * 2;
  return (
    <g transform={`translate(${x} 0)`}>
      <g>{anim && <animateTransform attributeName="transform" type="translate" from={`${dx} 0`} to="0 0" dur="1.2s" fill="freeze"/>}
        <rect x="-11" y="22" width="22" height="16" rx="3" fill="#94a3b8"/><rect x="-16" y="36" width="32" height="8" rx="3" fill="#64748b"/>
        <rect x="-42" y="42" width="84" height="116" rx="12" fill="#e0f2fe" stroke="#475569" strokeWidth="2"/>
        <rect x="-37" y="70" width="74" height="76" rx="4" fill="#fff" stroke="#94a3b8"/>
        {n.map((g, i) => <PicSvg key={g} g={g} x={-tot / 2 + i * (sz + 2)} y={74} s={sz}/>)}
        <text x="0" y="136" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">{P.f.replace(' (solution aqueuse)', '').slice(0, 11)}</text></g>
    </g>);
}
function SceneStockage({ a, b, effet = false, rejeu = 0 }) {
  const raison = E.incompat(a, b);
  return (
    <div>
      <svg key={`${a}-${b}-${effet}-${rejeu}`} role="img" aria-label={`Deux flacons : ${E.PRODUITS[a].nom} et ${E.PRODUITS[b].nom}.`} viewBox="0 0 400 172" width="100%" style={{ display: 'block', maxWidth: 500, margin: '0 auto' }}>
        <rect x="0" y="0" width="400" height="172" rx="14" fill="#f8fafc" stroke="#cbd5e1"/>
        <rect x="14" y="156" width="372" height="6" rx="3" fill="#94a3b8"/>
        <Flacon k={a} x={effet ? 155 : 100} dx={effet ? -55 : 0} anim={effet}/><Flacon k={b} x={effet ? 245 : 300} dx={effet ? 55 : 0} anim={effet}/>
        {effet && <g opacity="0">
          <animate attributeName="opacity" from="0" to="1" begin="1.2s" dur="0.4s" fill="freeze"/>
          {raison === 'oxy' && <g transform="translate(200 34) scale(0.8)"><path d="M0 -34 C6 -20 20 -16 20 2 C20 16 10 26 0 26 C-10 26 -20 16 -20 2 C-20 -8 -14 -12 -10 -22 C-6 -16 -4 -18 0 -34 Z" fill="#ef4444"><animateTransform attributeName="transform" type="scale" values="1 1;1.12 1.18;0.95 0.92;1 1" dur="0.9s" repeatCount="indefinite"/></path>
            <path d="M0 -10 C4 -2 10 0 10 8 C10 14 5 18 0 18 C-5 18 -10 14 -10 8 C-10 3 -5 0 0 -10 Z" fill="#fbbf24"/></g>}
          {raison === 'acbase' && <g>{[0, 1, 2, 3].map(i => <circle key={i} cx={188 + i * 8} cy="120" r="4" fill="#fb923c" opacity="0.9"><animate attributeName="cy" values="60;38" dur={`${1 + i * 0.25}s`} repeatCount="indefinite"/><animate attributeName="opacity" values="0.9;0" dur={`${1 + i * 0.25}s`} repeatCount="indefinite"/></circle>)}
            <text x="200" y="30" textAnchor="middle" fontSize="26">♨</text></g>}
          {!raison && <g transform="translate(200 30)"><circle r="18" fill="#16a34a"/><path d="M-10 0 L-3 8 L11 -9" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></g>}
        </g>}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-around', gap: 8, maxWidth: 500, margin: '6px auto 0', fontSize: 14, fontWeight: 700, color: KIT.txt, textAlign: 'center' }}><span>{E.PRODUITS[a].nom}</span><span>{E.PRODUITS[b].nom}</span></div>
    </div>);
}

// ---------- panneaux ----------
function PanneauEtiquette({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 520);
  const [k, setK] = useState(cfg.k), [sel, setSel] = useState(null), [famille, setFamille] = useState(false);
  const choisir = x => { setK(x); setSel(null); };
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      {complet && <div style={{ marginBottom: 10 }}>
        <label htmlFor="et-k" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>Quel produit ?</label>
        <select id="et-k" value={k} onChange={e => choisir(e.target.value)} style={{ width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' }}>
          {E.IDPROD.map(x => <option key={x} value={x}>{E.PRODUITS[x].nom} ({E.PRODUITS[x].f})</option>)}</select></div>}
      <Etiquette k={k} sel={sel} onSel={setSel} focus={cfg.focus} famille={famille} anim={true} etroit={etroit}/>
      <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, lineHeight: 1.5, color: KIT.txt, minHeight: 42, ...styleBoite, padding: '8px 10px' }}>{explication(k, sel)}</div>
      {complet && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
        <button type="button" aria-pressed={famille} onClick={() => setFamille(v => !v)} style={stylePetitBouton(famille, '#6d28d9')}>Colorer par famille (série H et P)</button>
        <button type="button" onClick={() => setSel(null)} style={stylePetitBouton(false)}>Effacer la sélection</button></div>}
      {complet && famille && <div style={{ ...lbl, fontSize: 13, color: KIT.txt2, marginTop: 4 }}>H : orange = physique (2), rose = santé (3), vert = environnement (4) ; P : gris général (1), bleu prévention (2), brun intervention (3), violet stockage (4), vert élimination (5).</div>}
    </div>);
}
function PanneauStock({ a: a0, b: b0, complet = false }) {
  const [a, setA] = useState(a0), [b, setB] = useState(b0), [rejeu, setRejeu] = useState(0), [effet, setEffet] = useState(false);
  const r = E.incompat(a, b);
  const opt = x => <option key={x} value={x}>{E.PRODUITS[x].nom}</option>;
  const sty = { width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' };
  return (
    <div>
      <SceneStockage a={a} b={b} effet={complet && effet} rejeu={rejeu}/>
      {complet && <div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8, marginTop: 10 }}>
          <div><label htmlFor="st-a" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>Premier flacon</label><select id="st-a" value={a} onChange={e => { setA(e.target.value); setEffet(false); }} style={sty}>{E.IDPROD.map(opt)}</select></div>
          <div><label htmlFor="st-b" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>Second flacon</label><select id="st-b" value={b} onChange={e => { setB(e.target.value); setEffet(false); }} style={sty}>{E.IDPROD.map(opt)}</select></div></div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
          <button type="button" onClick={() => { setEffet(true); setRejeu(n => n + 1); }} style={styleBouton(true, '#b45309')}>Les rapprocher</button>
          <button type="button" onClick={() => setEffet(false)} style={stylePetitBouton(false)}><Pic n="refresh"/>Les éloigner</button></div>
        {effet && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: r ? ROUGE : '#15803d' }}>{r ? `⚠ À ne pas ranger ensemble : ${E.RAISONS_STOCK[r]}.` : `✓ ${E.RAISONS_STOCK.aucune} (pour les deux règles étudiées ici).`}</div>}
        <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>Deux règles seulement sont étudiées : comburant avec inflammable, acide avec base.</div>
      </div>}
    </div>);
}

export function SimulationEtiquette() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('picto');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, stock: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'etiquette', titre: 'Les cinq zones d’une étiquette',
      texte: <>Chaque flacon de produit chimique porte une <strong>étiquette</strong> réglementaire (règlement <strong>CLP</strong>). Elle comporte cinq zones : le <strong>nom</strong> du produit, les <strong>pictogrammes</strong> de danger, la <strong>mention d’avertissement</strong>, les <strong>mentions de danger</strong> (codes H) et les <strong>conseils de prudence</strong> (codes P). Touchez chaque zone de l’étiquette de l’éthanol : elle s’explique sous l’étiquette.</>,
      tache: { type: 'qcm', q: 'Quelle zone de l’étiquette décrit, par une phrase, la nature du danger ?', options: ['les conseils de prudence (codes P)', 'les mentions de danger (codes H)', 'la mention d’avertissement', 'le nom du produit'], bonne: 1,
        expl: 'Les mentions de danger (codes H, pour « hazard ») décrivent la nature du danger. Les conseils de prudence (codes P) disent quoi faire.', indice: 'H comme « hazard » : le danger. P comme « precaution » : ce qu’il faut faire.' } },
    { id: 'picto', titre: 'Les pictogrammes', retenirTitre: 'À retenir : l’étiquette CLP', retenir: <><SvgEtiquetteCarte/><ul style={ULS}><li>Cinq zones : nom, pictogrammes, mention d’avertissement, codes H, codes P.</li></ul></>,
      texte: <>Un <strong>pictogramme</strong> est un losange à bord rouge dont le symbole noir donne le danger en un coup d’œil. L’éthanol en porte deux : une <strong>flamme</strong> et un <strong>point d’exclamation</strong>. Touchez la flamme : l’étiquette indique quelle phrase H la justifie.</>,
      tache: { type: 'qcm', q: 'Que signale le pictogramme « flamme » ?', options: ['un produit corrosif pour la peau', 'un produit inflammable', 'un produit explosif au choc', 'un produit comburant'], bonne: 1,
        expl: 'La flamme signale un produit inflammable : ses vapeurs ou lui-même peuvent s’enflammer.', indice: 'Regardez la phrase H qui s’entoure quand vous touchez la flamme : « très inflammables ».' } },
    { id: 'picto2', titre: 'Un produit, plusieurs pictogrammes',
      texte: <>Un produit peut porter <strong>plusieurs pictogrammes</strong> : le permanganate de potassium en a quatre. Le pictogramme <strong>flamme sur un cercle</strong> se distingue de la simple flamme. Touchez-le sur l’étiquette et lisez la phrase H associée.</>,
      tache: { type: 'qcm', q: 'Que signale le pictogramme « flamme sur un cercle » ?', options: ['un produit comburant, qui attise le feu', 'un produit inflammable, qui s’enflamme facilement', 'un gaz sous pression, qui peut exploser', 'un produit toxique, mortel par ingestion'], bonne: 0,
        expl: 'Un comburant favorise la combustion des autres matières : il aggrave un incendie sans brûler lui-même nécessairement.', indice: 'Lisez la phrase H : « Peut aggraver un incendie ».' } },
    { id: 'mention', titre: 'Danger ou Attention', retenirTitre: 'À retenir : les pictogrammes', retenir: <><SvgPictosCarte/><ul style={ULS}><li>Neuf pictogrammes, neuf dangers.</li></ul></>,
      texte: <>La <strong>mention d’avertissement</strong> compare la gravité du danger : l’étiquette porte <strong>« Danger »</strong> ou <strong>« Attention »</strong>, jamais les deux. Voici l’étiquette de l’hydroxyde de sodium (soude), un produit corrosif : touchez la mention.</>,
      tache: { type: 'qcm', q: 'Quelle mention d’avertissement correspond aux dangers les plus graves ?', options: ['Attention', 'Prudence', 'Danger', 'Alerte'], bonne: 2,
        expl: '« Danger » est réservé aux dangers les plus graves ; « Attention » correspond aux dangers moins graves.', indice: 'Il n’existe que deux mentions d’avertissement.' } },
    { id: 'hcode', titre: 'Les mentions de danger H',
      texte: <>Une <strong>mention de danger</strong> est un code <strong>H</strong> suivi de trois chiffres, avec sa phrase. Le premier chiffre donne la famille : <strong>H2xx</strong> dangers physiques, <strong>H3xx</strong> dangers pour la santé, <strong>H4xx</strong> dangers pour l’environnement. Voici le cyclohexane ; activez la zone des mentions H pour lire chaque phrase.</>,
      tache: { type: 'qcm', q: 'À quelle famille de dangers appartient la mention H410 du cyclohexane ?', options: ['dangers pour la santé humaine', 'dangers physiques et chimiques', 'dangers pour l’environnement', 'conseils de prudence sur la manipulation'], bonne: 2,
        expl: 'H4xx : dangers pour l’environnement. H410 signale un produit très toxique pour les organismes aquatiques.', indice: 'Regardez le premier chiffre du code : 4.' } },
    { id: 'hpicto', titre: 'Un code H, un pictogramme',
      texte: <>Chaque pictogramme est <strong>justifié</strong> par une ou plusieurs mentions H. Touchez la flamme du cyclohexane, ou une phrase H : le pictogramme associé s’entoure. Les quatre pictogrammes de cette étiquette s’expliquent chacun par au moins une mention H.</>,
      tache: { type: 'qcm', q: 'Quelle mention H justifie le pictogramme « flamme » du cyclohexane ?', options: ['H410', 'H315', 'H225', 'H304'], bonne: 2,
        expl: 'H225 : « Liquide et vapeurs très inflammables ». C’est la mention qui justifie la flamme.', indice: 'Cherchez la phrase H qui parle d’inflammabilité.' } },
    { id: 'pcode', titre: 'Les conseils de prudence P',
      texte: <>Un <strong>conseil de prudence</strong> est un code <strong>P</strong> suivi de trois chiffres. Son premier chiffre indique <em>quand</em> il s’applique : <strong>P1xx</strong> général, <strong>P2xx</strong> prévention, <strong>P3xx</strong> intervention (en cas d’accident), <strong>P4xx</strong> stockage, <strong>P5xx</strong> élimination. Voici la soude ; touchez le conseil sur les yeux.</>,
      tache: { type: 'qcm', q: 'À quelle famille appartient le conseil P305 + P351 + P338 (contact avec les yeux) ?', options: ['stockage du produit', 'élimination des déchets', 'prévention des risques', 'intervention en urgence'], bonne: 3,
        expl: 'P3xx : intervention. Le conseil dit quoi faire après une projection dans les yeux.', indice: 'Le premier chiffre est 3.' } },
    { id: 'epi', titre: 'Se protéger avant de manipuler', retenirTitre: 'À retenir : codes H et P', retenir: <><SvgHPCarte/><ul style={ULS}><li>H : nature du danger. P : que faire.</li></ul></>,
      texte: <>Le conseil <strong>P280</strong> fait partie de la <strong>prévention</strong> : il demande de se protéger <em>avant</em> la manipulation avec des équipements de protection individuelle (EPI). Repérez-le sur l’étiquette de la soude.</>,
      tache: { type: 'qcm', q: 'Que demande le conseil P280 avant de manipuler la soude ?', options: ['garder le flacon sous clef, hors de portée', 'éviter le rejet dans l’environnement ou les égouts', 'tenir le flacon à l’écart de toute flamme nue', 'porter gants, vêtements et protection des yeux'], bonne: 3,
        expl: 'P280 : porter des gants de protection, des vêtements de protection, un équipement de protection des yeux ou du visage.', indice: 'La soude est corrosive : on protège la peau et les yeux.' } },
    { id: 'accident', titre: 'En cas d’accident',
      texte: <>Les conseils <strong>P3xx</strong> disent comment réagir. Un élève reçoit une projection de solution de soude dans l’œil. L’étiquette de la soude donne le conseil à appliquer immédiatement.</>,
      tache: { type: 'qcm', q: 'Que faut-il faire d’après l’étiquette après une projection dans l’œil ?', options: ['rincer à l’eau avec précaution plusieurs minutes', 'frotter l’œil avec un mouchoir pour enlever le produit', 'attendre quelques minutes en gardant l’œil fermé', 'neutraliser le produit avec un acide dilué'], bonne: 0,
        expl: 'P305 + P351 + P338 : rincer avec précaution à l’eau pendant plusieurs minutes. On ne neutralise jamais directement dans l’œil.', indice: 'Lisez le conseil qui commence par « en cas de contact avec les yeux ».' } },
    { id: 'stock1', titre: 'Ranger : comburant et inflammable',
      texte: <>L’étiquette informe aussi sur le <strong>stockage</strong>. On ne range pas ensemble n’importe quels flacons. Voici de l’éthanol et du permanganate de potassium : regardez leurs pictogrammes.</>,
      tache: { type: 'qcm', q: 'Peut-on ranger ces deux flacons dans la même armoire ?', options: ['oui : ils ont chacun un pictogramme de couleur rouge', 'oui : aucun des deux n’est toxique pour l’homme', 'non : le comburant attise le feu de l’inflammable', 'non : ils sont tous deux solides, donc stockés à part'], bonne: 2,
        expl: 'Le permanganate (comburant) aggraverait l’incendie de l’éthanol (inflammable) : on les range séparément.', indice: 'Cherchez le pictogramme « flamme sur un cercle » et le pictogramme « flamme ».' } },
    { id: 'stock2', titre: 'Ranger : acide et base',
      texte: <>Autre séparation : voici l’acide chlorhydrique concentré et la soude. Tous deux portent le pictogramme <strong>corrosion</strong>, mais l’un est un acide et l’autre une base.</>,
      tache: { type: 'qcm', q: 'Peut-on les ranger ensemble parce qu’ils portent le même pictogramme ?', options: ['oui : ils présentent le même type de danger', 'non : acide et base réagissent violemment ensemble', 'oui : la corrosion est sans effet entre eux', 'non : l’un d’eux est un gaz et l’autre un liquide'], bonne: 1,
        expl: 'Un même pictogramme ne suffit pas : un acide et une base réagissent violemment ensemble (dégagement de chaleur). On les sépare.', indice: 'Pensez à la réaction entre un acide et une base.' } },
    { id: 'clef', titre: 'Les produits toxiques',
      texte: <>Le méthanol porte le pictogramme <strong>tête de mort</strong> (toxique) et le conseil <strong>P405</strong>, un conseil de stockage. Touchez le conseil P405 sur l’étiquette.</>,
      tache: { type: 'qcm', q: 'Comment conserver un produit portant le conseil P405 ?', options: ['sous clef', 'au contact des acides', 'sur la paillasse, ouvert', 'avec les comburants'], bonne: 0,
        expl: 'P405 : garder sous clef. Un produit toxique n’est pas accessible à tout le monde.', indice: 'Lisez le texte du conseil P405.' } },
    { id: 'fin', titre: 'Le bilan', retenirTitre: 'À retenir : ranger en sécurité', retenir: <><SvgStockageCarte/><ul style={ULS}><li>Séparer : comburant et inflammable ; acide et base. Toxique : sous clef.</li></ul></>,
      texte: <>Vous savez lire une <strong>étiquette CLP</strong> : les pictogrammes, la mention d’avertissement, les codes <strong>H</strong> (le danger) et <strong>P</strong> (que faire), et vous savez en déduire des consignes de protection, d’intervention et de <strong>stockage</strong>. Essayez maintenant l’exploration, avec tous les produits, puis les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => {
    if (type === 'picto') { const d = E.tiragePicto(); setDefi({ genre: 'picto', d, rep: null, verifie: false }); }
    else { const d = E.tirageStockage(); setDefi({ genre: 'stockage', d, rep: null, verifie: false }); }
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const verifier = () => {
    if (!defi.rep) return;
    const r = defi.genre === 'picto' ? E.diagPicto(defi.d, defi.rep) : E.diagStockage(defi.d, defi.rep);
    setDefi(d => ({ ...d, verifie: true, ok: r.ok, msg: r.msg })); (defi.genre === 'picto' ? noterA : noterB)(r.ok);
  };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const voletDefi = defi && (() => {
    const boutons = (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button id="et-verif" onClick={verifier} disabled={!defi.rep} style={{ ...styleBouton(true, '#15803d'), opacity: defi.rep ? 1 : 0.5 }}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}</div>);
    const statut = defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? '✓ ' : '✗ '}{defi.msg}</div>;
    if (defi.genre === 'picto') {
      const d = defi.d;
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : reconnaître un pictogramme</div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8 }}><Picto g={d.g} taille={84} anim/><div style={lbl}>Ce pictogramme figure sur l’étiquette du produit : <strong>{E.PRODUITS[d.k].nom}</strong>.</div></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Quel danger signale-t-il ?</div>
        <div style={{ display: 'grid', gap: 6 }}>{d.opts.map(o => <button key={o} type="button" onClick={() => setDefi(x => ({ ...x, rep: o, verifie: false, corr: false }))} aria-pressed={defi.rep === o} style={{ ...stylePetitBouton(defi.rep === o, ROUGE), minHeight: 44, textAlign: 'left', justifyContent: 'flex-start' }}>{o}</button>)}</div>
        <IndiceDefi cache={false}>Observez le symbole noir dans le losange : flamme, flamme sur un cercle, tête de mort, point d’exclamation…</IndiceDefi>
        {boutons}{statut}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>« {E.PICTOS[d.g].nom} » : produit {d.bonne}. Sur l’étiquette de {E.PRODUITS[d.k].nom.toLowerCase()}, il est justifié par {E.PRODUITS[d.k].h.filter(h => E.picDe(h) === d.g).map(h => h.replace(/\+/g, ' + ')).join(' ; ')}.</div>}
      </div>);
    }
    const d = defi.d;
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : ranger deux produits</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Regardez les pictogrammes des deux flacons : <strong>{E.PRODUITS[d.a].nom}</strong> et <strong>{E.PRODUITS[d.b].nom}</strong>.</div>
      <label htmlFor="et-raison" style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt, margin: '6px 0 4px' }}>Peut-on les ranger ensemble ?</label>
      <select id="et-raison" value={defi.rep || ''} onChange={e => setDefi(x => ({ ...x, rep: e.target.value || null, verifie: false, corr: false }))} style={{ width: '100%', minHeight: 44, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, fontSize: 14, padding: '0 8px', background: '#fff' }}>
        <option value="">Choisir…</option>{d.opts.map(o => <option key={o} value={o}>{E.RAISONS_STOCK[o]}</option>)}</select>
      <IndiceDefi cache={false}>Deux règles : un comburant (flamme sur un cercle) ne se range pas avec un inflammable (flamme) ; un acide ne se range pas avec une base.</IndiceDefi>
      {boutons}{statut}
    </div>);
  })();
  const scDefi = defi && (defi.genre === 'stockage' ? <SceneStockage a={defi.d.a} b={defi.d.b} effet={!!(defi.verifie && !defi.ok && defi.corr)}/> : null);

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Libellés</strong> : les phrases H et P reprennent le français du règlement CLP ; certains conseils P sont raccourcis ou regroupés (P305 + P351 + P338).</li>
      <li><strong>Étiquettes d’exemple</strong> : classifications usuelles de produits purs ou concentrés. L’étiquette réelle dépend du fournisseur et de la concentration (une solution diluée d’acide chlorhydrique n’est plus corrosive). Lire toujours l’étiquette du flacon utilisé.</li>
      <li><strong>Stockage</strong> : seules deux règles de séparation sont étudiées (comburant avec inflammable, acide avec base). La réalité en compte d’autres (par exemple un acide fort avec un oxydant).</li>
      <li><strong>Pas de pictogramme</strong> n’est pas synonyme de « sans danger » : une substance non classée peut demander des précautions d’usage.</li>
      <li><strong>Mention d’avertissement</strong> : elle compare la gravité des dangers pour une même étiquette ; « Attention » ne veut pas dire « sans risque ».</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Touchez chaque pictogramme du cyclohexane : quelles mentions H l’expliquent ?</li>
        <li>Quels produits portent la mention « Attention » ? Qu’ont-ils en commun ?</li>
        <li>Parmi tous les produits, lesquels demandent le conseil P280 (gants et lunettes) ? Lesquels sont « sous clef » ?</li>
        <li>Rapprochez l’éthanol et le permanganate, puis l’éthanol et l’acétone : que se passe-t-il ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Une étiquette CLP : nom, pictogrammes, mention « Danger » ou « Attention », codes H (le danger), codes P (que faire).</li>
        <li>H2xx physique, H3xx santé, H4xx environnement ; P1xx général, P2xx prévention, P3xx intervention, P4xx stockage, P5xx élimination.</li>
        <li>Chaque pictogramme est justifié par au moins une mention H.</li>
        <li>On sépare un comburant d’un inflammable, un acide d’une base ; un produit toxique se garde sous clef.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .et-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .et-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .et-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .et-in { animation: et-fondu 0.35s ease-out; } @keyframes et-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Lire une étiquette CLP</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pictogrammes, mentions de danger (H) et conseils de prudence (P) : que dit l’étiquette d’un flacon, et comment ranger les produits.</div>
      {!enExplore && <div className={`et-l1${(enGuide && cfg) || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'picto' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['picto', 'Reconnaître un pictogramme'], ['stockage', 'Ranger deux produits']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enDefi && defi && scDefi && <div style={{ marginTop: 10 }}>{scDefi}</div>}
          {enGuide && cfg && <div className="et-in" key="scene">{cfg.stock ? <PanneauStock key={idE} a={cfg.stock[0]} b={cfg.stock[1]}/> : <PanneauEtiquette key={idE} cfg={cfg}/>}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauEtiquette cfg={{ k: 'cyclohexane' }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>
          <Section titre="Ranger deux produits ensemble" ouvert={ouv.stock} onBascule={() => setOuv(o => ({ ...o, stock: !o.stock }))}>{indicesProfond(<PanneauStock a="ethanol" b="kmno4" complet/>)}</Section>
          {aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
