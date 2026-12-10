// Styles et couleurs partagés du cahier de projet (DemandeMateriel.jsx, CahierProjet.jsx)
import { KIT } from '../commun';

export const ACCENT = '#0b4f94', GRIS = '#475569', VERT = '#15803d', ROUGE = '#b91c1c';
export const champ = { padding: '8px 10px', fontSize: 15, borderRadius: 10, border: `1px solid ${KIT.bord}`, background: '#fff', boxSizing: 'border-box', maxWidth: '100%', fontFamily: 'inherit' };
export const carte = { background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 16, padding: '14px 16px' };
export const lien = { background: 'none', border: 0, padding: 0, color: ACCENT, fontWeight: 700, fontSize: 'inherit', fontFamily: 'inherit', cursor: 'pointer', textDecoration: 'underline' };
export const g = t => `«\u00a0${t}\u00a0»`;
