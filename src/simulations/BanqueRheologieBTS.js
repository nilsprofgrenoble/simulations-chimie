// Banque d’exercices « Rhéologie : épaississants associatifs ASE, HASE, HEUR » (BTS Métiers de la chimie, formulation).
// Format du site (voir AtelierSituationsBanque.js) : un exercice = { id, domaine, niveau, titre, construire }.
// Programme : « Propriétés rhéologiques : comment modifier les propriétés rhéologiques d’un produit ? »,
//   « additifs rhéologiques : épaississants », « identifier à partir de rhéogrammes les comportements rhéologiques ».
//   rheo-famille, rheo-gant-crochet, rheo-thixol, rheo-coapur, rheo-3itt, rheo-ase, rheo-ecoulement, rheo-dose-forte, rheo-peintures
// Les réponses numériques sont calculées par le modèle à partir des valeurs AFFICHÉES (donnée arrondie avant le calcul).
import {
  etaStatioHASE, etaASE, simuler3ITT, arrondiSig,
  tirerFicheTDS, profilFiche, GAMMAS_MESURES, PEINTURES_MESUREES, GAMMAS_PEINTURES,
  vitesseStokes,
} from './epaisseursAssociatifsModele.js';

const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const DOM = 'Rhéologie';
const nb = (x, d = 0) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const SANS_UNITE = '(sans unité)';

const aideFamilles = 'ASE = Alkali Swellable Emulsion (pas de modification hydrophobe) ; HASE = Hydrophobically modified ASE ; HEUR = Hydrophobically modified Ethoxylated URethane (polyuréthane).';
const aideGants = 'Relis la légende du TP : le gant (groupe hydrophobe) attrape une balle (particule de latex, le liant) ou un autre gant.';

export const EXERCICES = [
  {
    id: 'rheo-famille', domaine: DOM, niveau: 2, titre: 'Reconnaître un épaississant sur sa fiche technique',
    construire: (rng = Math.random) => {
      const fiche = tirerFicheTDS(rng);
      const fam = fiche.famille;
      const prof = profilFiche(fiche);
      const [m1, m2] = fiche.mesures;
      return {
        enonce: `Fiche technique d’un additif rhéologique, « ${fiche.nom} » : « ${fiche.extraits[0]} » « ${fiche.extraits[1]} » Mesures de viscosité en régime permanent (ci-dessous).`,
        tableau: { entetes: ['γ̇ (s⁻¹)', 'η (mPa·s)'], lignes: fiche.mesures.map((m) => [nb(m.gamma), nb(m.eta)]) },
        etapes: [
          { id: 'famille', titre: 'Famille', q: `À quelle famille appartient « ${fiche.nom} » ?`, aide: aideFamilles,
            o: [
              ['Un ASE', fam === 'ase', fam === 'ase'
                ? 'Exact : émulsion acrylique alcali-gonflable, sans modification hydrophobe.'
                : 'Ce polymère porte une modification hydrophobe ou un squelette polyuréthane : ce n’est pas un ASE.'],
              ['Un HASE', fam === 'hase', fam === 'hase'
                ? 'Exact : acrylique associatif, portant des modifications hydrophobes.'
                : 'La description ne correspond pas à un acrylique modifié hydrophobiquement.'],
              ['Un HEUR', fam === 'heur', fam === 'heur'
                ? 'Exact : polyuréthane éthoxylé modifié hydrophobiquement.'
                : 'La description ne correspond pas à un polyuréthane éthoxylé.'],
              F('Un épaississant cellulosique', 'La fiche décrit un polymère acrylique ou polyuréthane, pas un dérivé de la cellulose (HEC…).'),
            ] },
          { id: 'profil', titre: 'Profil rhéologique', q: 'Quel profil de viscosité η(γ̇) attendre en régime permanent ?',
            aide: 'Regarde le tableau : la viscosité change-t-elle quand γ̇ passe de 1 à 100 s⁻¹ ? Newtonien : η constante. Rhéofluidifiant : η diminue quand γ̇ augmente.',
            o: [
              ['Newtonien', prof === 'Newtonien', prof === 'Newtonien'
                ? 'Exact : la viscosité mesurée est la même aux deux gradients.'
                : 'Non : la viscosité varie nettement entre les deux gradients du tableau.'],
              ['Rhéofluidifiant (pseudoplastique)', prof !== 'Newtonien', prof !== 'Newtonien'
                ? (fam === 'ase'
                  ? 'Exact : η diminue quand γ̇ augmente (les chaînes gonflées s’orientent dans l’écoulement).'
                  : 'Exact : η diminue quand γ̇ augmente (le réseau de liaisons se défait).')
                : 'Non : la viscosité ne dépend quasiment pas du gradient.'],
              F('Rhéoépaississant (dilatant)', 'Les valeurs du tableau diminuent : ce n’est pas un produit dilatant.'),
            ] },
          { id: 'rapport', titre: 'Rapport de viscosités', q: 'Calculer le rapport frac(η(1 s⁻¹)|η(100 s⁻¹)) à partir du tableau.',
            aide: 'Divise la viscosité à 1 s⁻¹ par celle à 100 s⁻¹. Un rapport voisin de 1 signifie une viscosité qui ne dépend pas du gradient.',
            type: 'saisie',
            champs: [{ id: 'rapport', lib: 'frac(η(1 s⁻¹)|η(100 s⁻¹))', u: SANS_UNITE, vrai: fiche.rapportReponse, tol: 0.05 }],
            expl: `${nb(m1.eta)} / ${nb(m2.eta)} = ${nb(fiche.rapportReponse, 2)}.` },
        ],
        retenir: [
          'ASE : pas de modification hydrophobe. HASE : squelette acrylique + greffons hydrophobes. HEUR : squelette polyuréthane + greffons hydrophobes.',
          'Le profil se lit sur les mesures du produit : un rapport frac(η(1 s⁻¹)|η(100 s⁻¹)) voisin de 1 donne un produit newtonien, un rapport grand un produit rhéofluidifiant.',
        ],
      };
    },
  },
  {
    id: 'rheo-gant-crochet', domaine: DOM, niveau: 2, titre: 'Les gants : avec quoi s’associe un épaississant associatif ?',
    construire: () => ({
      enonce: 'Un épaississant associatif est un polymère hydrosoluble portant des modifications hydrophobes. Dans la légende du TP, elles sont dessinées comme des gants de baseball.',
      etapes: [
        { id: 'associative', titre: 'Liaison gant-latex', q: 'Comment nomme-t-on la liaison entre un groupe hydrophobe de type gant et une particule de latex (le liant) ?', aide: aideGants,
          o: [
            F('Une liaison covalente', 'Aucune liaison chimique n’est créée : c’est une interaction physique.'),
            F('Une liaison auto-associante', 'Ce nom désigne l’interaction entre deux modifications hydrophobes.'),
            V('Une liaison associative', 'Exact : comme un gant qui attrape une balle. Elle est forte et difficile à défaire.'),
            F('Une liaison hydrogène', 'Les liaisons hydrogène sont des interactions polaires, différentes des interactions hydrophobes.'),
          ] },
        { id: 'pigment', titre: 'Le pigment', q: 'Un groupe hydrophobe peut-il s’accrocher à une particule de TiO₂, dont la surface est couverte de dispersant ?', aide: aideGants,
          o: [
            F('Oui : c’est la liaison associative principale', 'Les groupes hydrophobes vont surtout vers le latex : la surface du pigment est couverte de dispersant.'),
            F('Oui, mais seulement à pH 8-9', 'Le pH ne change pas la nature des groupes hydrophobes.'),
            V('Peu : le dispersant couvre sa surface', 'Exact : le dispersant s’accroche au pigment ; les groupes hydrophobes vont surtout vers le latex.'),
            F('Non, ils ne peuvent s’associer avec rien du tout', 'Ils s’associent aux particules de latex et à d’autres groupes hydrophobes.'),
          ] },
        { id: 'force', titre: 'Résistance au cisaillement', q: 'En général, quelle liaison est la plus facile à défaire quand le gradient de vitesse augmente ?',
          aide: 'Relis la légende : liaisons lâches ou liaisons fortes ?',
          o: [
            F('Une liaison associative (gant-latex)', 'Un gant accroché à une particule de latex se détache moins facilement.'),
            F('Aucune ne cède : les liaisons sont permanentes', 'Toutes ces liaisons sont transitoires : c’est ce qui rend la viscosité réversible.'),
            V('Une liaison auto-associante (deux gants)', 'Exact : ces interactions sont plus lâches, elles cèdent plus facilement au cisaillement.'),
            F('Les deux cèdent aussi facilement', 'La légende distingue des interactions lâches et des interactions fortes.'),
          ] },
      ],
      retenir: ['Liaison associative = groupe hydrophobe + particule de latex. Liaison auto-associante = groupe hydrophobe + groupe hydrophobe, en général plus lâche.', 'Les pigments (TiO₂, CaCO₃) ne sont pas concernés : c’est le dispersant qui s’y accroche.'],
    }),
  },
  {
    id: 'rheo-thixol', domaine: DOM, niveau: 2, titre: 'Thixol 53 L : la viscosité à bas gradient',
    construire: () => {
      const [g1, g2] = GAMMAS_MESURES;
      const e1 = arrondiSig(etaStatioHASE(g1), 3);
      const e2 = arrondiSig(etaStatioHASE(g2), 3);
      const r = e1 / e2;
      return {
        enonce: 'Le Thixol 53 L est un épaississant acrylique associatif (HASE). Sa fiche technique annonce un profil fortement pseudoplastique, qui empêche la sédimentation et l’affaissement sans nuire au nivellement. Viscosités simulées pour une peinture épaissie au Thixol 53 L (ordres de grandeur) :',
        tableau: { entetes: ['γ̇ (s⁻¹)', 'η (mPa·s)'], lignes: [[nb(g1), nb(e1)], [nb(g2), nb(e2)]] },
        etapes: [
          { id: 'zone', titre: 'Zone de gradient', q: 'La sédimentation des charges dans le pot se joue dans quelle bande de gradient de vitesse ?', aide: 'Classe les zones : pot, mur frais, mélange, application.',
            o: [
              F('Entre 0,1 et 3 s⁻¹', 'C’est la zone d’affaissement et de nivellement, après application.'),
              F('Entre 500 et 10 000 s⁻¹', 'C’est la zone d’application (pinceau, rouleau).'),
              V('Entre 0,01 et 0,1 s⁻¹', 'Exact : le pot est quasiment immobile, la charge sédimente si η est trop faible.'),
              F('Entre 10 et 100 s⁻¹', 'C’est la zone de mélange en manufacture.'),
            ] },
          { id: 'rapport', titre: 'Lire le rhéogramme', q: 'Calculer le rapport frac(η(1 s⁻¹)|η(100 s⁻¹)) du Thixol 53 L.',
            aide: 'Divise la viscosité à 1 s⁻¹ par celle à 100 s⁻¹ : plus le rapport est grand, plus le produit est rhéofluidifiant.',
            type: 'saisie',
            champs: [{ id: 'rapport', lib: 'frac(η(1 s⁻¹)|η(100 s⁻¹))', u: SANS_UNITE, vrai: r, tol: 0.05 }],
            expl: `${nb(e1)} / ${nb(e2)} = ${nb(r, 1)} : la viscosité est divisée par environ ${nb(r, 0)} quand le gradient est multiplié par 100.` },
          { id: 'consequence', titre: 'Conséquence', q: 'Pourquoi le Thixol 53 L limite-t-il la sédimentation en pot ?', aide: 'Que devient le réseau de liaisons hydrophobes à très bas gradient ?',
            o: [
              F('Il gonfle au contact des charges et forme un gel permanent', 'Le gonflement par neutralisation concerne l’ASE ; notre HASE épaissit surtout par interactions hydrophobes.'),
              V('À bas gradient, le réseau est intact : la viscosité est forte et la charge ne descend pas', 'Exact : les liaisons hydrophobes lâches se reforment au repos et maintiennent une forte viscosité.'),
              F('Ses liaisons covalentes avec les charges bloquent leur descente', 'Aucune liaison covalente : les interactions hydrophobes sont transitoires.'),
              F('Il est plus dense que la peinture et remonte en surface', 'La sédimentation est un problème de viscosité, pas de densité de l’additif.'),
            ] },
        ],
        retenir: ['À bas gradient (en pot), le réseau hydrophobe du Thixol 53 L est reconstitué : η forte, pas de sédimentation ni d’affaissement.'],
      };
    },
  },
  {
    id: 'rheo-coapur', domaine: DOM, niveau: 2, titre: 'Coapur 3025 : l’application au rouleau',
    construire: () => ({
      enonce: 'Le Coapur 3025 est un épaississant polyuréthane (HEUR) non ionique : sa fiche annonce une rhéologie purement newtonienne, un excellent pouvoir garnissant et une excellente résistance aux éclaboussures, avec un nivellement amélioré.',
      etapes: [
        { id: 'profil', titre: 'Profil', q: 'Que devient la viscosité d’un système formulé au Coapur 3025 quand le gradient passe de 1 à 1 000 s⁻¹ ?', aide: 'Relis la première phrase de la fiche.',
          o: [
            F('Elle s’effondre d’un facteur 7', 'C’est le profil du Thixol 53 L, notre HASE, pas celui du Coapur.'),
            V('Elle reste quasiment constante', 'Exact : rhéologie quasi newtonienne, les liaisons gant-latex tiennent bon.'),
            F('Elle double', 'Le produit ne dilate pas au cisaillement.'),
            F('Elle dépend surtout du pH du milieu', 'Le Coapur est non ionique : insensible au pH, contrairement aux ASE.'),
          ] },
        { id: 'role', titre: 'Rôle au rouleau', q: 'Pourquoi associer un HEUR comme le Coapur 3025 dans une peinture appliquée au rouleau ?', aide: 'Au rouleau, on impose γ̇ ≈ 1 000-10 000 s⁻¹.',
          o: [
            F('Il empêche surtout la sédimentation en pot', 'C’est le rôle d’un épaississant actif à bas gradient, comme notre Thixol 53 L (HASE).'),
            F('Il remplace la résine de la peinture', 'Un additif rhéologique ne joue pas le rôle du liant.'),
            V('Il ajuste la viscosité aux hauts gradients : moins d’éclaboussures et un bon film', 'Exact : « spatter resistance » et pouvoir garnissant, selon sa fiche.'),
            F('Il rend la peinture thixotrope à dose normale', 'À dose normale, le Coapur n’apporte pas de thixotropie : sa structure ne dépend pas du gradient.'),
          ] },
        { id: 'combinaison', titre: 'Combinaison', q: 'Un formulateur veut à la fois une tenue en pot ET zéro éclaboussure au rouleau. Que recommandent les fiches ?', aide: 'Bas gradient : quel additif ? Haut gradient : quel autre ?',
          o: [
            F('Utiliser le Coapur 3025 seul, à forte dose', 'Le Coapur seul néglige la viscosité à bas gradient (sédimentation, affaissement).'),
            V('Combiner le Coapur 3025 avec un épaississant actif à bas gradient comme le Thixol 53 L', 'Exact : chaque additif couvre sa zone de gradient.'),
            F('Utiliser le Thixol 53 L seul, à forte dose', 'Le Thixol seul néglige le haut gradient (éclaboussures au rouleau).'),
            F('N’utiliser aucun épaississant', 'Sans épaississant, la peinture sédimente, affaisse et éclabousse.'),
          ] },
      ],
      retenir: ['Coapur 3025 (HEUR) : viscosité aux hauts gradients (application). Thixol 53 L (HASE) : viscosité aux bas gradients (pot, mur frais).', 'Une formulation combine souvent les deux.'],
    }),
  },
  {
    id: 'rheo-3itt', domaine: DOM, niveau: 2, titre: 'Thixotropie : le test en trois intervalles',
    construire: () => {
      const itt = simuler3ITT({ famille: 'hase' });
      const etaRef = Math.round(itt.etaRef);
      const etaFin = Math.round(itt.etaFinal);
      const reg = (etaFin / etaRef) * 100;
      return {
        enonce: `Test en trois intervalles sur une peinture épaissie au Thixol 53 L (HASE) : 20 s à γ̇ = 1 s⁻¹, puis 20 s à γ̇ = 256 s⁻¹, puis 80 s à nouveau à γ̇ = 1 s⁻¹. Mesures simulées : η juste avant le cisaillement = ${nb(etaRef)} mPa·s ; η à la fin du 3e intervalle (t = 120 s) = ${nb(etaFin)} mPa·s.`,
        etapes: [
          { id: 'regen', titre: 'Régénération', q: 'Calculer le pourcentage de régénération de la viscosité à la fin du test (η finale / η initiale × 100).', aide: 'Applique la définition avec les deux valeurs mesurées.',
            type: 'saisie', champs: [{ id: 'reg', lib: 'Régénération', u: '%', vrai: reg, tol: 0.05 }],
            expl: `(${nb(etaFin)} / ${nb(etaRef)}) × 100 = ${nb(reg, 1)} %.` },
          { id: 'pourquoi', titre: 'Interprétation', q: 'Pourquoi la viscosité ne retrouve-t-elle pas 100 % à la fin du test ?', aide: 'Que font les liaisons hydrophobes (gant-latex, gant-gant) juste après le cisaillement ?',
            o: [
              F('L’eau s’est évaporée pendant le test', 'Le test dure 2 minutes : pas d’évaporation notable.'),
              F('Le polymère s’est dégradé chimiquement', 'Aucune réaction chimique : les liaisons sont physiques et réversibles.'),
              V('Les liaisons hydrophobes se reforment lentement : le réseau n’est pas encore reconstruit', 'Exact : cassées au cisaillement, elles mettent du temps (de l’ordre de la minute) à se réassocier.'),
              F('Le rhéomètre s’est décalé de zéro', 'Le test impose γ̇ et mesure η : c’est le comportement de la peinture, pas un artefact.'),
            ] },
          { id: 'heur', titre: 'Et le Coapur ?', q: 'Ce même test sur une peinture épaissie au Coapur 3025 (HEUR, dose normale) donnerait :', aide: 'La structure du Coapur à dose normale dépend-elle du gradient ?',
            o: [
              F('Une régénération de l’ordre de 80 %', 'Ce serait le comportement d’un réseau auto-associé lent, comme le Thixol.'),
              V('Une régénération quasi immédiate : la structure ne dépend pas du gradient', 'Exact : liaisons gant-latex tenues, η constante, pas de thixotropie.'),
              F('Une viscosité finale plus grande que l’initiale', 'Le Coapur n’est pas antithixotrope.'),
              F('Aucune mesure exploitable', 'Le test fonctionne sur tout fluide.'),
            ] },
        ],
        retenir: ['Thixotropie = viscosité qui met du temps à revenir après un cisaillement.', 'Thixol 53 L (HASE) : régénération partielle après 80 s. Coapur 3025 (HEUR, dose normale) : pas thixotrope. Le comportement suit les liaisons réelles, lâches et lentes ou tenues, pas le sigle.'],
      };
    },
  },
  {
    id: 'rheo-ase', domaine: DOM, niveau: 2, titre: 'L’ASE et le pH : gonfler pour épaissir',
    construire: (rng = Math.random) => {
      const pH = Math.round((8 + rng()) * 10) / 10;
      const eA = arrondiSig(etaASE(0.1, 3), 3);
      const eB = arrondiSig(etaASE(0.1, pH), 3);
      const r = eB / eA;
      return {
        enonce: 'Un ASE est un copolymère acrylique (acide méthacrylique + acrylate d’éthyle) sans modification hydrophobe. Il est livré à pH 3 : la chaîne est protonée, repliée sur elle-même, peu visqueuse. Après neutralisation vers pH 8-9, les groupes acides deviennent carboxylates : la chaîne se déploie et le polymère gonfle. Viscosités simulées à γ̇ = 0,1 s⁻¹ :',
        tableau: { entetes: ['pH', 'η (mPa·s)'], lignes: [[nb(3, 1), nb(eA)], [nb(pH, 1), nb(eB)]] },
        etapes: [
          { id: 'ph', titre: 'pH d’emploi', q: 'Dans quelle bande de pH un ASE développe-t-il son pouvoir épaississant ?', aide: 'Pense à la neutralisation des acides méthacryliques.',
            o: [
              F('À pH 3, sa forme de livraison', 'À pH 3, la chaîne est protonée et repliée.'),
              V('Entre 8 et 9 : la chaîne est neutralisée et gonflée', 'Exact : livré à pH 3, l’ASE épaissit une fois neutralisé.'),
              F('À n’importe quel pH : il est insensible au pH', 'C’est le HEUR non ionique qui est insensible au pH.'),
              F('Uniquement à pH supérieur à 11', 'Inutile et néfaste pour une peinture : la neutralisation est complète bien avant.'),
            ] },
          { id: 'rapport', titre: 'Effet de la neutralisation', q: `De quel facteur la viscosité est-elle multipliée en passant de pH 3,0 à pH ${nb(pH, 1)} ? Calculer η(pH ${nb(pH, 1)}) / η(pH 3,0).`,
            aide: 'Divise la viscosité à pH neutralisé par la viscosité à pH 3.',
            type: 'saisie', champs: [{ id: 'rapport', lib: `η(pH ${nb(pH, 1)}) / η(pH 3,0)`, u: SANS_UNITE, vrai: r, tol: 0.05 }],
            expl: `${nb(eB)} / ${nb(eA)} = ${nb(r, 1)} : le gonflement de la chaîne multiplie la viscosité par environ ${nb(r, 0)}.` },
          { id: 'liaisons', titre: 'Liaisons', q: 'Quelles liaisons cet ASE peut-il former dans une peinture chargée en TiO₂ ?', aide: 'Cherche la modification hydrophobe sur sa chaîne.',
            o: [
              F('Des liaisons associatives avec les particules de latex', 'Il faudrait des greffons hydrophobes : ce serait un HASE.'),
              V('Aucune : pas de modification hydrophobe', 'Exact : l’ASE épaissit par gonflement de chaîne, pas par associations hydrophobes.'),
              F('Des liaisons auto-associantes entre chaînes', 'Sans greffons hydrophobes, pas d’auto-association.'),
              F('Des liaisons covalentes avec le TiO₂', 'Aucune réaction de greffage en pot de peinture.'),
            ] },
        ],
        retenir: ['ASE : épaississant acrylique alcali-gonflable, actif une fois neutralisé (pH 8-9), sans modification hydrophobe donc sans liaisons associatives.'],
      };
    },
  },
  {
    id: 'rheo-ecoulement', domaine: DOM, niveau: 2, titre: 'Courbe de viscosité et courbe d’écoulement',
    construire: () => ({
      enonce: 'Un rhéomètre trace, pour deux additifs, la courbe de viscosité η(γ̇) et la courbe d’écoulement τ(γ̇), avec τ = η × γ̇. Le Coapur 3025 est annoncé « pure Newtonian », le Thixol 53 L « strongly pseudoplastic ».',
      etapes: [
        { id: 'visc', titre: 'Courbe de viscosité du Coapur', q: 'Quelle est l’allure de la courbe de viscosité η(γ̇) d’un fluide newtonien comme le Coapur 3025 ?', aide: 'Newtonien : η ne dépend pas de γ̇.',
          o: [
            V('Une droite horizontale : η constante', 'Exact : pour un fluide newtonien, la viscosité ne dépend pas du gradient de vitesse.'),
            F('Une courbe qui descend quand γ̇ augmente', 'C’est le profil d’un fluide rhéofluidifiant (pseudoplastique), comme le Thixol.'),
            F('Une courbe qui monte quand γ̇ augmente', 'C’est le profil d’un fluide rhéoépaississant.'),
            F('Une droite qui passe par l’origine', 'C’est l’allure de la courbe d’écoulement d’un newtonien, pas de sa courbe de viscosité.'),
          ] },
        { id: 'ecoul-n', titre: 'Courbe d’écoulement du Coapur', q: 'Quelle est l’allure de la courbe d’écoulement τ(γ̇) du même fluide newtonien ?', aide: 'τ = η × γ̇ : si η est constante, que devient τ quand γ̇ double ?',
          o: [
            F('Une droite horizontale', 'τ ne reste pas constant : il augmente avec γ̇.'),
            V('Une droite passant par l’origine, de pente η', 'Exact : τ = η × γ̇ avec η constante, donc τ proportionnelle à γ̇.'),
            F('Une courbe qui s’incurve vers l’axe de γ̇', 'C’est l’allure d’un fluide rhéofluidifiant.'),
            F('Une courbe qui s’incurve vers l’axe de τ', 'C’est l’allure d’un fluide rhéoépaississant.'),
          ] },
        { id: 'ecoul-p', titre: 'Courbe d’écoulement du Thixol', q: 'Sur la courbe d’écoulement du Thixol 53 L (pseudoplastique), que devient la pente quand γ̇ augmente ?', aide: 'La pente de la courbe d’écoulement est la viscosité.',
          o: [
            F('Elle reste constante', 'Ce serait un fluide newtonien.'),
            V('Elle diminue : la courbe s’incurve vers l’axe de γ̇', 'Exact : la pente est la viscosité, qui chute quand les liaisons sont rompues par le cisaillement.'),
            F('Elle augmente', 'Ce serait un fluide rhéoépaississant.'),
            F('Elle devient nulle dès les plus petits gradients', 'La viscosité ne s’annule pas : elle diminue, mais reste non nulle.'),
          ] },
      ],
      retenir: ['Newtonien : η constante ; courbe d’écoulement = droite passant par l’origine.', 'Pseudoplastique : η diminue quand γ̇ augmente ; la courbe d’écoulement s’incurve vers l’axe de γ̇.'],
    }),
  },
  {
    id: 'rheo-dose-forte', domaine: DOM, niveau: 2, titre: 'Un HEUR peut-il être thixotrope ?',
    construire: () => ({
      enonce: 'Le Coapur 3025 (HEUR) n’est pas thixotrope à dose normale. Remarque de la correction du TP : utilisé à haute concentration, un HEUR peut apporter de la thixotropie par des liaisons auto-associantes entre les molécules d’épaississant.',
      etapes: [
        { id: 'normal', titre: 'Dose normale', q: 'À dose normale, pourquoi le Coapur 3025 n’est-il pas thixotrope ?', aide: aideGants,
          o: [
            V('Sa structure ne dépend pas du gradient imposé : ses liaisons gant-latex restent en place (ou se reforment aussitôt)', 'Exact : aucune raison d’avoir un retour lent de la viscosité.'),
            F('Il n’a aucune liaison', 'Il a des liaisons associatives gant-latex.'),
            F('Ses liaisons gant-latex se rompent définitivement au cisaillement', 'Ces liaisons physiques sont réversibles : elles ne se rompent pas définitivement.'),
            F('Il est trop dilué pour être mesuré', 'La dose n’empêche pas la mesure.'),
          ] },
        { id: 'forte', titre: 'Dose forte', q: 'À forte concentration, quelles liaisons expliquent une thixotropie modérée ?', aide: 'Quelles liaisons sont lâches, cèdent au cisaillement et se reforment lentement ?',
          o: [
            F('Des liaisons covalentes entre chaînes', 'Les liaisons covalentes ne se reforment pas : ce serait un réseau chimique.'),
            V('Des liaisons auto-associantes entre gants de molécules voisines', 'Exact : lâches, elles se rompent à haut gradient et se reforment lentement quand γ̇ diminue.'),
            F('Des liaisons associatives gant-latex uniquement', 'Elles restent en place à haut gradient : elles ne créent pas la thixotropie.'),
            F('Aucune : le HEUR n’est jamais thixotrope', 'La correction du TP indique le contraire pour un HEUR à haute concentration.'),
          ] },
      ],
      retenir: ['Thixotropie = retour lent de la viscosité après cisaillement.', 'Elle vient de liaisons auto-associantes (lâches) : celles du HASE, et celles d’un HEUR à forte concentration.'],
    }),
  },
  {
    id: 'rheo-peintures', domaine: DOM, niveau: 2, titre: 'Deux peintures du commerce : lire une rampe aller-retour',
    construire: (rng = Math.random) => {
      const k = rng() < 0.5 ? 'A' : 'B';
      const m = PEINTURES_MESUREES[k];
      const i = (g) => GAMMAS_PEINTURES.indexOf(g);
      const ligne = (g) => [nb(g), nb(PEINTURES_MESUREES.A.aller[i(g)]), nb(PEINTURES_MESUREES.A.retour[i(g)]), nb(PEINTURES_MESUREES.B.aller[i(g)]), nb(PEINTURES_MESUREES.B.retour[i(g)])];
      const e1 = m.aller[i(1)], e300 = m.aller[i(300)];
      const r = e1 / e300;
      const perte = (k2) => (1 - PEINTURES_MESUREES[k2].retour[i(1)] / PEINTURES_MESUREES[k2].aller[i(1)]) * 100;
      const pA = Math.round(perte('A')), pB = Math.round(perte('B'));
      const pk = Math.round(perte(k));
      return {
        enonce: 'Deux peintures du commerce ont été mesurées au viscosimètre LAMY RM100+ (mobile MS-R3, environ 22 °C) : le gradient de vitesse monte de 1 à 300 s⁻¹ (aller), puis redescend de 300 à 1 s⁻¹ (retour), avec 2 s par palier. Tableau des viscosités mesurées, en mPa·s.',
        tableau: { entetes: ['γ̇ (s⁻¹)', 'A aller', 'A retour', 'B aller', 'B retour'], lignes: [1, 10, 40, 300].map(ligne) },
        etapes: [
          { id: 'profil', titre: 'Comportement', q: 'Quel est le comportement des deux peintures sur la montée (aller) ?',
            aide: 'Regarde comment la viscosité évolue quand le gradient passe de 1 à 300 s⁻¹.',
            o: [
              F('Newtonien : η constante', 'Non : η passe d’environ 20 000 à moins de 1 000 mPa·s.'),
              V('Rhéofluidifiant : η diminue quand γ̇ augmente', 'Exact : la structure de la peinture se défait sous cisaillement.'),
              F('Rhéoépaississant : η augmente avec γ̇', 'Non : les valeurs diminuent.'),
            ] },
          { id: 'rapport', titre: 'Rapport de viscosités', q: `Calculer le rapport frac(η(1 s⁻¹)|η(300 s⁻¹)) de la peinture ${k} sur la branche aller.`,
            aide: 'Divise la viscosité à 1 s⁻¹ par celle à 300 s⁻¹ (lues dans la colonne « aller »).',
            type: 'saisie',
            champs: [{ id: 'rapport', lib: 'frac(η(1 s⁻¹)|η(300 s⁻¹))', u: SANS_UNITE, vrai: r, tol: 0.05 }],
            expl: `${nb(e1)} / ${nb(e300)} = ${nb(r, 1)} : la viscosité de la peinture ${k} est divisée par environ ${nb(r, 0)} entre le pot (bas gradient) et l’application (haut gradient).` },
          { id: 'hysteresis', titre: 'Aller et retour', q: 'Au retour, à un même gradient, la viscosité est plus faible qu’à l’aller, surtout à bas gradient. Comment l’interpréter ?',
            aide: 'Que fait la structure de la peinture quand on la cisaille puis qu’on réduit le gradient : se reforme-t-elle instantanément ?',
            o: [
              F('La peinture a séché pendant la mesure', 'Une mesure de quelques dizaines de secondes ne change pas la composition de la peinture.'),
              V('La structure détruite par le cisaillement ne se reforme qu’en partie pendant la mesure : thixotropie', 'Exact : le retour lent de la viscosité est la signature d’un produit thixotrope.'),
              F('Le produit est rhéoépaississant', 'Un produit rhéoépaississant verrait sa viscosité augmenter avec le gradient.'),
              F('Les deux branches devraient toujours être identiques', 'Elles ne le sont que pour un produit non thixotrope : ici la boucle d’hystérésis révèle une mémoire de la structure.'),
            ] },
          { id: 'perte', titre: 'Taux de perte', q: `Calculer la perte relative de viscosité de la peinture ${k} à 1 s⁻¹ entre l’aller et le retour : frac(η aller − η retour|η) aller × 100.`,
            aide: 'Prends les deux valeurs à γ̇ = 1 s⁻¹ dans les colonnes « aller » et « retour » de la peinture. Résultat en pourcentage.',
            type: 'saisie',
            champs: [{ id: 'perte', lib: 'Perte relative à 1 s⁻¹', u: '%', vrai: perte(k), tol: 0.05 }],
            expl: `(${nb(m.aller[i(1)])} − ${nb(m.retour[i(1)])}) / ${nb(m.aller[i(1)])} × 100 ≈ ${nb(pk)} %. Hypothèse : on compare des viscosités mesurées au même gradient, 2 s après le palier précédent.` },
          { id: 'compare', titre: 'Comparaison', q: 'Laquelle des deux peintures est la plus thixotrope, d’après cette perte relative à 1 s⁻¹ ?',
            aide: `Compare les pertes : A ≈ ${nb(pA)} %, B ≈ ${nb(pB)} %.`,
            o: [
              F('La peinture A', `Sa perte relative (environ ${nb(pA)} %) est plus faible que celle de B.`),
              V('La peinture B', `Exact : environ ${nb(pB)} % de perte contre ${nb(pA)} % pour A : elle retrouve moins vite sa structure.`),
              F('Elles sont identiques', 'Les deux boucles n’ont pas la même ouverture.'),
            ] },
        ],
        retenir: ['Une rampe aller-retour montre le caractère rhéofluidifiant (η baisse quand γ̇ monte) et la thixotropie (boucle d’hystérésis : le retour est sous l’aller).', 'Plus la boucle est ouverte à bas gradient, plus la structure se reforme lentement.'],
      };
    },
  },
  {
    id: 'rheo-pot-mur', domaine: DOM, niveau: 2, titre: 'Du pot au mur : sédimentation, coulure et tendu',
    construire: (rng = Math.random) => {
      const D = [5, 8, 10, 15][Math.floor(rng() * 4)];          // µm, grain de carbonate de calcium
      const eta = [1.5, 2.0, 3.0][Math.floor(rng() * 3)];         // Pa·s, peinture quasi newtonienne
      const jours = 0.10 / vitesseStokes(eta, { d: D * 1e-6, rhoS: 2700 }) / 86400;
      return {
        enonce: `Une peinture mate est épaissie avec un seul HEUR (quasi newtonien) : sa viscosité vaut ${nb(eta, 1)} Pa·s à tous les gradients. Elle contient des grains de carbonate de calcium de diamètre D = ${nb(D)} µm (masse volumique 2 700 kg/m³) ; la phase liquide a une masse volumique de 1 000 kg/m³. Loi de Stokes : v = frac((ρ_s − ρ_f) × D² × g|18 × η), avec g = 9,8 N/kg ; 1 jour = 86 400 s.`,
        etapes: [
          { id: 'sedim', titre: 'Sédimentation en pot', q: 'En combien de jours un grain descend-il de 10 cm dans le pot ?',
            aide: 'Convertis D en mètres, calcule v en m/s avec la loi de Stokes, puis t = frac(H|v) avec H = 0,10 m, et convertis en jours.',
            type: 'saisie', champs: [{ id: 'jours', lib: 'Durée', u: 'jours', vrai: jours, tol: 0.05 }],
            expl: `v = frac((2 700 − 1 000) × (${nb(D)} × 10^(−6))² × 9,8|18 × ${nb(eta, 1)}) ; t = frac(0,10|v) ≈ ${nb(jours, jours < 10 ? 1 : 0)} jours : un pot stocké quelques mois aura un dépôt au fond.` },
          { id: 'mur', titre: 'Sur le mur', q: 'Sur un mur, la peinture se tend parfaitement mais elle coule. Que lui manque-t-il ?',
            aide: 'Que fait la viscosité d’un fluide quasi newtonien une fois le rouleau arrêté ?',
            o: [
              F('Une viscosité plus forte au rouleau, à haut gradient', 'Elle rendrait l’application plus pénible et gênerait le tendu, sans agir sur le repos.'),
              V('Une viscosité qui remonte au repos, assez lentement', 'Un réseau qui se reforme progressivement (HASE thixotrope) laisse d’abord la peinture se tendre, puis freine la coulure.'),
              F('Une tension superficielle plus faible, pour moins tirer le film', 'C’est la tension superficielle qui efface les traces : la baisser nuirait au tendu.'),
            ] },
          { id: 'choix', titre: 'Choix de l’additif', q: 'Quel additif ajouter au HEUR pour régler à la fois la sédimentation et la coulure ?',
            aide: 'Les deux défauts se jouent au repos, à bas gradient.',
            o: [
              V('Un HASE, qui épaissit surtout à bas gradient', 'Le HASE apporte la viscosité au repos (pot, mur) ; le HEUR garde la viscosité au rouleau : les deux se combinent.'),
              F('Un second HEUR, quasi newtonien lui aussi', 'Il augmenterait la viscosité à tous les gradients, y compris au rouleau.'),
              F('Un solvant de coalescence, pour fluidifier le film', 'Un coalescent agit sur la formation du film, pas sur la tenue en pot ni sur la coulure.'),
            ] },
        ],
        retenir: ['La sédimentation en pot et la coulure se jouent à bas gradient ; l’application, à haut gradient.', 'Un retour lent de la structure (thixotropie) laisse la peinture se tendre avant de l’empêcher de couler.'],
      };
    },
  },
];
