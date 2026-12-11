import React, { useEffect, useState } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import VerhuurRadarApp from './VerhuurRadarApp';
import { t } from './language';

const StatisticsPage = React.lazy(() => import('./components/StatisticsPage'));

function App() {
  const [, updateLanguage] = useState(0);
  useEffect(() => {
    const update = () => updateLanguage(value => value + 1);
    window.addEventListener('verhuurbuur-language-change', update);
    return () => window.removeEventListener('verhuurbuur-language-change', update);
  }, []);
  return (
    <ErrorBoundary>
      {window.location.pathname === '/statistieken'
        ? <React.Suspense fallback={<p className="p-6">{t('Statistieken laden…', 'Loading statistics…')}</p>}><StatisticsPage /></React.Suspense>
        : <VerhuurRadarApp />}
    </ErrorBoundary>
  );
}

export default App;
