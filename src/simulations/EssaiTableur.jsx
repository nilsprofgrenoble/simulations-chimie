// ═══════════════════════════════════════════════════════════════════════════
//  Page 400 : « Découvrir le tableur » — essai public guidé (sans compte, rien n'est enregistré).
//  Le VRAI tableur tourne sur des mesures fictives de titrage ; un ruban de 5 étapes dit quoi essayer.
//  Le compte rendu est simulé localement (contexte factice) pour que « Au compte rendu » fonctionne sans compte.
// ═══════════════════════════════════════════════════════════════════════════
import { useMemo, useState } from "react";
import { KIT } from "../commun";
import { TableurCorps } from "./Tableur";
import { CtxCompteRendu } from "./compteRenduContexte";
import { classeurEssai } from "./tableurEssai";

const ACCENT = '#0b4f94';
const ETAPES_TABLEUR = [
  ['Saisir', 'Voici des mesures de titrage (volume de soude versé, pH). Cliquez dans une cellule et changez une valeur, ou ajoutez une ligne. Chez vous, « Fichier » permet d’importer un fichier Excel, CSV ou texte (par exemple l’export d’un pH-mètre).'],
  ['Voir', 'Cliquez sur « Graphique » : la courbe apparaît à côté du tableau. Le point isolé vers 9 mL est une erreur de lecture glissée volontairement dans les données.'],
  ['Analyser', 'Les colonnes C et D calculent déjà la dérivée (pente entre deux mesures voisines) : sélectionnez C1:D27 et cliquez sur « Graphique », le pic donne le volume équivalent. L’onglet « Zone tampon », en bas, montre un graphique déjà modélisé : le point faux est écarté (croix bleue) et une droite est ajustée entre 3 et 13 mL ; essayez de faire glisser ses bornes. C’est un ajustement local, qui ne vaut que sur cette zone presque linéaire.'],
  ['Rendre', 'Cliquez sur « Au compte rendu » : le graphique (ou la zone sélectionnée du tableau) est ajouté au compte rendu de l’élève, sans quitter le tableur. Un exemple apparaît ci-dessous.'],
  ['Corriger', 'Changez maintenant une mesure dans le tableau : le graphique se met à jour, et dans un vrai compte rendu l’élève voit que la figure insérée n’est plus à jour. C’est ce que vous retrouvez à la correction.'],
];

function EtapesRuban({ etape, setEtape }) {
  const n = ETAPES_TABLEUR.length;
  return (
    <div data-essai-tableur-ruban style={{ margin: '8px 0 12px', padding: '10px 14px', background: '#f8fafc', border: `1px solid ${KIT.bord}`, borderRadius: 12 }}>
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        {ETAPES_TABLEUR.map(([nom], i) => {
          const fait = i < etape, courante = i === etape, c = courante ? ACCENT : fait ? '#15803d' : '#94a3b8';
          return (
            <li key={nom} aria-current={courante ? 'step' : undefined}>
              <button type="button" data-essai-etape={i} onClick={() => setEtape(i)} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 0, padding: '4px 2px', cursor: 'pointer', fontSize: 14, fontWeight: courante ? 800 : 600, color: c }}>
                <span aria-hidden="true" style={{ width: 22, height: 22, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: courante ? '#fff' : c, background: courante ? ACCENT : '#fff', border: `1.5px solid ${c}` }}>{fait ? '✓' : i + 1}</span>
                {nom}{i < n - 1 && <span aria-hidden="true" style={{ color: '#cbd5e1', margin: '0 2px' }}>›</span>}
              </button>
            </li>);
        })}
      </ol>
      <p data-essai-tableur-aide style={{ margin: '8px 0 0', fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 }}><b>{ETAPES_TABLEUR[etape][0]} :</b> {ETAPES_TABLEUR[etape][1]}</p>
      <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
        {etape > 0 && <button type="button" data-essai-precedent onClick={() => setEtape(etape - 1)} style={{ border: `1px solid ${KIT.bord}`, background: '#fff', borderRadius: 10, padding: '7px 14px', fontWeight: 700, cursor: 'pointer', color: KIT.txt }}>← Précédent</button>}
        {etape < n - 1 && <button type="button" data-essai-suivant onClick={() => setEtape(etape + 1)} style={{ border: 0, background: ACCENT, color: '#fff', borderRadius: 10, padding: '7px 16px', fontWeight: 800, cursor: 'pointer' }}>Étape suivante →</button>}
      </div>
    </div>);
}

// Compte rendu factice : garde en mémoire (dans la page seulement) ce que le tableur y envoie.
function useCompteRenduFactice(setEtape) {
  const [items, setItems] = useState([]);
  const valeur = useMemo(() => ({
    outil: 'tableur', sourceId: null, titre: 'Exemple', aCR: false, pret: true, lecture: false, ouvert: false, nb: items.length,
    basculer: () => {}, verifier: () => {}, copie: false,
    ajouter: ({ f, nom }) => { setItems(l => [...l, { f, nom, id: l.length + 1 }]); setEtape(e => Math.max(e, 3)); },
  }), [items.length, setEtape]);
  return [valeur, items];
}

function ApercuCompteRendu({ items }) {
  if (!items.length) return null;
  return (
    <section data-essai-compte-rendu style={{ marginTop: 14, padding: '14px 16px', background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 12 }}>
      <h3 style={{ margin: '0 0 8px', fontSize: 16, color: KIT.txt }}>Exemple de compte rendu d’élève</h3>
      {items.map(it => (
        <figure key={it.id} style={{ margin: '8px 0' }}>
          {it.f.k === 'img' && <div style={{ maxWidth: 420 }} dangerouslySetInnerHTML={{ __html: it.f.svg }}/>}
          {it.f.k === 'tab' && <table style={{ borderCollapse: 'collapse', fontSize: 13 }}><tbody>{it.f.rows.slice(0, 8).map((r, i) => <tr key={i}>{r.map((x, j) => <td key={j} style={{ border: '1px solid #cbd5e1', padding: '2px 8px' }}>{x}</td>)}</tr>)}</tbody></table>}
          <figcaption style={{ fontSize: 13, color: '#475569' }}>{it.nom}</figcaption>
        </figure>))}
      <p style={{ margin: '6px 0 0', fontSize: 13, color: '#475569' }}>Dans un vrai devoir, la figure est rangée dans la partie de votre choix et l’élève peut la mettre à jour si les données changent.</p>
    </section>);
}

export function SimulationEssaiTableur() {
  const [etat, setEtat] = useState(() => classeurEssai());
  const [etape, setEtape] = useState(0);
  const [cr, items] = useCompteRenduFactice(setEtape);
  return (
    <div data-essai-tableur style={{ maxWidth: 1200, margin: '0 auto' }}>
      <p style={{ margin: '0 0 4px', color: '#475569', fontSize: 14.5 }}>Essai libre : c’est le vrai tableur, avec des mesures fictives. Rien n’est enregistré et aucun compte n’est nécessaire.</p>
      <style>{`[data-essai-tableur] .cr-bt-volet, [data-essai-tableur] .cr-sr { display: none; } [data-essai-tableur] .cr-bt-ajouter { border: 1.5px solid #0b4f94; background: #fff; color: #0b4f94; border-radius: 10px; padding: 6px 12px; font-weight: 800; cursor: pointer; }`}</style>
      <EtapesRuban etape={etape} setEtape={setEtape}/>
      <CtxCompteRendu.Provider value={cr}><TableurCorps etat={etat} setEtat={setEtat}/></CtxCompteRendu.Provider>
      <ApercuCompteRendu items={items}/>
    </div>);
}
