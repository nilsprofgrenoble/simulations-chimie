import { KIT } from "../commun";
import { avecIndices } from "../commun";

// Notations et formules du classeur (onglets Etalonnage et Ajouts) : le niveau (0 à 5) règle ce qui est déjà introduit dans le parcours guidé.
// Les cellules sont celles du classeur « TP_fluorure_resultats » (ligne 17 à recopier jusqu’à la ligne 24).
const TD = { border: '1px solid #cbd5e1', padding: '4px 7px', verticalAlign: 'top', fontSize: 13.5, lineHeight: 1.45, color: KIT.txt };
const TH = { ...TD, background: '#e2e8f0', fontWeight: 700, textAlign: 'left' };
const Code = ({ children }) => <code style={{ fontFamily: 'ui-monospace, monospace', fontSize: 13, background: '#f1f5f9', padding: '1px 4px', borderRadius: 4, whiteSpace: 'nowrap' }}>{children}</code>;

const NOTATIONS = [
  [0, 'E', 'potentiel de l’électrode (mV) ; E₀ : potentiel de l’échantillon seul (avant tout ajout)'],
  [0, 'S', 'pente de l’électrode (mV par décade), négative : E = K + S·log[F⁻]'],
  [1, 'Vech', 'prise d’essai de la solution de dentifrice (mL), cellule B8'],
  [1, 'Vtampon', 'volume de tampon TISAB ajouté (mL), cellule B9 ; Vtot,i = Vech + Vtampon est le volume initial du bécher (B11)'],
  [1, 'Cet', 'concentration en F⁻ de la solution étalon d’ajout (mg/L), cellule B12'],
  [1, 'Vet', 'volume total d’étalon ajouté depuis le début, cumulé (mL), colonne A'],
  [1, 'ΔE', 'ΔE = E − E₀ : variation de potentiel due aux ajouts (mV), colonne C'],
  [1, 'x', 'x = Cet × Vet × Vtot,i ÷ Vech (µg) : quantité de F⁻ ajoutée, exprimée pour la prise d’essai Vech et corrigée de la dilution dans le tampon (colonne D). 1 mg/L × 1 mL = 1 µg'],
  [2, 'y', 'y = (Vtot,i + Vet) × 10^(ΔE/S) (mL) : volume corrigé de la dilution (colonne E). Le facteur 10^(ΔE/S) est le rapport des concentrations après et avant l’ajout'],
  [3, 'a, b', 'pente a (mL/µg) et ordonnée à l’origine b (mL) de la droite y = a·x + b ; en théorie y = Vtot,i + x ÷ C₀, donc a = 1/C₀ et b = Vtot,i'],
  [4, 'C₀', 'concentration en F⁻ de la solution de dentifrice dans la fiole (mg/L) : C₀ = 1/a'],
  [5, 'teneur', 'masse de F⁻ par kg de dentifrice (mg/kg = ppm)'],
];
const LIGNES = [
  [0, 'Etalonnage G20', 'log de la concentration de l’échantillon testé', '=LOG10(F20)'],
  [0, 'Etalonnage B37', 'pente S de la droite E = f(log[F⁻]) (mV par décade)', '=SLOPE(J20:J29,I20:I29)'],
  [1, 'Ajouts A17 et B17', 'saisies : Vet (mL) et E mesuré (mV)', '(cellules jaunes)'],
  [1, 'Ajouts C17', 'ΔE = E − E₀', '=B17-$B$17'],
  [1, 'Ajouts D17', 'x (µg)', '=$B$12*A17*$B$11/$B$8'],
  [2, 'Ajouts E17', 'y (mL)', '=($B$11+A17)*POWER(10,C17/$B$13)'],
  [3, 'Ajouts B28', 'a : pente de y en fonction de x (mL/µg)', '=SLOPE(E17:E24,D17:D24)'],
  [3, 'Ajouts B29', 'b : ordonnée à l’origine (mL)', '=INTERCEPT(E17:E24,D17:D24)'],
  [3, 'Ajouts B31', 'contrôle : b / Vtot,i (%), à peu près 100', '=B29/B11*100'],
  [4, 'Ajouts B34', 'C₀ = 1/a (mg/L)', '=1/B28'],
  [5, 'Ajouts B35', 'masse de F⁻ dans la fiole (mg)', '=B34*B7/1000'],
  [5, 'Ajouts B36', 'teneur du dentifrice (mg/kg)', '=B35/B6*1000'],
];

export default function NotationsFormules({ niveau = 5 }) {
  const notations = NOTATIONS.filter(([n]) => n <= niveau), lignes = LIGNES.filter(([n]) => n <= niveau);
  return (
    <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>
      <div style={{ fontWeight: 700, marginBottom: 4 }}>Notations</div>
      <ul style={{ margin: '0 0 10px', paddingLeft: 18 }}>{notations.map(([, s, t]) => <li key={s}><strong>{avecIndices(s)}</strong> : {avecIndices(t)}</li>)}</ul>
      <div style={{ fontWeight: 700, marginBottom: 4 }}>Formules à saisir dans le classeur (la ligne 17 se recopie jusqu’à la ligne 24)</div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 420 }}>
          <thead><tr><th style={TH}>Cellule</th><th style={TH}>Grandeur</th><th style={TH}>Formule</th></tr></thead>
          <tbody>{lignes.map(([, c, g, f]) => <tr key={c}><td style={TD}>{c}</td><td style={TD}>{avecIndices(g)}</td><td style={TD}><Code>{f}</Code></td></tr>)}</tbody>
        </table>
      </div>
      <div style={{ fontSize: 12.5, color: KIT.txt2, marginTop: 6 }}>Noms des fonctions dans le tableur du site (syntaxe anglaise). Dans un Excel en français : SLOPE = PENTE, INTERCEPT = ORDONNEE.ORIGINE, POWER = PUISSANCE, LOG10 = LOG10.</div>
      {niveau >= 3 && <div style={{ ...TD, border: '1.5px solid #fdba74', background: '#fff7ed', marginTop: 8 }}><strong>Pourquoi une droite ?</strong> Après chaque ajout, la concentration dans le bécher vérifie c<sub>i</sub> ÷ c<sub>initiale</sub> = 10^(ΔE/S). En écrivant la conservation du fluorure, on obtient <strong>y = Vtot,i + x ÷ C₀</strong> : y est une fonction affine de x, de pente 1/C₀ et d’ordonnée à l’origine Vtot,i.</div>}
    </div>);
}
