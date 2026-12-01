import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {SiteAnalytics} from './analytics/SiteAnalytics.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <>
    <App />
    <SiteAnalytics />
  </>
);
