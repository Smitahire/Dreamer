import mongoose from 'mongoose';

const postVersionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    post_id: { type: String, required: true, index: true },
    version: { type: Number, required: true },
    content: { type: String, required: true },
    title: { type: String, required: true },
    created_at: { type: String, required: true },
    created_by: { type: String, required: true },
  },
  { versionKey: false }
);

postVersionSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('PostVersion', postVersionSchema, 'post_versions');
