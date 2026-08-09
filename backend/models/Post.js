import mongoose from 'mongoose';

export const VALID_STATUSES = ['Draft', 'Under Review', 'Approved', 'Ready for Scheduling', 'Published'];

const postSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    platform: { type: String, default: 'Multi-Platform' },
    campaign_id: { type: String, default: null },
    status: { type: String, enum: VALID_STATUSES, default: 'Draft' },
    created_by: { type: String, required: true },
    created_at: { type: String, required: true },
    updated_at: { type: String, required: true },
    version: { type: Number, default: 1 },
  },
  { versionKey: false }
);

postSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('Post', postSchema, 'posts');
