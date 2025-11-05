import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/auth.middleware';
import { InterestController } from '../controllers/interest.controller';

const router = Router();
const interestController = new InterestController();

// All interest routes require authentication
router.use(authenticate);

router.get('/', interestController.getInterests);

router.post(
  '/',
  [
    body('topic').notEmpty().trim(),
    body('subtopic').optional().trim(),
    body('keywords').isArray(),
  ],
  interestController.createInterest
);

router.put(
  '/:id',
  [
    body('topic').optional().trim(),
    body('subtopic').optional().trim(),
    body('keywords').optional().isArray(),
    body('isActive').optional().isBoolean(),
  ],
  interestController.updateInterest
);

router.delete('/:id', interestController.deleteInterest);

export { router as interestRoutes };
