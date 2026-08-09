import mongoose from 'mongoose';

const sentimentLogSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    text_sample: { type: String, required: true },
    sentiment_score: { type: Number, required: true },
    emotion_label: { type: String, required: true },
    tone: { type: String, required: true },
    risk_level: { type: String, required: true },
    created_at: { type: String, required: true },
  },
  { versionKey: false }
);

sentimentLogSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('SentimentLog', sentimentLogSchema, 'sentiment_logs');
