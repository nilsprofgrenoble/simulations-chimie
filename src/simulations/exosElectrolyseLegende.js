// S'APP « compléter le schéma d'un électrolyseur » (Électrolyse) : représenter la situation par un schéma = capacité du S'approprier.
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
export const EXERCICES = [{
  id: 'elec-legende-eau', domaine: 'Électrolyse', niveau: 1, titre: 'Compléter le schéma de l’électrolyse de l’eau',
  construire: () => ({
    enonce: 'On électrolyse de l’eau acidifiée avec deux électrodes inattaquables reliées à un générateur. L’électrode de gauche est reliée à la borne + du générateur, celle de droite à la borne −. Il se forme du dioxygène sur l’une des électrodes et du dihydrogène sur l’autre. Couples : O₂ / H₂O et H⁺ / H₂.',
    etapes: [
      {
        id: 'elec', type: 'legende', schema: 'electrolyse', titre: 'Compléter le schéma', q: 'Placez chaque étiquette dans le cadre qui convient : le nom de chaque électrode et la réaction qui s’y produit. Deux étiquettes ne servent pas.',
        aide: 'L’anode est l’électrode où se produit l’oxydation : elle est reliée à la borne +. À la cathode (borne −) se produit la réduction. Le dioxygène O₂ se forme par oxydation de l’eau.',
        zones: [{ id: 'anode', bonne: 'anode' }, { id: 'cathode', bonne: 'cathode' }, { id: 'oxy', bonne: 'ox' }, { id: 'red', bonne: 'red' }],
        termes: [
          ['anode', 'Anode (borne +)'], ['cathode', 'Cathode (borne −)'], ['ox', '2 H₂O → O₂ + 4 H⁺ + 4 e⁻'], ['red', '2 H⁺ + 2 e⁻ → H₂'],
          ['inv', 'O₂ + 4 H⁺ + 4 e⁻ → 2 H₂O'], ['sel', 'Électrode de référence'],
        ],
        expl: 'L’électrode reliée à la borne + est l’anode : on y oxyde l’eau en dioxygène (oxydation, les électrons sont cédés). L’électrode reliée à la borne − est la cathode : on y réduit H⁺ en dihydrogène (réduction, les électrons sont captés). La réaction O₂ + 4 H⁺ + 4 e⁻ → 2 H₂O est la réduction du dioxygène : elle n’a pas lieu ici.',
      },
      {
        id: 'sens', titre: 'Le sens des électrons', q: 'Dans les fils, dans quel sens circulent les électrons ?',
        aide: 'Les électrons sont libérés par l’oxydation à l’anode et consommés par la réduction à la cathode.',
        o: [
          V('De l’anode vers la cathode, en passant par le générateur', 'L’oxydation libère des électrons à l’anode ; le générateur les pousse vers la cathode, où la réduction les consomme.'),
          F('De la cathode vers l’anode', 'C’est le sens inverse : la cathode consomme des électrons, elle ne peut pas les fournir.'),
          F('Ils traversent la solution d’une électrode à l’autre', 'Dans la solution, le courant est transporté par les ions ; les électrons ne circulent que dans les fils.'),
        ],
      },
      {
        id: 'courant', titre: 'Le sens du courant', q: 'Dans les fils, dans quel sens circule le courant électrique conventionnel ?',
        aide: 'Par convention, le courant sort du pôle + du générateur ; les électrons circulent en sens contraire.',
        o: [
          V('De la borne + du générateur vers l’anode, puis de la cathode vers la borne −', 'Le courant conventionnel va en sens contraire des électrons : il sort de la borne + du générateur et arrive à l’anode.'),
          F('De l’anode vers la cathode, comme les électrons', 'Le sens conventionnel du courant est contraire au déplacement des électrons.'),
          F('Il ne circule pas dans les fils, seulement dans la solution', 'Le courant circule dans tout le circuit : fils, générateur et solution.'),
        ],
      },
    ],
    retenir: ['À l’anode (borne +) il y a oxydation ; à la cathode (borne −) il y a réduction.', 'Les électrons circulent dans les fils, de l’anode vers la cathode ; dans la solution, ce sont les ions qui conduisent le courant.'],
  }),
}];
