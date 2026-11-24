import { Router } from 'express';
import {
  register,
  login,
  refreshToken,
  getMe,
  updateProfile,
  updatePassword,
  logout,
  registerSchema,
  loginSchema,
  updateProfileSchema,
  updatePasswordSchema,
} from '../controllers/authController';
import { protect } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validateMiddleware';

const router = Router();

router.post('/register', validateRequest(registerSchema), register);
router.post('/login', validateRequest(loginSchema), login);
router.post('/refresh', refreshToken);
router.post('/logout', logout);

router.get('/me', protect, getMe);
router.put('/profile', protect, validateRequest(updateProfileSchema), updateProfile);
router.put('/password', protect, validateRequest(updatePasswordSchema), updatePassword);

export default router;
