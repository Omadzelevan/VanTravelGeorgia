import mongoose from 'mongoose';

const mediaAssetSchema = new mongoose.Schema({
  originalName: { type: String, trim: true, maxlength: 180, required: true },
  contentType: { type: String, enum: ['image/jpeg', 'image/png', 'image/webp'], required: true },
  size: { type: Number, min: 1, max: 8 * 1024 * 1024, required: true },
  data: { type: Buffer, required: true },
  uploadedBy: { type: String, trim: true, required: true }
}, { timestamps: true });

export default mongoose.models.MediaAsset || mongoose.model('MediaAsset', mediaAssetSchema);
