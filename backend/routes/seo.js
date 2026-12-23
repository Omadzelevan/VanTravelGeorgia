import express from 'express';
import ContentItem from '../models/ContentItem.js';
import { getPublishedTours } from '../utils/toursCatalog.js';

const router = express.Router();
const xmlEscape = (value) => String(value).replace(/[<>&"']/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char]);

router.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const baseUrl = String(process.env.PUBLIC_SITE_URL || '').replace(/\/+$/, '');
    if (!baseUrl) return res.status(503).type('text/plain').send('PUBLIC_SITE_URL is not configured');
    if (process.env.NODE_ENV === 'production' && ContentItem.db.readyState !== 1) return res.status(503).type('text/plain').send('Sitemap content is temporarily unavailable');
    const tours = await getPublishedTours();
    const posts = ContentItem.db.readyState === 1
      ? await ContentItem.find({ kind: 'post', status: 'published' }).select('slug updatedAt language').lean()
      : [];
    const pages = [
      { path: '/', priority: '1.0' },
      { path: '/blog', priority: '0.6' },
      ...tours.map((tour) => ({ path: `/tour/${tour.id}`, modified: tour.updatedAt, priority: '0.8' })),
      ...posts.map((post) => ({ path: `/blog/${encodeURIComponent(post.slug)}${post.language === 'ar' ? '?lang=ar' : post.language === 'ge' ? '?lang=ka' : ''}`, modified: post.updatedAt, priority: '0.7' }))
    ];
    for (const page of [...pages]) {
      if (!page.path.startsWith("/blog/")) pages.push(...["ka","ar"].map(lang => ({ ...page, path: page.path + "?lang=" + lang })));
    }
    const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((page) => `  <url><loc>${xmlEscape(`${baseUrl}${page.path}`)}</loc>${page.modified ? '<lastmod>' + new Date(page.modified).toISOString() + '</lastmod>' : ''}<changefreq>weekly</changefreq><priority>${page.priority}</priority></url>`).join('\n')}\n</urlset>\n`;
    res.set('Cache-Control', 'public, max-age=300').type('application/xml').send(body);
  } catch (error) { next(error); }
});

export default router;
