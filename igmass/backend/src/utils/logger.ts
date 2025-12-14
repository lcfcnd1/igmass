import { LogModel, LogLevel } from '../models/Log';

export class Logger {
  private static formatTimestamp(): string {
    return new Date().toISOString();
  }

  static info(message: string, context?: any): void {
    const timestamp = this.formatTimestamp();
    LogModel.create({ timestamp, level: 'info', message, context });
    console.log(`[${timestamp}] [INFO] ${message}`, context || '');
  }

  static error(message: string, context?: any): void {
    const timestamp = this.formatTimestamp();
    LogModel.create({ timestamp, level: 'error', message, context });
    console.error(`[${timestamp}] [ERROR] ${message}`, context || '');
  }

  static warn(message: string, context?: any): void {
    const timestamp = this.formatTimestamp();
    LogModel.create({ timestamp, level: 'warn', message, context });
    console.warn(`[${timestamp}] [WARN] ${message}`, context || '');
  }

  static debug(message: string, context?: any): void {
    const timestamp = this.formatTimestamp();
    LogModel.create({ timestamp, level: 'debug', message, context });
    console.debug(`[${timestamp}] [DEBUG] ${message}`, context || '');
  }
}
