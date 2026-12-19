import { useEffect, useRef, useState } from "react";
import { useEtatPersistant } from "./commun";
import { choisirVoix, creerLecteur, DOSSIER_AUDIO, VITESSES } from "./lectureSonore";
import { plage, phrasesDeLaCarte } from "./lectureSonoreDom";

// ═════════════════════════════════════════════════════════════════
//  LECTURE SONORE d'une étape de parcours guidé : enregistrements (public/audio/lecture, voix de synthèse Piper « siwis », CC BY 4.0) phrase par phrase,
//  et, pour les phrases sans enregistrement, voix locale du navigateur (voir lectureSonore.js).
//  Le composant lit les blocs marqués data-lecture dans la carte, dans l'ordre de l'écran. Les verdicts, boutons, champs, options de QCM
//  et le calcul pas à pas ne portent pas ce marquage : ils ne sont jamais lus (les verdicts sont annoncés par les lecteurs d'écran).
//  Surbrillance de la phrase lue : API CSS Custom Highlight (le texte affiché n'est pas modifié) ; sinon, bloc entier.
// ═════════════════════════════════════════════════════════════════

const NOM_SURBRILLANCE = 'lecture-sonore';
const FOND = '#dbeafe';
// Liste des enregistrements disponibles (public/audio/lecture/index.json : empreintes des phrases), chargée une seule fois
const BASE_AUDIO = `${import.meta.env.BASE_URL}${DOSSIER_AUDIO}`;
let promesseManifeste = null;
function manifeste() {
  if (!promesseManifeste) {
    promesseManifeste = (typeof fetch === 'function' ? fetch(`${BASE_AUDIO}index.json`) : Promise.reject(new Error('pas de fetch')))
      .then(r => (r.ok ? r.json() : []))
      .then(l => new Set(Array.isArray(l) ? l : []))
      .catch(() => new Set());
  }
  return promesseManifeste;
}

const aSurbrillance = () => typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight !== 'undefined';

export function LectureSonoreBouton({ racine }) {
  const [voix, setVoix] = useState(null);
  const [enregistres, setEnregistres] = useState(null);   // Set des empreintes disponibles (null = pas encore chargé)
  const [aAudio, setAAudio] = useState(false);            // cette étape a au moins une phrase enregistrée
  const audioRef = useRef(null);
  const [etat, setEtat] = useState('arret');          // 'arret' | 'lecture' | 'pause'
  const [vitesse, setVitesse] = useEtatPersistant('lecture-sonore-vitesse-v1', 'normal');
  const lecteur = useRef(null);
  const contexte = useRef({ phrases: [], blocs: [], precedent: null });

  // Voix françaises locales : le chargement est asynchrone sur Chrome
  useEffect(() => {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    if (!synth) return undefined;
    const maj = () => setVoix(choisirVoix(synth.getVoices()));
    maj();
    synth.addEventListener?.('voiceschanged', maj);
    return () => synth.removeEventListener?.('voiceschanged', maj);
  }, []);

  useEffect(() => { let vivant = true; manifeste().then(m => { if (vivant) setEnregistres(m); }); return () => { vivant = false; }; }, []);

  const effacer = () => {
    if (aSurbrillance()) CSS.highlights.delete(NOM_SURBRILLANCE);
    const { precedent } = contexte.current;
    if (precedent) { precedent.style.backgroundColor = precedent.dataset.fondAvant || ''; delete precedent.dataset.fondAvant; contexte.current.precedent = null; }
  };

  const surligner = i => {
    effacer();
    if (i < 0) return;
    const p = contexte.current.phrases[i];
    if (!p) return;
    const r = aSurbrillance() ? plage(p.segs, p.debut, p.fin) : null;
    if (r) CSS.highlights.set(NOM_SURBRILLANCE, new Highlight(r));
    else if (p.bloc) { p.bloc.dataset.fondAvant = p.bloc.style.backgroundColor || ''; p.bloc.style.backgroundColor = FOND; contexte.current.precedent = p.bloc; }
  };


  // Arrêts automatiques : sortie de l'étape ou de la simulation (le parent remonte le composant à chaque étape), onglet masqué
  useEffect(() => {
    const masque = () => { if (document.hidden && lecteur.current && lecteur.current.etat() === 'lecture') { lecteur.current.pause(); setEtat('pause'); } };
    document.addEventListener('visibilitychange', masque);
    return () => {
      document.removeEventListener('visibilitychange', masque);
      if (lecteur.current) lecteur.current.arreter();
      effacer();
    };
  }, []);

  useEffect(() => { if (lecteur.current) lecteur.current.regler(VITESSES[vitesse] || VITESSES.normal); }, [vitesse]);

  const preparer = () => {
    const { phrases, blocs } = phrasesDeLaCarte(racine.current);
    contexte.current = { phrases, blocs, precedent: null };
    return phrases;
  };

  // Bouton proposé s'il y a une voix du navigateur OU des enregistrements pour cette étape
  useEffect(() => {
    if (!enregistres || !enregistres.size) return;
    setAAudio(preparer().some(p => enregistres.has(p.h)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enregistres]);

  if (!voix && !aAudio) return null;      // ni voix française locale ni enregistrement : aucun bouton

  const cliquer = () => {
    if (etat === 'lecture') { lecteur.current.pause(); setEtat('pause'); return; }
    if (etat === 'pause' && lecteur.current) { lecteur.current.reprendre(); setEtat('lecture'); return; }
    const phrases = preparer();
    if (!phrases.length) return;
    if (!audioRef.current && typeof Audio !== 'undefined') audioRef.current = new Audio();
    const dispo = enregistres || new Set();
    lecteur.current = creerLecteur({
      synth: voix ? window.speechSynthesis : null, Utterance: voix ? window.SpeechSynthesisUtterance : null, voix, vitesse: VITESSES[vitesse] || VITESSES.normal, phrases,
      audio: audioRef.current, urlAudio: p => (dispo.has(p.h) ? `${BASE_AUDIO}${p.h}.mp3` : null),
      onPhrase: surligner, onFin: () => setEtat('arret'), onErreur: () => { effacer(); setEtat('arret'); },
    });
    lecteur.current.demarrer();
    setEtat('lecture');
  };

  const cycle = ['lent', 'normal', 'rapide'];
  const etiquette = { lent: '0,8×', normal: '1×', rapide: '1,2×' };
  const nomVitesse = { lent: 'lente', normal: 'normale', rapide: 'rapide' };
  const nom = etat === 'lecture' ? 'Mettre la lecture en pause' : etat === 'pause' ? 'Reprendre la lecture' : 'Écouter cette étape';
  // Discret : une pastille sur la ligne du titre ; la vitesse n'apparaît que pendant la lecture. Le nom du bouton suit l'état (pas d'aria-pressed en plus).
  return (
    <div data-lecture-sonore="1" style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
      {etat !== 'arret' && (
        <button type="button" onClick={() => setVitesse(cycle[(cycle.indexOf(vitesse) + 1) % cycle.length])}
          aria-label={`Vitesse ${nomVitesse[vitesse]} : changer la vitesse de lecture`} title="Changer la vitesse"
          style={{ minWidth: 36, height: 28, padding: '0 6px', borderRadius: 14, border: '1px solid #cbd5e1', background: 'white', color: '#334155', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
          {etiquette[vitesse]}
        </button>
      )}
      <button type="button" onClick={cliquer} aria-label={nom} title={nom}
        style={{ width: 36, height: 36, borderRadius: '50%', border: `1.5px solid ${etat === 'arret' ? '#cbd5e1' : '#0284c7'}`, background: etat === 'lecture' ? '#0284c7' : '#f0f9ff',
          color: etat === 'lecture' ? 'white' : '#0369a1', fontSize: 16, lineHeight: 1, cursor: 'pointer', padding: 0 }}>
        <span aria-hidden="true">{etat === 'lecture' ? '⏸' : etat === 'pause' ? '▶' : '🔊'}</span>
      </button>
    </div>
  );
}
