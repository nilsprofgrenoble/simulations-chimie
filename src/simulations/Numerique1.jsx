import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Curseur, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./numerique1Modele";
import { Grille, ValeursPixel, Chaine, BarreDuree, CarteGris, CarteRVB, CarteChaine, CarteDebits, CarteFormats, F_TAILLE, F_DUREE, couleurPixel } from "./Numerique1Scene";

// ====================================================
// SIM 418 — « L'image numérique : coder, stocker, transmettre » (première STL, SPCL, Image : stockage et transmission d'une image numérique).
//  Parcours 1 « Coder et stocker » : image = tableau de nombres, niveaux de gris (8 bits, 256 niveaux), nombre de bits et nombre de niveaux,
//  RVB (trois nombres par pixel), taille en octets d'une image non compressée, définition et capacité mémoire, formats (BMP, PNG, JPEG).
//  Parcours 2 « Transmettre » : chaîne de transmission, débit binaire, durée de transmission, choix d'un mode de transmission, ordres de grandeur,
//  avantages et limites (câble ou sans fil).
//  Capacités visées (jamais affichées) : codage en niveaux de gris et RVB ; image = tableau de nombres ; taille en octets ; capacité mémoire et définition ;
//  deux formats ; éléments d'une chaîne de transmission ; débit binaire ; comparer des débits et prévoir des durées ; modes de transmission.
//  Pas de document Moodle pour cette partie : programme officiel seul.
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const SIM_ID = 418, CLES = ['num1-guide-p1', 'num1-guide-p2'];
declarerDefis(SIM_ID, [['taille', 'Calculer la taille d’une image'], ['duree', 'Calculer une durée de transmission']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </label>);
const Puce = ({ n, v, c = KIT.txt }) => <span style={{ display: 'inline-block', padding: '4px 10px', borderRadius: 999, background: '#f1f5f9', border: `1.5px solid ${KIT.bord}`, fontSize: 14, fontWeight: 700, color: c, margin: '0 6px 6px 0' }}>{n} : {v}</span>;
const OPT_DEF = M.DEFINITIONS.map(([l, h]) => [`${l}x${h}`, `${M.nbE(l)} × ${M.nbE(h)} pixels`]);
const OPT_MODE = M.MODES.map(m => [m.id, `${m.nom} (${M.debitTexte(m.d)})`]);

// ---------- exploration ----------
function Exploration() {
  const [r, setR] = useState({ codage: 'rvb', bits: 8, nombres: false, sel: [12, 2], def: '1920x1080', fmt: 'bmp', mode: 'wifi' });
  const set = (k, v) => setR(o => ({ ...o, [k]: v }));
  const [l, h] = r.def.split('x').map(Number);
  const bpp = r.codage === 'rvb' ? 3 * r.bits : r.codage === 'gris' ? r.bits : 1;
  const brut = M.tailleOctets(l, h, bpp), fichier = brut / M.format(r.fmt).comp, t = M.duree(fichier, M.mode(r.mode).d);
  const p = M.IMAGE[r.sel[1]][r.sel[0]];
  return (
    <div style={{ display: 'grid', gap: 10, maxWidth: 980, margin: '0 auto' }}>
      <div style={{ fontSize: 14.5, color: KIT.txt }}>Touchez un pixel pour lire ses nombres. Changez le codage et le nombre de bits : l’image et sa taille changent.</div>
      <div className="n1-ex">
        <div style={{ display: 'grid', gap: 8 }}>
          <Grille codage={r.codage} bits={r.bits} nombres={r.nombres} sel={r.sel} onSel={s => set('sel', s)} />
          <ValeursPixel p={p} codage={r.codage} bits={r.bits} />
        </div>
        <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
          <Choix nom="Codage des pixels" valeur={r.codage} onChange={v => set('codage', v)} options={[['rvb', 'couleurs RVB'], ['gris', 'niveaux de gris'], ['nb', 'noir et blanc (1 bit)']]} />
          {r.codage !== 'nb' && <Choix nom={r.codage === 'rvb' ? 'Bits par couleur' : 'Bits par pixel'} valeur={String(r.bits)} onChange={v => set('bits', Number(v))} options={[1, 2, 3, 4, 8].map(b => [String(b), `${b} bit${b > 1 ? 's' : ''} : ${M.niveaux(b)} niveaux`])} />}
          <label style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, display: 'flex', alignItems: 'center', gap: 8, minHeight: 42 }}><input type="checkbox" checked={r.nombres} onChange={ev => set('nombres', ev.target.checked)} style={{ width: 22, height: 22 }} disabled={r.codage === 'rvb'} />Afficher le tableau de nombres{r.codage === 'rvb' ? ' (gris ou noir et blanc)' : ''}</label>
          <div><Puce n="ce petit dessin" v={`${M.L} × ${M.H} pixels, ${M.tailleTexte(M.tailleOctets(M.L, M.H, bpp))}`} /></div>
        </div>
      </div>
      <div style={styleBoite}><Section titre={`Stocker puis transmettre une photo · ${M.tailleTexte(fichier)} · ${M.mode(r.mode).nom}`} ouvert onBascule={() => {}}>
        <div className="n1-trois">
          <Choix nom="Définition de la photo" valeur={r.def} onChange={v => set('def', v)} options={OPT_DEF} />
          <Choix nom="Format du fichier" valeur={r.fmt} onChange={v => set('fmt', v)} options={M.FORMATS.map(f => [f.id, f.nom])} />
          <Choix nom="Mode de transmission" valeur={r.mode} onChange={v => set('mode', v)} options={OPT_MODE} />
        </div>
        <div style={{ marginTop: 8 }}>
          <Puce n="taille non compressée" v={M.tailleTexte(brut)} /><Puce n={`fichier ${M.format(r.fmt).nom}`} v={M.tailleTexte(fichier)} c={BLEU} />
          <div style={{ fontSize: 13.5, color: KIT.txt2, margin: '0 0 8px' }}>{M.format(r.fmt).nom} : {M.format(r.fmt).info}. {M.mode(r.mode).nom} : {M.mode(r.mode).info}.</div>
          <BarreDuree t={t} max={60} titre={`Durée d’envoi par ${M.mode(r.mode).nom}`} />
        </div>
      </Section></div>
    </div>);
}

export function SimulationNumerique1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('num1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [st, setSt] = useState({ sel: [12, 2], val: 40, bits: 8, modeTx: 'bt' });
  const setS = (k, v) => setSt(o => ({ ...o, [k]: v }));
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('taille');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const okGris = st.val >= 115 && st.val <= 140;
  const VIDEO = 3e9, tVid = M.duree(VIDEO, M.mode(st.modeTx).d), okTx = tVid <= 60;
  const tFull = M.tailleOctets(1920, 1080, 24);

  const ETAPES1 = [
    { id: 'tableau', titre: 'Une image, c’est un tableau de nombres',
      texte: <>Ce petit dessin compte {M.L} pixels de large et {M.H} de haut. Sur un écran ou dans un fichier, chaque pixel est décrit par des <strong>nombres</strong>. En <strong>niveaux de gris</strong> sur 8 bits, un pixel est un nombre entier : 0 pour le noir, et une valeur maximale pour le blanc. Le tableau de nombres est affiché sur l’image.</>,
      tache: { type: 'qcm', q: 'Quel nombre code un pixel blanc en niveaux de gris sur 8 bits ?', ordreFixe: true, bonne: 2,
        options: ['0', '128', '255', '256'],
        expl: 'Sur 8 bits, on code 256 valeurs, de 0 (noir) à 255 (blanc). 128 est un gris moyen.',
        indice: 'Sur 8 bits, on peut écrire 256 valeurs différentes en comptant 0 ; le blanc est la plus grande.' } },
    { id: 'niveaux', titre: 'Bits et nombre de niveaux',
      texte: <>Un nombre codé sur <strong>n bits</strong> peut prendre 2<sup>n</sup> valeurs. Avec moins de bits, il y a moins de gris possibles : l’image se « dégrade » par paliers. Essayez les codages ci-contre.
        <div style={{ margin: '8px 0', maxWidth: 260 }}><Choix nom="Bits par pixel" valeur={String(st.bits)} onChange={v => setS('bits', Number(v))} options={[1, 2, 3, 4, 8].map(b => [String(b), `${b} bit${b > 1 ? 's' : ''}`])} /></div></>,
      tache: { type: 'num', q: 'Combien de niveaux de gris différents peut-on coder sur 4 bits ?', unite: 'niveaux', vrai: 16, tol: 0.001, affiche: v => nb(v, 0), cs: 2, carnet: 'niveaux sur 4 bits',
        calcul: () => ['2⁴ = 2 × 2 × 2 × 2 = 16 niveaux (codes de 0 à 15)'],
        pieges: [[8, 'C’est 2 × 4 : il faut 2 multiplié 4 fois par lui-même, 2⁴.', 0.001], [15, 'C’est la plus grande valeur (0 à 15) : cela fait 16 valeurs en comptant 0.', 0.001]],
        expl: '16 niveaux : l’image ne garde que 16 gris.', indice: 'Calculez 2 puissance 4.' } },
    { id: 'gris', titre: 'Modifier un pixel',
      retenirTitre: 'Les niveaux de gris', retenir: <><CarteGris /><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Image = tableau de nombres, un par pixel.</li><li>n bits : 2ⁿ niveaux ; 8 bits = 1 octet : 256 niveaux, de 0 (noir) à 255 (blanc).</li></ul></>,
      texte: <>Le pixel entouré (dans le soleil) vaut {M.gris(M.IMAGE[2][12])} en niveaux de gris sur 8 bits. Changez sa valeur pour qu’il devienne un <strong>gris moyen</strong>, à mi-chemin entre le noir et le blanc.
        <div style={{ margin: '8px 0' }}><Curseur nom="Valeur du pixel entouré" valeur={st.val} onChange={v => setS('val', v)} min={0} max={255} pas={1} unite="" decimales={0} couleur="#475569" /></div></>,
      tache: { type: 'action', ok: okGris, consigne: okGris ? `✓ ${st.val} : un gris moyen (la moitié de 255 vaut environ 128).` : 'Déplacez le curseur.', attente: okGris ? null : st.val < 115 ? 'Trop sombre : augmentez la valeur.' : 'Trop clair : diminuez la valeur.' } },
    { id: 'rvb', titre: 'Les couleurs : le codage RVB',
      texte: <>En couleurs, chaque pixel est décrit par <strong>trois nombres</strong> de 0 à 255 : l’intensité de la lumière rouge (R), verte (V) et bleue (B) de l’écran. Touchez des pixels pour lire leurs trois nombres.</>,
      tache: { type: 'qcm', q: 'De quelle couleur est un pixel codé (R ; V ; B) = (255 ; 255 ; 0) ?', ordreFixe: true, bonne: 1,
        options: ['Rouge', 'Jaune', 'Cyan', 'Blanc'],
        expl: 'Rouge et vert à fond, pas de bleu : la synthèse additive donne du jaune. (255 ; 255 ; 255) serait blanc.',
        indice: 'Quelles lumières sont allumées ? Que donne rouge + vert ?' } },
    { id: 'taille', titre: 'La taille d’une image',
      retenirTitre: 'Le codage RVB', retenir: <><CarteRVB /><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Couleur : trois nombres (R, V, B) de 0 à 255 par pixel.</li><li>24 bits = 3 octets par pixel.</li></ul></>,
      texte: <>Une photo « Full HD » mesure <strong>1 920 × 1 080 pixels</strong>, codés en RVB (3 octets par pixel). Sans compression :
        <div style={{ margin: '8px 0' }}>{F_TAILLE}</div>avec 1 Mo = 10<sup>6</sup> octets.</>,
      tache: { type: 'num', q: 'Quelle est la taille de cette image, en Mo ?', unite: 'Mo', vrai: tFull / M.MO, tol: 0.01, affiche: v => nb(v, 2), cs: 3, carnet: 'taille Full HD RVB',
        calcul: () => ['1 920 × 1 080 = 2 073 600 pixels', '× 3 octets = 6 220 800 octets = 6,22 Mo'],
        pieges: [[2.0736, 'C’est le nombre de pixels (en millions) : chaque pixel occupe 3 octets en RVB.', 0.01], [49.7664, 'C’est en mégabits : 1 octet = 8 bits, la question demande des Mo.', 0.01]],
        expl: '6,22 Mo pour une seule image non compressée.', indice: 'Multipliez largeur × hauteur × 3, puis divisez par 1 000 000.' } },
    { id: 'definition', titre: 'Définition et mémoire',
      texte: <>On passe de 1 920 × 1 080 pixels à <strong>3 840 × 2 160 pixels</strong> (« 4K »), toujours en RVB, sans compression.</>,
      tache: { type: 'qcm', q: 'Comment évolue la place occupée en mémoire ?', ordreFixe: true, bonne: 3,
        options: ['Elle double', 'Elle ne change pas', 'Elle est multipliée par 8', 'Elle est multipliée par 4'],
        expl: 'Largeur × 2 et hauteur × 2 : 4 fois plus de pixels, donc 4 fois plus d’octets (24,9 Mo). La taille est proportionnelle au nombre de pixels (la définition).',
        indice: 'Combien de pixels en plus si largeur et hauteur doublent toutes les deux ?' } },
    { id: 'formats', titre: 'Deux formats de fichier',
      texte: <>Pour stocker une photo, on compresse les données. Le format <strong>PNG</strong> compresse <strong>sans pertes</strong> (on retrouve exactement les nombres) ; le format <strong>JPEG</strong> compresse <strong>avec pertes</strong> (quelques détails perdus, fichier bien plus léger).</>,
      tache: { type: 'qcm', q: 'Pour envoyer une photo de vacances la plus légère possible, quel format choisir ?', ordreFixe: true, bonne: 0,
        options: ['JPEG : avec pertes, très léger', 'PNG : sans pertes, plus lourd', 'BMP : non compressé', 'Aucun : la taille ne change pas'],
        expl: 'JPEG divise couramment la taille d’une photo par 10 en perdant des détails peu visibles. PNG convient aux schémas, captures d’écran et logos (bords nets, transparence).',
        indice: 'Lequel accepte de perdre un peu d’information pour gagner de la place ?' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      retenirTitre: 'Taille et formats', retenir: <><CarteFormats />{F_TAILLE}<ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Taille proportionnelle à la définition (nombre de pixels).</li><li>PNG : sans pertes ; JPEG : avec pertes, plus léger.</li></ul></>,
      texte: <>Vous savez expliquer le codage en niveaux de gris et en RVB, relier bits et niveaux, calculer la taille d’une image non compressée et choisir un format. Parcours suivant : transmettre l’image.</> },
  ];

  const ETAPES2 = [
    { id: 'chaine', titre: 'La chaîne de transmission',
      texte: <>Pour envoyer une photo d’un téléphone à un ordinateur, l’information passe par une <strong>chaîne de transmission</strong>. Le <strong>canal</strong> est le milieu ou le support qui transporte le signal entre l’émetteur et le récepteur.</>,
      tache: { type: 'qcm', q: 'Lors d’un envoi par Wi-Fi, quel est le canal de transmission ?', ordreFixe: true, bonne: 2,
        options: ['Le téléphone qui envoie la photo par Wi-Fi', 'Le fichier JPEG lui-même', 'L’onde radio qui se propage dans l’air', 'L’écran qui affiche la photo'],
        expl: 'Le téléphone est l’émetteur, l’ordinateur le récepteur ; entre les deux, l’onde radio dans l’air est le canal. Avec un câble, le canal est le câble.',
        indice: 'Qu’y a-t-il entre l’émetteur et le récepteur ?' } },
    { id: 'debit', titre: 'Le débit binaire',
      texte: <>Le <strong>débit binaire</strong> D est le nombre de bits transmis par seconde (bit/s). Une photo de <strong>2,0{NB}Mo</strong> met <strong>4,0{NB}s</strong> à arriver. Rappel : 1 octet = 8 bits ; 1 Mbit/s = 10<sup>6</sup> bit/s.</>,
      tache: { type: 'num', q: 'Quel est le débit de cette transmission, en Mbit/s ?', unite: 'Mbit/s', vrai: 4, tol: 0.02, affiche: v => nb(v, 1), cs: 2, carnet: 'débit (2,0 Mo en 4,0 s)',
        calcul: () => ['2,0 Mo = 2,0 × 10⁶ × 8 = 16 × 10⁶ bits', 'D = frac(16 × 10⁶ bits|4,0 s) = 4,0 × 10⁶ bit/s = 4,0 Mbit/s'],
        pieges: [[0.5, 'Vous avez gardé les octets : 1 octet = 8 bits.', 0.02], [8, 'Divisez par la durée : 16 Mbit en 4 s.', 0.02]],
        expl: 'D = 4,0 Mbit/s.', indice: 'Convertissez la taille en bits (× 8), puis divisez par la durée.' } },
    { id: 'duree', titre: 'Prévoir une durée de transmission',
      retenirTitre: 'La chaîne de transmission', retenir: <><CarteChaine /><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Codage, émetteur, canal, récepteur, décodage.</li><li>Débit binaire D en bit/s.</li></ul></>,
      texte: <>On envoie la photo Full HD non compressée (<strong>6,22{NB}Mo</strong>) par <strong>Bluetooth</strong>, de débit utile <strong>2,0{NB}Mbit/s</strong>.
        <div style={{ margin: '8px 0' }}>{F_DUREE}</div></>,
      tache: { type: 'num', q: 'Combien de temps dure l’envoi, en secondes ?', unite: 's', vrai: M.duree(6.22e6, 2e6), tol: 0.02, affiche: v => nb(v, 1), cs: 3, carnet: 'durée Bluetooth',
        calcul: () => ['taille = 6,22 × 10⁶ × 8 = 49,8 × 10⁶ bits', 't = frac(49,8 × 10⁶|2,0 × 10⁶) = 24,9 s'],
        pieges: [[M.duree(6.22e6, 2e6) / 8, 'Le débit est en bits par seconde : convertissez d’abord la taille en bits (× 8).', 0.02], [M.duree(6.22e6, 2e6) * 1000, 'Préfixes : M = 10⁶ pour les octets comme pour les bits.', 0.02]],
        expl: 't ≈ 25 s : patient… Compressée en JPEG (environ 10 fois plus légère), elle passerait en 2 à 3 s.', indice: 'Taille en bits, divisée par le débit en bit/s.' } },
    { id: 'choisir', titre: 'Choisir un mode de transmission',
      retenirTitre: 'Débit et durée', retenir: <><CarteDebits />{F_DUREE}<ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Taille en bits (1 octet = 8 bits) ; débit en bit/s.</li><li>Préfixes : k = 10³, M = 10⁶, G = 10⁹.</li></ul></>,
      texte: <>On veut transférer une vidéo de <strong>3{NB}Go</strong> en <strong>moins d’une minute</strong>. Choisissez un mode de transmission (débits utiles typiques).
        <div style={{ margin: '8px 0', maxWidth: 320 }}><Choix nom="Mode de transmission" valeur={st.modeTx} onChange={v => setS('modeTx', v)} options={OPT_MODE.filter(o => o[0] !== 'hdmi')} /></div></>,
      tache: { type: 'action', ok: okTx, consigne: okTx ? `✓ Par ${M.mode(st.modeTx).nom} : ${M.dureeTexte(tVid)}. Il faut un débit d’au moins 400 Mbit/s.` : 'Choisissez un mode de transmission.', attente: okTx ? null : `Par ${M.mode(st.modeTx).nom} : ${M.dureeTexte(tVid)}, trop long. Il faut un débit plus élevé.` } },
    { id: 'ordre', titre: 'Des ordres de grandeur très différents',
      texte: <>Comparez les débits : Bluetooth (2{NB}Mbit/s), 4G (30{NB}Mbit/s), Wi-Fi (300{NB}Mbit/s), fibre (1{NB}Gbit/s), USB 3 (5{NB}Gbit/s).</>,
      tache: { type: 'qcm', q: 'Combien de fois la fibre (1 Gbit/s) est-elle plus rapide que le Bluetooth (2 Mbit/s) ?', ordreFixe: true, bonne: 1,
        options: ['2 fois', '500 fois', '50 fois', '2 000 fois'],
        expl: 'frac(1 × 10⁹|2 × 10⁶) = 500 : la même vidéo met 500 fois moins de temps.',
        indice: '1 Gbit/s = 1 000 Mbit/s.' } },
    { id: 'avantages', titre: 'Câble ou sans fil ?',
      texte: <>On peut relier deux appareils par un <strong>câble</strong> (USB, HDMI, fibre) ou <strong>sans fil</strong> (Bluetooth, Wi-Fi, 4G).</>,
      tache: { type: 'qcm', q: 'Quel est le principal avantage d’une liaison sans fil ?', ordreFixe: true, bonne: 3,
        options: ['Un débit toujours plus élevé', 'Aucune perturbation possible', 'Une portée illimitée', 'La mobilité, sans câble à brancher'],
        expl: 'Sans fil : on peut se déplacer, pas de câble. Mais débit souvent plus faible, portée limitée, sensibilité aux obstacles et aux interférences. Un câble est plus rapide et fiable, mais fixe.',
        indice: 'Que peut-on faire avec un téléphone en Wi-Fi qu’on ne peut pas faire avec un câble ?' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      texte: <>Vous savez identifier les éléments d’une chaîne de transmission, calculer un débit et une durée de transmission, comparer des débits et choisir un mode de transmission. En exploration, codez une image et envoyez-la ; en défi, calculez une taille et une durée.</> },
  ];
  const ETAPES = parc === 1 ? ETAPES1 : ETAPES2;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const resolu = !!((guide.reussies && guide.reussies[idx]) || (guide.reps && guide.reps[`vu${idx}`]));

  const nouveauDefi = t => setDefi(t === 'taille' ? { ...M.tirageDefiTaille(), genre: 'taille', verifie: false, corr: false } : { ...M.tirageDefiDuree(), genre: 'duree', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc === 1
    ? <button onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défis</button></span>;

  // ---------- scènes du parcours ----------
  const box = ch => <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 8 }}>{ch}</div>;
  function sceneGuide() {
    const pSel = M.IMAGE[st.sel[1]][st.sel[0]];
    if (idE === 'tableau') return box(<Grille codage="gris" bits={8} nombres />);
    if (idE === 'niveaux') return box(<Grille codage="gris" bits={st.bits} nombres={st.bits <= 4} />);
    if (idE === 'gris') return box(<><GrilleModif v={st.val} /><div style={{ textAlign: 'center' }}><span style={{ display: 'inline-block', width: 60, height: 40, borderRadius: 6, background: `rgb(${st.val},${st.val},${st.val})`, border: '2px solid #94a3b8', verticalAlign: 'middle' }} /> <strong>{st.val}</strong></div></>);
    if (idE === 'rvb') return box(<><Grille codage="rvb" bits={8} sel={st.sel} onSel={s => setS('sel', s)} /><ValeursPixel p={pSel} codage="rvb" bits={8} /></>);
    if (idE === 'taille' || idE === 'definition') return box(<><Grille codage="rvb" bits={8} /><div style={{ textAlign: 'center' }}><Puce n="ce dessin" v={`${M.L} × ${M.H} pixels × 3 octets = ${M.L * M.H * 3} octets`} /></div></>);
    if (idE === 'formats' || idE === 'bilan1') return box(<CarteFormats />);
    if (idE === 'debit' || idE === 'duree' || idE === 'chaine') return box(<Chaine canal={idE === 'chaine' && !resolu ? '?' : idE === 'duree' ? 'onde radio (Bluetooth)' : 'onde radio (Wi-Fi)'} actif={idE === 'chaine' && resolu ? 3 : null} />);
    if (idE === 'choisir') return box(<><Chaine canal={M.mode(st.modeTx).nom} actif={3} /><BarreDuree t={tVid} max={60} titre={`Vidéo de 3 Go par ${M.mode(st.modeTx).nom}`} /></>);
    return box(<div style={{ display: 'grid', gap: 8 }}>{M.MODES.filter(m => m.id !== 'hdmi').map(m => <BarreDuree key={m.id} t={M.duree(VIDEO, m.d)} max={60 * 60} titre={`3 Go par ${m.nom} (${M.debitTexte(m.d)})`} />)}</div>);
  }
  function GrilleModif({ v }) {
    return <div style={{ position: 'relative' }}><GrilleVal v={v} /></div>;
  }
  function GrilleVal({ v }) {
    const C = 36;
    return (
      <svg viewBox={`0 0 ${M.L * C} ${M.H * C}`} style={{ width: '100%', maxWidth: 520, display: 'block', margin: '0 auto', borderRadius: 6 }} role="img" aria-label={`Image en niveaux de gris ; le pixel entouré vaut ${v}.`}>
        {M.IMAGE.map((ligne, j) => ligne.map((p, i) => { const g = i === 12 && j === 2 ? v : M.gris(p); const c = couleurPixel([g, g, g], 'gris', 8); return <g key={`${i}-${j}`}><rect x={i * C} y={j * C} width={C} height={C} fill={`rgb(${c[0]},${c[0]},${c[0]})`} stroke="rgba(15,23,42,.2)" /><text x={i * C + C / 2} y={j * C + C / 2 + 5} textAnchor="middle" fontSize="16" fontWeight="600" fill={g > 140 ? '#0f172a' : 'white'}>{g}</text></g>; }))}
        <rect x={12 * C + 1.5} y={2 * C + 1.5} width={C - 3} height={C - 3} fill="none" stroke="#ea580c" strokeWidth="4" />
      </svg>);
  }

  // ---------- défis ----------
  const verifier = () => {
    if (defi.genre === 'taille') { const dq = M.diagDefiTaille(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterA(dq.ok); }
    else { const dq = M.diagDefiDuree(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterB(dq.ok); }
  };
  const maj = o => setDefi(d => ({ ...d, ...o, verifie: false, corr: false }));
  const champ = (lab, u) => <label style={{ display: 'block', fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginTop: 6 }}>{lab}
    <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.rep} onChange={ev => maj({ rep: ev.target.value })} inputMode="decimal" style={{ ...sel, width: 140 }} />{u}</span></label>;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['taille', 'Taille d’une image'], ['duree', 'Durée de transmission']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'taille' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : quelle place en mémoire ?</div>
      <div style={lbl}>Une image de <strong>{M.nbE(defi.l)} × {M.nbE(defi.h)} pixels</strong>, codée en <strong>{defi.mode === 'rvb' ? 'couleurs RVB (8 bits par couleur)' : 'niveaux de gris (8 bits)'}</strong>, non compressée. Quelle est sa taille, en Mo (1 Mo = 10<sup>6</sup> octets), à 2{NB}% près ?</div>
      {champ('Taille', 'Mo')}
      <IndiceDefi>Nombre de pixels = largeur × hauteur. Octets par pixel : 3 en RVB, 1 en gris (8 bits = 1 octet).</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : combien de temps pour l’envoyer ?</div>
      <div style={lbl}>Un fichier de <strong>{M.tailleTexte(defi.o)}</strong> est envoyé par <strong>{M.mode(defi.m).nom}</strong>, de débit utile <strong>{M.debitTexte(M.mode(defi.m).d)}</strong>. Quelle est la durée de l’envoi, en secondes, à 4{NB}% près ?</div>
      {champ('Durée', 's')}
      <IndiceDefi>{'Convertissez la taille en bits (1 octet = 8 bits) et le débit en bit/s (M = 10⁶, G = 10⁹), puis t = frac(taille en bits|débit).'}</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'taille' ? <>{M.nbE(defi.l)} × {M.nbE(defi.h)} × {defi.mode === 'rvb' ? 3 : 1} = {M.nbE(M.tailleOctets(defi.l, defi.h, M.bitsParPixel(defi.mode)))} octets = <strong>{nb(M.tailleOctets(defi.l, defi.h, M.bitsParPixel(defi.mode)) / M.MO, 2)}{NB}Mo</strong>.</>
        : <>{M.tailleTexte(defi.o)} = {M.nbE(defi.o * 8)} bits ; t = bits divisés par le débit = <strong>{String(Number(M.duree(defi.o, M.mode(defi.m).d).toPrecision(3))).replace('.', ',')}{NB}s</strong> ({M.dureeTexte(M.duree(defi.o, M.mode(defi.m).d))}).</>}
    </div>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'taille' ? <Grille codage={defi.mode} bits={8} /> : <Chaine canal={M.mode(defi.m).nom} actif={3} />);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Tailles</strong> : images non compressées, sans en-tête de fichier ; 1 octet = 8 bits ; 1 ko = 10³ octets, 1 Mo = 10⁶ octets, 1 Go = 10⁹ octets (unités du Système international ; certains logiciels utilisent 1 024).</li>
      <li><strong>Niveaux de gris</strong> : gris = 0,299 R + 0,587 V + 0,114 B (pondération usuelle) ; avec b bits, 2ᵇ niveaux répartis de 0 à 255.</li>
      <li><strong>Formats</strong> : facteurs de compression typiques pour une photo (PNG : environ 2 fois plus léger, JPEG : environ 10 fois plus léger) ; ils dépendent beaucoup de l’image et des réglages.</li>
      <li><strong>Débits</strong> : ordres de grandeur de débits utiles (réels, inférieurs aux débits annoncés) ; pour USB 3 et HDMI, débit nominal de la norme ; ils varient selon le matériel, la distance et le réseau.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>À partir de combien de bits l’image en gris ne paraît-elle plus « en paliers » ?</li>
        <li>Combien de couleurs différentes peut-on coder en RVB sur 8 bits par couleur ?</li>
        <li>Trouvez une définition et un format qui permettent d’envoyer la photo en moins d’une seconde par 4G.</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>{F_TAILLE}{F_DUREE}
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>Gris sur 8 bits : 0 (noir) à 255 (blanc) ; RVB : 3 nombres (3 octets) par pixel.</li>
          <li>PNG sans pertes ; JPEG avec pertes, plus léger.</li>
          <li>Débit en bit/s ; 1 octet = 8 bits.</li>
        </ul></div>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .n1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .n1-l1.cote { grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.3fr); }
        @media (max-width: 960px) { .n1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .n1-ex { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 820px) { .n1-ex { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
        .n1-trois { display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 700px) { .n1-trois { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>L’image numérique : coder, stocker, transmettre</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Une image est un <strong>tableau de nombres</strong> : niveaux de gris, <strong>RVB</strong>, taille en <strong>octets</strong>, formats, puis <strong>transmission</strong> et débit binaire.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Coder et stocker'], [2, '2. Transmettre']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{[g1, g2][k - 1].etape > 0 ? ` (étape ${[g1, g2][k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`n1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'taille' ? suiviA : suiviB} /></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && <div style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <Exploration />
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
