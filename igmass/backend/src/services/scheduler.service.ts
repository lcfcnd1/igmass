import { SettingModel } from '../models/Setting';
import { ImageModel } from '../models/Image';
import { RendererService } from './renderer.service';
import { RcloneService } from './rclone.service';
import { Logger } from '../utils/logger';
import path from 'path';
import fs from 'fs';

const SCHEDULE_INTERVAL_MS = 30 * 60 * 1000; // 30 minutos

let schedulerInterval: NodeJS.Timeout | null = null;
let isRunning = false;

export class SchedulerService {
  static start(): void {
    if (schedulerInterval) {
      Logger.warn('El scheduler ya está corriendo');
      return;
    }

    Logger.info('Iniciando scheduler', { intervalMinutes: 30 });
    
    // Ejecutar inmediatamente al iniciar (opcional, puedes comentarlo)
    // this.executeJob();

    schedulerInterval = setInterval(() => {
      this.executeJob();
    }, SCHEDULE_INTERVAL_MS);

    Logger.info('Scheduler iniciado correctamente');
  }

  static stop(): void {
    if (schedulerInterval) {
      clearInterval(schedulerInterval);
      schedulerInterval = null;
      Logger.info('Scheduler detenido');
    }
  }

  static isEnabled(): boolean {
    return SettingModel.getBoolean('scheduler_enabled');
  }

  static async toggle(): Promise<boolean> {
    const currentValue = SettingModel.getBoolean('scheduler_enabled');
    const newValue = !currentValue;
    SettingModel.set('scheduler_enabled', String(newValue));
    
    Logger.info('Scheduler toggle', { enabled: newValue });
    
    if (newValue && !schedulerInterval) {
      this.start();
    } else if (!newValue && schedulerInterval) {
      this.stop();
    }
    
    return newValue;
  }

  static async executeJob(): Promise<void> {
    if (isRunning) {
      Logger.warn('Job ya está ejecutándose, saltando esta ejecución');
      return;
    }

    const enabled = this.isEnabled();
    if (!enabled) {
      Logger.info('Scheduler skipped (disabled)');
      return;
    }

    isRunning = true;
    const startTime = new Date().toISOString();

    try {
      Logger.info('Iniciando generación automática de imagen', { startTime });

      // 1. Generar imagen usando el renderer
      const outputDir = path.join(__dirname, '../../data/outputs');
      // Asegurar que el directorio existe
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      const filePath = await RendererService.renderImage(outputDir);

      const fileName = path.basename(filePath);
      const createdAt = new Date().toISOString();

      // 2. Crear registro en la base de datos con status "generated"
      const imageId = ImageModel.create({
        created_at: createdAt,
        file_name: fileName,
        status: 'generated',
      });

      Logger.info('Imagen generada y registrada', { imageId, fileName });

      // 3. Subir a Google Drive
      const uploadResult = await RcloneService.uploadFile(filePath);

      if (uploadResult.success) {
        // 4. Actualizar registro con status "uploaded" y drive_url
        ImageModel.update(imageId, {
          status: 'uploaded',
          drive_url: uploadResult.driveUrl,
        });

        Logger.info('Proceso completado exitosamente', {
          imageId,
          fileName,
          driveUrl: uploadResult.driveUrl,
        });
      } else {
        // 5. Marcar como failed si hubo error
        ImageModel.update(imageId, {
          status: 'failed',
          error_message: uploadResult.error || 'Error desconocido al subir',
        });

        Logger.error('Error al subir imagen a Drive', {
          imageId,
          fileName,
          error: uploadResult.error,
        });
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Error desconocido';
      Logger.error('Error en el job del scheduler', {
        error: errorMessage,
        startTime,
      });

      // Intentar registrar el error en la base de datos si es posible
      try {
        ImageModel.create({
          created_at: new Date().toISOString(),
          file_name: 'unknown',
          status: 'failed',
          error_message: errorMessage,
        });
      } catch (dbError) {
        Logger.error('Error al registrar fallo en la base de datos', { error: dbError });
      }
    } finally {
      isRunning = false;
    }
  }

  static getNextRunTime(): Date | null {
    if (!schedulerInterval || !this.isEnabled()) {
      return null;
    }
    const now = Date.now();
    return new Date(now + SCHEDULE_INTERVAL_MS);
  }

  static getLastRunTime(): Date | null {
    // Esto requeriría tracking adicional, por ahora retornamos null
    // Podrías agregar una tabla de ejecuciones o leer el último log
    return null;
  }
}
