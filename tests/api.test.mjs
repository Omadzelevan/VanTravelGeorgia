import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { travelToday, validTravelDate } from '../src/utils/travelDate.js';
import { createPasswordHash } from '../backend/middleware/auth.js';
import Booking from '../backend/models/Booking.js';
import EmailLog from '../backend/models/EmailLog.js';
import { processBookingEmails } from '../backend/utils/bookingScheduler.js';

test('Tbilisi boundary and invalid dates', () => {
  const now = new Date('2028-02-28T20:00Z');
  assert.equal(travelToday(now), '2028-02-29');
  assert.ok(validTravelDate('2028-02-29', now));
  for (const value of ['2028-02-28','2028-02-30','2029-02-29','2028-03-01T00:00Z',null]) assert.equal(validTravelDate(value, now), false);
});

test('pending, replay, role checks, staff confirmation and separate reminders', async t => {
  const password = randomUUID();
  const origin = 'http://localhost:5173';
  Object.assign(process.env, { NODE_ENV:'test', RESEND_API_KEY:'', EMAIL_FROM:'', ADMIN_EMAIL:'staff@example.invalid',
    ADMIN_SESSION_SECRET:randomUUID(), ADMIN_PASSWORD_HASH:createPasswordHash(password), ADMIN_USERNAME:'admin',
    CLIENT_URLS:origin, PUBLIC_SITE_URL:'https://example.invalid' });
  const { default: app } = await import('../backend/server.js');
  const db = await MongoMemoryServer.create();
  t.after(async () => { await mongoose.disconnect(); await db.stop(); });
  await mongoose.connect(db.getUri());
  await Promise.all([Booking.init(),EmailLog.init()]);
  const server = app.listen(0,'127.0.0.1');
  await new Promise(resolve => server.once('listening',resolve));
  t.after(() => server.close());
  const api = (path, body, cookie = '', method = body ? 'POST' : 'GET') =>
    fetch('http://127.0.0.1:'+server.address().port+'/api/'+path, {
      method, headers:{origin, cookie,'Content-Type':'application/json'},body:JSON.stringify(body)
    });
  const date = new Date(Date.parse(travelToday())+86400000).toISOString().slice(0,10);
  const payload = { tourId:1, date, guests:2, email:'guest@example.invalid', phone:'+995555555555', name:'Test Guest', requestId:randomUUID() };
  assert.equal((await api('bookings',{...payload,date:'2099-02-30'})).status,400);
  const results = await Promise.all([api('bookings',payload),api('bookings',payload)]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,201]);
  const receipt = await results.find(r=>r.status===201).json();
  assert.equal(receipt.status,'pending');
  assert.deepEqual(receipt.emailDelivery,[false,false]);
  assert.equal((await api('bookings',{...payload,guests:3})).status,409);
  assert.equal((await api('bookings')).status,401);
  const login = async username => (await api('admin/login',{username,password})).headers.get('set-cookie').split(';')[0];
  const admin = await login('admin');
  assert.equal((await api('admin/users',{username:'editor',password,role:'editor'},admin)).status,201);
  const editor = await login('editor');
  assert.equal((await api('bookings',undefined,editor)).status,403);
  // Older clients included a zero review rating when submitting a post.
  const post = {kind:'post',title:'Test post',slug:'test-post',body:'Draft text',language:'en',rating:0};
  const created = await api('content/manage',post,editor);
  assert.equal(created.status,201);
  const {item} = await created.json();
  assert.equal(item.rating,undefined);
  const updatePost = (body, cookie) => api('content/manage/'+item._id,body,cookie,'PUT');
  assert.equal((await api('content/posts/test-post')).status,404);
  assert.equal((await api('content/manage',post,admin)).status,409);
  assert.equal((await updatePost({status:'published'},editor)).status,403);
  assert.equal((await updatePost({status:'published'},admin)).status,200);
  assert.equal((await api('content/posts/test-post')).status,200);
  assert.equal((await updatePost({body:'Updated draft'},editor)).status,200);
  assert.equal((await api('content/posts/test-post')).status,404);
  assert.equal((await updatePost({kind:'review'},admin)).status,400);
  assert.equal((await updatePost({title:'a'.repeat(161)},admin)).status,400);
  assert.equal((await api('content/manage',{kind:'review',displayName:'Guest',language:'en',body:'Review',rating:0},admin)).status,400);
  const sample = (await (await api('tours/manage/list',undefined,admin)).json()).tours[0];
  assert.equal((await api('tours/manage', sample, editor)).status,403);
  const draft = {...sample, published:false};
  const saved = await api('tours/manage', draft, editor);
  assert.equal(saved.status,201);
  const {tour} = await saved.json();
  assert.deepEqual(tour.gallery, sample.gallery);
  assert.equal(tour.videoUrl, sample.videoUrl);
  assert.equal((await api('tours/'+tour.id)).status,404);
  const edit = (user,body) => api('tours/manage/'+tour.id,body,user,'PUT');
  assert.equal((await edit(editor,{published:true})).status,403);
  assert.equal((await edit(admin,{published:true})).status,200);
  assert.equal((await api('tours/'+tour.id)).status,200);
  assert.equal((await edit(editor,{title:'Edited'})).status,200);
  assert.equal((await api('tours/'+tour.id)).status,404);
  await api('bookings',{...payload,requestId:randomUUID()});
  const bookings = await Booking.find();
  assert.equal(bookings.length,2);
  for (const b of bookings) {
    const update = () => api('bookings/'+b.id+'/status',{status:'confirmed',expectedStatus:'pending'},admin,'PATCH');
    assert.equal((await update()).status,200);
    assert.equal((await update()).status,409);
  }
  await processBookingEmails();
  await processBookingEmails();
  assert.equal(await EmailLog.countDocuments({type:'reminder_24h',attempts:1}),2);
  assert.match(await (await api('seo/sitemap.xml')).text(),/tour\/1/);
});
