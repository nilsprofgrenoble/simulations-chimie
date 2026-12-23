#include "Arduino.h"
unsigned long t_ms = 0; double h = 17; int relais = 0, tubeDebranche = 0; double S = 400, Qp = 33.3, k = 3.78; SerialT Serial;
const char* commandes[16]; unsigned long instants[16]; int nbCommandes = 0, iCommande = 0;   // commandes de la page : « secondes:caractère »
#include SKETCH
int main(int argc, char** argv) {
  double duree = argc > 1 ? atof(argv[1]) : 300; if (argc > 2) tubeDebranche = atoi(argv[2]);
  for (int i = 3; i < argc && nbCommandes < 16; i++) { char* p; instants[nbCommandes] = (unsigned long)(std::strtod(argv[i], &p) * 1000); commandes[nbCommandes++] = p + 1; }
  setup(); while (t_ms / 1000.0 < duree) loop(); return 0;
}
