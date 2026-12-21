// Test de public/experiences/fiche-lien.js (fiche portée par le lien) : aller-retour, lien tronqué, trop gros, malveillant, décompression.
// Lancer : node scripts/arduino-direct/test_fiche_lien.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
// le fichier est un script classique (comme dans la page) : on l'exécute tel quel, il se range dans globalThis.FicheLien
vm.runInThisContext(fs.readFileSync(new URL('../../public/experiences/fiche-lien.js', import.meta.url), 'utf8'));
const F = globalThis.FicheLien;

let n = 0;
const ok = (nom, f) => { try { f(); n++; console.log('  ok  ' + nom); } catch (e) { console.log('ÉCHEC ' + nom + '\n   ' + e.message); process.exitCode = 1; } };
const okA = async (nom, f) => { try { await f(); n++; console.log('  ok  ' + nom); } catch (e) { console.log('ÉCHEC ' + nom + '\n   ' + e.message); process.exitCode = 1; } };

const brute = {
  titre: 'Loi de Beer-Lambert', sousTitre: 'Colorimètre maison', niveau: 'Première', vitesse: 9600, fin: 'nl',
  colonnes: [{ nom: 'Tension', unite: 'V', masquee: false }, { nom: 'brut', unite: '', masquee: true }, { nom: 'Absorbance', unite: '', masquee: false }],
  boutons: [{ code: 'z', nom: 'Zéro' }, { code: 'm', nom: 'Mesurer' }],
  part: 'axes', etal: null,
  exemple: { dt: 0.5, lignes: Array.from({ length: 40 }, (_, i) => [Number((i * 0.1234567).toPrecision(5)), Number((1 + Math.sin(i / 5) * 0.4321).toPrecision(5))]) },
  matos: 'Carte Uno\nLED + photodiode', cablage: 'A0 sur la photodiode', vigilance: '', programme: 'void loop(){ if (x < 3 && y > 2) {} }'
};

const L0 = F.valider(F.compacter(F.valider({ t: 'x', c: [] }), false)); // ne doit pas lever
ok('valider accepte une fiche minimale', () => assert.equal(L0.titre, 'x'));

// la fiche brute passe d'abord par valider(compacter()) pour obtenir la forme interne normalisée
const L = F.valider(F.compacter(brute, true));

await okA('aller-retour élève (lien compressé)', async () => {
  const v = await F.ecrire(L, false);
  assert.match(v, /^1z\./);
  const R = F.lire(v);
  assert.equal(R.titre, 'Loi de Beer-Lambert');
  assert.equal(R.colonnes.length, 3);
  assert.equal(R.colonnes[1].masquee, true);
  assert.deepEqual(R.boutons, [{ code: 'z', nom: 'Zéro' }, { code: 'm', nom: 'Mesurer' }]);
  assert.equal(R.part, 'axes');
  assert.equal(R.exemple.lignes.length, 40);
  assert.equal(R.matos, '');        // pas de notes dans le lien des élèves
  assert.equal(R.programme, '');
});

await okA('aller-retour copie modifiable (avec notes et programme)', async () => {
  const R = F.lire(await F.ecrire(L, true));
  assert.equal(R.matos, 'Carte Uno\nLED + photodiode');
  assert.equal(R.cablage, 'A0 sur la photodiode');
  assert.ok(R.programme.includes('x < 3 && y > 2'));   // « < » et « > » conservés dans le programme
});

await okA('sans compression (repli « u »)', async () => {
  const json = Buffer.from(JSON.stringify(F.compacter(L, false)));
  const v = '1u.' + json.toString('base64url');
  assert.equal(F.lire(v).titre, 'Loi de Beer-Lambert');
});

await okA('la fiche pour le moteur : colonnes visibles, masquées, démo « exemple »', async () => {
  const R = F.lire(await F.ecrire(L, false));
  const f = F.versFiche(R);
  assert.equal(f.colonnes, 'Tension (V);Absorbance');
  assert.deepEqual(f.masquees, [1]);
  assert.equal(f.demo, 'exemple');
  assert.equal(f.lien, true);
  assert.equal(f.partEleve, 'axes');
});

await okA('empreinte stable, et différente si on change une colonne', async () => {
  const a = F.empreinte(L), b = F.empreinte(F.lire(await F.ecrire(L, false)));
  assert.equal(a, F.empreinte(L));
  const L2 = { ...L, colonnes: L.colonnes.map((c, i) => i ? c : { ...c, nom: 'Autre' }) };
  assert.notEqual(a, F.empreinte(L2));
  assert.ok(typeof b === 'string' && b.length > 2);
});

await okA('lien d\'élève : l\'exemple est réduit pour tenir dans la limite du QR', async () => {
  let g = 11; const alea = () => (g = (g * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const cols = Array.from({ length: 6 }, (_, i) => ({ nom: 'Grandeur ' + i, unite: 'u', masquee: false }));
  const gros = { ...L, colonnes: cols, part: 'pret', exemple: { dt: 0.5, lignes: Array.from({ length: 120 }, () => cols.map(() => alea() * 10)) } };
  const r = await F.lienEleve(gros, 'https://x.fr/arduino-direct.html');
  assert.ok(r.reduit);
  assert.ok(r.lien.length <= F.LIMITE_QR + 5 || r.L.exemple.lignes.length <= 8, 'longueur ' + r.lien.length);
  assert.ok(r.L.exemple.lignes.length >= 8);
});

// ---------- liens invalides ----------
const invalides = {
  'vide': '', 'sans version': 'abc', 'mauvaise version': '2z.AAAA', 'caractères interdits': '1z.AAAA$$$$', 'tronqué': null,
  'JSON abîmé': '1u.' + Buffer.from('{"t":"x"').toString('base64url'), 'pas un objet': '1u.' + Buffer.from('[1,2]').toString('base64url'),
  'UTF-8 invalide': '1u.' + Buffer.from([0xff, 0xfe, 0xfd]).toString('base64url'), 'trop long': '1u.' + 'A'.repeat(F.LIMITE_LIEN + 10)
};
const bon = await F.ecrire(L, false);
invalides['tronqué'] = bon.slice(0, Math.floor(bon.length / 2));
for (const [nom, v] of Object.entries(invalides)) ok('lien invalide refusé sans erreur : ' + nom, () => assert.equal(F.lire(v), null));

ok('bombe de décompression refusée', () => {
  const bombe = zlib.deflateRawSync(Buffer.alloc(5_000_000, 97));
  assert.ok(bombe.length < 9000);
  assert.equal(F.lire('1z.' + bombe.toString('base64url')), null);
});

ok('depuisAdresse : invalide / absent / élève / copie', () => {
  assert.equal(F.depuisAdresse(''), null);
  assert.equal(F.depuisAdresse('#autre=1'), null);
  assert.deepEqual(F.depuisAdresse('#f=1z.zzz'), { invalide: true, mode: 'eleve' });
  assert.deepEqual(F.depuisAdresse('#c=n'), { invalide: true, mode: 'copie' });
});

// ---------- contenu malveillant : tout doit sortir en texte inoffensif ----------
await okA('HTML, balises, scripts : nettoyés dans les textes courts', async () => {
  const mal = { t: '<img src=x onerror=alert(1)>Titre', s: '<script>alert(1)</script>', n: '<b>1ère</b>', c: [['<i>T</i>;x', '<u>V</u>'], ['b']], k: [['a', '<svg onload=alert(1)>']], f: 'nl' };
  const R = F.lire('1u.' + Buffer.from(JSON.stringify(mal)).toString('base64url'));
  const tout = JSON.stringify([R.titre, R.sousTitre, R.niveau, R.colonnes, R.boutons]);
  assert.ok(!/[<>]/.test(tout), tout);
  assert.ok(!R.colonnes[0].nom.includes(';'));
});

await okA('champs inconnus ignorés (consigne, montage, codeDirect, __proto__)', async () => {
  const mal = JSON.parse('{"t":"ok","c":[["a"]],"consigne":"<img src=x onerror=alert(1)>","montage":"x","codeDirect":true,"modele":"x","__proto__":{"admin":true},"constructor":{"x":1}}');
  const R = F.lire('1u.' + Buffer.from(JSON.stringify(mal)).toString('base64url'));
  const f = F.versFiche(R);
  for (const k of ['consigne', 'montage', 'codeDirect', 'modele', 'admin']) assert.equal(f[k], undefined, k);
  assert.equal(({}).admin, undefined);
});

await okA('longueurs et nombres bornés', async () => {
  const mal = { t: 'T'.repeat(500), c: Array.from({ length: 50 }, () => ['N'.repeat(60), 'U'.repeat(60)]), k: Array.from({ length: 50 }, () => ['x'.repeat(40), 'n'.repeat(120)]), b: 12345, f: 'rm -rf', p: 'e', e: [99, 'n', 'u'] };
  const R = F.lire('1z.' + zlib.deflateRawSync(Buffer.from(JSON.stringify(mal))).toString('base64url'));
  assert.ok(R.titre.length <= F.MAX.titre);
  assert.equal(R.colonnes.length, F.MAX.colonnes);
  assert.ok(R.colonnes.every(c => c.nom.length <= F.MAX.nom && c.unite.length <= F.MAX.unite));
  assert.equal(R.boutons.length, F.MAX.boutons);
  assert.ok(R.boutons.every(b => b.code.length <= F.MAX.code && b.nom.length <= F.MAX.bouton));
  assert.equal(R.vitesse, 9600);
  assert.equal(R.fin, 'aucune');
  assert.equal(R.etal.i, 0);
});

await okA('codes de commande : seulement des caractères ASCII imprimables', async () => {
  const mal = { t: 'x', c: [['a']], k: [['\n\u0007é\u200b', 'bad'], ['go\r\n', 'ok']] };
  const R = F.lire('1u.' + Buffer.from(JSON.stringify(mal)).toString('base64url'));
  assert.deepEqual(R.boutons, [{ code: 'go', nom: 'ok' }]);
});

await okA('exemple : nombres seulement, bonne largeur', async () => {
  const mal = { t: 'x', c: [['a'], ['b']], x: [1, [[1, 2], [3, 'x'], [4, 5, 6], [5, 6], [Infinity, 1], [7, 8]]] };
  const R = F.lire('1u.' + Buffer.from(JSON.stringify(mal)).toString('base64url'));
  assert.deepEqual(R.exemple.lignes, [[1, 2], [5, 6], [7, 8]]);
});

// ---------- décompression synchrone comparée à zlib de Node, sur plusieurs niveaux et contenus ----------
ok('inflate = zlib sur 60 contenus (niveaux 0 à 9, texte, aléatoire, répétitif)', () => {
  let graine = 7; const alea = () => (graine = (graine * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < 60; i++) {
    const taille = [0, 1, 10, 300, 3000, 20000][i % 6];
    const type = i % 3;
    const buf = Buffer.alloc(taille);
    for (let k = 0; k < taille; k++) buf[k] = type === 0 ? 97 + (k % 7) : type === 1 ? Math.floor(alea() * 256) : '{"t":"abc","c":[[1,2],[3]]}'.charCodeAt(k % 28);
    const niveau = i % 10;
    const z = zlib.deflateRawSync(buf, { level: niveau, strategy: i % 4 === 0 ? zlib.constants.Z_FIXED : zlib.constants.Z_DEFAULT_STRATEGY });
    assert.deepEqual(Buffer.from(F.inflate(new Uint8Array(z), 1e6)), buf, 'cas ' + i);
  }
});

ok('inflate refuse un flux abîmé sans planter', () => {
  const z = zlib.deflateRawSync(Buffer.from('bonjour bonjour bonjour'));
  for (let i = 0; i < 100; i++) {
    const c = new Uint8Array(z); c[i % c.length] ^= 1 << (i % 8);
    try { F.inflate(c, 1000); } catch (e) { assert.ok(e instanceof Error); }
  }
});

console.log('\n' + n + ' vérifications réussies' + (process.exitCode ? ' — AVEC DES ÉCHECS' : ''));
