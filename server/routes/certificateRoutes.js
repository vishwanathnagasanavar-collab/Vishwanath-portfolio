import { Router } from 'express';
import {
  createCertificate,
  deleteCertificate,
  getAllCertificates,
  getCertificateById,
  updateCertificate,
} from '../controllers/certificateController.js';
import { verifyToken } from '../middleware/authMiddleware.js';
import { uploadCertificateFile } from '../middleware/uploadMiddleware.js';

const router = Router();

router.get('/', getAllCertificates);
router.get('/:id', getCertificateById);
router.post('/', verifyToken, uploadCertificateFile, createCertificate);
router.put('/:id', verifyToken, uploadCertificateFile, updateCertificate);
router.delete('/:id', verifyToken, deleteCertificate);

export default router;
