import { aller } from "../ouvertureFenetre";
import { cardStyle, styleBouton } from "../commun";
import { Pic } from "../Pictos";

// ====================================================
//  ANCIENNE ADRESSE DU GRAPHEUR (page 124) : l'outil a été retiré le 8 décembre 2026, ses fonctions sont dans le tableur.
//  Les documents du grapheur ont été recopiés dans le tableur (même nom, dans le compte de leur auteur) ; les originaux restent en base, invisibles.
//  Cette page ne fait qu'orienter vers le tableur et « Mes documents » (anciens liens, favoris).
// ====================================================
export function SimulationGrapheur() {
  return <div style={{ ...cardStyle, maxWidth: 640, margin: '0 auto', textAlign: 'left' }} data-grapheur-retire>
    <h2 style={{ margin: '0 0 8px', fontFamily: "'Outfit', sans-serif" }}><Pic n="chartup"/> Le grapheur est devenu le tableur</h2>
    <p>Tout ce que faisait le grapheur se fait maintenant dans le <b>tableur</b> : graphiques, modèles, écarts au modèle, dérivées et lissages, envoi au compte rendu.</p>
    <p>Vos documents du grapheur ont été recopiés dans le tableur, sous le même nom : vous les retrouvez dans « Mes documents ».</p>
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
      <button type="button" style={styleBouton(true, '#0b4f94')} onClick={() => aller('tableur', null)}><Pic n="table"/> Ouvrir le tableur</button>
      <button type="button" style={styleBouton(false, '#0b4f94')} onClick={() => { window.location.search = '?sim=326'; }}><Pic n="folder"/> Mes documents</button>
    </div>
  </div>;
}
