import { Router } from 'express';
import {
  register,
  sendRegistrationOtp,
  verifyRegistrationOtp,
  googleLogin,
  login,
  verifyLoginOtp,
  refreshToken,
  getMe,
  updateProfile,
  updatePassword,
  logout,
  loginSchema,
  updateProfileSchema,
  updatePasswordSchema,
} from '../controllers/authController';
import { protect } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateMiddleware';

const router = Router();

router.post('/register', register);
router.post('/register/send-otp', sendRegistrationOtp);
router.post('/register/verify-otp', verifyRegistrationOtp);
router.post('/google', googleLogin);
router.post('/login', validateRequest(loginSchema), login);
router.post('/login/verify-otp', verifyLoginOtp);
router.post('/refresh', refreshToken);
router.post('/logout', logout);

router.get('/me', protect, getMe);
router.put('/profile', protect, validateRequest(updateProfileSchema), updateProfile);
router.put('/password', protect, validateRequest(updatePasswordSchema), updatePassword);

export default router;
