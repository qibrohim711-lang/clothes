import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { IUser, User } from '../models/User';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/generateTokens';
import { AuthRequest } from '../middleware/authMiddleware';
import { OtpVerification } from '../models/OtpVerification';
import { sendOtpEmail } from '../utils/emailService';
import { createHmac, randomInt, timingSafeEqual } from 'crypto';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';

const otpDigest = (code: string) => createHmac('sha256', process.env.JWT_SECRET || 'stylestore_otp_development_secret').update(code).digest('hex');
const otpMatches = (code: string, digest: string) => {
  const actual = Buffer.from(otpDigest(code), 'hex');
  const expected = Buffer.from(digest, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};
const googleClient = new OAuth2Client();

const createLoginOtp = async (user: IUser): Promise<void> => {
  const code = randomInt(100000, 1000000).toString();
  await OtpVerification.findOneAndUpdate(
    { email: user.email },
    {
      $set: { email: user.email, codeHash: otpDigest(code), purpose: 'login', userId: user._id, attempts: 0, expiresAt: new Date(Date.now() + 5 * 60 * 1000) },
      $unset: { pendingUserData: 1 },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  await sendOtpEmail(user.email, code, user.firstName, 'login');
};

export const registerSchema = z.object({
  firstName: z.string().trim().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().trim().min(2, 'Last name must be at least 2 characters'),
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  phone: z.string().trim().min(7, 'Phone number must be at least 7 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or phone is required'),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  phone: z.string().min(7).optional(),
  address: z.string().optional(),
  city: z.string().optional(),
});

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export const sendRegistrationOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Registration details are invalid' });
      return;
    }
    const { firstName, lastName, email, phone, password } = parsed.data;
    if (await User.findOne({ email })) {
      res.status(400).json({ success: false, message: "Bu email manzil allaqachon ro'yxatdan o'tgan" });
      return;
    }
    if (await User.findOne({ phone })) {
      res.status(400).json({ success: false, message: 'Phone number is already registered' });
      return;
    }
    const code = randomInt(100000, 1000000).toString();
    const hashedPassword = await bcrypt.hash(password, 12);
    await OtpVerification.findOneAndUpdate(
      { email },
      { $set: { email, codeHash: otpDigest(code), purpose: 'registration', pendingUserData: { firstName, lastName, phone, hashedPassword }, attempts: 0, expiresAt: new Date(Date.now() + 5 * 60 * 1000) }, $unset: { userId: 1 } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    await sendOtpEmail(email, code, firstName);
    res.status(200).json({ success: true, message: 'Tasdiqlash kodi Gmail pochtangizga yuborildi' });
  } catch (error) { next(error); }
};

export const verifyRegistrationOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const code = typeof req.body.code === 'string' ? req.body.code : '';
    if (!z.string().email().safeParse(email).success || !/^\d{6}$/.test(code)) {
      res.status(400).json({ success: false, message: 'Enter a valid email and 6-digit code' });
      return;
    }
    const pending = await OtpVerification.findOne({ email, purpose: 'registration' });
    if (!pending || pending.expiresAt < new Date()) {
      if (pending) await pending.deleteOne();
      res.status(400).json({ success: false, message: "Kod muddati tugagan. Qaytadan kod so'rang" });
      return;
    }
    if (pending.attempts >= 5) {
      await pending.deleteOne();
      res.status(429).json({ success: false, message: "Juda ko'p noto'g'ri urinish. Qaytadan ro'yxatdan o'ting" });
      return;
    }
    if (!otpMatches(code, pending.codeHash)) {
      await OtpVerification.findOneAndUpdate({ _id: pending._id, attempts: { $lt: 5 } }, { $inc: { attempts: 1 } });
      res.status(400).json({ success: false, message: "Noto'g'ri tasdiqlash kodi! Pochtadagi 6 xonali kodni tekshiring" });
      return;
    }
    const claim = await OtpVerification.findOneAndDelete({ _id: pending._id, purpose: 'registration', codeHash: otpDigest(code), attempts: { $lt: 5 }, expiresAt: { $gt: new Date() } });
    if (!claim) {
      res.status(400).json({ success: false, message: "Kod muddati tugagan. Qaytadan kod so'rang" });
      return;
    }
    const data = claim.pendingUserData;
    if (!data || !data.firstName || !data.lastName || !data.phone || !data.hashedPassword) {
      res.status(400).json({ success: false, message: 'Registration details are missing. Request a new verification code.' });
      return;
    }
    const existing = await User.findOne({ $or: [{ email }, { phone: data.phone }] });
    if (existing) {
      res.status(400).json({ success: false, message: existing.email === email ? "Bu email manzil allaqachon ro'yxatdan o'tgan" : 'Phone number is already registered' });
      return;
    }
    const user = await User.create({ firstName: data.firstName, lastName: data.lastName, email, phone: data.phone, password: data.hashedPassword, role: 'customer', isEmailVerified: true, isActive: true });
    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);
    res.status(201).json({
      success: true, message: 'Registration successful',
      user: { _id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email, phone: user.phone, address: user.address, city: user.city, role: user.role, branchId: user.branchId, isActive: user.isActive, createdAt: user.createdAt },
      accessToken, refreshToken,
    });
  } catch (error) { next(error); }
};

export const googleLogin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const credential = typeof req.body.credential === 'string' ? req.body.credential : '';
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!credential || !clientId) {
    res.status(401).json({ success: false, message: 'A verified Google credential is required' });
    return;
  }
  let claims;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: clientId });
    claims = ticket.getPayload();
  } catch {
    res.status(401).json({ success: false, message: 'Google credential is invalid or expired' });
    return;
  }
  if (!claims?.email || !claims.email_verified) {
    res.status(401).json({ success: false, message: 'Google email verification failed' });
    return;
  }
  const user = await User.findOne({ email: claims.email.toLowerCase() });
  if (!user || !user.isActive) {
    res.status(401).json({ success: false, message: 'No active STYLESTORE account is linked to this Google email' });
    return;
  }
  try {
    await createLoginOtp(user);
    res.status(200).json({ success: true, requiresOtp: true, message: 'A sign-in verification code was sent to your email.', email: user.email });
  } catch (error) { next(error); }
};

// Keep the old endpoint closed so it cannot bypass email verification.
export const register = async (_req: Request, res: Response): Promise<void> => {
  res.status(400).json({ success: false, message: 'Email verification is required. Use /register/send-otp.' });
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { identifier, password } = req.body;

    // Search by email or phone
    const cleanIdentifier = identifier.trim();
    const isEmail = cleanIdentifier.includes('@');
    const user = await User.findOne(
      isEmail ? { email: cleanIdentifier.toLowerCase() } : { phone: cleanIdentifier }
    ).select('+password');

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.',
      });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: 'Account is deactivated. Please contact support.',
      });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'Invalid email/phone or password.',
      });
      return;
    }

    await createLoginOtp(user);
    res.status(200).json({ success: true, requiresOtp: true, message: 'A sign-in verification code was sent to your email.', email: user.email });
  } catch (error) {
    next(error);
  }
};

export const verifyLoginOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const code = typeof req.body.code === 'string' ? req.body.code : '';
    if (!z.string().email().safeParse(email).success || !/^\d{6}$/.test(code)) {
      res.status(400).json({ success: false, message: 'Enter a valid email and 6-digit code' });
      return;
    }
    const pending = await OtpVerification.findOne({ email, purpose: 'login' });
    if (!pending || pending.expiresAt < new Date()) {
      if (pending) await pending.deleteOne();
      res.status(400).json({ success: false, message: 'The sign-in code expired. Request a new code.' });
      return;
    }
    if (pending.attempts >= 5) {
      await pending.deleteOne();
      res.status(429).json({ success: false, message: 'Too many incorrect attempts. Sign in again to request a new code.' });
      return;
    }
    if (!otpMatches(code, pending.codeHash)) {
      await OtpVerification.findOneAndUpdate({ _id: pending._id, attempts: { $lt: 5 } }, { $inc: { attempts: 1 } });
      res.status(400).json({ success: false, message: 'Incorrect verification code. Check the 6-digit code in your email.' });
      return;
    }
    const claim = await OtpVerification.findOneAndDelete({ _id: pending._id, purpose: 'login', codeHash: otpDigest(code), attempts: { $lt: 5 }, expiresAt: { $gt: new Date() } });
    if (!claim?.userId) {
      res.status(400).json({ success: false, message: 'The sign-in code expired. Request a new code.' });
      return;
    }
    const user = await User.findById(claim.userId);
    if (!user || !user.isActive) {
      res.status(401).json({ success: false, message: 'Account is unavailable. Contact support.' });
      return;
    }
    res.status(200).json({
      success: true, message: 'Login successful',
      user: { _id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email, phone: user.phone, address: user.address, city: user.city, role: user.role, branchId: user.branchId, isActive: user.isActive, createdAt: user.createdAt },
      accessToken: generateAccessToken(user._id, user.role), refreshToken: generateRefreshToken(user._id),
    });
  } catch (error) { next(error); }
};

export const refreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) {
      res.status(400).json({
        success: false,
        message: 'Refresh token is required',
      });
      return;
    }

    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: 'Invalid refresh token or user deactivated',
      });
      return;
    }

    const newAccessToken = generateAccessToken(user._id, user.role);
    const newRefreshToken = generateRefreshToken(user._id);

    res.status(200).json({
      success: true,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Refresh token expired or invalid',
    });
  }
};

export const getMe = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    res.status(200).json({
      success: true,
      user: {
        _id: req.user._id,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        email: req.user.email,
        phone: req.user.phone,
        address: req.user.address,
        city: req.user.city,
        role: req.user.role,
        branchId: req.user.branchId,
        isActive: req.user.isActive,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { firstName, lastName, phone, address, city } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    if (phone && phone !== user.phone) {
      const existingPhone = await User.findOne({ phone, _id: { $ne: user._id } });
      if (existingPhone) {
        res.status(400).json({ success: false, message: 'Phone number is already taken' });
        return;
      }
      user.phone = phone;
    }

    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (address !== undefined) user.address = address;
    if (city !== undefined) user.city = city;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        address: user.address,
        city: user.city,
        role: user.role,
        branchId: user.branchId,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updatePassword = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      res.status(400).json({ success: false, message: 'Current password is incorrect' });
      return;
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};
