import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import Admin from './Admin.tsx';
import { readGuestFromUrl } from './guest';
import './index.css';

const firstSegment = window.location.pathname.split('/').filter(Boolean)[0]?.toLowerCase();

createRoot(document.getElementById('root')!).render(
  firstSegment === 'admin' ? <Admin /> : <App guest={readGuestFromUrl()} />,
);
