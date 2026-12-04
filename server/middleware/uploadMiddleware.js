import crypto from 'crypto';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import {
  UPLOADS_ROOT,
  deleteLocalUploadIfExists,
  toPublicUploadPath,
  verifyUploadedFileSignature,
} from '../utils/fileHelpers.js';
import { AppError } from './errorMiddleware.js';

const IMAGE_MIME_MAP = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/gif': ['.gif'],
};

const CERTIFICATE_MIME_MAP = {
  ...IMAGE_MIME_MAP,
  'application/pdf': ['.pdf'],
};

const PDF_MIME_MAP = {
  'application/pdf': ['.pdf'],
};

function createSafeUploadMiddleware({ folder, allowedMimeMap, maxSizeBytes, fieldName, allowMultipleFields = null }) {
  const destDir = path.join(UPLOADS_ROOT, folder);
  fs.mkdirSync(destDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(destDir, { recursive: true });
      cb(null, destDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const baseName = path
        .basename(file.originalname, ext)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 32) || 'file';
      const uniqueName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${baseName}${ext}`;
      cb(null, uniqueName);
    },
  });

  const fileFilter = (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExts = allowedMimeMap[file.mimetype];
    if (!allowedExts || !allowedExts.includes(ext)) {
      const expected = [...new Set(Object.values(allowedMimeMap).flat())].join(', ');
      return cb(new AppError(`Invalid file type. Allowed formats: ${expected}.`, 400));
    }
    return cb(null, true);
  };

  const uploader = multer({
    storage,
    fileFilter,
    limits: {
      fileSize: maxSizeBytes,
      files: allowMultipleFields ? allowMultipleFields.length : 1,
    },
  });

  const multerMiddleware = allowMultipleFields
    ? uploader.fields(allowMultipleFields)
    : uploader.single(fieldName);

  return (req, res, next) => {
    req.uploadFolder = folder;
    multerMiddleware(req, res, (err) => {
      if (err) {
        return next(err);
      }

      // Verify actual file magic bytes on disk to prevent disguised executable/HTML uploads
      const uploadedFiles = [];
      if (req.file) uploadedFiles.push(req.file);
      if (req.files) {
        for (const list of Object.values(req.files)) {
          if (Array.isArray(list)) uploadedFiles.push(...list);
        }
      }

      for (const file of uploadedFiles) {
        if (!verifyUploadedFileSignature(file.path)) {
          for (const f of uploadedFiles) {
            deleteLocalUploadIfExists(toPublicUploadPath(folder, f.filename));
          }
          return next(
            new AppError('Uploaded file content does not match its declared file type.', 400)
          );
        }
        file.publicUrl = toPublicUploadPath(folder, file.filename);
      }

      return next();
    });
  };
}

export const uploadProjectImage = createSafeUploadMiddleware({
  folder: 'projects',
  allowedMimeMap: IMAGE_MIME_MAP,
  maxSizeBytes: 5 * 1024 * 1024,
  fieldName: 'image',
});

export const uploadSkillImage = createSafeUploadMiddleware({
  folder: 'skills',
  allowedMimeMap: IMAGE_MIME_MAP,
  maxSizeBytes: 2 * 1024 * 1024,
  fieldName: 'image',
});

export const uploadCertificateFile = createSafeUploadMiddleware({
  folder: 'certificates',
  allowedMimeMap: CERTIFICATE_MIME_MAP,
  maxSizeBytes: 10 * 1024 * 1024,
  fieldName: 'document',
});

export const uploadProfileImage = createSafeUploadMiddleware({
  folder: 'profile',
  allowedMimeMap: IMAGE_MIME_MAP,
  maxSizeBytes: 5 * 1024 * 1024,
  fieldName: 'profile_image',
});

export const uploadResumeFile = createSafeUploadMiddleware({
  folder: 'resume',
  allowedMimeMap: PDF_MIME_MAP,
  maxSizeBytes: 10 * 1024 * 1024,
  fieldName: 'resume_file',
});
