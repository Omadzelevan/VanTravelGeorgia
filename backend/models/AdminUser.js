import mongoose from 'mongoose';

const adminUserSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true, trim: true, lowercase: true, minlength: 3, maxlength: 80 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'editor'], default: 'editor', required: true },
  active: { type: Boolean, default: true },
  sessionVersion: { type: Number, default: 0, min: 0 }
}, { timestamps: true });

export default mongoose.models.AdminUser || mongoose.model('AdminUser', adminUserSchema);
