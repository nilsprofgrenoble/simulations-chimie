// Mesure de la lumière avec une photorésistance (aucun réglage à faire)
//
// Montage : photorésistance entre 5V et A0, résistance de 10 kOhm entre A0 et GND.
// On mesure une tension qui monte avec la lumière : ce ne sont PAS des lux (capteur non étalonné).

float EA0;    // valeur lue sur A0 (nombre entre 0 et 1023), moyenne de 10 lectures
float U;      // tension aux bornes de la résistance, en V

void setup() {
  Serial.begin(9600);
  // ligne de titres : elle nomme les colonnes sur la page
  Serial.println("t (s);U lumière (V)");
}

void loop() {
  float somme = 0;
  for (int i = 0; i < 10; i++) somme = somme + analogRead(A0);
  EA0 = somme / 10;
  U = 5.0 * EA0 / 1023;

  Serial.print(millis() / 1000.0, 1);
  Serial.print(";");
  Serial.println(U, 3);
  delay(500);   // une mesure toutes les 0,5 seconde
}
