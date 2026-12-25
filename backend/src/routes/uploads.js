import { Router } from 'express';
import multer from 'multer';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { isImageKitConfigured, uploadBuffer } from '../services/imagekit.js';
import { shouldTranscodeVideo, transcodeUploadToWebMp4 } from '../services/videoTranscode.js';

const router = Router();

const MAX_IMAGE_OR_PDF_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 500 * 1024 * 1024;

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
          ? `Video is too large (max ${MAX_VIDEO_BYTES / (1024 * 1024)} MB)`
          : 'File is too large (max 5 MB)';
      }
      return res.status(400).json({ message });
    }
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }
      const folder = req.body.folder || 'cottages';
      let buffer = req.file.buffer;
      let fileName = req.file.originalname;

      const isHeroVideo = folder === 'site/videos' || String(folder).startsWith('site/');

      if (shouldTranscodeVideo(fileName, req.file.mimetype, req.file.size)) {
        try {
          const mb = (req.file.size / (1024 * 1024)).toFixed(1);
          const t0 = Date.now();
          console.log(`Video transcode started: ${fileName} (${mb} MB)…`);
          const converted = await transcodeUploadToWebMp4(buffer, fileName, isHeroVideo ? { maxWidth: 1280, preset: 'fast', crf: 28 } : {});
          buffer = converted.buffer;
          fileName = converted.fileName;
          console.log(`Video transcode finished in ${((Date.now() - t0) / 1000).toFixed(1)}s → ${fileName}`);
        } catch (e) {
          console.error('Video transcode failed:', e);
          return res.status(400).json({
            message:
              'Could not convert video to MP4. Install ffmpeg on the server (or set FFMPEG_PATH), or upload an H.264 .mp4 file.',
          });
        }
      } else if (/\.mp4$/i.test(fileName) && !/-web\.mp4$/i.test(fileName)) {
        fileName = fileName.replace(/\.mp4$/i, '-web.mp4');
      }

      const result = await uploadBuffer({
        buffer,
        fileName,
        folder,
      });
      res.status(201).json(result);
    } catch (e) {
      next(e);
    }
  });
});

export default router;