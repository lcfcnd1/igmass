import { Router } from 'express';
import { ImageModel } from '../models/Image';

const router = Router();

router.get('/', (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const images = ImageModel.findAll(limit);
    
    res.json(images.map(img => ({
      id: img.id,
      createdAt: img.created_at,
      driveUrl: img.drive_url,
      status: img.status,
      shortLog: img.error_message || 'OK',
    })));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
