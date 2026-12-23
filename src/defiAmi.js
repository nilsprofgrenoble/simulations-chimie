// « Défier un ami » : après un défi réussi, l'élève envoie le même défi par le partage de son téléphone. L'image et le lien ne portent
// que la simulation et le nombre d'étoiles (ni nom, ni pseudo, ni classe, ni lycée). Compteurs anonymes : supabase/85-compteur-defi-ami.sql.
import { rpcPublic } from './serveur';

export const adresseDefi = (sim, etoiles) => `${window.location.origin}${import.meta.env.BASE_URL}?sim=${sim}&ami=${etoiles}`;
export const adresseProfs = () => `${window.location.origin}${import.meta.env.BASE_URL}?sim=105`;
// { sim, etoiles } si la page a été ouverte par le lien d'un ami
export function amiDeLAdresse() {
  try {
    const n = Number(new URLSearchParams(window.location.search).get('ami'));
    return [1, 2, 3].includes(n) ? n : null;
  } catch { return null; }
}
// sans bruit : un compteur qui échoue ne doit rien changer pour l'élève
export const compterDefi = (evenement, sim) => { rpcPublic('compter_defi', { p_evenement: evenement, p_sim: sim }).catch(() => {}); };

export function imageDefi(titre, etoiles) {
  return new Promise(resolve => {
    try {
      const c = document.createElement('canvas'); c.width = 1080; c.height = 1080;
      const x = c.getContext('2d'), F = 'Outfit, Nunito, system-ui, sans-serif';
      const fond = x.createLinearGradient(0, 0, 400, 1080); fond.addColorStop(0, '#0b4f94'); fond.addColorStop(1, '#08365f');
      x.fillStyle = fond; x.fillRect(0, 0, 1080, 1080); x.textAlign = 'center';
      x.fillStyle = '#cfe0f3'; x.font = `800 40px ${F}`; x.fillText('PAILLASSE VIRTUELLE', 540, 170);
      x.fillStyle = '#fff'; x.font = `800 82px ${F}`; x.fillText('Je te défie en', 540, 330); x.fillText('physique-chimie', 540, 430);
      x.font = `150px ${F}`;
      [1, 2, 3].forEach(k => { x.fillStyle = k <= etoiles ? '#f5a31a' : 'rgba(255,255,255,.22)'; x.fillText('★', 540 + (k - 2) * 170, 650); });
      // titre de la simulation, sur deux lignes au plus
      x.fillStyle = '#fff'; x.font = `800 58px ${F}`;
      const lignes = [''];
      for (const mot of String(titre).split(' ')) {
        const essai = `${lignes[lignes.length - 1]} ${mot}`.trim();
        if (x.measureText(essai).width > 940 && lignes[lignes.length - 1]) lignes.push(mot); else lignes[lignes.length - 1] = essai;
      }
      lignes.slice(0, 2).forEach((l, i) => x.fillText(i === 1 && lignes.length > 2 ? `${l}…` : l, 540, 790 + i * 74));
      x.fillStyle = '#cfe0f3'; x.font = `600 40px ${F}`; x.fillText('Fais aussi bien que moi', 540, 980);
      c.toBlob(b => resolve(b ? new File([b], 'defi-paillasse.png', { type: 'image/png' }) : null), 'image/png');
    } catch { resolve(null); }
  });
}

// Partage du téléphone (avec l'image si possible), sinon copie du lien. Renvoie 'partage', 'copie' ou '' (abandon).
export async function partager({ texte, url, image }) {
  const donnees = { text: `${texte} ${url}` };
  try {
    if (navigator.share) {
      await navigator.share(image && navigator.canShare?.({ files: [image] }) ? { ...donnees, files: [image] } : { text: texte, url });
      return 'partage';
    }
    await navigator.clipboard.writeText(donnees.text);
    return 'copie';
  } catch (e) {
    if (e?.name === 'AbortError') return '';
    try { await navigator.clipboard.writeText(donnees.text); return 'copie'; } catch { window.prompt('Copie ce lien :', url); return ''; }
  }
}
