import fs from 'node:fs/promises';
import path from 'node:path';
import { toursData } from '../src/data/tours.js';

const configuredSiteUrl = process.env.VITE_SITE_URL || process.env.URL || process.env.DEPLOY_PRIME_URL || '';
const siteUrl = configuredSiteUrl.replace(/\/+$/, '');
const configuredApiBase = process.env.VITE_API_BASE || '/api';
const distDir = path.resolve(process.cwd(), 'dist');
const indexPath = path.join(distDir, 'index.html');
const escapeAttribute = (value) => String(value || '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function injectSeo(html, { title, description, routePath, image, jsonLd }) {
  const fullTitle = `${title} | VanTravelGeorgia`;
  const canonical = `${siteUrl}${routePath}`;
  const safeTitle = escapeAttribute(fullTitle);
  const safeDescription = escapeAttribute(description);
  const safeCanonical = escapeAttribute(canonical);
  const safeImage = escapeAttribute(image.startsWith('http') ? image : `${siteUrl}${image}`);
  const rewritten = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/i, `<meta name="description" content="${safeDescription}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${safeTitle}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${safeDescription}" />`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${safeCanonical}" />`)
    .replace(/<meta property="og:image" content="[^"]*"\s*\/?>/i, `<meta property="og:image" content="${safeImage}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${safeTitle}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${safeDescription}" />`)
    .replace(/<meta name="twitter:image" content="[^"]*"\s*\/?>/i, `<meta name="twitter:image" content="${safeImage}" />`);
  const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
  return rewritten.replace('</head>', `<meta property="og:url" content="${safeCanonical}" /><link rel="canonical" href="${safeCanonical}" /><script type="application/ld+json">${safeJsonLd}</script></head>`);
}

async function main() {
  const baseHtml = await fs.readFile(indexPath, 'utf8');
  if (siteUrl) {
    for (const tour of toursData) {
      const routePath = `/tour/${tour.id}`;
      const html = injectSeo(baseHtml, {
        title: tour.seoTitle || tour.title,
        description: tour.seoDescription || tour.description,
        image: tour.image,
        routePath,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: tour.title,
          description: tour.seoDescription || tour.description,
          serviceType: tour.category || 'Tour',
          areaServed: { '@type': 'Country', name: 'Georgia' },
          provider: { '@type': 'TravelAgency', name: 'VanTravelGeorgia' },
          offers: { '@type': 'Offer', price: tour.price, priceCurrency: tour.currency || 'USD' }
        }
      });
      const routeDir = path.join(distDir, 'tour', String(tour.id));
      await fs.mkdir(routeDir, { recursive: true });
      await fs.writeFile(path.join(routeDir, 'index.html'), html, 'utf8');
    }
    const apiBase = /^https?:\/\//i.test(configuredApiBase) ? configuredApiBase.replace(/\/+$/, '') : `${siteUrl}${configuredApiBase.startsWith('/') ? configuredApiBase : `/${configuredApiBase}`}`;
    await fs.writeFile(path.join(distDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${apiBase}/seo/sitemap.xml\n`, 'utf8');
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
