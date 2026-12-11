import { renderToString } from 'react-dom/server';
import { App } from './App.jsx';
import { content, routes, notFound } from './routes.js';

export { getMetadata } from './metadata.js';
export { content, routes, notFound };

export function render(route) {
  return renderToString(<App route={route} />);
}
