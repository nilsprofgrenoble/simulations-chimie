// Mini-Arduino pour PC : simule la carte, le relais, la lampe et l'enceinte (modèle thermique simple)
#pragma once
#include <cstdio>
#include <cmath>
#include <cstdlib>
#define HIGH 1
#define LOW 0
#define OUTPUT 1
#define A0 0
extern unsigned long t_ms; extern double Tvrai, Tcapteur; extern int relais; extern double Tamb, PsurC, tau, tauCapteur; extern int capteurDebranche;
inline unsigned long millis() { return t_ms; }
inline void pinMode(int, int) {}
inline void digitalWrite(int, int v) { relais = v; }
inline void avancer(double s) { double dt = 0.1; for (double x = 0; x < s; x += dt) { Tvrai += (PsurC * relais - (Tvrai - Tamb) / tau) * dt; Tcapteur += (Tvrai - Tcapteur) / tauCapteur * dt; } t_ms += (unsigned long)(s * 1000); }
inline void delay(unsigned long ms) { avancer(ms / 1000.0); }
inline int analogRead(int) {
  if (capteurDebranche) return 0;          // capteur débranché : Ur = 0
  double lo = 0, hi = 5; for (int i = 0; i < 50; i++) { double u = (lo + hi) / 2; double T = -139 + 139*u - 41.5*u*u + 4.74*u*u*u; if (T < Tcapteur) lo = u; else hi = u; }
  return (int)std::lround((lo + hi) / 2 * 1023 / 5);
}
struct SerialT {
  void begin(long) {}
  void print(const char* s) { fputs(s, stdout); }
  void println(const char* s) { fputs(s, stdout); fputs("\r\n", stdout); }
  void print(double x, int d = 2) { printf("%.*f", d, x); }
  void print(int x) { printf("%d", x); }
  void println(int x) { printf("%d\r\n", x); }
  void println() { fputs("\r\n", stdout); }
};
extern SerialT Serial;
