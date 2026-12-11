// RegulTemp_A : régulation de température en TOUT OU RIEN, à UN SEUIL (sans hystérésis)
//
// Chaîne de mesure : thermistance + résistance r de 10 kΩ, tension lue sur l'entrée A0
// Commande du chauffage : relais branché sur la sortie D7 (module Grove, voir Base Shield)
// Règle : température < consigne  ->  relais fermé (lampe allumée)
//         température >= consigne ->  relais ouvert (lampe éteinte)

// ================= VALEUR À MODIFIER =================
float Temperature_consigne = 33.5;   // <<< À MODIFIER : température de consigne, en °C
// =====================================================

int Interrupteur = 7;     // sortie digitale qui commande le relais
float EA0;                // valeur lue sur A0 (nombre entre 0 et 1023)
float Ur;                 // tension aux bornes de la résistance r, en V
float T;                  // température calculée, en °C
int Chauffage = 0;        // 1 = relais fermé (lampe allumée), 0 = relais ouvert

void setup() {
  Serial.begin(9600);
  pinMode(Interrupteur, OUTPUT);
  digitalWrite(Interrupteur, LOW);    // au départ : lampe éteinte
  // ligne de titres : elle nomme les colonnes sur la page « Arduino en direct »
  Serial.println("t (s);Consigne (°C);T (°C);Chauffage (0/1)");
}

void loop() {
  EA0 = analogRead(A0);
  Ur = 5 * EA0 / 1023;
  T = -139 + 139 * Ur - 41.5 * Ur * Ur + 4.74 * Ur * Ur * Ur;   // fonction d'étalonnage (TP « Étalonnage d'une chaîne de température »)

  if (T < 5 || T > 45) {
    // sécurité : capteur débranché ou température anormale -> on coupe le chauffage
    digitalWrite(Interrupteur, LOW);
    Chauffage = 0;
    Serial.println("Attention : temperature anormale, chauffage coupe. Verifier le capteur.");
  } else if (T < Temperature_consigne) {
    digitalWrite(Interrupteur, HIGH);   // relais fermé : la lampe chauffe
    Chauffage = 1;
  } else {
    digitalWrite(Interrupteur, LOW);    // relais ouvert : la lampe est éteinte
    Chauffage = 0;
  }

  // une ligne par mesure : temps ; consigne ; température ; état du chauffage
  Serial.print(millis() / 1000.0, 1);
  Serial.print(";");
  Serial.print(Temperature_consigne, 1);
  Serial.print(";");
  Serial.print(T, 2);
  Serial.print(";");
  Serial.println(Chauffage);

  delay(2000);   // une mesure toutes les 2 secondes
}
