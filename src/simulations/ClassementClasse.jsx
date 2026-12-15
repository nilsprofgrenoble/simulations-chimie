import { useState, useEffect } from "react";
import { rest, useSession } from "../serveur";
import { LAMES, libelleScore, medaille, lignesDe, jourLundi, estMoiClasse } from "../classement";
import { pseudo, pseudoValide } from "../classe";
import { Pic, Emo } from "../Pictos";
import { useTitresClasse, titreDe } from "../directEleve";
import { PastilleTitre, BandeauTitres } from "./TitresDirect";

// ═══════════════════════════════════════════════════════════════════════════
//  « CLASSEMENT DE LA CLASSE » (espace élève, onglet « Ma classe ») : le même calcul que le classement public, mais visible
//  UNIQUEMENT par les élèves de la classe et leur professeur, sans établissement à indiquer (supabase/48-classement-de-classe.sql).
//  N'y figurent que les élèves qui ont choisi un pseudo ET coché « Montrer mon pseudo dans ma classe ». Ouvert par défaut ; le
//  professeur peut le fermer (Suivi professeur → Réglages). Si le script 48 n'est pas appliqué, ou classe fermée : rien ne s'affiche.
//  rafraichir : nombre qui augmente quand l'élève change son pseudo ou ses accords : relit le serveur.
// ═══════════════════════════════════════════════════════════════════════════
const MONTRER = 10;                                // lignes montrées avant « Voir tout »
const css = `
  .cc { margin-top: 22px; background: #fff; border: 1px solid #d5dfeb; border-radius: 22px; padding: 20px; text-align: left; color: #1e293b; font-size: 15px; line-height: 1.5; }
  .cc h3 { margin: 0 0 4px; font: 800 22px Outfit, Inter, sans-serif; letter-spacing: -.01em; color: #0c1a2e; }
  .cc-sous { margin: 0 0 12px; color: #3d4d63; font-size: 14.5px; }
  .cc-lames { display: flex; gap: 8px; flex-wrap: wrap; margin: 0 0 10px; }
  .cc-lame { display: inline-flex; align-items: center; gap: 6px; border: 2px solid #cbd5e1; background: #fff; color: #0f172a; border-radius: 999px; padding: 6px 13px; font: 800 14px inherit; font-family: inherit; cursor: pointer; }
  .cc-lame:hover { border-color: var(--c); }
  .cc-lame[aria-pressed="true"] { background: var(--c); border-color: var(--c); color: #fff; }
  .cc-regle { margin: 0 0 8px; font-size: 13.5px; color: #475569; }
  .cc-liste { list-style: none; margin: 0; padding: 0; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; }
  .cc-ligne { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 10px 14px; border-bottom: 1px solid #f1f5f9; }
  .cc-ligne:last-child { border-bottom: none; }
  .cc-ligne.cc-moi { background: #eff6ff; box-shadow: inset 4px 0 0 #0b4f94; }
  .cc-rang { font: 800 18px Outfit, Inter, sans-serif; color: #475569; display: flex; justify-content: center; }
  .cc-pseudo { font-weight: 800; overflow-wrap: anywhere; }
  .cc-toi { margin-left: 6px; font-size: 11.5px; background: #0b4f94; color: #fff; border-radius: 999px; padding: 2px 8px; vertical-align: 2px; }
  .cc-score { font-weight: 800; text-align: right; color: var(--c); white-space: nowrap; }
  .cc-vide { padding: 18px 14px; text-align: center; color: #475569; }
  .cc-info { margin-top: 12px; padding: 12px 16px; border-radius: 16px; background: #fffbeb; border: 1px solid #fde68a; font-size: 14px; }
  .cc-lien { border: none; background: none; padding: 0; font: inherit; font-weight: 800; color: #0b4f94; text-decoration: underline; cursor: pointer; }
  .cc button:focus-visible { outline: 3px solid #0b4f94; outline-offset: 2px; }
`;

export function ClassementClasse({ apercu = false, rafraichir = 0 }) {
  const sess = useSession();
  const classeId = sess?.profil?.classe_id;
  const [donnees, setDonnees] = useState(null);        // null : chargement, fermé ou indisponible → rien à montrer
  const [moi, setMoi] = useState(null);
  const [code, setCode] = useState('etoiles'), [tout, setTout] = useState(false);
  const titres = useTitresClasse(apercu ? null : classeId);        // laurier, lièvre, tortue du dernier direct (script 70) ; null si rien

  useEffect(() => {
    if (apercu || !classeId) return undefined;
    let vivant = true;
    (async () => {
      try {
        const d = await rest('rpc/classement_classe', { method: 'POST', corps: { c: classeId } });
        const m = await rest('pseudos?select=adj,nom,visible').catch(() => []);
        if (vivant) { setDonnees(d?.actif ? d : null); setMoi(m[0] || null); }
      } catch { if (vivant) setDonnees(null); }       // script 48 absent, classe fermée, réseau coupé : on n'affiche rien
    })();
    return () => { vivant = false; };
  }, [apercu, classeId, rafraichir]);

  if (!donnees) return null;
  const lames = LAMES.filter(l => l.code === 'etoiles' || l.code === 'semaine' || lignesDe(donnees, l.code).length > 0);
  const lame = lames.find(l => l.code === code) || lames[0];
  const lignes = lignesDe(donnees, lame.code);
  const visibles = tout ? lignes : lignes.slice(0, MONTRER);
  const reste = lignes.length - visibles.length;
  const maLigne = lignes.find(l => estMoiClasse(l, moi));
  const aAjouter = !tout && maLigne && !visibles.includes(maLigne) ? maLigne : null;       // sa propre ligne reste toujours visible
  const aPseudo = !!moi && pseudoValide(moi.adj, moi.nom);
  const lundi = jourLundi(donnees);

  return (
    <section className="cc" data-classement-classe aria-label="Classement de la classe" style={{ '--c': lame.couleur }}>
      <style>{css}</style>
      <h3><Pic n="trophy"/>Classement de ma classe</h3>
      <p className="cc-sous">Seuls les élèves de ta classe et ton professeur le voient. Y figurent ceux qui ont choisi de montrer leur pseudo dans leur classe.</p>
      <div className="cc-lames" role="group" aria-label="Choisir un classement">
        {lames.map(l => (
          <button key={l.code} type="button" className="cc-lame" style={{ '--c': l.couleur }} aria-pressed={l.code === lame.code} onClick={() => { setCode(l.code); setTout(false); }}>
            <span aria-hidden="true"><Emo e={l.icone}/></span>{l.titre}
          </button>))}
      </div>
      <BandeauTitres titres={titres} />
      <p className="cc-regle">{lame.sous}{lame.code === 'semaine' && lundi ? ` (depuis lundi ${lundi})` : ''}</p>
      {lignes.length === 0
        ? <div className="cc-vide">Personne n’est encore dans ce classement.<br />Sois le premier ou la première !</div>
        : (
          <ol className="cc-liste" aria-label={`Classement de la classe : ${lame.titre}`}>
            {[...visibles, ...(aAjouter ? [aAjouter] : [])].map(l => {
              const p = pseudo(l.adj, l.nom), m = estMoiClasse(l, moi), med = medaille(l.rang);
              return (
                <li key={`${l.adj}|${l.nom}`} className={`cc-ligne${m ? ' cc-moi' : ''}`}>
                  <span className="cc-rang" aria-label={`Rang ${l.rang}`}>{med ? <Pic n="medal" t={26} style={{ '--ia': med.couleur }}/> : l.rang}</span>
                  <span className="cc-pseudo"><span aria-hidden="true"><Emo e={p.icone}/></span>{p.texte}<PastilleTitre titre={titreDe(titres, l)}/>{m && <b className="cc-toi">toi</b>}</span>
                  <span className="cc-score">{libelleScore(lame, l.score)}</span>
                </li>);
            })}
          </ol>)}
      {reste > 0 && <p className="cc-regle" style={{ marginTop: 10 }}><button type="button" className="cc-lien" onClick={() => setTout(true)}>Voir les {reste} autre{reste > 1 ? 's' : ''}</button></p>}
      {!maLigne && (
        <div className="cc-info" data-cc-invite>
          {!aPseudo
            ? <>Tu n’y es pas encore : choisis un pseudo dans « Mon pseudo », puis coche « Montrer mon pseudo dans ma classe ».</>
            : !moi.visible
              ? <>Tu n’y es pas encore : coche « Montrer mon pseudo dans ma classe » dans « Mon pseudo ». Tu pourras la décocher quand tu veux.</>
              : <>Tu y es dès que tu as réussi un exercice : à toi de jouer !</>}
        </div>)}
    </section>);
}
