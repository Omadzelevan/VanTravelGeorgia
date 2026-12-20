import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Tour from '../backend/models/Tour.js';

test('production exposes only explicitly published database inventory', async t => {
  process.env.NODE_ENV = 'production';
  const { getPublishedTours, getTourById } = await import('../backend/utils/toursCatalog.js');
  assert.deepEqual(await getPublishedTours(), []);
  const db = await MongoMemoryServer.create();
  t.after(async () => { await mongoose.disconnect(); await db.stop(); });
  await mongoose.connect(db.getUri());
  assert.equal(await getTourById(1),null);
  const route = {id:1, title:'Test', titleGe:'ტესტი', location:'Test', locationGe:'ტესტი',
    duration:'1 day', durationGe:'1 დღე', category:'city', image:'https://example.invalid/test.webp',
    description:'Test', descriptionGe:'ტესტი', price:10, published:false };
  await Tour.create(route);
  assert.deepEqual(await getPublishedTours(), []);
  await Tour.updateOne({id:1}, {published:true});
  assert.equal((await getPublishedTours('ge'))[0].title,route.titleGe);
  assert.equal((await getTourById(1)).price,10);
});
