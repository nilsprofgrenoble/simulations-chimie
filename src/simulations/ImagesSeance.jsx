import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { PROJET } from "../projetServeur";
import { dessinVersSvg } from "./texteDessin";
import { reduireImage, schemaVersJpeg, NB_IMAGES_MAX } from "./imagesProjet";
import { champ, lien, ACCENT, GRIS, ROUGE } from "./cahierProjetStyle";

// Figures d'une séance : photos (montage, résultats, page de cahier…) ET schémas dessinés avec l'éditeur de dessin du site.
// Elles ne passent pas par le texte de la séance : en ajouter une ne peut pas entrer en conflit avec un camarade qui écrit.
// Chaque figure est numérotée dans l'ordre (Figure 1, 2…), et « Citer dans le texte » écrit « (figure 2) » dans la séance, à l'endroit du curseur :
// le même numéro se retrouve sur la feuille imprimée. Les membres du groupe ajoutent, légendent et retirent ; le professeur regarde.
const EditeurDessin = lazy(() => import("./EditeurDessin"));

function Legende({ im, peutEcrire, onErreur }) {
  const [t, setT] = useState(im.legende || ''), [ok, setOk] = useState(im.legende || '');
  if (!peutEcrire) return im.legende ? <span style={{ fontSize: 13, color: KIT.txt, lineHeight: 1.35 }}>{im.legende}</span> : null;
  const enregistrer = () => { if (t === ok) return; PROJET.imageLegende(im.id, t).then(() => setOk(t)).catch(e => onErreur(e.message)); };
  return <input aria-label="Légende de la figure" placeholder={im.schema ? 'Légende (ex. : montage à reflux)' : 'Légende (ex. : résultat du titrage)'} value={t} maxLength={200} onChange={e => setT(e.target.value)} onBlur={enregistrer} style={{ ...champ, width: '100%', fontSize: 13.5, padding: '6px 8px' }} />;
}

// onCiter(k) : insère « (figure k) » dans le texte de la séance ; peutCiter : faux quand le texte n'est pas modifiable ici
export function ImagesSeance({ groupe, n, peutEcrire, onCiter, onChange }) {
  const [images, setImages] = useState(null), [err, setErr] = useState(''), [occupe, setOccupe] = useState(false), [grand, setGrand] = useState(null);
  const [dessin, setDessin] = useState(null);   // { id, dessin } : éditeur ouvert (id nul : nouveau schéma)
  const [cite, setCite] = useState(0);
  const champFichier = useRef(null);
  const charger = async () => { const r = await PROJET.images(groupe, n); setImages(r || []); if (onChange) onChange(r || []); return r || []; };
  useEffect(() => {
    let vivant = true;
    PROJET.images(groupe, n).then(r => { if (vivant) { setImages(r || []); if (onChange) onChange(r || []); } }).catch(e => { if (vivant) { setImages([]); setErr(e.message); } });
    return () => { vivant = false; };
  }, [groupe, n]);   // eslint-disable-line react-hooks/exhaustive-deps
  const ajouter = async ev => {
    const fichiers = [...(ev.target.files || [])];
    ev.target.value = '';   // permet de rechoisir la même photo
    if (!fichiers.length) return;
    setOccupe(true); setErr('');
    try {
      let nb = (images || []).length;
      for (const f of fichiers) {
        if (nb >= NB_IMAGES_MAX) { setErr(`Une séance accepte ${NB_IMAGES_MAX} figures au plus : les suivantes n’ont pas été ajoutées.`); break; }
        const data = await reduireImage(f);
        await PROJET.imageAjouter(groupe, n, data, '');
        nb++;
      }
      await charger();
    } catch (e) { setErr(e.message); await charger().catch(() => {}); }
    setOccupe(false);
  };
  const valider = async f => {
    const cible = dessin; setDessin(null); setOccupe(true); setErr('');
    try {
      const jpg = await schemaVersJpeg(dessinVersSvg(f));
      if (cible?.id) await PROJET.schemaModifier(cible.id, jpg, f); else await PROJET.imageAjouter(groupe, n, jpg, '', f);
      await charger();
    } catch (e) { setErr(e.message); await charger().catch(() => {}); }
    setOccupe(false);
  };
  const retirer = (im, k) => {
    if (!window.confirm(`Retirer la figure ${k} du cahier ?${im.schema ? ' Le schéma sera perdu.' : ''}\n\nLes « (figure ${k}) » écrits dans le texte ne seront pas changés : pense à les corriger.`)) return;
    setErr(''); PROJET.imageSupprimer(im.id).then(charger).catch(e => setErr(e.message));
  };
  const citer = k => { if (onCiter) { onCiter(k); setCite(k); setTimeout(() => setCite(0), 2500); } };
  if (images === null) return <div role="status" style={{ fontSize: 13.5, color: GRIS }}>Chargement des figures…</div>;
  if (!peutEcrire && !images.length) return null;
  const pleine = images.length >= NB_IMAGES_MAX;
  return (
    <div data-images-seance style={{ display: 'grid', gap: 8 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>Figures : schémas et photos {peutEcrire && <span style={{ fontWeight: 500, color: GRIS, fontSize: 13 }}>({images.length} sur {NB_IMAGES_MAX})</span>}</div>
      {peutEcrire && <span style={{ fontWeight: 500, color: GRIS, fontSize: 13, lineHeight: 1.4 }}>Dessine un schéma de ton montage ou prends une photo (montage, résultats, page de ton cahier de laboratoire). Chaque figure est numérotée : «&nbsp;Citer dans le texte&nbsp;» écrit «&nbsp;(figure 1)&nbsp;» dans «&nbsp;Ce que nous avons fait&nbsp;», à l’endroit de ton curseur.</span>}
      {images.length > 0 && (
        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))' }}>
          {images.map((im, i) => { const k = i + 1; return (
            <figure key={im.id} data-image={im.id} data-figure={k} style={{ margin: 0, display: 'grid', gap: 6, alignContent: 'start' }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                <b style={{ fontSize: 13.5, color: ACCENT }}>Figure {k}</b>
                <span style={{ fontSize: 12, fontWeight: 700, color: im.schema ? '#6b21a8' : GRIS, background: im.schema ? '#f3e8ff' : '#f1f5f9', borderRadius: 999, padding: '1px 8px' }}>{im.schema ? 'schéma' : 'photo'}</span>
              </div>
              <button type="button" onClick={() => setGrand({ ...im, k })} aria-label={`Agrandir la figure ${k}`} style={{ padding: 0, border: `1px solid ${KIT.bord}`, borderRadius: 10, overflow: 'hidden', background: '#fff', cursor: 'zoom-in', lineHeight: 0 }}>
                <img src={im.image} alt={im.legende || `Figure ${k}`} style={{ width: '100%', height: 150, objectFit: im.schema ? 'contain' : 'cover', display: 'block' }} /></button>
              <Legende im={im} peutEcrire={peutEcrire} onErreur={setErr} />
              {peutEcrire && (
                <span style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                  {onCiter && <button type="button" data-citer-figure={k} onClick={() => citer(k)} style={{ ...lien, fontSize: 13.5 }}>{cite === k ? 'Écrit dans le texte' : 'Citer dans le texte'}</button>}
                  {im.schema && <button type="button" data-modifier-schema={k} disabled={occupe} onClick={() => setDessin({ id: im.id, dessin: im.dessin })} style={{ ...lien, fontSize: 13.5 }}>Modifier le dessin</button>}
                  <button type="button" onClick={() => retirer(im, k)} style={{ ...lien, color: ROUGE, fontSize: 13.5 }}>Retirer</button>
                </span>)}
            </figure>); })}
        </div>)}
      {peutEcrire && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <input ref={champFichier} type="file" accept="image/*" multiple hidden data-champ-photo onChange={ajouter} />
          <button type="button" data-dessiner-figure disabled={occupe || pleine} onClick={() => setDessin({ id: null, dessin: null })} style={{ ...styleBouton(true, ACCENT), display: 'inline-flex', gap: 6, alignItems: 'center', opacity: pleine ? 0.5 : 1 }}>
            <Pic n="pencil" t={16} style={{ '--ia': '#ffc857' }} />Dessiner un schéma</button>
          <button type="button" data-ajouter-photo disabled={occupe || pleine} onClick={() => champFichier.current?.click()} style={{ ...styleBouton(false, ACCENT), color: ACCENT, display: 'inline-flex', gap: 6, alignItems: 'center', opacity: pleine ? 0.5 : 1 }}>
            <Pic n="plus" t={16} />{occupe ? 'Enregistrement…' : pleine ? 'Maximum atteint' : 'Ajouter une photo'}</button>
        </div>)}
      {err && <div role="alert" style={{ padding: '8px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, color: '#7f1d1d', fontSize: 14 }}>{err}</div>}
      {dessin && <Suspense fallback={<div role="status" style={{ padding: 20, textAlign: 'center' }}>Ouverture de l’éditeur…</div>}>
        <EditeurDessin initial={dessin.dessin} onValider={valider} onAnnuler={() => setDessin(null)} /></Suspense>}
      {grand && (
        <div role="dialog" aria-label="Figure agrandie" onClick={() => setGrand(null)} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(12,26,46,.86)', display: 'grid', placeItems: 'center', padding: 16, cursor: 'zoom-out' }}>
          <figure style={{ margin: 0, display: 'grid', gap: 8, justifyItems: 'center', maxWidth: '100%' }}>
            <img src={grand.image} alt={grand.legende || `Figure ${grand.k}`} style={{ maxWidth: '100%', maxHeight: '80vh', borderRadius: 10, background: '#fff' }} />
            <figcaption style={{ color: '#fff', fontSize: 15 }}>Figure {grand.k}{grand.legende ? ` : ${grand.legende}` : ''}</figcaption>
            <span style={{ color: '#cbd5e1', fontSize: 13 }}>Touche l’écran pour fermer</span>
          </figure>
        </div>)}
    </div>);
}
