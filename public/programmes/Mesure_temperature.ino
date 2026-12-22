// Mesure de température avec une thermistance CTN de 10 kΩ (aucun réglage à faire)
//
// Montage : CTN entre 5V et A0, résistance de 10 kΩ entre A0 et GND.
// La formule vient de l'étalonnage de la CTN du lycée Argouges : avec une autre CTN,
// la température affichée peut s'écarter de quelques degrés.

float EA0;    // valeur lue sur A0 (nombre entre 0 et 1023), moyenne de 10 lectures
float Ur;     // tension aux bornes de la résistance, en V
float T;      // température calculée, en °C

void setup() {
  Serial.begin(9600);
  // ligne de titres : elle nomme les colonnes sur la page
  Serial.println("t (s);T (°C)");
}

void loop() {
  float somme = 0;
  for (int i = 0; i < 10; i++) somme = somme + analogRead(A0);
  EA0 = somme / 10;
  Ur = 5.0 * EA0 / 1023;
  T = -139 + 139 * Ur - 41.5 * Ur * Ur + 4.74 * Ur * Ur * Ur;   // fonction d'étalonnage

  Serial.print(millis() / 1000.0, 1);
  Serial.print(";");
  Serial.println(T, 2);
  delay(1000);   // une mesure par seconde
}
