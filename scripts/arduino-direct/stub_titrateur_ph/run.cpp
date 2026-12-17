#include "Arduino.h"
unsigned long t_ms = 0; int pompe = 0; double Vvrai = 0, debit = 0.5; const char* entree = ""; int nb_lectures = 0; const char* scenario = "faible"; SerialT Serial;
#include SKETCH
// usage : ./tit "6@0" 2000 [faible|fort|inverse|debranche]
int main(int argc, char** argv) {
  entree = argv[1]; double duree = atof(argv[2]); if (argc > 3) scenario = argv[3];
  setup(); while (t_ms / 1000.0 < duree) { loop(); } fprintf(stderr, "Vvrai=%.3f pompe=%d\n", Vvrai, pompe); return 0;
}
