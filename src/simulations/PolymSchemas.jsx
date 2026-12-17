// Schémas des cartes « À retenir » de la simulation 439 « Choisir sa polymérisation » (viewBox 300 de large, texte ≥ 12,5).
const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c', VERT = '#16a34a', ROUGE = '#dc2626', VIOLET = '#7c3aed';
const Cadre = ({ h, label, children }) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '0 auto' }}>
    <rect x="1.5" y="1.5" width="297" height={h - 3} rx="12" fill="#f8fafc" stroke="#e2e8f0"/>{children}</svg>);
const Perle = ({ x, y, c, r = 6 }) => <circle cx={x} cy={y} r={r} fill={c} stroke="#fff" strokeWidth="1.4"/>;
const Lien = ({ x1, x2, y, c = VERT }) => <line x1={x1} x2={x2} y1={y} y2={y} stroke={c} strokeWidth="3.2"/>;
const Fl = ({ x1, x2, y }) => <g><line x1={x1} x2={x2 - 6} y1={y} y2={y} stroke={GRIS} strokeWidth="2.4"/><path d={`M${x2 - 8} ${y - 5} L${x2} ${y} L${x2 - 8} ${y + 5} Z`} fill={GRIS}/></g>;

// 1. Deux voies
export const SvgRetenirDeuxVoies = () => (
  <Cadre h={178} label="Polyaddition : des monomères à double liaison C=C s’enchaînent sans rien perdre. Polycondensation : des monomères à fonctions complémentaires se lient en éliminant une petite molécule, souvent de l’eau.">
    <text x="12" y="24" fontSize="13.5" fontWeight="700" fill={VERT}>polyaddition (en chaîne)</text>
    {[0, 1, 2].map(i => <Perle key={i} x={24 + i * 18} y={46} c={VERT}/>)}<Fl x1={84} x2={118} y={46}/>
    <Lien x1={130} x2={250} y={46}/>{[0, 1, 2, 3, 4, 5, 6].map(i => <Perle key={i} x={130 + i * 20} y={46} c={VERT}/>)}
    <text x="12" y="74" fontSize="12.5" fill={GRIS}>monomères à C=C ; rien n’est éliminé</text>
    <line x1="12" x2="288" y1="88" y2="88" stroke="#e2e8f0"/>
    <text x="12" y="108" fontSize="13.5" fontWeight="700" fill={VIOLET}>polycondensation (par étapes)</text>
    <Perle x={24} y={130} c={ROUGE}/><Perle x={44} y={130} c={BLEU}/><Fl x1={58} x2={92} y={130}/>
    <Lien x1={104} x2={124} y={130} c={VIOLET}/><Perle x={104} y={130} c={ROUGE}/><Perle x={124} y={130} c={BLEU}/>
    <text x="142" y="135" fontSize="13" fontWeight="700" fill={INK}>+ H₂O</text>
    <text x="12" y="160" fontSize="12.5" fill={GRIS}>fonctions qui réagissent ; une petite molécule part</text>
  </Cadre>);

// 2. Degré de polymérisation
export const SvgRetenirDP = () => (
  <Cadre h={172} label="Degré de polymérisation : nombre moyen de motifs par chaîne. Il vaut la masse molaire moyenne du polymère divisée par la masse molaire du motif.">
    {Array.from({ length: 9 }, (_, i) => <g key={i}><rect x={16 + i * 30} y={28} width="26" height="22" rx="5" fill={i % 2 ? '#bbf7d0' : '#dcfce7'} stroke={VERT}/></g>)}
    <text x="29" y="66" textAnchor="middle" fontSize="12.5" fill={VERT} fontWeight="700">motif</text>
    <path d="M16 76 H284" stroke={GRIS} strokeWidth="1.6"/><path d="M16 71 V81 M284 71 V81" stroke={GRIS} strokeWidth="1.6"/>
    <text x="150" y="96" textAnchor="middle" fontSize="12.5" fill={GRIS}>une chaîne : DP motifs en moyenne</text>
    <text x="104" y="136" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>DP =</text>
    <text x="164" y="126" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>M</text>
    <line x1="146" x2="182" y1="132" y2="132" stroke={INK} strokeWidth="1.6"/>
    <text x="164" y="150" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>M₀</text>
    <text x="150" y="166" textAnchor="middle" fontSize="12.5" fill={GRIS}>M : polymère ; M₀ : motif (g/mol)</text>
  </Cadre>);

// 3. Mécanisme radicalaire
export const SvgRetenirMecanisme = () => (
  <Cadre h={176} label="Polymérisation radicalaire en chaîne : amorçage (un initiateur forme un radical), propagation (le radical s’ajoute aux monomères un à un), terminaison (deux radicaux se combinent).">
    {[['amorçage', 34], ['propagation', 84], ['terminaison', 134]].map(([t, y], i) => <g key={t}>
      <text x="12" y={y} fontSize="13" fontWeight="700" fill={ORANGEF}>{t}</text>
      {i === 0 && <g><text x="122" y={y} fontSize="13" fill={INK}>R−R</text><Fl x1={158} x2={192} y={y - 4}/><text x="200" y={y} fontSize="13" fill={INK}>2 R•</text></g>}
      {i === 1 && <g><Lien x1={122} x2={174} y={y - 4}/>{[0, 1, 2].map(k => <Perle key={k} x={122 + k * 26} y={y - 4} c={VERT}/>)}<circle cx={180} cy={y - 10} r="3" fill={ORANGEF}/><text x="196" y={y} fontSize="13" fill={INK}>+</text><Perle x={218} y={y - 4} c={VERT}/><text x="234" y={y} fontSize="12.5" fill={GRIS}>un à un</text></g>}
      {i === 2 && <g><Lien x1={122} x2={146} y={y - 4}/><Perle x={122} y={y - 4} c={VERT}/><Perle x={146} y={y - 4} c={VERT}/><circle cx={154} cy={y - 10} r="3" fill={ORANGEF}/><text x="166" y={y} fontSize="13" fill={INK}>+</text><circle cx={184} cy={y - 10} r="3" fill={ORANGEF}/><Lien x1={192} x2={216} y={y - 4}/><Perle x={192} y={y - 4} c={VERT}/><Perle x={216} y={y - 4} c={VERT}/></g>}
    </g>)}
    <text x="150" y="164" textAnchor="middle" fontSize="12.5" fill={GRIS}>• : électron célibataire (radical)</text>
  </Cadre>);

// 4. Fonctions et liaisons
export const SvgRetenirFonctions = () => (
  <Cadre h={150} label="Polycondensation : un acide carboxylique et une amine forment une liaison amide ; un acide carboxylique et un alcool forment une liaison ester ; une molécule d’eau est éliminée.">
    {[['−COOH + H₂N−', '−CO−NH−', 'amide', 40], ['−COOH + HO−', '−CO−O−', 'ester', 92]].map(([a, b, n, y]) => <g key={n}>
      <text x="14" y={y} fontSize="14" fontWeight="700" fill={INK}>{a}</text><Fl x1={124} x2={152} y={y - 5}/>
      <text x="158" y={y} fontSize="14" fontWeight="700" fill={VIOLET}>{b}</text><text x="250" y={y} fontSize="13" fill={INK}>+ H₂O</text>
      <text x="158" y={y + 18} fontSize="12.5" fill={GRIS}>liaison {n}</text></g>)}
    <text x="150" y="138" textAnchor="middle" fontSize="12.5" fill={GRIS}>polyamide ou polyester</text>
  </Cadre>);

// 5. Nombre de fonctions et structure
export const SvgRetenirFonctionnalite = () => (
  <Cadre h={176} label="Avec deux fonctions par monomère, on obtient des chaînes linéaires (thermoplastique). Avec un monomère à trois fonctions, les chaînes se relient en réseau (thermodurcissable).">
    <text x="12" y="24" fontSize="13" fontWeight="700" fill={INK}>2 fonctions par monomère</text>
    <Lien x1={20} x2={270} y={44} c={VIOLET}/>{Array.from({ length: 11 }, (_, i) => <Perle key={i} x={20 + i * 25} y={44} c={i % 2 ? BLEU : ROUGE}/>)}
    <text x="12" y="70" fontSize="12.5" fill={GRIS}>chaîne linéaire : thermoplastique</text>
    <text x="12" y="96" fontSize="13" fontWeight="700" fill={INK}>avec un monomère à 3 fonctions</text>
    {[[30, 118], [70, 118], [110, 118], [150, 118], [70, 148], [150, 148], [190, 148], [190, 118], [230, 118], [230, 148]].map(([x, y], i, t) => <g key={i}>{i > 0 && i !== 4 && i !== 5 && <line x1={t[i - 1][0]} y1={t[i - 1][1]} x2={x} y2={y} stroke={VIOLET} strokeWidth="2.8"/>}</g>)}
    <line x1="70" y1="118" x2="70" y2="148" stroke={VIOLET} strokeWidth="2.8"/><line x1="70" y1="148" x2="150" y2="148" stroke={VIOLET} strokeWidth="2.8"/><line x1="150" y1="118" x2="150" y2="148" stroke={VIOLET} strokeWidth="2.8"/>
    {[[30, 118, ROUGE], [70, 118, BLEU], [110, 118, ROUGE], [150, 118, BLEU], [70, 148, ROUGE], [150, 148, ROUGE], [190, 148, BLEU], [190, 118, ROUGE], [230, 118, BLEU], [230, 148, ROUGE]].map(([x, y, c], i) => <Perle key={i} x={x} y={y} c={c}/>)}
    <text x="12" y="168" fontSize="12.5" fill={GRIS}>réseau : thermodurcissable</text>
  </Cadre>);

// 6. Choisir les monomères
export const SvgRetenirChoisir = () => {
  const L = [['C=C', 'polyaddition', 'PE, PVC, PS, PMMA, PTFE'], ['diacide + diamine', 'polyamide', 'linéaire'], ['diacide + diol', 'polyester', 'linéaire'], ['diacide + triol', 'polyester', 'réseau']];
  return (
    <Cadre h={176} label="Choisir les monomères : une double liaison C=C pour une polyaddition ; diacide et diamine pour un polyamide ; diacide et diol pour un polyester linéaire ; diacide et triol pour un réseau.">
      {L.map(([a, b, c], i) => <g key={a}>
        <rect x="10" y={12 + i * 40} width="280" height="34" rx="7" fill="#fff" stroke="#e2e8f0"/>
        <text x="18" y={34 + i * 40} fontSize="13" fontWeight="700" fill={i ? VIOLET : VERT}>{a}</text>
        <text x="152" y={34 + i * 40} fontSize="12.5" fontWeight="700" fill={INK}>{b}</text>
        <text x="284" y={34 + i * 40} textAnchor="end" fontSize="12.5" fill={GRIS}>{c}</text>
      </g>)}
    </Cadre>);
};
