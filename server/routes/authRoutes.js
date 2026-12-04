import { Router } from 'express';
import {
  changePassword,
  getCurrentAdmin,
  login,
  logout,
} from '../controllers/authController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { loginLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();

router.post('/login', loginLimiter, login);
router.post('/logout', verifyToken, logout);
router.get('/me', verifyToken, getCurrentAdmin);
router.put('/password', verifyToken, changePassword);

export default router;
