import express from 'express';
import dotenv from 'dotenv';
import { initializeDatabase } from './db/database';
import { Logger } from './utils/logger';
import { SchedulerService } from './services/scheduler.service';
import statusRoutes from './routes/status.routes';
import schedulerRoutes from './routes/scheduler.routes';
import imagesRoutes from './routes/images.routes';
import logsRoutes from './routes/logs.routes';
import generateRoutes from './routes/generate.routes';
import path from 'path';
import fs from 'fs';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3010;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS básico (ajusta según necesites)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Crear directorio de outputs si no existe
const outputsDir = path.join(__dirname, '../data/outputs');
if (!fs.existsSync(outputsDir)) {
  fs.mkdirSync(outputsDir, { recursive: true });
}

// Inicializar base de datos
try {
  initializeDatabase();
  Logger.info('Base de datos inicializada correctamente');
} catch (error: any) {
  Logger.error('Error al inicializar base de datos', { error: error.message });
  process.exit(1);
}

// Rutas API
app.use('/api/status', statusRoutes);
app.use('/api/scheduler', schedulerRoutes);
app.use('/api/images', imagesRoutes);
app.use('/api/logs', logsRoutes);
app.use('/api', generateRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Iniciar servidor
app.listen(PORT, () => {
  Logger.info(`Backend API escuchando en puerto ${PORT}`);
  
  // Iniciar scheduler si está habilitado
  if (SchedulerService.isEnabled()) {
    SchedulerService.start();
    Logger.info('Scheduler iniciado automáticamente');
  }
});

// Manejo de cierre graceful
process.on('SIGTERM', () => {
  Logger.info('SIGTERM recibido, cerrando servidor...');
  SchedulerService.stop();
  process.exit(0);
});

process.on('SIGINT', () => {
  Logger.info('SIGINT recibido, cerrando servidor...');
  SchedulerService.stop();
  process.exit(0);
});
