import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { ContentService } from '../services/content.service';

const contentService = new ContentService();

export class ContentController {
  async getPreview(req: AuthRequest, res: Response) {
    try {
      const content = await contentService.getContentForUser(req.userId!);

      res.json({
        message: 'Preview generated successfully',
        content,
      });
    } catch (error) {
      console.error('Get preview error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
