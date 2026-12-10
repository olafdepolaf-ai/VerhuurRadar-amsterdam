import React from 'react';
import { language, t } from './language';

function updatePageLanguage() {
  document.documentElement.lang = language;
  document.title = t('VerhuurBuur – Vakantieverhuurvergunningen in Amsterdam', 'VerhuurBuur – Holiday rental permits in Amsterdam');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t(
    'Bekijk wie in jouw buurt een vergunning heeft voor tijdelijke vakantieverhuur in Amsterdam.',
    'Explore holiday rental permits near an address in Amsterdam.'
  ));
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
