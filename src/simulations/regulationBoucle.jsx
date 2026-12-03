// Schéma d'une boucle de régulation (fermée, par rétroaction), commun aux simulations de régulation de la Terminale STL.
// Chaîne directe de haut en bas : comparateur → régulateur → actionneur → procédé ; la mesure revient par le capteur.
// Les noms des signaux sont des paramètres : le schéma sert pour le château d'eau comme pour le bain chauffé.
// Viewbox 380 de large, textes de 12 à 14 : ≥ 10 px rendus sur téléphone.

const ENCRE = '#0f172a', GRIS = '#475569', VERT = '#15803d', BLEU = '#0b4f94', ORANGE = '#c2410c', ROUGE = '#b91c1c', VIOLET = '#6d28d9', FOCUS = '#f59e0b';

const NOMS_PAR_DEFAUT = {
  consigne: 'consigne', ecart: 'écart', commande: 'commande Y', commande2: '(en %)',
  reglante: 'grandeur réglante', reglante2: '',
  reglee: 'grandeur réglée', reglee2: '',
  mesure: 'mesure', mesure2: '',
  perturbation: 'perturbation', perturbation2: '',
  regulateur: 'Régulateur', regulateur2: '(P, PI ou TOR)',
  actionneur: 'Actionneur', actionneur2: '',
  procede: 'Procédé', procede2: '',
  capteur: 'Capteur', capteur2: '',
};

const cadreFocus = actif => (actif ? { stroke: FOCUS, strokeWidth: 3.5, strokeDasharray: '6 4', fill: 'none' } : null);
const CX = 190, LB = 140;
function Boite({ focus, y, titre, sous, c }) {
  return (
    <g>
      {focus && <rect x={CX - LB / 2 - 5} y={y - 5} width={LB + 10} height="50" rx="10" {...cadreFocus(true)}/>}
      <rect x={CX - LB / 2} y={y} width={LB} height="40" rx="8" fill="white" stroke={c} strokeWidth="2.6"/>
      <text x={CX} y={sous ? y + 17 : y + 25} textAnchor="middle" fontSize="14" fontWeight="800" fill={c}>{titre}</text>
      {sous && <text x={CX} y={y + 33} textAnchor="middle" fontSize="12.5" fill={GRIS}>{sous}</text>}
    </g>
  );
}
const Fleche = ({ x, ya, yb, c = ENCRE }) => <g><line x1={x} y1={ya} x2={x} y2={yb - 6} stroke={c} strokeWidth="2.4" strokeLinecap="round"/><polygon points={`${x},${yb} ${x - 6},${yb - 11} ${x + 6},${yb - 11}`} fill={c}/></g>;
const Lib = ({ x, y, t, c = ENCRE, a = 'start', w = 700 }) => (t ? <text x={x} y={y} fontSize="13" fontWeight={w} fill={c} textAnchor={a}>{t}</text> : null);

// focus : liste d'éléments à entourer en orange parmi consigne, comparateur, regulateur, actionneur, procede, capteur, perturbation
export default function BoucleRegulation({ noms = {}, focus = [], masquer = [], aria }) {
  const n = { ...NOMS_PAR_DEFAUT, ...noms };
  const f = id => focus.includes(id);
  const cache = id => masquer.includes(id);                // « masquer » : noms de grandeurs à ne pas afficher (étapes où l'élève doit les trouver)
  const cx = CX, x1 = cx + LB / 2;
  const cadre = id => cadreFocus(f(id));
  const yCmp = 70, yReg = 112, yAct = 204, yPro = 296, yJ = 366;
  return (
    <svg viewBox="0 0 380 424" role="img" aria-label={aria || 'Boucle de régulation : la consigne et la mesure sont comparées, l’écart est traité par le régulateur qui commande l’actionneur ; l’actionneur agit sur le procédé, soumis à une perturbation ; un capteur mesure la grandeur réglée et renvoie la mesure au comparateur.'}
      style={{ width: '100%', maxWidth: 380, height: 'auto', display: 'block', margin: '0 auto' }}>
      {/* consigne */}
      <Fleche x={cx} ya={22} yb={yCmp - 16} c={VERT}/>
      <Lib x={cx - 12} y={38} t={n.consigne} c={VERT} a="end"/>
      {f('consigne') && <rect x={cx - 92} y={22} width="100" height="22" rx="6" {...cadre('consigne')}/>}
      {/* comparateur */}
      {f('comparateur') && <circle cx={cx} cy={yCmp} r="23" {...cadre('comparateur')}/>}
      <circle cx={cx} cy={yCmp} r="16" fill="white" stroke={ENCRE} strokeWidth="2.6"/>
      <line x1={cx - 11} y1={yCmp - 11} x2={cx + 11} y2={yCmp + 11} stroke={ENCRE} strokeWidth="1.6"/><line x1={cx - 11} y1={yCmp + 11} x2={cx + 11} y2={yCmp - 11} stroke={ENCRE} strokeWidth="1.6"/>
      <text x={cx + 22} y={yCmp - 20} fontSize="15" fontWeight="800" fill={VERT}>+</text>
      <text x={cx - 31} y={yCmp - 7} fontSize="17" fontWeight="800" fill={GRIS}>−</text>
      {/* écart */}
      <Fleche x={cx} ya={yCmp + 16} yb={yReg}/>
      <Lib x={cx + 12} y={yReg - 12} t={n.ecart} c={ENCRE}/>
      {/* régulateur → actionneur */}
      <Boite focus={f('regulateur')} y={yReg} titre={n.regulateur} sous={n.regulateur2} c={VIOLET}/>
      <Fleche x={cx} ya={yReg + 40} yb={yAct}/>
      <Lib x={cx + 12} y={yReg + 60} t={n.commande} c={VIOLET}/>
      <Lib x={cx + 12} y={yReg + 76} t={n.commande2} c={VIOLET} w={400}/>
      <Boite focus={f('actionneur')} y={yAct} titre={n.actionneur} sous={n.actionneur2} c={ORANGE}/>
      {/* actionneur → procédé */}
      <Fleche x={cx} ya={yAct + 40} yb={yPro}/>
      {!cache('reglante') && <><Lib x={cx + 12} y={yAct + 60} t={n.reglante} c={ORANGE}/><Lib x={cx + 12} y={yAct + 76} t={n.reglante2} c={ORANGE} w={400}/></>}
      <Boite focus={f('procede')} y={yPro} titre={n.procede} sous={n.procede2} c={BLEU}/>
      {/* perturbation */}
      {!cache('perturbation') && <>
        {f('perturbation') && <rect x={268} y={yPro - 20} width="108" height="52" rx="8" {...cadre('perturbation')}/>}
        <line x1="372" y1={yPro + 20} x2={x1 + 8} y2={yPro + 20} stroke={ROUGE} strokeWidth="2.4" strokeLinecap="round"/>
        <polygon points={`${x1 + 2},${yPro + 20} ${x1 + 13},${yPro + 14} ${x1 + 13},${yPro + 26}`} fill={ROUGE}/>
        <Lib x={322} y={yPro - 4} t={n.perturbation} c={ROUGE} a="middle"/>
        <Lib x={322} y={yPro + 12} t={n.perturbation2} c={ROUGE} a="middle" w={400}/>
      </>}
      {/* grandeur réglée : sortie de la boucle et départ du capteur */}
      <line x1={cx} y1={yPro + 40} x2={cx} y2={418} stroke={BLEU} strokeWidth="2.4" strokeLinecap="round"/>
      <polygon points={`${cx},424 ${cx - 6},413 ${cx + 6},413`} fill={BLEU}/>
      <circle cx={cx} cy={yJ} r="4.5" fill={BLEU}/>
      {!cache('reglee') && <><Lib x={cx + 12} y={yPro + 60} t={n.reglee} c={BLEU}/><Lib x={cx + 12} y={yPro + 76} t={n.reglee2} c={BLEU} w={400}/></>}
      {/* capteur et retour */}
      <line x1={cx} y1={yJ} x2={96} y2={yJ} stroke={GRIS} strokeWidth="2.4" strokeLinecap="round"/>
      <polygon points={`90,${yJ} 101,${yJ - 6} 101,${yJ + 6}`} fill={GRIS}/>
      {f('capteur') && <rect x={4} y={yJ - 25} width="88" height="50" rx="10" {...cadre('capteur')}/>}
      <rect x={9} y={yJ - 20} width="78" height="40" rx="8" fill="white" stroke={GRIS} strokeWidth="2.6"/>
      <text x="48" y={n.capteur2 ? yJ - 3 : yJ + 5} textAnchor="middle" fontSize="13.5" fontWeight="800" fill={GRIS}>{n.capteur}</text>
      {n.capteur2 && <text x="48" y={yJ + 13} textAnchor="middle" fontSize="12" fill={GRIS}>{n.capteur2}</text>}
      <polyline points={`48,${yJ - 20} 48,${yCmp} ${cx - 16},${yCmp}`} fill="none" stroke={GRIS} strokeWidth="2.4" strokeLinejoin="round"/>
      <polygon points={`${cx - 16},${yCmp} ${cx - 27},${yCmp - 6} ${cx - 27},${yCmp + 6}`} fill={GRIS}/>
      <Lib x={56} y={214} t={n.mesure} c={GRIS} a="start"/>
      <Lib x={56} y={230} t={n.mesure2} c={GRIS} a="start" w={400}/>
    </svg>
  );
}
