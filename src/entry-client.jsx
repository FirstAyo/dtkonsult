import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import './styles.css';
import { App } from './App.jsx';
import { getRoute } from './routes.js';

const root = document.getElementById('root');
const route = getRoute(window.location.pathname);
const app = <App route={route} />;

if (root.firstElementChild) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
