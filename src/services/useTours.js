import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/+$/, '');

// Concurrent consumers share one request. Remounting later fetches fresh publication data.
const pending = new Map();
function fetchCatalog(language) {
  if (!pending.has(language)) {
    const request = fetch(`${API_BASE}/tours?language=${language}`, { signal: AbortSignal.timeout(15000) })
      .then(async response => {
        const data = await response.json();
        if (!response.ok || !Array.isArray(data.tours)) throw new Error('Tour catalog unavailable');
        return { tours: data.tours, preview: false };
      })
      .finally(() => pending.delete(language));
    pending.set(language, request);
  }
  return pending.get(language);
}

// The API can be unreachable while the static site is up. Keep the tours,
// booking references and 3D explore usable with the bundled demo catalog,
// which is labelled as preview so it is never mistaken for live offers.
async function localCatalog(language) {
  const [catalog, localizer] = await Promise.all([import('../data/tours.js'), import('../utils/localizeTour.js')]);
  return {
    tours: catalog.toursData.map(tour => localizer.localizeTour({ ...tour, demo: true }, language)),
    preview: true
  };
}

export function useTours() {
  const { language } = useLanguage();
  const [result, setResult] = useState(null);
  useEffect(() => {
    let current = true;
    fetchCatalog(language)
      .catch(() => localCatalog(language))
      .then(
        ({ tours, preview }) => { if (current) setResult({ language, tours, error: false, preview }); },
        () => { if (current) setResult({ language, tours: [], error: true, preview: false }); }
      );
    return () => { current = false; };
  }, [language]);
  return result?.language === language ? { ...result, loading: false } : { tours: [], loading: true };
}
