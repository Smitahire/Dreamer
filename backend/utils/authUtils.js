import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_ALGORITHM = 'HS256';
const JWT_EXPIRATION_HOURS = parseInt(process.env.JWT_EXPIRATION_HOURS || '24', 10);

export function hashPassword(password) {
  const salt = bcrypt.genSaltSync(10);
  return bcrypt.hashSync(password, salt);
}

export function verifyPassword(password, hashed) {
  return bcrypt.compareSync(password, hashed);
}

export function createToken(userId) {
  return jwt.sign({ user_id: userId }, JWT_SECRET, {
    algorithm: JWT_ALGORITHM,
    expiresIn: `${JWT_EXPIRATION_HOURS}h`,
  });
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET, { algorithms: [JWT_ALGORITHM] });
}
