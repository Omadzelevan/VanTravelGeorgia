import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/+$/, '');

export function useTours() {
  const { language } = useLanguage();
  const [tours, setTours] = useState([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/tours?language=${language}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Tour catalog unavailable')))
      .then((data) => { if (Array.isArray(data.tours)) { setTours(data.tours); setError(false); } })
      .catch((error) => { if (error.name !== 'AbortError') { setTours([]); setError(true); } })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [language]);
  return { tours, loading, error };
}
