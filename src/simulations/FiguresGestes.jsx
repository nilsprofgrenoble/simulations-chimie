// Schémas ajoutés pour les questions au doigt : les données, jamais la réponse.
import { MUR, BLEU, EAU, Texte, Cadre, cartes } from './figuresBriques';

const atome = (x, y, r, f, t) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r={r} fill={f} stroke={MUR} strokeWidth="2.5" /><Texte x={x} y={y + 6} taille={16} gras>{t}</Texte></g>;

export const DESSINS_GESTES = {
  'bx-hydrate': function Hydrate() {
    return (
      <Cadre hauteur={220} titre="Deux molécules d’eau orientées différemment autour d’un ion sodium.">
        <circle cx="220" cy="110" r="34" fill={EAU} stroke={BLEU} strokeWidth="3" /><Texte x={220} y={118} taille={22} gras>Na⁺</Texte>
        {atome(132, 110, 22, '#fca5a5', 'O')}{atome(96, 80, 15, '#fff', 'H')}{atome(96, 140, 15, '#fff', 'H')}
        {atome(344, 110, 22, '#fca5a5', 'O')}{atome(308, 80, 15, '#fff', 'H')}{atome(308, 140, 15, '#fff', 'H')}
      </Cadre>);
  },
  'bx-synthese': cartes('Quatre étapes d’une synthèse.', [['transfor-', 'mation'], ['isolement', ''], ['purifi-', 'cation'], ['analyse', '']], 17),
};
