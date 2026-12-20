import { tourTranslations } from '../data/tourTranslations.js';

const fields = ['title', 'location', 'duration', 'pickupLocation', 'imageAlt', 'description', 'highlights', 'included', 'excluded', 'weatherPlan', 'itinerary', 'seoTitle', 'seoDescription'];

export function localizeTour(tour, language = 'en') {
  if (!tour || language !== 'ge') return tour;
  const translated = tour._id ? {} : tourTranslations[tour.id] || {};
  const localized = { ...tour };
  for (const field of fields) {
    const storedTranslation = tour[`${field}Ge`];
    if (storedTranslation !== undefined && storedTranslation !== null && storedTranslation !== '') localized[field] = storedTranslation;
    else if (translated[field] !== undefined) localized[field] = translated[field];
    else localized[field] = Array.isArray(tour[field]) ? [] : '';
  }
  return localized;
}
