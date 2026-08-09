import express from 'express';
import {
  getDashboardAnalytics,
  getHeatmapData,
  analyzeSentiment,
  getVoteMetrics,
} from '../controllers/analyticsController.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/analytics/dashboard', requireAuth, getDashboardAnalytics);
router.get('/analytics/heatmap', requireAuth, getHeatmapData);
router.post('/analytics/sentiment', requireAuth, analyzeSentiment);
router.get('/metrics/votes', requireAuth, getVoteMetrics);

export default router;
