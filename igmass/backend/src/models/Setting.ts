import db from '../db/database';

export class SettingModel {
  static get(key: string): string | null {
    const stmt = db.prepare('SELECT value FROM settings WHERE key = ?');
    const row = stmt.get(key) as { value: string } | undefined;
    return row ? row.value : null;
  }

  static set(key: string, value: string): void {
    const stmt = db.prepare(`
      INSERT INTO settings (key, value) VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `);
    stmt.run(key, value);
  }

  static getBoolean(key: string): boolean {
    const value = this.get(key);
    return value === 'true';
  }
}
