import db from '../db/database';

export interface ImageRow {
  id: number;
  created_at: string;
  file_name: string;
  drive_url: string | null;
  status: string;
  error_message: string | null;
}

export interface ImageCreate {
  created_at: string;
  file_name: string;
  drive_url?: string | null;
  status: string;
  error_message?: string | null;
}

export class ImageModel {
  static create(data: ImageCreate): number {
    const stmt = db.prepare(`
      INSERT INTO images (created_at, file_name, drive_url, status, error_message)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      data.created_at,
      data.file_name,
      data.drive_url || null,
      data.status,
      data.error_message || null
    );
    return result.lastInsertRowid as number;
  }

  static update(id: number, updates: Partial<ImageCreate>): void {
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.drive_url !== undefined) {
      fields.push('drive_url = ?');
      values.push(updates.drive_url);
    }
    if (updates.status !== undefined) {
      fields.push('status = ?');
      values.push(updates.status);
    }
    if (updates.error_message !== undefined) {
      fields.push('error_message = ?');
      values.push(updates.error_message);
    }

    if (fields.length === 0) return;

    values.push(id);
    const stmt = db.prepare(`UPDATE images SET ${fields.join(', ')} WHERE id = ?`);
    stmt.run(...values);
  }

  static findAll(limit: number = 50): ImageRow[] {
    const stmt = db.prepare(`
      SELECT id, created_at, file_name, drive_url, status, error_message
      FROM images
      ORDER BY created_at DESC
      LIMIT ?
    `);
    return stmt.all(limit) as ImageRow[];
  }

  static findById(id: number): ImageRow | undefined {
    const stmt = db.prepare('SELECT * FROM images WHERE id = ?');
    return stmt.get(id) as ImageRow | undefined;
  }
}
