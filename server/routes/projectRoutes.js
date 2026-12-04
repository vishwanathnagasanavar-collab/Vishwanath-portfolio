import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getAllProjects,
  getProjectById,
  updateProject,
} from '../controllers/projectController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { uploadProjectImage } from '../middleware/uploadMiddleware.js';

const router = Router();

router.get('/', getAllProjects);
router.get('/:id', getProjectById);
router.post('/', verifyToken, uploadProjectImage, createProject);
router.put('/:id', verifyToken, uploadProjectImage, updateProject);
router.delete('/:id', verifyToken, deleteProject);

export default router;
