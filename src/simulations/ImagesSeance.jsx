import { useState, useEffect, useRef } from "react";
import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { PROJET } from "../projetServeur";
import { reduireImage, NB_IMAGES_MAX } from "./imagesProjet";
import { champ, lien, ACCENT, GRIS, ROUGE } from "./cahierProjetStyle";

// Photos d'une séance (montage, résultats, page de cahier…). Elles ne passent pas par le texte de la séance : en ajouter une ne peut pas
// entrer en conflit avec un camarade qui écrit. Les membres du groupe ajoutent, légendent et retirent ; le professeur regarde.
function Legende({ im, peutEcrire, onErreur }) {
  const [t, setT] = useState(im.legende || ''), [ok, setOk] = useState(im.legende || '');
  if (!peutEcrire) return im.legende ? <span style={{ fontSize: 13, color: KIT.txt, lineHeight: 1.35 }}>{im.legende}</span> : null;
  const enregistrer = () => { if (t === ok) return; PROJET.imageLegende(im.id, t).then(() => setOk(t)).catch(e => onErreur(e.message)); };
  return <input aria-label="Légende de la photo" placeholder="Légende (ex. : montage à reflux)" value={t} maxLength={200} onChange={e => setT(e.target.value)} onBlur={enregistrer} style={{ ...champ, width: '100%', fontSize: 13.5, padding: '6px 8px' }} />;
}

export function ImagesSeance({ groupe, n, peutEcrire }) {
  const [images, setImages] = useState(null), [err, setErr] = useState(''), [occupe, setOccupe] = useState(false), [grand, setGrand] = useState(null);
  const champFichier = useRef(null);
  useEffect(() => {
    let vivant = true;
    PROJET.images(groupe, n).then(r => { if (vivant) setImages(r || []); }).catch(e => { if (vivant) { setImages([]); setErr(e.message); } });
    return () => { vivant = false; };
  }, [groupe, n]);
  const ajouter = async ev => {
    const fichiers = [...(ev.target.files || [])];
    ev.target.value = '';   // permet de rechoisir la même photo
    if (!fichiers.length) return;
    setOccupe(true); setErr('');
    try {
      let nb = (images || []).length;
      for (const f of fichiers) {
        if (nb >= NB_IMAGES_MAX) { setErr(`Une séance accepte ${NB_IMAGES_MAX} photos au plus : les suivantes n’ont pas été ajoutées.`); break; }
        const data = await reduireImage(f);
        await PROJET.imageAjouter(groupe, n, data, '');
        nb++;
      }
      setImages(await PROJET.images(groupe, n) || []);
    } catch (e) { setErr(e.message); setImages(await PROJET.images(groupe, n).catch(() => images) || []); }
    setOccupe(false);
  };
  const retirer = im => {
    if (!window.confirm('Retirer cette photo du cahier ?')) return;
    setErr(''); PROJET.imageSupprimer(im.id).then(() => setImages(l => l.filter(x => x.id !== im.id))).catch(e => setErr(e.message));
  };
  if (images === null) return <div role="status" style={{ fontSize: 13.5, color: GRIS }}>Chargement des photos…</div>;
  if (!peutEcrire && !images.length) return null;
  const pleine = images.length >= NB_IMAGES_MAX;
  return (
    <div data-images-seance style={{ display: 'grid', gap: 8 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>Photos et schémas {peutEcrire && <span style={{ fontWeight: 500, color: GRIS, fontSize: 13 }}>({images.length} sur {NB_IMAGES_MAX})</span>}</div>
      {peutEcrire && <span style={{ fontWeight: 500, color: GRIS, fontSize: 13, lineHeight: 1.4 }}>Photo de votre montage, de vos résultats, de la page de votre cahier de laboratoire… Elle est réduite automatiquement.</span>}
      {images.length > 0 && (
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))' }}>
          {images.map(im => (
            <figure key={im.id} data-image={im.id} style={{ margin: 0, display: 'grid', gap: 6, alignContent: 'start' }}>
              <button type="button" onClick={() => setGrand(im)} aria-label="Agrandir la photo" style={{ padding: 0, border: `1px solid ${KIT.bord}`, borderRadius: 10, overflow: 'hidden', background: '#fff', cursor: 'zoom-in', lineHeight: 0 }}>
                <img src={im.image} alt={im.legende || 'Photo de la séance'} style={{ width: '100%', height: 150, objectFit: 'cover', display: 'block' }} /></button>
              <Legende im={im} peutEcrire={peutEcrire} onErreur={setErr} />
              {peutEcrire && <button type="button" onClick={() => retirer(im)} style={{ ...lien, color: ROUGE, justifySelf: 'start', fontSize: 13.5 }}>Retirer la photo</button>}
            </figure>))}
        </div>)}
      {peutEcrire && (
        <div>
          <input ref={champFichier} type="file" accept="image/*" multiple hidden data-champ-photo onChange={ajouter} />
          <button type="button" data-ajouter-photo disabled={occupe || pleine} onClick={() => champFichier.current?.click()} style={{ ...styleBouton(false, ACCENT), color: ACCENT, display: 'inline-flex', gap: 6, alignItems: 'center', opacity: pleine ? 0.5 : 1 }}>
            <Pic n="plus" t={16} />{occupe ? 'Envoi…' : pleine ? 'Maximum atteint' : 'Ajouter une photo'}</button>
        </div>)}
      {err && <div role="alert" style={{ padding: '8px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, color: '#7f1d1d', fontSize: 14 }}>{err}</div>}
      {grand && (
        <div role="dialog" aria-label="Photo agrandie" onClick={() => setGrand(null)} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(12,26,46,.86)', display: 'grid', placeItems: 'center', padding: 16, cursor: 'zoom-out' }}>
          <figure style={{ margin: 0, display: 'grid', gap: 8, justifyItems: 'center', maxWidth: '100%' }}>
            <img src={grand.image} alt={grand.legende || 'Photo de la séance'} style={{ maxWidth: '100%', maxHeight: '80vh', borderRadius: 10, background: '#fff' }} />
            {grand.legende && <figcaption style={{ color: '#fff', fontSize: 15 }}>{grand.legende}</figcaption>}
            <span style={{ color: '#cbd5e1', fontSize: 13 }}>Touche l’écran pour fermer</span>
          </figure>
        </div>)}
    </div>);
}
