// Mini-Arduino pour PC : titrateur pH-métrique (pompe sur D7, module pH DFRobot sur A0).
// pH calculé par un vrai bilan de charges (25 °C, activités = concentrations, volumes additifs) :
//   scenario « faible »  : 20,0 mL d'acide éthanoïque 0,050 mol/L (pKa 4,76) + soude 0,100 mol/L (Veq vrai 10,0 mL)
//   scenario « fort »    : 20,0 mL d'acide chlorhydrique 0,050 mol/L + soude 0,100 mol/L (Veq vrai 10,0 mL)
//   scenario « inverse » : 20,0 mL de soude 0,050 mol/L + acide chlorhydrique 0,100 mol/L (Veq vrai 10,0 mL, le pH descend)
//   scenario « debranche » : la sortie du module lit 0
// Module : N = 409,5 + 58,5 × (pH − 7) (pente du constructeur : pH = 3,5 × U), ±1 point de bruit déterministe.
#pragma once
#include <cstdio>
#include <cmath>
#include <cstdlib>
#include <cstring>
#include <string>
#define HIGH 1
#define LOW 0
#define OUTPUT 1
#define A0 0
#define F(x) x
extern unsigned long t_ms; extern int pompe; extern double Vvrai, debit; extern const char* entree; extern int nb_lectures; extern const char* scenario;
inline unsigned long millis() { return t_ms; }
inline void pinMode(int, int) {}
inline void digitalWrite(int, int v) { pompe = v; }
inline void delay(unsigned long ms) { if (pompe) Vvrai += debit * ms / 1000.0; t_ms += ms; }
inline double pH_vrai(double V) {
  const double Va = 20, Ca = 0.05, Cb = 0.1, Ka = pow(10, -4.76), Ke = 1e-14;
  double Vt = Va + V;
  // bilan de charges f(h) = 0, résolu par dichotomie sur log h
  double lo = -14.5, hi = 0.5;
  for (int k = 0; k < 200; k++) {
    double m = (lo + hi) / 2, h = pow(10, m), f;
    if (!strcmp(scenario, "faible")) { double Na = Cb * V / Vt, CA = Ca * Va / Vt; f = h + Na - Ke / h - CA * Ka / (Ka + h); }
    else if (!strcmp(scenario, "inverse")) { double Na = Ca * Va / Vt, Cl = Cb * V / Vt; f = h + Na - Ke / h - Cl; }
    else { double Na = Cb * V / Vt, Cl = Ca * Va / Vt; f = h + Na - Ke / h - Cl; }
    if (f > 0) hi = m; else lo = m;   // f croît avec h
  }
  return -(lo + hi) / 2;
}
inline int analogRead(int) {
  nb_lectures++;
  if (!strcmp(scenario, "debranche")) return 0;
  double N = 409.5 + 58.5 * (pH_vrai(Vvrai) - 7) + ((nb_lectures * 7919) % 3 - 1);
  int n = (int)std::lround(N); return n < 0 ? 0 : n > 1023 ? 1023 : n;
}
struct String {
  std::string s;
  String(double x, int d) { char b[40]; snprintf(b, 40, "%.*f", d, x); s = b; }
  void replace(const char* a, const char* b) { size_t p; std::string A(a), B(b); while ((p = s.find(A)) != std::string::npos) s.replace(p, A.size(), B); }
};
struct SerialT {
  void begin(long) {}
  int available() { t_ms += 1; const char* p = entree; while (*p == ' ') p++; if (!*p) return 0; double t = atof(p + 2); return t_ms >= t * 1000 ? 1 : 0; }
  char read() { while (*entree == ' ') entree++; char c = *entree; entree += 2; while (*entree && *entree != ' ') entree++; return c; }
  void print(const char* s) { fputs(s, stdout); }
  void print(const String& s) { fputs(s.s.c_str(), stdout); }
  void println(const char* s) { fputs(s, stdout); fputs("\r\n", stdout); }
  void print(int x) { printf("%d", x); }
  void println() { fputs("\r\n", stdout); }
};
extern SerialT Serial;
