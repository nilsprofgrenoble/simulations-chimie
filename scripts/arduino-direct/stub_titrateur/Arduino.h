// Mini-Arduino pour PC : titrateur (pompe sur D7, électrode sur A0), titrage Fe2+ par MnO4- (modèle de Nernst simplifié)
#pragma once
#include <cstdio>
#include <cmath>
#include <cstdlib>
#include <string>
#define HIGH 1
#define LOW 0
#define OUTPUT 1
#define A0 0
extern unsigned long t_ms; extern int pompe; extern double Vvrai, debit, Veq_vrai; extern const char* entree; extern int nb_lectures; extern int pic_a; extern double pic_dE;
inline unsigned long millis() { return t_ms; }
inline void pinMode(int, int) {}
inline void digitalWrite(int, int v) { pompe = v; }
inline void delay(unsigned long ms) { if (pompe) Vvrai += debit * ms / 1000.0; t_ms += ms; }
inline double E_vrai(double V) {   // potentiel (V) lu par la carte : avant / après l'équivalence
  double x = V / Veq_vrai;
  if (x < 0.002) x = 0.002;
  if (x < 0.999) return 0.45 + 0.059 * log10(x / (1 - x));
  if (x > 1.001) return 1.10 + 0.012 * log10(x - 1);
  return 0.45 + 0.059 * log10(0.999 / 0.001) + (1.10 + 0.012 * log10(0.001) - 0.45 - 0.059 * log10(0.999 / 0.001)) * (x - 0.999) / 0.002;
}
inline int analogRead(int) {
  nb_lectures++;
  double E = E_vrai(Vvrai) + ((nb_lectures * 7919) % 3 - 1) * 0.004;   // ±1 pas de CAN, déterministe
  if (pic_a > 0 && nb_lectures == pic_a) E += pic_dE;                    // artefact sur UNE mesure
  int N = (int)std::lround(E * 1023 / 5); return N < 0 ? 0 : N > 1023 ? 1023 : N;
}
struct String {
  std::string s;
  String(double x, int d) { char b[40]; snprintf(b, 40, "%.*f", d, x); s = b; }
  void replace(const char* a, const char* b) { size_t p; std::string A(a), B(b); while ((p = s.find(A)) != std::string::npos) s.replace(p, A.size(), B); }
};
struct SerialT {
  void begin(long) {}
  // entrée : « 3@0 » = la commande 3 arrive à t = 0 s ; plusieurs séparées par des espaces
  int available() { t_ms += 1; const char* p = entree; while (*p == ' ') p++; if (!*p) return 0; double t = atof(p + 2); return t_ms >= t * 1000 ? 1 : 0; }
  char read() { while (*entree == ' ') entree++; char c = *entree; entree += 2; while (*entree && *entree != ' ') entree++; return c; }
  void print(const char* s) { fputs(s, stdout); }
  void print(const String& s) { fputs(s.s.c_str(), stdout); }
  void println(const char* s) { fputs(s, stdout); fputs("\r\n", stdout); }
  void print(int x) { printf("%d", x); }
  void println() { fputs("\r\n", stdout); }
};
extern SerialT Serial;
