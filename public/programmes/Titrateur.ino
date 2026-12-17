// =====================================================================
// TITRATEUR AUTOMATIQUE LOW-TECH (version élève)
// À utiliser avec la page https://paillasse-virtuelle.fr/titrateur.html
// (ou le moniteur série, réglé sur 9600 bauds).
// Commandes :
// 0 --> arrête la pompe ET interrompt le programme en cours
// 1 --> étalonnage : 20 impulsions séparées de 10 s (relever la masse après chaque impulsion)
// 2 --> titrage classique : V (mL) et E (V) à chaque impulsion, jusqu'à volume_max
// 3 --> titrage automatique « seuil » : s'arrête quand E dépasse Eeq sur 3 mesures DE SUITE
// 6 --> titrage automatique « dérivée » : s'arrête après le maximum de dE/dV (pas besoin de Eeq)
// 4 --> rinçage : la pompe tourne en continu (envoyer 0 pour l'arrêter)
// 5 --> test de l'électrode : affiche la tension mesurée
// =====================================================================


// ----- Branchements -----
const int broche_pompe = 7;          // sortie numérique qui commande le relais de la pompe
const int broche_electrode = A0;     // entrée analogique reliée à l'électrode de platine


// ----- Paramètres de la pompe -----
const float duree_impulsion = 100;   // durée d'une impulsion de pompe (ms)
const float pause = 500;             // attente entre deux impulsions (ms), pour laisser le mélange se faire
float a = 0;                         // <<< À MODIFIER : volume délivré par impulsion (mL), pente de V = a × n


// ----- Paramètres du titrage -----
float C1 = 0;                        // <<< À MODIFIER : concentration de la solution de sel de Mohr (mol/L)
float V1 = 0;                        // <<< À MODIFIER : volume de la prise d'essai de sel de Mohr (mL)
float tension_equivalence = 0;       // <<< À MODIFIER : tension Eeq qui marque l'équivalence (V), pour la commande 3
float Veq_attendu = 15;              // <<< À MODIFIER : valeur approchée de Veq (mL), obtenue avec la commande 2
const float volume_max = 20;         // volume maximal à verser (mL) : arrêt de sécurité

// ----- Réglages de la détection (professeur) -----
const int confirmations = 3;         // commande 3 : nombre de mesures de suite au-dessus de Eeq pour conclure
const float derivee_min = 0.5;       // commande 6 : dE/dV minimal (V/mL) pour parler d'un saut
const float retombee = 0.3;          // commande 6 : on conclut quand dE/dV est retombée sous 30 % de son maximum...
const int points_apres = 3;          // ...sur 3 mesures de suite


// ----- Variables de travail -----
int n = 0;                           // nombre d'impulsions réalisées
float volume_verse = 0;              // volume versé (mL)
float tension_electrode = 0;         // tension mesurée (V)
float Veq = 0;                       // volume à l'équivalence trouvé par le titrateur (mL)
float C2 = 0;                        // concentration du permanganate (mol/L) --> CE QUE L'ON CHERCHE
bool interrompu = false;             // devient vrai quand on envoie 0 pendant un programme




// Mesure la tension de l'électrode, en volts
float mesurer_tension() {
  int valeur = analogRead(broche_electrode);    // entier compris entre 0 et 1023
  return valeur * 5.0 / 1023.0;                 // conversion en volts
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


// Affiche une ligne de mesure : V (mL) <tabulation> E (V)
void afficher_mesure(float V, float E) {
  afficher(V, 3);
  Serial.print("\t");
  afficher(E, 3);
  Serial.println();
}


// Médiane de trois valeurs : un point aberrant isolé est ignoré
float mediane(float x, float y, float z) {
  if ((x <= y && y <= z) || (z <= y && y <= x)) return y;
  if ((y <= x && x <= z) || (z <= x && x <= y)) return x;
  return z;
}


// Calcule et affiche le résultat d'un titrage automatique
void afficher_resultat() {
  C2 = 0;                                        // <<< À MODIFIER : remplacer 0 par l'expression de C2 en fonction de C1, V1 et Veq
  if (C2 == 0) Serial.println("Attention : C2 = 0, completer la ligne de calcul de C2 dans le programme");
  Serial.print("Equivalence detectee pour Veq = ");
  afficher(Veq, 2);
  Serial.println(" mL");
  Serial.print("Concentration du permanganate C2 = ");
  afficher(C2, 6);
  Serial.println(" mol/L");
}




void setup() {
  Serial.begin(9600);
  pinMode(broche_pompe, OUTPUT);
  digitalWrite(broche_pompe, LOW);
  Serial.println("V (mL);E (V)");            // ligne de titres : elle nomme les colonnes sur la page
  Serial.println("Titrateur pret : choisir une commande");
}




void loop() {
  if (Serial.available()) {
    char commande = Serial.read();
    interrompu = false;


    // 0 : arrêter la pompe
    if (commande == '0') {
      digitalWrite(broche_pompe, LOW);
      Serial.println("Pompe arretee");
    }


    // 1 : étalonnage de la pompe (20 impulsions)
    if (commande == '1') {
      for (int i = 1; i <= 20 && !interrompu; i++) {
        digitalWrite(broche_pompe, HIGH);
        delay(duree_impulsion);
        digitalWrite(broche_pompe, LOW);
        Serial.print("Impulsion ");
        Serial.print(i);
        Serial.println(" : relever la masse");
        if (i < 20) attendre(10000);           // 10 s pour noter la masse
      }
      if (interrompu) Serial.println("Etalonnage interrompu (commande 0)");
      else Serial.println("Fin de l'etalonnage : 20 impulsions");
    }


    // 2 : titrage classique, suivi de E en fonction de V
    if (commande == '2') {
      if (a <= 0) { Serial.println("Erreur : renseigner la valeur de a"); return; }
      n = 0;
      volume_verse = 0;
      while (volume_verse <= volume_max && !interrompu) {
        tension_electrode = mesurer_tension();  // mesure AVANT l'impulsion suivante
        afficher_mesure(volume_verse, tension_electrode);
        impulsion_pompe();
        attendre_melange();
      }
      if (interrompu) Serial.println("Titrage classique interrompu (commande 0)");
      else Serial.println("Fin du titrage classique");
    }


    // 3 : titrage automatique « seuil » : arrêt quand E dépasse Eeq sur plusieurs mesures de suite
    if (commande == '3') {
      if (a <= 0) { Serial.println("Erreur : renseigner la valeur de a"); return; }
      n = 0;
      volume_verse = 0;
      int au_dessus = 0;                        // nombre de mesures de suite au-dessus de Eeq
      tension_electrode = mesurer_tension();    // mesure initiale
      afficher_mesure(volume_verse, tension_electrode);
      if (tension_electrode >= tension_equivalence) {
        Serial.println("La tension initiale depasse deja Eeq : verifier Eeq et les electrodes");
        return;
      }
      while (au_dessus < confirmations && volume_verse <= volume_max && !interrompu) {
        impulsion_pompe();
        attendre_melange();
        if (interrompu) break;
        tension_electrode = mesurer_tension();  // nouvelle mesure après le mélange
        afficher_mesure(volume_verse, tension_electrode);
        if (tension_electrode >= tension_equivalence) {
          au_dessus = au_dessus + 1;
          if (au_dessus == 1) Veq = volume_verse;   // Veq = premier point de la série au-dessus de Eeq
        } else {
          if (au_dessus > 0) Serial.println("Point isole au-dessus de Eeq : ignore");
          au_dessus = 0;
        }
      }
      if (interrompu) Serial.println("Titrage automatique interrompu (commande 0) : pas de resultat");
      else if (au_dessus < confirmations) Serial.println("Arret de securite : volume maximal atteint sans detecter l'equivalence");
      else afficher_resultat();
    }


    // 6 : titrage automatique « dérivée » : on cherche le maximum de dE/dV
    //     E est d'abord lissée (médiane des 3 dernières mesures), puis dE/dV est calculée entre deux mesures lissées.
    //     Veq = milieu de l'intervalle où dE/dV est maximale.
    if (commande == '6') {
      if (a <= 0) { Serial.println("Erreur : renseigner la valeur de a"); return; }
      n = 0;
      volume_verse = 0;
      float E1 = 0, E2 = 0, E3 = 0;            // les 3 dernières mesures brutes
      float V2 = 0;                             // volume de la mesure du milieu (celle de la médiane)
      float Elisse_avant = 0, Vlisse_avant = 0; // mesure lissée précédente
      int nb_mesures = 0;
      float derivee_max = 0;
      int sous_seuil = 0;                       // mesures de suite où dE/dV est retombée
      bool fini = false;
      float V_debut_recherche = Veq_attendu / 2;   // on ignore le début de la courbe (montée rapide aux premières gouttes)
      Serial.println("Titrage automatique (derivee)");
      while (!fini && volume_verse <= volume_max && !interrompu) {
        tension_electrode = mesurer_tension();
        afficher_mesure(volume_verse, tension_electrode);
        E1 = E2; E2 = E3; E3 = tension_electrode;
        nb_mesures = nb_mesures + 1;
        if (nb_mesures >= 3) {
          float Elisse = mediane(E1, E2, E3);
          float Vlisse = V2;                    // la médiane est rattachée à la mesure du milieu
          if (nb_mesures >= 4 && Vlisse >= V_debut_recherche) {
            float derivee = (Elisse - Elisse_avant) / (Vlisse - Vlisse_avant);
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
          Elisse_avant = Elisse;
          Vlisse_avant = Vlisse;
        }
        V2 = volume_verse;                      // le volume de cette mesure sera « celui du milieu » au tour suivant
        if (!fini) {
          impulsion_pompe();
          attendre_melange();
        }
      }
      if (interrompu) Serial.println("Titrage automatique interrompu (commande 0) : pas de resultat");
      else if (!fini) Serial.println("Arret de securite : volume maximal atteint sans saut net de dE/dV");
      else {
        Serial.print("Derivee maximale dE/dV = ");
        afficher(derivee_max, 2);
        Serial.println(" V/mL");
        afficher_resultat();
      }
    }


    // 4 : rinçage (la pompe tourne jusqu'à la commande 0)
    if (commande == '4') {
      digitalWrite(broche_pompe, HIGH);
      Serial.println("Rincage : envoyer 0 pour arreter");
    }


    // 5 : test de l'électrode
    if (commande == '5') {
      tension_electrode = mesurer_tension();
      Serial.print("Tension de l'electrode : ");
      afficher(tension_electrode, 3);
      Serial.println(" V");
    }
  }
}
