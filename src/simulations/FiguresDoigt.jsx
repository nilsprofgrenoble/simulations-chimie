/* eslint-disable react-refresh/only-export-components */
// Schémas dessinés pour « Montre du doigt » (questions : src/doigtListe.js), utilisables aussi dans une question en direct.
// Règle : montrer l'objet sans jamais désigner la réponse (elle est cherchée du doigt sur le schéma).
import { MUR, TXT, Texte, Cadre } from './figuresCommun';

const VERRE = '#4b6b88', FOND = '#f4fafe';

function PileZnCu() {
  return (
    <Cadre largeur={480} hauteur={375} titre="Pile zinc cuivre : une lame de zinc plonge dans une solution d’ions zinc, une lame de cuivre dans une solution d’ions cuivre bleue. Un pont salin relie les deux béchers, un voltmètre relie les deux lames. Ni la polarité ni les transformations ne sont indiquées.">
      <path d="M118,120 V40 H205 M275,40 H362 V120" fill="none" stroke={MUR} strokeWidth="4" />
      <circle cx="240" cy="40" r="30" fill="#fff" stroke={MUR} strokeWidth="3" /><Texte x={240} y={47} taille={21} gras>V</Texte>
      <path d="M45,190 V345 Q45,360 60,360 H176 Q191,360 191,345 V190" fill={FOND} stroke={VERRE} strokeWidth="3" /><path d="M47,225 H189 V345 Q189,358 176,358 H60 Q47,358 47,345 Z" fill="#e3eef6" />
      <path d="M289,190 V345 Q289,360 304,360 H420 Q435,360 435,345 V190" fill={FOND} stroke={VERRE} strokeWidth="3" /><path d="M291,225 H433 V345 Q433,358 420,358 H304 Q291,358 291,345 Z" fill="#8ec9f0" />
      <rect x="104" y="112" width="28" height="205" rx="3" fill="#9aa8b5" stroke="#5f6f7e" strokeWidth="2" /><rect x="348" y="112" width="28" height="205" rx="3" fill="#d08246" stroke="#93541f" strokeWidth="2" />
      <path d="M165,300 V185 Q165,158 192,158 H288 Q315,158 315,185 V300" fill="none" stroke="#c9b27a" strokeWidth="22" /><path d="M165,300 V185 Q165,158 192,158 H288 Q315,158 315,185 V300" fill="none" stroke="#f5e8c4" strokeWidth="16" />
      <Texte x={94} y={140} anchor="end" taille={19} gras>Zn</Texte><Texte x={386} y={140} anchor="start" taille={19} gras>Cu</Texte><Texte x={240} y={140} taille={17}>pont salin</Texte>
      <Texte x={56} y={346} anchor="start" taille={18} gras>Zn²⁺</Texte><Texte x={428} y={346} anchor="end" taille={18} gras>Cu²⁺</Texte>
    </Cadre>);
}

function DistillationSansThermometre() {
  return (
    <Cadre largeur={480} hauteur={345} titre="Montage de distillation simple : ballon contenant le mélange, posé sur un chauffe-ballon et surmonté d’une colonne avec une sortie latérale, réfrigérant incliné, récipient qui recueille le distillat. Le thermomètre n’est pas dessiné.">
      <g transform="translate(0,-40)">
        <rect x="70" y="352" width="120" height="24" rx="6" fill="#5b6b7a" />
        <path d="M112,72 V236 A62,62 0 1 0 148,236 V165 L374,266 L382,249 L148,146 V72 Z" fill={FOND} stroke={VERRE} strokeWidth="3" strokeLinejoin="round" />
        <path d="M71,294 H189 Q191,312 183,325 Q166,354 130,354 Q94,354 77,325 Q69,312 71,294 Z" fill="#f6c87e" />
        <path d="M199,153 L339,215 L321,256 L181,194 Z" fill="#cfe8f8" stroke={VERRE} strokeWidth="3" strokeLinejoin="round" />
        <path d="M150,148.5 L380.5,250 L374,264 L150,164 Z" fill="#fff" /><path d="M149,146 L382,249 M149,165.5 L374,266" stroke={VERRE} strokeWidth="2.5" />
        <path d="M214,160 V134 M300,246 V272" stroke={VERRE} strokeWidth="8" />
        <path d="M346,300 V350 Q346,362 358,362 H408 Q420,362 420,350 V300" fill={FOND} stroke={VERRE} strokeWidth="3" /><path d="M348,332 H418 V350 Q418,360 408,360 H358 Q348,360 348,350 Z" fill="#fdeed2" />
        <rect x="108" y="58" width="44" height="16" rx="4" fill={MUR} />
        <Texte x={222} y={124} anchor="start" taille={17}>réfrigérant</Texte><Texte x={212} y={336} anchor="start" taille={17}>mélange</Texte><path d="M208,331 H172" stroke={VERRE} strokeWidth="2" /><Texte x={472} y={345} anchor="end" taille={17}> </Texte><Texte x={383} y={380} taille={17}>distillat</Texte>
      </g>
    </Cadre>);
}

function BromoethaneHydroxyde() {
  const doublets = 'M364,66 H384 M364,117 H384 M401,82 V102 M118,193 H134 M118,241 H134 M150,208 V228';
  return (
    <Cadre largeur={480} hauteur={286} titre="Schémas de Lewis du bromoéthane, CH₃ relié à CH₂ relié à Br, et de l’ion hydroxyde HO⁻, avec leurs doublets non liants. Aucun site n’est désigné.">
      <g fontSize="38" fontWeight="700" fill={TXT} style={{ fontFamily: 'inherit' }}>
        <text x="150" y="104" textAnchor="end">H₃C</text><text x="222" y="104">CH₂</text><text x="352" y="104">Br</text><text x="58" y="231">H</text><text x="112" y="231">O</text></g>
      <path d={`M160,91 H214 M302,91 H344 M88,218 H107 ${doublets}`} stroke={TXT} strokeWidth="4" strokeLinecap="round" />
      <circle cx="164" cy="186" r="11" fill="#fff" stroke="#b91c1c" strokeWidth="2.5" /><path d="M158,186 H170" stroke="#b91c1c" strokeWidth="2.5" />
      <Texte x={52} y={274} anchor="start" taille={17}>ion hydroxyde</Texte><Texte x={250} y={30} taille={17}>bromoéthane</Texte>
    </Cadre>);
}

function ParoiProfil() {
  return (
    <Cadre largeur={480} hauteur={315} titre="Profil de la température à travers un mur de trois couches A, B et C de même épaisseur, en régime permanent. La température baisse peu dans A, beaucoup dans B, moyennement dans C.">
      <rect x="90" y="40" width="100" height="230" fill="#e7e5e4" stroke={MUR} strokeWidth="2.5" /><rect x="190" y="40" width="100" height="230" fill="#fde68a" stroke={MUR} strokeWidth="2.5" /><rect x="290" y="40" width="100" height="230" fill="#d6d3d1" stroke={MUR} strokeWidth="2.5" />
      <path d="M20,65 H90 L190,79 L290,199 L390,254 H460" fill="none" stroke="#b91c1c" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <Texte x={50} y={50} taille={17} gras>T int.</Texte><Texte x={432} y={240} taille={17} gras>T ext.</Texte>
      <Texte x={140} y={300} taille={20} gras>A</Texte><Texte x={240} y={300} taille={20} gras>B</Texte><Texte x={340} y={300} taille={20} gras>C</Texte>
      <Texte x={240} y={26} taille={16}>température dans le mur</Texte>
    </Cadre>);
}

function PieceTroisTransferts() {
  return (
    <Cadre largeur={480} hauteur={300} titre="Une pièce en hiver : la lumière du Soleil entre par la fenêtre et éclaire le sol, de l’air monte au-dessus d’un radiateur, une cuillère métallique trempe dans une tasse de thé chaud.">
      <path d="M5,275 H475" stroke={MUR} strokeWidth="4" />
      <rect x="15" y="30" width="90" height="120" fill="#dbeafe" stroke={MUR} strokeWidth="4" /><path d="M60,30 V150 M15,90 H105" stroke={MUR} strokeWidth="3" />
      <circle cx="40" cy="60" r="17" fill="#fbbf24" />
      <path d="M58,74 L150,262 M76,68 L182,262 M46,82 L118,262" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="10 6" fill="none" />
      <ellipse cx="150" cy="268" rx="44" ry="6" fill="#fde68a" />
      <g fill="#cbd5e1" stroke={MUR} strokeWidth="2.5">{[212, 230, 248, 266].map(x => <rect key={x} x={x} y="190" width="15" height="72" rx="6" />)}</g>
      <path d="M215,262 V275 M278,262 V275" stroke={MUR} strokeWidth="4" />
      {[222, 248, 274].map(x => <g key={x}><path d={`M${x},180 q-12,-22 0,-44 t0,-44 v-12`} fill="none" stroke="#ea580c" strokeWidth="3.5" strokeLinecap="round" /><path d={`M${x - 7},82 L${x},68 L${x + 7},82 Z`} fill="#ea580c" /></g>)}
      <path d="M335,220 H470 M350,220 V275 M455,220 V275" stroke={MUR} strokeWidth="5" />
      <path d="M416,192 L446,118" stroke="#94a3b8" strokeWidth="9" strokeLinecap="round" />
      <path d="M372,170 H428 L422,217 H378 Z" fill="#fff" stroke={MUR} strokeWidth="3" /><path d="M376,182 H425" stroke="#b45309" strokeWidth="5" /><path d="M373,180 q-18,2 -13,16 q4,11 17,8" fill="none" stroke={MUR} strokeWidth="3" />
    </Cadre>);
}

export const DESSINS_DOIGT = { 'doigt-paroi-profil': ParoiProfil, 'doigt-trois-transferts': PieceTroisTransferts, 'doigt-pile-zn-cu': PileZnCu, 'doigt-distillation': DistillationSansThermometre, 'doigt-bromoethane': BromoethaneHydroxyde };
