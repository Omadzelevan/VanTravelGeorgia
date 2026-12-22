import express from 'express';
import { destinations } from '../../src/data/destinations.js';
import Tour from '../models/Tour.js';
import { requireAdminRole } from '../middleware/auth.js';
import { auditAdminAction } from '../middleware/auditAdminAction.js';
import { getPublishedTours, getTourById, toursCatalog } from '../utils/toursCatalog.js';

const router = express.Router();
const editableFields = ['title', 'titleGe', 'titleAr', 'location', 'locationGe', 'locationAr', 'duration', 'durationGe', 'durationAr', 'pickupLocation', 'pickupLocationGe', 'pickupLocationAr', 'groupSizeMin', 'groupSizeMax', 'difficulty', 'weatherPlan', 'weatherPlanGe', 'weatherPlanAr', 'price', 'currency', 'category', 'image', 'imageAlt', 'imageAltGe', 'imageAltAr', 'videoUrl', 'description', 'descriptionGe', 'descriptionAr', 'highlights', 'highlightsGe', 'highlightsAr', 'included', 'includedGe', 'includedAr', 'excluded', 'excludedGe', 'excludedAr', 'itinerary', 'itineraryGe', 'itineraryAr', 'gallery', 'seoTitle', 'seoTitleGe', 'seoTitleAr', 'seoDescription', 'seoDescriptionGe', 'seoDescriptionAr', 'published'];

function pickTourFields(body = {}) {
  return Object.fromEntries(editableFields.filter((key) => key in body).map((key) => [key, body[key]]));
}

function validateTour(data) {
  const errors = [];
  for (const key of ['title', 'titleGe', 'location', 'locationGe', 'duration', 'durationGe', 'category', 'image', 'description', 'descriptionGe']) {
    if (typeof data[key] !== 'string' || !data[key].trim()) errors.push(`${key} is required`);
  }
  if (!Number.isFinite(Number(data.price)) || Number(data.price) < 0) errors.push('price must be zero or greater');
  if (!['mountain', 'wine', 'sea', 'culture', 'city', 'other'].includes(data.category)) errors.push('category is invalid');
  if (data.currency && !['USD', 'GEL', 'EUR'].includes(data.currency)) errors.push('currency must be USD, GEL or EUR');
  for (const key of ['gallery', 'highlights', 'highlightsGe', 'highlightsAr', 'included', 'includedGe', 'includedAr', 'excluded', 'excludedGe', 'excludedAr', 'itinerary', 'itineraryGe', 'itineraryAr']) {
    if (data[key] !== undefined && !Array.isArray(data[key])) errors.push(`${key} must be a list`);
  }
  if (data.groupSizeMin != null && (!Number.isInteger(Number(data.groupSizeMin)) || Number(data.groupSizeMin) < 1 || Number(data.groupSizeMin) > 20)) errors.push('Minimum group size must be between 1 and 20');
  if (data.groupSizeMax != null && (!Number.isInteger(Number(data.groupSizeMax)) || Number(data.groupSizeMax) > 20 || Number(data.groupSizeMax) < Number(data.groupSizeMin || 1))) errors.push('Maximum group size must be 20 or less and no smaller than the minimum');
  if (data.difficulty && !['easy', 'moderate', 'challenging'].includes(data.difficulty)) errors.push('Difficulty is invalid');
  if (data.published !== undefined && typeof data.published !== 'boolean') errors.push('published must be true or false');
  if (data.videoUrl && !/^https:\/\//i.test(data.videoUrl)) errors.push('videoUrl must use HTTPS');
  if (data.image && !isMediaUrl(data.image)) errors.push('image must use HTTPS');
  if (Array.isArray(data.gallery) && data.gallery.some((url) => !isMediaUrl(url))) errors.push('Gallery image URLs must use HTTPS');
  return errors;
}

const bundledImages = new Set(destinations.flatMap(place => place.gallery));

function isMediaUrl(value) {
  if (bundledImages.has(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || (process.env.NODE_ENV !== 'production' && url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname));
  } catch { return false; }
}

router.get('/manage/list', requireAdminRole('admin', 'editor'), async (_req, res, next) => {
  try {
    if (Tour.db.readyState !== 1) return res.status(503).json({ success: false, message: 'Content manager requires the database' });
    const saved = await Tour.find().sort({ id: 1 }).lean();
    const savedById = new Map(saved.map((tour) => [tour.id, tour]));
    const defaults = toursCatalog.map((tour) => savedById.get(tour.id) || tour);
    const ids = new Set(toursCatalog.map((tour) => tour.id));
    res.json({ success: true, tours: [...defaults, ...saved.filter((tour) => !ids.has(tour.id))].sort((a, b) => a.id - b.id) });
  } catch (error) { next(error); }
});

router.post('/manage', requireAdminRole('admin', 'editor'), auditAdminAction('tour'), async (req, res, next) => {
  try {
    if (Tour.db.readyState !== 1) return res.status(503).json({ success: false, message: 'Content manager requires the database' });
    const data = pickTourFields(req.body);
    if (req.admin.role !== 'admin' && data.published) return res.status(403).json({ success: false, message: 'An administrator must approve publication' });
    data.published ??= false;
    const errors = validateTour(data);
    if (errors.length) return res.status(400).json({ success: false, message: 'Tour details are invalid', errors });
    const highest = await Tour.findOne().sort({ id: -1 }).select('id').lean();
    const id = Math.max(highest?.id || 0, toursCatalog.at(-1)?.id || 0) + 1;
    const tour = await Tour.create({ ...data, id, price: Number(data.price) });
    res.locals.auditResourceId = String(id);
    res.status(201).json({ success: true, tour });
  } catch (error) { next(error); }
});

router.put('/manage/:id', requireAdminRole('admin', 'editor'), auditAdminAction('tour'), async (req, res, next) => {
  try {
    if (Tour.db.readyState !== 1) return res.status(503).json({ success: false, message: 'Content manager requires the database' });
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ success: false, message: 'Invalid tour ID' });
    const existing = await Tour.findOne({ id });
    const current = existing?.toObject() || toursCatalog.find((tour) => tour.id === id);
    if (!current) return res.status(404).json({ success: false, message: 'Tour not found' });
    const data = { ...pickTourFields(current), ...pickTourFields(req.body) };
    if (req.admin.role !== 'admin') {
      if (!current.published && data.published) return res.status(403).json({ success: false, message: 'An administrator must approve publication' });
      data.published = false;
    }
    const errors = validateTour(data);
    if (errors.length) return res.status(400).json({ success: false, message: 'Tour details are invalid', errors });
    const tour = await Tour.findOneAndUpdate({ id }, { ...data, id, price: Number(data.price) }, { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true });
    res.json({ success: true, tour });
  } catch (error) { next(error); }
});

router.get('/', async (req, res, next) => {
  try { res.json({ success: true, tours: await getPublishedTours(['ge', 'ar'].includes(req.query.language) ? req.query.language : 'en') }); }
  catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const tour = await getTourById(req.params.id, ['ge', 'ar'].includes(req.query.language) ? req.query.language : 'en');
    if (!tour) return res.status(404).json({ success: false, message: 'Tour not found' });
    res.json({ success: true, tour });
  } catch (error) { next(error); }
});

export default router;
