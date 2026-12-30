// « À quoi ça sert ? » : un objet du quotidien à démonter, relié à un chapitre et à un métier.
// Carte : vignette animée 360×225 (src/assets/objets/<cle>.gif et .jpg), même style que les cartes de simulation (.en-simcarte).
// Métiers : nommer le domaine (« la maintenance biomédicale »), jamais une personne au masculin ou au féminin ; présenter une femme scientifique.
// Ajouter un objet : un moteur src/objets/<cle>.js (monter(racine) renvoie de quoi l'arrêter), une entrée dans OBJETS,
// et le chapitre dans CHAPITRES_OBJETS (src/simulations/Entrainement.jsx).
// Page ?sim=603&objet=oxymetre ; EncartObjet : en haut du chapitre.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { monterOxymetre } from './objets/oxymetre';
import { monterCeinture } from './objets/ceinture';
import { Pic } from './Pictos';
import './objets/objets.css';
import gifOxymetre from './assets/objets/oxymetre.gif';
import jpgOxymetre from './assets/objets/oxymetre.jpg';

const OBJETS = [
  { cle: 'oxymetre', chap: 'tstl-spectroscopies', nom: 'L’oxymètre de pouls', sur: 'L’absorbance, à quoi ça sert ?', texte: 'Cette pince mesure la part de l’hémoglobine qui porte du dioxygène, sans piqûre.', appel: 'Une pince qui lit le dioxygène du sang à travers le doigt, avec de la lumière.', gif: gifOxymetre, jpg: jpgOxymetre, monter: monterOxymetre },
  { cle: 'ceinture', chap: '2gt-forces', nom: 'La ceinture de sécurité', sur: 'Le principe d’inertie, à quoi ça sert ?', texte: 'Un enrouleur caché dans la carrosserie laisse filer la sangle, sauf quand il faut vous retenir.', appel: 'Comment sait-elle qu’il faut se bloquer ? Une simple bille suffit.', monter: monterCeinture },
];

function Objet({ o, onFermer }) {
  const ref = useRef(null);
  useEffect(() => o.monter(ref.current), [o]);
  return (
    <div className="obj" data-objet={o.cle}><main>
      <div className="obj-tete"><div><div className="sur">{o.sur}</div><h1>{o.nom}</h1></div>
        {onFermer && <button type="button" data-fermer onClick={onFermer}>Fermer</button>}</div>
      <p>{o.texte}</p>
      <div ref={ref} style={{ display: 'grid', gap: 10, minWidth: 0 }}><nav className="obj-nav" aria-label="Étapes"/><div className="obj-vue"/></div>
    </main></div>);
}

export function EncartObjet({ chap }) {
  const o = OBJETS.find(x => x.chap === chap), [ouvert, setOuvert] = useState(false);
  useEffect(() => {
    if (!ouvert) return undefined;
    const f = e => { if (e.key === 'Escape') setOuvert(false); }, h = document.documentElement, avant = h.style.overflow;
    h.style.overflow = 'hidden'; window.addEventListener('keydown', f);
    return () => { window.removeEventListener('keydown', f); h.style.overflow = avant; };
  }, [ouvert]);
  if (!o) return null;
  return (<>
    <div data-encart-objet style={{ marginBottom: 16 }}>
      <div className="obj-titre"><Pic n="bulb"/>À quoi ça sert ?</div>
      <button type="button" className="en-simcarte obj-carte" onClick={() => setOuvert(true)}>
        <span className="en-simcarte-img"><img className="anim" src={o.gif} alt=""/><img className="fixe" src={o.jpg} alt=""/></span>
        <span className="obj-carte-txt"><b>{o.nom}</b><span>{o.appel}</span><i>Démonter <span aria-hidden="true"><Pic n="play"/></span></i></span>
      </button>
    </div>
    {ouvert && createPortal(<div className="obj-plein" role="dialog" aria-modal="true" aria-label={o.nom}><Objet o={o} onFermer={() => setOuvert(false)}/></div>, document.body)}
  </>);
}

export function SimulationObjets() {
  let cle = null;
  try { cle = new URLSearchParams(window.location.search).get('objet'); } catch { /* adresse illisible : premier objet */ }
  return <Objet o={OBJETS.find(x => x.cle === cle) || OBJETS[0]}/>;
}
