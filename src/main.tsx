import { scheduleBackgroundDownload } from './offline/coreCache';
import { startAppUpdates } from './offline/appUpdate';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { App } from './app/App';
import { applyFontSize, getFontSize } from './app/fontSize';
import './app/global.css';

applyFontSize(getFontSize());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);

startAppUpdates();
scheduleBackgroundDownload();
