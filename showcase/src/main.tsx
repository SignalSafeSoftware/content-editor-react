import { createRoot } from 'react-dom/client';
import '@signalsafe/content-editor-react/styles.css';
import '../showcase.css';
import { App } from './app/App';

const root = document.getElementById('root');
if (!root) throw new Error('Missing showcase root.');
createRoot(root).render(<App />);
