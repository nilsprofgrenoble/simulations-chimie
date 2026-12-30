// Le téléphone de l'élève, dessiné (même allure que dans les essais guidés) : ce qu'il contient défile à l'intérieur.
export default function TelephoneDessine({ children, hauteur = 'min(700px, calc(100dvh - 150px))' }) {
  return (
    <div data-telephone-dessine style={{ width: 360, maxWidth: '100%', height: hauteur, minHeight: 440, boxSizing: 'border-box', border: '9px solid #0f172a', borderRadius: 38, overflow: 'hidden', background: '#0f172a', display: 'flex', flexDirection: 'column', margin: '0 auto', boxShadow: '0 14px 30px rgba(15,23,42,.25)' }}>
      <div aria-hidden="true" style={{ flex: 'none', height: 20, display: 'grid', placeItems: 'center' }}><span style={{ width: 78, height: 6, borderRadius: 4, background: '#334155' }}/></div>
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', background: '#fff', borderRadius: '6px 6px 26px 26px', padding: '4px 12px 20px', color: '#0f172a' }}>{children}</div>
    </div>);
}
