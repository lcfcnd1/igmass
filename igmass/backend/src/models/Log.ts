import db from '../db/database';

export type LogLevel = 'info' | 'error' | 'warn' | 'debug';

export interface LogRow {
  id: number;
  timestamp: string;
  level: LogLevel;
  message: string;
  context: string | null;
}

export interface LogCreate {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: any;
}

export class LogModel {
  static create(data: LogCreate): number {
    const stmt = db.prepare(`
      INSERT INTO logs (timestamp, level, message, context)
      VALUES (?, ?, ?, ?)
    `);
    const contextStr = data.context ? JSON.stringify(data.context) : null;
    const result = stmt.run(
      data.timestamp,
      data.level,
      data.message,
      contextStr
    );
    return result.lastInsertRowid as number;
  }

  static findAll(limit: number = 100): LogRow[] {
    const stmt = db.prepare(`
      SELECT id, timestamp, level, message, context
      FROM logs
      ORDER BY timestamp DESC
      LIMIT ?
    `);
    return stmt.all(limit) as LogRow[];
  }
}
