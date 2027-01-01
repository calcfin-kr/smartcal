import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { HASH_PATHS } from './pages';
import './index.css';

const target = HASH_PATHS[window.location.hash.slice(1)];
if (target === '/privacy/') {
  window.location.replace(target);
} else {
  if (target) window.history.replaceState(null, '', target);
  // 미리 만들어 둔 HTML은 검색엔진과 첫 화면용입니다. 날짜와 저장된 기록이 달라질 수 있어 새로 그립니다.
  createRoot(document.getElementById('root')!).render(<App initialPath={window.location.pathname} />);
}
