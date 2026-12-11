float EA0;
float Ur;
float T;
int Interrupteur = 7; //sortie digitale qui commande l'interrupteur (le relais) --> voir emplacement sur le module BASE SHIELD
float Temperature_consigne=33.5 ;
void setup() {
Serial.begin(9600);
pinMode(Interrupteur, OUTPUT);
}
void loop() {
EA0 = analogRead(A0);
Ur=5*EA0/1023;
T=-139+139*Ur-41.5*Ur*Ur+4.74*Ur*Ur*Ur; //fonction d'étalonnage qui permet le calcul de T à partir de Ur --> voir TP "Etalonnage d'une chaîne de température"
if (T<Temperature_consigne)
{
digitalWrite(Interrupteur ,HIGH);
}
else
{
digitalWrite(Interrupteur ,LOW);
}
Serial.print(Temperature_consigne);
Serial.print(",");
Serial.print(T);
Serial.println();
delay(2000);
}
