import { useState } from "react";
import { interpreterCode, adresseSeance } from "./interpreterCode";
import { ACCENT, TEXTE, TEXTE2, BORDURE } from "./theme";

// Champ « Un code » : l'élève tape le code de l'exercice (écrit à côté de son titre ou donné par le professeur) et arrive directement sur l'exercice.
export function SaisieCode({ onCode, simulations, compact, sombre, court }) {
  const [v, setV] = useState('');
  const [erreur, setErreur] = useState('');
  const valider = e => {
    e.preventDefault();
    const r = interpreterCode(v, simulations);
    if (r.erreur) { setErreur(r.erreur); return; }
    setErreur(''); setV('');
    if (r.seance) { adresseSeance(r.seance); onCode(352, null); return; }
    onCode(r.sim, r.ex);
  };
  return (
    <form onSubmit={valider} style={{ display: 'flex', flexDirection: 'column', gap: 6, textAlign: 'left' }}>
      <label style={{ fontSize: compact ? 14 : (court ? 19 : sombre ? 22 : 15), fontWeight: 800, color: sombre ? '#ffffff' : TEXTE, fontFamily: sombre ? "'Outfit', sans-serif" : 'inherit' }} htmlFor="champ-code">Ouvrir avec un code</label>
      <div style={{ display: 'flex', gap: 8 }}>
        <input id="champ-code" value={v} onChange={e => { setV(e.target.value); setErreur(''); }} placeholder="123 456 ou SIM132" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false}
          style={{ flex: 1, minWidth: 0, fontSize: 16, padding: '8px 10px', borderRadius: sombre ? 14 : 8, border: sombre ? 'none' : `2px solid ${BORDURE}`, fontFamily: 'inherit', color: TEXTE }} />
        <button type="submit" style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: sombre ? '#f5a31a' : ACCENT, color: sombre ? '#3a2500' : 'white', fontWeight: 800, fontSize: 15, cursor: 'pointer', fontFamily: 'inherit' }}>Ouvrir</button>
      </div>
      {erreur && <div role="alert" style={{ fontSize: 13, color: sombre ? '#ffd9d9' : '#b91c1c', fontWeight: 700 }}>{erreur}</div>}
      {!erreur && !compact && <div style={{ fontSize: 12.5, color: sombre ? '#d3e3f6' : TEXTE2 }}>Au tableau, sur une fiche ou dans un devoir : 6 chiffres pour une séance en direct, lettres et numéro pour une simulation ou un exercice.</div>}
    </form>
  );
}
