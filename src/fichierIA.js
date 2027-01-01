// Fichier « pour mon IA » : la consigne et le catalogue des chapitres choisis, en un seul texte que le professeur joint à son énoncé.
// Fonction pure (testée par fichierIA.test.mjs). L’énoncé du contrôle ne passe jamais par le site.
// chapitres : [{ titre, exercices: [{ code, comp, titre }], pas?: [{ code, titre }], simulations: [{ id, titre }] }]
export function texteIA(chapitres, max = 40) {
  const blocs = chapitres.map(c => [
    `## ${c.titre}`,
    ...(c.pas || []).map(p => `${p.code} | PAS À PAS | ${p.titre}`),
    ...c.exercices.map(e => `${e.code} | ${e.comp} | ${e.titre}`),
    ...c.simulations.map(s => `SIM${s.id} | SIMULATION | ${s.titre}`),
  ].join('\n'));
  return `# Préparer un contrôle en 3 parcours avec Paillasse Virtuelle

Tu es professeur de physique-chimie. Je te joins l’énoncé de mon contrôle (et son corrigé si je l’ai), sans aucun nom d’élève.
À partir de ce contrôle et du catalogue ci-dessous, prépare des révisions adaptées au niveau de chaque élève.

## Ce que tu fais
1. Liste chaque question du contrôle avec la notion et la compétence attendue (S’APP, ANA, REA, VAL).
2. Pour chaque question, cherche dans le catalogue les exercices qui la préparent vraiment. Vérifie qu’ils sont pertinents et au bon niveau.
3. Compose trois parcours courts : trop d’exercices décourage, garde seulement le plus pertinent. A (les bases, à faire absolument) : une dizaine. B (le cœur du contrôle) : un exercice par question, le meilleur, 20 au maximum. C (aller plus loin, pour viser une très bonne note) : environ 8. Un exercice peut figurer dans plusieurs parcours.
   Au début de A et de B, mets deux ou trois « pas à pas » (codes PAS, un exemple résolu puis de moins en moins d’aide) sur les savoir-faire les plus difficiles du contrôle, quand le catalogue en propose.
4. Mets dans chaque parcours des exercices de calcul (REA) si le contrôle en demande.
5. Choisis trois « repères » : des exercices courts, un par grand thème du contrôle, que l’élève essaie en premier. Si tous sont réussis, on lui conseille C ; tous sauf un, B ; sinon A.
6. Propose une à trois simulations pour revoir (facultatif).

## Règles
- Utilise seulement les codes du catalogue. N’en invente jamais.
- ${max} codes différents au maximum, repères et simulations compris.
- Tu ne vois que les titres des exercices : quand tu hésites, dis-le.
- Ne recopie pas mon énoncé dans ta réponse plus que nécessaire.

## Ce que tu me rends
D’abord ce bloc, exactement sous cette forme, que je collerai dans Paillasse :

\`\`\`
A : CODE, CODE, …
B : CODE, CODE, …
C : CODE, CODE, …
Repères : CODE, CODE, CODE
Revoir : SIMn, SIMn
Question 1 : CODE
Question 2 : CODE, CODE
\`\`\`

Les lignes « Question » reprennent les numéros de mon énoncé, une ligne par question préparée, avec uniquement des codes des parcours. Les élèves y verront seulement combien de questions ils ont préparées, jamais leur contenu.

Ensuite : un tableau « question du contrôle → exercices », les questions qu’aucun exercice ne prépare, et les erreurs ou incohérences que tu as repérées dans mon énoncé ou mon corrigé.

# Catalogue (code | compétence | titre)

${blocs.join('\n\n')}
`;
}
