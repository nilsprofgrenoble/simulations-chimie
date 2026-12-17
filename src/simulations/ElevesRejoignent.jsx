// Onglet « Élèves » : accueillir des élèves qui ont déjà un compte (supabase/81).
// Le professeur n'a JAMAIS de liste d'élèves à chercher : il montre un code (2 h), l'élève le saisit chez lui, et seules les demandes reçues apparaissent ici.
import { useState, useEffect, useCallback } from "react";
import { rest } from "../serveur";
import { styleBouton, KIT } from "../commun";
import { Pic } from "../Pictos";

const echapper = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const heure = iso => { try { return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };
const boite = { background: '#f5f8fc', border: `1px solid ${KIT.bord}`, borderRadius: 16, padding: '14px 16px', margin: '0 0 14px', textAlign: 'left' };
const petit = { fontSize: 13.5, padding: '6px 12px' };

// Fiches des élèves qui viennent d'être accueillis : nouvel identifiant, mot de passe inchangé
async function imprimerFichesAccueil(classe, lignes) {
  const w = window.open('', '_blank');
  if (!w) { window.alert('Le navigateur a bloqué la fenêtre d’impression : autorisez les fenêtres surgissantes pour ce site, puis recommencez.'); return; }
  const base = window.location.origin + import.meta.env.BASE_URL;
  let qrcode = null;
  try { qrcode = (await import('qrcode-generator')).default; } catch { /* sans QR */ }
  const qr = id => { if (!qrcode) return ''; const q = qrcode(0, 'M'); q.addData(`${base}?sim=39&id=${encodeURIComponent(id)}`); q.make(); return q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }); };
  const fiches = lignes.map(l => `
    <div class="f"><div class="q">${qr(l.nouveau)}</div><div class="c"><div class="t">Simulations de chimie — ${echapper(classe)}</div>
    <div>Nouvel identifiant : <b>${echapper(l.nouveau)}</b></div><div>Mot de passe : <b>inchangé</b></div>
    <div class="s">Ton ancien identifiant (${echapper(l.ancien)}) marche encore jusqu’au 31 octobre.<br>Connecte-toi sur ${echapper(base)} puis « Se connecter ».</div></div></div>`).join('');
  w.document.write(`<!doctype html><meta charset="utf-8"><title>Nouveaux identifiants ${echapper(classe)}</title>
    <style>body{font-family:Arial,sans-serif;margin:12mm}.g{display:grid;grid-template-columns:1fr 1fr;gap:6mm}
    .f{border:1px dashed #555;padding:5mm;font-size:12pt;line-height:1.6;break-inside:avoid;display:flex;gap:4mm;align-items:center}.q{width:26mm;flex:none}.q svg{width:100%;height:auto;display:block}.c{flex:1}
    .t{font-weight:bold;font-size:10.5pt;margin-bottom:2mm;color:#333}.s{font-size:8.5pt;color:#444;margin-top:2mm;line-height:1.4}
    b{font-family:monospace;font-size:13pt}</style><div class="g">${fiches}</div>`);
  w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
}

export function ElevesRejoignent({ classe, onChange }) {
  const [ouvert, setOuvert] = useState(false);
  const [code, setCode] = useState(null);                 // { code, expire_le }
  const [demandes, setDemandes] = useState([]);
  const [accueillis, setAccueillis] = useState([]);       // [{ ancien, nouveau }] après « Accepter »
  const [occupe, setOccupe] = useState(false), [erreur, setErreur] = useState('');
  const lireDemandes = useCallback(() => rest('rpc/demandes_de_ma_classe', { method: 'POST', corps: { c: classe.id } }).then(r => setDemandes(r || [])).catch(() => setDemandes([])), [classe.id]);
  // Les demandes arrivent pendant que le professeur parle : on les relit toutes les 8 s tant que le code est affiché
  useEffect(() => {
    if (!ouvert) return undefined;
    lireDemandes();
    const t = setInterval(lireDemandes, 8000);
    return () => clearInterval(t);
  }, [ouvert, lireDemandes]);
  const agir = async f => { setErreur(''); setOccupe(true); try { await f(); } catch (e) { setErreur(e.message || 'Impossible pour le moment.'); } setOccupe(false); };
  const afficher = nouveau => agir(async () => { setCode(await rest('rpc/code_classe', { method: 'POST', corps: { c: classe.id, nouveau } })); setOuvert(true); });
  const fermer = () => agir(async () => { await rest('rpc/fermer_code_classe', { method: 'POST', corps: { c: classe.id } }); setOuvert(false); setCode(null); });
  const accepter = ids => agir(async () => {
    const r = await rest('rpc/accepter_demandes', { method: 'POST', corps: { c: classe.id, ids } });
    setAccueillis(a => [...a, ...(r || [])]); await lireDemandes(); await onChange?.();
  });
  const refuser = d => agir(async () => { await rest('rpc/refuser_demande', { method: 'POST', corps: { c: classe.id, e: d.user_id } }); await lireDemandes(); });
  return (
    <section data-eleves-rejoignent aria-label="Élèves qui ont déjà un compte" style={boite}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <b style={{ fontSize: 16 }}><Pic n="users"/>Élèves qui ont déjà un compte</b>
        {!ouvert && <button type="button" data-afficher-code onClick={() => afficher(false)} disabled={occupe} style={{ ...styleBouton(false, '#0b4f94'), ...petit }}>Afficher le code de la classe</button>}
      </div>
      {!ouvert && !accueillis.length && <p style={{ margin: '6px 0 0', fontSize: 14, color: KIT.txt2 }}>Ceux qui étaient dans une autre classe l’an dernier gardent leur compte : montrez-leur un code, ils le saisissent dans « Mon compte », et vous acceptez leur demande. Vous ne voyez que les élèves qui ont saisi le code.</p>}
      {ouvert && code && <div data-code-classe style={{ marginTop: 10 }}>
        <div style={{ fontSize: 14 }}>À projeter ou à écrire au tableau. Les élèves le saisissent dans <b>Mon compte › Rejoindre ma classe</b>.</div>
        <div style={{ fontFamily: 'monospace', fontSize: 40, fontWeight: 800, letterSpacing: 8, margin: '6px 0', color: '#0c1a2e' }}>{code.code}</div>
        <div style={{ fontSize: 13.5, color: KIT.txt2 }}>Valable jusqu’à {heure(code.expire_le)} (2 heures).</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
          <button type="button" data-nouveau-code onClick={() => afficher(true)} disabled={occupe} style={{ ...styleBouton(false, '#475569'), ...petit }}>Nouveau code</button>
          <button type="button" data-fermer-code onClick={fermer} disabled={occupe} style={{ ...styleBouton(false, '#475569'), ...petit }}>Fermer le code</button>
        </div>
      </div>}
      {ouvert && <div data-demandes style={{ marginTop: 12 }}>
        <b style={{ fontSize: 15 }}>{demandes.length === 0 ? 'Aucune demande pour le moment' : demandes.length === 1 ? '1 élève demande à rejoindre la classe' : `${demandes.length} élèves demandent à rejoindre la classe`}</b>
        {demandes.length > 0 && <>
          <ul style={{ listStyle: 'none', margin: '8px 0', padding: 0, display: 'grid', gap: 6 }}>
            {demandes.map(d => <li key={d.user_id} style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 12, padding: '6px 10px' }}>
              <b style={{ fontFamily: 'monospace', fontSize: 15 }}>{d.identifiant}</b>
              <span style={{ flex: 1 }} />
              <button type="button" data-refuser onClick={() => refuser(d)} disabled={occupe} style={{ ...styleBouton(false, '#b91c1c'), ...petit }}>Refuser</button>
            </li>)}
          </ul>
          <button type="button" data-tout-accepter onClick={() => accepter(null)} disabled={occupe} style={{ ...styleBouton(true, '#15803d'), fontSize: 15 }}><Pic n="ok"/>Tout accepter ({demandes.length})</button>
          <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 6 }}>Reconnaissez-vous ces identifiants ? Un élève que vous n’attendiez pas : refusez-le. Chacun reçoit un nouvel identifiant au nom de la classe ; son mot de passe ne change pas.</div>
        </>}
      </div>}
      {!!accueillis.length && <div data-accueillis style={{ marginTop: 12, padding: '10px 12px', background: '#e6f4f1', borderRadius: 12 }}>
        <b><Pic n="ok"/> {accueillis.length} élève{accueillis.length > 1 ? 's' : ''} accueilli{accueillis.length > 1 ? 's' : ''}</b>
        <table style={{ borderCollapse: 'collapse', fontSize: 14, margin: '6px 0' }}><tbody>
          {accueillis.map(a => <tr key={a.user_id || a.nouveau}><td style={{ padding: '2px 8px', fontFamily: 'monospace' }}>{a.ancien}</td><td>→</td><td style={{ padding: '2px 8px', fontFamily: 'monospace' }}><b>{a.nouveau}</b></td></tr>)}
        </tbody></table>
        <div style={{ fontSize: 13.5 }}>L’ancien identifiant marche encore jusqu’au 31 octobre. Le mot de passe est inchangé : vous pouvez imprimer une fiche avec le nouvel identifiant.</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
          <button type="button" data-imprimer-accueil onClick={() => imprimerFichesAccueil(classe.nom, accueillis)} style={{ ...styleBouton(false, '#0b4f94'), ...petit }}><Pic n="printer"/> Imprimer les fiches</button>
          <button type="button" onClick={() => setAccueillis([])} style={{ ...styleBouton(false, '#475569'), ...petit }}>Masquer</button>
        </div>
      </div>}
      {erreur && <p role="alert" style={{ margin: '8px 0 0', color: '#b91c1c', fontWeight: 700 }}>{erreur}</p>}
    </section>);
}
