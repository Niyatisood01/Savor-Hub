import { Router } from 'express';
import { getUploadSignature, uploadSingleImage } from '../controllers/uploadController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { uploadSingle } from '../middleware/uploadMiddleware.js';

const router = Router();

router.post('/signature', authenticate, getUploadSignature);
router.post('/file', authenticate, uploadSingle, uploadSingleImage);

export default router;
