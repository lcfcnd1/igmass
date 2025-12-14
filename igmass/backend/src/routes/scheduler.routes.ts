import { Router } from 'express';
import { SchedulerService } from '../services/scheduler.service';
import { Logger } from '../utils/logger';

const router = Router();

router.post('/toggle', async (req, res) => {
  try {
    const enabled = await SchedulerService.toggle();
    Logger.info('Scheduler toggle solicitado', { enabled });
    res.json({ schedulerEnabled: enabled });
  } catch (error: any) {
    Logger.error('Error al hacer toggle del scheduler', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

export default router;
