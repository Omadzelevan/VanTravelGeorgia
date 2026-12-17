import express from 'express';
import MediaAsset from '../models/MediaAsset.js';
import Tour from '../models/Tour.js';
import ContentItem from '../models/ContentItem.js';
import SiteSettings from '../models/SiteSettings.js';
import { requireAdminRole } from '../middleware/auth.js';
import { auditAdminAction } from '../middleware/auditAdminAction.js';

const router = express.Router();
const MAX_SIZE = 8 * 1024 * 1024;
const MIME_SIGNATURES = [
  { type: 'image/jpeg', test: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: 'image/png', test: (b) => b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
  { type: 'image/webp', test: (b) => b.length >= 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' }
];

function readImage(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let oversized = false;
    req.on('data', (chunk) => {
      if (oversized) return;
      size += chunk.length;
      if (size > MAX_SIZE) {
        oversized = true;
        reject(Object.assign(new Error('Image must be 8 MB or smaller'), { statusCode: 413 }));
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

router.get('/manage', requireAdminRole('admin', 'editor'), async (_req, res, next) => {
  try {
    const assets = await MediaAsset.find().select('-data').sort({ createdAt: -1 }).limit(200).lean();
    res.json({ success: true, assets });
  } catch (error) { next(error); }
});

router.post('/manage', requireAdminRole('admin', 'editor'), auditAdminAction('media'), async (req, res, next) => {
  try {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(req.headers['content-type'])) return res.status(415).json({ success: false, message: 'Upload a JPEG, PNG or WebP image' });
    const data = await readImage(req);
    if (!data.length) return res.status(400).json({ success: false, message: 'Image file is empty' });
    if (Number(req.headers['content-length']) > MAX_SIZE) return res.status(413).json({ success: false, message: 'Image must be 8 MB or smaller' });
    const detected = MIME_SIGNATURES.find(({ test }) => test(data));
    if (!detected || detected.type !== req.headers['content-type']) return res.status(415).json({ success: false, message: 'Image contents do not match the selected file type' });
    const rawName = decodeURIComponent(String(req.headers['x-file-name'] || 'image')).replace(/[\\/\0]/g, '').trim();
    const originalName = rawName.slice(-180) || 'image';
    const asset = await MediaAsset.create({ originalName, contentType: detected.type, size: data.length, data, uploadedBy: req.admin.username });
    res.locals.auditResourceId = asset.id;
    res.status(201).json({ success: true, asset: { id: asset.id, originalName, contentType: asset.contentType, size: asset.size, createdAt: asset.createdAt } });
  } catch (error) { next(error); }
});

router.delete('/manage/:id', requireAdminRole('admin'), auditAdminAction('media'), async (req, res, next) => {
  try {
    if (!mongooseId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid media ID' });
    const assetUrl = `/api/media/${req.params.id}`;
    const escaped = assetUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const reference = new RegExp(`${escaped}(?:[?#]|$)`);
    const [tour, post, settings] = await Promise.all([
      Tour.findOne({ $or: [{ image: reference }, { gallery: reference }] }).select('_id').lean(),
      ContentItem.findOne({ coverImage: reference }).select('_id').lean(),
      SiteSettings.findOne({ bannerImage: reference }).select('_id').lean()
    ]);
    if (tour || post || settings) return res.status(409).json({ success: false, message: 'This image is still used on the website' });
    const result = await MediaAsset.findByIdAndDelete(req.params.id);
    if (!result) return res.status(404).json({ success: false, message: 'Image not found' });
    res.json({ success: true });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongooseId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid media ID' });
    const asset = await MediaAsset.findById(req.params.id).select('contentType data size').lean();
    if (!asset) return res.status(404).json({ success: false, message: 'Image not found' });
    const stored = asset.data;
    const data = Buffer.isBuffer(stored) ? Buffer.from(stored) : Buffer.from(stored?.buffer || stored);
    res.set({ 'Content-Type': asset.contentType, 'Content-Length': String(asset.size), 'Cache-Control': 'public, max-age=2592000, immutable', 'X-Content-Type-Options': 'nosniff' });
    res.send(data);
  } catch (error) { next(error); }
});

function mongooseId(value) { return /^[a-f\d]{24}$/i.test(value); }

export default router;
