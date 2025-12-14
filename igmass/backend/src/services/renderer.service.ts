import axios from 'axios';
import { Logger } from '../utils/logger';

const RENDERER_URL = process.env.RENDERER_URL || 'http://localhost:5001';

export interface RenderResponse {
  filePath: string;
}

export class RendererService {
  static async renderImage(outputDir: string): Promise<string> {
    try {
      Logger.info('Llamando al servicio de renderizado', { outputDir });
      
      const response = await axios.post<RenderResponse>(
        `${RENDERER_URL}/render`,
        { outputDir },
        {
          timeout: 60000, // 60 segundos timeout
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.data.filePath) {
        throw new Error('El servicio de renderizado no devolvió filePath');
      }

      Logger.info('Imagen renderizada exitosamente', { filePath: response.data.filePath });
      return response.data.filePath;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || 'Error desconocido';
      Logger.error('Error al renderizar imagen', { error: errorMessage, outputDir });
      throw new Error(`Error al renderizar: ${errorMessage}`);
    }
  }
}
