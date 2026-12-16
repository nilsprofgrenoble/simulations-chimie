#include "Arduino.h"
unsigned long t_ms = 0; int pompe = 0; double Vvrai = 0, debit = 0.5, Veq_vrai = 14.6; const char* entree = ""; int nb_lectures = 0; int pic_a = 0; double pic_dE = 0; SerialT Serial;
#include SKETCH
int main(int argc, char** argv) {
  entree = argv[1]; double duree = atof(argv[2]); if (argc > 3) { pic_a = atoi(argv[3]); pic_dE = atof(argv[4]); }
  setup(); while (t_ms / 1000.0 < duree) { loop(); } fprintf(stderr, "Vvrai=%.3f pompe=%d\n", Vvrai, pompe); return 0;
}
