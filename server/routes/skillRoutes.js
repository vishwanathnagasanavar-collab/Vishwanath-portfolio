import { Router } from 'express';
import {
  createSkill,
  deleteSkill,
  getAllSkills,
  getSkillById,
  updateSkill,
} from '../controllers/skillController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { uploadSkillImage } from '../middleware/uploadMiddleware.js';

const router = Router();

router.get('/', getAllSkills);
router.get('/:id', getSkillById);
router.post('/', verifyToken, uploadSkillImage, createSkill);
router.put('/:id', verifyToken, uploadSkillImage, updateSkill);
router.delete('/:id', verifyToken, deleteSkill);

export default router;
