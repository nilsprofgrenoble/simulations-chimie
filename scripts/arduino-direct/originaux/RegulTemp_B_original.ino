float EA0;
float Ur;
float T;
int Interrupteur = 7; //sortie digitale qui commande l'interrupteur (le relais) --> voir emplacement sur le module BASE SHIELD
float Seuil_bas = 32 ; //température minimale (seuil bas) de l’enceinte degré celcius
float Seuil_haut = 35 ; //température maximale (seuil haut) de l’enceinte degré celcius
float Temperature_consigne =33.5 ; //On définit la grandeur "Temperature_consigne" comme un nombre décimal (float : nombre en -3,2e38 et +3,4e38)
void setup() {
Serial.begin(9600);
pinMode(Interrupteur, OUTPUT); //On définit la sortie digitale pour piloter la grandeur "Interrupteur"
}
void loop() {
EA0 = analogRead(A0);
Ur=5*EA0/1023;
T=-139+139*Ur-41.5*Ur*Ur+4.74*Ur*Ur*Ur; //fonction d'étalonnage qui permet le calcul de T à partir de Ur --> voir TP "Etalonnage d'une chaîne de température"
if (T<Seuil_bas)
{
digitalWrite(Interrupteur,HIGH); //On définit la grandeur "Interrupteur" sur "HIGH" (5V) --> interrupteur fermé
}
if (T>Seuil_haut)
{
digitalWrite(Interrupteur,LOW); //On définit la grandeur "Interrupteur" sur "LOW" (0V) --> interrupteur ouvert
}
Serial.print(Seuil_bas);
Serial.print(",");
Serial.print(Seuil_haut);
Serial.print(",");
Serial.print(T);
Serial.println();
delay(2000);
}
