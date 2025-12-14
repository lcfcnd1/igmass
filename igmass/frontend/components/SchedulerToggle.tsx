'use client';

import { useState } from 'react';
import { apiClient } from '@/lib/api';

export default function SchedulerToggle() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleToggle = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const result = await apiClient.toggleScheduler();
      setMessage(`Scheduler ${result.schedulerEnabled ? 'activado' : 'desactivado'}`);
      // Recargar la página después de un breve delay para actualizar el estado
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Control del Scheduler</h2>
      <button 
        onClick={handleToggle} 
        disabled={loading}
        className="toggle-button"
      >
        {loading ? 'Procesando...' : 'Pausar/Continuar'}
      </button>
      {message && <p className="message">{message}</p>}
    </div>
  );
}
