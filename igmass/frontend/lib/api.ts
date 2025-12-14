import axios from 'axios';

// En producción, la API está en /igmass/api/ (proxied por nginx)
// En desarrollo, usa la URL del .env o localhost:3010/api
const getApiUrl = () => {
  if (typeof window !== 'undefined') {
    // Cliente: usar ruta relativa si estamos en producción (bajo /igmass)
    if (window.location.pathname.startsWith('/igmass')) {
      return '/igmass/api';
    }
  }
  // Fallback a variable de entorno o localhost
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3010/api';
};

const API_URL = getApiUrl();

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface StatusResponse {
  schedulerEnabled: boolean;
  lastRunAt: string | null;
  nextRunAt: string | null;
}

export interface ImageItem {
  id: number;
  createdAt: string;
  driveUrl: string | null;
  status: string;
  shortLog: string;
}

export interface LogItem {
  timestamp: string;
  level: string;
  message: string;
  context: any;
}

export const apiClient = {
  getStatus: async (): Promise<StatusResponse> => {
    const response = await api.get<StatusResponse>('/status');
    return response.data;
  },

  toggleScheduler: async (): Promise<{ schedulerEnabled: boolean }> => {
    const response = await api.post<{ schedulerEnabled: boolean }>('/scheduler/toggle');
    return response.data;
  },

  getImages: async (limit: number = 50): Promise<ImageItem[]> => {
    const response = await api.get<ImageItem[]>('/images', { params: { limit } });
    return response.data;
  },

  getLogs: async (limit: number = 100): Promise<LogItem[]> => {
    const response = await api.get<LogItem[]>('/logs', { params: { limit } });
    return response.data;
  },

  generateNow: async (): Promise<{ message: string; status: string }> => {
    const response = await api.post<{ message: string; status: string }>('/generate-now');
    return response.data;
  },
};
