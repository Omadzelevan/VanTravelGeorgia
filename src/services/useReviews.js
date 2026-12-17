import { useEffect, useState } from 'react';
const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/+$/, '');
export function useReviews() {
  const [reviews, setReviews] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/content/reviews`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Reviews unavailable')))
      .then((data) => setReviews(data.reviews || []))
      .catch((error) => { if (error.name !== 'AbortError') setReviews([]); });
    return () => controller.abort();
  }, []);
  return reviews;
}
