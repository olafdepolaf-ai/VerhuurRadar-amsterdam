import React from 'react';
import { language, t } from './language';

function updatePageLanguage() {
  document.documentElement.lang = language;
  const isStatistics = window.location.pathname === '/statistieken';
  document.title = isStatistics
    ? t('Statistieken per wijk – VerhuurBuur', 'Neighbourhood statistics – VerhuurBuur')
    : t('VerhuurBuur – Vakantieverhuurvergunningen in Amsterdam', 'VerhuurBuur – Holiday rental permits in Amsterdam');
  document.querySelector('meta[name="description"]')?.setAttribute('content', isStatistics
    ? t('Bekijk verleende vakantieverhuurvergunningen per Amsterdamse wijk en jaar.', 'Explore granted holiday rental permits by Amsterdam neighbourhood and year.')
    : t('Bekijk openbare registraties van verleende vakantieverhuurvergunningen in Amsterdam.', 'Explore public holiday rental permit records near an address in Amsterdam.'));
  const title = document.title;
  const description = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
  document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title);
  document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);
  document.querySelector('meta[property="og:locale"]')?.setAttribute('content', language === 'en' ? 'en_GB' : 'nl_NL');
}
updatePageLanguage();
window.addEventListener('verhuurbuur-language-change', updatePageLanguage);
import './index.css';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import { ACTIVE_THEME } from './theme';

document.documentElement.dataset.theme = ACTIVE_THEME;

// Force Update: 1722424800000

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
