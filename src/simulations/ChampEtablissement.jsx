import { useId, useState, useEffect } from "react";
import { KIT } from "../commun";
import { rest } from "../serveur";
import { cleEtab, nomCourt, uaiDuNom, nomDeUai } from "./etablissements";

// Champ « Établissement » : on tape, on choisit dans l'annuaire de l'Éducation nationale (nom exact + commune ; supabase/83), ou on garde sa saisie.
// Dessous : les établissements déjà utilisés sur le site, à cliquer. onChange(texte, uai) : uai = identifiant de l'annuaire ('' si saisie libre).
// Un choix dans l'annuaire remplit un nom court, que le professeur peut retoucher sans perdre le lien. miennes : ses classes (liens déjà connus).
export function ChampEtablissement({ id, valeur, uai, onChange, connus, miennes, taille = 14, style }) {
  const liste = useId();
  const [propositions, setPropositions] = useState([]);
  const mots = cleEtab(valeur).split(' ').filter(m => m.length >= 2).slice(0, 4);
  const requete = uai ? '' : mots.join(' ');            // une fois un établissement choisi dans l'annuaire, on n'en cherche plus
  useEffect(() => {
    if (requete.length < 3) return undefined;
    let vivant = true;
    const t = setTimeout(async () => {
      try {
        const et = requete.split(' ').map(m => `recherche.like.*${encodeURIComponent(m.replace(/[*%,()]/g, ''))}*`).join(',');
        const r = await rest(`etablissements?select=uai,nom,commune,departement&and=(${et})&order=nom&limit=8`);
        if (vivant) setPropositions(Array.isArray(r) ? r : []);
      } catch { if (vivant) setPropositions([]); }          // annuaire absent (script 83 non exécuté) : on garde la saisie libre
    }, 250);
    return () => { vivant = false; clearTimeout(t); };
  }, [requete]);
  const annuaire = requete.length >= 3 ? propositions : [];
  const [relie, setRelie] = useState(null);             // l'établissement de l'annuaire auquel la saisie est reliée (nom officiel, commune)
  useEffect(() => {
    if (!uai || relie?.uai === uai) return undefined;
    let vivant = true;
    rest(`etablissements?select=uai,nom,commune&uai=eq.${encodeURIComponent(uai)}`)
      .then(r => { if (vivant && r?.[0]) setRelie(r[0]); }).catch(() => {});
    return () => { vivant = false; };
  }, [uai, relie]);
  const officiel = uai && relie?.uai === uai ? relie : null;
  // Retouche du nom : le lien reste, sauf champ vidé ou autre établissement déjà utilisé choisi dans la liste.
  const saisir = v => {
    const autre = (connus || []).some(n => n === v && cleEtab(n) !== cleEtab(valeur));
    onChange(v, autre ? uaiDuNom(miennes, v) : (v.trim() ? uai || '' : ''));
  };
  const autres = (connus || []).filter(n => cleEtab(n) !== cleEtab(valeur)).slice(0, 12);
  const bouton = { padding: '3px 10px', fontSize: 12.5, borderRadius: 999, border: `1px solid ${KIT.bord}`, background: '#fff', color: '#0b4f94', cursor: 'pointer' };
  return (
    <>
      <input id={id} value={valeur} maxLength={60} onChange={e => saisir(e.target.value)} placeholder="Nom de votre lycée" list={liste} autoComplete="off"
        style={{ padding: '7px 9px', fontSize: taille, borderRadius: 12, border: `1px solid ${KIT.bord}`, boxSizing: 'border-box', minWidth: 220, ...style }} />
      <datalist id={liste}>{(connus || []).map(n => <option key={n} value={n} />)}</datalist>
      {uai && (
        <span data-etab-localise style={{ display: 'block', marginTop: 4, fontWeight: 400, fontSize: 12.5, color: '#166534' }}>
          Relié à l’annuaire de l’Éducation nationale{officiel ? <> : <b>{officiel.nom} — {officiel.commune}</b></> : ''}. Le nom ci-dessus est celui du classement : vous pouvez le raccourcir, le lien reste.
          {' '}La carte publique des établissements affiche le nom officiel et la commune (jamais une classe ni un élève).
          {' '}<button type="button" data-etab-changer onClick={() => onChange('', '')} style={{ ...bouton, marginTop: 2 }}>Changer de lycée</button>
        </span>)}
      {annuaire.length > 0 && (
        <span data-etab-annuaire style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginTop: 6, fontWeight: 400, fontSize: 12.5, color: KIT.txt2 }}>
          Dans l’annuaire :
          {annuaire.map(e => (
            <button key={e.uai} type="button" onClick={() => { setRelie(e); onChange((nomDeUai(miennes, e.uai) || nomCourt(e.nom)).slice(0, 60), e.uai); }} style={bouton}>{e.nom} — {e.commune}</button>))}
        </span>)}
      {autres.length > 0 && !uai && (
        <span data-etab-propositions style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginTop: 6, fontWeight: 400, fontSize: 12.5, color: KIT.txt2 }}>
          Déjà utilisés sur le site :
          {autres.map(n => <button key={n} type="button" onClick={() => onChange(n, uaiDuNom(miennes, n))} style={bouton}>{n}</button>)}
        </span>)}
    </>);
}
