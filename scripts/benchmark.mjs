// Local Lighthouse fixture. Never run as a public application server.
import express from 'express';
import { gzipSync } from 'node:zlib';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { toursCatalog } from '../backend/utils/toursCatalog.js';

const [, , directory = 'dist', port = '4194'] = process.argv;
const app = express();
const tours = toursCatalog.map(tour => ({
  ...tour, demo: false, image: '/images/travel-placeholder.svg', gallery: ['/images/travel-placeholder.svg']
}));
app.get('/api/tours', (_req,res) => res.json({tours}));
app.get('/api/settings', (_req,res) => res.json({settings:{}}));
app.get('/api/content/reviews', (_req,res) => res.json({reviews:[]}));
if (process.env.BENCH_GZIP === '1') {
  app.use(async (req, res, next) => {
    const path = req.path === '/' ? '/index.html' : req.path;
    if (!/^\/(index\.html|assets\/[\w-]+\.(js|css))$/.test(path) || !req.acceptsEncodings('gzip')) return next();
    const body = await readFile(join(directory,path));
    res.type(path.split('.').at(-1)).set('Content-Encoding','gzip').send(gzipSync(body));
  });
}
app.use(express.static(directory));
app.listen(Number(port), '127.0.0.1');
