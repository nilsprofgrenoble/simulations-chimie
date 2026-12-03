// Cartes « À retenir » et schéma neutre de la simulation 361 « La fiche de données de sécurité (FDS) ».
import { K, svgStyle } from "./schemaOutils";
import { RUBRIQUES, FAMILLES_RUB, courtRub, COUL_RUB as COUL } from "./fdsModele";
const ROUGE = '#b91c1c', VERT = '#15803d', BLEU = '#0369a1';
const COUL_RUB = COUL;

const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12.5} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;

// Les 16 rubriques, regroupées en cinq familles faciles à retenir
export function SvgFdsCarte({ surligne = 0 }) {
  let y = 40;
  const blocs = [1, 2, 3, 4, 5].map(f => {
    const lignes = RUBRIQUES.filter(r => r[3] === f), haut = y;
    const el = (<g key={f}>
      <rect x="14" y={haut - 12} width="272" height={20 + lignes.length * 17} rx="8" fill="#fff" stroke={COUL_RUB[f]} strokeWidth="2"/>
      {t(24, haut + 3, FAMILLES_RUB[f], { a: 'start', gras: true, size: 12.5, fill: COUL_RUB[f] })}
      {lignes.map((r, i) => <g key={r[0]}>{surligne === r[0] && <rect x="20" y={haut + 8 + i * 17 - 1} width="260" height="17" rx="4" fill="#fef3c7"/>}
        {t(30, haut + 21 + i * 17, r[0], { a: 'start', gras: true, size: 12.5, fill: COUL_RUB[f] })}{t(52, haut + 21 + i * 17, courtRub(r[0]), { a: 'start', size: 12.5 })}</g>)}
    </g>);
    y += 32 + lignes.length * 17; return el;
  });
  const h = y - 4;
  return cadre('La fiche de données de sécurité a 16 rubriques : 1 à 3 pour identifier le produit, 4 à 8 pour savoir quoi faire, 9 et 10 pour les propriétés, 11 à 13 pour les effets sur la santé, l’environnement et l’élimination, 14 à 16 pour le transport, les textes et les autres informations.', h,
    <g>{t(150, 24, 'la FDS : 16 rubriques', { gras: true })}{blocs}</g>);
}
// DL50 : plus elle est petite, plus le produit est toxique
export function SvgDl50Carte() {
  return cadre('DL50 : dose qui tue la moitié des animaux d’essai, en milligrammes de produit par kilogramme de masse de l’animal. Plus la DL50 est petite, plus le produit est toxique. Le produit A a une DL50 plus petite que le produit B : il est plus toxique.', 252,
    <g>{t(150, 24, 'DL50 : toxicité aiguë', { gras: true })}
      <rect x="14" y="36" width="272" height="52" rx="9" fill="#fff" stroke={K.clair} strokeWidth="1.5"/>
      {t(150, 56, 'dose qui tue 50 % des animaux', { size: 13, gras: true })}{t(150, 76, 'en mg de produit par kg de masse', { size: 12.5 })}
      <defs><linearGradient id="fds-gr" x1="0" x2="1"><stop offset="0" stopColor={ROUGE}/><stop offset="0.5" stopColor="#f59e0b"/><stop offset="1" stopColor={VERT}/></linearGradient></defs>
      <rect x="24" y="126" width="252" height="14" rx="7" fill="url(#fds-gr)"/>
      <circle cx="70" cy="133" r="12" fill="#fff" stroke={K.txt} strokeWidth="2"/>{t(70, 138, 'A', { gras: true, size: 14 })}
      <circle cx="226" cy="133" r="12" fill="#fff" stroke={K.txt} strokeWidth="2"/>{t(226, 138, 'B', { gras: true, size: 14 })}
      {t(24, 112, 'DL50 petite', { a: 'start', gras: true, fill: ROUGE })}{t(276, 112, 'DL50 grande', { a: 'end', gras: true, fill: VERT })}
      {t(24, 164, 'très toxique', { a: 'start', size: 13 })}{t(276, 164, 'peu toxique', { a: 'end', size: 13 })}
      {t(150, 196, 'À comparer pour la même voie', { size: 12.5 })}{t(150, 214, '(ingestion) et la même espèce.', { size: 12.5 })}
      {t(150, 236, 'CL50 : même idée, par inhalation', { size: 12.5, gras: true, fill: BLEU })}
    </g>);
}
// VLEP : limites pour l’air du poste de travail
export function SvgVlepCarte() {
  return cadre('VLEP : valeur limite d’exposition professionnelle, concentration à ne pas dépasser dans l’air du poste de travail. Une limite moyenne sur 8 heures et une limite court terme sur 15 minutes, plus haute. Chaque limite s’exprime en ppm et en mg par mètre cube : ce sont deux unités pour la même valeur.', 262,
    <g>{t(150, 24, 'VLEP : l’air du poste de travail', { gras: true })}
      <line x1="30" y1="150" x2="276" y2="150" stroke={K.txt} strokeWidth="2"/><line x1="30" y1="150" x2="30" y2="44" stroke={K.txt} strokeWidth="2"/>
      {t(14, 96, 'ppm', { size: 12, a: 'middle' })}{t(150, 170, 'temps', { size: 12.5 })}
      <rect x="40" y="96" width="230" height="54" fill="#dbeafe" stroke={BLEU} strokeWidth="1.5"/>{t(155, 128, 'moyenne sur 8 h', { gras: true, fill: BLEU, size: 13 })}
      <line x1="40" y1="96" x2="270" y2="96" stroke={BLEU} strokeWidth="2.5" strokeDasharray="6 4"/>{t(268, 90, 'VLEP 8 h', { a: 'end', size: 12.5, gras: true, fill: BLEU })}
      <rect x="196" y="56" width="26" height="40" fill="#fecaca" stroke={ROUGE} strokeWidth="1.5"/>
      <line x1="196" y1="56" x2="222" y2="56" stroke={ROUGE} strokeWidth="2.5"/>{t(192, 58, 'court terme', { a: 'end', size: 12.5, gras: true, fill: ROUGE })}{t(209, 70, '15 min', { size: 12 })}
      <rect x="14" y="184" width="272" height="64" rx="9" fill="#fff" stroke={K.clair} strokeWidth="1.5"/>
      {t(150, 206, 'même limite, deux unités :', { size: 13, gras: true })}{t(150, 228, 'ppm (volume) = mg/m³ (masse)', { size: 13 })}
    </g>);
}
// Schéma neutre des exercices : les 16 rubriques (sans valeur)
export function FdsSchema() { return <SvgFdsCarte/>; }
