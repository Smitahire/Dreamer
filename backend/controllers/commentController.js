import { v4 as uuidv4 } from 'uuid';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';

// POST /api/posts/:postId/comments
export async function createComment(req, res) {
  try {
    const post = await Post.findOne({ id: req.params.postId }, { _id: 0 }).lean();
    if (!post) {
      return res.status(404).json({ detail: 'Post not found' });
    }

    const { highlighted_text, comment_body, line_start, line_end } = req.body;

    if (!highlighted_text || !comment_body) {
      return res.status(422).json({ detail: 'highlighted_text and comment_body are required' });
    }

    const commentDoc = {
      id: uuidv4(),
      post_id: req.params.postId,
      user_id: req.user.id,
      user_name: req.user.name,
      highlighted_text,
      comment_body,
      line_start: line_start ?? null,
      line_end: line_end ?? null,
      created_at: new Date().toISOString(),
      resolved: false,
    };

    await Comment.create(commentDoc);
    return res.status(200).json(commentDoc);
  } catch (err) {
    console.error('createComment error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
}

// GET /api/posts/:postId/comments
export async function getComments(req, res) {
  try {
    const comments = await Comment.find({ post_id: req.params.postId }, { _id: 0 })
      .sort({ created_at: 1 })
      .limit(100)
      .lean();
    return res.status(200).json(comments);
  } catch (err) {
    console.error('getComments error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
}

// PATCH /api/comments/:commentId/resolve
export async function resolveComment(req, res) {
  try {
    const result = await Comment.updateOne({ id: req.params.commentId }, { $set: { resolved: true } });
    if (result.modifiedCount === 0) {
      return res.status(404).json({ detail: 'Comment not found' });
    }
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('resolveComment error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
}
