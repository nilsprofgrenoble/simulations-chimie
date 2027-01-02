// Mode d'emploi « Préparer un contrôle en 3 parcours », pour l'enseignant (ouvert depuis « Donner du travail », administrateur seulement
// pour l'instant : voir DevoirsProf.jsx). Plein écran, imprimable. Les noms de boutons cités doivent suivre ceux de l'écran.
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Pic } from '../Pictos';

const CSS = `
.me { position: fixed; inset: 0; z-index: 3000; overflow-y: auto; background: #f4f7fb; color: #0c1a2e; font: 500 15.5px/1.55 Inter, system-ui, sans-serif; text-align: left; }
.me-page { max-width: 760px; margin: 0 auto; padding: 0 14px 48px; }
.me-barre { position: sticky; top: 0; z-index: 2; display: flex; justify-content: space-between; gap: 8px; padding: 10px 0; background: #f4f7fb; }
.me-btn { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 16px; border-radius: 999px; border: 1.5px solid #cdd9e8; background: #fff; color: #0c1a2e; font: 700 14px Inter, system-ui, sans-serif; cursor: pointer; }
.me-une { border-radius: 24px; padding: 26px 22px; background: linear-gradient(135deg, #0c1a2e, #0b4f94); color: #fff; }
.me-une h1 { margin: 0 0 8px; font: 800 28px/1.15 Outfit, Inter, sans-serif; color: #fff; }
.me-une p { margin: 0; color: #dbeafe; }
.me-frise { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 18px; }
.me-frise a { display: block; text-decoration: none; background: rgba(255,255,255,.12); border-radius: 14px; padding: 10px; color: #fff; font-weight: 800; font-size: 14px; text-align: center; }
.me-frise a span { display: block; font-size: 22px; }
.me h2 { display: flex; align-items: center; gap: 10px; margin: 30px 0 12px; font: 800 21px/1.2 Outfit, Inter, sans-serif; color: var(--c); scroll-margin-top: 66px; }
.me h2 small { margin-left: auto; font: 700 12.5px Inter, sans-serif; color: #475569; background: #e8eef6; border-radius: 999px; padding: 3px 10px; white-space: nowrap; }
.me-etapes { list-style: none; margin: 0; padding: 0; counter-reset: me; }
.me-etapes li { counter-increment: me; position: relative; padding: 0 0 12px 46px; }
.me-etapes li::before { content: counter(me); position: absolute; left: 0; top: 8px; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: var(--c); color: #fff; font-weight: 800; }
.me-etapes li:not(:last-child)::after { content: ''; position: absolute; left: 15px; top: 44px; bottom: 4px; width: 2px; background: var(--c); opacity: .25; }
.me-carte { background: #fff; border: 1px solid #dde6f1; border-radius: 16px; padding: 12px 14px; }
.me-carte b.t { display: block; margin-bottom: 2px; }
.me-b { display: inline-block; border: 1.5px solid #b7cbe4; background: #eef4fb; border-radius: 999px; padding: 0 9px; font-weight: 700; font-size: 13.5px; }
.me-parcours { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 0; }
.me-parcours div { border-radius: 16px; padding: 12px 8px; text-align: center; font-size: 13.5px; border: 2px solid; background: #fff; }
.me-parcours b { display: block; font: 800 26px Outfit, Inter, sans-serif; }
.me-grille { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; }
.me-essai label { display: flex; gap: 10px; align-items: flex-start; padding: 7px 0; cursor: pointer; }
.me-essai input { width: 18px; height: 18px; margin-top: 3px; accent-color: #0b4f94; flex: none; }
.me-note { margin-top: 12px; border-radius: 16px; padding: 12px 14px; background: #fff7e6; border: 1px solid #f5d28a; color: #5c3b00; }
@media (max-width: 480px) { .me-une h1 { font-size: 23px; } .me h2 small { display: none; } }
@media print {
  body > *:not(.me) { display: none !important; }
  .me { position: static; overflow: visible; background: #fff; font-size: 11pt; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .me-barre, .me-frise { display: none; }
  .me-carte, .me-parcours, .me-note { break-inside: avoid; }
  .me h2 { break-after: avoid; }
}
`;

const B = ({ children }) => <span className="me-b">{children}</span>;
const Etapes = ({ liste }) => <ol className="me-etapes">{liste.map(([t, x]) => <li key={t}><div className="me-carte"><b className="t">{t}</b>{x}</div></li>)}</ol>;

export default function ModeEmploiDS({ fermer }) {
  const ref = useRef(null);
  useEffect(() => {
    const avant = document.body.style.overflow, retour = document.activeElement;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    const touche = e => { if (e.key === 'Escape') fermer(); };
    window.addEventListener('keydown', touche);
    return () => { document.body.style.overflow = avant; window.removeEventListener('keydown', touche); retour?.focus?.(); };
  }, [fermer]);
  const aller = id => e => { e.preventDefault(); ref.current?.querySelector('#' + id)?.scrollIntoView({ behavior: 'smooth' }); };
  return createPortal(
    <div className="me" role="dialog" aria-modal="true" aria-label="Mode d’emploi : préparer un contrôle" tabIndex={-1} ref={ref} data-mode-emploi>
      <style>{CSS}</style>
      <div className="me-page">
        <div className="me-barre">
          <button type="button" className="me-btn" onClick={fermer} data-fermer-mode-emploi>← Retour</button>
          <button type="button" className="me-btn" onClick={() => window.print()}><Pic n="printer"/> Imprimer ou PDF</button>
        </div>
        <header className="me-une">
          <h1>Préparer un contrôle en 3 parcours</h1>
          <p>Quelques jours avant, chaque élève reçoit des exercices à son niveau. Après, vous voyez si l’entraînement a servi.</p>
          <nav className="me-frise" aria-label="Les trois moments">
            <a href="#me-avant" onClick={aller('me-avant')}><span><Pic n="compass"/></span>Avant</a>
            <a href="#me-eleve" onClick={aller('me-eleve')}><span><Pic n="user"/></span>L’élève</a>
            <a href="#me-apres" onClick={aller('me-apres')}><span><Pic n="chartup"/></span>Après</a>
          </nav>
        </header>

        <h2 style={{ '--c': '#475569' }}><Pic n="book"/> Ce qu’il vous faut</h2>
        <div className="me-grille">
          <div className="me-carte"><b className="t"><Pic n="file"/> Votre énoncé</b>Il n’est jamais mis en ligne sur la Paillasse.</div>
          <div className="me-carte"><b className="t"><Pic n="bulb"/> Une IA au choix</b>Claude, ChatGPT ou une autre.</div>
          <div className="me-carte"><b className="t"><Pic n="users"/> Une classe</b>Avec ses élèves, dans <B>Mes classes</B>.</div>
          <div className="me-carte"><b className="t"><Pic n="target"/> Pour le bilan</b>Votre correction faite dans <a href="/trajectoire.html" target="_blank" rel="noopener">Trajectoire</a>.</div>
        </div>

        <section style={{ '--c': '#0b4f94' }}>
          <h2 id="me-avant"><Pic n="compass"/> Avant le contrôle <small>une semaine avant</small></h2>
          <Etapes liste={[
            ['Ouvrir la préparation', <>Dans la classe, onglet <B>Donner du travail</B>, puis <B>Nouveau devoir ▾</B> et <B>Préparer un contrôle (3 parcours)</B>.</>],
            ['Télécharger le fichier pour l’IA', <>Dans « Comment faire ? », choisissez le niveau et la partie, cochez les chapitres, puis <B>Télécharger le fichier pour mon IA</B>.</>],
            ['Interroger votre IA', <>Donnez-lui ce fichier et votre énoncé, avec la phrase « Suis la consigne du fichier ». Retirez avant tout nom d’élève.</>],
            ['Coller la réponse', <>Collez tout le bloc, de « A : » jusqu’à la dernière ligne « Question … ». Ces lignes disent quel exercice prépare quelle question.</>],
            ['Relire, puis créer', <>L’IA ne connaît que les titres des exercices : vérifiez-les. Ajoutez un titre et, comme date limite, le jour du contrôle, puis <B>Créer le devoir</B>.</>],
          ]}/>
        </section>

        <section style={{ '--c': '#b45309' }}>
          <h2 id="me-eleve"><Pic n="user"/> Ce que voit l’élève <small>à la maison</small></h2>
          <div className="me-carte">Dès qu’il est connecté, son <b>accueil</b> affiche « Contrôle dans … jours », sa séance et un bouton <b>Commencer</b>. Il fait d’abord les <b>exercices repères</b>, sans regarder la correction. Le site lui conseille alors un parcours. Les parcours A et B peuvent s’ouvrir par deux ou trois « pas à pas » (codes PAS) : un exemple résolu, puis de moins en moins d’aide.</div>
          <div className="me-grille" style={{ marginTop: 12 }}>
            <div className="me-carte"><b className="t">Des séances</b>Quatre au plus, prévues 7, 5, 3 et 1 jours avant le contrôle, avec la méthode à suivre sur la feuille.</div>
            <div className="me-carte"><b className="t">Une jauge</b>« Questions du contrôle préparées : 12 sur 18 ». Une question compte si un de ses exercices est réussi sans la correction.</div>
            <div className="me-carte"><b className="t">À refaire</b>Ce qui a été réussi avec de l’aide revient deux jours plus tard.</div>
            <div className="me-carte"><b className="t">Un DS blanc</b>Six exercices en 15 minutes, les deux derniers jours ou dès que tout est fait.</div>
          </div>
          <div className="me-parcours">
            <div style={{ borderColor: '#93c5fd' }}><b style={{ color: '#1d4ed8' }}>A</b>au moins deux repères manqués</div>
            <div style={{ borderColor: '#5eead4' }}><b style={{ color: '#0f766e' }}>B</b>un seul repère manqué</div>
            <div style={{ borderColor: '#c4b5fd' }}><b style={{ color: '#6d28d9' }}>C</b>tous réussis</div>
          </div>
          <div className="me-carte">Sur papier : sous le devoir, <b>Parcours sur papier</b> donne les énoncés à imprimer ou à mettre en PDF, sans corrigés. L’élève les a aussi. Les valeurs sont les mêmes qu’à l’écran quand il ouvre l’exercice depuis sa préparation.</div>
          <div className="me-carte">Personne n’est enfermé : tous les parcours restent ouverts, et l’élève peut monter d’un cran.</div>
        </section>

        <section style={{ '--c': '#0b4f94' }}>
          <h2><Pic n="eye"/> Suivre la classe <small>sous le devoir</small></h2>
          <div className="me-grille">
            <div className="me-carte"><b className="t">Voir qui a fait quoi</b>Repères essayés, parcours conseillé, avancement.</div>
            <div className="me-carte"><b className="t">À reprendre en classe</b>Les exercices les plus ratés. La liste contient des noms : ne la projetez pas.</div>
            <div className="me-carte"><b className="t">⋮ Imprimer la feuille</b>Les codes à saisir dans « Ouvrir avec un code ».</div>
          </div>
        </section>

        <section style={{ '--c': '#15803d' }}>
          <h2 id="me-apres"><Pic n="chartup"/> Après le contrôle <small>copies corrigées</small></h2>
          <Etapes liste={[
            ['Exporter depuis Trajectoire', <>Version 3.24 ou plus récente : <B>Résultats</B>, <B>Par devoir</B>, puis <B>Exporter pour la Paillasse</B>.</>],
            ['Déposer le fichier', <>Sous le devoir, ouvrez <B>Après le DS</B>. Le fichier est lu sur votre ordinateur, il n’est pas envoyé au site.</>],
            ['Vérifier les questions', <>La case « Quel exercice préparait quelle question ? » est déjà remplie avec les lignes données à la création.</>],
            ['Relier les noms', <>Dans « Qui est qui ? ». Si les prénoms de la classe sont déjà saisis, il ne reste presque rien à faire.</>],
          ]}/>
          <div className="me-carte">Vous voyez, question par question, la réussite des élèves qui avaient fait l’exercice et celle des autres. Et pour chaque élève, sa note et l’écart à sa moyenne.</div>
          <div className="me-note"><b>Un indice, pas une preuve.</b> Les bons élèves s’entraînent souvent davantage. Avec moins de 3 élèves dans un groupe, ne concluez rien.</div>
        </section>

        <section className="me-essai" style={{ '--c': '#b45309' }}>
          <h2><Pic n="flask"/> Essayer d’abord avec une classe test</h2>
          <div className="me-carte">
            {['Créer une classe test et un compte élève dans une fenêtre privée.', 'Créer le devoir en suivant les étapes ci-dessus.', 'Côté élève, faire les repères et vérifier le parcours conseillé.', 'Rater un exercice, puis le retrouver dans « À reprendre en classe ».', 'Imprimer la feuille des parcours.']
              .map(t => <label key={t}><input type="checkbox"/><span>{t}</span></label>)}
          </div>
        </section>

        <div className="me-note">
          <b>À savoir.</b> Certains chapitres ont peu d’exercices, surtout en BTS. Ce parcours n’a pas encore été éprouvé avec une classe entière. Le fichier exporté contient des noms et des notes : supprimez-le après usage. Les prénoms saisis restent sur votre ordinateur.
        </div>
      </div>
    </div>, document.body);
}
