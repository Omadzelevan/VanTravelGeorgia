import mongoose from 'mongoose';

const adminAuditLogSchema = new mongoose.Schema({
  actorId: { type: String, required: true, index: true },
  actorUsername: { type: String, required: true },
  role: { type: String, enum: ['admin', 'editor'], required: true },
  action: { type: String, required: true },
  resource: { type: String, required: true },
  resourceId: { type: String, default: '' },
  statusCode: { type: Number, required: true },
  occurredAt: { type: Date, default: Date.now, index: true }
}, { versionKey: false });

adminAuditLogSchema.index({ occurredAt: -1 });
export default mongoose.models.AdminAuditLog || mongoose.model('AdminAuditLog', adminAuditLogSchema);
