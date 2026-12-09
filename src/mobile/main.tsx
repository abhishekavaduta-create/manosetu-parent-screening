import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LanguageProvider } from '../i18n/LanguageContext';
import MobileApp from './MobileApp';
import './mobile.css';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <LanguageProvider>
        <MobileApp />
      </LanguageProvider>
    </StrictMode>
  );
}
