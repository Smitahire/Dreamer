import express from 'express';

import {
  createPost,
  getPosts,
  getPost,
  updatePost,
  updatePostStatus,
  getPostVersions,
} from '../controllers/postController.js';

import {
  requireAuth,
  requireRole,
} from '../middleware/auth.js';

const router = express.Router();


// CREATE
// Creator + Editor
router.post(
  '/posts',
  requireAuth,
  requireRole('Creator', 'Editor'),
  createPost
);


// READ ALL
// Everyone
router.get(
  '/posts',
  requireAuth,
  getPosts
);


// READ ONE
// Everyone
router.get(
  '/posts/:postId',
  requireAuth,
  getPost
);


// EDIT
// Creator + Editor
// Ownership is checked inside controller
router.patch(
  '/posts/:postId',
  requireAuth,
  requireRole('Creator', 'Editor'),
  updatePost
);


// STATUS
// Editor + Publisher
// Exact transition is checked inside controller
router.patch(
  '/posts/:postId/status',
  requireAuth,
  requireRole('Editor', 'Publisher'),
  updatePostStatus
);


// VERSION HISTORY
// Everyone
router.get(
  '/posts/:postId/versions',
  requireAuth,
  getPostVersions
);

export default router;