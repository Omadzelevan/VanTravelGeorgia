import { logger } from '../utils/logger.js';
import AdminAuditLog from '../models/AdminAuditLog.js';

export function auditAdminAction(resource) {
  return (req, res, next) => {
    const sendJson = res.json.bind(res);
    let auditStarted = false;
    res.json = (body) => {
      if (auditStarted || res.locals.auditSkip || res.statusCode < 200 || res.statusCode >= 300 || !req.admin) return sendJson(body);
      auditStarted = true;
      const resourceId = String(req.params.id || req.params._id || res.locals.auditResourceId || '');
      return AdminAuditLog.create({
        actorId: req.admin.id,
        actorUsername: req.admin.username,
        role: req.admin.role,
        action: req.method,
        resource,
        resourceId,
        statusCode: res.statusCode
      })
        .catch((error) => logger.error('admin_audit_log_failed', { error: error.message, resource }))
        .then(() => sendJson(body));
    };
    next();
  };
}
