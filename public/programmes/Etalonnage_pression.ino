// Etalonnage_pression : étalonnage du capteur de pression (château d'eau)
//
// Chaîne de mesure : capteur de pression différentielle MPX5010DP, alimenté en 5 V,
// tension de sortie Vpression lue sur l'entrée A1.
// Le programme envoie une mesure toutes les 0,5 s. Chaque mesure est la moyenne de 50 lectures,
// pour que la valeur affichée bouge moins.
// À vous : noter la tension Vpression pour chaque profondeur h de l'embout dans l'éprouvette.

float MesureA1;           // valeur lue sur A1 (nombre entre 0 et 1023)
float Somme;              // somme des 50 lectures
float Vpression;          // tension de sortie du capteur, en V

void setup() {
  Serial.begin(9600);
  // ligne de titres : elle nomme les colonnes sur la page « Arduino en direct »
  Serial.println("t (s);Vpression (V)");
}

void loop() {
  Somme = 0;
  for (int i = 0; i < 50; i++) {
    Somme = Somme + analogRead(A1);
  }
  MesureA1 = Somme / 50;                  // moyenne des 50 lectures
  Vpression = MesureA1 * 5.0 / 1023;      // conversion en volts

  // une ligne par mesure : temps ; tension
  Serial.print(millis() / 1000.0, 1);
  Serial.print(";");
  Serial.println(Vpression, 3);

  delay(500);   // une mesure toutes les 0,5 seconde
}
