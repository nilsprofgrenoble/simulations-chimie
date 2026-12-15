#include "Arduino.h"
unsigned long t_ms = 0; double h = 17; int relais = 0, tubeDebranche = 0; double S = 400, Qp = 33.3, k = 3.78; SerialT Serial;
#include SKETCH
int main(int argc, char** argv) {
  double duree = argc > 1 ? atof(argv[1]) : 300; if (argc > 2) tubeDebranche = atoi(argv[2]);
  setup(); while (t_ms / 1000.0 < duree) loop(); return 0;
}
