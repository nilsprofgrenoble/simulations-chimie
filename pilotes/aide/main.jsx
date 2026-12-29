// Page d'essai autonome du pilote « L'aide qui s'efface » (hors du site). Construction : node pilotes/aide/construire.mjs
import { createRoot } from 'react-dom/client';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/outfit/latin-700.css';
import '@fontsource/outfit/latin-800.css';
import { PictosSprite } from '../../src/Pictos';
import AideEfface from '../../src/AideEfface';

createRoot(document.getElementById('root')).render(<><style>{'html,body{margin:0;background:#f8fafc}sub{font-size:.72em}'}</style><PictosSprite/><AideEfface/></>);
