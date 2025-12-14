import { Router } from 'express';
import { SchedulerService } from '../services/scheduler.service';
import { Logger } from '../utils/logger';

const router = Router();

router.post('/generate-now', async (req, res) => {
  try {
    Logger.info('Generación manual solicitada');
    
    // Ejecutar el job inmediatamente sin esperar
    SchedulerService.executeJob().catch((error) => {
      Logger.error('Error en generación manual', { error: error.message });
    });

    res.json({ 
      message: 'Generación iniciada',
      status: 'processing'
    });
  } catch (error: any) {
    Logger.error('Error al iniciar generación manual', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

export default router;
