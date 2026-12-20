import fs from 'node:fs/promises';
import path from 'node:path';

const configuredSiteUrl = process.env.VITE_SITE_URL || process.env.URL || process.env.DEPLOY_PRIME_URL || '';
const siteUrl = configuredSiteUrl.replace(/\/+$/, '');
const configuredApiBase = process.env.VITE_API_BASE || '/api';
const distDir = path.resolve(process.cwd(), 'dist');
const indexPath = path.join(distDir, 'index.html');

async function main() {
  if (siteUrl) {
    const apiBase = /^https?:\/\//i.test(configuredApiBase) ? configuredApiBase.replace(/\/+$/, '') : `${siteUrl}${configuredApiBase.startsWith('/') ? configuredApiBase : `/${configuredApiBase}`}`;
    await fs.writeFile(path.join(distDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${apiBase}/seo/sitemap.xml\n`, 'utf8');
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
