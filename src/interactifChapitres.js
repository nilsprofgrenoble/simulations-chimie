// ═══════════════════════════════════════════════════════════════════
//  Questions interactives (au doigt, dessiner, composer un bécher, TP raté) : à quel chapitre et à quelle capacité chacune appartient.
//  Clé = activité (sans « -doigt »). Valeur = liste de « chapitre sousTheme capBanque » séparés par des virgules.
//    sousTheme : sous-thème de la page du chapitre (sousThemes.js) ;
//    capBanque : capacité de la banque de questions en direct du chapitre (directBanque.js). « = » : même nom que le sous-thème ;
//                absent : le chapitre n'a pas de banque (1re STL, matériaux, polymères).
//  Une nouvelle activité doit être ajoutée ici (interactifChapitres.test.mjs échoue sinon).
// ═══════════════════════════════════════════════════════════════════
export const RATTACHEMENTS = {
  'veq-eau-oxygenee': '1g-evolution titrage =, tstl-oxydoreduction tcr-calcul calc-direct, bts-titrages potentiometrie =',
  'veq-acide-oxalique': 'tstl-acides-bases titrage equiv',
  'veq-fer-permanganate': 'tstl-oxydoreduction tcr-calcul calc-direct, bts-titrages potentiometrie =',
  // Montre du doigt
  fusion: '2gt-transformation-physique noms =',
  palier: '2gt-transformation-physique energie =',
  chrono: '2gt-mouvement vecteur-vitesse =',
  'reflux-eau': '2gt-transformation-chimique reflux =, stl1-reactions-synthese reflux-coulee',
  decantation: '1g-synthese purification =, stl1-separation-purification extrsolv-realiser',
  indicateur: '1g-evolution titrage =, stl1-analyses tit1-pka-indic',
  'ir-carbonyle': '1g-organique infrarouge =, tg-composition infrarouge =',
  pendule: '1g-energie-meca conservation =, stl1-pcm-mouvements int1-energie',
  looping: '1g-energie-meca conservation =',
  'equivalence-ph': 'tg-composition titrage-ph =, stl1-analyses tit1-equivalence, tstl-acides-bases titrage ve',
  'equivalence-sigma': 'tg-composition titrage-cdt =',
  'pile-oxydation': 'tg-etat-final piles =, tstl-pcm-oxydoreduction pile-polarite =',
  parabole: 'tg-newton pesanteur =',
  'charge-rc': 'tg-circuit-rc charge =',
  'site-accepteur': 'tg-synthese strategie =, tstl-synthese-organique meca-bases =, bts-mecanismes type =',
  'site-donneur': 'tg-synthese strategie =, tstl-synthese-organique meca-bases =, bts-mecanismes type =',
  'ccm-ester': 'stl1-separation-purification ccmpur-principe, tstl-synthese-organique suivi-ccm ccm',
  'distillation-thermometre': 'stl1-separation-purification dsimple-realiser, tstl-distillation tp =',
  venturi: 'tstl-fluides bernoulli venturi, tg-fluides venturi =',
  paroi: 'tstl-thermique paroi rth-plane',
  'contre-courant': 'tstl-thermique echangeur co-contre',
  binaire: 'tstl-distillation diagramme =',
  actionneur: 'tstl-regulation boucle elements',
  'pile-argent': 'tstl-pcm-oxydoreduction pile-polarite =',
  mouillage: 'bts-mouillage tension-angle =',
  derive: 'bts-mesures qualification =',
  cosy: 'bts-rmn autres =',
  'rmn-ch2': 'bts-rmn multiplicite =',
  'etat-transition': 'bts-mecanismes etape-lente =',
  'produit-rapide': 'bts-cinetique allylique =',
  fluorescence: 'bts-spectro fluo-perrin =',
  ternaire: 'bts-tensioactifs ternaire =',
  noeud: '2gt-circuits noeuds =',
  'reaction-table': '2gt-forces support =, 1g-mouvement forces-depuis-mouvement =',
  'noyau-neutrons': '2gt-microscopique noyau =',
  pipette: '2gt-solutions dilution =, stl1-pcm-solutions sol1-dilution',
  'lentille-image': '1g-lentille position =, stl1-image-photo lent1-image',
  'champ-intense': '1g-champ lignes =',
  proton: '1g-champ champ-e =, tg-newton condensateur =',
  electron: '1g-champ champ-e =, tg-newton condensateur =',
  'photon-energie': '1g-lumiere photon =',
  'pression-vanne': 'tstl-fluides pertes bernoulli-pertes',
  'microscope-image': 'tstl-ondes-observer microscope =',
  'lunette-image': 'tstl-ondes-observer lunette =',
  'chromato-retenue': 'bts-chromatographie cpg =',
  'hors-limite': 'bts-mesures qualification =',
  isoreponses: 'bts-plans isoreponses =',
  diacide: 'tstl-acides-bases polyacides poly, bts-titrages acide-base =',
  'puissance-max': 'stl1-chaine-mesure capt-caracteristique, tstl-pcm-energie-electrique caracteristique =',
  dispersion: '2gt-mesure dispersion =, 1g-mesure variabilite =',
  'isolant-profil': 'tstl-thermique paroi isolant',
  'conducteur-profil': 'tstl-thermique paroi rth-plane',
  'conduction-piece': 'tstl-thermique modes =',
  'convection-piece': 'tstl-thermique modes =',
  'rayonnement-piece': 'tstl-thermique modes =',
  'debit-section': 'tstl-fluides conservation =',
  'pression-verticale': 'tstl-fluides statique =',
  'pac-evaporateur': 'tstl-thermique pac pac-principe',
  'pac-compresseur': 'tstl-thermique pac pac-principe',
  'pac-detendeur': 'tstl-thermique pac adiabatique',
  'therm-mur-pari': 'tstl-thermique paroi rth-globale',
  'therm-isolant-pari': 'tstl-thermique paroi rth-globale',
  'therm-ebullition-pari': 'tstl-thermique chaudiere chaudiere-p',
  'therm-contre-pari': 'tstl-thermique echangeur co-contre',
  'pac-puissance': 'tstl-thermique pac conservation',
  'refraction-vitesse': '2gt-lumiere indice =',
  'demi-vie': 'tg-evolution-temporelle decroissance =, tstl-pcm-radioactivite rad-loi loi',
  'predominance-acetate': 'stl1-pcm-acides-bases ab1-predominance, tg-etat-final predominance =, tstl-pcm-reactions-acido-basiques predominance =',
  'predominance-ammonium': 'stl1-pcm-acides-bases ab1-predominance, tg-etat-final predominance =, tstl-pcm-reactions-acido-basiques predominance =',
  'bille-flotte': '2gt-solutions masse-volumique =',
  'demi-equivalence': 'stl1-analyses tit1-pka-indic, tstl-acides-bases titrage pka-courbe',
  'eau-distillation': '2gt-transformation-chimique reflux =, stl1-separation-purification dsimple-realiser, tstl-distillation tp =',
  'raie-violette': '1g-lumiere photon =, tg-images-photons photoelectrique =, stl1-pcm-ondes oem1-photon',
  'oeil-lunette': 'tstl-ondes-observer lunette =',
  'bande-carbonyle': 'tg-composition infrarouge =, tstl-spectroscopies ir-identifier ir, bts-spectro ir-comparer =',
  'phase-dense': 'bts-tensioactifs winsor =',
  'thixotropie-retour': 'bts-rheologie thixotropie =',
  retention: 'bts-chromatographie cpg =, tstl-synthese-organique suivi-ccm ccm',
  // Pari dessiné
  'titrage-ph-tg-guide-v1-pari': 'tg-composition titrage-ph =',
  'conductimetrie-tg-guide-v1-pari': 'tg-composition titrage-cdt =',
  'vitesse-ordre1-tg-guide-v1-pari': 'tg-evolution-temporelle ordre1 =',
  'ab-titrage-guide-v1-pari': 'tstl-acides-bases titrage pka-courbe',
  'suivi-cinetique-guide-v1-pari': 'tstl-oxydoreduction sev-cinetique cinetique',
  'titrage-precipitation-tstl-guide-v1-pari': 'tstl-conductivite precip-allure allure-pr',
  'titrage-potentiometrique-tstl-guide-v1-pari': 'tstl-oxydoreduction tpt-courbe courbe',
  'tit1-guide-p1-pari': 'stl1-analyses tit1-equivalence',
  'cin1-guide-p1-pari': 'stl1-pcm-cinetique cin1-vitesse',
  'rheo-courbes-pari': 'bts-rheologie comportements =',
  'tensioactifs-guide-v1-pari': 'bts-tensioactifs cmc =',
  'rmat-guide-v1-pari': 'bts-materiaux rmat-traction',
  'bcin-guide-v1-pari': 'bts-cinetique bcin-suivi conditions',
  'dsc-guide-v1-pari': 'bts-polymeres poly-dsc',
  'itt3-v1-pari': 'bts-rheologie itt =',
};
// Bécher à composer et TP raté : une entrée par jeu (toutes les étapes ou tous les groupes vont au même endroit).
export const PAR_JEU = {
  'invisible-conductimetrie': 'tg-composition titrage-cdt =',
  'invisible-acide-faible': 'stl1-analyses tit1-equivalence, tstl-acides-bases titrage equiv',
  'invisible-precipitation': 'tstl-conductivite precip-equation allure-pr',
  'invisible-diiode': '1g-evolution titrage =',
  'invisible-acide-oxalique': 'tstl-acides-bases titrage equiv',
  'invisible-fer-permanganate': 'tstl-oxydoreduction tcr-calcul calc-direct, bts-titrages potentiometrie =',
  'rate-conductimetrie': 'tg-composition titrage-cdt =',
  'rate-tit1': 'stl1-analyses tit1-methodes',
  'rate-ab': 'tstl-acides-bases titrage protocole',
  'rate-electro': 'bts-titrages potentiometrie =',
  'rate-dosage': '1g-evolution spectro =, bts-etalonnage droite =',
};

/** Lieux d'une activité : [{ chap, sousTheme, cap }] (cap absent si le chapitre n'a pas de banque). */
export const lieuxDe = cle => {
  const c = String(cle || '');
  const texte = RATTACHEMENTS[c] || RATTACHEMENTS[c.replace(/-doigt$/, '')]
    || Object.entries(PAR_JEU).find(([jeu]) => c.startsWith(`${jeu}-`))?.[1] || '';
  return texte.split(',').map(s => s.trim()).filter(Boolean).map(s => {
    const [chap, sousTheme, cap] = s.split(' ');
    return { chap, sousTheme, ...(cap ? { cap: cap === '=' ? sousTheme : cap } : {}) };
  });
};
