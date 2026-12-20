"""Fabrique les MP3 de la lecture sonore : voix Piper « siwis » (CC BY 4.0), réglage « pauses marquées » choisi par Nils le 19 déc. 2026.
Usage : python3 fabriquer.py <phrases.json {empreinte: texte prononcé}> <dossier de sortie> <modele.onnx> [<part> <nb parts>]
Un MP3 par phrase : <empreinte>.mp3 (mono, 22 050 Hz, 32 kbps, loudnorm). Ne réécrit pas un fichier déjà fait."""
import json, os, re, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from piper import PiperVoice, SynthesisConfig

PAUSES = {",": 0.22, ":": 0.30, ";": 0.30, ".": 0.45, "?": 0.45, "!": 0.45}
CFG = SynthesisConfig(length_scale=1.05)

def fabriquer(voix, texte, mp3):
    segs = [s for s in re.split(r"(?<=[,:;.?!])\s+", texte.strip()) if s]
    morceaux, sr = [], voix.config.sample_rate
    for i, s in enumerate(segs):
        audio = [c.audio_int16_array for c in voix.synthesize(s, CFG)]
        if not audio: continue  # segment sans son (ponctuation seule) : ignoré
        morceaux.append(np.concatenate(audio))
        if morceaux and i < len(segs) - 1: morceaux.append(np.zeros(int(sr * PAUSES.get(s[-1], 0.15)), dtype=np.int16))
    with tempfile.TemporaryDirectory() as d:
        wav = os.path.join(d, "a.wav"); sf.write(wav, np.concatenate(morceaux), sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af", "apad=pad_dur=0.12,loudnorm=I=-18:TP=-2:LRA=7",
                        "-ac", "1", "-ar", "22050", "-b:a", "32k", mp3], check=True)

if __name__ == "__main__":
    phrases = json.load(open(sys.argv[1])); sortie = sys.argv[2]; os.makedirs(sortie, exist_ok=True)
    voix = PiperVoice.load(sys.argv[3])
    part, nb = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (0, 1)
    for n, (h, t) in enumerate(sorted(phrases.items())):
        if n % nb != part: continue
        mp3 = os.path.join(sortie, h + ".mp3")
        if os.path.exists(mp3): continue
        fabriquer(voix, t, mp3)
        if n % 50 == part: print(n, flush=True)
