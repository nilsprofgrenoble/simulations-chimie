import { useState, useEffect, Suspense } from "react";
import { premiereSeanceDemandee } from "./simulations/directEtapes";
import { IconeFichier } from "./IconeFichier";
import { resteDuNiveau } from "./couverture";
import { BandeauContexte } from "./commun";
import { CONTEXTES } from "./contextes";
import { Pic, Emo, PictosSprite } from "./Pictos";
import { LogoPaillasse } from "./Logo";
import { ongletDocument, lireCopie } from "./ouvertureFenetre";
import { ouvrirSignalement } from "./signalement";
import { ToastRecompense } from "./ToastRecompense";
import FenetreClassement from "./FenetreClassement";
import { useSession, restaurer, estEleve, estProf } from "./serveur";
import { NoterEvenement } from "./simulations/DefisProf";
import { chapitreDe, chapitresDuNiveau, confierNavigation, noterChapitreVu, SIMS_HORS_MENU, OUTILS_DE_CHAPITRE, TOUS_LES_NIVEAUX } from "./chapitres";
import { EN_RECOLTE, finRecolte, capturerFigure, envoyerFigure } from "./fiches";
import { SuiviTemps, nomsSim, simsCachees } from "./suivi";
import { niveauxSim } from "./lectureSonore";
import { ModeParDefaut } from "./ModeParDefaut";
import { BandeauAmi } from "./DefiAmi";
import { ModeProjection } from "./ModeProjection";
import { ProchaineEtape } from "./ProchaineEtape";
import { EnTete } from "./EnTete";
import { PiedDePage } from "./PiedDePage";
import { SignalerProbleme } from "./SignalerProbleme";
import { Calculatrice } from "./Calculatrice";
import IndicesDefilement from "./IndicesDefilement";
import SceneGuide from "./SceneGuide";
import { AccueilPortes } from "./AccueilPortes";
import ZoomSchema from "./ZoomSchema";
import RepliMontage from "./RepliMontage";
import { OutilSansCompte } from "./OutilSansCompte";
import { resoudreCode } from "./resoudreCode";
import { DESCRIPTIONS } from "./descriptions";
import { aAdressePropre, cheminSimulation, cheminChapitre, cheminChapitres, chapDeLUrl, idDepuisChemin, simDeLUrl } from "./slugs";
import { referencementChapitre, chapitreIndexable, LISTE_CHAPITRES, referencementSimulation, ADRESSE_SITE, TITRE_ACCUEIL, DESCRIPTION_ACCUEIL, ARDUINO_SERIE } from "./referencement";
import { paresseux, EnChargement } from "./chargement";
import { chargerPlotly, SIMS_PLOTLY } from "./bibliotheques";
// Bandeau des questions en direct : utile seulement à un élève connecté ; chargé à part (il entraîne les banques d'exercices)
const BandeauDirectCharge = paresseux(() => import("./simulations/BandeauDirect"), "BandeauDirect");
function BandeauDirect({ naviguer }) {
  const sess = useSession();
  return estEleve(sess) ? <Suspense fallback={null}><BandeauDirectCharge naviguer={naviguer} /></Suspense> : null;
}
// Accueil d’un élève : la préparation de son prochain contrôle (chargé à part, il entraîne le catalogue des exercices)
const RappelControleCharge = paresseux(() => import("./simulations/RappelControle"), "RappelControle");
const SimulationAptitude = paresseux(() => import("./simulations/Aptitude"), "SimulationAptitude");
const Simulation1 = paresseux(() => import("./simulations/Avancement"), "Simulation1");
const SimulationDosageEtalonnage = paresseux(() => import("./simulations/DosageEtalonnage"), "SimulationDosageEtalonnage");
const BeerLambert1G = paresseux(() => import("./simulations/BeerLambert1G"), "BeerLambert1G");
const SimulationBernoulli = paresseux(() => import("./simulations/Bernoulli"), "SimulationBernoulli");
const SimulationCLHP = paresseux(() => import("./simulations/CLHP"), "SimulationCLHP");
const SimulationCPG = paresseux(() => import("./simulations/CPG"), "SimulationCPG");
const SimulationCPGSM = paresseux(() => import("./simulations/CPGSM"), "SimulationCPGSM");
const Simulation8 = paresseux(() => import("./simulations/ChaineMesure"), "Simulation8");
const Simulation7 = paresseux(() => import("./simulations/Cristallisation"), "Simulation7");
const SimulationEtalonnageInterne = paresseux(() => import("./simulations/EtalonInterne"), "SimulationEtalonnageInterne");
const Simulation4 = paresseux(() => import("./simulations/Hansen"), "Simulation4");
const Simulation9 = paresseux(() => import("./simulations/InterLaboratoire"), "Simulation9");
const SimulationPeinture = paresseux(() => import("./simulations/Peinture"), "SimulationPeinture");
const Simulation6 = paresseux(() => import("./simulations/PointFonctionnement"), "Simulation6");
const SimulationCAN = paresseux(() => import("./simulations/QuantumCAN"), "SimulationCAN");
const Simulation5 = paresseux(() => import("./simulations/RegulationNiveau"), "Simulation5");
const Simulation2 = paresseux(() => import("./simulations/TitrageDirect"), "Simulation2");
const SimulationTitrageIndirect = paresseux(() => import("./simulations/TitrageIndirect"), "SimulationTitrageIndirect");
const SimulationIEpH = paresseux(() => import("./simulations/IEpH"), "SimulationIEpH");
const Simulation3 = paresseux(() => import("./simulations/TitragesElectrochimiques"), "Simulation3");
const SimulationStatiqueFluides = paresseux(() => import("./simulations/StatiqueFluides"), "SimulationStatiqueFluides");
const SimulationDebits = paresseux(() => import("./simulations/DebitsFluides"), "SimulationDebits");
const SimulationVitesseDebit = paresseux(() => import("./simulations/VitesseDebit"), "SimulationVitesseDebit");
const SimulationEchangeur = paresseux(() => import("./simulations/Echangeur"), "SimulationEchangeur");
const SimulationChaudiere = paresseux(() => import("./simulations/Chaudiere"), "SimulationChaudiere");
const SimulationParoi = paresseux(() => import("./simulations/Paroi"), "SimulationParoi");
const SimulationBouilloire = paresseux(() => import("./simulations/Bouilloire"), "SimulationBouilloire");
const SimulationMouvementSti1 = paresseux(() => import("./simulations/Sti1Mouvement"), "SimulationMouvementSti1");
const SimulationPfdSti2d = paresseux(() => import("./simulations/Sti2dPfd"), "SimulationPfdSti2d");
const SimulationCircuitSti1 = paresseux(() => import("./simulations/Sti1Circuit"), "SimulationCircuitSti1");
const SimulationSignauxSti1 = paresseux(() => import("./simulations/Sti1Signaux"), "SimulationSignauxSti1");
const SimulationPuissancesSti2d = paresseux(() => import("./simulations/Sti2dPuissances"), "SimulationPuissancesSti2d");
const SimulationSpectreSti2d = paresseux(() => import("./simulations/Sti2dSpectre"), "SimulationSpectreSti2d");
const SimulationNiveauSti2d = paresseux(() => import("./simulations/Sti2dNiveau"), "SimulationNiveauSti2d");
const SimulationChoixSti2d = paresseux(() => import("./simulations/Sti2dChoix"), "SimulationChoixSti2d");
const SimulationAccuSti2d = paresseux(() => import("./simulations/Sti2dAccu"), "SimulationAccuSti2d");
const SimulationPacSti2d = paresseux(() => import("./simulations/Sti2dPac"), "SimulationPacSti2d");
const SimulationAntennesSti2d = paresseux(() => import("./simulations/Sti2dAntennes"), "SimulationAntennesSti2d");
const SimulationMesureSti1 = paresseux(() => import("./simulations/Sti1Mesure"), "SimulationMesureSti1");
const SimulationMesureSti2d = paresseux(() => import("./simulations/Sti2dMesure"), "SimulationMesureSti2d");
const SimulationPvSti2d = paresseux(() => import("./simulations/Sti2dPv"), "SimulationPvSti2d");
const SimulationLumiereSti1 = paresseux(() => import("./simulations/Sti1Lumiere"), "SimulationLumiereSti1");
const SimulationRadioSti2 = paresseux(() => import("./simulations/Sti2Radio"), "SimulationRadioSti2");
const SimulationFissionSti2 = paresseux(() => import("./simulations/Sti2Fis"), "SimulationFissionSti2");
const SimulationOndeSti1 = paresseux(() => import("./simulations/Sti1Onde"), "SimulationOndeSti1");
const SimulationOndesEmSti1 = paresseux(() => import("./simulations/Sti1Em"), "SimulationOndesEmSti1");
const SimulationMateriauxSti1 = paresseux(() => import("./simulations/Sti1Mat"), "SimulationMateriauxSti1");
const SimulationEnergieSti1 = paresseux(() => import("./simulations/Sti1Enj"), "SimulationEnergieSti1");
const SimulationRotationSti2 = paresseux(() => import("./simulations/Sti2Rot"), "SimulationRotationSti2");
const SimulationEtatSti2 = paresseux(() => import("./simulations/Sti2Etat"), "SimulationEtatSti2");
const SimulationRessortSti1 = paresseux(() => import("./simulations/Sti1Res"), "SimulationRessortSti1");
const SimulationAmylase = paresseux(() => import("./simulations/BbAmylase"), "SimulationAmylase");
const SimulationGlycemie = paresseux(() => import("./simulations/BbGlycemie"), "SimulationGlycemie");
const SimulationPouvoirCalorifique = paresseux(() => import("./simulations/Sti1Pc"), "SimulationPouvoirCalorifique");
const SimulationRendementSti1 = paresseux(() => import("./simulations/Sti1Tr"), "SimulationRendementSti1");
const SimulationLigneSti1 = paresseux(() => import("./simulations/Sti1Li"), "SimulationLigneSti1");
const SimulationPanneauSti1 = paresseux(() => import("./simulations/Sti1Pv"), "SimulationPanneauSti1");
const SimulationMesuresMatSti1 = paresseux(() => import("./simulations/Sti1Me"), "SimulationMesuresMatSti1");
const SimulationTableurSti2 = paresseux(() => import("./simulations/Sti2Tb"), "SimulationTableurSti2");
const SimulationDilutionSti2 = paresseux(() => import("./simulations/Sti2Dil"), "SimulationDilutionSti2");
const SimulationUltrasonsSti1 = paresseux(() => import("./simulations/Sti1Us"), "SimulationUltrasonsSti1");
const SimulationEnceinteSti1 = paresseux(() => import("./simulations/Sti1En"), "SimulationEnceinteSti1");
const SimulationPointageSti = paresseux(() => import("./simulations/Sti1Mv"), "SimulationPointageSti");
const SimulationTransfoSti2 = paresseux(() => import("./simulations/Sti2Tf"), "SimulationTransfoSti2");
const SimulationTransmissionSti2 = paresseux(() => import("./simulations/Sti2Ir"), "SimulationTransmissionSti2");
const SimulationPressionSti2 = paresseux(() => import("./simulations/Sti2Pres"), "SimulationPressionSti2");
const SimulationReseauSti2 = paresseux(() => import("./simulations/Sti2Res"), "SimulationReseauSti2");
const SimulationProtectionSti2 = paresseux(() => import("./simulations/Sti2Prot"), "SimulationProtectionSti2");
const SimulationPuissanceSti2 = paresseux(() => import("./simulations/Sti2Enj"), "SimulationPuissanceSti2");
const SimulationAcidoSti2 = paresseux(() => import("./simulations/Sti2Acb"), "SimulationAcidoSti2");
const SimulationCombustionSti1 = paresseux(() => import("./simulations/Sti1Combustion"), "SimulationCombustionSti1");
const SimulationCorrosionSti1 = paresseux(() => import("./simulations/Sti1Corrosion"), "SimulationCorrosionSti1");
const SimulationPileSti1 = paresseux(() => import("./simulations/Sti1Pile"), "SimulationPileSti1");
const SimulationIsolationSti2d = paresseux(() => import("./simulations/Sti2dIsolation"), "SimulationIsolationSti2d");
const SimulationForcesSti1 = paresseux(() => import("./simulations/Sti1Forces"), "SimulationForcesSti1");
const SimulationChaleurSti1 = paresseux(() => import("./simulations/Sti1Chaleur"), "SimulationChaleurSti1");
const SimulationParoisSti2d = paresseux(() => import("./simulations/ParoisSti2d"), "SimulationParoisSti2d");
const SimulationReponse = paresseux(() => import("./simulations/Reponse"), "SimulationReponse");
const SimulationDistillation = paresseux(() => import("./simulations/Distillation"), "SimulationDistillation");
const SimulationDiagramme = paresseux(() => import("./simulations/DiagrammeBinaire"), "SimulationDiagramme");
const SimulationRefractometre = paresseux(() => import("./simulations/Refractometre"), "SimulationRefractometre");
const SimulationMoteurPasAPas = paresseux(() => import("./simulations/MoteurPasAPas"), "SimulationMoteurPasAPas");
const SimulationMoteurCode = paresseux(() => import("./simulations/MoteurCode"), "SimulationMoteurCode");
const SimulationBoussole = paresseux(() => import("./simulations/Boussole"), "SimulationBoussole");
const SimulationDiffraction = paresseux(() => import("./simulations/Diffraction"), "SimulationDiffraction");
const SimulationSon = paresseux(() => import("./simulations/Son"), "SimulationSon");
const SimulationEchographe = paresseux(() => import("./simulations/Echographe"), "SimulationEchographe");
const SimulationRegioselectiviteHBr = paresseux(() => import("./simulations/RegioselectiviteHBr"), "SimulationRegioselectiviteHBr");
const SimulationCinetiqueThermoBTS = paresseux(() => import("./simulations/CinetiqueThermoBTS"), "SimulationCinetiqueThermoBTS");
const SimulationSubstitutionElimination = paresseux(() => import("./simulations/SubstitutionElimination"), "SimulationSubstitutionElimination");
const SimulationAdditionDibrome = paresseux(() => import("./simulations/AdditionDibrome"), "SimulationAdditionDibrome");
const SimulationTranspositionCarbocation = paresseux(() => import("./simulations/TranspositionCarbocation"), "SimulationTranspositionCarbocation");
const SimulationSyntheseStereo = paresseux(() => import("./simulations/SyntheseStereo"), "SimulationSyntheseStereo");
const SimulationChimioselectivite = paresseux(() => import("./simulations/Chimioselectivite"), "SimulationChimioselectivite");
const SimulationEpaisseursAssociatifs = paresseux(() => import("./simulations/EpaisseursAssociatifs"), "SimulationEpaisseursAssociatifs");
const SimulationRheoCourbes = paresseux(() => import("./simulations/RheoCourbes"), "SimulationRheoCourbes");
const SimulationITT3 = paresseux(() => import("./simulations/Itt3"), "SimulationITT3");
const SimulationLasure = paresseux(() => import("./simulations/Lasure"), "SimulationLasure");
const SimulationNomenclatureOrganique = paresseux(() => import("./simulations/NomenclatureOrganique"), "SimulationNomenclatureOrganique");
const SimulationMecanismesReactionnels = paresseux(() => import("./simulations/MecanismesReactionnels"), "SimulationMecanismesReactionnels");
const SimulationEchographe2D = paresseux(() => import("./simulations/Echographe2D"), "SimulationEchographe2D");
const SimulationOptimiserSynthese = paresseux(() => import("./simulations/OptimiserSynthese"), "SimulationOptimiserSynthese");
const SimulationMachinesThermiques = paresseux(() => import("./simulations/MachinesThermiques"), "SimulationMachinesThermiques");
const SimulationInterferences = paresseux(() => import("./simulations/Interferences"), "SimulationInterferences");
const SimulationDopplerStl = paresseux(() => import("./simulations/DopplerStl"), "SimulationDopplerStl");
const SimulationDopplerTG = paresseux(() => import("./simulations/Doppler"), "SimulationDopplerTG");
const SimulationTitragePH = paresseux(() => import("./simulations/TitragePH"), "SimulationTitragePH");
const SimulationPhConcentration = paresseux(() => import("./simulations/PhConcentration"), "SimulationPhConcentration");
const SimulationVitesseOrdre1 = paresseux(() => import("./simulations/VitesseOrdre1"), "SimulationVitesseOrdre1");
const SimulationPlanMelange = paresseux(() => import("./simulations/PlanMelange"), "SimulationPlanMelange");
const SimulationPlanFactoriel = paresseux(() => import("./simulations/PlanFactoriel"), "SimulationPlanFactoriel");
const SimulationInteractions = paresseux(() => import("./simulations/Interactions"), "SimulationInteractions");
const SimulationRadioactivite = paresseux(() => import("./simulations/Radioactivite"), "SimulationRadioactivite");
const SimulationQuantiteMatiere = paresseux(() => import("./simulations/QuantiteMatiere"), "SimulationQuantiteMatiere");
const SimulationQuantiteMatiere2gt = paresseux(() => import("./simulations/QuantiteMatiere2gt"), "SimulationQuantiteMatiere2gt");
const SimulationSignalSonore2gt = paresseux(() => import("./simulations/SignalSonore2gt"), "SimulationSignalSonore2gt");
const SimulationNiveauSonore2gt = paresseux(() => import("./simulations/NiveauSonore2gt"), "SimulationNiveauSonore2gt");
const SimulationMesureVariabilite2gt = paresseux(() => import("./simulations/MesureVariabilite2gt"), "SimulationMesureVariabilite2gt");
const SimulationMesureIncertitude2gt = paresseux(() => import("./simulations/MesureIncertitude2gt"), "SimulationMesureIncertitude2gt");
const SimulationSonEmission2gt = paresseux(() => import("./simulations/SonEmission2gt"), "SimulationSonEmission2gt");
const SimulationConcentrationDilution = paresseux(() => import("./simulations/ConcentrationDilution"), "SimulationConcentrationDilution");
const SimulationMesureIncertitudes = paresseux(() => import("./simulations/MesureIncertitudes"), "SimulationMesureIncertitudes");
const SimulationLewis = paresseux(() => import("./simulations/Lewis"), "SimulationLewis");
const SimulationOxydoReduction = paresseux(() => import("./simulations/OxydoReduction"), "SimulationOxydoReduction");
const SimulationPressionMariotte = paresseux(() => import("./simulations/PressionMariotte"), "SimulationPressionMariotte");
const SimulationGeometriePolarite = paresseux(() => import("./simulations/GeometriePolarite"), "SimulationGeometriePolarite");
const SimulationSavonAmphiphile = paresseux(() => import("./simulations/SavonAmphiphile"), "SimulationSavonAmphiphile");
const SimulationDissolutionIonique = paresseux(() => import("./simulations/DissolutionIonique"), "SimulationDissolutionIonique");
const SimulationCouleurs = paresseux(() => import("./simulations/Couleurs"), "SimulationCouleurs");
const SimulationPhoton = paresseux(() => import("./simulations/Photon"), "SimulationPhoton");
const SimulationNiveaux = paresseux(() => import("./simulations/Niveaux"), "SimulationNiveaux");
const SimulationStatiqueFluides1G = paresseux(() => import("./simulations/StatiqueFluides1G"), "SimulationStatiqueFluides1G");
const SimulationEquationReaction = paresseux(() => import("./simulations/EquationReaction"), "SimulationEquationReaction");
const SimulationCcm2gt = paresseux(() => import("./simulations/Ccm2gt"), "SimulationCcm");
const SimulationNucleaire2gt = paresseux(() => import("./simulations/Nucleaire2gt"), "SimulationNucleaire");
const SimulationSyntheseReflux2gt = paresseux(() => import("./simulations/SyntheseReflux2gt"), "SimulationSyntheseReflux");
const SimulationChangementEtat2gt = paresseux(() => import("./simulations/ChangementEtat2gt"), "SimulationChangementEtat");
const SimulationOeilReduit2gt = paresseux(() => import("./simulations/OeilReduit2gt"), "SimulationOeilReduit");
const SimulationTestsChimiques2gt = paresseux(() => import("./simulations/TestsChimiques2gt"), "SimulationTestsChimiques");
const SimulationImageLentille2gt = paresseux(() => import("./simulations/ImageLentille2gt"), "SimulationImageLentille");
const SimulationCorpsPur2gt = paresseux(() => import("./simulations/CorpsPur2gt"), "SimulationCorpsPur");
const SimulationPrisme2gt = paresseux(() => import("./simulations/Prisme2gt"), "SimulationPrisme");
const SimulationNoyauAtome2gt = paresseux(() => import("./simulations/NoyauAtome2gt"), "SimulationNoyauAtome");
const SimulationCombustions = paresseux(() => import("./simulations/Combustions"), "SimulationCombustions");
const SimulationEquilibre = paresseux(() => import("./simulations/Equilibre"), "SimulationEquilibre");
const SimulationForceAcides = paresseux(() => import("./simulations/ForceAcides"), "SimulationForceAcides");
const SimulationPredominance = paresseux(() => import("./simulations/Predominance"), "SimulationPredominance");
const SimulationTampon = paresseux(() => import("./simulations/Tampon"), "SimulationTampon");
const SimulationPile = paresseux(() => import("./simulations/Pile"), "SimulationPile");
const SimulationElectrolyse = paresseux(() => import("./simulations/Electrolyse"), "SimulationElectrolyse");
const SimulationAminoAcides = paresseux(() => import("./simulations/AminoAcides"), "SimulationAminoAcides");
const SimulationConductimetrie = paresseux(() => import("./simulations/Conductimetrie"), "SimulationConductimetrie");
const SimulationTitragePrecipitation = paresseux(() => import("./simulations/TitragePrecipitation"), "SimulationTitragePrecipitation");
const SimulationConstanteAcideConductimetrie = paresseux(() => import("./simulations/ConstanteAcideConductimetrie"), "SimulationConstanteAcideConductimetrie");
const SimulationPotentielNernst = paresseux(() => import("./simulations/PotentielNernst"), "SimulationPotentielNernst");
const SimulationSensEvolution = paresseux(() => import("./simulations/SensEvolution"), "SimulationSensEvolution");
const SimulationMilieuAcideBasique = paresseux(() => import("./simulations/MilieuAcideBasique"), "SimulationMilieuAcideBasique");
const SimulationTitragePotentiometrique = paresseux(() => import("./simulations/TitragePotentiometrique"), "SimulationTitragePotentiometrique");
const SimulationTitrageIndirectJavel = paresseux(() => import("./simulations/TitrageIndirectJavel"), "SimulationTitrageIndirectJavel");
const SimulationTitrageRedoxDirect = paresseux(() => import("./simulations/TitrageRedoxDirect"), "SimulationTitrageRedoxDirect");
const SimulationAllureTitrageConductimetrique = paresseux(() => import("./simulations/AllureTitrageConductimetrique"), "SimulationAllureTitrageConductimetrique");
const SimulationEtalonnageProtocole = paresseux(() => import("./simulations/EtalonnageProtocole"), "SimulationEtalonnageProtocole");
const SimulationEtalonnage = paresseux(() => import("./simulations/Etalonnage"), "SimulationEtalonnage");
const SimulationUvVisible = paresseux(() => import("./simulations/UvVisible"), "SimulationUvVisible");
const SimulationIrTabulees = paresseux(() => import("./simulations/IrTabulees"), "SimulationIrTabulees");
const SimulationFrenet = paresseux(() => import("./simulations/Frenet"), "SimulationFrenet");
const SimulationLunetteTG = paresseux(() => import("./simulations/LunetteTG"), "SimulationLunetteTG");
const SimulationFormulesTopologiques = paresseux(() => import("./simulations/FormulesTopologiques"), "SimulationFormulesTopologiques");
const SimulationPolymeres = paresseux(() => import("./simulations/Polymeres"), "SimulationPolymeres");
const SimulationCircuitRC = paresseux(() => import("./simulations/CircuitRC"), "SimulationCircuitRC");
const SimulationIntensiteSonore = paresseux(() => import("./simulations/IntensiteSonore"), "SimulationIntensiteSonore");
const SimulationGazParfait = paresseux(() => import("./simulations/GazParfait"), "SimulationGazParfait");
const SimulationPremierPrincipe = paresseux(() => import("./simulations/PremierPrincipe"), "SimulationPremierPrincipe");
const SimulationTransfertsThermiques = paresseux(() => import("./simulations/TransfertsThermiques"), "SimulationTransfertsThermiques");
const SimulationTerreAtmosphere = paresseux(() => import("./simulations/TerreAtmosphere"), "SimulationTerreAtmosphere");
const SimulationCellulePhotovoltaique = paresseux(() => import("./simulations/CellulePhotovoltaique"), "SimulationCellulePhotovoltaique");
const SimulationEffetPhotoelectrique = paresseux(() => import("./simulations/EffetPhotoelectrique"), "SimulationEffetPhotoelectrique");
const SimulationArchimede = paresseux(() => import("./simulations/Archimede"), "SimulationArchimede");
const SimulationLoiNewtonThermostat = paresseux(() => import("./simulations/LoiNewtonThermostat"), "SimulationLoiNewtonThermostat");
const SimulationEcoulementFluide = paresseux(() => import("./simulations/EcoulementFluide"), "SimulationEcoulementFluide");
const SimulationNewton = paresseux(() => import("./simulations/Newton"), "SimulationNewton");
const SimulationDiffractionOnde = paresseux(() => import("./simulations/DiffractionOnde"), "SimulationDiffractionOnde");
const SimulationMecanismesTG = paresseux(() => import("./simulations/MecanismesTG"), "SimulationMecanismesTG");
const SimulationFacteursCinetiques = paresseux(() => import("./simulations/FacteursCinetiques"), "SimulationFacteursCinetiques");
const SimulationPesanteur = paresseux(() => import("./simulations/Pesanteur"), "SimulationPesanteur");
const SimulationOptimisationRendement = paresseux(() => import("./simulations/OptimisationRendement"), "SimulationOptimisationRendement");
const SimulationStrategieSynthese = paresseux(() => import("./simulations/StrategieSynthese"), "SimulationStrategieSynthese");
const SimulationChaineCarbonee = paresseux(() => import("./simulations/ChaineCarbonee"), "SimulationChaineCarbonee");
const SimulationTransfertsH = paresseux(() => import("./simulations/TransfertsH"), "SimulationTransfertsH");
const SimulationIncertitudesComposees = paresseux(() => import("./simulations/IncertitudesComposees"), "SimulationIncertitudesComposees");
const SimulationEquationsDesintegration = paresseux(() => import("./simulations/EquationsDesintegration"), "SimulationEquationsDesintegration");
const SimulationInterfTG = paresseux(() => import("./simulations/InterfTG"), "SimulationInterfTG");
const SimulationParticuleCondensateur = paresseux(() => import("./simulations/ParticuleCondensateur"), "SimulationParticuleCondensateur");
const SimulationSatellites = paresseux(() => import("./simulations/Satellites"), "SimulationSatellites");
const SimulationYoung = paresseux(() => import("./simulations/Young"), "SimulationYoung");
const SimulationVecteursVA = paresseux(() => import("./simulations/VecteursVitesseAcceleration"), "SimulationVecteursVA");
const SimulationAcidesBases = paresseux(() => import("./simulations/AcidesBases"), "SimulationAcidesBases");
const SimulationAcideStl = paresseux(() => import("./simulations/AcideStl"), "SimulationAcideStl");
const SimulationPredomStl = paresseux(() => import("./simulations/PredomStl"), "SimulationPredomStl");
const SimulationTamponStl = paresseux(() => import("./simulations/TamponStl"), "SimulationTamponStl");
const SimulationEsterification = paresseux(() => import("./simulations/Esterification"), "SimulationEsterification");
const SimulationChampForce = paresseux(() => import("./simulations/ChampForce"), "SimulationChampForce");
const SimulationDeuxCorps = paresseux(() => import("./simulations/DeuxCorps"), "SimulationDeuxCorps");
const SimulationCondensateurMillikan = paresseux(() => import("./simulations/CondensateurMillikan"), "SimulationCondensateurMillikan");
const SimulationElectrisation = paresseux(() => import("./simulations/Electrisation"), "SimulationElectrisation");
const SimulationExtraction = paresseux(() => import("./simulations/Extraction"), "SimulationExtraction");
const SimulationIr = paresseux(() => import("./simulations/Ir"), "SimulationIr");
const SimulationTpChalcone = paresseux(() => import("./simulations/TpChalcone"), "SimulationTpChalcone");
const SimulationPointage = paresseux(() => import("./simulations/Pointage"), "SimulationPointage");
const SimulationEnergieMeca = paresseux(() => import("./simulations/EnergieMeca"), "SimulationEnergieMeca");
const SimulationTravail = paresseux(() => import("./simulations/Travail"), "SimulationTravail");
const SimulationMouvementSysteme = paresseux(() => import("./simulations/MouvementSysteme"), "SimulationMouvementSysteme");
const SimulationMouvementReferentiel = paresseux(() => import("./simulations/MouvementReferentiel"), "SimulationMouvementReferentiel");
const SimulationReactifLimitant = paresseux(() => import("./simulations/ReactifLimitant"), "SimulationReactifLimitant");
const SimulationAtomesMolecules = paresseux(() => import("./simulations/AtomesMolecules"), "SimulationAtomesMolecules");
const SimulationFamillesChimiques = paresseux(() => import("./simulations/FamillesChimiques"), "SimulationFamillesChimiques");
const SimulationForcesVecteurs = paresseux(() => import("./simulations/ForcesVecteurs"), "SimulationForcesVecteurs");
const SimulationPrincipeInertie = paresseux(() => import("./simulations/PrincipeInertie"), "SimulationPrincipeInertie");
const SimulationDissolution = paresseux(() => import("./simulations/Dissolution"), "SimulationDissolution");
const SimulationDilution = paresseux(() => import("./simulations/Dilution"), "SimulationDilution");
const SimulationMelanges = paresseux(() => import("./simulations/Melanges"), "SimulationMelanges");
const SimulationRefraction = paresseux(() => import("./simulations/Refraction"), "SimulationRefraction");
const SimulationLentille = paresseux(() => import("./simulations/Lentille"), "SimulationLentille");
const SimulationLentilleMince = paresseux(() => import("./simulations/LentilleMince"), "SimulationLentilleMince");
const SimulationOndesCelerite = paresseux(() => import("./simulations/OndesCelerite"), "SimulationOndesCelerite");
const SimulationOndesPeriode = paresseux(() => import("./simulations/OndesPeriode"), "SimulationOndesPeriode");
const SimulationOeilLoupe = paresseux(() => import("./simulations/OeilLoupe"), "SimulationOeilLoupe");
const SimulationMicroscope = paresseux(() => import("./simulations/Microscope"), "SimulationMicroscope");
const SimulationLunette = paresseux(() => import("./simulations/Lunette"), "SimulationLunette");
const SimulationChiralite = paresseux(() => import("./simulations/Chiralite"), "SimulationChiralite");
const SimulationConfigurationRS = paresseux(() => import("./simulations/Chiralite"), "SimulationConfigurationRS");
const SimulationAcideFaible = paresseux(() => import("./simulations/AcideFaible"), "SimulationAcideFaible");
const SimulationPredoTstl = paresseux(() => import("./simulations/PredoTstl"), "SimulationPredoTstl");
const SimulationTamponTstl = paresseux(() => import("./simulations/TamponTstl"), "SimulationTamponTstl");
const SimulationCo2Dissous = paresseux(() => import("./simulations/Co2Dissous"), "SimulationCo2Dissous");
const SimulationExtractionAcideBase = paresseux(() => import("./simulations/ExtractionAcideBase"), "SimulationExtractionAcideBase");
const SimulationTensioactifs = paresseux(() => import("./simulations/Tensioactifs"), "SimulationTensioactifs");
const SimulationChargeTensioactifs = paresseux(() => import("./simulations/ChargeTensioactifs"), "SimulationChargeTensioactifs");
const SimulationSensEmulsion = paresseux(() => import("./simulations/SensEmulsion"), "SimulationSensEmulsion");
const SimulationInstabilite = paresseux(() => import("./simulations/Instabilite"), "SimulationInstabilite");
const SimulationHlb = paresseux(() => import("./simulations/Hlb"), "SimulationHlb");
const SimulationSuspension = paresseux(() => import("./simulations/Suspension"), "SimulationSuspension");
const SimulationDispersion = paresseux(() => import("./simulations/Dispersion"), "SimulationDispersion");
const SimulationChoisirEpaississant = paresseux(() => import("./simulations/ChoisirEpaississant"), "SimulationChoisirEpaississant");
const SimulationMousse = paresseux(() => import("./simulations/Mousse"), "SimulationMousse");
const SimulationMouillage = paresseux(() => import("./simulations/Mouillage"), "SimulationMouillage");
const SimulationMilieuxDisperses = paresseux(() => import("./simulations/MilieuxDisperses"), "SimulationMilieuxDisperses");
const SimulationWinsor = paresseux(() => import("./simulations/Winsor"), "SimulationWinsor");
const SimulationTernaire = paresseux(() => import("./simulations/Ternaire"), "SimulationTernaire");
const SimulationCielab = paresseux(() => import("./simulations/Cielab"), "SimulationCielab");
const SimulationXyy = paresseux(() => import("./simulations/Xyy"), "SimulationXyy");
const SimulationMetamerisme = paresseux(() => import("./simulations/Metamerisme"), "SimulationMetamerisme");
const SimulationSyntheseCouleurs = paresseux(() => import("./simulations/SyntheseCouleurs"), "SimulationSyntheseCouleurs");
const SimulationLumiereMatiere = paresseux(() => import("./simulations/LumiereMatiere"), "SimulationLumiereMatiere");
const SimulationFluorescence = paresseux(() => import("./simulations/Fluorescence"), "SimulationFluorescence");
const SimulationChromophores = paresseux(() => import("./simulations/Chromophores"), "SimulationChromophores");
const SimulationFluoX = paresseux(() => import("./simulations/FluoX"), "SimulationFluoX");
const SimulationFlamme = paresseux(() => import("./simulations/Flamme"), "SimulationFlamme");
const SimulationIcp = paresseux(() => import("./simulations/Icp"), "SimulationIcp");
const SimulationInfrarouge = paresseux(() => import("./simulations/Infrarouge"), "SimulationInfrarouge");
const SimulationStereoisomeres = paresseux(() => import("./simulations/Stereoisomeres"), "SimulationStereoisomeres");
const SimulationPanneauPhotovoltaique = paresseux(() => import("./simulations/PanneauPhotovoltaique"), "SimulationPanneauPhotovoltaique");
const SimulationPanneauRendement = paresseux(() => import("./simulations/PanneauRendement"), "SimulationPanneauRendement");
const SimulationPanneauEclairement = paresseux(() => import("./simulations/PanneauEclairement"), "SimulationPanneauEclairement");
const SimulationLaser = paresseux(() => import("./simulations/Laser"), "SimulationLaser");
const SimulationBatterie = paresseux(() => import("./simulations/Batterie"), "SimulationBatterie");
const SimulationJoule = paresseux(() => import("./simulations/Joule"), "SimulationJoule");
const SimulationChaine = paresseux(() => import("./simulations/Chaine"), "SimulationChaine");
const SimulationSigne = paresseux(() => import("./simulations/Signe"), "SimulationSigne");
const SimulationFormes = paresseux(() => import("./simulations/Formes"), "SimulationFormes");
const SimulationModesTransfert = paresseux(() => import("./simulations/ModesTransfert"), "SimulationModesTransfert");
const SimulationPoidsTrajet = paresseux(() => import("./simulations/PoidsTrajet"), "SimulationPoidsTrajet");
const SimulationLancerChute = paresseux(() => import("./simulations/LancerChute"), "SimulationLancerChute");
const SimulationFreinage = paresseux(() => import("./simulations/Freinage"), "SimulationFreinage");
const SimulationChute = paresseux(() => import("./simulations/Chute"), "SimulationChute");
const SimulationLooping = paresseux(() => import("./simulations/Looping"), "SimulationLooping");
const SimulationFlipper = paresseux(() => import("./simulations/Flipper"), "SimulationFlipper");
const SimulationGravitation = paresseux(() => import("./simulations/Gravitation"), "SimulationGravitation");
const SimulationChampElec = paresseux(() => import("./simulations/ChampElec"), "SimulationChampElec");
const SimulationNewtonRect = paresseux(() => import("./simulations/NewtonRect"), "SimulationNewtonRect");
const SimulationChutePlane = paresseux(() => import("./simulations/ChutePlane"), "SimulationChutePlane");
const SimulationPileStl = paresseux(() => import("./simulations/PileStl"), "SimulationPileStl");
const SimulationRadPcm = paresseux(() => import("./simulations/RadPcm"), "SimulationRadPcm");
const SimulationLoiVitesse = paresseux(() => import("./simulations/LoiVitesse"), "SimulationLoiVitesse");
const SimulationHess = paresseux(() => import("./simulations/Hess"), "SimulationHess");
const SimulationOndeSin = paresseux(() => import("./simulations/OndeSin"), "SimulationOndeSin");
const SimulationEtatEnthalpie = paresseux(() => import("./simulations/EtatEnthalpie"), "SimulationEtatEnthalpie");
const SimulationNombreOxydation = paresseux(() => import("./simulations/NombreOxydation"), "SimulationNombreOxydation");
const SimulationSuiviCinetique = paresseux(() => import("./simulations/SuiviCinetique"), "SimulationSuiviCinetique");
const SimulationRmnStl = paresseux(() => import("./simulations/RmnStl"), "SimulationRmnStl");
const SimulationUvVisibleStl = paresseux(() => import("./simulations/UvVisStl"), "SimulationUvVisibleStl");
const SimulationIrStl = paresseux(() => import("./simulations/IrStl"), "SimulationIrStl");
const SimulationKsq = paresseux(() => import("./simulations/Ksq"), "SimulationKsq");
const SimulationHyd = paresseux(() => import("./simulations/Hyd"), "SimulationHyd");
const SimulationTsol = paresseux(() => import("./simulations/Tsol"), "SimulationTsol");
const SimulationFiltre = paresseux(() => import("./simulations/Filtre"), "SimulationFiltre");
const SimulationGab = paresseux(() => import("./simulations/Gab"), "SimulationGab");
const SimulationAmp = paresseux(() => import("./simulations/Amp"), "SimulationAmp");
const SimulationBiot = paresseux(() => import("./simulations/Biot"), "SimulationBiot");
const SimulationMes = paresseux(() => import("./simulations/Mes"), "SimulationMes");
const SimulationSta = paresseux(() => import("./simulations/Sta"), "SimulationSta");
const SimulationOsl = paresseux(() => import("./simulations/Osl"), "SimulationOsl");
const SimulationOse = paresseux(() => import("./simulations/Ose"), "SimulationOse");
const SimulationOsr = paresseux(() => import("./simulations/Osr"), "SimulationOsr");
const SimulationOst = paresseux(() => import("./simulations/Ost"), "SimulationOst");
const SimulationCvb = paresseux(() => import("./simulations/Cvb"), "SimulationCvb");
const SimulationTuy = paresseux(() => import("./simulations/Tuy"), "SimulationTuy");
const SimulationRay = paresseux(() => import("./simulations/Ray"), "SimulationRay");
const SimulationPhm = paresseux(() => import("./simulations/Phm"), "SimulationPhm");
const SimulationEcl = paresseux(() => import("./simulations/Ecl"), "SimulationEcl");
const SimulationOem = paresseux(() => import("./simulations/Oem"), "SimulationOem");
const SimulationRfl = paresseux(() => import("./simulations/Rfl"), "SimulationRfl");
const SimulationInd = paresseux(() => import("./simulations/Ind"), "SimulationInd");
const SimulationRfc = paresseux(() => import("./simulations/Rfc"), "SimulationRfc");
const SimulationAtt = paresseux(() => import("./simulations/Att"), "SimulationAtt");
const SimulationNum = paresseux(() => import("./simulations/Num"), "SimulationNum");
const SimulationPor = paresseux(() => import("./simulations/Por"), "SimulationPor");
const SimulationFib = paresseux(() => import("./simulations/Fib"), "SimulationFib");
const SimulationMir = paresseux(() => import("./simulations/Mir"), "SimulationMir");
const SimulationTel = paresseux(() => import("./simulations/Tel"), "SimulationTel");
const SimulationRes = paresseux(() => import("./simulations/Res"), "SimulationRes");
const SimulationPol = paresseux(() => import("./simulations/Pol"), "SimulationPol");
const SimulationLcd = paresseux(() => import("./simulations/Lcd"), "SimulationLcd");
const SimulationDop = paresseux(() => import("./simulations/Dop"), "SimulationDop");
const SimulationCap = paresseux(() => import("./simulations/Cap"), "SimulationCap");
const SimulationPas = paresseux(() => import("./simulations/Pas"), "SimulationPas");
const SimulationElt = paresseux(() => import("./simulations/Elt"), "SimulationElt");
const SimulationEdp = paresseux(() => import("./simulations/Edp"), "SimulationEdp");
const SimulationTypeReaction = paresseux(() => import("./simulations/TypeReaction"), "SimulationTypeReaction");
const SimulationAlcools = paresseux(() => import("./simulations/Alcools"), "SimulationAlcools");
const SimulationAcidite = paresseux(() => import("./simulations/Acidite"), "SimulationAcidite");
const SimulationEtiquette = paresseux(() => import("./simulations/Etiquette"), "SimulationEtiquette");
const SimulationFds = paresseux(() => import("./simulations/Fds"), "SimulationFds");
const SimulationProtocole = paresseux(() => import("./simulations/Protocole"), "SimulationProtocole");
const SimulationDechets = paresseux(() => import("./simulations/Dechets"), "SimulationDechets");
const SimulationProcede = paresseux(() => import("./simulations/Procede"), "SimulationProcede");
const SimulationExtractionSolv = paresseux(() => import("./simulations/ExtractionSolv"), "SimulationExtractionSolv");
const SimulationCapteur = paresseux(() => import("./simulations/Capteur"), "SimulationCapteur");
const SimulationHygro = paresseux(() => import("./simulations/Hygro"), "SimulationHygro");
const SimulationTor = paresseux(() => import("./simulations/Tor"), "SimulationTor");
const SimulationTorTstl = paresseux(() => import("./simulations/TorTstl"), "SimulationTorTstl");
const SimulationCarteControle = paresseux(() => import("./simulations/CarteControle"), "SimulationCarteControle");
const SimulationDurete = paresseux(() => import("./simulations/Durete"), "SimulationDurete");
const SimulationCapabilite = paresseux(() => import("./simulations/Capabilite"), "SimulationCapabilite");
const SimulationJustesse = paresseux(() => import("./simulations/Justesse"), "SimulationJustesse");
const SimulationLinearite = paresseux(() => import("./simulations/Linearite"), "SimulationLinearite");
const SimulationRectification = paresseux(() => import("./simulations/Rectification"), "SimulationRectification");
const SimulationExtractionLL = paresseux(() => import("./simulations/ExtractionLL"), "SimulationExtractionLL");
const SimulationEquilibreTemperature = paresseux(() => import("./simulations/EquilibreTemperature"), "SimulationEquilibreTemperature");
const SimulationCatalyse = paresseux(() => import("./simulations/Catalyse"), "SimulationCatalyse");
const SimulationVolatiliteCOV = paresseux(() => import("./simulations/VolatiliteCOV"), "SimulationVolatiliteCOV");
const SimulationEntrainementVapeur = paresseux(() => import("./simulations/EntrainementVapeur"), "SimulationEntrainementVapeur");
const SimulationSuiviCinBts = paresseux(() => import("./simulations/SuiviCinBts"), "SimulationSuiviCinBts");
const SimulationRecristBts = paresseux(() => import("./simulations/RecristBts"), "SimulationRecristBts");
const SimulationReconnaitreEspeceBts = paresseux(() => import("./simulations/ReconnaitreEspeceBts"), "SimulationReconnaitreEspeceBts");
const SimulationFabriquerBts = paresseux(() => import("./simulations/FabriquerBts"), "SimulationFabriquerBts");
const SimulationEssaisMecaBts = paresseux(() => import("./simulations/EssaisMecaBts"), "SimulationEssaisMecaBts");
const SimulationSolcolBts = paresseux(() => import("./simulations/SolcolBts"), "SimulationSolcolBts");
const SimulationChaineMesureBts = paresseux(() => import("./simulations/ChaineMesureBts"), "SimulationChaineMesureBts");
const SimulationPrepSolutionsBts = paresseux(() => import("./simulations/PrepSolutionsBts"), "SimulationPrepSolutionsBts");
const SimulationProtoSynBts = paresseux(() => import("./simulations/ProtoSynBts"), "SimulationProtoSynBts");
const SimulationIncertitudeTitrage = paresseux(() => import("./simulations/IncertitudeTitrage"), "SimulationIncertitudeTitrage");
const SimulationLongeviteBts = paresseux(() => import("./simulations/LongeviteBts"), "SimulationLongeviteBts");
const SimulationProtectionBts = paresseux(() => import("./simulations/ProtectionSupportsBts"), "SimulationProtectionBts");
const SimulationAdherenceBts = paresseux(() => import("./simulations/AdherenceBts"), "SimulationAdherenceBts");
const SimulationResistanceMecaBts = paresseux(() => import("./simulations/ResistanceMecaBts"), "SimulationResistanceMecaBts");
const SimulationDsc = paresseux(() => import("./simulations/Dsc"), "SimulationDsc");
const SimulationStructPoly = paresseux(() => import("./simulations/StructPoly"), "SimulationStructPoly");
const SimulationPolymerisation = paresseux(() => import("./simulations/Polymerisation"), "SimulationPolymerisation");
const SimulationChateauLabo = paresseux(() => import("./simulations/ChateauLabo"), "SimulationChateauLabo");
const SimulationRegulTempLabo = paresseux(() => import("./simulations/RegulTempLabo"), "SimulationRegulTempLabo");
const SimulationPlanFactorielOutil = paresseux(() => import("./simulations/PlanFactorielOutil"), "SimulationPlanFactorielOutil");   // outil 604 : exploiter un plan factoriel avec ses mesures
const SimulationPlanMelangeOutil = paresseux(() => import("./simulations/PlanMelangeOutil"), "SimulationPlanMelangeOutil");   // outil 606 : exploiter un plan de mélange avec ses mesures
const SimulationSimulateurTitrage = paresseux(() => import("./simulations/SimulateurTitrage"), "SimulateurTitrage");   // outil 436 : simulateur de titrages (logiciel paramétrable, sans parcours)
const SimulationCompMethodes = paresseux(() => import("./simulations/CompMethodes"), "SimulationCompMethodes");
const SimulationBudgetIncertitude = paresseux(() => import("./simulations/BudgetIncertitude"), "SimulationBudgetIncertitude");
const SimulationAjoutsDoses = paresseux(() => import("./simulations/AjoutsDoses"), "SimulationAjoutsDoses");
const SimulationChm = paresseux(() => import("./simulations/Chm"), "SimulationChm");
const SimulationOeil1 = paresseux(() => import("./simulations/Oeil1"), "SimulationOeil1");
const SimulationCouleur1 = paresseux(() => import("./simulations/Couleur1"), "SimulationCouleur1");
const SimulationLentille1 = paresseux(() => import("./simulations/Lentille1"), "SimulationLentille1");
const SimulationAb1 = paresseux(() => import("./simulations/Ab1"), "SimulationAb1");
const SimulationAppareil1 = paresseux(() => import("./simulations/Appareil1"), "SimulationAppareil1");
const SimulationSol1 = paresseux(() => import("./simulations/Sol1"), "SimulationSol1");
const SimulationAli1 = paresseux(() => import("./simulations/Ali1"), "SimulationAli1");
const SimulationNumerique1 = paresseux(() => import("./simulations/Numerique1"), "SimulationNumerique1");
const SimulationVsp1 = paresseux(() => import("./simulations/Vsp1"), "SimulationVsp1");
const SimulationOrg1 = paresseux(() => import("./simulations/Org1"), "SimulationOrg1");
const SimulationDis1 = paresseux(() => import("./simulations/Dis1"), "SimulationDis1");
const SimulationCin1 = paresseux(() => import("./simulations/Cin1"), "SimulationCin1");
const SimulationMvt1 = paresseux(() => import("./simulations/Mvt1"), "SimulationMvt1");
const SimulationInt1 = paresseux(() => import("./simulations/Int1"), "SimulationInt1");
const SimulationOnd1 = paresseux(() => import("./simulations/Ond1"), "SimulationOnd1");
const SimulationOem1 = paresseux(() => import("./simulations/Oem1"), "SimulationOem1");
const SimulationTit1 = paresseux(() => import("./simulations/Tit1"), "SimulationTit1");
const SimulationSpc1 = paresseux(() => import("./simulations/Spc1"), "SimulationSpc1");
const SimulationIdt1 = paresseux(() => import("./simulations/Idt1"), "SimulationIdt1");
const SimulationJfi = paresseux(() => import("./simulations/Jfi"), "SimulationJfi");
const SimulationRegulBain = paresseux(() => import("./simulations/RegulBain"), "SimulationRegulBain");
const SimulationDistSimple = paresseux(() => import("./simulations/DistSimple"), "SimulationDistSimple");
const SimulationRecrist = paresseux(() => import("./simulations/Recrist"), "SimulationRecrist");
const SimulationCcmPur = paresseux(() => import("./simulations/CcmPur"), "SimulationCcmPur");
const SimulationFusion = paresseux(() => import("./simulations/Fusion"), "SimulationFusion");
const SimulationRdtPur = paresseux(() => import("./simulations/RdtStl"), "SimulationRdtPur");
const SimulationChimieVerte = paresseux(() => import("./simulations/ChimieVerte"), "SimulationChimieVerte");
const SimulationChuteVisqueuse = paresseux(() => import("./simulations/ChuteVisqueuseDuo"), "SimulationChuteVisqueuseDuo");
const SimulationPenteXt = paresseux(() => import("./simulations/PenteXt"), "SimulationPenteXt");
const SimulationVecteursVAStl = paresseux(() => import("./simulations/VecteursVAStl"), "SimulationVecteursVAStl");
const SimulationSpectres = paresseux(() => import("./simulations/Spectres"), "SimulationSpectres");
const SimulationCircuits = paresseux(() => import("./simulations/Circuits2gt"), "SimulationCircuits");
const SimulationLoiOhm = paresseux(() => import("./simulations/Ohm2gt"), "SimulationLoiOhm");
const SimulationDebitCharges = paresseux(() => import("./simulations/DebitCharges"), "SimulationDebitCharges");
const SimulationDiffractionRX = paresseux(() => import("./simulations/DiffractionRX"), "SimulationDiffractionRX");
const SimulationMailles = paresseux(() => import("./simulations/MaillesCristallines"), "SimulationMailles");
const SimulationRMN = paresseux(() => import("./simulations/RMNProton"), "SimulationRMN");
const SimulationRMNC2D = paresseux(() => import("./simulations/RMNCarbone2D"), "SimulationRMNC2D");
const SimulationPuissanceJoule = paresseux(() => import("./simulations/PuissanceJoule"), "SimulationPuissanceJoule");
const SimulationCaracPile = paresseux(() => import("./simulations/CaracPile"), "SimulationCaracPile");
const SimulationISS = paresseux(() => import("./simulations/ISS"), "SimulationISS");
const SimulationChuteLibre = paresseux(() => import("./simulations/ChuteLibre"), "SimulationChuteLibre");
const SimulationSolubilite = paresseux(() => import("./simulations/Solubilite"), "SimulationSolubilite");
const SimulationAPropos = paresseux(() => import("./simulations/APropos"), "SimulationAPropos");
const SimulationCarteEtablissements = paresseux(() => import("./simulations/CarteEtablissements"), "SimulationCarteEtablissements");
const SimulationPourEnseignants = paresseux(() => import("./simulations/PourEnseignants"), "SimulationPourEnseignants");
const SimulationModeleSolubilite = paresseux(() => import("./simulations/ModeleSolubilite"), "SimulationModeleSolubilite");
const SimulationAtelierSapp = paresseux(() => import("./simulations/AtelierSapp"), "SimulationAtelierSapp");
const SimulationAtelierRealiser = paresseux(() => import("./simulations/AtelierRealiser"), "SimulationAtelierRealiser");
const SimulationAtelierAnalyser = paresseux(() => import("./simulations/AtelierAnalyser"), "SimulationAtelierAnalyser");
const SimulationAtelierValider = paresseux(() => import("./simulations/AtelierValider"), "SimulationAtelierValider");
const SimulationIncertitudeType = paresseux(() => import("./simulations/IncertitudeType"), "SimulationIncertitudeType");
const SimulationEntrainement = paresseux(() => import("./simulations/Entrainement"), "SimulationEntrainement");
const SimulationChapitre = paresseux(() => import("./simulations/Entrainement"), "SimulationChapitre");
const SimulationInteractives = paresseux(() => import("./simulations/PageInteractives"), "SimulationInteractives");
const SimulationDemonter = paresseux(() => import("./Demonter"), "SimulationDemonter");
const SimulationObjets = paresseux(() => import("./Objets"), "SimulationObjets");
const SimulationFiches = paresseux(() => import("./simulations/MesFiches"), "SimulationFiches");
const SimulationClassement = paresseux(() => import("./simulations/Classement"), "SimulationClassement");
const JeuxMenu = paresseux(() => import("./simulations/JeuxEscape"), "JeuxMenu");
// Entrée « Par thème » (visible du seul administrateur tant que THEMES_VISIBLES est false) : page d'un thème (110) et entrée du menu
const SimulationTheme = paresseux(() => import("./simulations/ThemePage"), "SimulationTheme");
const MenuThemes = paresseux(() => import("./simulations/ThemePage"), "MenuThemes");
const SimulationCompte = paresseux(() => import("./simulations/Compte"), "SimulationCompte");
const SimulationSuiviProf = paresseux(() => import("./simulations/SuiviProf"), "SimulationSuiviProf");
const SimulationEssaiDirect = paresseux(() => import("./simulations/EssaiDirect"), "SimulationEssaiDirect");
const SimulationEssaiDevoirs = paresseux(() => import("./simulations/EssaiDevoirs"), "SimulationEssaiDevoirs");
const SimulationEssaiTP = paresseux(() => import("./simulations/EssaiTP"), "SimulationEssaiTP");
const SimulationEssaiTableur = paresseux(() => import("./simulations/EssaiTableur"), "SimulationEssaiTableur");
const SimulationEssaiClasse = paresseux(() => import("./simulations/EssaiClasse"), "SimulationEssaiClasse");
const SimulationEssaiCahierProjet = paresseux(() => import("./simulations/EssaiCahierProjet"), "SimulationEssaiCahierProjet");
const SimulationCahierProjet = paresseux(() => import("./simulations/CahierProjet"), "SimulationCahierProjet");
const SimulationRejoindreDirect = paresseux(() => import("./simulations/RejoindreDirect"), "SimulationRejoindreDirect");
const SimulationHistoireLabo = paresseux(() => import("./simulations/HistoireLabo"), "SimulationHistoireLabo");
const SimulationHistoirePercutafeine = paresseux(() => import("./simulations/HistoirePercutafeine"), "SimulationHistoirePercutafeine");
const SimulationLaserMaze = paresseux(() => import("./simulations/JeuLaserMaze"), "SimulationLaserMaze");
const SimulationCuisineDilution = paresseux(() => import("./simulations/JeuCuisineDilution"), "SimulationCuisineDilution");
const SimulationSapinNoel = paresseux(() => import("./simulations/JeuSapinNoel"), "SimulationSapinNoel");   // jeu 461 : le sapin de la Paillasse (Noël)
const SimulationArduinoMontage = paresseux(() => import("./simulations/ArduinoMontage"), "SimulationArduinoMontage");   // 462 : Apprendre Arduino (1) : le montage
const SimulationArduinoTeleverse = paresseux(() => import("./simulations/ArduinoTeleverse"), "SimulationArduinoTeleverse");   // 463 : Apprendre Arduino (2) : brancher et téléverser
const SimulationArduinoProgramme = paresseux(() => import("./simulations/ArduinoProgramme"), "SimulationArduinoProgramme");   // 465 : Apprendre Arduino (3) : lire et modifier le programme
const SimulationArduinoCommande = paresseux(() => import("./simulations/ArduinoCommande"), "SimulationArduinoCommande");   // 466 : Apprendre Arduino (4) : piloter la carte depuis l’ordinateur
const SimulationGrapheur = paresseux(() => import("./simulations/GrapheurRetire"), "SimulationGrapheur");   // ancienne adresse du grapheur (retiré) : renvoie vers le tableur
const SimulationTableur = paresseux(() => import("./simulations/Tableur"), "SimulationTableur");
const SimulationTexte = paresseux(() => import("./simulations/Texte"), "SimulationTexte");
const SimulationMesDocuments = paresseux(() => import("./simulations/MesDocuments"), "SimulationMesDocuments");

// ============================================================
//  MENU — modifiez les noms et icônes ici
// ============================================================

const ENERGY_URL = "https://energy.paillasse-virtuelle.fr/";
const BASE_SITE = import.meta.env.BASE_URL;   // « / » avec le nom de domaine

const SIMULATIONS = [
  { id: 1, label: "Avancement d'une réaction", icon: "⚗️", color: "#2a9d8f", component: Simulation1, niveau: "1G" },
  { id: 2, label: "Titrage direct",             icon: "🧪", color: "#e63946", component: Simulation2, niveau: "1G" },
  { id: 25, label: "Titrage en retour", icon: "💊", color: "#be123c", component: SimulationTitrageIndirect, niveau: "1G" },
  { id: 3, label: "Titrages électrochimiques",  icon: "⚡", color: "#e9a824", component: Simulation3, niveau: "BTS" },
  { id: 4, label: "Paramètres de solubilité de Hansen",         icon: "🔵", color: "#6a4c93", component: Simulation4, niveau: "BTS" },
  { id: 5, label: "Régulation TOR, P et PI",        icon: "⚙️", color: "#2a6099", component: Simulation5, niveau: "TSTL" },
  { id: 6, label: "Point de fonctionnement d'une régulation P", icon: "📈", color: "#e76f51", component: Simulation6, niveau: "TSTL" },
  { id: 7, label: "Évaporation et cristallisation", icon: "❄️", color: "#0096c7", component: Simulation7, niveau: "TSTL" },
  { id: 8, label: "Chaîne de mesure", icon: "💡", color: "#f4a261", component: Simulation8, niveau: "TSTL" },
  { id: 9, label: "Fidélité d'une méthode : étude interlaboratoire", icon: "📊", color: "#c0392b", component: Simulation9, niveau: "BTS" },
  { id: 10, label: "Beer-Lambert",  icon: "🌈", color: "#1a7abf", component: BeerLambert1G,  niveau: "1G"  },
  { id: 11, label: "Dosage par étalonnage", icon: "📐", color: "#7b2d8b", component: SimulationDosageEtalonnage, niveau: "BTS" },
  { id: 12, label: "Simulation CLHP", icon: "💉", color: "#0d6e6e", component: SimulationCLHP, niveau: "BTS" },
  { id: 54, label: "Simulation CPG", icon: "🔥", color: "#0f766e", component: SimulationCPG, niveau: "BTS" },
  { id: 55, label: "CPG couplée à la spectrométrie de masse", icon: "🧲", color: "#6d28d9", component: SimulationCPGSM, niveau: "BTS" },
  { id: 13, label: "Étalon interne / Normalisation interne", icon: "📐", color: "#c0392b", component: SimulationEtalonnageInterne, niveau: "BTS" },
  { id:14, label:"Peinture à l'eau", icon:"🎨", color:"#e76f51", component:SimulationPeinture, niveau:"BTS" },
  { id:15, label:"Quantum du CAN", niveau:"TSTL", icon:"📡", color:"#0ea5e9",
    component: SimulationCAN },
  { id:16, label:"Essais d'aptitude : comparaison interlaboratoire", niveau:"BTS", icon:"🎯", color:"#dc2626",
    component: SimulationAptitude },
  { id:17, label:"Circuit hydraulique", niveau:"TSTL", icon:"🚰", color:"#0284c7",
    component: SimulationBernoulli },
  { id:26, label:"Statique des fluides", niveau:"TSTL", icon:"🌊", color:"#0369a1",
    component: SimulationStatiqueFluides },
  { id:27, label:"Débits massique et volumique", niveau:"TSTL", icon:"⚖️", color:"#0e7490",
    component: SimulationDebits },
  { id:28, label:"Débit et vitesse d'écoulement", niveau:"TSTL", icon:"💦", color:"#0f766e",
    component: SimulationVitesseDebit },
  { id:29, label:"Courbes i-E et diagramme E-pH", niveau:"BTS", icon:"🧊", color:"#e9a824",
    component: SimulationIEpH },
  { id:30, label:"Échangeur thermique : co-courant et contre-courant", niveau:"TSTL", icon:"🔥", color:"#dc2626",
    component: SimulationEchangeur },
  { id:605, label:"Chaudière : puissance et débit de combustible", niveau:"TSTL", icon:"🔥", color:"#c2410c",
    component: SimulationChaudiere },
  { id:31, label:"Paroi multicouche : résistance thermique", niveau:"TSTL", icon:"🧱", color:"#b45309",
    component: SimulationParoi },
  { id:32, label:"Bouilloire : conductivité thermique de sa paroi", niveau:"TSTL", icon:"🫖", color:"#be123c",
    component: SimulationBouilloire },
  { id:33, label:"Temps de réponse d'un capteur", niveau:"TSTL", icon:"⏱️", color:"#0891b2",
    component: SimulationReponse },
  { id:78, label:"Écrire un résultat avec son incertitude-type", niveau:"TSTL", icon:"📏", color:"#0f766e",
    component: SimulationIncertitudeType },
  { id:41, label:"Distillation simple et fractionnée", niveau:"TSTL", icon:"🧪", color:"#0f766e",
    component: SimulationDistillation },
  { id:42, label:"Diagramme binaire isobare", niveau:"TSTL", icon:"📉", color:"#0e7490",
    component: SimulationDiagramme },
  { id:43, label:"Réfractomètre : indice et composition", niveau:"TSTL", icon:"🔬", color:"#6d28d9",
    component: SimulationRefractometre },
  { id:44, label:"Moteur pas à pas : du stator à l'axe", niveau:"TSTL", icon:"🧲", color:"#b45309",
    component: SimulationMoteurPasAPas },
  { id:45, label:"Piloter le moteur avec le code", niveau:"TSTL", icon:"💻", color:"#b45309",
    component: SimulationMoteurCode },
  { id:46, label:"Boussole et champ magnétique", niveau:"TSTL", icon:"🧭", color:"#b45309",
    component: SimulationBoussole },
  { id:83, label:"Diffraction des ondes", niveau:"TSTL", icon:"🌊", color:"#0891b2",
    component: SimulationDiffraction },
  { id:84, label:"Interférences et réseaux", niveau:"TSTL", icon:"🌊", color:"#0e7490",
    component: SimulationInterferences },
  { id:114, label:"Effet Doppler : du décalage de fréquence à la vitesse", niveau:"TSTL", icon:"🌊", color:"#b45309",
    component: SimulationDopplerStl },
  { id:116, label:"Effet Doppler : établir l’expression du décalage et mesurer une vitesse", niveau:"TG", icon:"🌊", color:"#b45309",
    component: SimulationDopplerTG },
  { id:119, label:"Titrage pH-métrique : équivalence, pH et choix de l’indicateur", niveau:"TG", icon:"🧪", color:"#0f766e",
    component: SimulationTitragePH },
  { id:121, label:"pH et concentration en ions oxonium : calculer, diluer, mesurer", niveau:"TG", icon:"💧", color:"#0f766e",
    component: SimulationPhConcentration },
  { id:122, label:"Cinétique : vitesse volumique, temps de demi-réaction et loi d’ordre 1", niveau:"TG", icon:"⏱️", color:"#0f766e",
    component: SimulationVitesseOrdre1 },
  { id:126, label:"Plan de mélange ternaire : lire un diagramme ternaire, concevoir un plan, exploiter le modèle", niveau:"BTS", icon:"🔺", color:"#b45309",
    component: SimulationPlanMelange },
  { id:127, label:"Plans factoriels : coder les niveaux, calculer les effets, lire les interactions, exploiter le modèle", niveau:"BTS", icon:"🧊", color:"#b45309",
    component: SimulationPlanFactoriel },
  { id:128, label:"Pourquoi un plan d’expériences ? Additivité et interactions", niveau:"BTS", icon:"⚽", color:"#b45309",
    component: SimulationInteractions },
  { id:123, label:"Radioactivité : loi de décroissance, demi-vie et activité", niveau:"TG", icon:"☢️", color:"#0f766e",
    component: SimulationRadioactivite },
  { id:184, label:"Radioactivité : diagramme (N, Z) et équations", niveau:"TG", icon:"⚛️", color:"#7b2d8e", component: SimulationEquationsDesintegration },
  { id:125, label:"Équilibre chimique : quotient de réaction Qr, constante K et taux d’avancement final", niveau:"TG", icon:"⚖️", color:"#0f766e",
    component: SimulationEquilibre },
  { id:129, label:"Force des acides : constante d’acidité KA, pKA et produit ionique Ke", niveau:"TG", icon:"🧪", color:"#0f766e",
    component: SimulationForceAcides },
  { id:130, label:"Couples acide-base : diagrammes de prédominance et de distribution, indicateurs colorés", niveau:"TG", icon:"🌈", color:"#7c3aed", component: SimulationPredominance },
  { id:131, label:"La solution tampon : un pH qui résiste aux ajouts d’acide, de base et d’eau", niveau:"TG", icon:"🛡️", color:"#0f766e", component: SimulationTampon },
  { id:132, label:"La pile : demi-piles, pont salin, tension à vide et capacité", niveau:"TG", icon:"🔋", color:"#b45309", component: SimulationPile },
  { id:133, label:"Électrolyse et accumulateur : forcer le sens d’évolution d’un système", niveau:"TG", icon:"⚡", color:"#b45309", component: SimulationElectrolyse },
  { id:134, label:"Acides α-aminés : forme selon le pH", niveau:"TG", icon:"🧬", color:"#0f766e", component: SimulationAminoAcides },
  { id:135, label:"Conductimétrie : conductivité d’une solution et titrage conductimétrique", niveau:"TG", icon:"🔌", color:"#0369a1", component: SimulationConductimetrie },
  { id:255, label:"Titrage conductimétrique par précipitation : doser les ions chlorure", niveau:"TSTL", icon:"⚪", color:"#7c3aed", component: SimulationTitragePrecipitation },
  { id:256, label:"Constante d’un acide faible par conductimétrie", niveau:"TSTL", icon:"🧪", color:"#0f766e", component: SimulationConstanteAcideConductimetrie },
  { id:257, label:"Allure d’une courbe de titrage conductimétrique", niveau:"TSTL", icon:"📈", color:"#0f766e", component: SimulationAllureTitrageConductimetrique },
  { id:258, label:"Dosage par étalonnage conductimétrique : concevoir le protocole", niveau:"TSTL", icon:"🧪", color:"#0e7490", component: SimulationEtalonnageProtocole },
  { id:292, label:"Potentiel d’un couple : électrode de référence (ESH) et relation de Nernst", niveau:"TSTL", icon:"🔋", color:"#b45309", component: SimulationPotentielNernst },
  { id:293, label:"Sens d’évolution : Qr, K et potentiels standards", niveau:"TSTL", icon:"⚖️", color:"#b45309", component: SimulationSensEvolution },
  { id:294, label:"Équations en milieu acide ou basique", niveau:"TSTL", icon:"🧪", color:"#be185d", component: SimulationMilieuAcideBasique },
  { id:295, label:"Titrage redox direct : eau oxygénée et permanganate", niveau:"TSTL", icon:"🧪", color:"#86198f", component: SimulationTitrageRedoxDirect },
  { id:297, label:"Titrage potentiométrique : fer(II) et cérium(IV)", niveau:"TSTL", icon:"📈", color:"#0f766e", component: SimulationTitragePotentiometrique },
  { id:298, label:"Titrage indirect : eau de Javel, iodure puis thiosulfate", niveau:"TSTL", icon:"🧴", color:"#b45309", component: SimulationTitrageIndirectJavel },
  { id:136, label:"Dosage conductimétrique par étalonnage : conductance, constante de cellule et courbe d’étalonnage", niveau:"TG", icon:"📈", color:"#0369a1", component: SimulationEtalonnage },
  { id:167, label:"Mouvement circulaire : le repère de Frenet, vitesse et accélération", niveau:"TG", icon:"🎡", color:"#b91c1c", component: SimulationFrenet },
  { id:169, label:"Spectroscopie UV-visible : identifier une espèce, puis la doser", niveau:"TG", icon:"🔆", color:"#6d28d9", component: SimulationUvVisible },
  { id:170, label:"Spectroscopie infrarouge : identifier un groupe ou une espèce avec des données tabulées", niveau:"TG", icon:"🔬", color:"#0f766e", component: SimulationIrTabulees },
  { id:168, label:"Deuxième loi de Newton : de la somme des forces à l’accélération du centre de masse", niveau:"TG", icon:"🛗", color:"#3f6212", component: SimulationNewton },
  { id:166, label:"Vecteurs position, vitesse et accélération", niveau:"TG", icon:"🏎️", color:"#0b4f94", component: SimulationVecteursVA },
  { id:171, label:"Lunette afocale : schéma, faisceau émergent, grossissement", niveau:"TG", icon:"🔭", color:"#1d4ed8", component: SimulationLunetteTG },
  { id:172, label:"Formules topologiques et isomérie de constitution", niveau:"TG", icon:"🧫", color:"#0f766e", component: SimulationFormulesTopologiques },
  { id:173, label:"Familles fonctionnelles et polymères", niveau:"TG", icon:"🧬", color:"#7c3aed", component: SimulationPolymeres },
  { id:174, label:"Circuit RC : charge et décharge d’un condensateur", niveau:"TG", icon:"🔌", color:"#0e7490", component: SimulationCircuitRC },
  { id:215, label:"Gaz parfait : équation d’état et limites", niveau:"TG", icon:"🎈", color:"#0f766e", component: SimulationGazParfait },
  { id:216, label:"Premier principe : énergie interne et bilan", niveau:"TG", icon:"🔥", color:"#b45309", component: SimulationPremierPrincipe },
  { id:235, label:"Transferts thermiques : flux et résistance", niveau:"TG", icon:"♨️", color:"#c2410c", component: SimulationTransfertsThermiques },
  { id:236, label:"Bilan thermique de la Terre", niveau:"TG", icon:"🌍", color:"#0f766e", component: SimulationTerreAtmosphere },
  { id:242, label:"Cellule photovoltaïque", niveau:"TG", icon:"🔆", color:"#b45309", component: SimulationCellulePhotovoltaique },
  { id:240, label:"Effet photoélectrique", niveau:"TG", icon:"💡", color:"#b45309", component: SimulationEffetPhotoelectrique },
  { id:213, label:"Poussée d’Archimède : origine et expression", niveau:"TG", icon:"🛟", color:"#0369a1", component: SimulationArchimede },
  { id:212, label:"Loi de Newton et thermostat : T(t)", niveau:"TG", icon:"🔥", color:"#c2410c", component: SimulationLoiNewtonThermostat },
  { id:214, label:"Écoulement d’un fluide : débit et Bernoulli", niveau:"TG", icon:"💧", color:"#0369a1", component: SimulationEcoulementFluide },
  { id:175, label:"Mouvement dans un champ de pesanteur uniforme : équations horaires et trajectoire", niveau:"TG", icon:"🏀", color:"#c2410c", component: SimulationPesanteur },
  { id:189, label:"Optimiser une synthèse : vitesse et rendement", niveau:"TG", icon:"⚗️", color:"#0f766e", component: SimulationOptimisationRendement },
  { id:210, label:"Stratégie de synthèse multi-étapes", niveau:"TG", icon:"🧩", color:"#7c3aed", component: SimulationStrategieSynthese },
  { id:241, label:"Modifier la chaîne carbonée", niveau:"TG", icon:"⛓️", color:"#7c3aed", component: SimulationChaineCarbonee },
  { id:186, label:"Mécanismes réactionnels et flèches courbes", niveau:"TG", icon:"🏹", color:"#7c3aed", component: SimulationMecanismesTG },
  { id:187, label:"Facteurs cinétiques, catalyse et capteurs", niveau:"TG", icon:"🧪", color:"#0f766e", component: SimulationFacteursCinetiques },
  { id:188, label:"Transferts de H⁺ : acides, amines, Lewis", niveau:"TG", icon:"🍋", color:"#0e7490", component: SimulationTransfertsH },
  { id:176, label:"Particule chargée dans un condensateur plan et accélérateur linéaire", niveau:"TG", icon:"⚡", color:"#7c2d12", component: SimulationParticuleCondensateur },
  { id:185, label:"Incertitudes composées et valeur de référence", niveau:"TG", icon:"📏", color:"#0f766e", component: SimulationIncertitudesComposees },
  { id:177, label:"Satellites et lois de Kepler", niveau:"TG", icon:"🛰️", color:"#4338ca", component: SimulationSatellites },
  { id:181, label:"Diffraction : angle caractéristique", niveau:"TG", icon:"🌊", color:"#0e7490", component: SimulationDiffractionOnde },
  { id:182, label:"Trous d’Young et interfrange", niveau:"TG", icon:"🌈", color:"#be185d", component: SimulationYoung },
  { id:183, label:"Interférences de deux ondes", niveau:"TG", icon:"〰️", color:"#0e7490", component: SimulationInterfTG },
  { id:211, label:"Intensité sonore, niveau et atténuation", niveau:"TG", icon:"🔊", color:"#0e7490", component: SimulationIntensiteSonore },
  { id:117, label:"L’œil et la loupe : accommodation, diamètre apparent, grossissement", niveau:"TSTL", icon:"👁️", color:"#0e7490",
    component: SimulationOeilLoupe },
  { id:118, label:"Le microscope : image intermédiaire, mise au point, grossissement", niveau:"TSTL", icon:"🔬", color:"#0e7490",
    component: SimulationMicroscope },
  { id:120, label:"La lunette astronomique : afocale, grossissement", niveau:"TSTL", icon:"🔭", color:"#0e7490",
    component: SimulationLunette },
  { id:137, label:"Chiralité et carbone asymétrique : molécule chirale, miroir, représentation de Cram", niveau:"TSTL", icon:"🫲", color:"#0f766e",
    component: SimulationChiralite },
  { id:145, label:"Configuration absolue R/S : règles CIP, sens de rotation, deux carbones asymétriques", niveau:"TSTL", icon:"🧭", color:"#0f766e",
    component: SimulationConfigurationRS },
  { id:138, label:"Acide faible : coefficient de dissociation, constante d’acidité Ka et pKa", niveau:"TSTL", icon:"🧫", color:"#b45309",
    component: SimulationAcideFaible },
  { id:139, label:"pH, pKa et espèce prédominante", niveau:"TSTL", icon:"🎨", color:"#7c3aed",
    component: SimulationPredoTstl },
  { id:141, label:"Solution tampon : choisir le couple et la préparer", niveau:"TSTL", icon:"🧪", color:"#0f766e",
    component: SimulationTamponTstl },
  { id:142, label:"CO₂ dissous : couples, répartition des espèces et solubilité", niveau:"TSTL", icon:"🫧", color:"#0e7490",
    component: SimulationCo2Dissous },
  { id:143, label:"Extraction acide-base : le pH décide où va le composé", niveau:"TSTL", icon:"⚗️", color:"#b45309",
    component: SimulationExtractionAcideBase },
  { id:144, label:"Stéréoisomères : énantiomères, diastéréoisomères, Z et E", niveau:"TSTL", icon:"🪞", color:"#0f766e",
    component: SimulationStereoisomeres },
  { id:227, label:"Caractéristique d’un panneau photovoltaïque", niveau:"TSTL", icon:"☀️", color:"#b45309",
    component: SimulationPanneauPhotovoltaique },
  { id:228, label:"Rendement d’un panneau photovoltaïque", niveau:"TSTL", icon:"🔆", color:"#b45309",
    component: SimulationPanneauRendement },
  { id:229, label:"Éclairement et distance à la source", niveau:"TSTL", icon:"💡", color:"#b45309",
    component: SimulationPanneauEclairement },
  { id:230, label:"Laser : énergie reçue et sécurité", niveau:"TSTL", icon:"🔴", color:"#b91c1c",
    component: SimulationLaser },
  { id:231, label:"Batterie : énergie et durée", niveau:"TSTL", icon:"🔋", color:"#15803d",
    component: SimulationBatterie },
  { id:232, label:"Effet Joule : chaleur et pertes", niveau:"TSTL", icon:"🔥", color:"#c2410c",
    component: SimulationJoule },
  { id:233, label:"Chaîne énergétique et rendement", niveau:"TSTL", icon:"⚙️", color:"#6d28d9",
    component: SimulationChaine },
  { id:238, label:"Conservation de l’énergie : bilan et signe des transferts", niveau:"TSTL", icon:"⚖️", color:"#0f766e",
    component: SimulationSigne },
  { id:244, label:"Formes d’énergie stockée : cinétique, potentielle, interne", niveau:"TSTL", icon:"🎢", color:"#b45309",
    component: SimulationFormes },
  { id:245, label:"Travail ou transfert thermique : classer les transferts d’énergie", niveau:"TSTL", icon:"🔀", color:"#0e7490",
    component: SimulationModesTransfert },
  { id:250, label:"Travail du poids : moteur, résistant ou nul selon le trajet", niveau:"TSTL", icon:"⛰️", color:"#b45309",
    component: SimulationPoidsTrajet },
  { id:251, label:"Lancer vers le haut et chute : courbes d’énergie", niveau:"TSTL", icon:"🎾", color:"#0f766e",
    component: SimulationLancerChute },
  { id:260, label:"Distance de freinage : énergie cinétique et travail de la force de freinage", niveau:"TSTL", icon:"🚗", color:"#c2410c",
    component: SimulationFreinage },
  { id:261, label:"Chute d’une hauteur h : vitesse d’arrivée et force de frottement moyenne", niveau:"TSTL", icon:"🛝", color:"#7c3aed",
    component: SimulationChute },
  { id:262, label:"Looping : vitesse en chaque point et hauteur minimale de départ", niveau:"TSTL", icon:"🎢", color:"#be123c",
    component: SimulationLooping },
  { id:263, label:"Flipper : vitesse d’éjection minimale pour atteindre le haut de la rampe", niveau:"TSTL", icon:"🕹️", color:"#0e7490",
    component: SimulationFlipper },
  { id:264, label:"Vitesse et accélération d’un mobile : des positions aux dérivées", niveau:"TSTL", icon:"🏎️", color:"#0b4f94", component: SimulationVecteursVAStl },
  { id:265, label:"Lire une vitesse sur un graphique x(t)", niveau:"TSTL", icon:"📈", color:"#7c3aed", component: SimulationPenteXt },
  { id:266, label:"Gravitation et poids : force entre deux corps, intensité de pesanteur", niveau:"TSTL", icon:"🌍", color:"#0e7490", component: SimulationGravitation },
  { id:267, label:"Champ et force électrostatiques entre deux armatures : E = U/d, F = qE", niveau:"TSTL", icon:"⚡", color:"#7c3aed", component: SimulationChampElec },
  { id:268, label:"Bilan des forces et lois de Newton sur un mouvement rectiligne : ΣF = m a", niveau:"TSTL", icon:"🛷", color:"#0b4f94", component: SimulationNewtonRect },
  { id:269, label:"Chute libre plane : accélération (0 ; −g), sommet, portée et angle de tir", niveau:"TSTL", icon:"🏹", color:"#0b4f94", component: SimulationChutePlane },
  { id:270, label:"Chute avec frottement visqueux : vitesse limite, équation différentielle et méthode d’Euler", niveau:"TSTL", icon:"🍯", color:"#0b4f94", component: SimulationChuteVisqueuse },
  { id:87, label:"Son : spectre, hauteur, timbre et niveau sonore", niveau:"TSTL", icon:"🔊", color:"#0e7490",
    component: SimulationSon },
  { id:88, label:"Échographe : écho, célérité et résolution", niveau:"TSTL", icon:"🩻", color:"#0891b2",
    component: SimulationEchographe },
  { id:91, label:"Échographe 2D : image en éventail, profondeur et fréquence", niveau:"TSTL", icon:"🩺", color:"#0e7490",
    component: SimulationEchographe2D },
  { id:89, label:"Machines thermiques : PAC, groupe froid et COP", niveau:"TSTL", icon:"🔥", color:"#b45309",
    component: SimulationMachinesThermiques },
  { id:147, label:"Acides et bases : le pH d'un acide fort ou faible", niveau:"TSTL", icon:"🧪", color:"#0f766e",
    component: SimulationAcideStl },
  { id:148, label:"Acides et bases : pH, pKa et prédominance", niveau:"TSTL", icon:"📊", color:"#0f766e",
    component: SimulationPredomStl },
  { id:149, label:"Acides et bases : la solution tampon", niveau:"TSTL", icon:"🧫", color:"#0f766e",
    component: SimulationTamponStl },
  { id:85, label:"Acides et bases : titrage pH-métrique et choix d'un indicateur", niveau:"TSTL", icon:"⚗️", color:"#0f766e",
    component: SimulationAcidesBases },
  { id:92, label:"Mécanismes réactionnels : addition de HBr, carbocation et flèches courbes", niveau:"TSTL", icon:"⚗️", color:"#7c3aed", component: SimulationMecanismesReactionnels },
  { id:93, label:"Régiosélectivité de l'addition de HBr : carbocations et produit majoritaire", niveau:"BTS", icon:"⚗️", color:"#7c3aed", component: SimulationRegioselectiviteHBr },
  { id:94, label:"Contrôle cinétique ou thermodynamique : addition de HBr sur le buta-1,3-diène", niveau:"BTS", icon:"⚖️", color:"#ea580c", component: SimulationCinetiqueThermoBTS },
  { id:95, label:"Substitution ou élimination ? SN1, SN2, E1 et E2 sur les halogénoalcanes", niveau:"BTS", icon:"🔀", color:"#0891b2", component: SimulationSubstitutionElimination },
  { id:96, label:"Addition du dibrome sur un alcène : ion bromonium et addition anti", niveau:"BTS", icon:"🟤", color:"#9a3412", component: SimulationAdditionDibrome },
  { id:97, label:"Transposition de carbocation : migration d’un hydrure ou d’un méthyle", niveau:"BTS", icon:"↔️", color:"#7c3aed", component: SimulationTranspositionCarbocation },
  { id:98, label:"Syn ou anti ? Stéréosélectivité et stéréospécificité des additions sur un alcène", niveau:"BTS", icon:"🔁", color:"#7c3aed", component: SimulationSyntheseStereo },
  { id:99, label:"Chimiosélectivité : quel groupe fonctionnel réagit ?", niveau:"BTS", icon:"🎯", color:"#7c3aed", component: SimulationChimioselectivite },
  { id:100, label:"Épaississants associatifs : ASE, HASE, HEUR", niveau:"BTS", icon:"🧴", color:"#1d4ed8", component: SimulationEpaisseursAssociatifs },
  { id:217, label:"Courbes d’écoulement et de viscosité : lire un rhéogramme", niveau:"BTS", icon:"📈", color:"#0f766e", component: SimulationRheoCourbes },
  { id:218, label:"Thixotropie : le test 3ITT", niveau:"BTS", icon:"⏱️", color:"#7c3aed", component: SimulationITT3 },
  { id:397, label:"Choisir un épaississant : argile, cellulosique, acrylique, associatif", niveau:"BTS", icon:"🪣", color:"#0f766e", component: SimulationChoisirEpaississant },
  { id:398, label:"Comparer deux méthodes : analyse de variance et test de Fisher", niveau:"BTS", icon:"⚖️", color:"#0369a1", component: SimulationCompMethodes },
  { id:401, label:"Où se cache mon incertitude ? Budget d’un dosage par étalonnage", niveau:"BTS", icon:"🎯", color:"#c2410c", component: SimulationBudgetIncertitude },
  { id:399, label:"Ajouts dosés à volume variable avec une électrode spécifique", niveau:"BTS", icon:"🦷", color:"#0e7490", component: SimulationAjoutsDoses },
  { id:101, label:"Lasure alkyde : séchage oxydant et peau en pot", niveau:"BTS", icon:"🪵", color:"#7c2d12", component: SimulationLasure },
  { id:102, label:"Nomenclature et groupes caractéristiques : nommer, identifier, dessiner", niveau:"1G", icon:"🧬", color:"#0f766e", component: SimulationNomenclatureOrganique },
  { id:86, label:"Synthèse organique : estérification, Dean-Stark et CCM", niveau:"TSTL", icon:"⚗️", color:"#9a3412",
    component: SimulationEsterification },
  { id:90, label:"Optimiser une synthèse : vitesse, rendement et coût", niveau:"TSTL", icon:"📈", color:"#15803d",
    component: SimulationOptimiserSynthese },
  { id:48, label:"Champ et force : gravitation et électrostatique", niveau:"1G", icon:"🌍", color:"#3f6212",
    component: SimulationChampForce },
  { id:49, label:"Deux corps en interaction : gravitation et Coulomb", niveau:"1G", icon:"🌙", color:"#3f6212",
    component: SimulationDeuxCorps },
  { id:50, label:"Condensateur plan et gouttelette de Millikan", niveau:"1G", icon:"⚡", color:"#3f6212",
    component: SimulationCondensateurMillikan },
  { id:51, label:"Électrisation et influence électrostatique", niveau:"1G", icon:"🧤", color:"#3f6212",
    component: SimulationElectrisation },
  { id:52, label:"Mouvement d'un système : variation de vitesse et forces", niveau:"1G", icon:"🚀", color:"#3f6212",
    component: SimulationMouvementSysteme },
  { id:106, label:"Travail d’une force et énergie cinétique", niveau:"1G", icon:"🏋️", color:"#3f6212",
    component: SimulationTravail },
  { id:107, label:"Énergies cinétique, potentielle et mécanique", niveau:"1G", icon:"🎢", color:"#3f6212",
    component: SimulationEnergieMeca },
  { id:108, label:"Pointage d’un film et bilan énergétique", niveau:"1G", icon:"🎞️", color:"#3f6212",
    component: SimulationPointage },
  { id:109, label:"TP de la chalcone : préparer la séance", niveau:"1G", icon:"🧫", color:"#0f766e",
    component: SimulationTpChalcone },
  { id:111, label:"Spectroscopie infrarouge : repérer O–H et C=O", niveau:"1G", icon:"📈", color:"#0f766e",
    component: SimulationIr },
  { id:112, label:"Ampoule à décanter : extraction liquide-liquide", niveau:"1G", icon:"⚗️", color:"#0369a1",
    component: SimulationExtraction },
  { id:152, label:"Quantité de matière : masse molaire, volume molaire", niveau:"1G", icon:"⚖️", color:"#0f766e", component: SimulationQuantiteMatiere },
  { id:153, label:"Concentration en quantité de matière : dissolution et dilution", niveau:"1G", icon:"🧪", color:"#0369a1", component: SimulationConcentrationDilution },
  { id:154, label:"Schéma de Lewis : établir celui d’une molécule ou d’un ion", niveau:"1G", icon:"🧩", color:"#0f766e", component: SimulationLewis },
  { id:155, label:"Géométrie, électronégativité et polarité d’une entité", niveau:"1G", icon:"🧊", color:"#7c3aed", component: SimulationGeometriePolarite },
  { id:158, label:"Savons et amphiphilie : pourquoi un savon lave", niveau:"1G", icon:"🧼", color:"#0e7490", component: SimulationSavonAmphiphile },
  { id:163, label:"Statique des fluides : pression et profondeur", niveau:"1G", icon:"🤿", color:"#0369a1", component: SimulationStatiqueFluides1G },
  { id:161, label:"Mesure et incertitudes : variabilité, types A et B", niveau:"1G", icon:"📏", color:"#b45309", component: SimulationMesureIncertitudes },
  { id:157, label:"Dissolution d’un solide ionique dans l’eau : équation et concentration des ions", niveau:"1G", icon:"🧂", color:"#0e7490", component: SimulationDissolutionIonique },
  { id:160, label:"Couleurs : lumières, filtres et couleur des objets", niveau:"1G", icon:"🎨", color:"#c026d3", component: SimulationCouleurs },
  { id:164, label:"Lumière : domaines spectraux et énergie d’un photon", niveau:"1G", icon:"🌈", color:"#7c3aed", component: SimulationPhoton },
  { id:165, label:"Niveaux d’énergie : absorption, émission et spectres de raies", niveau:"1G", icon:"⚛️", color:"#4338ca", component: SimulationNiveaux },
  { id:159, label:"Combustions : énergie libérée et énergies de liaison", niveau:"1G", icon:"🔥", color:"#b45309", component: SimulationCombustions },
  { id:156, label:"Oxydo-réduction : couples, demi-équations et équation de réaction", niveau:"1G", icon:"🔋", color:"#be123c", component: SimulationOxydoReduction },
  { id:162, label:"Fluide au repos : pression, force pressante et loi de Mariotte", niveau:"1G", icon:"💉", color:"#0369a1", component: SimulationPressionMariotte },
  { id:115, label:"Lentille mince : image, conjugaison et grandissement", niveau:"1G", icon:"🔍", color:"#0e7490",
    component: SimulationLentilleMince },
  { id:150, label:"Ondes mécaniques : célérité et retard", niveau:"1G", icon:"🌊", color:"#0369a1",
    component: SimulationOndesCelerite },
  { id:151, label:"Ondes mécaniques : période, longueur d’onde et relation λ = c·T", niveau:"1G", icon:"🌊", color:"#0369a1",
    component: SimulationOndesPeriode },
  { id:56, label:"Référentiel et mouvement : décrire un mouvement", niveau:"2GT", icon:"🚃", color:"#4338ca",
    component: SimulationMouvementReferentiel },
  { id:180, label:"Réactif limitant", niveau:"2GT", icon:"🧪", color:"#c2410c",
    component: SimulationReactifLimitant },
  { id:191, label:"Le son : émission et propagation", niveau:"2GT", icon:"🔔", color:"#0e7490",
    component: SimulationSonEmission2gt },
  { id:57, label:"Atomes, ions et molécules : la quête de l’octet", niveau:"2GT", icon:"⚛️", color:"#16a34a",
    component: SimulationAtomesMolecules },
  { id:178, label:"Quantité de matière : compter les entités et la mole", niveau:"2GT", icon:"🥚", color:"#0f766e",
    component: SimulationQuantiteMatiere2gt },
  { id:58, label:"Familles chimiques : même colonne, mêmes comportements", niveau:"2GT", icon:"🧩", color:"#b45309",
    component: SimulationFamillesChimiques },
  { id:179, label:"Équation de réaction : écrire et ajuster", niveau:"2GT", icon:"⚗️", color:"#0f766e", component: SimulationEquationReaction },
  { id:195, label:"Changement d’état et énergie", niveau:"2GT", icon:"🧊", color:"#0369a1", component: SimulationChangementEtat2gt },
  { id:200, label:"L’œil réduit : une lentille et un écran", niveau:"2GT", icon:"👁️", color:"#0e7490", component: SimulationOeilReduit2gt },
  { id:197, label:"Chromatographie sur couche mince", niveau:"2GT", icon:"🧪", color:"#0f766e", component: SimulationCcm2gt },
  { id:204, label:"Synthèse d’une espèce naturelle : reflux et CCM", niveau:"2GT", icon:"🍌", color:"#b45309", component: SimulationSyntheseReflux2gt },
  { id:59, label:"Les forces : modéliser une action mécanique", niveau:"2GT", icon:"➡️", color:"#0f766e",
    component: SimulationForcesVecteurs },
  { id:60, label:"Principe d’inertie : forces et mouvement", niveau:"2GT", icon:"⚖️", color:"#7c3aed",
    component: SimulationPrincipeInertie },
  { id:61, label:"Dissolution et concentration en masse", niveau:"2GT", icon:"🧂", color:"#0f766e",
    component: SimulationDissolution },
  { id:62, label:"Dilution et échelle de teintes", niveau:"2GT", icon:"💧", color:"#7b2d8e",
    component: SimulationDilution },
  { id:63, label:"Mélanges : miscibilité, solubilité et densité", niveau:"2GT", icon:"🧴", color:"#b45309",
    component: SimulationMelanges },
  { id:198, label:"Tests chimiques de gaz et d’eau", niveau:"2GT", icon:"🧫", color:"#0f766e", component: SimulationTestsChimiques2gt },
  { id:196, label:"Corps pur ou mélange ?", niveau:"2GT", icon:"🌡️", color:"#0369a1", component: SimulationCorpsPur2gt },
  { id:199, label:"Image réelle et grandissement avec une lentille convergente", niveau:"2GT", icon:"🕯️", color:"#0369a1", component: SimulationImageLentille2gt },
  { id:203, label:"Transformation nucléaire : isotopes, Soleil et centrales", niveau:"2GT", icon:"☢️", color:"#b45309", component: SimulationNucleaire2gt },
  { id:201, label:"Dispersion par un prisme", niveau:"2GT", icon:"🔺", color:"#7c3aed", component: SimulationPrisme2gt },
  { id:202, label:"Le noyau de l’atome : taille, masse et écriture ZAX", niveau:"2GT", icon:"🔵", color:"#1d4ed8", component: SimulationNoyauAtome2gt },
  { id:64, label:"Réfraction de la lumière : lois de Snell-Descartes", niveau:"2GT", icon:"🔦", color:"#0369a1",
    component: SimulationRefraction },
  { id:65, label:"Lentille convergente : trajet de la lumière et foyer", niveau:"2GT", icon:"🔍", color:"#0e7490",
    component: SimulationLentille },
  { id:66, label:"Spectres d’émission : corps chauds et lampes à décharge", niveau:"2GT", icon:"🌈", color:"#b45309",
    component: SimulationSpectres },
  { id:190, label:"Signal sonore : période et fréquence", niveau:"2GT", icon:"🎼", color:"#0f766e",
    component: SimulationSignalSonore2gt },
  { id:192, label:"Niveau sonore et dangers", niveau:"2GT", icon:"🎧", color:"#0369a1",
    component: SimulationNiveauSonore2gt },
  { id:193, label:"Mesure : variabilité et écart-type", niveau:"2GT", icon:"📊", color:"#b45309",
    component: SimulationMesureVariabilite2gt },
  { id:194, label:"Mesure : incertitude et résultat", niveau:"2GT", icon:"📐", color:"#0369a1",
    component: SimulationMesureIncertitude2gt },
  { id:67, label:"L’ISS en chute libre : pourquoi les astronautes flottent", niveau:"2GT", icon:"🛰️", color:"#4338ca",
    component: SimulationISS },
  { id:140, label:"Chute libre : la variation de vitesse et la force", niveau:"2GT", icon:"🍎", color:"#b45309",
    component: SimulationChuteLibre },
  { id:68, label:"Circuits électriques : intensité et tension", niveau:"2GT", icon:"🔌", color:"#1d4ed8",
    component: SimulationCircuits },
  { id:69, label:"Loi d’Ohm, caractéristique et capteur résistif", niveau:"2GT", icon:"🌡️", color:"#0369a1",
    component: SimulationLoiOhm },
  { id:70, label:"Courant électrique et débit de charges", niveau:"1G", icon:"⚡", color:"#0369a1",
    component: SimulationDebitCharges },
  { id:71, label:"Puissance, effet Joule et rendement", niveau:"1G", icon:"🔥", color:"#c2410c",
    component: SimulationPuissanceJoule },
  { id:72, label:"Caractéristique d’une pile : source réelle de tension", niveau:"1G", icon:"🔋", color:"#15803d",
    component: SimulationCaracPile },
  { id:73, label:"Diffraction des rayons X : identifier une structure cubique", niveau:"BTS", icon:"🔷", color:"#1d4ed8",
    component: SimulationDiffractionRX },
  { id:74, label:"Mailles cristallines : motif, compacité et sites", niveau:"BTS", icon:"🧊", color:"#7c3aed",
    component: SimulationMailles },
  { id:75, label:"RMN du proton : du spectre à la structure", niveau:"BTS", icon:"🧲", color:"#0f766e",
    component: SimulationRMN },
  { id:76, label:"RMN ¹³C et 2D : COSY et HSQC", niveau:"BTS", icon:"🧬", color:"#0f766e",
    component: SimulationRMNC2D },
  { id:53, label:"Solubilité et miscibilité : le bilan des interactions", niveau:"1G", icon:"🧪", color:"#2a9d8f",
    component: SimulationSolubilite },
  { id:34, label:"S'APP : s'approprier un énoncé", niveau:"COMP", icon:"🎯", color:"#5b4bdb",
    component: SimulationAtelierSapp },
  { id:35, label:"S'APP : lire un graphique", niveau:"COMP", icon:"📈", color:"#5b4bdb",
    component: SimulationAtelierSapp },
  { id:36, label:"REA : réaliser un calcul", niveau:"COMP", icon:"🧮", color:"#5b4bdb",
    component: SimulationAtelierRealiser },
  { id:37, label:"ANA : analyser un problème", niveau:"COMP", icon:"🧭", color:"#5b4bdb",
    component: SimulationAtelierAnalyser },
  { id:77, label:"VAL : valider un résultat", niveau:"COMP", icon:"✅", color:"#5b4bdb",
    component: SimulationAtelierValider },
  { id:38, label:"Je m'entraîne !", niveau:"COMP", icon:"🏋️", color:"#5b4bdb",
    component: SimulationEntrainement },
    // Pages hors menu (niveau « COMPTE ») : connexion et suivi, ouvertes par les boutons « Mon compte » et « Suivi professeur »
  { id:39, label:"Mon compte", niveau:"COMPTE", icon:"👧👦", color:"#25628f", component: SimulationCompte },
  { id:40, label:"Mes classes", niveau:"COMPTE", icon:"📊", color:"#25628f", component: SimulationSuiviProf },
  // Page hors menu : à propos et contact (ouverte depuis le bas du menu et le pied de page)
  { id:47, label:"À propos et contact", niveau:"COMPTE", icon:"ℹ️", color:"#475569", component: SimulationAPropos },
  // Page « Pour les enseignants » (présentation sans jargon, pour les collègues) : hors menu, ouverte depuis le pied de page et l'accueil
  // Essai public des « Questions en direct » (séance fictive, sans compte) : hors menu, ouvert depuis l'accueil et la page « Pour les enseignants »
  { id:349, label:"Essayer les questions en direct", niveau:"COMPTE", icon:"🙋", color:"#0b4f94", component: SimulationEssaiDirect },
  // Essai public des devoirs (classe fictive, sans compte) : hors menu, ouvert depuis la page « Pour les enseignants »
  { id:357, label:"Essayer les devoirs", niveau:"COMPTE", icon:"📌", color:"#0b4f94", component: SimulationEssaiDevoirs },
  { id:358, label:"Essayer un TP à rendre", niveau:"COMPTE", icon:"🧪", color:"#0b4f94", component: SimulationEssaiTP },
  { id:400, label:"Découvrir le tableur", niveau:"COMPTE", icon:"📊", color:"#0b4f94", component: SimulationEssaiTableur },
  { id:359, label:"Essayer de créer une classe", niveau:"COMPTE", icon:"👥", color:"#0b4f94", component: SimulationEssaiClasse },
  // Maquette du cahier de projet des groupes de TSTL (hors menu, non annoncée sur les pages publiques, sans compte, rien n'est enregistré)
  { id:402, label:"Maquette du cahier de projet", niveau:"COMPTE", icon:"📓", color:"#0b4f94", component: SimulationEssaiCahierProjet },
  // Cahier de projet d'un groupe (élèves membres et professeurs de la classe) : ouvert depuis « Mes classes › Projets » ou la carte de l'espace élève
  { id:403, label:"Cahier de projet", niveau:"COMPTE", icon:"📓", color:"#0b4f94", component: SimulationCahierProjet },
  { id:352, label:"Rejoindre une séance de questions en direct", niveau:"COMPTE", icon:"🙋", color:"#0b4f94", component: SimulationRejoindreDirect },
  // Carte publique des établissements (nom et commune seulement) : ouverte à tous, ?sim=110
  { id:110, label:"Les établissements", niveau:"COMPTE", icon:"📍", color:"#0b4f94", component: SimulationCarteEtablissements },
  { id:105, label:"Pour les enseignants", niveau:"COMPTE", icon:"🧑‍🏫", color:"#0b4f94", component: SimulationPourEnseignants },
  // Page hors menu : le modèle de la simulation 53 en détail (équations, valeurs, couples testés) ; ouverte depuis la simulation 53
  { id:219, label:"Solubilité et miscibilité : le modèle en détail", niveau:"COMPTE", icon:"📐", color:"#2a9d8f", component: SimulationModeleSolubilite },
  // Histoire à choix « Une journée au labo » (BTS, d'après le CCF4 : Vinnapas → Orgal) : hors menu, ?sim=81
  // Page d'accueil d'un chapitre (simulations + exercices par compétence) : ?sim=82&chap=<id d'un chapitre de chapitres.js>
  { id:103, label:"Mes fiches", niveau:"COMPTE", icon:"📇", color:"#be185d", component: SimulationFiches },
  // Classement public (étoiles, semaine, défis, régularité) : ouvert à tous, même sans compte, ?sim=104
  { id:104, label:"Classement", niveau:"COMPTE", icon:"🏅", color:"#b45309", component: SimulationClassement },
  // Toutes les questions interactives, rangées par type : ouverte à tous, menu « Mes outils », ?sim=601
  { id:601, label:"Questions interactives", niveau:"COMPTE", icon:"✋", color:"#0b4f94", component: SimulationInteractives },
  // Produits formulés à déformuler (BTS), ouverte depuis les chapitres de formulation : ?sim=602&produit=ciment
  { id:602, label:"Produits à déformuler", niveau:"COMPTE", icon:"🧴", color:"#0b4f94", component: SimulationDemonter },
  // Objets du quotidien à démonter (« À quoi ça sert ? »), ouverts depuis leur chapitre : ?sim=603&objet=oxymetre
  { id:603, label:"À quoi ça sert ?", niveau:"COMPTE", icon:"🔎", color:"#0b6a78", component: SimulationObjets },
  { id:82, label:"Page d'un chapitre", niveau:"COMPTE", icon:"📚", color:"#5b4bdb", component: SimulationChapitre },
  // Page d'un thème (?sim=110&theme=ANA&carte=431) : les simulations d'un thème par niveau, avec leurs prérequis ; accueil des 16 thèmes sans « theme »
  { id:600, label:"Les simulations, par thème", niveau:"COMPTE", icon:"🧭", color:"#0b4f94", component: SimulationTheme },
  { id:81, label:"Une journée au labo (histoire à choix, BTS)", niveau:"COMPTE", icon:"🧪", color:"#0f766e", component: SimulationHistoireLabo },
  // Histoire à choix « Contre-typer la Percutaféine » (BTS, d'après le TP / CCF4 gel à la caféine) : hors menu, ?sim=113
  { id:113, label:"Contre-typage de la Percutaféine (histoire à choix, BTS)", niveau:"COMPTE", icon:"🧴", color:"#0f766e", component: SimulationHistoirePercutafeine },
  // Jeux : Laser Maze (optique) et Urgence au labo (dilutions) ; ?sim=290 et ?sim=291
  { id:290, label:"Laser Maze (jeu, optique géométrique)", niveau:"COMPTE", icon:"🔦", color:"#0b4f94", component: SimulationLaserMaze },
  { id:291, label:"Urgence au labo : dilutions (jeu)", niveau:"COMPTE", icon:"🧪", color:"#c2410c", component: SimulationCuisineDilution },
  // Jeu de Noël « Le sapin de la Paillasse » (guirlande des pH, Briggs-Rauscher, étoile Arduino) : ?sim=461
  { id:461, label:"Le sapin de la Paillasse (jeu de Noël)", niveau:"COMPTE", icon:"🎄", color:"#0b1d3a", component: SimulationSapinNoel },
  // Grapheur : retiré le 8 décembre 2026 (ses fonctions sont dans le tableur) ; l’adresse ?sim=124 affiche seulement un message d’orientation
  { id:124, label:"Grapheur", niveau:"COMPTE", icon:"📈", color:"#1d4ed8", component: SimulationGrapheur },
  // Tableur (cellules, formules, recopie, envoi vers le grapheur) : outil hors menu, ouvert par son lien (?sim=324), réservé à l'administrateur pour l'instant
  { id:324, label:"Tableur", niveau:"COMPTE", icon:"🧮", color:"#15803d", component: SimulationTableur },
  // Traitement de texte (titres, gras, listes, couleurs, impression) : outil hors menu, ouvert par son lien (?sim=325), réservé à l'administrateur pour l'instant
  { id:325, label:"Texte", niveau:"COMPTE", icon:"📝", color:"#7c3aed", component: SimulationTexte },
  // Mes documents (devoirs à faire / rendus, fenêtres partagées, accès aux trois outils) : outil hors menu, ouvert par son lien (?sim=326), réservé à l'administrateur pour l'instant
  { id:326, label:"Mes documents", niveau:"COMPTE", icon:"📂", color:"#6366f1", component: SimulationMesDocuments },
  { id:146, label:"Tensioactifs : de la structure à la CMC", niveau:"BTS", icon:"🫧", color:"#0369a1", component: SimulationTensioactifs },
  { id:220, label:"Charge d’un tensioactif selon le pH", niveau:"BTS", icon:"⚡", color:"#7c3aed", component: SimulationChargeTensioactifs },
  { id:221, label:"Sens de l’émulsion et épaississement", niveau:"BTS", icon:"🥣", color:"#0ea5e9", component: SimulationSensEmulsion },
  { id:222, label:"Instabilités des émulsions", niveau:"BTS", icon:"⏳", color:"#7c3aed", component: SimulationInstabilite },
  { id:223, label:"HLB requis et mélange d’émulsifiants", niveau:"BTS", icon:"⚖️", color:"#7c3aed", component: SimulationHlb },
  { id:224, label:"Stabilité d’une suspension : charge, pH et sel", niveau:"BTS", icon:"⚗️", color:"#0e7490", component: SimulationSuspension },
  { id:225, label:"Mouiller, disperser, stabiliser une suspension", niveau:"BTS", icon:"🧪", color:"#0f766e", component: SimulationDispersion },
  { id:226, label:"Mousses : former, stabiliser, détruire", niveau:"BTS", icon:"🫧", color:"#0f766e", component: SimulationMousse },
  { id:234, label:"Mouillage : tension superficielle, angle de contact, tension critique", niveau:"BTS", icon:"💧", color:"#0f766e", component: SimulationMouillage },
  { id:237, label:"Milieux dispersés : types et causes d’instabilité", niveau:"BTS", icon:"🌫️", color:"#0369a1", component: SimulationMilieuxDisperses },
  { id:243, label:"Microémulsions : types de Winsor et effet du sel", niveau:"BTS", icon:"🧪", color:"#0e7490", component: SimulationWinsor },
  { id:246, label:"Diagramme ternaire des microémulsions", niveau:"BTS", icon:"🔺", color:"#7c3aed", component: SimulationTernaire },
  { id:247, label:"Couleur : L*, a*, b* et écart de couleur", niveau:"BTS", icon:"🎨", color:"#0891b2", component: SimulationCielab },
  { id:248, label:"Diagramme de chromaticité : lire les couleurs", niveau:"BTS", icon:"🌈", color:"#7c3aed", component: SimulationXyy },
  { id:249, label:"Éclairage et métamérisme", niveau:"BTS", icon:"💡", color:"#d97706", component: SimulationMetamerisme },
  { id:299, label:"Synthèse additive et synthèse soustractive : mélanger lumières, filtres et pigments", niveau:"BTS", icon:"🎨", color:"#c026d3", component: SimulationSyntheseCouleurs },
  { id:300, label:"Photons, niveaux d’énergie et domaines spectraux", niveau:"BTS", icon:"⚛️", color:"#7c3aed", component: SimulationLumiereMatiere },
  { id:301, label:"Fluorescence et phosphorescence : Perrin-Jablonski", niveau:"BTS", icon:"💡", color:"#16a34a", component: SimulationFluorescence },
  { id:302, label:"Fluorescence X : de la lacune à la raie de l’élément", niveau:"BTS", icon:"☢️", color:"#7c3aed", component: SimulationFluoX },
  { id:303, label:"UV-visible : couleur, conjugaison et auxochromes", niveau:"BTS", icon:"🌈", color:"#7c3aed", component: SimulationChromophores },
  { id:313, label:"Atomes dans une flamme : émission (SEF) et absorption (SAA)", niveau:"BTS", icon:"🔥", color:"#d97706", component: SimulationFlamme },
  { id:314, label:"ICP : pourquoi un plasma ?", niveau:"BTS", icon:"⚡", color:"#be185d", component: SimulationIcp },
  { id:304, label:"Infrarouge : de la liaison-ressort au spectre", niveau:"BTS", icon:"🔬", color:"#0f766e", component: SimulationInfrarouge },
  { id:305, label:"Piles : polarité, équation de fonctionnement et durée", niveau:"TSTL", icon:"🔋", color:"#b45309", component: SimulationPileStl },
  { id:306, label:"RMN du proton : attribuer un spectre", niveau:"TSTL", icon:"🧲", color:"#0f766e", component: SimulationRmnStl },
  { id:307, label:"UV-visible : énergie, identification et dosage par étalonnage", niveau:"TSTL", icon:"🔆", color:"#6d28d9", component: SimulationUvVisibleStl },
  { id:308, label:"Infrarouge : énergie des photons, bandes et structures", niveau:"TSTL", icon:"🔬", color:"#0f766e", component: SimulationIrStl },
  { id:309, label:"Dissoudre ou précipiter ? Qr, Ks et solution saturée", niveau:"TSTL", icon:"🧊", color:"#0369a1", component: SimulationKsq },
  { id:311, label:"Précipitation sélective des hydroxydes selon le pH", niveau:"TSTL", icon:"⚗️", color:"#7c3aed", component: SimulationHyd },
  { id:312, label:"Chaud, froid : solubilité, température et recristallisation", niveau:"TSTL", icon:"🧊", color:"#b45309", component: SimulationTsol },
  { id:316, label:"Filtres passifs : passe-bas, passe-haut et fréquence de coupure", niveau:"TSTL", icon:"📶", color:"#0f766e", component: SimulationFiltre },
  { id:317, label:"Choisir un filtre : spectre, bande passante et gabarit", niveau:"TSTL", icon:"📊", color:"#7c3aed", component: SimulationGab },
  { id:315, label:"Amplifier une tension : de quelques mV au CAN", niveau:"TSTL", icon:"📈", color:"#0891b2", component: SimulationAmp },
  { id:318, label:"Loi de Biot et excès énantiomérique", niveau:"TSTL", icon:"🧪", color:"#b45309", component: SimulationBiot },
  { id:319, label:"Mésomérie : délocaliser un doublet", niveau:"TSTL", icon:"🔀", color:"#7c3aed", component: SimulationMes },
  { id:320, label:"Stabilité des intermédiaires et produit majoritaire", niveau:"TSTL", icon:"⚖️", color:"#7c3aed", component: SimulationSta },
  { id:321, label:"Oscillations libres : période, amortissement et régimes", niveau:"TSTL", icon:"〰️", color:"#0369a1", component: SimulationOsl },
  { id:322, label:"Énergie d’un oscillateur et entretien des oscillations", niveau:"TSTL", icon:"🔋", color:"#7c3aed", component: SimulationOse },
  { id:323, label:"Oscillations forcées et résonance", niveau:"TSTL", icon:"📡", color:"#0f766e", component: SimulationOsr },
  { id:327, label:"Onde stationnaire : l’onde qui va et l’onde qui revient", niveau:"TSTL", icon:"🪢", color:"#0369a1", component: SimulationOst },
  { id:328, label:"Corde vibrante : modes propres", niveau:"TSTL", icon:"🎸", color:"#0369a1", component: SimulationCvb },
  { id:329, label:"Colonne d’air : tuyau ouvert, tuyau fermé", niveau:"TSTL", icon:"🎺", color:"#0f766e", component: SimulationTuy },
  { id:330, label:"Rayonnement d’un corps : température, loi de Wien et loi de Stefan", niveau:"TSTL", icon:"🌡️", color:"#b45309", component: SimulationRay },
  { id:331, label:"Grandeurs photométriques : l’œil, le lumen et le lux", niveau:"TSTL", icon:"💡", color:"#a16207", component: SimulationPhm },
  { id:332, label:"Sources d’éclairage : efficacité lumineuse et température de couleur", niveau:"TSTL", icon:"🔆", color:"#a16207", component: SimulationEcl },
  { id:333, label:"Spectre électromagnétique : domaines, indice, photon et effets du rayonnement", niveau:"TSTL", icon:"🌈", color:"#0f766e", component: SimulationOem },
  { id:334, label:"Réflexion totale et angle limite", niveau:"TSTL", icon:"🔦", color:"#be123c", component: SimulationRfl },
  { id:335, label:"Mesurer un indice : réfraction, angle limite et incertitude", niveau:"TSTL", icon:"📐", color:"#0e7490", component: SimulationInd },
  { id:336, label:"Réfractométrie : indice et concentration", niveau:"TSTL", icon:"🧪", color:"#0f766e", component: SimulationRfc },
  { id:337, label:"Propagation libre ou guidée : atténuation", niveau:"TSTL", icon:"📡", color:"#be123c", component: SimulationAtt },
  { id:338, label:"Signal numérique et débit binaire", niveau:"TSTL", icon:"💾", color:"#4338ca", component: SimulationNum },
  { id:339, label:"Porteuse et sélection d’une station", niveau:"TSTL", icon:"📻", color:"#6d28d9", component: SimulationPor },
  { id:340, label:"Fibre optique : guidage et élargissement temporel", niveau:"TSTL", icon:"🔦", color:"#0369a1", component: SimulationFib },
  { id:341, label:"Miroirs plan et sphérique concave", niveau:"TSTL", icon:"🪞", color:"#0369a1", component: SimulationMir },
  { id:342, label:"Le télescope de Newton", niveau:"TSTL", icon:"🔭", color:"#0369a1", component: SimulationTel },
  { id:343, label:"Résolution d’un télescope", niveau:"TSTL", icon:"🔬", color:"#0369a1", component: SimulationRes },
  { id:344, label:"Polariseur et analyseur", niveau:"TSTL", icon:"🕶️", color:"#0369a1", component: SimulationPol },
  { id:345, label:"Afficheur à cristaux liquides", niveau:"TSTL", icon:"🔢", color:"#7c3aed", component: SimulationLcd },
  { id:346, label:"Lire un disque optique", niveau:"TSTL", icon:"💿", color:"#0f766e", component: SimulationDop },
  { id:347, label:"Capacité d’un disque optique", niveau:"TSTL", icon:"🔬", color:"#0369a1", component: SimulationCap },
  { id:348, label:"Pas d’un disque optique", niveau:"TSTL", icon:"💿", color:"#0f766e", component: SimulationPas },
  { id:350, label:"Électrolyse : tension seuil et produits", niveau:"TSTL", icon:"⚡", color:"#b45309", component: SimulationElt },
  { id:351, label:"Électrodéposition : électricité et rendement", niveau:"TSTL", icon:"🪙", color:"#0f766e", component: SimulationEdp },
  { id:353, label:"Chimie verte : économie d’atomes et choix d’un procédé", niveau:"1STL", icon:"🌿", color:"#15803d", component: SimulationChimieVerte },
  { id:354, label:"Quel type de réaction, et où ça réagit ?", niveau:"1STL", icon:"🔬", color:"#6d28d9", component: SimulationTypeReaction },
  { id:355, label:"Réactivité des alcools", niveau:"1STL", icon:"⚗️", color:"#b45309", component: SimulationAlcools },
  { id:356, label:"Hydrogène labile et acidité", niveau:"1STL", icon:"🧪", color:"#6d28d9", component: SimulationAcidite },
  { id:360, label:"Lire une étiquette CLP", niveau:"1STL", icon:"⚠️", color:"#b91c1c", component: SimulationEtiquette },
  { id:361, label:"La fiche de données de sécurité", niveau:"1STL", icon:"📄", color:"#0369a1", component: SimulationFds },
  { id:362, label:"Analyser les consignes de sécurité d’un protocole", niveau:"1STL", icon:"🥽", color:"#0e7490", component: SimulationProtocole },
  { id:363, label:"Que faire d’un déchet ?", niveau:"1STL", icon:"♻️", color:"#15803d", component: SimulationDechets },
  { id:364, label:"Quel procédé choisir ?", niveau:"1STL", icon:"⚖️", color:"#0f766e", component: SimulationProcede },
  { id:365, label:"Extraire une espèce : quel solvant ?", niveau:"1STL", icon:"🧪", color:"#7e22ce", component: SimulationExtractionSolv },
  { id:366, label:"Distiller : le principe de la distillation simple", niveau:"1STL", icon:"🧪", color:"#7e22ce", component: SimulationDistSimple },
  { id:367, label:"Recristalliser un solide", niveau:"1STL", icon:"🧪", color:"#7e22ce", component: SimulationRecrist },
  { id:368, label:"La CCM et la pureté d’un produit", niveau:"1STL", icon:"🧪", color:"#7e22ce", component: SimulationCcmPur },
  { id:369, label:"Température de fusion et pureté", niveau:"1STL", icon:"🧪", color:"#7e22ce", component: SimulationFusion },
  { id:370, label:"Rendement d’une synthèse : du produit brut au produit purifié", niveau:"1STL", icon:"🧪", color:"#7e22ce", component: SimulationRdtPur },
  { id:376, label:"Loi de vitesse : ordre 0, ordre 1 et temps de demi-réaction", niveau:"TSTL", icon:"⏱️", color:"#0369a1", component: SimulationLoiVitesse },
  { id:377, label:"Suivi cinétique : déterminer l’ordre et la constante de vitesse", niveau:"TSTL", icon:"📉", color:"#1d4ed8", component: SimulationSuiviCinetique },
  { id:378, label:"Nombre d’oxydation : oxydant, réducteur et électrons échangés", niveau:"TSTL", icon:"⚖️", color:"#6d28d9", component: SimulationNombreOxydation },
  { id:379, label:"Diagramme d’état, enthalpie de changement d’état et capacité thermique", niveau:"TSTL", icon:"🧊", color:"#0369a1", component: SimulationEtatEnthalpie },
  { id:380, label:"Enthalpie standard de réaction : loi de Hess et pouvoir calorifique", niveau:"TSTL", icon:"🔥", color:"#c2410c", component: SimulationHess },
  { id:383, label:"Onde progressive sinusoïdale : double périodicité, longueur d’onde et puissance", niveau:"TSTL", icon:"🌊", color:"#0e7490", component: SimulationOndeSin },
  { id:372, label:"Mesurer avec un capteur : caractéristique et sensibilité", niveau:"1STL", icon:"🌡️", color:"#0369a1", component: SimulationCapteur },
  { id:373, label:"Étalonner un capteur : courbe d’étalonnage et gamme adaptée", niveau:"1STL", icon:"🎯", color:"#0369a1", component: SimulationHygro },
  { id:384, label:"Régulation d’un bain chauffé : procédé stable, point de fonctionnement et critères de performance", niveau:"TSTL", icon:"🌡️", color:"#0e7490", component: SimulationRegulBain },
  { id:371, label:"Mesurer et évaluer l’incertitude : séries de mesures, notice d’un appareil et compatibilité", niveau:"1STL", icon:"📏", color:"#0369a1", component: SimulationJfi },
  { id:374, label:"La chaîne de mesure : conditionner et numériser", niveau:"1STL", icon:"📟", color:"#0369a1", component: SimulationChm },
  { id:375, label:"Chaîne de mesure en tout ou rien : alerte et régulation de température", niveau:"1STL", icon:"🌡️", color:"#0f766e", component: SimulationTor },
  { id:416, label:"L’œil : voir net, accommoder, corriger", niveau:"1STL", icon:"👁️", color:"#0e7490", component: SimulationOeil1 },
  { id:417, label:"Voir les couleurs : cônes, synthèses et filtres", niveau:"1STL", icon:"🎨", color:"#be185d", component: SimulationCouleur1 },
  { id:414, label:"Lentille mince : images, focométrie et loupe", niveau:"1STL", icon:"🔍", color:"#0369a1", component: SimulationLentille1 },
  { id:419, label:"Acides et bases en solution aqueuse", niveau:"1STL", icon:"🧪", color:"#0f766e", component: SimulationAb1 },
  { id:415, label:"L’appareil photo numérique : mise au point, zoom, ouverture et capteur", niveau:"1STL", icon:"📷", color:"#0369a1", component: SimulationAppareil1 },
  { id:420, label:"Préparer une solution : quantité de matière et concentration", niveau:"1STL", icon:"⚖️", color:"#0369a1", component: SimulationSol1 },
  { id:410, label:"Amplifier avec un ALI : rapport d’amplification et saturation", niveau:"1STL", icon:"🔊", color:"#0369a1", component: SimulationAli1 },
  { id:418, label:"L’image numérique : coder, stocker, transmettre", niveau:"1STL", icon:"💾", color:"#0369a1", component: SimulationNumerique1 },
  { id:421, label:"De la structure aux propriétés : géométrie, polarité, interactions", niveau:"1STL", icon:"🧲", color:"#6d28d9", component: SimulationVsp1 },
  { id:422, label:"Molécules organiques : représenter, nommer, isomères et énantiomères", niveau:"1STL", icon:"🧬", color:"#0f766e", component: SimulationOrg1 },
  { id:423, label:"Dissoudre : solvants et solubilité", niveau:"1STL", icon:"🧂", color:"#0369a1", component: SimulationDis1 },
  { id:424, label:"Cinétique : vitesse, temps de demi-réaction et catalyse", niveau:"1STL", icon:"⏱️", color:"#7e22ce", component: SimulationCin1 },
  { id:425, label:"Décrire un mouvement rectiligne : vitesse, accélération, méthode d’Euler", niveau:"1STL", icon:"🛴", color:"#0f766e", component: SimulationMvt1 },
  { id:426, label:"Forces et chute verticale : lois de Newton, frottements, puissance", niveau:"1STL", icon:"🪂", color:"#1d4ed8", component: SimulationInt1 },
  { id:427, label:"Ondes mécaniques et son : célérité, longueur d’onde, niveau sonore", niveau:"1STL", icon:"🔊", color:"#7e22ce", component: SimulationOnd1 },
  { id:428, label:"Lumière : spectre électromagnétique, sources et photons", niveau:"1STL", icon:"🌈", color:"#7e22ce", component: SimulationOem1 },
  { id:411, label:"Titrage direct : équivalence, courbe pH-métrique et choix de la méthode", niveau:"1STL", icon:"⚗️", color:"#0369a1", component: SimulationTit1 },
  { id:412, label:"Spectroscopies UV-visible et IR, dosage par étalonnage", niveau:"1STL", icon:"🌈", color:"#0369a1", component: SimulationSpc1 },
  { id:413, label:"Identifier une espèce : tests d’ions, témoins, température d’ébullition et masse volumique", niveau:"1STL", icon:"🔎", color:"#0369a1", component: SimulationIdt1 },
  { id:310, label:"Radioactivité : désintégrations, loi de décroissance et activité", niveau:"TSTL", icon:"☢️", color:"#b45309", component: SimulationRadPcm },
  { id:429, label:"Régulation tout ou rien : seuils, hystérésis et courbe T(t)", niveau:"TSTL", icon:"🌡️", color:"#0f766e", component: SimulationTorTstl },
  { id:430, label:"Carte de contrôle : suivre un appareil avec un matériau de référence", niveau:"BTS", icon:"📉", color:"#0369a1", component: SimulationCarteControle },
  { id:431, label:"Dureté d’une eau : titrage complexométrique par l’EDTA", niveau:"BTS", icon:"💧", color:"#7c3aed", component: SimulationDurete },
  { id:432, label:"Tolérance, capabilité et décision de conformité", niveau:"BTS", icon:"⚖️", color:"#15803d", component: SimulationCapabilite },
  { id:433, label:"Justesse et valeurs aberrantes (tests de Student et de Dixon)", niveau:"BTS", icon:"🎯", color:"#0369a1", component: SimulationJustesse },
  { id:434, label:"Rectification et bilan de matière", niveau:"BTS", icon:"🏭", color:"#b45309", component: SimulationRectification },
  { id:440, label:"Extraction liquide-liquide : partage, extractions successives et bilan de matière", niveau:"BTS", icon:"⚗️", color:"#0e7490", component: SimulationExtractionLL },
  { id:441, label:"Équilibre et température : enthalpie libre et constante K°", niveau:"BTS", icon:"🌡️", color:"#9d174d", component: SimulationEquilibreTemperature },
  { id:443, label:"Catalyse : homogène, hétérogène, enzymatique", niveau:"BTS", icon:"⚗️", color:"#15803d", component: SimulationCatalyse },
  { id:444, label:"Solvants : volatilité, séchage et COV", niveau:"BTS", icon:"💨", color:"#b45309", component: SimulationVolatiliteCOV },
  { id:445, label:"Entraînement à la vapeur et distillation sous pression réduite", niveau:"BTS", icon:"♨️", color:"#0e7490", component: SimulationEntrainementVapeur },
  { id:446, label:"Suivi cinétique : loi de vitesse, constante de vitesse et loi d’Arrhenius", niveau:"BTS", icon:"⏱️", color:"#1d4ed8", component: SimulationSuiviCinBts },
  { id:447, label:"Recristallisation : choisir le solvant et purifier", niveau:"BTS", icon:"❄️", color:"#0e7490", component: SimulationRecristBts },
  { id:448, label:"Adhérence : mécanismes, tests et rupture adhésive ou cohésive", niveau:"BTS", icon:"🩹", color:"#b45309", component: SimulationAdherenceBts },
  { id:449, label:"Résistance mécanique : courbe de traction, module élastique et dureté", niveau:"BTS", icon:"🔩", color:"#475569", component: SimulationResistanceMecaBts },
  { id:450, label:"Protéger un support : rayonnements UV, eau et corrosion", niveau:"BTS", icon:"☀️", color:"#b45309", component: SimulationProtectionBts },
  { id:451, label:"Longévité d’un produit formulé : conservateurs, challenge test et vieillissement", niveau:"BTS", icon:"⏳", color:"#15803d", component: SimulationLongeviteBts },
  { id:452, label:"Reconnaître une espèce : température de fusion, indice de réfraction, densité, pouvoir rotatoire", niveau:"BTS", icon:"🔎", color:"#6d28d9", component: SimulationReconnaitreEspeceBts },
  { id:453, label:"Fabriquer un produit formulé : composition, ordre d’introduction, appareils", niveau:"BTS", icon:"🏭", color:"#0369a1", component: SimulationFabriquerBts },
  { id:454, label:"Essais mécaniques : choc, abrasion, pliage, emboutissage, texture", niveau:"BTS", icon:"🔨", color:"#475569", component: SimulationEssaisMecaBts },
  { id:455, label:"Extraction solide-liquide et chromatographie sur colonne", niveau:"BTS", icon:"🌻", color:"#a16207", component: SimulationSolcolBts },
  { id:456, label:"Chaîne de mesure au laboratoire : choisir, adapter, étalonner, détecter une défaillance", niveau:"BTS", icon:"🌡️", color:"#0369a1", component: SimulationChaineMesureBts },
  { id:457, label:"Préparer une solution au laboratoire : verrerie, produits, protocole, conservation", niveau:"BTS", icon:"⚗️", color:"#1d4ed8", component: SimulationPrepSolutionsBts },
  { id:458, label:"Protocole de synthèse : montages, sécurité et rendement", niveau:"BTS", icon:"⚗️", color:"#b45309", component: SimulationProtoSynBts },
  { id:460, label:"Incertitude d’un titrage : sources d’erreurs, poids et amélioration du protocole", niveau:"TSTL", icon:"📏", color:"#0f766e", component: SimulationIncertitudeTitrage },
  { id:462, label:"Apprendre Arduino (1) : le montage", niveau:"1STL", icon:"🔌", color:"#0369a1", component: SimulationArduinoMontage },
  { id:463, label:"Apprendre Arduino (2) : brancher et téléverser", niveau:"1STL", icon:"🔌", color:"#0369a1", component: SimulationArduinoTeleverse },
  { id:465, label:"Apprendre Arduino (3) : lire et modifier le programme", niveau:"1STL", icon:"📝", color:"#0369a1", component: SimulationArduinoProgramme },
  { id:466, label:"Apprendre Arduino (4) : piloter la carte depuis l’ordinateur", niveau:"1STL", icon:"⌨️", color:"#0369a1", component: SimulationArduinoCommande },
  { id:468, label:"Le mouvement d’un véhicule : position, vitesse, accélération", niveau:"1STI2D", icon:"🚋", color:"#b45309", component: SimulationMouvementSti1 },   // 1re STI2D
  { id:514, label:"TP : pointer un film, vitesses et accélérations", niveau:"1STI2D", icon:"🎞️", color:"#b45309", component: SimulationPointageSti },
  { id:471, label:"Circuit électrique : qui fournit, qui reçoit l’énergie ?", niveau:"1STI2D", icon:"🔌", color:"#1d4ed8", component: SimulationCircuitSti1 },   // 1re STI2D
  { id:472, label:"Signaux périodiques : valeur moyenne, valeur efficace", niveau:"1STI2D", icon:"📈", color:"#1d4ed8", component: SimulationSignauxSti1 },   // 1re STI2D
  { id:506, label:"TP : la puissance transportée par une ligne", niveau:"1STI2D", icon:"🔋", color:"#b45309", component: SimulationLigneSti1 },
  { id:473, label:"Régime sinusoïdal : puissance active, puissance apparente et facteur de puissance", niveau:"TSTI2D", icon:"📈", color:"#1d4ed8", component: SimulationPuissancesSti2d },   // Tle STI2D
  { id:474, label:"Spectre d’un signal périodique : fondamental, harmoniques et timbre", niveau:"TSTI2D", icon:"🎹", color:"#0e7490", component: SimulationSpectreSti2d },   // Tle STI2D
  { id:475, label:"Niveau sonore : décibels, oreille et protection auditive", niveau:"TSTI2D", icon:"🔊", color:"#4338ca", component: SimulationNiveauSti2d },   // Tle STI2D
  { id:482, label:"Ondes électromagnétiques : longueur d’onde, domaines et taille d’une antenne", niveau:"TSTI2D", icon:"📡", color:"#0369a1", component: SimulationAntennesSti2d },   // Tle STI2D
  { id:516, label:"TP : transmettre par infrarouge, radio ou fibre", niveau:"TSTI2D", icon:"📨", color:"#b45309", component: SimulationTransmissionSti2 },
  { id:480, label:"Pile ou accumulateur ? Énergie stockée et choix d’une batterie", niveau:"TSTI2D", icon:"🔋", color:"#1d4ed8", component: SimulationChoixSti2d },   // Tle STI2D
  { id:479, label:"Accumulateur : décharge, charge et bilan de matière", niveau:"TSTI2D", icon:"🔋", color:"#6d28d9", component: SimulationAccuSti2d },   // Tle STI2D
  { id:478, label:"Pile à combustible : du dihydrogène à l’électricité", niveau:"TSTI2D", icon:"💧", color:"#0f766e", component: SimulationPacSti2d },   // Tle STI2D
  { id:481, label:"Corrosion : comprendre et protéger un métal", niveau:"1STI2D", icon:"🛡️", color:"#9a4312", component: SimulationCorrosionSti1 },   // 1re STI2D
  { id:483, label:"Combustions : équation, CO₂ émis et énergie libérée", niveau:"1STI2D", icon:"🔥", color:"#c2410c", component: SimulationCombustionSti1 },   // 1re STI2D
  { id:486, label:"Mesure et incertitudes : comparer deux instruments et écrire un résultat", niveau:"1STI2D", icon:"📏", color:"#0f766e", component: SimulationMesureSti1 },   // 1re STI2D
  { id:487, label:"Incertitude composée : la trottinette dépasse-t-elle 25 km/h ?", niveau:"TSTI2D", icon:"📏", color:"#0f766e", component: SimulationMesureSti2d },   // Tle STI2D
  { id:485, label:"Panneaux solaires : photon, point de fonctionnement et rendement", niveau:"TSTI2D", icon:"☀️", color:"#b45309", component: SimulationPvSti2d },   // Tle STI2D
  { id:484, label:"Énergie de la lumière : irradiance, panneau solaire et laser", niveau:"1STI2D", icon:"☀️", color:"#b45309", component: SimulationLumiereSti1 },   // 1re STI2D
  { id:507, label:"TP : irradiance et bilan d’un panneau", niveau:"1STI2D", icon:"🔆", color:"#b45309", component: SimulationPanneauSti1 },
  { id:488, label:"Radioactivité : rayonnements, activité et demi-vie", niveau:"TSTI2D", icon:"☢️", color:"#b45309", component: SimulationRadioSti2 },   // Tle STI2D
  { id:489, label:"Fission et fusion : défaut de masse et énergie libérée", niveau:"TSTI2D", icon:"⚛️", color:"#6d28d9", component: SimulationFissionSti2 },   // Tle STI2D
  { id:490, label:"Acides, bases et pH : pluies acides et détartrage", niveau:"TSTI2D", icon:"🧪", color:"#0f766e", component: SimulationAcidoSti2 },   // Tle STI2D
  { id:510, label:"TP : mesurer un pH, réaliser une dilution", niveau:"TSTI2D", icon:"🧫", color:"#b45309", component: SimulationDilutionSti2 },
  { id:491, label:"Notion d’onde : propagation, longueur d’onde et information", niveau:"1STI2D", icon:"🌊", color:"#0369a1", component: SimulationOndeSti1 },   // 1re STI2D
  { id:512, label:"TP : ultrasons, obstacles et guide d’onde", niveau:"1STI2D", icon:"📶", color:"#b45309", component: SimulationUltrasonsSti1 },
  { id:493, label:"Ondes électromagnétiques : domaines, sources de lumière et laser", niveau:"1STI2D", icon:"📡", color:"#6d28d9", component: SimulationOndesEmSti1 },   // 1re STI2D
  { id:494, label:"Matériaux : familles, propriétés et choix", niveau:"1STI2D", icon:"🧱", color:"#92400e", component: SimulationMateriauxSti1 },   // 1re STI2D
  { id:508, label:"TP : résistivité, indice, résistance thermique", niveau:"1STI2D", icon:"📏", color:"#b45309", component: SimulationMesuresMatSti1 },
  { id:495, label:"L’énergie : formes, chaînes et rendement", niveau:"1STI2D", icon:"⚡", color:"#0f766e", component: SimulationEnergieSti1 },   // 1re STI2D
  { id:505, label:"TP : mesurer une énergie et un rendement", niveau:"1STI2D", icon:"🔌", color:"#b45309", component: SimulationRendementSti1 },
  { id:496, label:"Puissance et énergie : de la courbe à l’autonomie", niveau:"TSTI2D", icon:"📈", color:"#b45309", component: SimulationPuissanceSti2 },   // Tle STI2D
  { id:509, label:"TP : traiter des relevés au tableur", niveau:"TSTI2D", icon:"📊", color:"#b45309", component: SimulationTableurSti2 },
  { id:497, label:"Du réseau à la prise : transformateur et pertes en ligne", niveau:"TSTI2D", icon:"🔌", color:"#1d4ed8", component: SimulationReseauSti2 },   // Tle STI2D
  { id:515, label:"TP : mesurer un transformateur", niveau:"TSTI2D", icon:"🧲", color:"#b45309", component: SimulationTransfoSti2 },
  { id:498, label:"Protéger les personnes et le matériel", niveau:"TSTI2D", icon:"🛡️", color:"#dc2626", component: SimulationProtectionSti2 },   // Tle STI2D
  { id:499, label:"Faire tourner : moment d’une force et moteur", niveau:"TSTI2D", icon:"🔧", color:"#475569", component: SimulationRotationSti2 },   // Tle STI2D
  { id:500, label:"Sous pression : surfaces, profondeur et manomètres", niveau:"TSTI2D", icon:"🤿", color:"#0369a1", component: SimulationPressionSti2 },   // Tle STI2D
  { id:501, label:"Changer d’état : liaisons, diagramme et énergie", niveau:"TSTI2D", icon:"🧊", color:"#0369a1", component: SimulationEtatSti2 },   // Tle STI2D
  { id:477, label:"Pile : du transfert d’électrons au courant électrique", niveau:"1STI2D", icon:"🔋", color:"#15803d", component: SimulationPileSti1 },   // 1re STI2D
  { id:476, label:"Isolation acoustique : réfléchir, absorber, transmettre", niveau:"TSTI2D", icon:"🧱", color:"#b45309", component: SimulationIsolationSti2d },   // Tle STI2D
  { id:469, label:"Forces, travail et énergie d’un véhicule : freinage, frottements, puissance", niveau:"1STI2D", icon:"🚗", color:"#1d4ed8", component: SimulationForcesSti1 },   // 1re STI2D
  { id:504, label:"TP : le pouvoir calorifique d’un combustible", niveau:"1STI2D", icon:"⚗️", color:"#b45309", component: SimulationPouvoirCalorifique },
  { id:502, label:"L’énergie d’un ressort : lancer un chariot", niveau:"1STI2D", icon:"🚀", color:"#6d28d9", component: SimulationRessortSti1 },   // 1re STI2D
  { id:503, label:"La digestion de l’amidon par l’amylase", niveau:"1BB", icon:"🧬", color:"#2b5f9a", component: SimulationAmylase },   // 1re STL biochimie-biologie, niveau en préparation (src/niveauxBrouillon.js)
  { id:511, label:"La régulation de la glycémie", niveau:"1BB", icon:"🩸", color:"#2b5f9a", component: SimulationGlycemie },   // 1re STL biochimie-biologie, niveau en préparation (src/niveauxBrouillon.js)
  { id:467, label:"Chaleur, glaçon et changement d’état : capacité thermique et énergie massique", niveau:"1STI2D", icon:"🧊", color:"#b45309", component: SimulationChaleurSti1 },   // 1re STI2D
  { id:513, label:"TP : bilan thermique d’une enceinte", niveau:"1STI2D", icon:"🌡️", color:"#b45309", component: SimulationEnceinteSti1 },
  { id:470, label:"Principe fondamental de la dynamique : accélération et résistance de l’air", niveau:"TSTI2D", icon:"🚗", color:"#0369a1", component: SimulationPfdSti2d },   // Tle STI2D
  { id:464, label:"Parois et isolation : flux thermique, résistance thermique et conductivité", niveau:"TSTI2D", icon:"🏠", color:"#c2410c", component: SimulationParoisSti2d },   // Tle STI2D, publiée le 21 déc. 2026
  { id:442, label:"Linéarité d’une méthode : écart à la droite et test de Fisher", niveau:"BTS", icon:"📈", color:"#0369a1", component: SimulationLinearite },
  { id:492, label:"L’enceinte chauffée du labo : modèle et mesure", niveau:"TSTL", icon:"🌡️", color:"#0369a1", component: SimulationRegulTempLabo },
  { id:435, label:"Le château d’eau du labo : modèle et mesure", niveau:"TSTL", icon:"🚰", color:"#0369a1", component: SimulationChateauLabo },
  { id:439, label:"Choisir sa polymérisation : polyaddition ou polycondensation", niveau:"BTS", icon:"🔗", color:"#15803d", component: SimulationPolymerisation },
  { id:438, label:"De la structure aux propriétés : thermoplastique, élastomère, thermodurcissable", niveau:"BTS", icon:"🕸️", color:"#7c3aed", component: SimulationStructPoly },
  { id:437, label:"Thermogramme DSC : transition vitreuse, cristallisation et fusion", niveau:"BTS", icon:"🌡️", color:"#0369a1", component: SimulationDsc },
  { id:436, label:"Simulateur de titrages", niveau:"OUTIL", icon:"🧪", color:"#0369a1", component: SimulationSimulateurTitrage },
  { id:604, label:"Plan factoriel : effets, modèle et compromis", niveau:"OUTIL", icon:"🔺", color:"#0b4f94", component: SimulationPlanFactorielOutil },
  { id:606, label:"Plan de mélange : modèle, carte et formule", niveau:"OUTIL", icon:"🔺", color:"#0b4f94", component: SimulationPlanMelangeOutil },
];
SIMULATIONS.forEach(s => { nomsSim[s.id] = s.label; niveauxSim[s.id] = s.niveau; if (s.niveau === 'COMPTE') simsCachees.add(s.id); });

// Menus de l'en-tête, de gauche à droite (les simulations de chaque niveau viennent de src/chapitres.js)
const MENUS_ENTETE = [
  { key: "2GT", label: "2GT" },
  { key: "1G", label: "1G" },
  { key: "1STL", label: "1STL" },
  { key: "1STI2D", label: "1STI2D" },
  { key: "1BB", label: "1STL Biochimie-biologie" },   // niveau en préparation : administrateur seulement (src/niveauxBrouillon.js)
  { key: "TG", label: "TG" },
  { key: "TSTL", label: "TSTL" },
  { key: "TSTI2D", label: "TSTI2D" },   // même plan que TG et TSTL (Nils, 21 déc.)
  { key: "BTS", label: "Post-bac" },
  { key: "THEMES", label: "Par thème" },   // après « Post-bac » ; visible du seul administrateur tant que THEMES_VISIBLES est false
  { key: "COMP", label: "Travail par compétence" },
  { key: "JEUX", label: "🎮 Jeux" },
  { key: "OUTILS", label: "Mes outils" },
];
// Tant que les jeux ne sont pas aboutis, seul l'administrateur (professeur admin) les voit : menu, cartes, liens directs. Les autres ne voient rien.
import { JEUX_VISIBLES, JEUX_PUBLICS } from "./simulations/jeuxVisibles";
import { themesOuverts } from "./simulations/themesVisibles";
import { ID_PAGE_THEME, themeDe } from "./themes";
import LigneAvantCommencer from "./LigneAvantCommencer";
const JEUX_IDS = [81, 113, 290, 291, 461];   // jeux : visibles seulement selon jeuxVisibles.js ; affichage immersif (sans en-tête ni pied de page), sauf les jeux clairs ci-dessous
const JEUX_CLAIRS = [290, 291, 461];   // jeux « aux couleurs du site » : page ordinaire (en-tête, calculatrice, pied de page), pas de décor sombre
// Outils en préparation : visibles seulement du professeur administrateur (menu « Outils » et lien direct). Liste dans src/brouillons.js (124 : Grapheur de mesures, 324 : Tableur, 325 : Traitement de texte).
import { OUTILS_BROUILLON, OUTILS_COMPTES } from "./brouillons";
import { BROUILLONS_OUVERTS, niveauEnPreparation, simRefusee } from "./niveauxBrouillon";
import MasqueTitreDouble from "./MasqueTitreDouble";
const OUTILS_ADMIN_IDS = OUTILS_BROUILLON.filter(id => id !== 124);   // le grapheur (retiré) n’apparaît plus dans le menu
const FONDS_JEUX = {
  79: "radial-gradient(ellipse at 50% 0%, #1b2a5c 0%, #070d24 55%, #03060f 100%)",
  80: "linear-gradient(180deg, #0b3b5e 0%, #082a45 50%, #04182a 100%)",
  81: "radial-gradient(ellipse at 50% 20%, rgba(255,255,255,.12), rgba(0,0,0,.45) 85%), repeating-linear-gradient(90deg, #7a5a40 0 7px, #6f5037 7px 10px, #7f5f45 10px 19px, #694c34 19px 21px)",
  113: "radial-gradient(ellipse at 50% 20%, rgba(255,255,255,.14), rgba(0,0,0,.45) 85%), linear-gradient(160deg, #0f4c5c 0%, #0b2f3a 60%, #071c24 100%)",
};
const ORDRE_COMP = [38, 34, 35, 37, 36, 77];
function construireMenus() {
  const fiche = s => ({ id: s.id, icon: s.icon, label: s.label, desc: DESCRIPTIONS[s.label] });
  return MENUS_ENTETE.map(m => {
    if (m.key === "JEUX") return { ...m, groupes: [{ sims: [], contenu: ({ aller }) => <EnChargement><JeuxMenu aller={aller} /></EnChargement> }] };
    if (m.key === "THEMES") return { ...m, groupes: [{ sims: [], contenu: ({ aller }) => <EnChargement><MenuThemes aller={aller} /></EnChargement> }] };
    // « Mesures Arduino en direct » : page autonome (public/arduino-direct.html), ouverte dans un nouvel onglet pour ne pas interrompre une acquisition en cours
    if (m.key === "OUTILS") return { ...m, groupes: [{ sims: OUTILS_ADMIN_IDS.map(id => SIMULATIONS.find(x => x.id === id)).filter(Boolean).map(fiche),
      liens: [{ href: import.meta.env.BASE_URL + "?sim=40&quiz=1", icone: "direct", label: "Composer un quiz en direct", interne: true, desc: "Enseignants : choisir des questions de tous les niveaux et les lancer à la classe" }, { href: import.meta.env.BASE_URL + "?sim=601", icone: "hand", label: "Toutes les questions interactives", interne: true, desc: "Montrer du doigt, dessiner une courbe, composer un bécher, trouver l’erreur d’un TP : toutes les questions, rangées par classe et par chapitre" }, { href: import.meta.env.BASE_URL + "experiences.html", icone: "circuit", label: "Expériences connectées (Arduino)", desc: "Brancher une carte Arduino : mesures en direct, montage animé, puis tableur (Chrome ou Edge ; démonstration sans carte)" }, { href: import.meta.env.BASE_URL + "?sim=462&parcours=enseignant", icone: "circuit", label: "Apprendre Arduino sans carte", interne: true, desc: "Jamais utilisé Arduino ? 4 courtes simulations pour câbler, téléverser et piloter une carte avant le TP" }, { href: import.meta.env.BASE_URL + "?sim=436", icone: "flask", label: "Simulateur de titrages", desc: "Composer le bécher et la burette, voir la courbe de titrage pH-métrique et la répartition des espèces, puis comparer à ses mesures dans le tableur" }, { href: import.meta.env.BASE_URL + "?sim=604", icone: "cube", label: "Plan factoriel", desc: "Saisir ses essais : effets, interactions, modèle, isoréponses et choix de la meilleure formule" }, { href: import.meta.env.BASE_URL + "?sim=606", icone: "drops", label: "Plan de mélange", desc: "Trois constituants : modèle, carte en triangle et formule qui respecte le cahier des charges" }] }] };
    if (m.key === "COMP") {
      const sims = SIMULATIONS.filter(s => s.niveau === "COMP" && s.id !== 35).sort(   // 35 (lire un graphique) est un type de la porte S'APP (34) : on garde l'adresse ?sim=35 sans doublon dans le menu
        (a, b) => ORDRE_COMP.indexOf(a.id) - ORDRE_COMP.indexOf(b.id)).map(fiche);
      return { ...m, groupes: [{ sims }] };
    }
    const groupes = [];
    let rubrique = null, sousRubrique = null;
    // une rubrique n'apparaît qu'une fois : les chapitres de même rubrique sont regroupés (ordre d'origine conservé), même s'ils sont déclarés séparés dans chapitres.js
    const chaps = chapitresDuNiveau(m.key), ordreRub = [];
    chaps.forEach(c => { if (c.rubrique && !ordreRub.includes(c.rubrique)) ordreRub.push(c.rubrique); });
    const rang = c => (c.rubrique ? ordreRub.indexOf(c.rubrique) : -1);
    const chapsRanges = chaps.some(c => !c.rubrique) ? chaps : chaps.map((c, i) => [c, i]).sort((x, y) => rang(x[0]) - rang(y[0]) || x[1] - y[1]).map(x => x[0]);
    chapsRanges.forEach(c => {
      if (c.rubrique && c.rubrique !== rubrique) { groupes.push({ entete: c.rubrique, sims: [] }); sousRubrique = null; }   // intitulé de rubrique (repliable), sur toute la largeur du menu
      rubrique = c.rubrique || rubrique;
      if (c.sousRubrique && c.sousRubrique !== sousRubrique) groupes.push({ sousEntete: c.sousRubrique, sims: [] });   // intertitre léger sous la rubrique
      sousRubrique = c.sousRubrique || sousRubrique;
      { const visibles = c.sims.filter(id => !SIMS_HORS_MENU.has(id) && !OUTILS_DE_CHAPITRE.has(id)), outils = c.sims.filter(id => OUTILS_DE_CHAPITRE.has(id)), plus = c.simsAudela || [], versFiche = ids => ids.map(id => SIMULATIONS.find(s => s.id === id)).filter(Boolean).map(fiche), sims = versFiche(visibles.filter(id => !plus.includes(id))), plusLoin = versFiche(visibles.filter(id => plus.includes(id))); if (sims.length || plusLoin.length || !c.sims.length) groupes.push({ label: c.label, chap: c.id, sims, plusLoin, outils: versFiche(outils), jeux: c.jeux || [] }); }   // un chapitre sans simulation (banque d'exercices) garde son lien vers sa page
    });
    // Parties du programme pas encore couvertes : section repliée « Pas encore couvert », en grisé (estimation, voir couverture.js)
    const reste = resteDuNiveau(m.key);
    if (reste.length) {
      groupes.push({ entete: "Pas encore couvert", avenir: true, sims: [] });
      reste.forEach(r => groupes.push({ label: reste.length > 1 ? r.label : undefined, avenirItems: r.items, sims: [] }));
    }
    return { ...m, groupes };
  });
}
const MENUS_TOUS = construireMenus();
// « Pas encore couvert » (parties du programme sans simulation) ne sert qu'à l'administrateur : un visiteur ne le voit pas
const sansAvenir = m => ({ ...m, groupes: m.groupes ? m.groupes.filter(g => !g.avenir && !g.avenirItems) : m.groupes });
const menusVisibles = (jeux, admin, themes) => MENUS_TOUS.filter(m => (m.key !== "JEUX" || jeux) && (m.key !== "THEMES" || themes) && (!niveauEnPreparation(m.key) || BROUILLONS_OUVERTS)).map(m => admin ? m : sansAvenir(m));   // « Mes outils » est visible de tous : sans compte, le tableur, le texte et Mes documents y portent un cadenas (EnTete.jsx)


// ============================================================
//  COMPOSANT PRINCIPAL
// ============================================================
export default function App() {
  // Cadre invisible de récolte des cartes « À retenir » (voir src/fiches.js) : ouvre le parcours guidé (et chacun de ses parcours s'il y en a plusieurs),
  // puis l'exploration, attend que tout soit affiché, puis prévient la page « Mes fiches ». Chaque attente est un sondage, pas un délai fixe :
  // une simulation lente à charger (graphiques) n'est plus ratée.
  useEffect(() => {
    if (!EN_RECOLTE) return undefined;
    window.__clicAuto = true;
    let annule = false;
    const pause = ms => new Promise(r => setTimeout(r, ms));
    const zone = () => document.getElementById('zone-simulation');
    const boutons = () => [...(zone()?.querySelectorAll('button') || [])];
    const bouton = txt => boutons().find(x => x.textContent.includes(txt) && !x.disabled);
    const attendre = async (cond, max) => { const t0 = Date.now(); while (!annule && Date.now() - t0 < max) { const r = cond(); if (r) return r; await pause(150); } return null; };
    (async () => {
      const sim = simDeLUrl(window.location, BASE_SITE);
      const choixAvant = {}; try { for (let i = 0; i < window.localStorage.length; i++) { const k = window.localStorage.key(i); if (/parcours-choix/.test(k)) choixAvant[k] = window.localStorage.getItem(k); } } catch { /* ignoré */ }
      try {
        const g = await attendre(() => bouton('Parcours guidé'), 12000);
        if (g) {
          g.click();
          await attendre(() => document.querySelector('[data-carte-parcours]'), 6000);
          await pause(1800);
          const nb = boutons().filter(x => /^\d\.\s/.test(x.textContent.trim())).length;   // sélecteur « 1. … 2. … 3. … » des simulations à plusieurs parcours
          for (let k = 0; k < nb && !annule; k++) {
            const c = boutons().filter(x => /^\d\.\s/.test(x.textContent.trim()))[k];
            if (c) { c.click(); await pause(2000); }
          }
        }
        const e = await attendre(() => bouton('Exploration libre'), 4000);
        if (e) { e.click(); await pause(3200); }
        const img = await capturerFigure(); if (img) envoyerFigure(sim, img);
      } catch { /* on rend la main quoi qu'il arrive */ }
      try { Object.entries(choixAvant).forEach(([k, v]) => window.localStorage.setItem(k, v)); } catch { /* ignoré */ }
      if (!annule) finRecolte(sim);
    })();
    return () => { annule = true; };
  }, []);
  const getInitialId = () => {
    const params = new URLSearchParams(window.location.search);
    // lien court d'un exercice : ?c=ANA23 (équivaut à ?sim=…&ex=…)
    const codeParam = params.get('c');
    if (codeParam) {
      const r = resoudreCode(codeParam, SIMULATIONS);
      try {
        const u = new URL(window.location.href); u.searchParams.delete('c');
        if (r) { u.searchParams.set('sim', r.sim); if (r.ex) u.searchParams.set('ex', r.ex); }
        const pas = r && r.ex && r.ex.startsWith('pas.') ? r.ex.split('.') : null;
        if (pas) { u.searchParams.delete('ex'); u.searchParams.set('chap', pas[1]); u.searchParams.set('pas', pas[2]); }
        window.history.replaceState(null, '', u.toString());
      } catch { /* adresse non modifiable */ }
      if (r) return r.sim;
      return 0;
    }
    // adresse propre : /sim/2-titrage-direct/ (le « ?sim=N » des anciennes adresses reste prioritaire et fonctionne toujours)
    const idChemin = params.get('sim') ? null : idDepuisChemin(window.location.pathname, BASE_SITE);
    if (idChemin !== null && SIMULATIONS.find(s => s.id === idChemin)) return idChemin;
    const simParam = params.get('sim');
    if (simParam) {
      const id = parseInt(simParam);
      if (SIMULATIONS.find(s => s.id === id)) return id;
      const ancien = { 18: 'hydrogene', 19: 'production-1', 20: 'production-2', 21: 'production-3', 22: 'transport', 23: 'stockage', 24: '' };
      if (id in ancien) window.location.replace(ancien[id] ? `${ENERGY_URL}?atelier=${ancien[id]}` : ENERGY_URL);
    }
    return 0;
  };

  const [activeIdBrut, setActiveId] = useState(getInitialId);
  // exercice ouvert depuis un devoir : un bouton reste à l'écran pour y revenir (toutes les pages, pas seulement en fin d'exercice)
  const [retourDevoir, setRetourDevoir] = useState(() => (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('devoir') === '1' ? getInitialId() : null));
  const [ouvertureCode, setOuvertureCode] = useState(0);   // +1 à chaque code saisi : rouvre l'atelier même quand la simulation est déjà à l'écran
  const sessionSb = useSession();
  const jeuxOuverts = JEUX_VISIBLES || !!sessionSb?.profil?.admin;
  const adminConnecte = !!sessionSb?.profil?.admin;
  const outilOuvert = id => OUTILS_COMPTES.includes(id);   // outils ouverts à ce compte (brouillons.js)
  const compteConnecte = !!sessionSb?.profil;   // élève ou enseignant connecté : accès aux outils ouverts aux comptes (brouillons.js)
  const activeId = (!jeuxOuverts && JEUX_IDS.includes(activeIdBrut) && !JEUX_PUBLICS.includes(activeIdBrut)) || (!adminConnecte && OUTILS_ADMIN_IDS.includes(activeIdBrut) && !(compteConnecte && outilOuvert(activeIdBrut))) || (activeIdBrut === ID_PAGE_THEME && !themesOuverts(adminConnecte)) || simRefusee(activeIdBrut, adminConnecte) ? 0 : activeIdBrut;   // la page « Par thème » (110) est réservée à l'administrateur tant que THEMES_VISIBLES est false
  // Outil de travail sur ses mesures ouvert sans compte : au lieu d'un retour muet à l'accueil, une page qui explique et propose de se connecter
  const [estOngletDoc] = useState(ongletDocument);   // propre à cet onglet : reste vrai après un rechargement
  const outilRefuse = activeId === 0 && OUTILS_COMPTES.includes(activeIdBrut) && !adminConnecte && !(compteConnecte && outilOuvert(activeIdBrut));
  const modeDocument = estOngletDoc && [324, 325].includes(activeId);
  useEffect(() => { document.documentElement.classList.toggle('mode-document', modeDocument); return () => document.documentElement.classList.remove('mode-document'); }, [modeDocument]);   // mise en page « document » (feuille à la hauteur de l'écran)
  const MENUS = menusVisibles(jeuxOuverts || JEUX_PUBLICS.length > 0, adminConnecte, themesOuverts(adminConnecte)).map(m => m.key === "OUTILS" && !adminConnecte ? { ...m, groupes: m.groupes.map(g => ({ ...g, sims: g.sims.filter(x => outilOuvert(x.id)) })) } : m);   // le menu « Jeux » existe dès qu'un jeu est ouvert à tous (Percutaféine)
  useEffect(() => { restaurer(); }, []);
  // Bouton « précédent » / « suivant » du navigateur : on réaffiche la page de l'adresse retrouvée (l'atelier est rouvert pour relire ?ex=…)
  useEffect(() => {
    const retour = () => { setActiveId(getInitialId()); setOuvertureCode(n => n + 1); };
    window.addEventListener('popstate', retour);
    return () => window.removeEventListener('popstate', retour);
  }, []);
  // Un professeur connecté n'a pas d'écran « Mon compte » intermédiaire : on l'emmène directement au suivi
  const idAffiche = activeId === 39 && sessionSb?.profil?.role === 'prof' ? 40 : activeId;
  const chapDuTitre = idAffiche === 82 ? chapitreDe(chapDeLUrl()) : null;   // page de chapitre : le chapitre en titre, son niveau en dessous
  const active = SIMULATIONS.find(s => s.id === idAffiche) || SIMULATIONS[0];
  const ActiveComponent = active.component;
  const [plotlyReady, setPlotlyReady] = useState(false);
  const [copyMsg, setCopyMsg] = useState('');
  useEffect(() => { if (SIMS_PLOTLY.has(idAffiche)) chargerPlotly().catch(() => {}); }, [idAffiche]);
  // Outils de travail sur données (Tableur 324, Traitement de texte 325) : page plus large que la colonne standard, pour profiter des grands écrans
  useEffect(() => {
    const racine = document.getElementById('root');
    if (!racine) return;
    racine.classList.toggle('page-large', [324, 325, 604, 606].includes(idAffiche));
    return () => racine.classList.remove('page-large');
  }, [idAffiche]);
  useEffect(() => {
    const check = setInterval(() => {
      if (window.Plotly) { setPlotlyReady(true); clearInterval(check); }
    }, 100);
    return () => clearInterval(check);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    const s = SIMULATIONS.find(x => x.id === activeId);
    // Adresse du navigateur : une simulation du menu vit sur son adresse propre (/sim/2-titrage-direct/), les autres pages (compte, suivi, chapitre, fiches)
    // et l'accueil restent sur « ?sim=N » / « / ». Les autres paramètres (ex, devoir, chap…) sont conservés. Le cadre de récolte des fiches garde son adresse.
    if (!EN_RECOLTE) {
      const url = new URL(window.location.href);
      const idChap = activeId === 82 ? chapDeLUrl(url, BASE_SITE) : null;
      if (s && aAdressePropre(activeId)) { url.pathname = cheminSimulation(activeId, s.label, BASE_SITE); url.searchParams.delete('sim'); }
      else if (activeId === 82 && (!idChap || chapitreDe(idChap))) { url.pathname = idChap ? cheminChapitre(idChap, BASE_SITE) : cheminChapitres(BASE_SITE); url.searchParams.delete('sim'); url.searchParams.delete('chap'); }
      else { url.pathname = BASE_SITE; if (activeId === 0 && !OUTILS_COMPTES.includes(activeIdBrut)) url.searchParams.delete('sim'); else if (activeId === 0) { /* outil demandé sans compte : l'adresse reste celle de l'outil */ } else url.searchParams.set('sim', activeId); }
      window.history.replaceState(null, '', url.toString());
    }
    // titre de l'onglet, description et indexation (moteurs de recherche) : mêmes valeurs que celles écrites en dur dans la page statique
    // de la simulation au build (voir src/referencement.js et vite.config.js)
    const propre = !!s && aAdressePropre(activeId);
    const ref = propre ? referencementSimulation(s) : null;
    const chap = activeId === 82 ? chapitreDe(chapDeLUrl()) : null;
    if (chap) noterChapitreVu(chap.id);
    const refChap = chapitreIndexable(chap) ? referencementChapitre(chap, SIMULATIONS) : activeId === 82 && !chapDeLUrl() ? LISTE_CHAPITRES : null;
    const page = ref || refChap;
    const titre = page ? page.titre : TITRE_ACCUEIL;
    const descSim = page ? page.description : DESCRIPTION_ACCUEIL;
    const adresse = page ? page.adresse : ADRESSE_SITE;
    document.title = titre;
    const meta = (nom, valeur) => {
      let m = document.querySelector(`meta[name="${nom}"]`);
      if (!m) { m = document.createElement('meta'); m.setAttribute('name', nom); document.head.appendChild(m); }
      m.setAttribute('content', valeur);
    };
    meta('description', descSim);
    const og = (propriete, valeur) => {
      let m = document.querySelector(`meta[property="${propriete}"]`);
      if (!m) { m = document.createElement('meta'); m.setAttribute('property', propriete); document.head.appendChild(m); }
      m.setAttribute('content', valeur);
    };
    og('og:title', titre); og('og:description', descSim); og('og:url', adresse);
    // données structurées (ressource pédagogique) pour les simulations ; retirées sur l'accueil et les pages privées
    let ld = document.getElementById('donnees-structurees');
    if (page?.donnees) {
      if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'donnees-structurees'; document.head.appendChild(ld); }
      ld.textContent = JSON.stringify(page.donnees);
    } else if (ld) ld.remove();
    // pages privées ou sans contenu propre (compte, suivi, fiches, chapitre sans simulation) : pas indexées
    const cachee = activeId > 0 && !page;
    meta('robots', cachee ? 'noindex' : 'index, follow');
    // adresse canonique : les anciennes adresses (?sim=…, ?sim=…&ex=…, ?c=…) affichent la même page que l'adresse propre ;
    // sans cette balise, Google les signale comme « pages en double sans URL canonique ». Pas de canonique pour les pages en noindex.
    let lien = document.querySelector('link[rel="canonical"]');
    if (cachee) { if (lien) lien.remove(); }
    else {
      if (!lien) { lien = document.createElement('link'); lien.setAttribute('rel', 'canonical'); document.head.appendChild(lien); }
      lien.setAttribute('href', adresse);
    }
  }, [activeId, ouvertureCode]);   // ouvertureCode : passage d'un chapitre à un autre (même page 82)

  // Arrivée par un QR code ou un lien vers un exercice précis (?ex=…) sur un petit écran :
  // on saute l'en-tête et l'introduction pour montrer directement le choix de l'exercice.
  useEffect(() => {
    try {
      if (!new URLSearchParams(window.location.search).get('ex') || window.innerWidth > 700) return;
      const t = setTimeout(() => {
        const cible = document.querySelector('[data-choix-liste]');
        if (cible) window.scrollTo({ top: Math.max(0, (cible.parentElement?.parentElement || cible).getBoundingClientRect().top + window.scrollY - 90), behavior: 'auto' });
      }, 500);
      return () => clearTimeout(t);
    } catch { /* défilement indisponible */ }
  }, []);

  function partager() {
    // l'adresse du navigateur est déjà l'adresse propre (réécrite par l'effet ci-dessus) : on la copie telle quelle
    const url = new URL(window.location.href);
    navigator.clipboard.writeText(url.toString()).then(() => {
      setCopyMsg('Lien copié !');
      setTimeout(() => setCopyMsg(''), 2000);
    });
  }

  // Ferme le menu et navigue
  confierNavigation(naviguer);
  function naviguer(id, ex, duDevoir, viaCode, extra) {
    setRetourDevoir(duDevoir ? id : null);
    // ex : exercice précis à ouvrir dans un atelier (lu par l'atelier à son ouverture)
    // duDevoir : l'élève vient d'un devoir (l'atelier propose alors « Retour à mon devoir » plutôt que l'exercice suivant)
    // extra : paramètres d'adresse supplémentaires (page d'un chapitre : { chap, depuis })
    // Code « pas à pas » (ex = « pas.chapitre.famille ») : page du chapitre, et le mode s'ouvre
    const pas = typeof ex === 'string' && ex.startsWith('pas.') ? ex.split('.') : null;
    if (pas) { ex = null; extra = { ...extra, chap: pas[1], pas: pas[2] }; setTimeout(() => window.dispatchEvent(new CustomEvent('ouvrir-pas')), 0); }
    // Changer de page ajoute une étape à l'historique du navigateur : le bouton « précédent » ramène à la page d'où l'on vient.
    try {
      const u = new URL(window.location.href);
      if (ex) u.searchParams.set('ex', ex); else u.searchParams.delete('ex');
      // la sélection d'un parcours par compétence (type, niveau, enseignement, chapitre, difficulté) appartient à la page qui l'a écrite : on ne la traîne pas vers une autre page
      if (id !== activeId) ['type', 'niv', 'ens', 'ch', 'st', 'dif', 'ami'].forEach(k => u.searchParams.delete(k));
      // le document ouvert (ouvrir, copie) appartient à l'outil de la page quittée : passé au tableur, l'identifiant d'un compte rendu lui faisait
      // ouvrir ce compte rendu et y enregistrer ses cases à la place du texte (17/12/2026)
      if (id !== activeId) ['ouvrir', 'copie'].forEach(k => u.searchParams.delete(k));
      if (id !== 82) { u.searchParams.delete('chap'); u.searchParams.delete('depuis'); }
      // page d'un thème (110) : ?theme=… et ?carte=… n'appartiennent qu'à elle
      if (id !== ID_PAGE_THEME) { u.searchParams.delete('theme'); u.searchParams.delete('carte'); u.searchParams.delete('niveau'); }
      else { if (extra && extra.theme) u.searchParams.set('theme', extra.theme); else u.searchParams.delete('theme'); if (extra && extra.carte) u.searchParams.set('carte', extra.carte); else u.searchParams.delete('carte'); }
      if (extra && extra.pas) u.searchParams.set('pas', extra.pas); else u.searchParams.delete('pas');
      if (extra && extra.chap) { u.searchParams.set('chap', extra.chap); if (extra.depuis) u.searchParams.set('depuis', extra.depuis); else u.searchParams.delete('depuis'); }
      // l'adresse doit annoncer dès le départ la simulation d'arrivée (et non celle de la page quittée : ?sim=82 de la page d'un chapitre) :
      // les onglets de la simulation (Exercices, Fiche, retour au chapitre) lisent l'adresse dès leur premier affichage, avant qu'elle ne soit remplacée par l'adresse propre
      u.searchParams.set('sim', String(id));
      if (id === 82 && !extra?.chap) u.pathname = cheminChapitres(BASE_SITE);   // liste des chapitres : on ne garde pas celui de l'adresse quittée
      if (duDevoir) u.searchParams.set('devoir', '1'); else u.searchParams.delete('devoir');
      // d'un chapitre à un autre : même page (82) mais autre adresse → étape d'historique et page rechargée
      const autreChap = id === 82 && activeId === 82 && u.searchParams.get('chap') !== chapDeLUrl();
      const autreTheme = id === ID_PAGE_THEME && activeId === ID_PAGE_THEME && u.searchParams.get('theme') !== new URL(window.location.href).searchParams.get('theme');   // d'un thème à un autre : même page, autre adresse
      if ((id !== activeId || autreChap || autreTheme) && !EN_RECOLTE) window.history.pushState(null, '', u.toString());
      else window.history.replaceState(null, '', u.toString());
    } catch { /* adresse non modifiable */ }
    if (viaCode || (id === 82 && activeId === 82) || (id === ID_PAGE_THEME && activeId === ID_PAGE_THEME)) setOuvertureCode(n => n + 1);
    setActiveId(id);
  }

  if (JEUX_IDS.includes(activeId) && !JEUX_CLAIRS.includes(activeId)) return (
    <div style={{ ...styles.root, '--entete-h': '0px', background: FONDS_JEUX[activeId], color: '#e5e7eb' }} data-jeu-immersif>
      <PictosSprite/>
      <style>{`@keyframes jeu-entree{from{opacity:0;transform:scale(1.015)}to{opacity:1;transform:none}}@keyframes jeu-barre{from{transform:translateY(-100%)}to{transform:none}}@media (prefers-reduced-motion:reduce){[data-jeu-immersif] *{animation:none!important}}`}</style>
      <div style={{ animation: 'jeu-barre .5s ease-out both', display: 'flex', alignItems: 'center', gap: 12, padding: '10px clamp(12px, 3vw, 24px)', background: 'rgba(0,0,0,0.35)', borderBottom: '1px solid rgba(255,255,255,0.12)' }}>
        <button onClick={() => naviguer(estProf(sessionSb) ? 40 : 38)} aria-label="Quitter le jeu"
          style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.08)', color: '#fff', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13.5 }}>← Quitter</button>
        <span style={{ flex: 1, textAlign: 'center', fontFamily: "'Outfit', sans-serif", fontWeight: 800, letterSpacing: '0.5px', color: '#fff', fontSize: 'clamp(14px, 3.5vw, 18px)', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          <Emo e={active.icon} t={22}/> {active.label}
        </span>
        <span style={{ width: 72 }} aria-hidden="true" />
      </div>
      <main className="colonne-page" style={{ ...styles.main, padding: 'clamp(8px, 2vw, 20px)', animation: 'jeu-entree .7s ease-out .1s both' }}>
        <div id="zone-simulation" style={{ textAlign: 'left', flex: 1 }}><EnChargement><ActiveComponent key={`${activeId}-${ouvertureCode}`} plotlyReady={plotlyReady} naviguer={naviguer} /></EnChargement></div>
        <ToastRecompense naviguer={naviguer} />
        <FenetreClassement naviguer={naviguer} />
        <BandeauDirect naviguer={naviguer} />
      </main>
    </div>);

  // Tableur, Texte, Grapheur : on donne un TP (le document ouvert est proposé), pas une « simulation »
  function donnerDevoir() {
    if (activeId === 324 || activeId === 325) {
      try { const d = JSON.parse(window.sessionStorage.getItem('doc-ouvert-v1') || 'null'); window.sessionStorage.setItem('tp-nouveau-v1', JSON.stringify(d || {})); } catch { /* sans mémorisation : TP vide */ }
      naviguer(40); return;
    }
    try { window.sessionStorage.setItem('devoir-preset', JSON.stringify({ titre: active.label, cles: [`sim:${activeId}`], eleves: [] })); } catch { /* sans mémorisation, le formulaire s'ouvre vide */ }
    naviguer(40);
  }

  // Onglet « document » (ouvert par « Nouveau » dans Mes documents, comme un document Google) : ni en-tête du site, ni grand titre,
  // ni pied de page ; une barre fine (logo → Mes documents, nom de l'outil, Donner en TP, Partager) et tout l'écran pour l'outil.
  if (modeDocument) return (
    <div style={{ ...styles.root, '--entete-h': '46px' }} data-mode-document>
      <PictosSprite/>
      <div className="barre-document">
        <button type="button" className="barre-document-retour" onClick={() => naviguer(326)} title="Retour à Mes documents" aria-label="Retour à Mes documents">
          <LogoPaillasse taille={30} avecTexte={false}/></button>
        <span className="barre-document-outil" title={active.label}><Pic n={activeId === 325 ? 'file' : 'table'}/></span>
        {/* nom du document, état d'enregistrement et actions du document (BarreEspaces s'y place quand un compte est connecté) */}
        <div id="barre-document-doc" className="barre-document-doc"><span className="barre-document-nom-outil">{active.label}</span></div>
        <div id="barre-document-menus" className="barre-document-menus"/>
        <button type="button" className="barre-document-ic" onClick={() => { const b = document.querySelector('[data-calculatrice-bouton]'); if (b) b.click(); }} title="Calculatrice" aria-label="Calculatrice"><Pic n="calc"/></button>
        <button type="button" className="barre-document-ic" onClick={ouvrirSignalement} title="Signaler un problème" aria-label="Signaler un problème"><Pic n="flag"/></button>
        {estProf(sessionSb) && !lireCopie() && <button type="button" data-donner-devoir className="barre-document-btn barre-document-tp" onClick={donnerDevoir}><Pic n="pin"/><span className="barre-document-txt">Donner en TP</span></button>}
        {!lireCopie() && <button type="button" onClick={partager} className="barre-document-btn" aria-label="Partager le lien de cette page" title="Partager le lien de cette page">
          {copyMsg ? '✓ ' + copyMsg : <><Pic n="link"/><span className="barre-document-txt">Partager</span></>}</button>}
      </div>
      <main className="colonne-page" style={styles.main}>
        <div className="sim-contenant sim-contenant-document" style={{ ...styles.simContainer, padding: '8px clamp(6px, 1.5vw, 16px) 16px' }}>
          <div style={{ textAlign: 'left' }} id="zone-simulation"><EnChargement><ActiveComponent key={`${activeId}-${ouvertureCode}`} plotlyReady={plotlyReady} naviguer={naviguer} /></EnChargement></div>
        </div>
        <ToastRecompense naviguer={naviguer} />
        <FenetreClassement naviguer={naviguer} />
        <BandeauDirect naviguer={naviguer} />
        <SignalerProbleme activeId={activeId} titre={nomsSim[activeId]} />
        <ZoomSchema cle={activeId} />
        <Calculatrice activeId={activeId} />
      </main>
    </div>);

  return (
    <div style={{ ...styles.root, '--entete-h': '60px' }}>
      <PictosSprite/>
      {retourDevoir !== null && retourDevoir === activeId && activeId !== 39 && (
        <button type="button" data-retour-devoir onClick={() => naviguer(39)}
          style={{ position: 'fixed', left: '50%', transform: 'translateX(-50%)', bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))', zIndex: 900, whiteSpace: 'nowrap', minHeight: 46, padding: '0 20px', borderRadius: 999, border: '2px solid #fff', background: '#0b4f94', color: '#fff', font: '800 14.5px Inter, system-ui, sans-serif', boxShadow: '0 6px 20px rgba(12,26,46,.3)', cursor: 'pointer' }}>
          ↩ Retour à mes devoirs</button>)}
      <div style={styles.bgBlob1} />
      <div style={styles.bgBlob2} />

      <a href="#zone-simulation" className="lien-evitement"
        onClick={e => { e.preventDefault(); const z = document.getElementById('zone-simulation') || document.querySelector('main, h1'); if (z) { z.setAttribute('tabindex', '-1'); z.focus(); z.scrollIntoView(); } }}>Aller au contenu</a>
      <EnTete menus={MENUS} simulations={SIMULATIONS} activeId={activeId} niveauActif={activeId === 0 ? null : active.niveau} naviguer={naviguer} session={sessionSb} />


      {/* Zone principale — pleine largeur */}
      <main className="colonne-page" style={styles.main}>
        {/* Titre de la simulation (l'en-tête du site, lui, reste fixe en haut) */}
        {activeId > 0 && (
          <div className="barre-titre" style={{
            ...styles.topBar,
            maxWidth: 1100, margin: "0 auto", width: "100%", boxSizing: "border-box",
          }}>
            <span aria-hidden="true" className="barre-titre-ico" style={{ width: 56, height: 56, borderRadius: 18, background: [324, 325].includes(activeId) ? 'transparent' : `${active.color}22`, color: active.color, "--ia": `${active.color}55`, display: "grid", placeItems: "center", flexShrink: 0 }}>{({ 124: 'grapheur', 324: 'tableur', 325: 'texte' })[activeId] ? <IconeFichier type={({ 124: 'grapheur', 324: 'tableur', 325: 'texte' })[activeId]} t={44}/> : <Emo e={active.icon} t={34}/>}</span>
            <div className="barre-titre-bloc" style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
            <h1 className="barre-titre-h1" style={{ ...styles.pageTitle, fontFamily:"'Outfit', sans-serif", color: "#0c1a2e", flex: 1, minWidth: 0, textAlign: "left", fontSize: "clamp(24px, 3.8vw, 38px)", lineHeight: 1.1, textWrap: "balance" }}>
              <span style={{ fontFamily:"'Outfit', sans-serif", fontWeight:800, letterSpacing:"-0.02em" }}>
                {idAffiche === 39 ? (estEleve(sessionSb) ? 'Mon profil' : sessionSb?.profil ? 'Mon compte' : premiereSeanceDemandee() ? 'Créer mon compte enseignant' : 'Se connecter') : idAffiche === 82 ? (chapDuTitre?.label.replace(/^[^\p{L}\p{N}]+/u, '').replace(/ ([:;?!»])/g, '\u00a0$1') || 'Choisis un chapitre') : idAffiche === ID_PAGE_THEME ? (themeDe(new URLSearchParams(window.location.search).get('theme'))?.nom || 'Les simulations, par thème') : active.label.replace(/ ([:;?!»])/g, '\u00a0$1')}
              </span>
            </h1>
            {chapDuTitre && <div className="barre-titre-niveau" style={{ display: 'inline-block', marginTop: 6, padding: '2px 10px', borderRadius: 999, background: '#e3ebf6', color: '#334155', fontSize: 13, fontWeight: 700, fontFamily: "'Nunito', sans-serif", lineHeight: 1.5 }}>{TOUS_LES_NIVEAUX.find(n => n.key === chapDuTitre.niveau)?.label || chapDuTitre.niveau}</div>}
            {/* Niveau de la simulation (champ « niveau » de SIMULATIONS), en petit sous le titre ; rien pour les pages et outils (niveau COMPTE, COMP) */}
            {['2GT', '1G', 'TG', '1STL', 'TSTL', 'BTS', '1STI2D', 'TSTI2D', '1BB'].includes(active.niveau) && <div className="barre-titre-niveau" aria-label={ARDUINO_SERIE[active.id] ? 'Pour tous les niveaux' : `Niveau : ${active.niveau}`} style={{ display: 'inline-block', marginTop: 6, padding: '2px 10px', borderRadius: 999, background: '#e3ebf6', color: '#334155', fontSize: 13, fontWeight: 700, fontFamily: "'Nunito', sans-serif", lineHeight: 1.5 }}>{ARDUINO_SERIE[active.id] ? 'Pour tous les niveaux' : `Niveau ${active.niveau === '1BB' ? '1STL Biochimie-biologie' : active.niveau}`}</div>}
            {/* « Avant de commencer : n notions à vérifier › » : ouvre la page du thème sur la carte de la simulation (src/LigneAvantCommencer.jsx) ; administrateur seulement tant que THEMES_VISIBLES est false */}
            {/* pas de ligne sur les pages (COMPTE) ni sur les outils (OUTIL : simulateur de titrages…), qui n'ont pas de prérequis à vérifier (Nils, 21 déc. 2026) */}
            {themesOuverts(adminConnecte) && active.niveau !== 'COMPTE' && active.niveau !== 'OUTIL' && <LigneAvantCommencer id={activeId} naviguer={naviguer} />}
            </div>
            {estProf(sessionSb) && (activeId > 0 && activeId < 34 || activeId >= 41 && activeId !== 47 && activeId !== 124 && activeId !== 326 && activeId !== 79 && activeId !== 80 && activeId !== 81 && activeId !== 113 && activeId !== 103 && activeId !== 104 && activeId !== 105 && activeId !== 110 && activeId !== 601 && activeId !== 602 && activeId !== 603 && activeId !== 604 && activeId !== 606 && activeId !== ID_PAGE_THEME && activeId !== 219 && activeId !== 349 && activeId !== 352 && activeId !== 357 && activeId !== 358 && activeId !== 359 && activeId !== 402 && activeId !== 403 && activeId !== 82) && (
              <><NoterEvenement action="ouvrir_sim" /><button data-donner-devoir className="barre-titre-devoir" onClick={donnerDevoir} style={{ padding:"8px 16px", borderRadius:999, border:"none", background:"#0b4f94", color:"#fff", fontSize:13.5, fontWeight:700, cursor:"pointer", fontFamily:"'Nunito', sans-serif", whiteSpace:"nowrap" }}>
                <Pic n="pin"/>{activeId === 324 || activeId === 325 ? 'Donner en TP' : 'Donner en devoir'}
              </button></>)}
            {(activeId > 0 && activeId < 34 || activeId >= 41 && activeId !== 47 && activeId !== 326 && activeId !== 79 && activeId !== 80 && activeId !== 81 && activeId !== 113 && activeId !== 103 && activeId !== 104 && activeId !== 105 && activeId !== 110 && activeId !== 601 && activeId !== 602 && activeId !== 603 && activeId !== ID_PAGE_THEME && activeId !== 219 && activeId !== 349 && activeId !== 352 && activeId !== 357 && activeId !== 358 && activeId !== 359 && activeId !== 402 && activeId !== 403 && activeId !== 82 && activeId !== 124 && activeId !== 324 && activeId !== 325) && <ModeProjection key={`proj${activeId}`} />}
            {/* Mes classes (n° 40) : espace privé, le bouton « Partager » (le lien de la page) s'y confondait avec le partage de la classe (audit UX, rang 24) */}
            {activeId !== 40 && <button onClick={partager} className="barre-titre-partage" aria-label="Partager le lien de cette page" style={{
              display:"flex", alignItems:"center", gap:6,
              padding:"8px 16px", borderRadius:999, border:"1.5px solid #d5dfeb",
              background: copyMsg ? "#2a9d8f" : "#ffffff",
              color: copyMsg ? "white" : "#334155",
              fontSize:13.5, fontWeight:700, cursor:"pointer",
              transition:"all 0.2s", fontFamily:"'Nunito', sans-serif",
              whiteSpace:"nowrap",
            }}>
              {copyMsg ? '✓ ' + copyMsg : <><Pic n="link"/><span className="txt-partage">Partager</span></>}
            </button>}
          </div>
        )}

        <div className="sim-contenant" style={styles.simContainer}>
          {outilRefuse
            ? <OutilSansCompte id={activeIdBrut} session={sessionSb} onStart={id => naviguer(id)} />
            : activeId === 0
            ? <>
              {estEleve(sessionSb) && <Suspense fallback={null}><RappelControleCharge naviguer={naviguer} /></Suspense>}
              <AccueilPortes onStart={(id, extra) => naviguer(id || 1, undefined, false, false, extra)} onCode={(id, ex) => naviguer(id, ex, false, true)} session={sessionSb} simulations={SIMULATIONS} energyUrl={ENERGY_URL} />
            </>
            : <div style={{ textAlign: "left" }}>
                {/* Le fichier App.css du modèle Vite centre tout le texte (#root) : on rétablit l'alignement
                    à gauche pour les simulations ; la page d'accueil garde sa mise en page centrée. */}
                <MasqueTitreDouble cle={activeId} />
                <BandeauAmi key={`ami${activeId}`} sim={activeId} />
                <div data-hors-projection style={{ display: 'contents' }}><BandeauContexte key={`b${activeId}`} id={activeId} contexte={CONTEXTES[activeId]} couleur={active.color} /></div>
                {(activeId > 0 && activeId < 34 || activeId >= 41 && activeId !== 47 && activeId !== 79 && activeId !== 80 && activeId !== 81 && activeId !== 113 && activeId !== 103 && activeId !== 104 && activeId !== 105 && activeId !== 110 && activeId !== 601 && activeId !== 602 && activeId !== 603 && activeId !== ID_PAGE_THEME && activeId !== 219 && activeId !== 349 && activeId !== 352 && activeId !== 357 && activeId !== 358 && activeId !== 359 && activeId !== 402 && activeId !== 403) && <SuiviTemps simId={activeId} />}
                <div data-hors-projection style={{ display: 'contents' }}>{estEleve(sessionSb) && (activeId > 0 && activeId < 34 || activeId >= 41 && activeId !== 47 && activeId !== 79 && activeId !== 80 && activeId !== 81 && activeId !== 113 && activeId !== 103 && activeId !== 104 && activeId !== 105 && activeId !== 110 && activeId !== 601 && activeId !== 602 && activeId !== 603 && activeId !== ID_PAGE_THEME && activeId !== 219 && activeId !== 349 && activeId !== 352 && activeId !== 357 && activeId !== 358 && activeId !== 359 && activeId !== 402 && activeId !== 403) && <ProchaineEtape key={`pe${activeId}`} simId={activeId} naviguer={naviguer} />}</div>
                <div id="zone-simulation"><EnChargement><ActiveComponent key={`${activeId}-${ouvertureCode}`} plotlyReady={plotlyReady} naviguer={naviguer} /></EnChargement></div>
                {activeId > 0 && activeId < 34 || activeId >= 41 && activeId !== 47 && activeId !== 79 && activeId !== 80 && activeId !== 81 && activeId !== 113 && activeId !== 103 && activeId !== 104 && activeId !== 105 && activeId !== 110 && activeId !== 601 && activeId !== 602 && activeId !== 603 && activeId !== ID_PAGE_THEME && activeId !== 219 && activeId !== 349 && activeId !== 352 && activeId !== 357 && activeId !== 358 && activeId !== 359 && activeId !== 402 && activeId !== 403 ? <ModeParDefaut simId={activeId} cibleId="zone-simulation" /> : null}
              </div>}
        </div>
        <ToastRecompense naviguer={naviguer} />
        <FenetreClassement naviguer={naviguer} />
        <BandeauDirect naviguer={naviguer} />
        <SignalerProbleme activeId={activeId} titre={nomsSim[activeId]} />
        <IndicesDefilement cle={activeId} />
        <SceneGuide cle={activeId} />
        <ZoomSchema cle={activeId} />
        <RepliMontage cle={activeId} />
        <Calculatrice activeId={activeId} />
        <PiedDePage naviguer={naviguer} energyUrl={ENERGY_URL} />
      </main>
    </div>
  );
}

const styles = {
  root: { display:"flex", flexDirection:"column", minHeight:"100vh",
    fontFamily:"'Nunito', 'Segoe UI', sans-serif",
    background:"#eef3f9", position:"relative", overflow:"clip" },
  bgBlob1: { position:"fixed", top:"-120px", right:"-120px", width:"400px", height:"400px",
    borderRadius:"50%",
    background:"none",
    pointerEvents:"none", zIndex:0 },
  bgBlob2: { position:"fixed", bottom:"-100px", left:"200px", width:"350px", height:"350px",
    borderRadius:"50%",
    background:"none",
    pointerEvents:"none", zIndex:0 },
  main: { flex:1, display:"flex", flexDirection:"column",
    position:"relative", zIndex:1, minWidth:0 },
  topBar: { display:"flex", alignItems:"center", gap:"1rem", padding:"1.25rem 2rem" },
  pageTitle: { fontFamily:"'Playfair Display', Georgia, serif",
    fontSize:"1.5rem", fontWeight:"700", margin:0 },
  simContainer: { flex:1, padding:"1.5rem clamp(10px, 3.5vw, 2rem)", overflowX:"clip" },
};


