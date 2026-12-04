import { Router } from 'express';
import {
  deleteMessage,
  getAllMessages,
  getMessageById,
  markMessageRead,
  submitContactMessage,
} from '../controllers/contactController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { contactLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();

router.post('/', contactLimiter, submitContactMessage);

router.get('/', verifyToken, getAllMessages);
router.get('/:id', verifyToken, getMessageById);
router.patch('/:id/read', verifyToken, markMessageRead);
router.put('/:id/read', verifyToken, markMessageRead);
router.delete('/:id', verifyToken, deleteMessage);

export default router;
