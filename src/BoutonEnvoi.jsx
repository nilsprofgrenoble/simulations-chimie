import { styleBouton } from './commun';

export function BoutonEnvoi({ env, pret, vide, point }) {
  const actif = pret && env.change && !env.envoi;
  return <>
    <button type="button" data-envoyer onClick={() => env.partir(point())} disabled={!actif} style={{ ...styleBouton(true, actif ? '#15803d' : '#64748b'), width: '100%', minHeight: 52, fontSize: 17, marginTop: 12 }}>
      {env.envoi ? 'Envoi…' : !pret ? (env.deja ? 'Réponse envoyée' : vide) : env.deja ? (env.change ? 'Changer ma réponse' : 'Réponse envoyée') : 'Envoyer ma réponse'}</button>
    <div role="status" style={{ fontSize: 15, fontWeight: 700, margin: '8px 0', color: env.msg ? '#b91c1c' : '#15803d' }}>{env.msg || (env.deja && !(pret && env.change) ? 'Réponse envoyée. Regarde le tableau.' : '')}</div>
  </>;
}
