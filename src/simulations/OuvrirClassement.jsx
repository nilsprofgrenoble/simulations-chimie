import { useState } from "react";
import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { ChampEtablissement } from "./ChampEtablissement";
import { etabCanonique, uaiDuNom } from "./etablissements";

// ═══════════════════════════════════════════════════════════════════════════
//  « OUVRIR LE CLASSEMENT » : bandeau affiché en haut du suivi d'une classe tant que son établissement n'est pas indiqué.
//  Indiquer l'établissement est ce qui « allume » le classement public pour la classe (les élèves voient alors la case à cocher).
//  Un seul champ, un seul bouton ; le nom est pré-rempli avec celui d'une autre classe du professeur ; on peut l'appliquer d'un coup
//  à ses autres classes qui n'en ont pas. Rien n'est public tant qu'un élève n'a pas coché lui-même la case.
//    classe       : la classe affichée
//    suggestion   : établissement déjà utilisé pour une autre classe du professeur ('' si aucun)
//    autres       : les autres classes du professeur sans établissement [{ id, nom }]
//    onOuvrir     : (etablissement, aussiLesAutres) => void
// ═══════════════════════════════════════════════════════════════════════════
export function OuvrirClassement({ miennes, classe, suggestion, autres, occupe, onOuvrir, onPlusTard, connus }) {
  const [saisie, setSaisie] = useState(suggestion || ''), [uai, setUai] = useState(() => uaiDuNom(miennes, suggestion)), [aussi, setAussi] = useState(true);
  const propre = etabCanonique(saisie, connus);
  const valide = propre.length >= 2 && propre.length <= 60;
  return (
    <section data-ouvrir-classement aria-label="Ouvrir le classement public"
      style={{ background: '#fff', border: '1px solid #e3eaf3', borderLeft: '4px solid #fdba74', borderRadius: 18, padding: '12px 16px', margin: '0 0 12px', textAlign: 'left' }}>
      <h3 style={{ margin: '0 0 8px', font: '800 16px Outfit, Inter, sans-serif', color: '#0c1a2e' }}><Pic n="medal"/>Ouvrir le classement pour « {classe.nom} »</h3>
      <form onSubmit={e => { e.preventDefault(); if (valide) onOuvrir(propre, autres.length > 0 && aussi, uai); }} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <label style={{ fontWeight: 700, fontSize: 14 }} htmlFor="ouvrir-etab">Établissement</label>
        <ChampEtablissement id="ouvrir-etab" valeur={saisie} uai={uai} onChange={(t, u) => { setSaisie(t); setUai(u); }} connus={connus} miennes={miennes} taille={15} style={{ padding: '8px 10px', flex: '1 1 220px' }} />
        <button type="submit" style={styleBouton(true, '#0b4f94')} disabled={occupe || !valide}>Ouvrir le classement</button>
        {onPlusTard && <button type="button" onClick={onPlusTard} style={styleBouton(false, '#475569')}>Plus tard</button>}
      </form>
      {autres.length > 0 && (
        <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginTop: 10, fontSize: 14, cursor: 'pointer' }}>
          <input type="checkbox" checked={aussi} onChange={e => setAussi(e.target.checked)} style={{ marginTop: 2, width: 18, height: 18, accentColor: '#c2410c', flex: 'none' }} />
          <span>Faire de même pour {autres.length === 1 ? 'mon autre classe' : `mes ${autres.length} autres classes`} sans établissement
            <span style={{ color: KIT.txt2 }}> ({autres.map(c => c.nom).join(', ')})</span></span>
        </label>)}
      <details data-ouvrir-explication style={{ marginTop: 8, fontSize: 14, lineHeight: 1.5, color: KIT.txt2 }}>
        <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Comment ça marche ?</summary>
        <p style={{ margin: '6px 0 0' }}>
          Choisissez votre établissement dans la liste (ou tapez-le s’il n’y figure pas) pour proposer la case « Apparaître dans le classement » à vos élèves. Rien n’est public tant qu’un élève ne l’a pas cochée lui-même : il apparaît alors sous un pseudo, avec cet établissement et le nom de la classe.
        </p>
        <p style={{ margin: '6px 0 0' }}>Un lycée choisi dans la liste apparaît aussi sur la carte publique des établissements, avec sa commune, dès que des élèves de la classe travaillent sur le site.</p>
      </details>
    </section>);
}
