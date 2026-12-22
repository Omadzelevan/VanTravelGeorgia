import express from 'express';
import SiteSettings from '../models/SiteSettings.js';
import { requireAdminRole } from '../middleware/auth.js';
import { auditAdminAction } from '../middleware/auditAdminAction.js';

const router = express.Router();
const fields = ['phone', 'email', 'whatsapp', 'address', 'facebook', 'instagram', 'businessHours', 'businessHoursGe', 'businessHoursAr', 'currency', 'bannerTitle', 'bannerTitleGe', 'bannerTitleAr', 'bannerImage', 'cancellationPolicy', 'cancellationPolicyGe', 'cancellationPolicyAr', 'privacyPolicy', 'privacyPolicyGe', 'privacyPolicyAr', 'termsOfService', 'termsOfServiceGe', 'termsOfServiceAr'];
const pick = (body = {}) => Object.fromEntries(fields.filter((key) => key in body).map((key) => [key, body[key]]));
const envDefaults = () => ({
  phone: process.env.PUBLIC_CONTACT_PHONE || '', email: process.env.PUBLIC_CONTACT_EMAIL || '',
  whatsapp: process.env.PUBLIC_WHATSAPP_URL || '', address: process.env.PUBLIC_CONTACT_ADDRESS || '',
  facebook: process.env.PUBLIC_FACEBOOK_URL || '', instagram: process.env.PUBLIC_INSTAGRAM_URL || '',
  businessHours: process.env.PUBLIC_BUSINESS_HOURS || '', businessHoursGe: process.env.PUBLIC_BUSINESS_HOURS_GE || '', businessHoursAr: process.env.PUBLIC_BUSINESS_HOURS_AR || '', currency: process.env.DEFAULT_CURRENCY || 'USD',
  bannerTitle: '', bannerTitleGe: '', bannerTitleAr: '', bannerImage: '', cancellationPolicy: '', cancellationPolicyGe: '', cancellationPolicyAr: '', privacyPolicy: '', privacyPolicyGe: '', privacyPolicyAr: '', termsOfService: '', termsOfServiceGe: '', termsOfServiceAr: ''
});

function validate(settings) {
  const errors = [];
  if (settings.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email)) errors.push('Email address is invalid');
  if (settings.currency && !['USD', 'GEL', 'EUR'].includes(settings.currency)) errors.push('Currency must be USD, GEL or EUR');
  for (const key of ['whatsapp', 'facebook', 'instagram', 'bannerImage']) {
    if (settings[key] && key === 'bannerImage' && !isMediaUrl(settings[key])) errors.push(`${key} must use HTTPS`);
    else if (settings[key] && key !== 'bannerImage' && !/^https:\/\//i.test(settings[key])) errors.push(`${key} must use HTTPS`);
  }
  return errors;
}

function isMediaUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || (process.env.NODE_ENV !== 'production' && url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname));
  } catch { return false; }
}

router.get('/', async (_req, res, next) => {
  try {
    if (SiteSettings.db.readyState !== 1) return res.json({ success: true, settings: envDefaults() });
    const settings = await SiteSettings.findOne({ key: 'main' }).lean();
    res.json({ success: true, settings: { ...envDefaults(), ...(settings || {}) } });
  } catch (error) { next(error); }
});

router.put('/', requireAdminRole('admin'), auditAdminAction('site settings'), async (req, res, next) => {
  try {
    if (SiteSettings.db.readyState !== 1) return res.status(503).json({ success: false, message: 'Site settings require the database' });
    const data = pick(req.body);
    const errors = validate(data);
    if (errors.length) return res.status(400).json({ success: false, message: 'Settings are invalid', errors });
    const settings = await SiteSettings.findOneAndUpdate({ key: 'main' }, { $set: data, $setOnInsert: { key: 'main' } }, { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true });
    res.json({ success: true, settings });
  } catch (error) { next(error); }
});

export default router;
