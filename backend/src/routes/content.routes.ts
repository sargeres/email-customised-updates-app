import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { ContentController } from '../controllers/content.controller';

const router = Router();
const contentController = new ContentController();

router.use(authenticate);

router.get('/preview', contentController.getPreview);

export { router as contentRoutes };
