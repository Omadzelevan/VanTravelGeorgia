import express from 'express';
import AdminAuditLog from '../models/AdminAuditLog.js';
import { requireAdminRole } from '../middleware/auth.js';

const router = express.Router();
router.get('/', requireAdminRole('admin'), async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(10, Number.parseInt(req.query.limit, 10) || 50));
    const [entries, total] = await Promise.all([
      AdminAuditLog.find().sort({ occurredAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      AdminAuditLog.countDocuments()
    ]);
    res.json({ success: true, entries, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } });
  } catch (error) { next(error); }
});

export default router;
