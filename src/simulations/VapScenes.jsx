// Scènes de la simulation 445 « Entraînement à la vapeur et distillation sous pression réduite » :
//  • GraphePsat : pressions de vapeur saturante P*(T) (mbar), droites horizontales de pression, courbe somme P*_eau + P*_org ;
//  • Diagramme : diagramme isobare liquide-vapeur à miscibilité nulle (palier de l'hétéroazéotrope, courbes de rosée, domaines) ;
//  • Montage : ballon (deux liquides superposés selon leur densité), chauffe-ballon, thermomètre, réfrigérant, éprouvette graduée,
//    pompe à vide et manomètre dont on tourne l'aiguille (exploration) ;
//  • schémas des cartes « À retenir ».
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { FormuleSvg } from "../svgFrac";
import * as M from "./vapModele";

const INK = '#0f172a', GRIS = '#475569', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b', EAU = '#0284c7';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const Tx = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const rnd0 = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const nb = (v, d = 0) => M.nbf(v, d);

// ---------- P*(T) ----------
// ids : corps purs tracés ; somme : organique dont on trace P*_eau + P*_org ; lignes : pressions (mbar) en pointillés ; Tmin, Tmax (°C), Pmax (mbar)
export function GraphePsat({ ids = ['eau'], somme = null, lignes = [1013], Tmin = 20, Tmax = 110, Pmax = 1100, carte = false, etroit = false, titre }) {
  const W = carte ? 300 : 520, H = carte ? 220 : 310, x0 = carte ? 46 : 64, x1 = W - 14, y0 = H - (carte ? 32 : 40), y1 = carte ? 22 : 30;
  const s = (carte ? 12 : 13) * (etroit && !carte ? 1.3 : 1);
  const gx = T => x0 + (x1 - x0) * (T - Tmin) / (Tmax - Tmin), gy = P => y0 - (y0 - y1) * Math.min(P, Pmax) / Pmax;
  const courbe = f => Array.from({ length: 121 }, (_, i) => { const T = Tmin + (Tmax - Tmin) * i / 120; return [T, f(T)]; }).filter(([, P]) => P <= Pmax * 1.02).map(([T, P], i) => `${i ? 'L' : 'M'} ${gx(T).toFixed(1)} ${gy(P).toFixed(1)}`).join(' ');
  const pasP = Pmax > 600 ? 100 : 50, pasT = 10;
  const ticksP = Array.from({ length: Math.floor(Pmax / pasP) + 1 }, (_, i) => i * pasP), ticksT = Array.from({ length: Math.floor((Tmax - Tmin) / pasT) + 1 }, (_, i) => Tmin + i * pasT);
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox={etroit && !carte ? `0 -40 ${W} ${H + 40}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 500 }} role="img" aria-label={`Pression de vapeur saturante en fonction de la température, de ${Tmin} à ${Tmax} °C : ${ids.map(id => M.CORPS[id].nom).join(', ')}${somme ? `, et la somme des pressions de vapeur de l’eau et du ${M.CORPS[somme].nom}` : ''} ; pressions repères : ${lignes.join(', ')} mbar.`}>
        {!carte && ticksP.map(P => <line key={`p${P}`} x1={x0} x2={x1} y1={gy(P)} y2={gy(P)} stroke={P % (pasP * 2) === 0 ? '#e2e8f0' : '#f1f5f9'}/>)}
        {!carte && ticksT.map(T => <line key={`t${T}`} x1={gx(T)} x2={gx(T)} y1={y0} y2={y1} stroke="#f1f5f9"/>)}
        {ticksP.filter(P => P % (carte ? 500 : 200) === 0).map(P => <Tx key={P} x={x0 - 6} y={gy(P) + 4.5} a="end" s={s} w={600} c={GRIS}>{P}</Tx>)}
        {ticksT.filter((T, i) => !etroit || carte || i % 2 === 0).filter((T, i) => !carte || i % 2 === 0).map(T => <Tx key={T} x={gx(T)} y={y0 + 17} s={s} w={600} c={GRIS}>{T}</Tx>)}
        <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 8} stroke={GRIS} strokeWidth="1.6"/>
        <Tx x={x0 + 4} y={y1 - 12} a="start" s={s} w={600} c={GRIS}>P (mbar)</Tx>
        <Tx x={x1} y={H - 4} a="end" s={s} w={600} c={GRIS}>T (°C)</Tx>
        {lignes.map(P => <g key={P}><line x1={x0} x2={x1} y1={gy(P)} y2={gy(P)} stroke={ROUGE} strokeWidth="1.6" strokeDasharray="6 4"/><Tx x={x0 + 6} y={gy(P) - 6} a="start" s={s} c={ROUGE}>{`P = ${P} mbar`}</Tx></g>)}
        {ids.map(id => <path key={id} d={courbe(T => 1000 * M.psat(id, T))} fill="none" stroke={M.CORPS[id].couleur} strokeWidth="3" strokeLinecap="round"/>)}
        {somme && <path d={courbe(T => 1000 * (M.psat('eau', T) + M.psat(somme, T)))} fill="none" stroke={INK} strokeWidth="3" strokeDasharray="2 0"/>}
      </svg>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 14px', fontSize: carte ? 12.5 : 13.5, color: KIT.txt, margin: '4px 6px 0', justifyContent: 'center' }}>
        {ids.map(id => <span key={id}><span style={{ display: 'inline-block', width: 18, height: 3, background: M.CORPS[id].couleur, verticalAlign: 'middle', marginRight: 4 }}/>P* {M.CORPS[id].nom}</span>)}
        {somme && <span><span style={{ display: 'inline-block', width: 18, height: 3, background: INK, verticalAlign: 'middle', marginRight: 4 }}/>P*(eau) + P*({M.CORPS[somme].nom})</span>}
      </div>
    </div>);
}

// ---------- diagramme isobare à miscibilité nulle ----------
// point : { z, T } fraction molaire globale de l'organique et température ; noms : afficher les domaines
export function Diagramme({ org = 'toluene', P = M.P0, point = null, carte = false, etroit = false, noms = true, titre }) {
  const W = carte ? 300 : 520, H = carte ? 230 : 320, x0 = carte ? 40 : 58, x1 = W - 16, y0 = H - (carte ? 34 : 44), y1 = 24;
  const s = (carte ? 12 : 13) * (etroit && !carte ? 1.3 : 1);
  const d = M.diagramme(org, P), Tmin = Math.floor((d.H.T - 25) / 10) * 10, Tmax = Math.ceil((Math.max(d.Te, d.To) + 5) / 10) * 10;
  const gx = z => x0 + (x1 - x0) * z, gy = T => y0 - (y0 - y1) * (T - Tmin) / (Tmax - Tmin);
  const trace = pts => pts.map((p, i) => `${i ? 'L' : 'M'} ${gx(p.y).toFixed(1)} ${gy(p.T).toFixed(1)}`).join(' ');
  const nomOrg = M.CORPS[org].nom;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox={etroit && !carte ? `0 -40 ${W} ${H + 40}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 500 }} role="img" aria-label={`Diagramme isobare eau – ${nomOrg} sous ${nb(P * 1000)} mbar, liquides non miscibles : palier à ${nb(d.H.T)} °C, où la vapeur contient une fraction molaire ${nb(d.H.y, 2)} de ${nomOrg} ; l’eau pure bout à ${nb(d.Te)} °C, le ${nomOrg} à ${nb(d.To)} °C.`}>
        <path d={`M ${gx(0)} ${gy(d.H.T)} L ${gx(1)} ${gy(d.H.T)} L ${gx(1)} ${gy(Tmin)} L ${gx(0)} ${gy(Tmin)} Z`} fill="#eff6ff"/>
        <path d={`${trace(d.gauche)} L ${gx(0)} ${gy(Tmax)} L ${gx(1)} ${gy(Tmax)} L ${trace([...d.droite].reverse()).slice(1)} Z`} fill="#fff7ed" opacity=".8"/>
        {[0, 0.25, 0.5, 0.75, 1].map(z => <Tx key={z} x={gx(z)} y={y0 + 17} s={s} w={600} c={GRIS}>{nb(z, z % 0.5 ? 2 : 1)}</Tx>)}
        {Array.from({ length: (Tmax - Tmin) / 10 + 1 }, (_, i) => Tmin + 10 * i).filter((T, i) => !carte || i % 2 === 0).map(T => <g key={T}><line x1={x0} x2={x1} y1={gy(T)} y2={gy(T)} stroke="#f1f5f9"/><Tx x={x0 - 6} y={gy(T) + 4.5} a="end" s={s} w={600} c={GRIS}>{T}</Tx></g>)}
        <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 6} stroke={GRIS} strokeWidth="1.6"/><line x1={x1} x2={x1} y1={y0} y2={y1 - 6} stroke={GRIS} strokeWidth="1.6"/>
        <Tx x={x0 + 4} y={y1 - 10} a="start" s={s} w={600} c={GRIS}>T (°C)</Tx>
        <Tx x={x1} y={H - 6} a="end" s={s} w={600} c={GRIS}>{carte ? `x(${nomOrg})` : `fraction molaire du ${nomOrg}`}</Tx>
        <path d={trace(d.gauche)} fill="none" stroke={EAU} strokeWidth="3"/>
        <path d={trace(d.droite)} fill="none" stroke={M.CORPS[org].couleur} strokeWidth="3"/>
        <line x1={gx(0)} x2={gx(1)} y1={gy(d.H.T)} y2={gy(d.H.T)} stroke={INK} strokeWidth="2.6"/>
        <circle cx={gx(d.H.y)} cy={gy(d.H.T)} r="5.5" fill={INK}/>
        <Tx x={gx(d.H.y)} y={gy(d.H.T) + 20} s={s} c={INK}>H</Tx>
        {noms && <g>
          <Tx x={gx(0.5)} y={gy(Tmax) + 22} s={s} c="#9a3412">vapeur</Tx>
          <Tx x={gx(0.5)} y={gy((Tmin + d.H.T) / 2) + 5} s={s} c="#1d4ed8">{carte ? 'eau (l) + org. (l)' : `eau liquide + ${nomOrg} liquide`}</Tx>
          {!carte && <Tx x={gx(d.H.y * 0.42)} y={gy(d.H.T + (d.Te - d.H.T) * 0.35) + 4} s={s - 1} c={EAU}>V + eau (l)</Tx>}
          {!carte && <Tx x={gx(d.H.y + (1 - d.H.y) * 0.62)} y={gy(d.H.T + (d.To - d.H.T) * 0.3) + 4} s={s - 1} c={M.CORPS[org].couleur}>{`V + ${nomOrg} (l)`}</Tx>}
        </g>}
        <Tx x={gx(0) + 6} y={gy(d.Te) - 6} a="start" s={s} c={EAU}>{`${nb(d.Te)} °C`}</Tx>
        <Tx x={gx(1) - 6} y={gy(d.To) - 6} a="end" s={s} c={M.CORPS[org].couleur}>{`${nb(d.To)} °C`}</Tx>
        {point && <g><circle cx={gx(point.z)} cy={gy(point.T)} r="7" fill={ORANGE} stroke="#fff" strokeWidth="2"/></g>}
      </svg>
    </div>);
}

// ---------- montage de distillation ----------
const MAN = { cx: 452, cy: 92, r: 48 };
const angP = P => -220 + 260 * (P - 50) / (1050 - 50);          // aiguille : 50 mbar à −220°, 1050 mbar à +40°
// sim : résultat de M.distiller ; t : instant (s) ; P (mbar) ; onP : réglage de la pression (exploration) ; chauffe : chauffage en marche
export function Montage({ sim, t, org, P = 1013, onP = null, chauffe = true, ta = 0, invite = false, etroit = false, titre }) {
  const im = M.imageA(sim, t), f = etroit ? 1.3 : 1, bout = chauffe && !im.vide && t > 0 && t < sim.tFin;
  const cO = M.CORPS[org], dense = cO.rho > 1;
  const vE = im.me / M.CORPS.eau.rho, vO = im.mo / cO.rho, vT = vE + vO;
  // ballon : cercle (cx 120, cy 250, r 62) ; hauteur du liquide proportionnelle au volume (100 mL ≈ moitié)
  const B = { cx: 120, cy: 252, r: 62 }, hLiq = Math.min(1.7 * B.r, (vT / 100) * 1.6 * B.r);
  const yHaut = B.cy + B.r - hLiq, yInter = B.cy + B.r - hLiq * (dense ? vO / Math.max(vT, 1e-9) : vE / Math.max(vT, 1e-9));
  const couleurBas = dense ? cO.couleur : EAU, couleurHaut = dense ? EAU : cO.couleur;
  // éprouvette : 0 à 100 mL
  const E = { x: 330, y0: 382, h: 116, w: 34 }, yV = v => E.y0 - E.h * Math.min(v, 100) / 100;
  const dE = im.de / M.CORPS.eau.rho, dO = im.dO / cO.rho, dBas = dense ? dO : dE, dHaut = dense ? dE : dO;
  const bulles = bout ? Array.from({ length: 14 }, (_, i) => { const ph = (ta * 1.4 + rnd0(i + 3)) % 1; return <circle key={i} cx={B.cx - 40 + 80 * rnd0(i + 9)} cy={B.cy + B.r - 6 - ph * Math.max(4, hLiq - 8)} r={2 + 1.5 * rnd0(i)} fill="#fff" stroke="#93c5fd" strokeWidth=".9"/>; }) : null;
  const gouttes = bout ? Array.from({ length: 3 }, (_, i) => { const ph = (ta * 1.1 + i / 3) % 1; return <circle key={i} cx={E.x + E.w / 2} cy={E.y0 - E.h + 6 + ph * (yV(dE + dO) - E.y0 + E.h - 6)} r="3" fill={i % 3 === 0 ? cO.couleur : EAU} opacity=".9"/>; }) : null;
  const regler = ev => { const { X, Y } = coordSvg(ev.currentTarget.ownerSVGElement, ev); let a = Math.atan2(Y - MAN.cy, X - MAN.cx) * 180 / Math.PI; if (a > 60) a -= 360; const Pn = 50 + (a + 220) / 260 * 1000; onP(Math.max(70, Math.min(1013, Math.round(Pn / 10) * 10))); };
  const a = angP(P) * Math.PI / 180;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 48px' }}>{titre}</div>}
      <svg viewBox={etroit ? '0 -40 520 450' : '0 0 520 410'} style={{ ...cadre, maxWidth: 500, userSelect: 'none' }} role="img"
        aria-label={`Montage de distillation sous ${nb(P)} mbar : ballon contenant ${nb(im.me)} g d’eau et ${nb(im.mo)} g de ${cO.nom}, ${bout ? `ébullition à ${nb(im.T)} °C` : 'pas d’ébullition'} ; éprouvette : ${nb(dE)} mL d’eau et ${nb(dO)} mL de ${cO.nom} recueillis.`}>
        <defs><radialGradient id="vap-chauffe" cx=".5" cy=".3" r=".8"><stop offset="0" stopColor={chauffe ? '#fca5a5' : '#e2e8f0'}/><stop offset="1" stopColor={chauffe ? '#b91c1c' : '#94a3b8'}/></radialGradient>
          <clipPath id="vap-ballon"><circle cx={B.cx} cy={B.cy} r={B.r - 2}/></clipPath></defs>
        {/* chauffe-ballon */}
        <path d={`M ${B.cx - 76} ${B.cy + 10} Q ${B.cx - 76} ${B.cy + 88} ${B.cx} ${B.cy + 88} Q ${B.cx + 76} ${B.cy + 88} ${B.cx + 76} ${B.cy + 10}`} fill="url(#vap-chauffe)" stroke="#7f1d1d" strokeWidth="1.5"/>
        <Tx x={B.cx} y={B.cy + 112} s={13 * f} c={chauffe ? '#b91c1c' : GRIS} w={600}>{chauffe ? 'chauffage' : 'chauffage arrêté'}</Tx>
        {/* ballon et liquides */}
        <circle cx={B.cx} cy={B.cy} r={B.r} fill="#fff"/>
        <g clipPath="url(#vap-ballon)">
          <rect x={B.cx - B.r} y={yInter} width={2 * B.r} height={B.cy + B.r - yInter} fill={couleurBas} opacity=".55"/>
          <rect x={B.cx - B.r} y={yHaut} width={2 * B.r} height={Math.max(0, yInter - yHaut)} fill={couleurHaut} opacity=".4"/>
          {bulles}
        </g>
        <circle cx={B.cx} cy={B.cy} r={B.r} fill="none" stroke={VERRE} strokeWidth="2.4"/>
        <rect x={B.cx - 12} y={B.cy - B.r - 52} width="24" height="56" fill="#fff" stroke={VERRE} strokeWidth="2.2"/>
        {/* tête et thermomètre */}
        <path d={`M ${B.cx - 12} ${B.cy - B.r - 52} L ${B.cx - 12} 120 L ${B.cx + 12} 120 L ${B.cx + 12} ${B.cy - B.r - 52}`} fill="#fff" stroke={VERRE} strokeWidth="2.2"/>
        <line x1={B.cx} x2={B.cx} y1={60} y2={136} stroke={VERRE} strokeWidth="4"/><circle cx={B.cx} cy={138} r="5" fill={ROUGE}/>
        <rect x={B.cx - 50} y={30} width="100" height="30" rx="7" fill="#0f172a"/>
        <text x={B.cx} y={51} textAnchor="middle" fontSize={17} fontWeight="800" fill="#4ade80" fontFamily="monospace">{bout ? `${nb(im.T, 1)} °C` : '— °C'}</text>
        {/* réfrigérant incliné */}
        <path d={`M ${B.cx + 12} 128 L 300 240`} stroke={VERRE} strokeWidth="11" strokeLinecap="round"/>
        <path d={`M ${B.cx + 12} 128 L 300 240`} stroke="#e0f2fe" strokeWidth="7" strokeLinecap="round"/>
        <path d={`M 160 156 L 280 233`} stroke="#7dd3fc" strokeWidth="18" strokeLinecap="round" opacity=".55"/>
        <Tx x={238} y={176} s={12.5 * f} c={EAU} w={600}>réfrigérant</Tx>
        <path d={`M 300 240 Q ${E.x + E.w / 2} 244 ${E.x + E.w / 2} ${E.y0 - E.h + 4}`} fill="none" stroke={VERRE} strokeWidth="5"/>
        {/* éprouvette graduée */}
        <rect x={E.x} y={E.y0 - E.h} width={E.w} height={E.h} rx="4" fill="#fff" stroke={VERRE} strokeWidth="2.2"/>
        <rect x={E.x + 2} y={yV(dBas)} width={E.w - 4} height={E.y0 - yV(dBas)} fill={dense ? cO.couleur : EAU} opacity=".5"/>
        <rect x={E.x + 2} y={yV(dBas + dHaut)} width={E.w - 4} height={yV(dBas) - yV(dBas + dHaut)} fill={dense ? EAU : cO.couleur} opacity=".45"/>
        {[0, 50, 100].map(v => <g key={v}><line x1={E.x + E.w} x2={E.x + E.w + 7} y1={yV(v)} y2={yV(v)} stroke={GRIS}/><Tx x={E.x + E.w + 10} y={yV(v) + 4} a="start" s={11.5 * f} w={600} c={GRIS}>{v}</Tx></g>)}
        <Tx x={E.x + E.w / 2} y={E.y0 + 20} s={12.5 * f} w={600} c={GRIS}>distillat (mL)</Tx>
        {gouttes}
        {/* vide : manomètre et pompe */}
        <path d={`M ${E.x + E.w} ${E.y0 - E.h + 30} L ${MAN.cx} ${E.y0 - E.h + 30} M ${MAN.cx} ${MAN.cy + MAN.r} L ${MAN.cx} 300`} fill="none" stroke="#334155" strokeWidth="4" strokeDasharray={P >= 1013 ? '6 5' : undefined}/>
        <rect x={MAN.cx - 52} y={300} width="104" height="40" rx="8" fill="#334155"/>
        <Tx x={MAN.cx} y={325} s={13 * f} c="#fff" h={false}>pompe à vide</Tx>
        
        <circle cx={MAN.cx} cy={MAN.cy} r={MAN.r} fill="#fff" stroke="#334155" strokeWidth="3"/>
        {[100, 300, 500, 700, 1000].map(v => { const b = angP(v) * Math.PI / 180; return <g key={v}><line x1={MAN.cx + (MAN.r - 10) * Math.cos(b)} y1={MAN.cy + (MAN.r - 10) * Math.sin(b)} x2={MAN.cx + MAN.r * Math.cos(b)} y2={MAN.cy + MAN.r * Math.sin(b)} stroke={GRIS} strokeWidth="1.6"/>
          {(v === 100 || v === 500 || v === 1000) && <Tx x={MAN.cx + (MAN.r + 14) * Math.cos(b)} y={MAN.cy + (MAN.r + 14) * Math.sin(b) + 4} s={11 * f} w={600} c={GRIS}>{v}</Tx>}</g>; })}
        <line x1={MAN.cx} y1={MAN.cy} x2={MAN.cx + (MAN.r - 8) * Math.cos(a)} y2={MAN.cy + (MAN.r - 8) * Math.sin(a)} stroke={ROUGE} strokeWidth="3.5" strokeLinecap="round"/>
        <circle cx={MAN.cx} cy={MAN.cy} r="5" fill={ROUGE}/>
        <Tx x={MAN.cx} y={MAN.cy + MAN.r + 18} s={13.5 * f} c={ROUGE}>{`${nb(P)} mbar`}</Tx>
        {onP && <g role="slider" tabIndex={0} aria-label="Pression dans le montage" aria-valuemin={70} aria-valuemax={1013} aria-valuenow={P} aria-valuetext={`${P} millibars`} className="vap-poignee"
          onKeyDown={ev => { const dd = ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? 10 : ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' ? -10 : 0; if (dd) { ev.preventDefault(); onP(Math.max(70, Math.min(1013, P + dd))); } }}
          onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); regler(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) regler(ev); }}>
          <circle cx={MAN.cx} cy={MAN.cy} r={MAN.r + 14} fill="transparent"/>
          {invite && <circle className="vap-pulse" cx={MAN.cx + (MAN.r - 8) * Math.cos(a)} cy={MAN.cy + (MAN.r - 8) * Math.sin(a)} r="14" fill="none" stroke={ORANGE} strokeWidth="3"/>}
          <circle className="vap-anneau" cx={MAN.cx + (MAN.r - 8) * Math.cos(a)} cy={MAN.cy + (MAN.r - 8) * Math.sin(a)} r="8" fill={ORANGE} stroke="#fff" strokeWidth="2"/>
          <Tx x={MAN.cx - MAN.r - 22} y={MAN.cy - MAN.r + 4} a="end" s={12 * f} c="#c2410c">tourner l’aiguille →</Tx>
        </g>}
        <Tx x={10} y={B.cy + 132} a="start" s={12.5 * f} c={GRIS} w={600}>{`ballon : ${nb(im.me)} g d’eau, ${nb(im.mo)} g de ${cO.nom}`}</Tx>
      </svg>
    </div>);
}
export const LegendeMontage = ({ org }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 14px', fontSize: 13.5, color: KIT.txt, margin: '4px 6px 0', justifyContent: 'center' }}>
    <span><span style={{ display: 'inline-block', width: 12, height: 12, background: EAU, opacity: .6, verticalAlign: 'middle', marginRight: 4 }}/>eau</span>
    <span><span style={{ display: 'inline-block', width: 12, height: 12, background: M.CORPS[org].couleur, opacity: .6, verticalAlign: 'middle', marginRight: 4 }}/>{M.CORPS[org].nom} (densité {nb(M.CORPS[org].rho, 2)})</span>
  </div>);

// ---------- T(t) pendant la distillation ----------
export function GrapheT({ sim, t, etroit = false }) {
  const W = 520, H = 220, x0 = 58, x1 = W - 14, y0 = H - 38, y1 = 22, f = etroit ? 1.3 : 1;
  const Ts = sim.images.map(i => i.T).filter(Number.isFinite), Tmin = Math.floor((Math.min(...Ts) - 10) / 10) * 10, Tmax = Math.ceil((Math.max(...Ts) + 8) / 10) * 10;
  const tm = Math.max(10, sim.tFin), gx = u => x0 + (x1 - x0) * u / tm, gy = T => y0 - (y0 - y1) * (T - Tmin) / (Tmax - Tmin);
  const pts = sim.images.filter(i => i.t <= t && Number.isFinite(i.T));
  return (
    <svg viewBox={etroit ? `0 -40 ${W} ${H + 40}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: 500 }} role="img" aria-label={`Température en tête de colonne en fonction du temps : palier tant que les deux liquides sont dans le ballon, puis montée quand l’un est épuisé.`}>
      {Array.from({ length: (Tmax - Tmin) / 10 + 1 }, (_, i) => Tmin + 10 * i).map(T => <g key={T}><line x1={x0} x2={x1} y1={gy(T)} y2={gy(T)} stroke="#f1f5f9"/><Tx x={x0 - 6} y={gy(T) + 4.5} a="end" s={12.5 * f} w={600} c={GRIS}>{T}</Tx></g>)}
      <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 6} stroke={GRIS} strokeWidth="1.6"/>
      <Tx x={x0 + 4} y={y1 - (etroit ? 22 : 8)} a="start" s={12.5 * f} w={600} c={GRIS}>T en tête (°C)</Tx>
      <Tx x={x1} y={H - 6} a="end" s={12.5 * f} w={600} c={GRIS}>temps de distillation</Tx>
      <path d={pts.map((p, i) => `${i ? 'L' : 'M'} ${gx(p.t).toFixed(1)} ${gy(p.T).toFixed(1)}`).join(' ')} fill="none" stroke={ORANGE} strokeWidth="3"/>
    </svg>);
}

// ---------- cartes ----------
export function SvgTebP() {
  const W = 300, H = 214, x0 = 44, x1 = 280, y0 = 168, y1 = 22, gx = P => x0 + (x1 - x0) * P / 1013, gy = T => y0 - (y0 - y1) * (T - 20) / 90;
  const c = Array.from({ length: 60 }, (_, i) => { const P = 70 + (1013 - 70) * i / 59; return `${i ? 'L' : 'M'} ${gx(P).toFixed(1)} ${gy(M.teb('eau', P / 1000)).toFixed(1)}`; }).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Température d’ébullition de l’eau en fonction de la pression : 100 °C sous 1 013 mbar, environ 46 °C sous 100 mbar.">
      <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.5"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 6} stroke={GRIS} strokeWidth="1.5"/>
      <Tx x={x0 + 4} y={y1 - 8} a="start" s={12.5} w={600} c={GRIS}>T éb. de l’eau (°C)</Tx>
      <Tx x={x1} y={H - 6} a="end" s={12.5} w={600} c={GRIS}>P (mbar)</Tx>
      {[40, 70, 100].map(T => <Tx key={T} x={x0 - 5} y={gy(T) + 4} a="end" s={12} w={600} c={GRIS}>{T}</Tx>)}
      {[100, 500, 1013].map(P => <Tx key={P} x={gx(P)} y={y0 + 16} a={P === 1013 ? 'end' : 'middle'} s={12} w={600} c={GRIS}>{P === 1013 ? '1 013' : P}</Tx>)}
      <path d={c} fill="none" stroke={EAU} strokeWidth="3"/>
      <circle cx={gx(100)} cy={gy(M.teb('eau', 0.1))} r="5" fill={ORANGE}/>
      <Tx x={gx(100) + 8} y={gy(M.teb('eau', 0.1)) + 18} a="start" s={12.5} c={ORANGE}>pression réduite : bout plus bas</Tx>
    </svg>);
}
export function SvgDistillat() {
  return (
    <svg viewBox="0 0 300 96" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Rapport des masses dans le distillat : m(org) divisée par m(eau) égale P*(org) fois M(org) divisé par P*(eau) fois M(eau).">
      <FormuleSvg x={150} y={36} s={15} parts={[{ h: 'n(org)', b: 'n(eau)' }, ' = ', { h: 'P*(org)', b: 'P*(eau)' }]}/>
      <FormuleSvg x={150} y={82} s={15} parts={[{ h: 'm(org)', b: 'm(eau)' }, ' = ', { h: 'P*(org) × M(org)', b: 'P*(eau) × M(eau)' }]}/>
    </svg>);
}
