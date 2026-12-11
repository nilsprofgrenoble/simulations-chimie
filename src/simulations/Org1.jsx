import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, lazy, Suspense } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE, Curseur } from "../commun";
import { Pic } from "../Pictos";
import * as O from "./org1Modele";
import * as C from "./chiraliteModele";
import { Cram as CramC } from "./ChiraliteSchema";
import { Developpee, SemiDev, Topo, Conformation, CarteEcritures, CarteFamilles, CarteIsomeres, CarteConformations, CarteEnantiomeres } from "./Org1Scene";
import { Chips, StyleAnim } from "./exploAnim";
const Carbone3D = lazy(() => import("./Carbone3D"));

// ====================================================
// SIM 422 — « Molécules organiques : représenter, nommer, isomères et énantiomères » (première STL, PCM, Constitution de la matière).
//  Parcours 1 « Écrire et nommer » : formules brute, développée, semi-développée, topologique ; groupes caractéristiques et familles ; nomenclature ; acide α-aminé et acide gras.
//  Parcours 2 « Isomères et conformations » : isomérie de chaîne, de position, de fonction ; conformations par rotation autour d'une liaison simple (Cram).
//  Parcours 3 « Carbone asymétrique et énantiomères » : C*, image dans un miroir, molécule chirale, énantiomères.
//  Capacités visées (jamais affichées) : parties « Formules chimiques de molécules organiques… », « Fonction chimique, nomenclature… » et
//  « Atome de carbone asymétrique, énantiomérie » du programme de PCM de 1STL (annexe 3). Pas de configuration R/S (hors programme de 1STL).
//  Cram d'un carbone et vue 3D : composants de la sim 137 (réutilisés sans modification, en mode miroir seulement).
//  Notions de la séquence 1 du Moodle PCM 1STL de Montpellier, sans ses activités, espèces ni valeurs (liste interdite : claude/suivi_voieA_1STL_PCM.md).
// ====================================================
const BLEU = '#0369a1';
const SIM_ID = 422, CLES = ['org1-guide-p1', 'org1-guide-p2', 'org1-guide-p3'];
declarerDefis(SIM_ID, [['famille', 'Quelle famille ?'], ['isomeres', 'Quelle isomérie ?']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </label>);
const MO = O.mol;
const Lettre = ({ l, children }) => <div><div style={{ textAlign: 'center', fontWeight: 800, color: KIT.txt2, fontSize: 14 }}>{l}</div>{children}</div>;
const Paire = ({ a, b, noms = true }) => <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, alignItems: 'end' }}>
  <Lettre l={noms ? `A : ${MO(a).nom}` : 'A'}><Topo m={MO(a)} max={220} /></Lettre><Lettre l={noms ? `B : ${MO(b).nom}` : 'B'}><Topo m={MO(b)} max={220} /></Lettre></div>;
const CHIR = ['lactique', 'serine', 'cysteine', 'hydroxybutanal', 'glyceraldehyde', 'aminobutanoique', 'chloropentane', 'ethanol'];
const cen = m => m.centres[0];
const affDe = m => { const c = cen(m), vs = m.g.voisins[c].map(v => C.etiquette(m, c, v.j)); while (vs.length < 4) vs.push('H'); return C.affDepuis(m, c, { A: vs[0], B: vs[1], W: vs[2], D: vs[3] }); };
const Vue3D = ({ m }) => <Suspense fallback={<div style={{ padding: 20, fontSize: 14, textAlign: 'center' }}>Chargement de la 3D…</div>}>
  <Carbone3D mol={m} c={cen(m)} aff={affDe(m)} miroir devoiler={false} nom={`Vue 3D de ${m.nom} et de son image dans un miroir, à tourner à la souris ou au doigt`} /></Suspense>;
const CramMiroir = ({ m, miroir = true, masquer = false }) => <div style={{ display: 'grid', gridTemplateColumns: miroir ? '1fr 1fr' : '1fr', gap: 6, alignItems: 'end', maxWidth: miroir ? 640 : 340, margin: '0 auto' }}>
  <div><CramC mol={m} affs={[affDe(m)]} masquerAsym={masquer} ariaLabel={`Représentation de Cram de ${m.nom}`} /><div style={{ textAlign: 'center', fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>molécule</div></div>
  {miroir && <div style={{ borderLeft: '2px dashed #0369a1' }}><CramC mol={m} affs={[affDe(m)]} miroir masquerAsym={masquer} ariaLabel={`Image de ${m.nom} dans un miroir`} /><div style={{ textAlign: 'center', fontSize: 13.5, fontWeight: 700, color: BLEU }}>image dans un miroir</div></div>}
</div>;

// ---------- exploration ----------
function Exploration() {
  const [onglet, setOnglet] = useState('ecr'), [id, setId] = useState('pentan2ol'), [surl, setSurl] = useState(false), [num, setNum] = useState(false);
  const [phi, setPhi] = useState(0), [cid, setCid] = useState('lactique'), [v3, setV3] = useState(false);
  const m = MO(id), cm = C.parId(cid), chir = C.estChirale(cm), f = O.famille(m);
  const ong = [['ecr', 'Écritures et familles'], ['conf', 'Conformations'], ['enan', 'Énantiomères']];
  return (
    <div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }} role="tablist">{ong.map(([k, l]) => <button key={k} role="tab" aria-selected={onglet === k} onClick={() => setOnglet(k)} style={stylePetitBouton(onglet === k, BLEU)}>{l}</button>)}</div>
      {onglet === 'ecr' && <div className="org1-ex">
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 10 }}>
          {!m.special || m.n < 8 ? <Developpee m={m} surligneGroupe={surl} /> : <div style={{ textAlign: 'center', fontSize: 14, color: KIT.txt2 }}>Formule développée trop longue à dessiner : voir la topologique.</div>}
          {m.n < 8 && <SemiDev m={m} surligneGroupe={surl} />}
          <Topo m={m} surligneGroupe={surl} numeros={num} max={m.n > 8 ? 480 : 360} L={m.n > 8 ? 26 : 40} />
          <Chips items={[['formule brute', O.bruteTexte(m), '#0f172a'], ['famille', m.special === 'aamine' ? 'acide α-aminé' : m.special === 'gras' ? 'acide gras' : O.FAMILLES[f].nom, BLEU]]} />
        </div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Choix nom="Molécule" valeur={id} onChange={setId} options={O.MOLS.map(x => [x.id, x.nom])} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button onClick={() => setSurl(v => !v)} aria-pressed={surl} style={stylePetitBouton(surl, '#c2410c')}>Groupe caractéristique</button>
            <button onClick={() => setNum(v => !v)} aria-pressed={num} style={stylePetitBouton(num, '#334155')}>Numéros des carbones</button>
          </div>
          <div style={{ fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>Semi-développée en ligne : <strong style={{ overflowWrap: 'anywhere' }}>{O.semiLigne(m)}</strong><br />Groupe : {O.FAMILLES[f].groupe}.</div>
        </div>
      </div>}
      {onglet === 'conf' && <div className="org1-ex">
        <div style={{ ...styleBoite, padding: 8 }}><Conformation phi={phi} /></div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Curseur nom="Rotation autour de la liaison C–C" valeur={phi} onChange={setPhi} min={0} max={360} pas={5} unite="°" decimales={0} couleur="#ea580c" />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[[0, 'éclipsée'], [60, 'décalée'], [180, 'décalée (Cl opposé à un H)']].map(([v, l]) => <button key={v} onClick={() => setPhi(v)} style={stylePetitBouton(phi === v, BLEU)}>{l}</button>)}</div>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Chloroéthane CH₃–CH₂Cl. Coin plein : vers vous ; hachures : derrière la feuille. Aucune liaison n’est rompue : c’est toujours la même molécule.</div>
        </div>
      </div>}
      {onglet === 'enan' && <div className="org1-ex">
        <div style={{ ...styleBoite, padding: 8 }}>{v3 ? <Vue3D key={cid} m={cm} /> : <CramMiroir m={cm} />}
          <Chips items={[['carbone asymétrique', chir ? 'oui (C*)' : 'non', chir ? '#c2410c' : '#15803d'], ['molécule', chir ? 'chirale' : 'non chirale', chir ? '#b91c1c' : '#15803d']]} /></div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Choix nom="Molécule" valeur={cid} onChange={setCid} options={CHIR.map(k => [k, C.parId(k).nom])} />
          <button onClick={() => setV3(v => !v)} aria-pressed={v3} style={stylePetitBouton(v3, BLEU)}>{v3 ? 'Revenir au dessin de Cram' : 'Voir en 3D (avec le miroir)'}</button>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>{chir ? 'Le carbone central porte quatre groupes différents : la molécule et son image ne sont pas superposables.' : 'Le carbone central porte deux groupes identiques : en tournant l’image, on la superpose à la molécule.'}</div>
        </div>
      </div>}
    </div>);
}

export function SimulationOrg1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('org1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE), [g3, setG3] = useEtatPersistant(CLES[2], VIDE);
  const [phi, setPhi] = useState(0), [mir, setMir] = useState(false);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('famille');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guides = [g1, g2, g3], setters = [setG1, setG2, setG3], guide = guides[parc - 1], setGuide = setters[parc - 1];
  const okDecal = O.typeConformation(phi) === 'décalée';

  const ETAPES1 = [
    { id: 'brute', titre: 'La formule brute',
      texte: <>Voici la <strong>formule développée</strong> du <strong>pentan-2-ol</strong> : toutes les liaisons et tous les atomes sont dessinés. La <strong>formule brute</strong> donne seulement le nombre d’atomes de chaque élément, en indice : C<sub>?</sub>H<sub>?</sub>O.</>,
      tache: { type: 'num', q: 'Combien d’atomes d’hydrogène compte la molécule ?', unite: 'atomes H', vrai: 12, tol: 0.001, cs: 2, affiche: v => String(Math.round(v)), carnet: 'atomes H du pentan-2-ol',
        calcul: () => ['On compte tous les H : 3 + 1 + 2 + 2 + 3 sur les carbones, plus 1 sur O', 'Total : 12 ; formule brute C₅H₁₂O'],
        pieges: [[11, 'N’oubliez pas l’atome H lié à l’oxygène.', 0.001], [10, 'Recomptez les trois H de chaque extrémité CH₃.', 0.001], [5, 'C’est le nombre de carbones.', 0.001]],
        expl: '12 atomes H : C₅H₁₂O.', indice: 'Comptez carbone par carbone, puis le H du groupe O–H.' } },
    { id: 'semi', titre: 'La formule semi-développée',
      texte: <>La <strong>formule semi-développée</strong> n’écrit pas les liaisons avec les atomes d’hydrogène : chaque carbone est noté avec ses H (CH₃, CH₂, CH).</>,
      tache: { type: 'qcm', q: 'Quelle formule semi-développée correspond à la formule développée ci-contre ?', ordreFixe: true, bonne: 1,
        options: ['CH₃–CH₂–CH(OH)–CH₂–CH₃', 'CH₃–CH(OH)–CH₂–CH₂–CH₃', 'CH₃–CH₂–CH₂–CH₂–CH₂–OH', 'CH₃–CO–CH₂–CH₂–CH₃'],
        expl: 'Le groupe OH est porté par le deuxième carbone : CH₃–CH(OH)–CH₂–CH₂–CH₃. La première proposition le place au milieu, la troisième en bout, la quatrième a un C=O.',
        indice: 'Sur quel carbone est fixé le groupe OH ?' } },
    { id: 'topo', titre: 'La formule topologique',
      retenirTitre: 'Écrire une molécule', retenir: <><CarteEcritures /><ul style={ULS}><li>Brute : le nombre d’atomes ; semi-développée : les liaisons sauf C–H.</li><li>Topologique : un sommet ou une extrémité = un carbone ; atomes autres que C écrits.</li></ul></>,
      texte: <>La <strong>formule topologique</strong> représente la chaîne carbonée par une ligne brisée : chaque <strong>sommet</strong> et chaque <strong>extrémité</strong> est un atome de carbone ; les H liés aux carbones ne sont pas écrits ; les autres atomes (O, N) sont écrits. Voici celle du 4-méthylpentan-2-ol.</>,
      tache: { type: 'num', q: 'Combien d’atomes de carbone compte cette molécule ?', unite: 'carbones', vrai: 6, tol: 0.001, cs: 1, affiche: v => String(Math.round(v)), carnet: 'carbones du 4-méthylpentan-2-ol',
        calcul: () => ['Chaîne principale : 5 carbones (sommets et extrémités du zigzag)', 'Plus 1 carbone en ramification : 6'],
        pieges: [[5, 'L’extrémité du trait de ramification est aussi un carbone.', 0.001], [3, 'Les extrémités de la ligne sont aussi des carbones.', 0.001], [7, 'L’atome O n’est pas un carbone.', 0.001]],
        expl: '6 carbones : formule brute C₆H₁₄O.', indice: 'Comptez chaque sommet et chaque extrémité de trait sans lettre.' } },
    { id: 'aldehyde', titre: 'Un groupe caractéristique',
      texte: <>Un <strong>groupe caractéristique</strong> est un groupe d’atomes qui donne à la molécule les propriétés de sa <strong>famille</strong>. Ci-contre, le butanal : son carbone 1 porte un atome O relié par une <strong>double liaison</strong> (groupe carbonyle C=O).</>,
      tache: { type: 'qcm', q: 'À quelle famille appartient le butanal ?', ordreFixe: true, bonne: 3,
        options: ['Alcool, car il contient un atome O', 'Cétone, car il a une liaison C=O', 'Acide carboxylique, un O en bout', 'Aldéhyde : C=O en bout de chaîne'],
        expl: 'Le carbonyle C=O est porté par un carbone en bout de chaîne : c’est un aldéhyde (suffixe « -al »).',
        indice: 'Où est placé le carbone qui porte le C=O ?' } },
    { id: 'cetone', titre: 'Aldéhyde ou cétone ?',
      texte: <>La butanone (molécule B) a la même formule brute que le butanal (A).</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui fait de la butanone une cétone ?', ordreFixe: true, bonne: 0,
        options: ['Son C=O est porté par un carbone interne', 'Elle contient en plus un groupe hydroxyle –OH', 'Son atome d’oxygène est placé en bout de chaîne', 'Elle a une chaîne plus courte'],
        expl: 'Dans une cétone, le carbone du groupe carbonyle est relié à deux autres carbones (suffixe « -one ») ; dans un aldéhyde, il est en bout de chaîne.',
        indice: 'Comparez la position du C=O dans les deux molécules.' } },
    { id: 'acide', titre: 'Acides et amines',
      texte: <>Ci-contre : l’acide pentanoïque (A) et la butan-1-amine (B).</>,
      tache: { type: 'qcm', q: 'Quel groupe caractéristique porte l’acide pentanoïque ?', ordreFixe: true, bonne: 2,
        options: ['Hydroxyle –OH, comme dans un alcool simple', 'Carbonyle C=O seul, comme dans un aldéhyde', 'Carboxyle –COOH (C=O et OH ensemble)', 'Amino –NH₂, comme la molécule B'],
        expl: 'Le même carbone porte =O et –OH : c’est le groupe carboxyle –COOH des acides carboxyliques. La molécule B porte un groupe amino –NH₂ : c’est une amine.',
        indice: 'Regardez les deux atomes O : sont-ils sur le même carbone ?' } },
    { id: 'nom', titre: 'Nommer une molécule',
      retenirTitre: 'Familles', retenir: <><CarteFamilles /><ul style={ULS}><li>Le groupe caractéristique donne la famille et le suffixe du nom.</li><li>Chaîne la plus longue ; on numérote pour donner au groupe le plus petit numéro.</li></ul></>,
      texte: <>Pour nommer : (1) la <strong>chaîne la plus longue</strong> contenant le groupe donne le radical (5 C : pent) ; (2) le groupe donne le <strong>suffixe</strong> (alcool : -ol) ; (3) on numérote pour donner au groupe le <strong>plus petit numéro</strong> ; (4) les ramifications sont des préfixes (méthyl). Ci-contre, la molécule de l’étape 3.</>,
      tache: { type: 'qcm', q: 'Quel est le nom de cette molécule ?', ordreFixe: true, bonne: 3,
        options: ['2-méthylpentan-4-ol', '4-méthylpentan-2-one', '2-méthylhexan-4-ol', '4-méthylpentan-2-ol'],
        expl: 'Chaîne de 5 C (pentan), OH sur le carbone 2 en numérotant depuis la gauche, extrémité la plus proche du OH (-2-ol), méthyle sur le carbone 4 : 4-méthylpentan-2-ol.',
        indice: 'Numérotez de façon que le carbone portant OH ait le plus petit numéro.' } },
    { id: 'aamine', titre: 'Acide α-aminé et acide gras',
      texte: <>Deux molécules du vivant : A, la sérine (dans les protéines) ; B, l’acide palmitique (dans les graisses). Un <strong>acide α-aminé</strong> porte un groupe –NH₂ sur le carbone voisin du groupe –COOH ; un <strong>acide gras</strong> est un acide carboxylique à longue chaîne carbonée.</>,
      tache: { type: 'qcm', q: 'Que sont A et B ?', ordreFixe: true, bonne: 1,
        options: ['A : acide gras ; B : acide α-aminé', 'A : acide α-aminé ; B : acide gras', 'A et B : deux acides α-aminés', 'A : amine ; B : alcool à longue chaîne'],
        expl: 'La sérine a –NH₂ sur le carbone voisin de –COOH : acide α-aminé. L’acide palmitique (16 C) est un acide gras.',
        indice: 'Laquelle porte un groupe –NH₂ ? Laquelle a une très longue chaîne ?' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      texte: <>Vous savez passer d’une formule développée à la formule brute, semi-développée et topologique, reconnaître les familles alcool, aldéhyde, cétone, acide carboxylique et amine, nommer une molécule simple et reconnaître un acide α-aminé et un acide gras. Parcours suivant : « 2. Isomères et conformations ».</>, tache: null },
  ];
  const ETAPES2 = [
    { id: 'iso', titre: 'Même formule brute',
      texte: <>Deux molécules qui ont la <strong>même formule brute</strong> mais des formules développées différentes sont des <strong>isomères</strong>. Ci-contre : le butanal (A) et le 2-méthylpropanal (B).</>,
      tache: { type: 'num', q: 'Combien d’atomes H compte chacune de ces deux molécules ?', unite: 'atomes H', vrai: 8, tol: 0.001, cs: 1, affiche: v => String(Math.round(v)), carnet: 'atomes H de C₄H₈O',
        calcul: () => ['Butanal : CH₃–CH₂–CH₂–CHO : 3 + 2 + 2 + 1 = 8', '2-méthylpropanal : (CH₃)₂CH–CHO : 3 + 3 + 1 + 1 = 8 ; même formule C₄H₈O'],
        pieges: [[10, 'Le carbone du groupe CHO ne porte qu’un seul H.', 0.001], [4, 'C’est le nombre de carbones.', 0.001]],
        expl: 'Toutes deux ont 8 H : C₄H₈O. Ce sont des isomères.', indice: 'Chaque carbone fait 4 liaisons : le nombre de H est 4 moins les autres liaisons.' } },
    { id: 'chaine', titre: 'Isomères de chaîne',
      texte: <>Le butanal et le 2-méthylpropanal (formule C₄H₈O, trouvée à l’étape précédente) ont le même groupe caractéristique.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui les différencie ?', ordreFixe: true, bonne: 2,
        options: ['La famille : l’un est un aldéhyde, l’autre une cétone', 'La place du groupe C=O sur une même chaîne', 'Le squelette carboné : chaîne droite ou ramifiée', 'Rien : c’est la même molécule dessinée deux fois'],
        expl: 'Même famille (aldéhyde), mais chaîne linéaire pour l’un, ramifiée pour l’autre : isomères de chaîne.',
        indice: 'Comparez les squelettes carbonés.' } },
    { id: 'fonction', titre: 'Isomères de fonction',
      texte: <>Le butanal (A) et la butanone (B) ont aussi la formule C₄H₈O.</>,
      tache: { type: 'qcm', q: 'Quel type d’isomérie les relie ?', ordreFixe: true, bonne: 0,
        options: ['De fonction : familles différentes', 'De chaîne : squelettes différents', 'De position : groupe déplacé', 'Aucun : formules brutes différentes'],
        expl: 'Un aldéhyde et une cétone : familles différentes, isomères de fonction.',
        indice: 'Les deux molécules sont-elles de la même famille ?' } },
    { id: 'position', titre: 'Isomères de position',
      texte: <>La pentan-2-one (A) et la pentan-3-one (B) : même chaîne de 5 carbones, même famille (cétone).</>,
      tache: { type: 'qcm', q: 'Quel type d’isomérie les relie ?', ordreFixe: true, bonne: 3,
        options: ['De fonction : deux familles', 'De chaîne : ramification', 'Aucun : ce sont deux cétones', 'De position : C=O déplacé'],
        expl: 'Seule la place du groupe carbonyle change (carbone 2 ou 3) : isomères de position.',
        indice: 'Qu’est-ce qui change entre A et B : la chaîne, la famille ou la place du groupe ?' } },
    { id: 'confo', titre: 'Tourner autour d’une liaison simple',
      retenirTitre: 'Isomères', retenir: <><CarteIsomeres /><ul style={ULS}><li>Isomères : même formule brute, formules développées différentes.</li><li>De chaîne, de position ou de fonction.</li></ul></>,
      texte: <>Une molécule n’est pas figée : ses groupes tournent autour des <strong>liaisons simples</strong>. Ci-contre, le chloroéthane CH₃–CH₂Cl en <strong>représentation de Cram</strong> (trait : dans le plan de la feuille ; coin plein : vers vous ; hachures : derrière). Faites tourner le carbone de droite jusqu’à une conformation <strong>décalée</strong> (les liaisons d’un carbone entre celles de l’autre).</>,
      tache: { type: 'action', ok: okDecal, consigne: okDecal ? `✓ Conformation décalée (${Math.round(phi)}°) : l’énergie est minimale.` : 'Faites tourner avec le curseur.', attente: null } },
    { id: 'stable', titre: 'La conformation la plus stable',
      texte: <>Comparez sur la courbe les énergies des conformations éclipsée (0°) et décalée (60°).</>,
      tache: { type: 'qcm', q: 'Pourquoi la conformation décalée est-elle la plus stable ?', ordreFixe: true, bonne: 1,
        options: ['Ses liaisons C–C y sont plus courtes', 'Ses groupes sont le plus éloignés possible', 'Une liaison C–H s’y rompt pour la stabiliser', 'L’atome de chlore y change de carbone'],
        expl: 'En conformation décalée, les liaisons et les groupes des deux carbones sont le plus éloignés : moins de répulsion, énergie minimale.',
        indice: 'Que se passe-t-il entre les groupes de deux carbones voisins quand ils sont face à face ?' } },
    { id: 'meme', titre: 'Conformations et isomères',
      texte: <>Le passage d’une conformation à l’autre est très rapide à température ambiante.</>,
      tache: { type: 'qcm', q: 'Deux conformations du chloroéthane sont-elles deux isomères ?', ordreFixe: true, bonne: 0,
        options: ['Non : même molécule, sans liaison rompue', 'Oui : leurs formes dans l’espace diffèrent', 'Oui : ce sont des isomères de position', 'Non : leurs formules brutes diffèrent'],
        expl: 'On passe d’une conformation à l’autre par simple rotation, sans rompre de liaison : ce sont des conformations de la même molécule, pas des isomères.',
        indice: 'Faut-il casser une liaison pour passer de l’une à l’autre ?' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Conformations', retenir: <><CarteConformations /><ul style={ULS}><li>Rotation autour d’une liaison simple : conformations de la même molécule.</li><li>Conformation décalée : groupes éloignés, la plus stable.</li></ul></>,
      texte: <>Vous savez reconnaître des isomères de chaîne, de position et de fonction, et dessiner en Cram différentes conformations d’une molécule. Parcours suivant : « 3. Carbone asymétrique et énantiomères ».</>, tache: null },
  ];
  const LAC = C.parId('lactique'), PRO = C.parId('chloropentane');
  const ETAPES3 = [
    { id: 'cstar', titre: 'Le carbone asymétrique',
      texte: <>Un <strong>carbone asymétrique</strong>, noté C*, est un carbone lié à <strong>quatre groupes d’atomes tous différents</strong>. Ci-contre, l’acide lactique (présent dans les muscles et le yaourt) en représentation de Cram.</>,
      tache: { type: 'qcm', q: 'L’acide lactique a-t-il un carbone asymétrique ?', ordreFixe: true, bonne: 1,
        options: ['Oui : celui du groupe COOH', 'Oui : le carbone central', 'Oui : celui du groupe CH₃', 'Non : il n’en a aucun'],
        expl: 'Le carbone central est lié à H, CH₃, OH et COOH, quatre groupes différents : c’est un C*. Les carbones de CH₃ (trois H) et de COOH (double liaison) n’en sont pas.',
        indice: 'Cherchez un carbone entouré de quatre groupes tous différents.' } },
    { id: 'pas', titre: 'Pas toujours un C*',
      texte: <>Le 3-chloropentane (ci-contre) : son carbone central porte H, Cl et deux groupes éthyle CH₂–CH₃.</>,
      tache: { type: 'qcm', q: 'Le carbone central du 3-chloropentane est-il asymétrique ?', ordreFixe: true, bonne: 2,
        options: ['Oui, car il porte un atome de chlore', 'Oui, car il est lié à quatre atomes', 'Non : deux de ses groupes sont identiques', 'Non, car il porte un atome d’hydrogène'],
        expl: 'Deux groupes éthyle identiques : les quatre groupes ne sont pas tous différents, le carbone n’est pas asymétrique.',
        indice: 'Les quatre groupes sont-ils tous différents ?' } },
    { id: 'miroir', titre: 'L’image dans un miroir',
      texte: <>Revenons à l’acide lactique. Affichez son <strong>image dans un miroir</strong> : le miroir inverse la gauche et la droite.</>,
      tache: { type: 'action', ok: mir, consigne: mir ? '✓ La molécule et son image : les groupes OH et COOH sont échangés de côté.' : 'Cliquez sur « Afficher l’image dans un miroir ».', attente: null } },
    { id: 'superpo', titre: 'Superposables ?',
      texte: <>Faites tourner les deux modèles en 3D pour essayer de superposer la molécule et son image (même groupe au même endroit).</>,
      tache: { type: 'qcm', q: 'La molécule et son image sont-elles superposables ?', ordreFixe: true, bonne: 3,
        options: ['Oui, après une rotation d’un demi-tour', 'Oui, ce sont deux dessins de la même molécule', 'Seulement si on casse une liaison C–H', 'Non : aucune rotation ne les superpose'],
        expl: 'Quelle que soit la rotation, deux groupes restent échangés : la molécule n’est pas superposable à son image. Elle est dite chirale (comme une main).',
        indice: 'Après chaque rotation, comparez la place de OH et de COOH.' } },
    { id: 'enantio', titre: 'Deux énantiomères',
      texte: <>Une molécule non superposable à son image dans un miroir est <strong>chirale</strong>. Une molécule à un seul C* est toujours chirale.</>,
      tache: { type: 'qcm', q: 'Comment nomme-t-on la molécule et son image dans un miroir ?', ordreFixe: true, bonne: 0,
        options: ['Deux énantiomères', 'Deux conformations', 'Deux isomères de chaîne', 'Deux isomères de fonction'],
        expl: 'Deux molécules images l’une de l’autre dans un miroir et non superposables sont des énantiomères.',
        indice: 'Ce ne sont pas des conformations : aucune rotation ne passe de l’une à l’autre.' } },
    { id: 'chirale', titre: 'Repérer une molécule chirale',
      texte: <>Voici trois molécules : l’éthanol CH₃–CH₂–OH, le 3-chloropentane CH₃–CH₂–CHCl–CH₂–CH₃ et le 2-hydroxybutanal CH₃–CH₂–CH(OH)–CHO.</>,
      tache: { type: 'qcm', q: 'Laquelle est chirale ?', ordreFixe: true, bonne: 2,
        options: ['L’éthanol, qui porte un groupe OH', 'Le 3-chloropentane, au carbone central', 'Le 2-hydroxybutanal', 'Aucune des trois molécules'],
        expl: 'Dans le 2-hydroxybutanal, le carbone 2 porte H, OH, CHO et CH₂CH₃ : un C*, donc la molécule est chirale. L’éthanol et le 3-chloropentane n’en ont pas.',
        indice: 'Cherchez un carbone lié à quatre groupes différents.' } },
    { id: 'prop', titre: 'Des propriétés différentes ?',
      retenirTitre: 'Énantiomères', retenir: <><CarteEnantiomeres /><ul style={ULS}><li>C* : quatre groupes différents ; un seul C* : molécule chirale.</li><li>Énantiomères : images dans un miroir, non superposables.</li></ul></>,
      texte: <>Deux énantiomères ont la même formule développée : seule leur disposition dans l’espace diffère.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire de leurs propriétés ?', ordreFixe: true, bonne: 1,
        options: ['Tout est différent, même la température de fusion', 'Fusion et solubilité identiques, biologie parfois différente', 'Tout est identique, y compris dans le vivant', 'Ils n’existent jamais tous les deux dans la nature'],
        expl: 'Températures de changement d’état, solubilité… sont identiques ; mais les molécules du vivant, elles-mêmes chirales, les distinguent : odeurs, goûts ou effets de médicaments peuvent différer.',
        indice: 'Une main droite et une main gauche ont la même masse ; entrent-elles dans le même gant ?' } },
    { id: 'bilan3', titre: 'Le bilan du parcours 3',
      texte: <>Vous savez repérer un carbone asymétrique, dessiner en Cram une molécule et son image dans un miroir, reconnaître une molécule chirale et deux énantiomères. En exploration, comparez les écritures, les conformations et les énantiomères de nombreuses molécules ; en défi, trouvez une famille ou une relation d’isomérie.</>, tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2, ETAPES3][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(d => ({ ...O.tirageDefi(t, Math.random, d ? (d.id || [d.a, d.b].join()) : null), verifie: false, corr: false }));
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc < 3
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défis</button></span>;

  // ---------- scènes du parcours ----------
  const b = ch => <div style={{ ...styleBoite, padding: 6 }}>{ch}</div>;
  function sceneGuide() {
    if (parc === 1) {
      if (idE === 'brute' || idE === 'semi') return b(<Developpee m={MO('pentan2ol')} aria="Formule développée du pentan-2-ol : cinq carbones en chaîne, le deuxième porte un groupe O–H, tous les atomes H dessinés." />);
      if (idE === 'topo' || idE === 'nom') return b(<Topo m={MO('mpentan2ol')} aria="Formule topologique : chaîne en zigzag de cinq sommets, un trait de ramification sur le quatrième, OH sur le deuxième." />);
      if (idE === 'aldehyde') return b(<><SemiDev m={MO('butanal')} /><Topo m={MO('butanal')} max={260} /></>);
      if (idE === 'cetone') return b(<Paire a="butanal" b="butanone" />);
      if (idE === 'acide') return b(<Paire a="pentanoique" b="butan1amine" />);
      if (idE === 'aamine') return b(<div style={{ display: 'grid', gap: 8 }}><Lettre l="A : sérine"><Topo m={MO('serine')} max={260} /></Lettre><Lettre l="B : acide palmitique"><Topo m={MO('palmitique')} L={24} max={480} /></Lettre></div>);
      return b(<><Developpee m={MO('pentan2ol')} surligneGroupe /><Topo m={MO('pentan2ol')} surligneGroupe max={260} /></>);
    }
    if (parc === 2) {
      if (idE === 'iso' || idE === 'chaine') return b(<Paire a="butanal" b="mpropanal" />);
      if (idE === 'fonction') return b(<Paire a="butanal" b="butanone" />);
      if (idE === 'position') return b(<Paire a="pentan2one" b="pentan3one" />);
      return b(<><Conformation phi={phi} /><div style={{ maxWidth: 420, margin: '0 auto' }}><Curseur nom="Rotation autour de la liaison C–C" valeur={phi} onChange={setPhi} min={0} max={360} pas={5} unite="°" decimales={0} couleur="#ea580c" /></div></>);
    }
    if (idE === 'cstar') return b(<CramMiroir m={LAC} miroir={false} masquer />);
    if (idE === 'pas') return b(<CramMiroir m={PRO} miroir={false} masquer />);
    if (idE === 'miroir') return b(<><CramMiroir m={LAC} miroir={mir} /><div style={{ textAlign: 'center', margin: 6 }}><button onClick={() => setMir(v => !v)} aria-pressed={mir} style={stylePetitBouton(mir, BLEU)}>{mir ? 'Masquer l’image' : 'Afficher l’image dans un miroir'}</button></div></>);
    if (idE === 'superpo' || idE === 'enantio') return b(<Vue3D m={LAC} />);
    if (idE === 'chirale') return b(<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 6 }}>{['ethanol', 'chloropentane', 'hydroxybutanal'].map(k => <CramMiroir key={k} m={C.parId(k)} miroir={false} masquer />)}</div>);
    return b(<CramMiroir m={LAC} />);
  }

  // ---------- défis ----------
  const verifier = () => { const dq = O.diagDefi(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); (defi.genre === 'famille' ? noterA : noterB)(dq.ok); };
  const sceneDefi = defi && (defi.genre === 'famille' ? <Topo m={MO(defi.id)} aria="Formule topologique de la molécule du défi." /> : <Paire a={defi.a} b={defi.b} noms={false} />);
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['famille', 'Quelle famille ?'], ['isomeres', 'Quelle isomérie ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />{defi.genre === 'famille' ? 'Défi : à quelle famille appartient cette molécule ?' : 'Défi : quelle relation entre A et B ?'}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>{defi.genre === 'famille' ? 'Formule topologique de la molécule (les noms sont cachés).' : 'Deux formules topologiques A et B : sont-elles isomères, et de quel type ?'}</div>
    <div className="org1-defi-tel" style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>
    <Choix nom="Votre réponse" valeur={defi.rep} onChange={v => setDefi(d => ({ ...d, rep: v, verifie: false, corr: false }))} options={[['', 'choisir…'], ...(defi.genre === 'famille' ? Object.entries(O.FAMILLES).map(([k, f]) => [k, f.nom]) : [['chaîne', 'isomères de chaîne'], ['position', 'isomères de position'], ['fonction', 'isomères de fonction'], ['non isomères', 'pas isomères']])]} />
    <IndiceDefi>{defi.genre === 'famille' ? 'Repérez les atomes O et N : –OH seul (alcool), C=O en bout (aldéhyde) ou dans la chaîne (cétone), C=O et OH sur le même carbone (acide), –NH₂ (amine).' : 'Comparez d’abord les formules brutes (comptez C, H, O, N). Si elles sont égales : même famille ? même squelette ? même place du groupe ?'}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'famille' ? <>{MO(defi.id).nom} ({O.bruteTexte(MO(defi.id))}) : {O.FAMILLES[O.famille(MO(defi.id))].nom}.</>
        : <>A : {MO(defi.a).nom} ({O.bruteTexte(MO(defi.a))}) ; B : {MO(defi.b).nom} ({O.bruteTexte(MO(defi.b))}) : {O.bonneDefi(defi) === 'non isomères' ? 'formules brutes différentes, pas isomères' : `isomères de ${O.bonneDefi(defi)}`}.</>}
    </div>}
  </div>);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Formules</strong> : molécules non cycliques ; chaque carbone forme 4 liaisons, l’oxygène 2, l’azote 3. Les formules développées sont dessinées à plat : elles ne montrent pas la forme réelle dans l’espace.</li>
      <li><strong>Noms</strong> : règles de nomenclature du programme (chaîne la plus longue portant le groupe, plus petits numéros) ; les noms d’usage (sérine, acide palmitique, acide lactique) sont précisés entre parenthèses.</li>
      <li><strong>Conformations</strong> : la courbe d’énergie est qualitative (minimum pour la conformation décalée, maximum pour l’éclipsée) ; ses valeurs ne sont pas données.</li>
      <li><strong>Énantiomères</strong> : on n’étudie qu’un seul carbone asymétrique ; la nomenclature R/S n’est pas au programme de première STL.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Trouvez toutes les paires d’isomères de la liste (comparez les formules brutes).</li>
        <li>Pourquoi l’acide 3-méthylbutanoïque et l’acide pentanoïque sont-ils isomères ?</li>
        <li>Conformations : combien de conformations décalées en un tour complet ?</li>
        <li>Énantiomères : quelles molécules de la liste ne sont pas chirales, et pourquoi ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Formules brute, développée, semi-développée, topologique.</li>
        <li>Alcool –OH, aldéhyde –CHO, cétone C=O interne, acide –COOH, amine –NH₂.</li>
        <li>Isomères de chaîne, de position, de fonction ; conformations par rotation (décalée la plus stable).</li>
        <li>C* : quatre groupes différents ; énantiomères : images non superposables.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim />
      <style>{`
        .org1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .org1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .org1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .org1-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .org1-ex { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
        .org1-defi-tel { display: none; } @media (max-width: 900px) { .org1-defi-tel { display: block; margin-bottom: 8px; } .org1-defi-pc { display: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Molécules organiques : représenter, nommer, isomères et énantiomères</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Écrire une molécule de quatre façons, reconnaître sa <strong>famille</strong> et la <strong>nommer</strong> ; comparer des <strong>isomères</strong> et des <strong>conformations</strong> ; repérer un <strong>carbone asymétrique</strong> et deux <strong>énantiomères</strong>.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Écrire et nommer'], [2, '2. Isomères et conformations'], [3, '3. Carbone asymétrique et énantiomères']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{guides[k - 1].etape > 0 ? ` (étape ${guides[k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`org1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={3} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'famille' ? suiviA : suiviB} /></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && <div className="org1-defi-pc" style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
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
