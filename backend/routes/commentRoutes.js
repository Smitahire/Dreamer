import express from 'express';
import {
  createComment,
  getComments,
  resolveComment
} from '../controllers/commentController.js';

import {
  requireAuth,
  requireRole
} from '../middleware/auth.js';

const router = express.Router();


// Creator + Editor can comment
router.post(
  '/posts/:postId/comments',
  requireAuth,
  requireRole('Creator', 'Editor'),
  createComment
);


// Everyone authenticated can view comments
router.get(
  '/posts/:postId/comments',
  requireAuth,
  getComments
);


// Editor + Publisher can resolve comments
router.patch(
  '/comments/:commentId/resolve',
  requireAuth,
  requireRole('Editor', 'Publisher'),
  resolveComment
);


export default router;