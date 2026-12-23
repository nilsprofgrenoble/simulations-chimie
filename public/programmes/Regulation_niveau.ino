// Regulation_niveau : régulation en TOUT OU RIEN du niveau d'eau d'un château d'eau
//
// Chaîne de mesure : capteur de pression MPX5010DP, tension Vpression lue sur l'entrée A1
// Commande de la pompe : relais branché sur la sortie D6 (module Grove, voir Base Shield)
// Règle : hauteur < seuil bas   ->  relais fermé (la pompe tourne)
//         hauteur > seuil haut  ->  relais ouvert (la pompe est arrêtée)
//         entre les deux seuils ->  on ne change rien (le relais garde son état)
// Un seul seuil : donner la même valeur au seuil bas et au seuil haut.

// ================= VALEURS À MODIFIER =================
float Seuil_bas  = ;   // <<< À MODIFIER : seuil bas, en cm
float Seuil_haut = ;   // <<< À MODIFIER : seuil haut, en cm
// ======================================================

int Interrupteur = 6;     // sortie digitale qui commande le relais
float MesureA1;           // valeur lue sur A1 (nombre entre 0 et 1023)
float Vpression;          // tension de sortie du capteur, en V
float HauteurEau;         // hauteur d'eau calculée, en cm
int Pompe = 0;            // 1 = relais fermé (pompe en marche), 0 = relais ouvert

// ----- sécurité (ne pas modifier) -----
// Si la pompe tourne depuis 60 s et que le niveau n'a pas monté d'au moins 0,3 cm,
// le tube du capteur est sans doute débranché : on arrête tout jusqu'au RESET.
bool arret = false;
unsigned long debutControle = 0;
float hControle = 0;
bool arretSecurite() {
  if (arret) return true;
  if (Pompe == 0) {
    debutControle = millis();
    hControle = HauteurEau;
  } else if (millis() - debutControle > 60000) {
    if (HauteurEau < hControle + 0.3) arret = true;
    debutControle = millis();
    hControle = HauteurEau;
  }
  return arret;
}

// ----- mesure du débit de la pompe, commandée par la page (ne pas modifier) -----
// « 1 » : pompe en marche (30 s au plus) ; « 0 » : pompe arrêtée ; « 2 » : retour à la régulation.
bool manuel = false;              // vrai : la régulation est suspendue
unsigned long debutPompage = 0;

void arreterPompage() {
  digitalWrite(Interrupteur, LOW);
  Pompe = 0;
  Serial.print("POMPE : arret apres ");
  Serial.print((millis() - debutPompage) / 1000.0, 1);
  Serial.println(" s");
}

void lireCommande() {
  while (Serial.available() > 0) {
    char c = Serial.read();
    if (c == '1' && !(manuel && Pompe == 1)) {
      manuel = true;
      Pompe = 1;
      debutPompage = millis();
      digitalWrite(Interrupteur, HIGH);
      Serial.println("POMPE : marche (mesure du debit)");
    } else if (c == '0' && manuel && Pompe == 1) {
      arreterPompage();
    } else if (c == '2' && manuel) {
      digitalWrite(Interrupteur, LOW);
      Pompe = 0;
      manuel = false;
      Serial.println("REGULATION reprise");
    }
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(Interrupteur, OUTPUT);
  digitalWrite(Interrupteur, LOW);    // au départ : pompe arrêtée
  // ligne de titres : elle nomme les colonnes sur la page « Arduino en direct »
  Serial.println("t (s);Seuil bas (cm);Seuil haut (cm);h (cm);Pompe (0/1)");
  if (Seuil_bas > Seuil_haut) {
    Serial.println("Attention : Seuil_bas doit etre inferieur ou egal a Seuil_haut.");
  }
}

void loop() {
  lireCommande();
  if (manuel) {   // mesure du débit : pas de régulation, pas de mesure de hauteur
    if (Pompe == 1 && millis() - debutPompage >= 30000) arreterPompage();
    delay(10);
    return;
  }

  MesureA1 = analogRead(A1);
  Vpression = MesureA1 * 5.0 / 1023;
  HauteurEau = ;   // <<< À MODIFIER : équation de la droite d'étalonnage, h = a × Vpression + b

  if (HauteurEau < -2 || HauteurEau > 30 || arretSecurite()) {
    // sécurité (ne pas modifier) : mesure anormale ou pompe qui tourne sans que le niveau monte
    digitalWrite(Interrupteur, LOW);
    Pompe = 0;
    Serial.println("SECURITE : pompe arretee. Verifier le tube du capteur et l'equation, puis appuyer sur RESET.");
  } else {
    if (HauteurEau < Seuil_bas) {
      digitalWrite(Interrupteur, HIGH);   // niveau trop bas : relais fermé, la pompe remplit le réservoir
      Pompe = 1;
    }
    if (HauteurEau > Seuil_haut) {
      digitalWrite(Interrupteur, LOW);    // niveau trop haut : relais ouvert, la pompe est arrêtée
      Pompe = 0;
    }
  }

  // une ligne par mesure : temps ; seuil bas ; seuil haut ; hauteur d'eau ; état de la pompe
  Serial.print(millis() / 1000.0, 1);
  Serial.print(";");
  Serial.print(Seuil_bas, 1);
  Serial.print(";");
  Serial.print(Seuil_haut, 1);
  Serial.print(";");
  Serial.print(HauteurEau, 2);
  Serial.print(";");
  Serial.println(Pompe);

  delay(500);   // une mesure toutes les 0,5 seconde
}
