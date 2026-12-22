import fs from 'node:fs/promises';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createServer, loadEnv } from 'vite';

const env = loadEnv('production', process.cwd());
const origin = env.VITE_SITE_URL || process.env.URL || process.env.DEPLOY_PRIME_URL;
const site = origin ? new URL(origin).origin : '';
const shell = await fs.readFile('dist/index.html','utf8');
await fs.writeFile('dist/app.html', shell);
const vite = await createServer({
  configFile:false, optimizeDeps:{noDiscovery:true}, mode:'production', appType:'custom', esbuild:{jsx:'automatic'},
  server:{middlewareMode:true, hmr:false, watch:null}
});
try {
  const {default:App} = await vite.ssrLoadModule('/src/App.jsx');
  for (const lang of ['en','ka','ar']) {
    const ka = lang === 'ka';
    const ar = lang === 'ar';
    const path = ar ? '/?lang=ar' : ka ? '/?lang=ka' : '/';
    const markup = renderToString(createElement(MemoryRouter, {initialEntries:[path]}, createElement(App)));
    if (!markup.includes('<h1')) throw new Error('Home render failed');
    const title = ar ? 'جولات خاصة في جورجيا | VanTravelGeorgia' : ka ? 'ინდივიდუალური ტურები საქართველოში | VanTravelGeorgia' : 'Private Tours in Georgia | VanTravelGeorgia';
    const description = ar ? 'استكشف مسارات جورجيا واطلب موعدًا لجولتك الخاصة.' : ka ? 'აირჩიეთ ტური საქართველოში და მოითხოვეთ სასურველი თარიღი. ჩვენი გუნდი შეამოწმებს ხელმისაწვდომობას.' : 'Browse private tours in Georgia, compare itineraries and request dates for your group. Our team checks availability before confirming.';
    const head = site ? `<link rel="canonical" href="${site + path}"><meta property="og:url" content="${site + path}"><link data-static rel="alternate" hreflang="en" href="${site}/"><link data-static rel="alternate" hreflang="ka" href="${site}/?lang=ka"><link data-static rel="alternate" hreflang="ar" href="${site}/?lang=ar">` : "";
    const html = shell.replace('<div id="root"></div>', () => `<div id="root" data-rendered>${markup}</div>`)
      .replace('<html lang="en">', ar ? '<html lang="ar" dir="rtl">' : ka ? '<html lang="ka">' : '<html lang="en">')
      .replace('en_US',ar ? 'ar_SA' : ka ? 'ka_GE' : 'en_US')
      .replace(/<title>.*?<\/title>/,`<title>${title}</title>`)
      .replaceAll('VanTravelGeorgia | Private Tours in Georgia',title)
      .replaceAll('Explore private tours in Georgia. Choose a route and request dates for your group.',description)
      .replaceAll('content="/images/gergeti-',`content="${site}/images/gergeti-`)
      .replace('<meta property="og:site_name"', '<link rel="preload" as="image" imagesrcset="/images/gergeti-840.webp 840w, /images/gergeti-1920.webp 1920w" imagesizes="100vw" fetchpriority="high"><meta property="og:site_name"')
      .replace('</head>',head+'</head>');
    await fs.writeFile(ar ? 'dist/home-ar.html' : ka ? 'dist/home-ka.html' : 'dist/index.html',html);
  }
} finally {
  await vite.close();
}
if (site) {
  const api = new URL(env.VITE_API_BASE || '/api',site).href.replace(/\/+$/,'');
  await fs.writeFile('dist/robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${api}/seo/sitemap.xml\n`);
}
