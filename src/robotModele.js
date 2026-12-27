// ====================================================
//  LE ROBOT OBÉISSANT : l'élève écrit un protocole avec des cartes, le robot l'exécute au pied de la lettre.
//  Modèle sans dessin. Un protocole = des cartes, un état de départ, faire(état, carte) → { dit, geste }, et ce que l'on doit obtenir.
//  Dessins et animation : RobotObeissant.jsx. Codage pour les questions en direct : directModele.js. Test : node src/robotModele.test.mjs
// ====================================================
const PLEIN = 100, QUARTS = 75;                      // mL
// Chaque faute : [titre court (bilan de la classe), explication (élève)]
export const FAUTES = {
  flacon: ['Solution mère polluée', 'Le robot a travaillé directement dans le flacon : toute la solution mère risque d’être polluée. On en verse d’abord un peu dans un bécher.'],
  pipetteEau: ['Pipette pas rincée avec la solution mère', 'La pipette contenait encore des gouttes d’eau : le prélèvement est un peu moins concentré que la solution mère. On la rince avec la solution à prélever.'],
  prelevementPerdu: ['Prélèvement jeté', 'La pipette a été rincée après le prélèvement : ce qu’elle contenait a été jeté.'],
  pipetteVide: ['Pipette vidée sans prélèvement', 'Le robot a vidé une pipette vide : il manquait le prélèvement juste avant.'],
  fioleMere: ['Fiole rincée avec la solution mère', 'Il reste de la solution mère sur les parois de la fiole : la solution sera trop concentrée. Une fiole jaugée se rince à l’eau distillée.'],
  depasse: ['Trait de jauge dépassé', 'La fiole était déjà pleine : le niveau dépasse le trait de jauge. Le volume n’est plus de 100,0 mL.'],
  bouche: ['Fiole bouchée trop tôt', 'La fiole était déjà bouchée : ce qu’on a voulu y verser n’est pas entré.'],
  sansBouchon: ['Fiole retournée sans bouchon', 'La fiole a été retournée sans bouchon : tout est tombé sur la paillasse.'],
  sansTare: ['Balance pas tarée', 'La balance affichait 2,50 g, mais la coupelle était comprise dans cette masse : il y a trop peu de solide. On tare la balance avec la coupelle vide.'],
  coupelleVide: ['Coupelle vidée avant la pesée', 'Le robot a vidé une coupelle vide : il manquait la pesée juste avant.'],
  essuyee: ['Coupelle essuyée', 'Le solide essuyé avec le papier est perdu. On rince la coupelle à l’eau distillée, au-dessus de la fiole.'],
  pasDissous: ['Fiole remplie avant la dissolution', 'Le solide n’était pas dissous quand la fiole a été remplie jusqu’au trait. On le dissout avant : le niveau peut changer pendant la dissolution.'],
  // constatées à la fin
  rien: ['Rien à la fin dans la fiole', 'À la fin, il n’y a pas de soluté dans la fiole.'],
  reste: ['Coupelle pas rincée', 'Il reste du solide dans la coupelle et l’entonnoir : la solution n’est pas assez concentrée.'],
  volume: ['Volume différent de 100,0 mL', 'La fiole n’est pas remplie jusqu’au trait de jauge : le volume n’est pas de 100,0 mL.'],
  melange: ['Solution pas homogène', 'La solution n’est pas homogène : elle est plus foncée en bas. Il manque un geste à la fin.'],
  solide: ['Solide pas dissous', 'Il reste du solide au fond de la fiole.'],
};

const noter = (s, code) => { if (!s.fautes.includes(code)) s.fautes.push(code); };
const surBouchon = s => { if (s.bouchon) noter(s, 'bouche'); return s.bouchon; };
const fini = (s, volume) => { s.vol = volume; if (s.n > 0) s.mix = 0; };

// Cartes communes aux deux protocoles : ce qui se passe dans la fiole jaugée. n : quantité de soluté en solution (unité libre)
const COMMUNES = {
  eau(s) {
    if (surBouchon(s)) return ['La fiole est bouchée. L’eau coule à côté.', 'eauACote'];
    if (s.vol >= QUARTS) return ['La fiole est déjà remplie au moins aux trois quarts. Je n’ajoute rien.', 'rien'];
    fini(s, QUARTS); return ['Je verse de l’eau jusqu’aux trois quarts environ.', 'eau'];
  },
  completer(s) {
    if (surBouchon(s)) return ['La fiole est bouchée. L’eau coule à côté.', 'eauACote'];
    if (s.vol >= PLEIN) return ['Le niveau est déjà au trait. Je n’ajoute rien.', 'rien'];
    if (s.solide > 0) noter(s, 'pasDissous');
    fini(s, PLEIN); return ['Je complète : le bas du ménisque arrive au trait de jauge.', 'eau'];
  },
  boucher(s) { s.bouchon = true; return ['Je bouche la fiole.', 'bouchon']; },
  agiter(s) {
    if (!s.vol) return [s.solide ? 'J’agite. Sans eau, le solide ne se dissout pas.' : 'La fiole est vide. Je l’agite quand même.', 'remue'];
    if (s.vol > QUARTS + 1) return ['J’agite. La fiole est trop pleine, le mélange se fait mal.', 'remue'];
    s.n += s.solide || 0; s.solide = 0; s.mix = 1; return ['J’agite doucement, sans retourner la fiole.', 'remue'];
  },
  retourner(s) {
    if (!s.bouchon) {
      if (!s.vol && !s.solide) return ['Je retourne une fiole vide.', 'retourne'];
      s.vol = 0; s.n = 0; s.solide = 0; s.mix = 1; noter(s, 'sansBouchon'); return ['Je retourne la fiole. Elle n’a pas de bouchon.', 'renverse'];
    }
    if (s.vol) { s.n += s.solide || 0; s.solide = 0; s.mix = 1; }
    return ['Je retourne la fiole plusieurs fois.', 'retourne'];
  },
};

const source = s => { if (!s.becher) noter(s, 'flacon'); return s.becher ? 'becher' : 'flacon'; };
// V : volume de la pipette jaugée (mL) ; la fiole fait 100,0 mL, donc la solution est diluée 100 / V fois.
const dilution = ({ cle, nom, V, texte, solute, couleur }) => ({
  cle, forme: 'dilution', nom,
  enonce: `Fais préparer au robot 100,0 mL d’une solution de ${solute} diluée ${PLEIN / V} fois.`,
  depart: `La pipette jaugée de ${texte} et la fiole jaugée viennent d’être rincées à l’eau distillée.`,
  reussite: `100,0 mL de solution homogène, diluée ${PLEIN / V} fois.`, couleur, cible: V,
  cartes: {
    retourner: 'Retourner la fiole plusieurs fois', prelever: `Prélever ${texte} à la pipette jaugée`, eau: 'Verser de l’eau distillée jusqu’aux trois quarts',
    boucher: 'Boucher la fiole', rincerFiole: 'Rincer la fiole avec la solution mère', becher: 'Verser un peu de solution mère dans le bécher',
    completer: 'Compléter à l’eau distillée jusqu’au trait de jauge', vider: 'Vider la pipette dans la fiole', rincerPipette: 'Rincer la pipette avec la solution mère', agiter: 'Agiter doucement la fiole, sans la retourner',
  },
  bon: ['becher', 'rincerPipette', 'prelever', 'vider', 'eau', 'agiter', 'completer', 'boucher', 'retourner'],
  panne: ['becher', 'prelever', 'vider', 'completer', 'retourner'],
  etat: { becher: false, rincee: false, pipette: 0, purete: 0 },
  gestes: {
    ...COMMUNES,
    becher(s) { s.becher = true; return ['Je verse un peu de solution mère dans le bécher.', 'becher']; },
    rincerPipette(s) {
      const ou = source(s); if (s.pipette) { s.pipette = 0; noter(s, 'prelevementPerdu'); }
      s.rincee = true; return ['Je rince la pipette avec la solution mère et je jette ce rinçage.', ou === 'becher' ? 'rinceBecher' : 'rinceFlacon'];
    },
    prelever(s) {
      const ou = source(s); s.pipette = V; s.purete = s.rincee ? 1 : 0.96; if (!s.rincee) noter(s, 'pipetteEau');
      return [`Je prélève ${texte} ${s.becher ? 'dans le bécher' : 'directement dans le flacon'}.`, ou === 'becher' ? 'preleveBecher' : 'preleveFlacon'];
    },
    vider(s) {
      if (!s.pipette) { noter(s, 'pipetteVide'); return ['La pipette est vide. Je la vide quand même.', 'vide']; }
      const n = s.pipette * s.purete; s.pipette = 0;
      if (surBouchon(s)) return ['La fiole est bouchée. Je vide la pipette sur le bouchon.', 'videACote'];
      const reste = s.vol; s.n += n; s.vol += V; s.mix = reste > 2 ? 0 : 1;
      if (s.vol > PLEIN) noter(s, 'depasse');
      return ['Je vide la pipette dans la fiole.', 'vide'];
    },
    rincerFiole(s) {
      if (surBouchon(s)) return ['La fiole est bouchée. Je ne peux pas la rincer.', 'rien'];
      s.vol = 1; s.n = 1; s.mix = 1; noter(s, 'fioleMere'); return ['Je rince la fiole avec la solution mère. Il en reste un peu au fond.', 'rinceFiole'];
    },
  },
});
const DILUTION = dilution({ cle: 'dilution', nom: 'Préparer une solution par dilution', V: 10, texte: '10,0 mL', solute: 'permanganate de potassium', couleur: '#6d1b9b' });
const DILUTION5 = dilution({ cle: 'dilution5', nom: 'Diluer 5 fois une solution de sulfate de cuivre', V: 20, texte: '20,0 mL', solute: 'sulfate de cuivre(II)', couleur: '#1478c8' });

const M = 2.5, COUPELLE = 1.3;                       // g
const DISSOLUTION = {
  cle: 'dissolution', nom: 'Préparer une solution par dissolution',
  enonce: 'Fais préparer au robot 100,0 mL de solution en dissolvant 2,50 g de sulfate de cuivre(II) pentahydraté.',
  depart: 'La fiole jaugée vient d’être rincée à l’eau distillée. La coupelle est propre et sèche.',
  reussite: '100,0 mL de solution homogène, qui contient les 2,50 g de solide.', couleur: '#1478c8', cible: M,
  cartes: {
    boucher: 'Boucher la fiole', verser: 'Verser le solide dans la fiole avec un entonnoir', completer: 'Compléter à l’eau distillée jusqu’au trait de jauge',
    essuyer: 'Essuyer la coupelle avec du papier', tarer: 'Poser la coupelle vide sur la balance et tarer', agiter: 'Agiter la fiole sans la retourner, jusqu’à dissolution complète',
    peser: 'Peser 2,50 g de solide dans la coupelle', retourner: 'Retourner la fiole plusieurs fois', rincer: 'Rincer la coupelle et l’entonnoir à l’eau distillée, dans la fiole', eau: 'Verser de l’eau distillée jusqu’aux trois quarts',
  },
  bon: ['tarer', 'peser', 'verser', 'rincer', 'eau', 'agiter', 'completer', 'boucher', 'retourner'],
  panne: ['peser', 'verser', 'completer', 'boucher', 'retourner'],
  etat: { taree: false, coupelle: 0, pesee: false, affiche: 0, solide: 0 },
  gestes: {
    ...COMMUNES,
    tarer(s) {
      if (s.coupelle) { s.affiche = 0; s.taree = true; return ['Il y a déjà du solide dans la coupelle. Je tare quand même.', 'tare']; }
      s.taree = true; s.affiche = 0; return ['Je pose la coupelle vide et je tare : la balance affiche 0,00 g.', 'tare'];
    },
    peser(s) {
      s.coupelle = s.taree ? M : M - COUPELLE; s.affiche = M; s.pesee = true; if (!s.taree) noter(s, 'sansTare');
      return ['J’ajoute du solide jusqu’à ce que la balance affiche 2,50 g.', 'pese'];
    },
    verser(s) {
      if (!s.pesee || !s.coupelle) { noter(s, 'coupelleVide'); return ['La coupelle est vide. Je la vide quand même.', 'verse']; }
      const part = s.coupelle * 0.94; s.coupelle -= part;
      if (surBouchon(s)) return ['La fiole est bouchée. Le solide tombe à côté.', 'verse'];
      s.solide += part; if (s.vol >= PLEIN) { s.vol = 101; noter(s, 'depasse'); }
      return ['Je verse le solide dans la fiole avec un entonnoir.', 'verse'];
    },
    rincer(s) {
      if (surBouchon(s)) { s.coupelle = 0; return ['La fiole est bouchée. L’eau de rinçage coule à côté.', 'eauACote']; }
      s.solide += s.coupelle; s.coupelle = 0; s.vol += 10; if (s.n) s.mix = 0;
      if (s.vol > PLEIN) noter(s, 'depasse');
      return ['Je rince la coupelle et l’entonnoir. L’eau de rinçage tombe dans la fiole.', 'rince'];
    },
    essuyer(s) { if (s.coupelle) { s.coupelle = 0; noter(s, 'essuyee'); } return ['J’essuie la coupelle et je jette le papier.', 'essuie']; },
  },
};

export const PROTOCOLES = { dilution: DILUTION, dilution5: DILUTION5, dissolution: DISSOLUTION };
export const cartesDe = P => Object.keys(P.cartes);
export const depart = P => ({ vol: 0, n: 0, mix: 1, solide: 0, bouchon: false, fautes: [], ...P.etat });

/** Une carte de plus : rend le nouvel état, la phrase du robot et son geste (à dessiner). */
export function faire(P, etat, carte) {
  const s = { ...etat, fautes: [...etat.fautes] }, [dit, geste] = P.gestes[carte](s);
  return { etat: s, dit, geste };
}
export const executer = (P, prog) => prog.reduce((l, c) => [...l, { carte: c, ...faire(P, l.at(-1)?.etat || depart(P), c) }], []);

/** Le résultat d'un programme : { ok, fautes: [codes], conseil } */
export function juger(P, prog) {
  const s = executer(P, prog).at(-1)?.etat || depart(P), fautes = [...s.fautes], total = s.n + s.solide;
  if (!total) fautes.push('rien');
  else {
    if (P.cle === 'dissolution' && s.coupelle > 0.01) fautes.push('reste');
    if (s.vol < PLEIN) fautes.push('volume');
    if (s.solide > 0) fautes.push('solide'); else if (s.mix < 1) fautes.push('melange');
  }
  const ok = !fautes.length && s.vol === PLEIN && Math.abs(s.n - P.cible) < 1e-9;
  return { ok, fautes, conseil: ok && !(prog.indexOf('eau') >= 0 && prog.indexOf('agiter') > prog.indexOf('eau')) };
}

/** Tous les programmes réussis (une branche s'arrête à la première faute irréparable). */
export function reussis(P) {
  const l = [], toutes = cartesDe(P);
  const suite = (prog, s) => {
    if (s.fautes.length) return;
    if (prog.length && juger(P, prog).ok) l.push(prog);
    for (const c of toutes) if (!prog.includes(c)) suite([...prog, c], faire(P, s, c).etat);
  };
  suite([], depart(P)); return l;
}

// Deux nombres entre 0 et 1 : 5 cartes chacun, en base 11 (0 : pas de carte)
const B = 11, N = 5;
export function coderProgramme(P, prog) {
  const k = cartesDe(P), mot = l => (l.reduce((s, c, i) => s + (k.indexOf(c) + 1) * B ** i, 0) + 0.5) / B ** N;
  return [mot(prog.slice(0, N)), mot(prog.slice(N, 2 * N))];
}
export function decoderProgramme(P, t) {
  const k = cartesDe(P);
  return [...new Set(t.flatMap(v => { const m = Math.min(B ** N - 1, Math.floor(v * B ** N)); return Array.from({ length: N }, (_, i) => Math.floor(m / B ** i) % B); }).filter(Boolean).map(i => k[i - 1]))].filter(Boolean);
}

export const ROBOTS = Object.values(PROTOCOLES).flatMap(P => [
  { cle: `robot-${P.cle}-doigt`, type: 'robot', P, debut: [], nom: `${P.nom}\u00a0: écrire le protocole` },
  { cle: `robot-${P.cle}-panne-doigt`, type: 'robot', P, debut: P.panne, nom: `${P.nom}\u00a0: corriger le protocole` },
]);

export function bilanRobot(a, programmes) {
  const groupes = new Map(), fautes = {};
  for (const p of programmes) {
    const id = p.join('>'), j = juger(a.P, p), g = groupes.get(id) || { p, nb: 0, ok: j.ok }; g.nb += 1; groupes.set(id, g);
    j.fautes.forEach(f => { fautes[f] = (fautes[f] || 0) + 1; });
  }
  const l = [...groupes.values()].sort((x, y) => y.nb - x.nb);
  return { total: programmes.length, reussis: l.filter(g => g.ok).reduce((s, g) => s + g.nb, 0), programmes: l,
    fautes: Object.entries(fautes).map(([code, nb]) => ({ code, titre: FAUTES[code][0], nb })).sort((x, y) => y.nb - x.nb) };
}
export function exemplesRobot(a) {
  const { bon, panne } = a.P, sans = (...c) => bon.filter(x => !c.includes(x));
  const v = [bon, sans('boucher'), bon, sans('retourner', 'boucher'), bon, panne, sans('eau', 'agiter'), sans(a.P.forme === 'dilution' ? 'rincerPipette' : 'rincer')];
  return Array.from({ length: 24 }, (_, n) => v[(n * 3) % v.length]);
}
