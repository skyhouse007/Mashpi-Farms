import { Router } from 'express';
import multer from 'multer';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { isImageKitConfigured, uploadBuffer } from '../services/imagekit.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    const ok = /^image\//.test(file.mimetype) || file.mimetype === 'application/pdf';
    cb(ok ? null : new Error('Only images and PDF files are allowed'), ok);
  },
});

router.use(requireAuth, requireAdmin);

router.get('/status', (_req, res) => {
  res.json({
    imageKit: isImageKitConfigured(),
    maxFileBytes: 5 * 1024 * 1024,
  });
});

router.post('/', (req, res, next) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      const message =
        err.code === 'LIMIT_FILE_SIZE' ? 'File is too large (max 5 MB)' : err.message || 'Upload failed';
      return res.status(400).json({ message });
    }
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }
      const folder = req.body.folder || 'cottages';
      const result = await uploadBuffer({
        buffer: req.file.buffer,
        fileName: req.file.originalname,
        folder,
      });
      res.status(201).json(result);
    } catch (e) {
      next(e);
    }
  });
});

export default router;