import { Router } from 'express';
import { LogModel } from '../models/Log';

const router = Router();

router.get('/', (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const logs = LogModel.findAll(limit);
    
    res.json(logs.map(log => ({
      timestamp: log.timestamp,
      level: log.level,
      message: log.message,
      context: log.context ? JSON.parse(log.context) : null,
    })));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
