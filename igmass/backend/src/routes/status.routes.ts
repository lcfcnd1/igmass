import { Router } from 'express';
import { SchedulerService } from '../services/scheduler.service';
import { ImageModel } from '../models/Image';

const router = Router();

router.get('/status', (req, res) => {
  try {
    const schedulerEnabled = SchedulerService.isEnabled();
    const lastRunAt = null; // Podrías implementar tracking de última ejecución
    const nextRunAt = SchedulerService.getNextRunTime()?.toISOString() || null;

    res.json({
      schedulerEnabled,
      lastRunAt,
      nextRunAt,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
