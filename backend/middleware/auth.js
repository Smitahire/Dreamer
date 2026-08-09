import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { verifyToken } from '../utils/authUtils.js';

/**
 * Equivalent of FastAPI's get_current_user dependency.
 * Expects: Authorization: Bearer <token>
 * Attaches the authenticated user document to req.user.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({
        detail: 'Not authenticated',
      });
    }

    const payload = verifyToken(token);

    const user = await User.findOne({
      id: payload.user_id,
    }).lean();

    if (!user) {
      return res.status(401).json({
        detail: 'User not found',
      });
    }

    delete user._id;

    req.user = user;

    return next();

  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        detail: 'Token expired',
      });
    }

    return res.status(401).json({
      detail: 'Invalid token',
    });
  }
}


/**
 * Role-based authorization middleware.
 *
 * Example:
 * requireRole('Creator', 'Editor')
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {

    if (!req.user) {
      return res.status(401).json({
        detail: 'Not authenticated',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        detail: 'Insufficient permissions',
      });
    }

    next();
  };
}