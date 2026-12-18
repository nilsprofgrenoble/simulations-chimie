// Exercices retirés des parcours après revue de conformité au programme (TSTL) : la clé est celle du suivi (« 37:prevoir:id », « 77:plausible:id », « 36:id »).
// Retrait réversible : l'exercice reste dans le code, il n'est simplement plus proposé ; son code affiché ne change pas.
export const RETIRES = new Set([
  // Complément du 15 déc. (soir) : CO₂ dissous chiffré (loi de Henry, hors programme), tampon après ajout et préparation par rapport (Henderson non au programme),
  // Euler avec poussée d'Archimède, RMN (règle des n+1, intégration) sans phrase retrouvée, vecteurs vitesse et accélération (TG) sans phrase TG retrouvée, déchets chiffrés
  '34:tampstl-sapp-prepa', '34:co2dis-sapp-eau', '34:co2dis-sapp-milieu', '34:tampstl-sapp-ajout', '36:tampstl-ajout', '36:tampstl-prepa',
  '77:plausible:eul-val-euler', '36:eul-pas', '37:prevoir:rmns-ana-multiplicite', '36:rmn-int', '36:vac-calcul', '34:str-sapp-dechets',
  // Tri du 15 déc. 2026 (règle de Nils : sans phrase exacte du programme, énoncé ambigu ou science douteuse = retiré ; réversible)
  // 2GT : durées de reflux, masse de poudre / nombre d'essais (aucune capacité)
  '34:syn2gt-sapp-duree', '34:test2gt-sapp-poudre',
  // TG : tampon chiffré, polymère (nombre de motifs), pH d'un acide faible par formule, dilution d'acide faible, doublon de dilution, tampon dilué
  '34:tmp-sapp-ajout', '34:tmp-sapp-prepa', '36:tmp-calcul', '34:pol-sapp-pvc', '77:plausible:pol-val-naturel',
  '34:ab-acf-sapp-ph', '37:relation:ab-rel-ph-acide-faible', '37:hypothese:ab-hyp-ph-acide-faible', '77:plausible:ab-ph-formule-base', '77:plausible:ab-acf-ph-trop-bas',
  '36:ab-acf-rea-dilution', '37:prevoir:ab-dilution-acide-faible', '77:plausible:ab-ph-equivalence-ok', '37:prevoir:ab-tamp-ana-dilution', '37:prevoir:tmp-ana-dilution',
  // Extraction : coefficient de distribution et passes successives
  '34:extrac-sapp-distrib', '34:extrac-sapp-passes', '36:extrac-partage', '77:plausible:extrac-val-pH',
  // Régulation, signaux, mesure : bande proportionnelle, hystérésis, Shannon, sonde du 1er ordre, décalage constant, gain
  '37:prevoir:reg-bande-proportionnelle', '37:prevoir:reg-hysteresis-double', '37:prevoir:sig-prev-repliement', '77:plausible:sig-shannon-insuffisant', '37:prevoir:sig-prev-rampe-retard', '37:prevoir:decalage-constant', '37:prevoir:gain',
  // Sommateur, plage du CAN, saturation
  '37:prevoir:amp-ana-negatif', '37:prevoir:amp-ana-continu', '34:amp-sapp-plage', '77:plausible:amp-val-sat', '36:amp-decalage',
  // Cristallisation sous pression, deux mesures de champ, effet Doppler (limites), calcul Doppler
  '77:plausible:crist-buchner-pression', '77:compat:deux-mesures-champ', '37:prevoir:dopg-derriere', '37:prevoir:dopg-limite', '36:dopg-calcul',
  // 1STL : énergie et durée de chauffe du bain (aucune capacité thermique en 1STL)
  '34:tor1-sapp-montee',
  // Gravitation et poids en TSTL PCM (loi de gravitation non citée ; poids : aucune phrase propre à la terminale)
  '37:prevoir:grv-ana-reciproque', '37:prevoir:grv-ana-distance', '37:prevoir:grv-ana-masse', '37:prevoir:grv-ana-altitude', '77:plausible:grv-val-force', '77:plausible:grv-val-poids', '36:grv-force', '36:grv-poids',
  // Loi de Malus (SAPP801/802), retirée sur la règle du 15 déc. malgré le balisage « pour aller plus loin » du 10 déc.
  '34:pol-sapp-malus',
  // Loi de Malus ; modulation d'amplitude et circuit RLC accordé (sélectivité) ; formule d'une tache de diffraction pour un disque optique
  '36:pol-malus', '37:prevoir:por-ana-modul', '37:prevoir:por-ana-accord', '37:prevoir:por-ana-voisine', '77:plausible:por-val-accord', '36:por-accord', '36:por-selectivite',
  '36:cap-diam', '36:cap-rap', '77:plausible:cap-val-on',
  // Poussée d'Archimède ; looping (vitesse minimale au sommet) ; loi de Henry (CO₂ dissous) ; composé méso ; tan i pour l'incertitude de l'indice
  '37:prevoir:eul-ana-poussee', '37:prevoir:eul-ana-vlim', '77:plausible:eul-val-a0', '36:eul-lim', '36:co2dis-henry', '36:co2dis-milieu',
  '37:prevoir:stereo-ana-meso', '37:prevoir:ind-ana-incidence', '36:ind-refraction',
  '37:prevoir:lpg-ana-rayon', '37:prevoir:lpg-ana-hmin', '77:plausible:lpg-val-hmin', '36:lpg-hmin',
  // Looping (mouvement circulaire absent) ; doublons de « la masse ne compte pas » et « v² proportionnel à h » ; afficheur à segments ; triacide en doublon
  '37:prevoir:lpg-ana-masse', '37:prevoir:lpg-ana-bas-haut', '77:plausible:lpg-val-sommet', '36:lpg-vitesse',
  '37:prevoir:flp-ana-masse', '37:prevoir:flp-ana-vitesse', '36:lcd-seg', '37:prevoir:ab-ana-polyacide-pka',
  // Racine cubique à la main (Cr(OH)₃) : trop calculatoire pour un exercice de vraisemblance
  '77:plausible:hyd-val-racine',
  // Détail de peu d'intérêt (HO⁻ en milieu acide) ; chaîne de quatre calculs pour un simple jugement de vraisemblance ; conclusion qui suppose sin 2α non fourni
  '37:prevoir:kcd-ana-hydroxyde', '77:plausible:predo-val-pka-indicateur', '37:prevoir:clp-ana-angle',
  // Indice de stabilité inventé par le site ; extractions successives (coefficient de distribution D absent du programme)  ; comparaison de protocoles en « unités fictives »
  '36:sta-donneurs', '36:extrac-passes', '77:plausible:extrac-val-passes', '37:prevoir:extrac-ana-passes',
  '34:synthese-comparer-protocoles',
  // Calculs au-delà des capacités : cascade Beer + pKa, E(V) point par point, écart de potentiels par log(K/Qr), chaîne de 5 grandeurs, dilution à l'équilibre (exposants)
  // Luminosité d'un télescope (pupille de sortie D/G) hors programme
  '37:prevoir:tel-ana-oculaire',
  // Rendement par équation du second degré (x_éq) : calcul sans lien avec l'esprit de la filière
  '34:synthese-optimiser-xeq',
  // Trivial (m ∝ t) ; « charge moyenne » d'un hybride de résonance : au-delà de « identifier des formes mésomères »
  '37:prevoir:edp-ana-duree', '37:prevoir:meso-ana-carbonate', '36:meso-hybride', '37:prevoir:son2gt-niv-ana-plus-10', '77:plausible:son2gt-niv-val-deux-enceintes',
  // Doublons : même tampon + 1 mmol d'acide (ANA310 conservé) ; dilution d'une base forte (SAPP299-300 couvrent la dilution)
  '77:plausible:ab-tamp-ajout-acide', '37:prevoir:ab-ana-soude-dilution',
  // Doublons de proportionnalité ou de domaine de validité ; K' = √K sans enjeu expérimental
  '37:prevoir:sev-ana-coef', '77:plausible:cet-val-facteur', '77:plausible:cet-val-gamme', '37:prevoir:tcr-ana-prise', '37:prevoir:tix-ana-titrant',
  // Vision scotopique, champ d'un miroir plan, AFM, propagation d'incertitudes avec tan, réglage pour œil myope ; doublons de proportionnalité
  '37:prevoir:phm-ana-nuit', '77:plausible:lunet-val-reglage-myope', '77:plausible:obs-val-afm', '36:mir-plan', '77:plausible:ind-val-incertitude',
  '37:prevoir:pol-ana-analyseur', '37:prevoir:pxt-ana-pente', '37:prevoir:jou-ana-duree',
  '36:predo-beer', '36:tpt-potentiel-calcul', '36:sev-qr-calcul', '36:kcd-ka-calcul', '37:prevoir:sev-ana-dilution',
  // Pertes de charge : formule de Darcy (λ·L/d·½ρv²) hors programme, extrapolation ∝ Q³
  '77:plausible:flu-pertes-conduite', '77:plausible:flu-pertes-conduite-ok', '37:prevoir:pertes',
  // Transport des fluides (revue du 13 déc. 2026 après le DS, accord de Nils) : comparaisons d'incertitudes hors capacités du chapitre (VAL120, VAL115),
  // Torricelli + écart normalisé (VAL137) ; doublon moins bon de REA380 sans formule littérale d'abord (REA366)
  '77:compat:debit-2methodes', '77:compat:rho-eau', '77:compat:flu-jet-torricelli', '36:flu-iso3',
  // Retours de Nils du 17 déc. 2026 (relecture) : COP maximal de Carnot (SAPP122-123, du calcul et pas du S'APP ; la réponse fait 3 lignes), Stokes (SAPP927), bande IR et masse réduite (SAPP660)
  '34:thermo-limite', '34:pac-catalogue', '34:rheo-pot-mur', '34:hook-sapp-bande',
  // Chasse aux calculs dans les S'APP (17 déc. 2026) : S'APP = repérer données, grandeur cherchée, relation, unités, JAMAIS de calcul numérique. Retirés quand le calcul est le cœur de l'exercice
  // (règle du cap : en cas de doute, on retire). Réversible : retirer la clé d'ici. Pas de calcul → script `scripts/controle-sapp-sans-calcul.mjs`.
  '34:bilan-photoresistance', '34:pac-bilan', '34:synthese-rendement', '34:meca-biot', '34:cinet-profil', '34:tr-profil', '34:rheo-peintures',
  '34:sec-sapp-durcisseur', '34:lab-sapp-tolerance', '34:lmt-sapp-bande', '34:fluo-sapp-lueur', '34:frigo-chambre', '34:chro-sapp-indicateur', '34:flm-sapp-excites', '34:icp-sapp-source', '34:frx-sapp-element',
  // Tri des choix de prof du 17 déc. 2026 (règle : en cas de doute, on retire) : VAL1028 (1STL, « Une eau qui bout à 92 °C ») repose sur l'effet de la pression sur θéb, absent du programme de 1STL (seulement « évaluer la température de changement d'état »)
  '77:plausible:idt1-val-teb',
  // Relecture du 18 déc. : signe de ΔrS° du calcaire (BTS 441) : aucune capacité « prévoir le signe » dans le référentiel
  '37:prevoir:eqt-ana-signe-s',
  // Retour de Nils du 18 déc. (11 h 10) : en formulation, rester en qualitatif : REA460 (sim 454, choc et indice d’usure) retiré
  '36:emec-calcul',
  // Conversation A du 18 déc. : formulation en qualitatif, REA retirés : 448 (REA454, contrainte d’arrachement et pelage)
  '36:adh-calcul',
  // idem : 449 (REA455), 450 (REA456), 451 (REA457), 453 (REA459), 444 (REA450)
  '36:rmat-calcul',
  '36:psup-calcul',
  '36:lgv-calcul',
  '36:fpf-calcul',
  '36:vcov-calcul',
]);

// S'APP sans calcul (17 déc. 2026). Deux cas où l'exercice reste mais l'étape de calcul disparaît (réversible : vider ces tables) :
//  • situations à étapes : étape de saisie calculée enlevée quand les autres étapes tiennent seules ; clé = id de la situation, valeur = ids des étapes enlevées ;
//  • énoncés à données : les « grandeurs à calculer » (objets {nom, expr, val, u}, champ de saisie) deviennent de simples pistes écrites (« Pour la suite : avant d'appliquer la formule, il faudra calculer… »).
export const ETAPES_CALCUL_RETIREES = {
  'synthese-temps-demi': ['t12'], 'regio-barrieres': ['ecart'], 'rheo-thixol': ['rapport'], 'rheo-3itt': ['regen'], 'rheo-ase': ['rapport'], 'mtm-sapp-eclairage': ['diff'],
  'synthese-catalyseur-piege': ['t12'], 'rheo-famille': ['rapport'], 'xyy-sapp-purete': ['purete'], 'ads-sapp-filtres': ['trans'], 'for-cov-sapp-formule': ['calc'],
};
export const sansCalculSituation = s => {
  const ids = ETAPES_CALCUL_RETIREES[s.id];
  return !ids ? s : { ...s, construire: (...a) => { const r = s.construire(...a); return { ...r, etapes: r.etapes.filter(e => !ids.includes(e.id)) }; } };
};
export const sansCalculEnonce = def => ({
  ...def,
  build: (p, q) => {
    const b = def.build(p, q);
    return (b.derivees || []).some(d => d && typeof d === 'object')
      ? { ...b, derivees: b.derivees.map(d => (d && typeof d === 'object' ? (d.expr ? `${d.nom} : ${d.expr}` : d.nom) : d)) }
      : b;
  },
});
export const sansRetires = (prefixe, familles) => familles.map(f => ({ ...f, liste: f.liste.filter(x => !RETIRES.has(`${prefixe}:${f.id}:${x.id}`)) })).filter(f => f.liste.length);
