// Mini-Arduino pour PC : réservoir (château d'eau), pompe commandée par le relais, robinet de puisage, capteur MPX5010DP sur A1
#pragma once
#include <cstdio>
#include <cmath>
#include <cstdlib>
#define HIGH 1
#define LOW 0
#define OUTPUT 1
#define A1 1
extern const char* commandes[]; extern unsigned long instants[]; extern int nbCommandes, iCommande;
extern unsigned long t_ms; extern double h; extern int relais, tubeDebranche; extern double S, Qp, k;
inline unsigned long millis() { return t_ms; }
inline void pinMode(int, int) {}
inline void digitalWrite(int, int v) { relais = v; }
inline void avancer(double s) { double dt = 0.05; for (double x = 0; x < s; x += dt) { h += (Qp * relais - k * std::sqrt(h > 0 ? h : 0)) / S * dt; } t_ms += (unsigned long)(s * 1000); }
inline void delay(unsigned long ms) { avancer(ms / 1000.0); }
inline int analogRead(int) {
  double hm = tubeDebranche ? 0 : h + (relais ? 0.12 * std::sin(t_ms * 0.0131) : 0);   // vaguelettes quand la pompe verse
  double V = 0.2 + 0.0441 * hm;                                                   // MPX5010DP : 0,45 V/kPa, ρgh = 0,098 kPa/cm
  return (int)std::lround(V * 1023 / 5 + (std::rand() % 3 - 1));
}
struct SerialT {
  void begin(long) {}
  int available() { return iCommande < nbCommandes && t_ms >= instants[iCommande] ? 1 : 0; }
  char read() { return commandes[iCommande++][0]; }
  void print(const char* s) { fputs(s, stdout); }
  void println(const char* s) { fputs(s, stdout); fputs("\r\n", stdout); }
  void print(double x, int d = 2) { printf("%.*f", d, x); }
  void print(int x) { printf("%d", x); }
  void println(int x) { printf("%d\r\n", x); }
  void println(double x, int d = 2) { printf("%.*f\r\n", d, x); }
  void println() { fputs("\r\n", stdout); }
};
extern SerialT Serial;
