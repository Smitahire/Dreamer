import { v4 as uuidv4 } from 'uuid';
import User from '../models/User.js';
import { hashPassword, verifyPassword, createToken } from '../utils/authUtils.js';

function toUserResponse(userDoc) {
  return {
    id: userDoc.id,
    email: userDoc.email,
    name: userDoc.name,
    role: userDoc.role,
    created_at: userDoc.created_at,
  };
}

// POST /api/auth/register
export async function register(req, res) {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(422).json({ detail: 'email, password and name are required' });
    }

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return res.status(400).json({ detail: 'Email already registered' });
    }

    const userId = uuidv4();
    const hashedPw = hashPassword(password);
    const now = new Date().toISOString();

    const userDoc = {
      id: userId,
      email,
      password: hashedPw,
      name,
      role: role || 'Creator',
      created_at: now,
    };

    await User.create(userDoc);

    const token = createToken(userId);
    return res.status(200).json({ token, user: toUserResponse(userDoc) });
  } catch (err) {
    console.error('register error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
}

// POST /api/auth/login
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).lean();
    if (!user || !verifyPassword(password, user.password)) {
      return res.status(401).json({ detail: 'Invalid credentials' });
    }

    const token = createToken(user.id);
    return res.status(200).json({ token, user: toUserResponse(user) });
  } catch (err) {
    console.error('login error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
}

// GET /api/users/me
export async function getMe(req, res) {
  return res.status(200).json(toUserResponse(req.user));
}
