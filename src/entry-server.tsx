import { renderToString } from 'react-dom/server';
import App from './App';

export { PAGES, SITE_URL } from './pages';
export const render = (path: string) => renderToString(<App initialPath={path} />);
