import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../data/igmass.db');

// Asegurar que el directorio existe
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(DB_PATH);

// Habilitar foreign keys
db.pragma('foreign_keys = ON');

// Inicializar tablas
export function initializeDatabase(): void {
  // Tabla settings
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  // Tabla images
  db.exec(`
    CREATE TABLE IF NOT EXISTS images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      file_name TEXT NOT NULL,
      drive_url TEXT,
      status TEXT NOT NULL,
      error_message TEXT
    )
  `);

  // Tabla logs
  db.exec(`
    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT NOT NULL,
      level TEXT NOT NULL,
      message TEXT NOT NULL,
      context TEXT
    )
  `);

  // Crear índice para logs por timestamp
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_logs_timestamp ON logs(timestamp DESC)
  `);

  // Crear índice para images por created_at
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_images_created_at ON images(created_at DESC)
  `);

  // Inicializar settings si no existe
  const schedulerSetting = db.prepare('SELECT value FROM settings WHERE key = ?').get('scheduler_enabled');
  if (!schedulerSetting) {
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('scheduler_enabled', 'true');
  }
}

export default db;
