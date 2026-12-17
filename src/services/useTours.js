import { useEffect, useState } from 'react';
import { toursData } from '../data/tours.js';
import { localizeTour } from '../utils/localizeTour.js';
import { useLanguage } from '../context/LanguageContext';

const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/+$/, '');

export function useTours() {
  const { language } = useLanguage();
  const [tours, setTours] = useState(toursData);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/tours?language=${language}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Tour catalog unavailable')))
      .then((data) => { if (Array.isArray(data.tours)) setTours(data.tours); })
      .catch((error) => { if (error.name !== 'AbortError') setTours(toursData); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [language]);
  return { tours: tours.map((tour) => localizeTour(tour, language)), loading };
}
