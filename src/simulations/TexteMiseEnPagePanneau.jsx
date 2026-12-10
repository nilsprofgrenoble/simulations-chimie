import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { Pic } from "../Pictos";
import { reduireImage } from "./texteImage";
import { COULEURS_MEP, LOGO_MAX, assainirMp, mpHabituelle, enregistrerMpHabituelle, MP_DEFAUT } from "../miseEnPage";
import { LOGO_SVG, infosEntete } from "../impression";

// Fenêtre « Mise en page » du traitement de texte : logo, couleur, en-tête, pied de page et numéros de page, avec un aperçu de la page.
// mp : mise en page actuelle (nettoyée) ; changer(mp) l'enregistre dans le document.
const ratioImage = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i.naturalWidth && i.naturalHeight ? i.naturalWidth / i.naturalHeight : 3); i.onerror = () => ok(3); i.src = src; });

function Apercu({ mp, titre, info }) {
  const k = COULEURS_MEP[mp.c];
  const logo = h => mp.logo === 'perso' && mp.img ? <img src={mp.img} alt="" style={{ height: h, maxWidth: h * 3.2, objectFit: 'contain' }}/>
    : mp.logo === 'paillasse' ? <span style={{ height: h, display: 'inline-flex' }} dangerouslySetInnerHTML={{ __html: LOGO_SVG.replace('class="cr-logo"', `height="${h}" width="${Math.round(h * 2.7)}"`) }}/> : null;
  const lignes = n => Array.from({ length: n }, (_, i) => <div key={i} className="mep-ligne" style={{ width: `${70 + ((i * 37) % 30)}%` }}/>);
  return <div className="mep-page" aria-label="Aperçu de la première page" role="img" data-mep-apercu>
    <div className="mep-haut" style={{ color: k.c }}>{mp.haut}</div>
    {mp.bandeau !== 'aucun' && <div className={'mep-bandeau' + (mp.bandeau === 'sobre' ? ' mep-sobre' : '')} style={mp.bandeau === 'plein' ? { background: k.fond, borderTopColor: k.c, borderBottomColor: k.a } : { borderBottomColor: k.c }}>
      {logo(22)}<div><b style={{ color: k.c }}>{mp.titreEnt || titre || 'Compte rendu'}</b><div className="mep-infos">{[...infosEntete({ ...info, mp }).map(([k, v]) => (k ? k + ' ' : '') + v), ...(mp.sDate ? ['Date'] : [])].join(' · ') || '\u00a0'}</div></div></div>}
    <div className="mep-h2" style={{ color: k.c, borderBottomColor: k.a }}>Objectif</div>{lignes(3)}
    <div className="mep-h2" style={{ color: k.c, borderBottomColor: k.a }}>Résultats</div>{lignes(4)}
    <div className="mep-pied">
      <span>{mp.logoBas && logo(14)}</span><span>{mp.bas}</span><span>{mp.num === 'xy' ? 'Page 1 sur 2' : mp.num === 'x' ? '1' : ''}</span>
    </div>
  </div>;
}

export default function TexteMiseEnPagePanneau({ mp, changer, fermer, titre, info }) {
  const fichier = useRef(null), [msg, setMsg] = useState(''), [occupe, setOccupe] = useState(false);
  const maj = x => changer(assainirMp({ ...mp, ...x }));
  const importer = async ev => {
    const f = ev.target.files && ev.target.files[0]; ev.target.value = '';
    if (!f) return;
    setOccupe(true); setMsg('');
    try { const img = await reduireImage(f, LOGO_MAX - 200, 480), r = await ratioImage(img); maj({ logo: 'perso', img, r }); }
    catch (e) { setMsg(e.message || 'Image illisible.'); } finally { setOccupe(false); }
  };
  const habituelle = mpHabituelle();
  return createPortal(<div className="mep-voile" onPointerDown={e => { if (e.target === e.currentTarget) fermer(); }}>
    <div className="mep-fenetre" role="dialog" aria-modal="true" aria-label="Mise en page" data-mise-en-page onKeyDown={e => { if (e.key === 'Escape') fermer(); }}>
      <div className="mep-tete"><b>Mise en page</b><button type="button" className="mep-x" onClick={fermer} aria-label="Fermer"><Pic n="x"/></button></div>
      <div className="mep-corps">
        <div className="mep-reglages">
          <fieldset><legend>Logo</legend>
            <label><input type="radio" name="mep-logo" checked={mp.logo === 'paillasse'} onChange={() => maj({ logo: 'paillasse' })}/> Paillasse Virtuelle</label>
            <label><input type="radio" name="mep-logo" checked={mp.logo === 'perso'} disabled={!mp.img} onChange={() => maj({ logo: 'perso' })}/> Mon logo (lycée…){mp.img && <img src={mp.img} alt="" className="mep-mini"/>}</label>
            <button type="button" className="mep-bt" onClick={() => fichier.current && fichier.current.click()} disabled={occupe} data-mep-importer><Pic n="image"/>{mp.img ? 'Changer d’image…' : 'Importer le logo du lycée…'}</button>
            <input ref={fichier} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={importer} data-mep-fichier aria-label="Choisir l’image du logo"/>
            <label><input type="radio" name="mep-logo" checked={mp.logo === 'aucun'} onChange={() => maj({ logo: 'aucun' })}/> Aucun logo</label>
          </fieldset>
          <fieldset><legend>Couleur</legend>
            <div className="mep-couleurs">{Object.entries(COULEURS_MEP).map(([c, x]) => <button key={c} type="button" className={'mep-pastille' + (mp.c === c ? ' on' : '')} style={{ background: x.c, boxShadow: `inset 0 -6px 0 ${x.a}` }} onClick={() => maj({ c })} aria-label={x.nom} aria-pressed={mp.c === c} title={x.nom} data-mep-couleur={c}/>)}</div>
          </fieldset>
          <fieldset><legend>En-tête de la première page</legend>
            {[['plein', 'Bandeau de couleur'], ['sobre', 'Sobre (un filet)'], ['aucun', 'Aucun']].map(([v, n]) => <label key={v}><input type="radio" name="mep-bandeau" checked={mp.bandeau === v} onChange={() => maj({ bandeau: v })} data-mep-bandeau={v}/> {n}</label>)}
            <label className="mep-champ">Texte en haut de chaque page <input value={mp.haut} maxLength={90} onChange={e => maj({ haut: e.target.value })} placeholder="Ex. : BTS MDC 2 · TP dosage des fluorures" data-mep-haut/></label>
          </fieldset>
          <fieldset><legend>Informations de l’en-tête</legend>
            <label className="mep-champ">Titre <input value={mp.titreEnt} maxLength={90} onChange={e => maj({ titreEnt: e.target.value })} placeholder={titre || 'Titre du document'} data-mep-titre/></label>
            <label><input type="checkbox" checked={mp.sEleve} onChange={e => maj({ sEleve: e.target.checked })} data-mep-s-eleve/> Afficher un nom</label>
            {mp.sEleve && <>
              <label className="mep-champ">Intitulé <input value={mp.etiqEleve} maxLength={40} onChange={e => maj({ etiqEleve: e.target.value })} placeholder="Élève (ou Auteur, Groupe, Nom…)" data-mep-etiq/></label>
              <label className="mep-champ">Nom <input value={mp.eleveEnt} maxLength={90} onChange={e => maj({ eleveEnt: e.target.value })} placeholder={info && info.eleve ? info.eleve + ' (automatique)' : 'À écrire (rien par défaut)'} data-mep-nom/></label>
            </>}
            <label><input type="checkbox" checked={mp.sDevoir} onChange={e => maj({ sDevoir: e.target.checked })} data-mep-s-devoir/> Afficher le devoir</label>
            {mp.sDevoir && <label className="mep-champ">Devoir <input value={mp.devoirEnt} maxLength={90} onChange={e => maj({ devoirEnt: e.target.value })} placeholder={info && info.devoir ? info.devoir + ' (automatique)' : 'Ex. : TP 3 – Dosage'} data-mep-devoir/></label>}
            <label className="mep-champ">Classe <input value={mp.classeEnt} maxLength={90} onChange={e => maj({ classeEnt: e.target.value })} placeholder="Ex. : BTS MDC 2" data-mep-classe/></label>
            <label className="mep-champ">Ligne libre <input value={mp.libre} maxLength={90} onChange={e => maj({ libre: e.target.value })} placeholder="Ex. : Groupe 2 · Binôme : …" data-mep-libre/></label>
            <label><input type="checkbox" checked={mp.sDate} onChange={e => maj({ sDate: e.target.checked })} data-mep-s-date/> Afficher la date d’impression</label>
          </fieldset>
          <fieldset><legend>Pied de page (chaque page)</legend>
            <label><input type="checkbox" checked={mp.logoBas} disabled={mp.logo === 'aucun'} onChange={e => maj({ logoBas: e.target.checked })} data-mep-logo-bas/> Logo en bas à gauche</label>
            <label className="mep-champ">Texte au centre <input value={mp.bas} maxLength={90} onChange={e => maj({ bas: e.target.value })} placeholder="Ex. : Lycée Argouges · Grenoble" data-mep-bas/></label>
            <label className="mep-champ">Numéro de page <select value={mp.num} onChange={e => maj({ num: e.target.value })} data-mep-num><option value="xy">Page 2 sur 3</option><option value="x">2</option><option value="">Aucun</option></select></label>
          </fieldset>
        </div>
        <div className="mep-droite">
          <Apercu mp={mp} titre={titre} info={info}/>
          <p className="mep-note">Le pied de page et les numéros s’impriment avec Chrome et Edge. Firefox imprime à la place ses propres numéros.</p>
        </div>
      </div>
      {msg && <div className="gr-avert" role="alert"><Pic n="warn"/>{msg}</div>}
      <div className="mep-pied-bt">
        <button type="button" className="mep-bt" onClick={() => { if (enregistrerMpHabituelle(mp)) setMsg(''); }} title="Gardée sur cet ordinateur : elle sera proposée pour vos prochains documents" data-mep-garder>En faire ma mise en page habituelle</button>
        {habituelle && <button type="button" className="mep-bt" onClick={() => changer(habituelle)} data-mep-habituelle>Reprendre ma mise en page habituelle</button>}
        <button type="button" className="mep-lien" onClick={() => changer(assainirMp(MP_DEFAUT))}>Par défaut</button>
        <span style={{ flex: 1 }}/>
        <button type="button" className="mep-ok" onClick={fermer} data-mep-fermer>Terminé</button>
      </div>
    </div>
  </div>, document.body);
}
