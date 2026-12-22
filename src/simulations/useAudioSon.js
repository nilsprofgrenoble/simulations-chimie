// Écoute commune aux simulations de son (87, puis 474 et suivantes) : const audio = useAudio(); audio.demarrer(e), audio.maj(e), audio.arreter(), audio.joue, audio.erreur
//   e = { comps: [{ f, a, av }], vol (0 à 100), gain (0 à 1, facultatif : baisse propre à ce son), rythme (facultatif, lu au démarrage : nombre de coups par seconde, chacun s'éteint comme une percussion), bruit, naturel, cle } ; av (facultatif) : avance de la sinusoïde, en part de sa période : la forme du signal joué est alors exacte.
import { useState, useEffect, useRef, useCallback } from "react";

// Profils d'écoute « son naturel » : attaque (s), vibrato [Hz, amplitude en cents], souffle. Ils ne changent pas le spectre affiché (régime établi).
export const PROFILS_AUDIO = {
  pur: { att: 0.02 },
  creux: { att: 0.06 },
  flute: { att: 0.07, vib: [4.8, 6], vibDelai: 0.3, souffle: 0.05 },
  clarinette: { att: 0.03 },
  violon: { att: 0.09, vib: [5.5, 14], vibDelai: 0.35 },
};

// ---------- lecture audio en direct (jamais au chargement ; volume plafonné ; arrêt après 60 s) ----------
// Le son suit les réglages pendant l'écoute : 8 oscillateurs permanents dont on change fréquence et amplitude, un bruit, un souffle.
const NB_OSC = 8, ARRET_S = 60;
export function useAudio() {
  const ctxRef = useRef(null), gRef = useRef(null), minuteurRef = useRef(null);
  const [joue, setJoue] = useState(false), [erreur, setErreur] = useState('');
  const armer = useCallback(arreterFn => { clearTimeout(minuteurRef.current); minuteurRef.current = setTimeout(arreterFn, ARRET_S * 1000); }, []);
  const arreter = useCallback(() => {
    clearTimeout(minuteurRef.current);
    const g = gRef.current; gRef.current = null;
    if (g) { try { const now = g.ctx.currentTime; g.master.gain.cancelScheduledValues(now); g.master.gain.setValueAtTime(g.master.gain.value, now); g.master.gain.linearRampToValueAtTime(0, now + 0.12); setTimeout(() => g.noeuds.forEach(n => { try { n.stop(); } catch { /* déjà arrêté */ } }), 200); } catch { /* rien */ } }
    setJoue(false);
  }, []);
  useEffect(() => () => { clearTimeout(minuteurRef.current); try { (gRef.current?.noeuds || []).forEach(n => n.stop()); ctxRef.current && ctxRef.current.close(); } catch { /* rien */ } }, []);
  // applique l'état (composantes, volume, timbre) au graphe audio ; tc = constante de temps du lissage
  const appliquer = useCallback((e, tc, debut = false) => {
    const g = gRef.current; if (!g) return;
    const now = g.ctx.currentTime, P = e.naturel && !e.bruit ? PROFILS_AUDIO[e.cle] : null, att = P ? P.att : 0.05;
    const valides = e.comps.filter(c => c.f >= 20 && c.f <= 12000).slice(0, NB_OSC), somme = valides.reduce((a, c) => a + c.a, 0) || 1;
    g.master.gain.setTargetAtTime(0.2 * e.vol / 100 * (e.gain ?? 1), now, debut ? att / 3 : tc);
    g.osc.forEach((x, i) => {
      const c = valides[i], retard = debut && P ? att * 0.35 * i : 0;
      if (c && c.av !== undefined) {                              // forme exacte : fréquence posée d'emblée, départ de chaque sinusoïde réglé par son avance
        if (debut) x.o.frequency.setValueAtTime(c.f, now);
        if (x.av !== c.av) { const p = 2 * Math.PI * c.av; x.o.setPeriodicWave(g.ctx.createPeriodicWave(new Float32Array([0, Math.sin(p)]), new Float32Array([0, Math.cos(p)]), { disableNormalization: true })); x.av = c.av; }
      }
      if (c) x.o.frequency.setTargetAtTime(c.f, now, tc);
      x.g.gain.setTargetAtTime(e.bruit || !c ? 0 : c.a / somme, now + retard, debut ? att / 3 : tc);
      x.lfo.frequency.setTargetAtTime(P && P.vib ? P.vib[0] : 5, now, tc);
      x.lg.gain.setTargetAtTime(P && P.vib ? P.vib[1] : 0, now + (debut && P && P.vib ? P.vibDelai || 0.2 : 0), debut ? 0.3 : tc);
    });
    g.bruitG.gain.setTargetAtTime(e.bruit ? 0.5 : 0, now, tc);
    g.souffleG.gain.setTargetAtTime(P && P.souffle ? P.souffle : 0, now, tc);
    g.bp.frequency.setTargetAtTime(Math.min(8000, 2 * (valides[0]?.f || 500)), now, tc);
  }, []);
  const demarrer = useCallback(e => {
    arreter(); setErreur('');
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { setErreur('Ce navigateur ne sait pas jouer de son.'); return; }
      const ctx = ctxRef.current || (ctxRef.current = new AC());
      if (ctx.state === 'suspended') ctx.resume();
      const master = ctx.createGain(), noeuds = []; master.gain.value = 0;
      if (e.rythme) {                                              // enveloppe de percussion, lue en boucle
        const n = Math.round(ctx.sampleRate / e.rythme), env = ctx.createBuffer(1, n, ctx.sampleRate), v = env.getChannelData(0), frappe = ctx.createGain(), s = ctx.createBufferSource();
        for (let i = 0; i < n; i++) { const x = i / n; v[i] = Math.min(1, x / 0.01) * Math.exp(-6 * x) * Math.min(1, (1 - x) / 0.02); }
        frappe.gain.value = 0; s.buffer = env; s.loop = true; s.connect(frappe.gain); s.start(); noeuds.push(s); master.connect(frappe); frappe.connect(ctx.destination);
      } else master.connect(ctx.destination);
      const osc = Array.from({ length: NB_OSC }, () => {
        const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
        g.gain.value = 0; lg.gain.value = 0; lfo.frequency.value = 5; lfo.connect(lg); lg.connect(o.detune); o.connect(g); g.connect(master); o.start(); lfo.start(); noeuds.push(o, lfo);
        return { o, g, lfo, lg };
      });
      const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const mkBruit = () => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); noeuds.push(s); return s; };
      const bruitG = ctx.createGain(); bruitG.gain.value = 0; mkBruit().connect(bruitG); bruitG.connect(master);
      const bp = ctx.createBiquadFilter(), souffleG = ctx.createGain(); bp.type = 'bandpass'; bp.Q.value = 0.8; souffleG.gain.value = 0; mkBruit().connect(bp); bp.connect(souffleG); souffleG.connect(master);
      gRef.current = { ctx, master, osc, bruitG, souffleG, bp, noeuds };
      appliquer(e, 0.03, true); armer(arreter); setJoue(true);
    } catch { setErreur('Le son ne peut pas être joué sur cet appareil.'); }
  }, [arreter, appliquer, armer]);
  const maj = useCallback(e => { if (!gRef.current) return; appliquer(e, 0.03); armer(arreter); }, [appliquer, armer, arreter]);
  return { joue, demarrer, maj, arreter, erreur };
}
