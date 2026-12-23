import express from 'express';
import AdminUser from '../models/AdminUser.js';
import { clearAdminCookie, createAdminSession, createPasswordHash, requireAdminRole, requireAdminSession, setAdminCookie, verifyPassword } from '../middleware/auth.js';
import { rateLimit } from '../middleware/validation.js';
import { auditAdminAction } from '../middleware/auditAdminAction.js';

const router = express.Router();

router.post('/login', rateLimit(5, 15 * 60_000), async (req, res, next) => {
  try {
    if (!process.env.ADMIN_SESSION_SECRET || AdminUser.db.readyState !== 1) return res.status(503).json({ success: false, message: 'Admin login is not configured' });
    const username = String(req.body?.username || process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
    let user = await AdminUser.findOne({ username }).select('+passwordHash');
    if (!user && verifyPassword(req.body?.password || '', process.env.ADMIN_PASSWORD_HASH || '') && username === String(process.env.ADMIN_USERNAME || 'admin').toLowerCase() && process.env.ADMIN_PASSWORD_HASH) {
      user = await AdminUser.create({ username, passwordHash: process.env.ADMIN_PASSWORD_HASH, role: 'admin', active: true });
      user = await AdminUser.findById(user._id).select('+passwordHash');
    }
    if (!user?.active || !verifyPassword(req.body?.password || '', user.passwordHash)) return res.status(401).json({ success: false, message: 'Incorrect username or password' });
    setAdminCookie(res, createAdminSession(user));
    res.json({ success: true, user: { username: user.username, role: user.role } });
  } catch (error) { next(error); }
});

router.get('/session', requireAdminSession, (req, res) => res.json({ success: true, user: req.admin }));
router.post('/logout', (_req, res) => { clearAdminCookie(res); res.json({ success: true }); });

router.get('/users', requireAdminRole('admin'), async (_req, res, next) => {
  try {
    const users = await AdminUser.find().select('username role active createdAt').sort({ username: 1 }).lean();
    res.json({ success: true, users });
  } catch (error) { next(error); }
});

router.post('/users', requireAdminRole('admin'), auditAdminAction('admin user'), async (req, res, next) => {
  try {
    const username = String(req.body?.username || '').trim().toLowerCase();
    const role = req.body?.role;
    if (!/^[a-z0-9._-]{3,80}$/.test(username) || !['admin', 'editor'].includes(role)) return res.status(400).json({ success: false, message: 'Enter a valid username and role' });
    const user = await AdminUser.create({ username, passwordHash: createPasswordHash(req.body?.password), role, active: true });
    res.locals.auditResourceId = user.id;
    res.status(201).json({ success: true, user: { id: user.id, username: user.username, role: user.role, active: user.active } });
  } catch (error) { next(error); }
});

router.patch('/users/:id', requireAdminRole('admin'), auditAdminAction('admin user'), async (req, res, next) => {
  try {
    const user = await AdminUser.findById(req.params.id).select('+passwordHash');
    if (!user) return res.status(404).json({ success: false, message: 'Admin user not found' });
    if (req.body?.role !== undefined && !['admin', 'editor'].includes(req.body.role)) return res.status(400).json({ success: false, message: 'Invalid role' });
    if (req.body?.active !== undefined && typeof req.body.active !== 'boolean') return res.status(400).json({ success: false, message: 'Invalid active value' });
    const willLoseAdminAccess = user.role === 'admin' && user.active && (req.body?.role === 'editor' || req.body?.active === false);
    if (willLoseAdminAccess && await AdminUser.countDocuments({ role: 'admin', active: true }) <= 1) return res.status(409).json({ success: false, message: 'Keep at least one active administrator' });
    if ((req.body?.role && user.role !== req.body.role) || req.body?.active === false) user.sessionVersion += 1;
    if (req.body?.role) user.role = req.body.role;
    if (typeof req.body?.active === 'boolean') user.active = req.body.active;
    if (req.body?.password !== undefined) { user.passwordHash = createPasswordHash(req.body.password); user.sessionVersion += 1; }
    await user.save();
    res.json({ success: true, user: { id: user.id, username: user.username, role: user.role, active: user.active } });
  } catch (error) { next(error); }
});

export default router;
