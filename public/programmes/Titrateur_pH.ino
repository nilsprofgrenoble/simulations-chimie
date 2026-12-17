// =====================================================================
// TITRATEUR AUTOMATIQUE LOW-TECH, SUIVI PH-METRIQUE (version élève)
// À utiliser avec la page https://paillasse-virtuelle.fr/arduino-direct.html?tp=titrateur-ph
// (ou le moniteur série, réglé sur 9600 bauds).
// Sonde : électrode de pH reliée au module « pH meter V1.1 » (DFRobot), sortie du module sur A0.
// Commandes :
// 0 --> arrête la pompe ET interrompt le programme en cours
// 5 --> lire la sonde : 10 lectures de N (0 à 1023) et du pH, une par seconde (pour étalonner)
// 1 --> étalonnage de la pompe : 20 impulsions séparées de 10 s (relever la masse après chaque impulsion)
// 2 --> titrage classique : V (mL) et pH à chaque impulsion, jusqu'à volume_max
// 3 --> titrage automatique « seuil » : s'arrête quand le pH franchit pH_equivalence sur 3 mesures DE SUITE
// 6 --> titrage automatique « dérivée » : s'arrête après le maximum de |dpH/dV| (pas besoin de pH_equivalence)
// 4 --> rinçage : la pompe tourne en continu (envoyer 0 pour l'arrêter)
// Les textes sont écrits F("...") : ils restent dans la mémoire du programme (la mémoire vive de la carte est petite).
// =====================================================================


// ----- Branchements -----
const int broche_pompe = 7;          // sortie numérique qui commande le relais de la pompe
const int broche_sonde = A0;         // entrée analogique reliée à la sortie du module pH


// ----- Étalonnage de la sonde pH avec deux solutions tampons -----
// Plonger la sonde dans chaque tampon, envoyer 5, attendre que N ne bouge plus, puis recopier N ici.
// Les deux tampons peuvent être 4 et 7, ou 7 et 10 (ou deux autres) : écrire le pH indiqué sur le flacon.
float pH_tampon_1 = 7.00;            // <<< À MODIFIER : pH du premier tampon
float N_tampon_1 = 0;                // <<< À MODIFIER : valeur de N lue dans le premier tampon
float pH_tampon_2 = 4.00;            // <<< À MODIFIER : pH du second tampon
float N_tampon_2 = 0;                // <<< À MODIFIER : valeur de N lue dans le second tampon


// ----- Paramètres de la pompe -----
const float duree_impulsion = 100;   // durée d'une impulsion de pompe (ms)
const float pause = 1000;            // attente entre deux impulsions (ms) : mélange, et l'électrode de verre répond plus lentement que le platine
float a = 0;                         // <<< À MODIFIER : volume délivré par impulsion (mL), pente de V = a × n


// ----- Paramètres du titrage -----
float C_titrant = 0;                 // <<< À MODIFIER : concentration de la solution titrante, celle du flacon (mol/L)
float V_prise = 0;                   // <<< À MODIFIER : volume de la prise d'essai (mL)
float pH_equivalence = 0;            // <<< À MODIFIER : pH qui marque l'équivalence, pour la commande 3
float Veq_attendu = 15;              // <<< À MODIFIER : valeur approchée de Veq (mL), obtenue avec la commande 2
const float volume_max = 20;         // volume maximal à verser (mL) : arrêt de sécurité

// ----- Réglages de la détection (professeur) -----
const int confirmations = 3;         // commande 3 : nombre de mesures de suite au-delà de pH_equivalence pour conclure
const float derivee_min = 2.0;       // commande 6 : |dpH/dV| minimale (unités de pH par mL) pour parler d'un saut
const float retombee = 0.3;          // commande 6 : on conclut quand |dpH/dV| est retombée sous 30 % de son maximum...
const int points_apres = 3;          // ...sur 3 mesures de suite
const int lectures = 20;             // nombre de lectures du CAN moyennées pour UNE mesure (la plus petite et la plus grande sont écartées)


// ----- Variables de travail -----
int n = 0;                           // nombre d'impulsions réalisées
float volume_verse = 0;              // volume versé (mL)
float N_mesure = 0;                  // valeur moyenne lue sur A0 (entre 0 et 1023)
float pH_mesure = 0;                 // pH calculé avec l'étalonnage
float Veq = 0;                       // volume à l'équivalence trouvé par le titrateur (mL)
float C_titree = 0;                  // concentration de l'espèce titrée (mol/L) --> CE QUE L'ON CHERCHE
bool interrompu = false;             // devient vrai quand on envoie 0 pendant un programme
bool anomalie = false;               // devient vrai si la sonde donne une valeur impossible pendant un titrage




// Lit N sur A0 : moyenne de « lectures » valeurs prises toutes les 10 ms, sans la plus petite ni la plus grande
float mesurer_N() {
  long somme = 0;
  int mini = 1023, maxi = 0;
  for (int i = 0; i < lectures; i++) {
    int valeur = analogRead(broche_sonde);       // entier compris entre 0 et 1023
    somme = somme + valeur;
    if (valeur < mini) mini = valeur;
    if (valeur > maxi) maxi = valeur;
    delay(10);
  }
  return (somme - mini - maxi) / (float)(lectures - 2);
}


// L'étalonnage est-il renseigné ?
bool etalonnage_fait() {
  return N_tampon_1 > 0 && N_tampon_2 > 0 && N_tampon_1 != N_tampon_2 && pH_tampon_1 != pH_tampon_2;
}


// Convertit N en pH avec la droite qui passe par les deux tampons
float calculer_pH(float N) {
  float pente = (pH_tampon_2 - pH_tampon_1) / (N_tampon_2 - N_tampon_1);   // en unités de pH par point
  return pH_tampon_1 + pente * (N - N_tampon_1);
}


// Mesure le pH (et garde N dans N_mesure)
float mesurer_pH() {
  N_mesure = mesurer_N();
  return calculer_pH(N_mesure);
}


// Une valeur impossible veut dire : sonde débranchée, module mal alimenté ou étalonnage faux
bool valeur_plausible(float N, float pH) {
  return N > 2 && N < 1021 && pH > -1 && pH < 15;
}


// Attend « duree » millisecondes, mais s'arrête tout de suite si on envoie 0
// (les autres touches sont ignorées pendant un programme)
void attendre(unsigned long duree) {
  unsigned long debut = millis();
  while (millis() - debut < duree) {
    if (Serial.available() && Serial.read() == '0') {
      digitalWrite(broche_pompe, LOW);
      interrompu = true;
      return;
    }
  }
}


// Réalise une impulsion de pompe et met à jour le volume versé
void impulsion_pompe() {
  digitalWrite(broche_pompe, HIGH);
  delay(duree_impulsion);
  digitalWrite(broche_pompe, LOW);
  n = n + 1;
  volume_verse = a * n;
}


// Attend que le mélange se fasse ; près de l'équivalence, on attend 4 fois plus longtemps
// (le volume de chaque impulsion, lui, ne change pas)
void attendre_melange() {
  if (volume_verse > Veq_attendu - 1 && volume_verse < Veq_attendu + 1) {
    attendre(4 * pause);
  } else {
    attendre(pause);
  }
}


// Affiche un nombre avec une virgule décimale (pour copier-coller dans un tableur ou Regressi)
void afficher(float x, int decimales) {
  String texte = String(x, decimales);
  texte.replace(".", ",");
  Serial.print(texte);
}


// Affiche une ligne de mesure : V (mL) <tabulation> pH
void afficher_mesure(float V, float pH) {
  afficher(V, 3);
  Serial.print(F("\t"));
  afficher(pH, 2);
  Serial.println();
}


// Mesure le pH, l'affiche, et signale une valeur impossible (la pompe est alors arrêtée)
void mesurer_et_afficher() {
  pH_mesure = mesurer_pH();
  if (!valeur_plausible(N_mesure, pH_mesure)) {
    digitalWrite(broche_pompe, LOW);
    anomalie = true;
    Serial.print(F("Valeur impossible (N = "));
    afficher(N_mesure, 1);
    Serial.println(F(") : sonde debranchee, module mal alimente ou etalonnage faux. Titrage arrete."));
    return;
  }
  afficher_mesure(volume_verse, pH_mesure);
}


// Médiane de trois valeurs : un point aberrant isolé est ignoré
float mediane(float x, float y, float z) {
  if ((x <= y && y <= z) || (z <= y && y <= x)) return y;
  if ((y <= x && x <= z) || (z <= x && x <= y)) return x;
  return z;
}


// Vérifications communes avant un titrage
bool pret_a_titrer() {
  if (a <= 0) { Serial.println(F("Erreur : renseigner la valeur de a")); return false; }
  if (!etalonnage_fait()) { Serial.println(F("Erreur : etalonnage de la sonde pas fait (N_tampon_1 et N_tampon_2, commande 5)")); return false; }
  n = 0;
  volume_verse = 0;
  anomalie = false;
  return true;
}


// Calcule et affiche le résultat d'un titrage automatique
void afficher_resultat() {
  C_titree = 0;                                  // <<< À MODIFIER : remplacer 0 par l'expression de C_titree en fonction de C_titrant, V_prise et Veq
  if (C_titree == 0) Serial.println(F("Attention : C_titree = 0, completer la ligne de calcul de C_titree dans le programme"));
  Serial.print(F("Equivalence detectee pour Veq = "));
  afficher(Veq, 2);
  Serial.println(F(" mL"));
  Serial.print(F("Concentration de l'espece titree C = "));
  afficher(C_titree, 6);
  Serial.println(F(" mol/L"));
}


// Rappelle l'étalonnage au démarrage
void decrire_etalonnage() {
  if (!etalonnage_fait()) {
    Serial.println(F("Sonde pas encore etalonnee : envoyer 5 dans chaque tampon, puis recopier N_tampon_1 et N_tampon_2 dans le programme"));
    return;
  }
  float sensibilite = (N_tampon_2 - N_tampon_1) / (pH_tampon_2 - pH_tampon_1);   // en points par unité de pH
  Serial.print(F("Etalonnage : pH "));
  afficher(pH_tampon_1, 2);
  Serial.print(F(" pour N = "));
  afficher(N_tampon_1, 1);
  Serial.print(F(", pH "));
  afficher(pH_tampon_2, 2);
  Serial.print(F(" pour N = "));
  afficher(N_tampon_2, 1);
  Serial.print(F(" (sensibilite "));
  afficher(sensibilite, 1);
  Serial.println(F(" points par unite de pH)"));
  if (sensibilite < 0) Serial.println(F("Attention : N devrait augmenter avec le pH. Tampons ou valeurs de N inverses ?"));
  else if (sensibilite < 35 || sensibilite > 85) Serial.println(F("Attention : sensibilite inhabituelle (environ 58 points par unite de pH d'apres le constructeur) : verifier les valeurs de N et les tampons"));
}




void setup() {
  Serial.begin(9600);
  pinMode(broche_pompe, OUTPUT);
  digitalWrite(broche_pompe, LOW);
  Serial.println(F("V (mL);pH"));            // ligne de titres : elle nomme les colonnes sur la page
  decrire_etalonnage();
  Serial.println(F("Titrateur pret : choisir une commande"));
}




void loop() {
  if (Serial.available()) {
    char commande = Serial.read();
    interrompu = false;


    // 0 : arrêter la pompe
    if (commande == '0') {
      digitalWrite(broche_pompe, LOW);
      Serial.println(F("Pompe arretee"));
    }


    // 5 : lire la sonde (10 lectures, une par seconde) pour l'étalonnage ou pour vérifier
    if (commande == '5') {
      Serial.println(F("Lecture de la sonde : attendre que N ne varie plus que de 1 ou 2 points"));
      for (int i = 1; i <= 10 && !interrompu; i++) {
        N_mesure = mesurer_N();
        Serial.print(F("Lecture "));
        Serial.print(i);
        Serial.print(F("   N = "));
        afficher(N_mesure, 1);
        if (etalonnage_fait()) {
          Serial.print(F("   pH = "));
          afficher(calculer_pH(N_mesure), 2);
        }
        Serial.println();
        if (i < 10) attendre(800);
      }
      if (interrompu) Serial.println(F("Lecture interrompue (commande 0)"));
      else Serial.println(F("Fin de la lecture : si N bouge encore, renvoyer 5"));
    }


    // 1 : étalonnage de la pompe (20 impulsions)
    if (commande == '1') {
      for (int i = 1; i <= 20 && !interrompu; i++) {
        digitalWrite(broche_pompe, HIGH);
        delay(duree_impulsion);
        digitalWrite(broche_pompe, LOW);
        Serial.print(F("Impulsion "));
        Serial.print(i);
        Serial.println(F(" : relever la masse"));
        if (i < 20) attendre(10000);           // 10 s pour noter la masse
      }
      if (interrompu) Serial.println(F("Etalonnage interrompu (commande 0)"));
      else Serial.println(F("Fin de l'etalonnage : 20 impulsions"));
    }


    // 2 : titrage classique, suivi du pH en fonction de V
    if (commande == '2') {
      if (!pret_a_titrer()) return;
      while (volume_verse <= volume_max && !interrompu) {
        mesurer_et_afficher();                  // mesure AVANT l'impulsion suivante
        if (anomalie) break;
        impulsion_pompe();
        attendre_melange();
      }
      if (interrompu) Serial.println(F("Titrage classique interrompu (commande 0)"));
      else if (!anomalie) Serial.println(F("Fin du titrage classique"));
    }


    // 3 : titrage automatique « seuil » : arrêt quand le pH franchit pH_equivalence sur plusieurs mesures de suite
    //     Le sens se déduit du pH de départ : s'il est sous pH_equivalence, le pH monte (base versée) ; sinon il descend.
    if (commande == '3') {
      if (pH_equivalence <= 0) { Serial.println(F("Erreur : renseigner pH_equivalence")); return; }
      if (!pret_a_titrer()) return;
      int au_dela = 0;                          // nombre de mesures de suite au-delà de pH_equivalence
      mesurer_et_afficher();                    // mesure initiale
      if (anomalie) return;
      bool monte = pH_mesure < pH_equivalence;
      if (monte) Serial.println(F("Le pH de depart est sous pH_equivalence : on attend qu'il le depasse"));
      else Serial.println(F("Le pH de depart est au-dessus de pH_equivalence : on attend qu'il passe dessous"));
      while (au_dela < confirmations && volume_verse <= volume_max && !interrompu && !anomalie) {
        impulsion_pompe();
        attendre_melange();
        if (interrompu) break;
        mesurer_et_afficher();                  // nouvelle mesure après le mélange
        if (anomalie) break;
        bool franchi = monte ? (pH_mesure >= pH_equivalence) : (pH_mesure <= pH_equivalence);
        if (franchi) {
          au_dela = au_dela + 1;
          if (au_dela == 1) Veq = volume_verse;   // Veq = premier point de la série au-delà de pH_equivalence
        } else {
          if (au_dela > 0) Serial.println(F("Point isole au-dela de pH_equivalence : ignore"));
          au_dela = 0;
        }
      }
      if (interrompu) Serial.println(F("Titrage automatique interrompu (commande 0) : pas de resultat"));
      else if (anomalie) Serial.println(F("Pas de resultat"));
      else if (au_dela < confirmations) Serial.println(F("Arret de securite : volume maximal atteint sans detecter l'equivalence"));
      else afficher_resultat();
    }


    // 6 : titrage automatique « dérivée » : on cherche le maximum de |dpH/dV|
    //     Le pH est d'abord lissé (médiane des 3 dernières mesures), puis |dpH/dV| est calculée entre deux mesures lissées.
    //     La valeur absolue permet de verser une base dans un acide (le pH monte) ou un acide dans une base (il descend).
    //     Veq = milieu de l'intervalle où |dpH/dV| est maximale.
    if (commande == '6') {
      if (!pret_a_titrer()) return;
      float p1 = 0, p2 = 0, p3 = 0;            // les 3 derniers pH bruts
      float V2 = 0;                             // volume de la mesure du milieu (celle de la médiane)
      float plisse_avant = 0, Vlisse_avant = 0; // mesure lissée précédente
      int nb_mesures = 0;
      float derivee_max = 0;
      int sous_seuil = 0;                       // mesures de suite où |dpH/dV| est retombée
      bool fini = false;
      float V_debut_recherche = Veq_attendu / 2;   // on ignore le début de la courbe (montée rapide aux premières gouttes)
      Serial.println(F("Titrage automatique (derivee)"));
      while (!fini && volume_verse <= volume_max && !interrompu) {
        mesurer_et_afficher();
        if (anomalie) break;
        p1 = p2; p2 = p3; p3 = pH_mesure;
        nb_mesures = nb_mesures + 1;
        if (nb_mesures >= 3) {
          float plisse = mediane(p1, p2, p3);
          float Vlisse = V2;                    // la médiane est rattachée à la mesure du milieu
          if (nb_mesures >= 4 && Vlisse >= V_debut_recherche) {
            float derivee = fabs(plisse - plisse_avant) / (Vlisse - Vlisse_avant);
            if (derivee > derivee_max) {
              derivee_max = derivee;
              Veq = (Vlisse + Vlisse_avant) / 2;
              sous_seuil = 0;
            } else if (derivee_max >= derivee_min && derivee < retombee * derivee_max) {
              sous_seuil = sous_seuil + 1;
              if (sous_seuil >= points_apres) fini = true;
            } else {
              sous_seuil = 0;
            }
          }
          plisse_avant = plisse;
          Vlisse_avant = Vlisse;
        }
        V2 = volume_verse;                      // le volume de cette mesure sera « celui du milieu » au tour suivant
        if (!fini) {
          impulsion_pompe();
          attendre_melange();
        }
      }
      if (interrompu) Serial.println(F("Titrage automatique interrompu (commande 0) : pas de resultat"));
      else if (anomalie) Serial.println(F("Pas de resultat"));
      else if (!fini) Serial.println(F("Arret de securite : volume maximal atteint sans saut net de pH"));
      else {
        Serial.print(F("Derivee maximale |dpH/dV| = "));
        afficher(derivee_max, 1);
        Serial.println(F(" par mL"));
        afficher_resultat();
      }
    }


    // 4 : rinçage (la pompe tourne jusqu'à la commande 0)
    if (commande == '4') {
      digitalWrite(broche_pompe, HIGH);
      Serial.println(F("Rincage : envoyer 0 pour arreter"));
    }
  }
}
