import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';

export const generateAccessToken = (userId: Types.ObjectId | string, role: string): string => {
  const secret = process.env.JWT_SECRET || 'stylestore_jwt_secret_key_2026';
  const expiresIn = process.env.JWT_EXPIRES_IN || '1d';
  return jwt.sign({ id: userId.toString(), role }, secret, { expiresIn: expiresIn as any });
};

export const generateRefreshToken = (userId: Types.ObjectId | string): string => {
  const secret = process.env.JWT_REFRESH_SECRET || 'stylestore_jwt_refresh_secret_key_2026';
  const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
  return jwt.sign({ id: userId.toString() }, secret, { expiresIn: expiresIn as any });
};

export const verifyRefreshToken = (token: string): { id: string } => {
  const secret = process.env.JWT_REFRESH_SECRET || 'stylestore_jwt_refresh_secret_key_2026';
  return jwt.verify(token, secret) as { id: string };
};
