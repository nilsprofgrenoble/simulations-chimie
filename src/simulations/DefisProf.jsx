// ═══════════════════════════════════════════════════════════════════════════
//  DÉFIS DES ENSEIGNANTS (suivi professeur) :
//   • CarteDefis : une petite carte discrète « Prochain défi » avec sa marche à suivre (masquable, mémorisé sur l'appareil) ;
//   • MonParcours : la liste complète des six paliers et des défis (menu « Mon compte et outils ») ;
//   • RubanPalier : bandeau unique, à la première visite après un changement de palier (comme chez les élèves).
//  Logique : ../defisProfModele.js ; lecture et événements : ../defisProfServeur.js.
// ═══════════════════════════════════════════════════════════════════════════
import { useState, useEffect } from "react";
import { KIT, styleBouton } from "../commun";
import { PALIERS, DEFIS, BONUS_NOBEL, BONUS_CADRE, etoilesProf, palierProf, prochainDefi, avanceeProf, defisDuPalier, ESSAI_DEFI } from "../defisProfModele";
import { imagePalierProf } from "../imagesPaliersProf";
import { noterEvenement } from "../defisProfServeur";

const ACCENT = '#0b4f94', GRIS = '#475569', VERT = '#15803d';
const lire = cle => { try { return window.localStorage.getItem(cle); } catch { return null; } };
const ecrire = (cle, v) => { try { if (v === null) window.localStorage.removeItem(cle); else window.localStorage.setItem(cle, v); } catch { /* sans mémorisation : l'élément reste affiché */ } };

// Enregistre une action de l'enseignant au montage (une seule fois par appareil) : rend rien
export function NoterEvenement({ action }) {
  useEffect(() => { noterEvenement(action); }, [action]);
  return null;
}

function Aquarelle({ n, taille, bonus = 0 }) {
  const src = imagePalierProf(n);
  if (!src) return null;
  const dore = bonus >= BONUS_CADRE;
  const img = <img src={src} alt="" width={taille} height={taille} style={{ display: 'block', mixBlendMode: 'multiply' }} />;
  // Bonus élèves : cadre doré (récompense discrète, jamais nécessaire pour progresser)
  return dore
    ? <span data-cadre-dore title="Vos élèves sont engagés : cadre doré" style={{ flex: 'none', display: 'block', borderRadius: '50%', padding: 3, background: 'conic-gradient(#f5c542, #fff3c4, #e0a210, #fff3c4, #f5c542)', boxShadow: '0 0 0 1px #e0a21088' }}><span style={{ display: 'block', borderRadius: '50%', background: '#fff', overflow: 'hidden' }}>{img}</span></span>
    : <span style={{ flex: 'none', display: 'block' }}>{img}</span>;
}

export function CarteDefis({ defis, onParcours, naviguer }) {
  const [masquee, setMasquee] = useState(() => lire('defis-carte-masquee') === '1');
  const { faits, bonus } = defis, suivant = prochainDefi(faits);
  if (masquee || !suivant) return null;
  const n = palierProf(faits, bonus), palier = PALIERS[n - 1], av = avanceeProf(faits, bonus);
  return (
    <section data-carte-defis aria-label="Prochain défi" style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap', margin: '0 0 12px', padding: '12px 16px', background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 14 }}>
      <Aquarelle n={n} taille={150} bonus={bonus} />
      <div style={{ flex: '1 1 280px', minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase', color: GRIS }}>Mon parcours · {palier.nom}</div>
        <div style={{ fontSize: 15.5, fontWeight: 800, color: KIT.txt, margin: '2px 0' }}>Prochain défi : {suivant.titre}</div>
        <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.5 }}><b>Marche à suivre :</b> {suivant.aide}</div>
        {av.suivant && !av.parBonus && <div style={{ fontSize: 12.5, color: GRIS, marginTop: 4 }}>★ {av.fait} · encore {av.manque} pour « {av.suivant.nom} »</div>}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {naviguer && ESSAI_DEFI[suivant.cle] && <div style={{ display: 'grid', gap: 5, justifyItems: 'start', maxWidth: 230 }}>
          <button type="button" data-defi-essai onClick={() => naviguer(ESSAI_DEFI[suivant.cle])} style={styleBouton(true, ACCENT)}>Voir comment ça marche</button>
          <span style={{ fontSize: 12.5, color: GRIS, lineHeight: 1.4 }}>C’est un essai : rien n’est enregistré. Le défi se coche quand vous le faites dans votre classe.</span>
        </div>}
        <button type="button" data-defi-parcours onClick={onParcours} style={styleBouton(false, ACCENT)}>Tous les défis</button>
        <button type="button" data-defi-masquer onClick={() => { ecrire('defis-carte-masquee', '1'); setMasquee(true); }} style={{ background: 'none', border: 0, padding: '4px 2px', color: GRIS, fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }}>Masquer</button>
      </div>
    </section>);
}

export function MonParcours({ defis, onFermer, naviguer }) {
  const { faits, bonus } = defis, f = new Set(faits), n = palierProf(faits, bonus), av = avanceeProf(faits, bonus);
  return (
    <section data-mon-parcours aria-label="Mon parcours" style={{ margin: '0 0 14px', padding: '14px 18px', background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 16 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Aquarelle n={n} taille={180} bonus={bonus} />
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase', color: GRIS }}>Mon parcours</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: KIT.txt }}>{PALIERS[n - 1].nom}</div>
            <div style={{ fontSize: 13.5, color: GRIS }}>★ {etoilesProf(faits)} sur {DEFIS.length}{av.suivant && !av.parBonus ? ` · encore ${av.manque} pour « ${av.suivant.nom} »` : ''}</div>
          </div>
        </div>
        <button type="button" data-fermer-parcours onClick={onFermer} style={styleBouton(false, GRIS)}>Fermer</button>
      </div>
      <p style={{ margin: '10px 0 4px', fontSize: 13.5, color: GRIS }}>Chaque défi réussi rapporte une étoile. Ils se cochent tout seuls ; vous les faites dans l’ordre que vous voulez.</p>
      {PALIERS.map(p => {
        const liste = defisDuPalier(p.n), atteint = n >= p.n, franchi = n > p.n, ici = n === p.n;
        return (
          <div key={p.n} data-palier={p.n} style={{ marginTop: 16, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div style={{ flex: 'none', opacity: atteint ? 1 : 0.4, filter: atteint ? 'none' : 'grayscale(.6)' }}><Aquarelle n={p.n} taille={80} bonus={p.n === n ? bonus : 0} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
              <b style={{ fontSize: 16, color: franchi ? VERT : ici ? ACCENT : KIT.txt }}>{franchi ? '✓ ' : ''}{p.nom}</b>
              {ici && <span style={{ fontSize: 12, fontWeight: 800, color: '#fff', background: ACCENT, borderRadius: 10, padding: '1px 8px' }}>Vous êtes ici</span>}
              <span style={{ fontSize: 13, color: GRIS }}>{p.devise}{p.seuil ? ` · dès ${p.seuil} étoiles` : ''}</span>
            </div>
            {p.n === 6 && <p style={{ margin: '2px 0 4px', fontSize: 13.5, color: GRIS }}>Il se débloque quand vous avez atteint le palier 5 <b>et</b> que vos élèves sont engagés : <b>{bonus}</b> point{bonus > 1 ? 's' : ''} sur {BONUS_NOBEL} (1 point par élève actif ce mois-ci qui apparaît par son pseudo dans le classement de sa classe, 40 au plus par classe). Dès {BONUS_CADRE} points, votre illustration reçoit un cadre doré.</p>}
            <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: 0, display: 'grid', gap: 4 }}>
              {liste.map(d => (
                <li key={d.cle} data-defi={d.cle} data-fait={f.has(d.cle) ? '1' : '0'} style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap', fontSize: 14.5, color: f.has(d.cle) ? GRIS : KIT.txt }}>
                  <span aria-hidden="true" style={{ width: 18, color: f.has(d.cle) ? VERT : '#94a3b8', fontWeight: 800 }}>{f.has(d.cle) ? '✓' : '○'}</span>
                  <span style={{ flex: '1 1 150px', minWidth: 0 }}><b style={{ fontWeight: f.has(d.cle) ? 600 : 700 }}>{d.titre}</b>{!f.has(d.cle) && <span style={{ display: 'block', fontSize: 13.5, color: GRIS }}>{d.aide}</span>}</span>
                  {!f.has(d.cle) && naviguer && ESSAI_DEFI[d.cle] && <button type="button" data-defi-essai-liste={d.cle} onClick={() => naviguer(ESSAI_DEFI[d.cle])} style={{ background: 'none', border: 0, padding: 0, color: ACCENT, fontSize: 13.5, fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}>Voir comment ça marche</button>}
                </li>))}
            </ul>
            </div>
          </div>);
      })}
    </section>);
}

export function RubanPalier({ defis }) {
  const n = palierProf(defis.faits, defis.bonus);
  // première visite : on note le palier actuel sans rien annoncer (les enseignants actuels ne sont pas noyés de bandeaux)
  const [vu, setVu] = useState(() => {
    const v = Number(lire('defis-palier-vu'));
    if (Number.isInteger(v) && v > 0) return v;
    ecrire('defis-palier-vu', String(n)); return n;
  });
  if (n <= vu) return null;
  return (
    <div data-ruban-palier-prof role="status" style={{ display: 'flex', gap: 14, alignItems: 'center', margin: '0 0 12px', padding: '8px 16px', background: '#fff3dc', border: '1px solid #f3d27a', borderRadius: 14, color: '#5a3a00', fontSize: 15 }}>
      <Aquarelle n={n} taille={140} bonus={defis.bonus} />
      <span style={{ flex: 1 }}>Nouveau palier : vous êtes maintenant <b>{PALIERS[n - 1].nom}</b> !</span>
      <button type="button" onClick={() => { ecrire('defis-palier-vu', String(n)); setVu(n); }} style={styleBouton(false, '#5a3a00')}>Super</button>
    </div>);
}
