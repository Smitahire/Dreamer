import { v4 as uuidv4 } from 'uuid';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Post from '../models/Post.js';
import SentimentLog from '../models/SentimentLog.js';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

// GET /api/analytics/dashboard
export async function getDashboardAnalytics(_req, res) {
  try {
    const [total_posts, drafts, under_review, approved, published] = await Promise.all([
      Post.countDocuments({}),
      Post.countDocuments({ status: 'Draft' }),
      Post.countDocuments({ status: 'Under Review' }),
      Post.countDocuments({ status: 'Approved' }),
      Post.countDocuments({ status: 'Published' }),
    ]);

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const recent_posts = await Post.find(
      { created_at: { $gte: thirtyDaysAgo } },
      { _id: 0, created_at: 1, status: 1 }
    )
      .limit(1000)
      .lean();

    // Mock engagement metrics (kept identical to the original FastAPI implementation)
    const engagement = {
      total_votes: 15234,
      participation_rate: 42.5,
      avg_sentiment: 0.72,
      demographic_breakdown: [
        { location: 'Pune', percentage: 40, votes: 6094 },
        { location: 'Bangalore', percentage: 30, votes: 4570 },
        { location: 'Mumbai', percentage: 20, votes: 3047 },
        { location: 'Delhi', percentage: 10, votes: 1523 },
      ],
    };

    return res.status(200).json({
      total_posts,
      drafts,
      under_review,
      approved,
      published,
      recent_activity: recent_posts,
      engagement,
    });
  } catch (err) {
    console.error('getDashboardAnalytics error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
}

// GET /api/analytics/heatmap
export async function getHeatmapData(_req, res) {
  try {
    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();
    const posts = await Post.find({ created_at: { $gte: ninetyDaysAgo } }, { _id: 0, created_at: 1 })
      .limit(1000)
      .lean();

    const dateCounts = {};
    for (const post of posts) {
      const date = post.created_at.slice(0, 10); // YYYY-MM-DD
      dateCounts[date] = (dateCounts[date] || 0) + 1;
    }

    return res.status(200).json({ heatmap: dateCounts });
  } catch (err) {
    console.error('getHeatmapData error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
}

// POST /api/analytics/sentiment
export async function analyzeSentiment(req, res) {
  const { text } = req.body;

  if (!text) {
    return res.status(422).json({ detail: 'text is required' });
  }

  if (!GEMINI_API_KEY) {
    return res.status(500).json({ detail: 'Gemini API key not configured' });
  }

  const defaultResponse = {
    sentiment_score: 0.0,
    emotion_label: 'Neutral',
    tone: 'Professional',
    suggestions: ['Could not analyze sentiment at this time'],
    risk_level: 'Low',
  };

  try {
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `You are a sentiment analysis expert. Analyze the given text and provide: 1) sentiment score (-1.0 to 1.0), 2) emotion label (Joy/Anger/Sadness/Fear/Trust/Neutral), 3) tone (Urgent/Professional/Casual/Friendly), 4) suggestions for improvement, 5) risk level (Low/Medium/High). Respond in JSON format.

Analyze this post content:

${text}

Provide analysis in this exact JSON format: {"sentiment_score": 0.5, "emotion_label": "Joy", "tone": "Professional", "suggestions": ["tip1", "tip2"], "risk_level": "Low"}`;

    const result = await model.generateContent(prompt);
    let responseText = result.response.text().trim();

    // Extract JSON if wrapped in markdown code fences
    if (responseText.includes('```json')) {
      responseText = responseText.split('```json')[1].split('```')[0].trim();
    } else if (responseText.includes('```')) {
      responseText = responseText.split('```')[1].split('```')[0].trim();
    }

    const parsed = JSON.parse(responseText);

    await SentimentLog.create({
      id: uuidv4(),
      text_sample: text.slice(0, 200),
      sentiment_score: parsed.sentiment_score,
      emotion_label: parsed.emotion_label,
      tone: parsed.tone,
      risk_level: parsed.risk_level,
      created_at: new Date().toISOString(),
    });

    return res.status(200).json({
      sentiment_score: parsed.sentiment_score,
      emotion_label: parsed.emotion_label,
      tone: parsed.tone,
      suggestions: parsed.suggestions,
      risk_level: parsed.risk_level,
    });
  } catch (err) {
    console.error('Sentiment analysis error:', err.message);
    return res.status(200).json(defaultResponse);
  }
}

// GET /api/metrics/votes
export async function getVoteMetrics(_req, res) {
  // Mock campaign vote data (kept identical to the original FastAPI implementation)
  const campaigns = [
    {
      id: 'camp-1',
      name: 'New Logo Vote',
      total_votes: 5234,
      options: [
        { name: 'Option A', votes: 2345, percentage: 44.8 },
        { name: 'Option B', votes: 1867, percentage: 35.7 },
        { name: 'Option C', votes: 1022, percentage: 19.5 },
      ],
      trend_data: [
        { date: '2025-01-01', votes: 234 },
        { date: '2025-01-02', votes: 456 },
        { date: '2025-01-03', votes: 789 },
        { date: '2025-01-04', votes: 1234 },
        { date: '2025-01-05', votes: 1567 },
        { date: '2025-01-06', votes: 1890 },
        { date: '2025-01-07', votes: 2123 },
      ],
    },
    {
      id: 'camp-2',
      name: 'Product Flavor Choice',
      total_votes: 3890,
      options: [
        { name: 'Chocolate', votes: 1556, percentage: 40.0 },
        { name: 'Vanilla', votes: 1167, percentage: 30.0 },
        { name: 'Strawberry', votes: 1167, percentage: 30.0 },
      ],
      trend_data: [
        { date: '2025-01-01', votes: 189 },
        { date: '2025-01-02', votes: 378 },
        { date: '2025-01-03', votes: 645 },
        { date: '2025-01-04', votes: 934 },
        { date: '2025-01-05', votes: 1245 },
        { date: '2025-01-06', votes: 1578 },
        { date: '2025-01-07', votes: 1890 },
      ],
    },
  ];

  return res.status(200).json({ campaigns });
}
