#include "Arduino.h"
unsigned long t_ms = 0; double Tvrai = 22, Tcapteur = 22; int relais = 0; double Tamb = 22, PsurC = 0.030, tau = 600, tauCapteur = 15; int capteurDebranche = 0; SerialT Serial;
#include SKETCH
int main(int argc, char** argv) {
  double duree = argc > 1 ? atof(argv[1]) : 1800; if (argc > 2) capteurDebranche = atoi(argv[2]);
  setup(); while (t_ms / 1000.0 < duree) loop(); return 0;
}
