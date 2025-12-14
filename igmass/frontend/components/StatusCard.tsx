'use client';

import { useEffect, useState } from 'react';
import { apiClient, StatusResponse } from '@/lib/api';

export default function StatusCard() {
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStatus = async () => {
    try {
      const data = await apiClient.getStatus();
      setStatus(data);
    } catch (error) {
      console.error('Error al obtener estado:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000); // Polling cada 5 segundos
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="card">Cargando estado...</div>;
  }

  if (!status) {
    return <div className="card">Error al cargar estado</div>;
  }

  return (
    <div className="card">
      <h2>Estado del Scheduler</h2>
      <div className="status-info">
        <div className="status-item">
          <span className="label">Estado:</span>
          <span className={`value ${status.schedulerEnabled ? 'enabled' : 'disabled'}`}>
            {status.schedulerEnabled ? 'ON' : 'OFF'}
          </span>
        </div>
        {status.lastRunAt && (
          <div className="status-item">
            <span className="label">Última ejecución:</span>
            <span className="value">{new Date(status.lastRunAt).toLocaleString('es-ES')}</span>
          </div>
        )}
        {status.nextRunAt && (
          <div className="status-item">
            <span className="label">Próxima ejecución:</span>
            <span className="value">{new Date(status.nextRunAt).toLocaleString('es-ES')}</span>
          </div>
        )}
      </div>
    </div>
  );
}
