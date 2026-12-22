// Le texte à donner à une IA pour obtenir un programme Arduino que la page sait lire.
// Utilisé par l'assistant « J'ai mon montage » et par « Guidez-moi ». Les règles décrivent ce que lit arduino-direct.html :
// si la lecture des lignes ou l'envoi des commandes change, mettre ce texte à jour.
(function () {
  'use strict';
  const REGLES = [
    'Carte : Arduino Uno. Langage : Arduino (C++). Évite les bibliothèques externes ; si une est indispensable, dis-moi laquelle et comment l’installer.',
    'Port série : Serial.begin(9600);',
    'Dans setup(), envoie UNE SEULE fois la ligne des titres, colonnes séparées par « ; », avec l’unité entre parenthèses. Exemple : Serial.println("t (s);Tension (V)");',
    'La première colonne est le temps en secondes : millis() / 1000.0',
    'Ensuite, chaque ligne envoyée ne contient que des nombres séparés par « ; », un par titre, dans le même ordre, avec un point décimal. Aucun mot, aucune unité, aucun autre séparateur.',
    'Au plus 8 colonnes. Une grandeur qui ne vaut que 0 ou 1 (relais, LED, pompe) a « (0/1) » comme unité : la page la dessine en zone colorée.',
    'Environ 1 à 5 lignes par seconde.',
    'N’écris rien d’autre sur le port série. Si un message est indispensable, fais-en une ligne sans aucun chiffre.',
    'Commandes (seulement si je demande des boutons) : la page envoie une lettre minuscule, suivie d’un retour à la ligne. Lis-la avec Serial.read() et ignore « \\n » et « \\r ». Le programme ne doit jamais se bloquer en attendant : pas de long delay(), utilise millis().',
    'Sécurité : jamais plus de 5 V ni de tension négative sur une entrée ; une pompe, un chauffage ou un moteur ne se branche jamais directement sur une broche (relais ou transistor et alimentation séparée) ; prévois leur arrêt si la mesure est aberrante.',
    'N’invente pas de formule d’étalonnage : si tu n’as pas les données de mon capteur, envoie la tension en volts et dis-le moi.'
  ];

  // o : { description, programme, montage (lignes de matériel et de câblage déjà connues), fixe (ligne de titres à garder telle quelle) }
  function texte(o) {
    const d = String(o.description || '').trim(), p = String(o.programme || '').trim();
    const t = ['Tu m’aides à écrire un programme Arduino pour un TP de physique-chimie au lycée. Je ne suis pas spécialiste d’Arduino.',
      'Les mesures sont lues par une page web (Paillasse virtuelle) qui n’accepte que le format décrit ci-dessous.', '',
      'CE QUE JE VEUX', d || '(Je ne l’ai pas encore écrit : avant de programmer, demande-moi ce que je veux mesurer, avec quel capteur, sur quelles broches, et si je veux des boutons.)', ''];
    if (o.montage) t.push('MON MONTAGE ACTUEL', o.montage, '');
    if (p) t.push('MON PROGRAMME ACTUEL (pars de celui-ci)', p, '');
    t.push('RÈGLES À RESPECTER ABSOLUMENT', ...REGLES.map((r, i) => (i + 1) + '. ' + r));
    if (o.fixe) t.push((REGLES.length + 1) + '. Garde exactement cette ligne de titres et ces deux colonnes, sans en ajouter : ' + o.fixe);
    t.push('', 'TA RÉPONSE', 'a) Si une information indispensable manque, pose-moi d’abord tes questions.',
      'b) Le câblage, fil par fil.', 'c) Le programme complet, commenté en français.',
      'd) Un exemple des trois premières lignes envoyées.', 'e) La liste des boutons à créer : lettre envoyée et nom du bouton (ou « aucun »).');
    return t.join('\n');
  }

  // le bloc à l'écran : un champ pour décrire son besoin, « Copier » et « Télécharger »
  function bloc(o) {
    const el = (tag, props, ...enfants) => { const e = document.createElement(tag); Object.assign(e, props || {}); e.append(...enfants); return e; };
    const d = el('details', { className: 'promptIA', open: !!o.ouvert });
    const champ = el('textarea', { rows: 3, maxLength: 1500, id: 'iaBesoin', placeholder: o.exemple || 'ex. : mesurer la tension d’une photodiode sur A0, avec un bouton qui fait le zéro' });
    champ.style.cssText = 'width:100%;box-sizing:border-box;font:inherit;padding:8px 10px;border:1px solid #b9c3cf;border-radius:8px';
    const produire = () => texte({ description: champ.value, programme: o.programme && o.programme(), montage: o.montage, fixe: o.fixe });
    const apercu = el('pre', { id: 'iaTexte', hidden: true });
    apercu.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.4 ui-monospace,Consolas,monospace;background:#f3f6fa;border:1px solid #d5dde8;border-radius:8px;padding:8px 10px;max-height:280px;overflow:auto';
    const copier = el('button', { type: 'button', id: 'iaCopier', className: 'plein', textContent: 'Copier le texte pour l’IA' });
    copier.onclick = async () => {
      try { await navigator.clipboard.writeText(produire()); window.toast('Texte copié : collez-le dans votre IA (Ctrl + V).'); } catch {
        apercu.hidden = false; apercu.textContent = produire(); window.getSelection().selectAllChildren(apercu); window.toast('Texte sélectionné : copiez-le avec Ctrl + C.');
      }
    };
    const charger = el('button', { type: 'button', id: 'iaTelecharger', textContent: 'Télécharger (.txt)' });
    charger.onclick = () => {
      const a = el('a', { href: URL.createObjectURL(new Blob([produire()], { type: 'text/plain;charset=utf-8' })), download: 'programme-arduino-prompt.txt' });
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    const rang = el('p', {}, copier, ' ', charger);
    const l = el('label', { htmlFor: 'iaBesoin', textContent: o.question || 'Que voulez-vous mesurer ou commander ? (facultatif)' });
    l.style.cssText = 'display:block;font-weight:650;margin:8px 0 3px';
    d.append(el('summary', { textContent: o.titre }),
      el('p', { textContent: 'Copiez ce texte dans l’IA de votre choix : il lui explique ce que la page sait lire. Téléversez ensuite le programme obtenu avec le logiciel Arduino.' }),
      l, champ, rang, apercu,
      el('p', { className: 'petit', textContent: 'Une IA peut se tromper : vérifiez le câblage avant de brancher, surtout avec une pompe ou un chauffage. N’y écrivez aucun nom d’élève.' }));
    d.style.cssText = 'margin:12px 0;border:2px solid #1f5f99;border-radius:10px;padding:8px 14px;background:#fff';
    d.firstChild.style.cssText = 'cursor:pointer;font-weight:700;color:#1d5c8c';
    return d;
  }
  window.PromptIA = { texte, bloc };
})();
