import { v4 as uuidv4 } from 'uuid';
import Post from '../models/Post.js';
import PostVersion from '../models/PostVersion.js';

const VALID_STATUSES = ['Draft', 'Under Review', 'Approved', 'Ready for Scheduling', 'Published'];

// POST /api/posts
export async function createPost(req, res) {
  try {
    const { title, content, platform, campaign_id } = req.body;

    if (!title || !content) {
      return res.status(422).json({ detail: 'title and content are required' });
    }

    const postId = uuidv4();
    const now = new Date().toISOString();

    const postDoc = {
      id: postId,
      title,
      content,
      platform: platform || 'Multi-Platform',
      campaign_id: campaign_id || null,
      status: 'Draft',
      created_by: req.user.id,
      created_at: now,
      updated_at: now,
      version: 1,
    };

    await Post.create(postDoc);

    await PostVersion.create({
      id: uuidv4(),
      post_id: postId,
      version: 1,
      content,
      title,
      created_at: now,
      created_by: req.user.id,
    });

    return res.status(200).json(postDoc);
  } catch (err) {
    console.error('createPost error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
}

// GET /api/posts?status=
export async function getPosts(req, res) {
  try {
    const query = {};
    if (req.query.status) {
      query.status = req.query.status;
    }

    const posts = await Post.find(query, { _id: 0 }).sort({ created_at: -1 }).limit(100).lean();
    return res.status(200).json(posts);
  } catch (err) {
    console.error('getPosts error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
}

// GET /api/posts/:postId
export async function getPost(req, res) {
  try {
    const post = await Post.findOne({ id: req.params.postId }, { _id: 0 }).lean();
    if (!post) {
      return res.status(404).json({ detail: 'Post not found' });
    }
    return res.status(200).json(post);
  } catch (err) {
    console.error('getPost error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
}

// PATCH /api/posts/:postId
export async function updatePost(req, res) {
  try {
    const post = await Post.findOne({ id: req.params.postId }, { _id: 0 }).lean();
    if (!post) {
      return res.status(404).json({ detail: 'Post not found' });
    }

    const allowedFields = ['title', 'content', 'platform'];
    const updateDict = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined && req.body[field] !== null) {
        updateDict[field] = req.body[field];
      }
    }

    if (Object.keys(updateDict).length > 0) {
      updateDict.updated_at = new Date().toISOString();
      updateDict.version = post.version + 1;

      await Post.updateOne({ id: req.params.postId }, { $set: updateDict });

      // Save new version if content or title changed
      if (updateDict.content !== undefined || updateDict.title !== undefined) {
        await PostVersion.create({
          id: uuidv4(),
          post_id: req.params.postId,
          version: updateDict.version,
          content: updateDict.content !== undefined ? updateDict.content : post.content,
          title: updateDict.title !== undefined ? updateDict.title : post.title,
          created_at: updateDict.updated_at,
          created_by: req.user.id,
        });
      }

      Object.assign(post, updateDict);
    }

    return res.status(200).json(post);
  } catch (err) {
    console.error('updatePost error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
}

// PATCH /api/posts/:postId/status
export async function updatePostStatus(req, res) {
  try {
    const post = await Post.findOne({ id: req.params.postId }, { _id: 0 }).lean();
    if (!post) {
      return res.status(404).json({ detail: 'Post not found' });
    }

    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ detail: 'Invalid status' });
    }

    const updateDict = {
      status,
      updated_at: new Date().toISOString(),
    };

    await Post.updateOne({ id: req.params.postId }, { $set: updateDict });
    Object.assign(post, updateDict);

    return res.status(200).json(post);
  } catch (err) {
    console.error('updatePostStatus error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
}

// GET /api/posts/:postId/versions
export async function getPostVersions(req, res) {
  try {
    const versions = await PostVersion.find({ post_id: req.params.postId }, { _id: 0 })
      .sort({ version: -1 })
      .limit(100)
      .lean();
    return res.status(200).json(versions);
  } catch (err) {
    console.error('getPostVersions error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
}
