import dotenv from 'dotenv';
import path from 'node:path';

for (const name of ['.env', 'backend/.env']) {
  dotenv.config({ path: path.resolve(process.cwd(), name), quiet: true });
}
