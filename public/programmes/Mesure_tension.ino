// Mesure d'une tension entre 0 et 5 V sur l'entrée A0 (aucun réglage à faire)
//
// Montage : potentiomètre entre 5V et GND, patte du milieu reliée à A0.
// Ne jamais brancher plus de 5 V sur l'entrée A0.

float EA0;    // valeur lue sur A0 (nombre entre 0 et 1023), moyenne de 10 lectures
float U;      // tension, en V

void setup() {
  Serial.begin(9600);
  // ligne de titres : elle nomme les colonnes sur la page
  Serial.println("t (s);U (V)");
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
