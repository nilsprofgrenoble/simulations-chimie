// La caméra (ou une photo de la classe) et, par-dessus, ce que le site a lu sur chaque carte.
import { useEffect, useRef, useState } from 'react';
import { creerFiltre } from './detecter';
import Ouvrier from './lecture.worker.js?worker&inline';
import { LETTRES, COULEURS } from './lettres';

const LARGEUR_VIDEO = 2560, LARGEUR_PHOTO = 4032;

export function LecteurCartes({ onLecture, compteur, demarrer }) {
  const video = useRef(null), toile = useRef(null), filtre = useRef(null), rappel = useRef(onLecture), ouvrier = useRef(null);
  const [mode, setMode] = useState(demarrer ? 'camera' : 'arret');   // arret | camera | photo
  const [taille, setTaille] = useState({ w: 16, h: 9 }), [vues, setVues] = useState([]), [message, setMessage] = useState(''), [occupe, setOccupe] = useState(false);
  useEffect(() => { rappel.current = onLecture; }, [onLecture]);
  if (filtre.current == null) filtre.current = creerFiltre();

  useEffect(() => () => { ouvrier.current?.terminate(); ouvrier.current = null; }, []);
  const lireAilleurs = image => new Promise((ok, non) => {
    if (!ouvrier.current) ouvrier.current = new Ouvrier();
    ouvrier.current.onmessage = e => (e.data.cartes ? ok(e.data.cartes) : non(new Error('lecture')));
    ouvrier.current.onerror = non;
    ouvrier.current.postMessage(image, [image.data.buffer]);
  });

  const analyser = async (source, largeur, hauteur, max, photo) => {
    const k = Math.min(1, max / Math.max(largeur, hauteur)), w = Math.round(largeur * k), h = Math.round(hauteur * k);
    const c = toile.current;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(source, 0, 0, w, h);
    const lues = await lireAilleurs(ctx.getImageData(0, 0, w, h));
    setTaille(t => (t.w === w && t.h === h ? t : { w, h })); setVues(lues);
    const sures = filtre.current(lues, { photo });
    if (sures.length) rappel.current(sures);
    return lues.length;
  };

  useEffect(() => {
    if (mode !== 'camera') return undefined;
    let flux = null, attente = null, arrete = false, verrou = null;
    // l'écran ne doit pas s'éteindre pendant qu'on balaie
    const veiller = async () => { try { if (!document.hidden) verrou = await navigator.wakeLock?.request('screen'); } catch { /* sans verrou */ } };
    document.addEventListener('visibilitychange', veiller); veiller();
    const tour = async () => {
      if (arrete) return;
      const v = video.current;
      if (v && v.readyState >= 2 && v.videoWidth && !document.hidden) { try { await analyser(v, v.videoWidth, v.videoHeight, LARGEUR_VIDEO, false); } catch { /* image suivante */ } }
      if (!arrete) attente = setTimeout(tour, 60);
    };
    (async () => {
      try {
        flux = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 } } });
        if (arrete) { flux.getTracks().forEach(t => t.stop()); return; }
        video.current.srcObject = flux; await video.current.play(); tour();
      } catch {
        setMessage('La caméra ne s’ouvre pas ici. Autorisez-la dans le navigateur, ou utilisez « Prendre une photo ».'); setMode('arret');
      }
    })();
    return () => { arrete = true; clearTimeout(attente); flux?.getTracks().forEach(t => t.stop()); document.removeEventListener('visibilitychange', veiller); verrou?.release().catch(() => {}); };
  }, [mode]);

  const photo = async e => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    setMode('photo'); setMessage(''); setOccupe(true); setVues([]);
    await new Promise(r => setTimeout(r, 50));
    try {
      const img = await createImageBitmap(f, { imageOrientation: 'from-image' });
      const n = await analyser(img, img.width, img.height, LARGEUR_PHOTO, true);
      setMessage(`${n} carte${n > 1 ? 's' : ''} lue${n > 1 ? 's' : ''} sur cette photo.`);
      img.close?.();
    } catch { setMessage('Cette image ne peut pas être lue.'); }
    setOccupe(false);
  };

  const trait = Math.max(3, taille.w / 320);
  return (
    <div className="lecteur">
      <div className="boutons">
        <button type="button" className="plein" onClick={() => { setMessage(''); setVues([]); setMode(m => (m === 'camera' ? 'arret' : 'camera')); }}>{mode === 'camera' ? 'Arrêter la caméra' : 'Balayer avec la caméra'}</button>
        <label className="bouton">Prendre une photo<input type="file" accept="image/*" capture="environment" onChange={photo} hidden /></label>
      </div>
      {(message || occupe) && <p role="status" className="note">{occupe ? 'Lecture de la photo…' : message}</p>}
      <div className="vue" style={{ display: mode === 'arret' ? 'none' : 'block', aspectRatio: `${taille.w} / ${taille.h}` }}>
        {compteur && <div className="compteur" aria-hidden="true">{compteur}</div>}
        <video ref={video} muted playsInline style={{ display: mode === 'camera' ? 'block' : 'none' }} />
        <canvas ref={toile} style={{ display: mode === 'photo' ? 'block' : 'none' }} />
        <svg viewBox={`0 0 ${taille.w} ${taille.h}`} aria-hidden="true">
          {vues.map(c => {
            const x = c.coins.reduce((s, p) => s + p.x, 0) / 4, y = c.coins.reduce((s, p) => s + p.y, 0) / 4;
            const t = Math.max(taille.w / 40, Math.hypot(c.coins[1].x - c.coins[0].x, c.coins[1].y - c.coins[0].y) / 2.6);
            return (
              <g key={c.numero}>
                <polygon points={c.coins.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke={COULEURS[c.lettre]} strokeWidth={trait} />
                <rect x={x - t * 1.3} y={y - t * 0.7} width={t * 2.6} height={t * 1.4} rx={t * 0.3} fill={COULEURS[c.lettre]} />
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fill="#fff" fontWeight="800" fontSize={t}>{c.numero} {LETTRES[c.lettre]}</text>
              </g>);
          })}
        </svg>
      </div>
    </div>);
}
