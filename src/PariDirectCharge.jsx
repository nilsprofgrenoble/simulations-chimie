// Le pari en direct côté élève n'est chargé que pendant une séance : la page d'accueil ne s'alourdit pas.
import { lazy, Suspense } from 'react';
const Eleve = lazy(() => import('./PariDirect').then(m => ({ default: m.PariDirectEleve })));
export const PariDirectEleve = props => <Suspense fallback={null}><Eleve {...props}/></Suspense>;
