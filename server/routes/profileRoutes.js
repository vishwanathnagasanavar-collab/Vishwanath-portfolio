import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  uploadAvatar,
  uploadResume,
} from '../controllers/profileController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { uploadProfileImage, uploadResumeFile } from '../middleware/uploadMiddleware.js';

const router = Router();

router.get('/', getProfile);
router.put('/', verifyToken, updateProfile);
router.post('/image', verifyToken, uploadProfileImage, uploadAvatar);
router.post('/resume', verifyToken, uploadResumeFile, uploadResume);

export default router;
