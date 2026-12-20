import { createServer } from 'vite';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { randomUUID } from 'node:crypto';
import { createPasswordHash } from '../backend/middleware/auth.js';

Object.assign(process.env, {
  NODE_ENV:'test', VITE_ENABLE_ADMIN:'true', VITE_API_BASE:'/api', VITE_GA_MEASUREMENT_ID:'',
  ADMIN_SESSION_SECRET:randomUUID(), ADMIN_USERNAME:'admin', ADMIN_PASSWORD_HASH:createPasswordHash(process.env.TEST_LOGIN),
  ADMIN_EMAIL:'staff@example.invalid', EMAIL_FROM:'', RESEND_API_KEY:'', CLIENT_URLS:'http://127.0.0.1:5186'
});
const { default: app } = await import('../backend/server.js');
const db = await MongoMemoryServer.create();
await mongoose.connect(db.getUri());
const vite = await createServer({configFile:false, server:{port:5186,host:'127.0.0.1',strictPort:true},
  esbuild:{jsx:'automatic'}, plugins:[{ name:'local-api', configureServer(server) {
    server.middlewares.use((req,res,next) => req.url.startsWith('/api/') ? app(req,res) : next());
  }}] });
await vite.listen();
for (const event of ['SIGTERM','SIGINT']) process.once(event, async () => {
  await vite.close();
  await mongoose.disconnect();
  await db.stop();
  process.exit(0);
});
