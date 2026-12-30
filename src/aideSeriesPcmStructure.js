// « L'aide qui s'efface » : TSTL, PCM, structure spatiale. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner } from './aideOutils.js';

const chirale = {
  id: 'chirale', court: 'Chirale ?', titre: 'Carbone asymétrique et chiralité',
  // [nom, formule, carbone étudié, ses quatre groupes, nombre de carbones asymétriques]
  cas: [
    ['butan-2-ol', 'CH₃–CH(OH)–CH₂–CH₃', 'le carbone qui porte OH', ['H', 'OH', 'CH₃', 'C₂H₅'], 1],
    ['propan-2-ol', 'CH₃–CH(OH)–CH₃', 'le carbone qui porte OH', ['H', 'OH', 'CH₃', 'CH₃'], 0],
    ['acide lactique', 'CH₃–CH(OH)–COOH', 'le carbone qui porte OH', ['H', 'OH', 'CH₃', 'COOH'], 1],
    ['glycine', 'H₂N–CH₂–COOH', 'le carbone qui porte NH₂', ['H', 'H', 'NH₂', 'COOH'], 0],
    ['alanine', 'CH₃–CH(NH₂)–COOH', 'le carbone qui porte NH₂', ['H', 'NH₂', 'CH₃', 'COOH'], 1],
    ['2-chlorobutane', 'CH₃–CHCl–CH₂–CH₃', 'le carbone qui porte Cl', ['H', 'Cl', 'CH₃', 'C₂H₅'], 1],
    ['pentan-3-ol', 'CH₃–CH₂–CH(OH)–CH₂–CH₃', 'le carbone qui porte OH', ['H', 'OH', 'C₂H₅', 'C₂H₅'], 0],
  ].map(([nom, f, ou, groupes, n], k) => ({ nom, f, ou, groupes, n, k })),
  faire({ nom, f, ou, groupes, n, k }) {
    const diff = new Set(groupes).size;
    return {
      enonce: `On étudie la molécule ${/^[aeiouéh]/.test(nom) ? 'd’' : 'de '}${nom}. Examinez ${ou}, puis concluez sur la chiralité de la molécule.`,
      schema: { type: 'formule', nom, f },
      lignes: [
        choix('groupes', 'Les groupes liés', `Autour ${ou.replace(/^le /, 'du ')}, combien y a-t-il de groupes différents ?`, ['2', '3', '4'], String(diff), `Il est lié à : ${groupes.join(', ')}.`),
        choix('asym', 'Carbone asymétrique ?', 'Ce carbone est-il asymétrique ?', ['oui, ses quatre groupes sont différents', 'non, deux de ses groupes sont identiques'], diff === 4 ? 'oui, ses quatre groupes sont différents' : 'non, deux de ses groupes sont identiques', 'Asymétrique : lié à quatre groupes tous différents.'),
        choix('miroir', 'L’image dans un miroir', 'La molécule et son image dans un miroir sont :', tourner(['superposables', 'non superposables'], k), n ? 'non superposables' : 'superposables', 'Avec un seul carbone asymétrique, l’image ne se superpose pas à la molécule. Avec deux groupes identiques, il existe un plan de symétrie.'),
        choix('chirale', 'La conclusion', 'La molécule est :', ['chirale', 'achirale'], n ? 'chirale' : 'achirale', 'Chirale : non superposable à son image dans un miroir.'),
      ],
    };
  },
};

const cram = {
  id: 'cram', court: 'Cram', titre: 'Lire une représentation de Cram',
  cas: [['H', 'OH', 'CH₃', 'COOH'], ['Cl', 'H', 'Br', 'F'], ['NH₂', 'CH₃', 'H', 'COOH'], ['CH₃', 'OH', 'C₂H₅', 'H'], ['H', 'CHO', 'OH', 'CH₂OH'], ['F', 'CH₃', 'Cl', 'H'], ['OH', 'H', 'CH₃', 'C₂H₅']]
    .map(([p1, p2, av, ar], k) => ({ p1, p2, av, ar, k })),
  faire({ p1, p2, av, ar, k }) {
    const tous = [p1, p2, av, ar];
    return {
      enonce: 'Lisez la représentation de Cram dessinée ci-dessous.',
      schema: { type: 'cram', plan: [p1, p2], avant: av, arriere: ar },
      lignes: [
        choix('avant', 'Vers l’avant', 'Quel groupe pointe vers vous ?', tourner(tous, k), av, 'Le coin plein vient vers l’avant.'),
        choix('arriere', 'Vers l’arrière', 'Quel groupe pointe derrière la feuille ?', tourner(tous, k + 1), ar, 'Le coin hachuré part vers l’arrière.'),
        choix('plan', 'Dans le plan', 'Quels groupes sont dans le plan de la feuille ?', tourner([`${p1} et ${p2}`, `${av} et ${ar}`, `${p1} et ${av}`], k + 2), `${p1} et ${p2}`, 'Les traits simples sont dans le plan.'),
        choix('echange', 'Échanger deux groupes', `Si l’on échange les places de ${p1} et ${p2}, on obtient :`, tourner(['l’énantiomère de la molécule', 'la même molécule'], k), 'l’énantiomère de la molécule', 'Les quatre groupes sont différents : échanger deux d’entre eux inverse la configuration.'),
      ],
    };
  },
};

// R ou S : le groupe de priorité 4 est à l’arrière. ordre = [1er, 2e, 3e] ; places : indice de place (0 haut, 1 bas gauche, 2 bas droite) de 1, 2, 3
const rs = {
  id: 'rs', court: 'R ou S', titre: 'Classer (CIP) puis dire R ou S',
  cas: [
    [['OH', 'COOH', 'CH₃'], [0, 2, 1], 'O (Z = 8) passe avant C'],
    [['NH₂', 'COOH', 'CH₃'], [1, 2, 0], 'N (Z = 7) passe avant C ; dans COOH le carbone porte (O, O, O), dans CH₃ (H, H, H)'],
    [['Cl', 'C₂H₅', 'CH₃'], [2, 0, 1], 'Cl (Z = 17) passe avant C ; C₂H₅ porte (C, H, H), CH₃ (H, H, H)'],
    [['OH', 'CHO', 'CH₂OH'], [0, 1, 2], 'CHO porte (O, O, H), CH₂OH porte (O, H, H)'],
    [['Br', 'Cl', 'F'], [1, 0, 2], 'le numéro atomique décide : Br (35), Cl (17), F (9)'],
    [['OH', 'CH=CH₂', 'C₂H₅'], [2, 1, 0], 'CH=CH₂ porte (C, C, H) par sa double liaison, C₂H₅ (C, H, H)'],
    [['NH₂', 'CH₂SH', 'COOH'], [0, 1, 2], 'CH₂SH porte (S, H, H) : S (16) passe avant O, donc avant COOH (O, O, O)'],
  ].map(([ordre, places, raison], k) => ({ ordre, places, raison, k })),
  faire({ ordre, places, raison, k }) {
    const groupes = [0, 1, 2].map(p => ordre[places.indexOf(p)]);
    // haut → bas droite → bas gauche = sens des aiguilles d’une montre (places 0 → 2 → 1)
    const horaire = (places[1] - places[0] + 3) % 3 === 2;
    return {
      enonce: 'Le carbone dessiné porte trois groupes visibles et un atome H à l’arrière. Déterminez sa configuration avec les règles CIP.',
      schema: { type: 'centre', groupes, arriere: 'H' },
      lignes: [
        choix('premier', 'La priorité 1', 'Quel groupe est prioritaire ?', tourner([...ordre, 'H'], k), ordre[0], 'On compare les numéros atomiques des atomes liés au carbone, puis de proche en proche.'),
        choix('suite', 'Priorités 2 et 3', 'Viennent ensuite, dans l’ordre :', tourner([`${ordre[1]} puis ${ordre[2]}`, `${ordre[2]} puis ${ordre[1]}`], k), `${ordre[1]} puis ${ordre[2]}`, `Ici : ${raison}.`),
        choix('sens', 'Le sens de rotation', 'H étant à l’arrière, le trajet 1 → 2 → 3 tourne :', ['dans le sens des aiguilles d’une montre', 'dans le sens inverse des aiguilles d’une montre'], horaire ? 'dans le sens des aiguilles d’une montre' : 'dans le sens inverse des aiguilles d’une montre', 'Suivez du doigt les groupes 1, 2 puis 3 sur le dessin.'),
        choix('config', 'La configuration', 'Le carbone est donc de configuration :', ['R', 'S'], horaire ? 'R' : 'S', 'Sens des aiguilles d’une montre : R. Sens inverse : S.'),
      ],
    };
  },
};

const stereo = {
  id: 'stereo', court: 'Stéréoisomères', titre: 'Énantiomères ou diastéréoisomères ?',
  cas: [['2R,3R', '2S,3S'], ['2R,3R', '2R,3S'], ['2R,3S', '2S,3R'], ['2S,3S', '2R,3S'], ['2R,3S', '2R,3R'], ['2S,3R', '2R,3S'], ['2S,3S', '2S,3R']].map(([a, b], k) => ({ a, b, k })),
  faire({ a, b, k }) {
    const [x, y] = a.split(','), [u, v] = b.split(',');
    const enant = x[1] !== u[1] && y[1] !== v[1];
    const rel = enant ? 'énantiomères' : 'diastéréoisomères';
    return {
      enonce: `La molécule de 3-chlorobutan-2-ol a deux carbones asymétriques, les carbones 2 et 3. On compare les stéréoisomères (${a}) et (${b}). Le nombre maximal de stéréoisomères est demandé sans unité.`,
      schema: { type: 'formule', nom: '3-chlorobutan-2-ol', f: 'CH₃–CH(OH)–CHCl–CH₃', sous: `(${a}) et (${b})` },
      lignes: [
        nombre('max', 'Combien au maximum ?', { avant: 'N = 2² =', vrai: 4, texte: '4', unite: '', aide: 'Avec n carbones asymétriques, au plus 2ⁿ stéréoisomères.' }),
        choix('changes', 'Ce qui change', `De (${a}) à (${b}), sont inversés :`, ['les deux carbones', 'un seul carbone'], enant ? 'les deux carbones' : 'un seul carbone', 'Comparez la lettre de chaque carbone.'),
        choix('relation', 'La relation', 'Ces deux molécules sont :', tourner(['énantiomères', 'diastéréoisomères'], k), rel, 'Énantiomères : images dans un miroir, tous les carbones asymétriques inversés. Sinon : diastéréoisomères.'),
        choix('props', 'Leurs propriétés', 'Leurs températures de fusion ou d’ébullition sont :', tourner(['identiques', 'en général différentes'], k + 1), enant ? 'identiques' : 'en général différentes', 'Deux énantiomères ont les mêmes propriétés physiques (hors pouvoir rotatoire) ; deux diastéréoisomères non.'),
      ],
    };
  },
};

// Z / E : [nom, groupes à gauche (haut, bas), à droite (haut, bas), prioritaire à gauche, prioritaire à droite]
const ze = {
  id: 'ze', court: 'Z ou E', titre: 'Configuration d’une double liaison',
  cas: [
    ['but-2-ène', ['CH₃', 'H'], ['CH₃', 'H'], 'CH₃', 'CH₃'],
    ['pent-2-ène', ['CH₃', 'H'], ['H', 'C₂H₅'], 'CH₃', 'C₂H₅'],
    ['1-bromo-1-chloropropène', ['Br', 'Cl'], ['H', 'CH₃'], 'Br', 'CH₃'],
    ['acide butènedioïque', ['H', 'HOOC'], ['H', 'COOH'], 'HOOC', 'COOH'],
    ['2-chlorobut-2-ène', ['Cl', 'CH₃'], ['CH₃', 'H'], 'Cl', 'CH₃'],
    ['3-méthylpent-2-ène', ['H', 'CH₃'], ['C₂H₅', 'CH₃'], 'CH₃', 'C₂H₅'],
    ['1,2-dichloroéthène', ['Cl', 'H'], ['H', 'Cl'], 'Cl', 'Cl'],
  ].map(([nom, g, d, pg, pd], k) => ({ nom, g, d, pg, pd, k })),
  faire({ nom, g, d, pg, pd, k }) {
    const z = g.indexOf(pg) === d.indexOf(pd);
    return {
      enonce: `Déterminez la configuration de cet isomère ${nom.startsWith('acide') ? 'de l’' : 'du '}${nom}.`,
      schema: { type: 'alcene', gauche: g, droite: d },
      lignes: [
        choix('gauche', 'Carbone de gauche', 'À gauche, le groupe prioritaire est :', tourner(g, k), pg, 'Plus grand numéro atomique de l’atome lié, puis de proche en proche.'),
        choix('droite', 'Carbone de droite', 'À droite, le groupe prioritaire est :', tourner(d, k + 1), pd, 'Chaque carbone de la double liaison se traite séparément.'),
        choix('cote', 'Leur position', 'Les deux groupes prioritaires sont :', ['du même côté de la double liaison', 'de part et d’autre de la double liaison'], z ? 'du même côté de la double liaison' : 'de part et d’autre de la double liaison', 'Regardez s’ils sont tous deux en haut ou tous deux en bas.'),
        choix('config', 'La configuration', 'L’isomère est :', tourner(['Z', 'E'], k), z ? 'Z' : 'E', 'Même côté : Z (zusammen). Côtés opposés : E (entgegen).'),
      ],
    };
  },
};

const racemique = {
  id: 'racemique', court: 'Racémique', titre: 'Un mélange racémique dans un médicament',
  // [principe actif, masse en mg par comprimé, masse molaire g/mol, énantiomère actif]
  cas: [['ibuprofène', 400, 206, 'S'], ['ibuprofène', 200, 206, 'S'], ['kétoprofène', 100, 254, 'S'], ['salbutamol', 4, 239, 'R'], ['cétirizine', 10, 389, 'R'], ['oméprazole', 20, 345, 'S'], ['flurbiprofène', 50, 244, 'S']]
    .map(([nom, m, M, actif], k) => ({ nom, m, M, actif, k })),
  faire({ nom, m, M, actif, k }) {
    const actifm = m / 2, n = actifm / M;
    return {
      enonce: `Un comprimé contient ${m}${NB}mg ${/^[ioaeu]/.test(nom) ? 'd’' : 'de '}${nom} en mélange racémique (masse molaire ${M}${NB}g/mol). C’est surtout l’énantiomère ${actif} qui est actif. Trouvez la masse de cet énantiomère en mg, puis sa quantité de matière en mmol.`,
      schema: { type: 'tableau', colonnes: ['énantiomère', 'R', 'S'], rangees: [['proportion', '50 %', '50 %']] },
      lignes: [
        choix('racemique', 'Le mélange', 'Un mélange racémique contient :', tourner(['autant de R que de S', 'uniquement l’énantiomère actif', 'deux diastéréoisomères'], k), 'autant de R que de S', 'Les deux énantiomères en quantités égales.'),
        nombre('masse', 'La masse active', { avant: `m_${actif} = ${m} / 2 =`, vrai: actifm, texte: ecrire(actifm, 1, 4), unite: 'mg', aide: 'La moitié de la masse totale.' }),
        nombre('quantite', 'La quantité de matière', { avant: `n = m / M = ${ecrire(actifm, 1, 4)} / ${M} =`, vrai: n, texte: ecrire(n, 3, 3), unite: 'mmol', aide: 'Des mg divisés par des g/mol donnent des mmol.' }),
        choix('effet', 'L’autre énantiomère', 'L’autre énantiomère, dans l’organisme :', tourner(['peut avoir un effet différent, nul ou indésirable', 'a forcément exactement le même effet'], k), 'peut avoir un effet différent, nul ou indésirable', 'Les récepteurs du corps sont chiraux : ils distinguent les énantiomères.'),
      ],
    };
  },
};

export const STRUCTURE_PCM = { id: 'tstl-pcm-structure-spatiale', sur: 'TSTL · PCM · Structure spatiale', familles: [chirale, cram, rs, stereo, ze, racemique] };
