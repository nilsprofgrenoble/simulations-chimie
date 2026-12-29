import { createRoot } from 'react-dom/client';
import '@fontsource/outfit/latin-700.css';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import './cartes.css';
import { PageCartes } from './PageCartes';

createRoot(document.getElementById('root')).render(<PageCartes />);
