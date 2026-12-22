import { toursAr } from '../data/toursAr.js';
import { tourTranslations } from '../data/tourTranslations.js';

const fields = ['title', 'location', 'duration', 'pickupLocation', 'imageAlt', 'description', 'highlights', 'included', 'excluded', 'weatherPlan', 'itinerary', 'seoTitle', 'seoDescription'];

export function localizeTour(tour, language = 'en') {
  if (tour && language === 'ar') {
    const localized = { ...tour };
    const demo = tour._id ? null : toursAr[tour.id];
    for (const field of fields) {
      const value = tour[field + 'Ar'];
      if (value?.length) localized[field] = value;
      else if (demo?.[field]) localized[field] = demo[field];
    }
    return localized;
  }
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
