'use client';

import { useEffect, useState } from 'react';
import { apiClient, LogItem } from '@/lib/api';

export default function LogsList() {
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const data = await apiClient.getLogs(100);
      setLogs(data);
    } catch (error) {
      console.error('Error al obtener logs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000); // Polling cada 5 segundos
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="card">Cargando logs...</div>;
  }

  const getLevelClass = (level: string) => {
    return `log-level log-level-${level.toLowerCase()}`;
  };

  return (
    <div className="card">
      <h2>Logs del Sistema</h2>
      {logs.length === 0 ? (
        <p>No hay logs disponibles.</p>
      ) : (
        <div className="logs-list">
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Nivel</th>
                <th>Mensaje</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, index) => (
                <tr key={index}>
                  <td className="timestamp-cell">
                    {new Date(log.timestamp).toLocaleString('es-ES')}
                  </td>
                  <td>
                    <span className={getLevelClass(log.level)}>
                      {log.level.toUpperCase()}
                    </span>
                  </td>
                  <td className="message-cell">{log.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
