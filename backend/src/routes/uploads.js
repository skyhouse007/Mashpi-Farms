import { Router } from 'express';
import multer from 'multer';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { isImageKitConfigured, uploadBuffer } from '../services/imagekit.js';

const router = Router();

const MAX_IMAGE_OR_PDF_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 80 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_VIDEO_BYTES },
  fileFilter(_req, file, cb) {
    const isImage = /^image\//.test(file.mimetype);
    const isVideo = /^video\//.test(file.mimetype);
    const isPdf = file.mimetype === 'application/pdf';
    const ok = isImage || isVideo || isPdf;
    cb(ok ? null : new Error('Only images, videos, and PDF files are allowed'), ok);
  },
});

router.use(requireAuth, requireAdmin);

router.get('/status', (_req, res) => {
  res.json({
    imageKit: isImageKitConfigured(),
    maxFileBytes: 5 * 1024 * 1024,
    maxVideoBytes: MAX_VIDEO_BYTES,
  });
});

router.post('/', (req, res, next) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      let message = err.message || 'Upload failed';
      if (err.code === 'LIMIT_FILE_SIZE') {
        message = /^video\//.test(req.file?.mimetype ?? '')
          ? 'Video is too large (max 80 MB)'
          : 'File is too large (max 5 MB)';
      }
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