'use client';

import { useState } from 'react';
import { apiClient } from '@/lib/api';

export default function GenerateNowButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const result = await apiClient.generateNow();
      setMessage(result.message);
    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Generación Manual</h2>
      <button 
        onClick={handleGenerate} 
        disabled={loading}
        className="generate-button"
      >
        {loading ? 'Generando...' : 'Generar Ahora'}
      </button>
      {message && <p className="message">{message}</p>}
    </div>
  );
}
