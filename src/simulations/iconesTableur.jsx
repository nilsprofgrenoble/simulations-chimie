// Icônes de la barre de mise en forme du tableur (dessinées comme dans Google Sheets / Excel ; couleur = celle du texte du bouton)
const Svg = ({ children }) => <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{children}</svg>;
// Alignement : trois ou quatre traits de longueurs différentes
export const IcAlign = ({ k }) => <Svg>{{ g: <><path d="M3 4.5h14M3 8.5h8M3 12.5h14M3 16.5h8"/></>, c: <><path d="M3 4.5h14M6 8.5h8M3 12.5h14M6 16.5h8"/></>, d: <><path d="M3 4.5h14M9 8.5h8M3 12.5h14M9 16.5h8"/></> }[k]}</Svg>;
// Retour à la ligne : le texte revient en arrière
export const IcRetour = () => <Svg><path d="M3 4.5h14M3 9.5h11.5a2.5 2.5 0 0 1 0 5H11"/><path d="M12.5 12.5L10.5 14.5l2 2"/><path d="M3 14.5h4"/></Svg>;
// Fusionner : deux cellules qui se rejoignent (flèches vers le centre) ; séparer : flèches vers l'extérieur
export const IcFusion = ({ separer }) => <Svg><path d="M2.5 4.5v11M17.5 4.5v11M2.5 4.5h2.5M2.5 15.5h2.5M17.5 4.5H15M17.5 15.5H15"/>{separer ? <><path d="M7 10H4.5M13 10h2.5M6 8.5L4.5 10 6 11.5M14 8.5l1.5 1.5-1.5 1.5"/></> : <><path d="M4.5 10H8M15.5 10H12M6.5 8.5L8 10l-1.5 1.5M13.5 8.5L12 10l1.5 1.5"/></>}</Svg>;
// Bordures : une cellule à quadrillage pointillé (comme dans Excel / Google Sheets)
export const IcBordures = () => <Svg><rect x="3" y="3" width="14" height="14" rx="1"/><path d="M10 3v14M3 10h14" strokeDasharray="1.6 1.8" strokeWidth="1.3"/></Svg>;
// Couleur de remplissage : pot de peinture
export const IcRemplissage = ({ couleur }) => <svg width="20" height="22" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M4 9.5l5-5.5 6 6-5.5 5.5a1.5 1.5 0 0 1-2.1 0L4 11.6a1.5 1.5 0 0 1 0-2.1z"/><path d="M9 4L7.5 2.5"/><path d="M16.5 12.5c0 1.2-.9 2-.9 2.9a.9.9 0 0 0 1.8 0c0-.9-.9-1.7-.9-2.9z" fill="currentColor"/><rect x="2.5" y="17.5" width="15" height="3" rx="1" fill={couleur} stroke="#94a3b8" strokeWidth="1"/></svg>;
// Couleur du texte : A souligné d'un trait de la couleur choisie
export const IcTexte = ({ couleur }) => <svg width="20" height="22" viewBox="0 0 20 22" fill="none" aria-hidden="true" focusable="false"><path d="M5 15L10 3l5 12M6.8 11h6.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><rect x="3" y="17.5" width="14" height="3" rx="1" fill={couleur} stroke="#94a3b8" strokeWidth="1"/></svg>;
