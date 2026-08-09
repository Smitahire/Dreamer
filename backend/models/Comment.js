import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    post_id: { type: String, required: true, index: true },
    user_id: { type: String, required: true },
    user_name: { type: String, required: true },
    highlighted_text: { type: String, required: true },
    comment_body: { type: String, required: true },
    line_start: { type: Number, default: null },
    line_end: { type: Number, default: null },
    created_at: { type: String, required: true },
    resolved: { type: Boolean, default: false },
  },
  { versionKey: false }
);

commentSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('Comment', commentSchema, 'comments');
