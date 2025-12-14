import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';
import { Logger } from '../utils/logger';

const execAsync = promisify(exec);

const RCLONE_REMOTE = process.env.RCLONE_REMOTE || 'gdrive';
const RCLONE_PATH = process.env.RCLONE_PATH || 'igmass-outputs';

export interface RcloneUploadResult {
  success: boolean;
  driveUrl?: string;
  error?: string;
}

export class RcloneService {
  /**
   * Sube un archivo a Google Drive usando rclone
   * @param localFilePath Ruta completa del archivo local
   * @returns URL o ruta en Drive (si está disponible) o el nombre del archivo
   */
  static async uploadFile(localFilePath: string): Promise<RcloneUploadResult> {
    try {
      if (!fs.existsSync(localFilePath)) {
        throw new Error(`El archivo no existe: ${localFilePath}`);
      }

      const fileName = path.basename(localFilePath);
      const remotePath = `${RCLONE_REMOTE}:${RCLONE_PATH}/${fileName}`;

      Logger.info('Subiendo archivo a Google Drive', { localFilePath, remotePath });

      // Ejecutar rclone copy
      const { stdout, stderr } = await execAsync(
        `rclone copy "${localFilePath}" "${RCLONE_REMOTE}:${RCLONE_PATH}"`
      );

      if (stderr && !stderr.includes('INFO')) {
        Logger.warn('rclone stderr', { stderr });
      }

      Logger.info('Archivo subido exitosamente a Google Drive', { fileName, remotePath });

      // Intentar obtener la URL pública (opcional, depende de la configuración de rclone)
      // Por ahora, devolvemos la ruta remota
      const driveUrl = `https://drive.google.com/drive/folders/${RCLONE_PATH}/${fileName}`;
      
      // Eliminar archivo local después de subir
      try {
        fs.unlinkSync(localFilePath);
        Logger.info('Archivo local eliminado', { localFilePath });
      } catch (deleteError: any) {
        Logger.error('Error al eliminar archivo local', { error: deleteError.message, localFilePath });
      }

      return {
        success: true,
        driveUrl: remotePath, // O podrías usar la URL pública si la obtienes de rclone
      };
    } catch (error: any) {
      const errorMessage = error.message || 'Error desconocido al subir archivo';
      Logger.error('Error al subir archivo con rclone', { error: errorMessage, localFilePath });
      return {
        success: false,
        error: errorMessage,
      };
    }
  }
}
