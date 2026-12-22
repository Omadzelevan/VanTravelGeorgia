import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { toursData } from '../data/tours.js';
import { localizeTour } from '../utils/localizeTour.js';

const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/+$/, '');

// Concurrent consumers share one request. Remounting later fetches fresh publication data.
const pending = new Map();
function fetchCatalog(language) {
  if (!pending.has(language)) {
    const request = fetch(`${API_BASE}/tours?language=${language}`, { signal: AbortSignal.timeout(15000) })
      .then(async response => {
        const data = await response.json();
        if (!response.ok || !Array.isArray(data.tours)) throw new Error('Tour catalog unavailable');
        return data.tours;
      })
      .finally(() => pending.delete(language));
    pending.set(language, request);
  }
  return pending.get(language);
}

export function useTours() {
  const { language } = useLanguage();
  const [result, setResult] = useState(null);
  useEffect(() => {
    let current = true;
    fetchCatalog(language).then(
      tours => { if (current) setResult({ language, tours, error: false, preview: false }); },
      () => {
        if (!current) return;
        if (import.meta.env.DEV) {
          const previewTours=toursData.map(tour=>localizeTour({...tour,demo:true},language));
          setResult({ language, tours: previewTours, error: false, preview: true });
          return;
        }
        setResult({ language, tours: [], error: true, preview: false });
      }
    );
    return () => { current = false; };
  }, [language]);
  return result?.language === language ? { ...result, loading: false } : { tours: [], loading: true };
}
