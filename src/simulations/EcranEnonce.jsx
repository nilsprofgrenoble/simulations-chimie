// ═══════════════════════════════════════════════════════════════════════════
//  Habillage des questions « en direct » SANS schéma (projection et aperçu) : une carte d'énoncé avec liseré,
//  et pour les questions numériques une « case réponse » qui montre où ira le nombre et l'unité attendue.
//  Sans cela, un énoncé de trois lignes flottait au milieu d'un grand écran blanc.
// ═══════════════════════════════════════════════════════════════════════════
const ACCENT = '#0b4f94';

export function CarteEnonce({ children, taille, droite = 0 }) {
  return (
    <div data-carte-enonce style={{ fontSize: taille, fontWeight: 800, lineHeight: 1.32, padding: 'clamp(14px, min(calc(3.4 * var(--pw, 1vw)), calc(3.6 * var(--ph, 1vh))), 52px) clamp(24px, calc(3.8 * var(--pw, 1vw)), 60px)', paddingRight: droite ? `calc(${droite} + clamp(24px, calc(3.8 * var(--pw, 1vw)), 60px))` : undefined, borderRadius: 28, borderLeft: `clamp(10px, calc(1.1 * var(--pw, 1vw)), 16px) solid ${ACCENT}`, background: 'linear-gradient(135deg, #eaf2fb 0%, #f8fafc 70%)', boxShadow: '0 6px 22px rgba(11,79,148,.10)' }}>
      {children}
    </div>);
}

export function CaseReponse({ unite, taille = 'clamp(24px, calc(3 * var(--pw, 1vw)), 42px)' }) {
  return (
    <div data-case-reponse style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px clamp(14px, calc(2 * var(--pw, 1vw)), 28px)', fontSize: taille }}>
      <span style={{ fontWeight: 800, color: '#475569' }}>Ta réponse :</span>
      <span aria-hidden="true" style={{ minWidth: '6.5em', padding: '0.18em 0.6em', textAlign: 'center', fontWeight: 900, color: '#94a3b8', border: '4px dashed #94a3b8', borderRadius: 20, background: '#fff', letterSpacing: '0.12em' }}>?</span>
      {unite && <b style={{ color: ACCENT, background: '#e0ecf8', padding: '0.1em 0.55em', borderRadius: 16 }}>{unite}</b>}
      <span style={{ flexBasis: '100%', fontSize: '0.56em', color: '#64748b', fontWeight: 600 }}>Écris ton nombre sur ton téléphone ou ton ordinateur.</span>
    </div>);
}
