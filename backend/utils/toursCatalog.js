import { toursData } from '../../src/data/tours.js';
import Tour from '../models/Tour.js';
import { tourTranslations } from '../../src/data/tourTranslations.js';
import { localizeTour } from '../../src/utils/localizeTour.js';

const translationFieldNames = ['title', 'location', 'duration', 'pickupLocation', 'imageAlt', 'description', 'highlights', 'included', 'excluded', 'weatherPlan', 'itinerary', 'seoTitle', 'seoDescription'];
export const toursCatalog = process.env.NODE_ENV === 'production' ? [] : toursData.map((tour) => ({
  ...tour, demo: true, currency: 'USD', published: true,
  ...Object.fromEntries(translationFieldNames.filter((field) => tourTranslations[tour.id]?.[field] !== undefined).map((field) => [`${field}Ge`, tourTranslations[tour.id][field]]))
}));

export async function getTourById(tourId, language = 'en') {
  const normalizedId = Number(tourId);
  if (!Number.isInteger(normalizedId)) return null;
  if (Tour.db.readyState === 1) {
    const storedTour = await Tour.findOne({ id: normalizedId, published: true }).lean();
    if (storedTour) return localizeTour(storedTour, language);
    const hiddenTour = await Tour.exists({ id: normalizedId, published: false });
    if (hiddenTour) return null;
  }
  return localizeTour(toursCatalog.find((tour) => tour.id === normalizedId) || null, language);
}

export async function getPublishedTours(language = 'en') {
  if (Tour.db.readyState !== 1) return toursCatalog.map((tour) => localizeTour(tour, language));
  if (process.env.NODE_ENV === 'production') {
    const published = await Tour.find({ published: true }).sort({ id: 1 }).lean();
    return published.map((tour) => localizeTour(tour, language));
  }
  const stored = await Tour.find().lean();
  const byId = new Map(stored.map((tour) => [tour.id, tour]));
  const defaults = toursCatalog.map((tour) => byId.get(tour.id) || tour).filter((tour) => tour.published !== false);
  const defaultIds = new Set(toursCatalog.map((tour) => tour.id));
  const extraTours = stored.filter((tour) => !defaultIds.has(tour.id) && tour.published);
  return [...defaults, ...extraTours].sort((a, b) => a.id - b.id).map((tour) => localizeTour(tour, language));
}
