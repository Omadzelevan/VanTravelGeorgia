import crypto from 'node:crypto';
import AdminUser from '../models/AdminUser.js';

const COOKIE_NAME = 'vtg_admin_session';
const MAX_AGE_SECONDS = 8 * 60 * 60;
const parseCookies = (header = '') => Object.fromEntries(header.split(';').map((part) => part.trim().split(/=(.*)/s).slice(0, 2)).filter(([key, value]) => key && value).map(([key, value]) => [key, decodeURIComponent(value)]));
const signature = (value) => crypto.createHmac('sha256', process.env.ADMIN_SESSION_SECRET || '').update(value).digest('base64url');
const safeEqual = (left, right) => { const a = Buffer.from(String(left)); const b = Buffer.from(String(right)); return a.length === b.length && crypto.timingSafeEqual(a, b); };

export function createPasswordHash(password) {
  if (typeof password !== 'string' || password.length < 12 || password.length > 128) throw new Error('Password must be 12–128 characters');
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${crypto.scryptSync(password, salt, 64).toString('hex')}`;
}

export function verifyPassword(password, encodedHash) {
  if (typeof password !== 'string' || password.length > 128) return false;
  const [salt, expected] = String(encodedHash || '').split(':');
  if (!salt || !expected) return false;
  return safeEqual(crypto.scryptSync(password, salt, 64).toString('hex'), expected);
}

export const verifyAdminPassword = (password) => verifyPassword(password, process.env.ADMIN_PASSWORD_HASH);

export function createAdminSession(user) {
  const payload = Buffer.from(JSON.stringify({ userId: String(user._id), version: user.sessionVersion || 0, exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS })).toString('base64url');
  return `${payload}.${signature(payload)}`;
}

export function clearAdminCookie(res) {
  const production = process.env.NODE_ENV === 'production';
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; HttpOnly; SameSite=${production ? 'None' : 'Lax'}; Path=/; Max-Age=0${production ? '; Secure' : ''}`);
}
export function setAdminCookie(res, token) {
  const production = process.env.NODE_ENV === 'production';
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=${production ? 'None' : 'Lax'}; Path=/; Max-Age=${MAX_AGE_SECONDS}${production ? '; Secure' : ''}`);
}

export async function requireAdminSession(req, res, next) {
  if (!process.env.ADMIN_SESSION_SECRET) return res.status(503).json({ success: false, message: 'Admin login is not configured' });
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.get('origin');
    if (!origin || !String(process.env.CLIENT_URLS || process.env.CLIENT_URL || '').split(',').map((value) => value.trim()).includes(origin)) {
      return res.status(403).json({ success: false, message: 'Request origin is not allowed' });
    }
  }
  const [payload, providedSignature] = String(parseCookies(req.headers.cookie)[COOKIE_NAME] || '').split('.');
  if (!payload || !providedSignature || !safeEqual(signature(payload), providedSignature)) return res.status(401).json({ success: false, message: 'Please sign in' });
  let session;
  try { session = JSON.parse(Buffer.from(payload, 'base64url').toString()); }
  catch { clearAdminCookie(res); return res.status(401).json({ success: false, message: 'Please sign in again' }); }
  if (!session.exp || session.exp < Date.now() / 1000) { clearAdminCookie(res); return res.status(401).json({ success: false, message: 'Please sign in again' }); }
  try {
    if (AdminUser.db.readyState !== 1) return res.status(503).json({ success: false, message: 'Admin accounts require the database' });
    const user = await AdminUser.findOne({ _id: session.userId, active: true }).select('username role sessionVersion');
    if (!user || (session.version || 0) !== (user.sessionVersion || 0)) { clearAdminCookie(res); return res.status(401).json({ success: false, message: 'Admin session expired; sign in again' }); }
    req.admin = { id: user.id, username: user.username, role: user.role };
    next();
  } catch (error) { next(error); }
}

export const requireAdminRole = (...roles) => (req, res, next) => requireAdminSession(req, res, () => {
  if (!roles.includes(req.admin?.role)) return res.status(403).json({ success: false, message: 'Insufficient permission' });
  next();
});

export const requireAdminApiKey = requireAdminRole('admin');
