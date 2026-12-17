import express from 'express';
import ContentItem from '../models/ContentItem.js';
import { requireAdminRole } from '../middleware/auth.js';
import { auditAdminAction } from '../middleware/auditAdminAction.js';

const router = express.Router();
const editableFields = ['kind', 'slug', 'language', 'title', 'excerpt', 'body', 'coverImage', 'imageAlt', 'seoTitle', 'seoDescription', 'displayName', 'location', 'rating', 'sourceUrl', 'consentConfirmed', 'response', 'status'];
const pick = (body = {}) => Object.fromEntries(editableFields.filter((key) => key in body).map((key) => [key, body[key]]));

function validationErrors(item) {
  const errors = [];
  if (!['post', 'review'].includes(item.kind)) errors.push('Choose a post or review');
  if (!['en', 'ge'].includes(item.language)) errors.push('Choose English or Georgian');
  if (!['draft', 'published', 'hidden'].includes(item.status)) errors.push('Invalid publication status');
  if (item.kind === 'post') {
    if (!item.title?.trim() || !item.slug?.trim() || !item.body?.trim()) errors.push('Posts need a title, slug and text');
  } else {
    if (!item.displayName?.trim() || !item.body?.trim()) errors.push('Reviews need a display name and text');
    if (!Number.isInteger(Number(item.rating)) || item.rating < 1 || item.rating > 5) errors.push('Rating must be 1–5');
    if (item.status === 'published' && (!item.consentConfirmed || !isHttpsUrl(item.sourceUrl))) errors.push('A review needs recorded customer consent and a source link before publishing');
  }
  if (item.coverImage && !isMediaUrl(item.coverImage)) errors.push('Image URL must use HTTPS');
  if (item.kind === 'review' && item.sourceUrl && !isHttpsUrl(item.sourceUrl)) errors.push('Review source link must use HTTPS');
  return errors;
}

function isHttpsUrl(value) {
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}
function isMediaUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || (process.env.NODE_ENV !== 'production' && url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname));
  } catch { return false; }
}

router.get('/manage', requireAdminRole('admin', 'editor'), async (req, res, next) => {
  try {
    if (ContentItem.db.readyState !== 1) return res.status(503).json({ success: false, message: 'Content manager requires the database' });
    const filter = {};
    if (['post', 'review'].includes(req.query.kind)) filter.kind = req.query.kind;
    if (['draft', 'published', 'hidden'].includes(req.query.status)) filter.status = req.query.status;
    const items = await ContentItem.find(filter).sort({ updatedAt: -1 }).limit(500).lean();
    res.json({ success: true, items });
  } catch (error) { next(error); }
});

router.post('/manage', requireAdminRole('admin', 'editor'), auditAdminAction('content'), async (req, res, next) => {
  try {
    if (ContentItem.db.readyState !== 1) return res.status(503).json({ success: false, message: 'Content manager requires the database' });
    const data = pick(req.body);
    data.status = data.status || 'draft';
    if (req.admin.role !== 'admin' && data.status === 'published') return res.status(403).json({ success: false, message: 'An administrator must approve publication' });
    const errors = validationErrors(data);
    if (errors.length) return res.status(400).json({ success: false, message: 'Content is incomplete', errors });
    if (data.status === 'published') data.publishedAt = new Date();
    const item = await ContentItem.create(data);
    res.locals.auditResourceId = item.id;
    res.status(201).json({ success: true, item });
  } catch (error) { next(error); }
});

router.put('/manage/:id', requireAdminRole('admin', 'editor'), auditAdminAction('content'), async (req, res, next) => {
  try {
    if (ContentItem.db.readyState !== 1) return res.status(503).json({ success: false, message: 'Content manager requires the database' });
    const item = await ContentItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Content item not found' });
    const changes = pick(req.body);
    const candidate = { ...item.toObject(), ...changes };
    if (req.admin.role !== 'admin') {
      if (changes.status === 'published' && item.status !== 'published') return res.status(403).json({ success: false, message: 'An administrator must approve publication' });
      if (item.status === 'published' && changes.status !== 'hidden') candidate.status = 'draft';
    }
    const errors = validationErrors(candidate);
    if (errors.length) return res.status(400).json({ success: false, message: 'Content is incomplete', errors });
    if (changes.status === 'published' && item.status !== 'published') item.publishedAt = new Date();
    if (req.admin.role !== 'admin' && item.status === 'published' && changes.status !== 'hidden') changes.status = 'draft';
    Object.assign(item, changes);
    await item.save();
    res.json({ success: true, item });
  } catch (error) { next(error); }
});

router.get('/posts', async (_req, res, next) => {
  try {
    if (ContentItem.db.readyState !== 1) return res.json({ success: true, posts: [] });
    const posts = await ContentItem.find({ kind: 'post', status: 'published' }).sort({ publishedAt: -1 }).lean();
    res.json({ success: true, posts });
  } catch (error) { next(error); }
});

router.get('/posts/:slug', async (req, res, next) => {
  try {
    if (ContentItem.db.readyState !== 1) return res.status(503).json({ success: false, message: 'Content is temporarily unavailable' });
    const language = req.query.language === 'ge' ? 'ge' : 'en';
    const post = await ContentItem.findOne({ kind: 'post', status: 'published', language, slug: String(req.params.slug).toLowerCase() }).lean();
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    res.json({ success: true, post });
  } catch (error) { next(error); }
});

router.get('/reviews', async (_req, res, next) => {
  try {
    if (ContentItem.db.readyState !== 1) return res.json({ success: true, reviews: [] });
    const reviews = await ContentItem.find({ kind: 'review', status: 'published', consentConfirmed: true, sourceUrl: /^https:\/\// }).sort({ publishedAt: -1 }).lean();
    res.json({ success: true, reviews });
  } catch (error) { next(error); }
});

export default router;
