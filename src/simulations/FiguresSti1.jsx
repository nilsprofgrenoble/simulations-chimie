// Schémas des questions en direct de 1STI2D : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, Texte, Fleche, Cadre, ligne, cartes, transfo } from './figuresBriques';

const fil = { fill: 'none', stroke: MUR, strokeWidth: 3 };
const boite = (x, y, w, t) => <g><rect x={x} y={y} width={w} height="36" rx="6" fill={EAU} stroke={MUR} strokeWidth="2.5" /><Texte x={x + w / 2} y={y + 25} taille={18} gras>{t}</Texte></g>;

export const DESSINS_STI1 = {
  'sa-s1e-forme': ligne('Quelle forme d’énergie possède une voiture qui roule ? voiture en mouvement', 'voiture en mouvement', undefined, 24),
  'sa-s1e-source': ligne('Laquelle est une source d’énergie, et non une forme ? source ou forme ?', 'source ou forme ?', undefined, 24),
  'sa-s1e-renouv': ligne('Quand une ressource est-elle dite renouvelable ? ressource renouvelable ?', 'ressource renouvelable ?', undefined, 24),
  'sa-s1e-unite': ligne('Que mesure le kilowattheure (kWh) ? 1 kWh', '1 kWh', undefined, 24),
  'sa-s1e-kwh': ligne('Quelle énergie, en kWh ? radiateur 2 kW ; pendant 3 h', 'radiateur 2 kW', 'pendant 3 h', 24),
  'sa-s1e-puissance': ligne('Quelle puissance moyenne, en W ? E = 7 200 J ; Δt = 1 min', 'E = 7 200 J', 'Δt = 1 min', 24),
  'sa-s1e-moteur': transfo('Quelle est l’énergie utile ? électrique vers ?', 'électrique', '?'),
  'sa-s1e-conv': transfo('Quel convertisseur réalise cette conversion ? rayonnement vers électrique', 'rayonnement', 'électrique'),
  'sa-s1e-conserv': ligne('Que devient l’énergie « perdue » par un convertisseur ? pertes du convertisseur ?', 'pertes du convertisseur ?', undefined, 24),
  'sa-s1e-rdt': transfo('Quel est le rendement, en % ? reçue : 500 J vers utile : 450 J', 'reçue : 500 J', 'utile : 450 J'),
  'sa-s1e-chaine': cartes('Quel est le rendement global, en % ? étage 1 90 % ; étage 2 80 %', [['étage 1', '90 %'], ['étage 2', '80 %']], 21),
  'sa-s1e-possible': ligne('Une fiche annonce un rendement de 120 %. Qu’en penser ? η = 120 % ?', 'η = 120 % ?', undefined, 24),
  'sa-s1c-combustible': ligne('Dans ce brûleur, quel est le combustible ? méthane + dioxygène', 'méthane + dioxygène', undefined, 24),
  'sa-s1c-activation': ligne('À quoi sert l’étincelle ? gaz + air + étincelle', 'gaz + air + étincelle', undefined, 24),
  'sa-s1c-auto': ligne('L’allumette est retirée et le bois brûle encore. Pourquoi ? feu de bois', 'feu de bois', undefined, 24),
  'sa-s1c-exo': transfo('La combustion est exothermique. L’énergie du système chimique… système vers extérieur', 'système', 'extérieur', 'chaleur cédée'),
  'sa-s1c-plus': cartes('À masse égale, lequel libère le plus d’énergie ? H₂ 120 MJ/kg ; propane 46 MJ/kg ; éthanol 27 MJ/kg ; bois 16 MJ/kg', [['H₂', '120 MJ/kg'], ['propane', '46 MJ/kg'], ['éthanol', '27 MJ/kg'], ['bois', '16 MJ/kg']], 15),
  'sa-s1c-energie': ligne('Quelle énergie libère la combustion, en MJ ? m = 2 kg de propane ; PC = 46 MJ·kg⁻¹', 'm = 2 kg de propane', 'PC = 46 MJ·kg⁻¹', 24),
  'sa-s1c-masse': ligne('Quelle masse de bois faut-il, en kg ? Q voulu : 80 MJ ; PC bois = 16 MJ·kg⁻¹', 'Q voulu : 80 MJ', 'PC bois = 16 MJ·kg⁻¹', 24),
  'sa-s1c-pc-sens': ligne('Que signifie PC = 46 MJ·kg⁻¹ ? PC = 46 MJ·kg⁻¹', 'PC = 46 MJ·kg⁻¹', undefined, 24),
  'sa-s1c-co': ligne('Quel gaz toxique et inodore vient d’une combustion incomplète ? chauffage mal aéré', 'chauffage mal aéré', undefined, 24),
  'sa-s1c-friteuse': ligne('De l’huile brûle dans une casserole. Que faire ? feu d’huile', 'feu d’huile', undefined, 24),
  'sa-s1el-serie': ligne('Comment se branche un ampèremètre ? mesurer une intensité', 'mesurer une intensité', undefined, 24),
  'sa-s1el-conv': ligne('En convention récepteur, P > 0. Que fait le dipôle ? convention récepteur ; P = U·I > 0', 'convention récepteur', 'P = U·I > 0', 24),
  'sa-s1el-batterie': ligne('Une batterie se recharge. Elle se comporte comme… batterie en charge', 'batterie en charge', undefined, 24),
  'sa-s1el-p': ligne('Quelle puissance, en W ? U = 12 V · I = 2 A', 'U = 12 V · I = 2 A', undefined, 24),
  'sa-s1el-e': ligne('Quelle énergie, en Wh ? lampe 60 W ; pendant 5 h', 'lampe 60 W', 'pendant 5 h', 24),
  'sa-s1el-modele': ligne('Le modèle U = E − r·I est-il valable à 8 A ? mesures de 0 à 2 A ; prévision à 8 A ?', 'mesures de 0 à 2 A', 'prévision à 8 A ?', 24),
  'sa-s1el-dc': ligne('Pour la valeur moyenne, quel réglage du multimètre ? valeur moyenne ?', 'valeur moyenne ?', undefined, 24),
  'sa-s1el-secteur': ligne('Le secteur est à 230 V. De quelle valeur s’agit-il ? secteur : 230 V', 'secteur : 230 V', undefined, 24),
  'sa-s1i-agit': cartes('Quand la température d’un corps monte, ses particules… froid 20 °C ; chaud 80 °C', [['froid', '20 °C'], ['chaud', '80 °C']], 21),
  'sa-s1i-kelvin': ligne('Quelle température en kelvins ? θ = 25 °C', 'θ = 25 °C', undefined, 24),
  'sa-s1i-zero': ligne('Au zéro absolu, 0 K, l’agitation thermique est… 0 K', '0 K', undefined, 24),
  'sa-s1i-du': ligne('De combien augmente l’énergie interne, en kJ ? 1 kg d’eau, +10 °C ; c = 4,18 kJ·kg⁻¹·K⁻¹', '1 kg d’eau, +10 °C', 'c = 4,18 kJ·kg⁻¹·K⁻¹', 24),
  'sa-s1i-c': cartes('Même masse, même chauffage : lequel chauffe le plus vite ? eau c = 4,18 ; aluminium c = 0,90', [['eau', 'c = 4,18'], ['aluminium', 'c = 0,90']], 21),
  'sa-s1i-fusion': ligne('Quelle énergie pour fondre cette glace, en kJ ? 0,5 kg de glace à 0 °C ; L = 334 kJ·kg⁻¹', '0,5 kg de glace à 0 °C', 'L = 334 kJ·kg⁻¹', 24),
  'sa-s1i-sens': cartes('Dans quel sens va le transfert thermique ? glaçon 0 °C ; boisson 20 °C', [['glaçon', '0 °C'], ['boisson', '20 °C']], 21),
  'sa-s1i-soleil': transfo('Comment l’énergie du Soleil arrive-t-elle sur Terre ? Soleil vers Terre', 'Soleil', 'Terre', 'à travers le vide'),
  'sa-s1i-convection': ligne('L’air chaud monte au-dessus d’un radiateur. Quel mode ? air chaud qui monte', 'air chaud qui monte', undefined, 24),
  'sa-s1i-cuillere': ligne('Une cuillère chauffe jusqu’au manche. Quel mode ? cuillère dans la soupe', 'cuillère dans la soupe', undefined, 24),
  'sa-triangle': function Triangle() {
    return (
      <Cadre hauteur={220} titre="Triangle du feu : combustible, énergie d’activation et un côté inconnu.">
        <path d="M120,170 L220,30 L320,170 Z" {...fil} />
        <Texte x={90} y={95} taille={19} gras>combustible</Texte><Texte x={345} y={95} taille={22} gras c="#c2410c">?</Texte><Texte x={220} y={200} taille={19} gras>énergie d’activation</Texte>
      </Cadre>);
  },
  'sa-noeud': function Noeud() {
    return (
      <Cadre hauteur={200} titre="Nœud : I1 = 2 A et I2 = 3 A arrivent, I3 repart.">
        <Fleche x1={60} y1={40} x2={208} y2={96} /><Fleche x1={60} y1={170} x2={208} y2={112} /><Fleche x1={232} y1={104} x2={380} y2={104} />
        <circle cx="220" cy="104" r="9" fill={MUR} />
        <Texte x={130} y={45} taille={20} gras>I₁ = 2 A</Texte><Texte x={130} y={185} taille={20} gras>I₂ = 3 A</Texte><Texte x={320} y={90} taille={20} gras>I₃ = ?</Texte>
      </Cadre>);
  },
  'sa-maille': function Maille() {
    return (
      <Cadre hauteur={220} titre="Circuit série : générateur 12 V, deux dipôles, U1 = 4 V et U2 inconnue.">
        <path d="M80,60 H360 V180 H80 Z" {...fil} />
        <circle cx="80" cy="120" r="28" fill="#fff" stroke={MUR} strokeWidth="3" /><Texte x={80} y={127} taille={20} gras>G</Texte>
        {boite(130, 42, 80, 'D₁')}{boite(250, 42, 80, 'D₂')}
        <Texte x={45} y={168} taille={18} gras>12 V</Texte><Texte x={170} y={112} taille={19} gras>U₁ = 4 V</Texte><Texte x={290} y={112} taille={19} gras>U₂ = ?</Texte>
      </Cadre>);
  },
  'sa-signal': function Signal() {
    const x = t => 60 + t * 8.5, y = u => 110 - u * 14;
    const d = Array.from({ length: 161 }, (_, i) => { const t = i / 4; return `${i ? 'L' : 'M'}${x(t).toFixed(1)},${y(5 * Math.sin(2 * Math.PI * t / 20)).toFixed(1)}`; }).join(' ');
    return (
      <Cadre hauteur={230} titre="Tension sinusoïdale entre −5 V et +5 V, graduée en millisecondes de 0 à 40.">
        <path d="M60,20 V200 M60,110 H420" stroke={MUR} strokeWidth="2" fill="none" />
        {[10, 20, 30, 40].map(t => <g key={t}><path d={`M${x(t)},30 V190`} stroke={COTE} strokeWidth="1" strokeDasharray="4 5" /><Texte x={x(t)} y={215} taille={15}>{t}</Texte></g>)}
        {[5, -5].map(u => <Texte key={u} x={30} y={y(u) + 5} taille={15}>{u > 0 ? '+5 V' : '−5 V'}</Texte>)}
        <Texte x={415} y={100} taille={15}>t (ms)</Texte><path d={d} fill="none" stroke={BLEU} strokeWidth="3.5" />
      </Cadre>);
  },
  'sa-palier': function Palier() {
    return (
      <Cadre hauteur={230} titre="Température en fonction du temps de chauffage d’un corps pur : montée, palier, montée.">
        <path d="M60,20 V200 H420" stroke={MUR} strokeWidth="2.5" fill="none" />
        <path d="M60,180 L160,110 H290 L400,40" fill="none" stroke={BLEU} strokeWidth="4" />
        <Texte x={225} y={95} taille={19} gras c="#c2410c">palier</Texte><Texte x={35} y={30} taille={17} gras>θ</Texte><Texte x={370} y={222} taille={16}>temps de chauffage</Texte>
      </Cadre>);
  },
};
