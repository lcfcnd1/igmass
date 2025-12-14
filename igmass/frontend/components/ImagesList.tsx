'use client';

import { useEffect, useState } from 'react';
import { apiClient, ImageItem } from '@/lib/api';

export default function ImagesList() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchImages = async () => {
    try {
      const data = await apiClient.getImages(50);
      setImages(data);
    } catch (error) {
      console.error('Error al obtener imágenes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
    const interval = setInterval(fetchImages, 10000); // Polling cada 10 segundos
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="card">Cargando historial...</div>;
  }

  return (
    <div className="card">
      <h2>Historial de Imágenes</h2>
      {images.length === 0 ? (
        <p>No hay imágenes generadas aún.</p>
      ) : (
        <div className="images-list">
          <table>
            <thead>
              <tr>
                <th>Fecha/Hora</th>
                <th>Estado</th>
                <th>Enlace</th>
                <th>Log</th>
              </tr>
            </thead>
            <tbody>
              {images.map((img) => (
                <tr key={img.id}>
                  <td>{new Date(img.createdAt).toLocaleString('es-ES')}</td>
                  <td>
                    <span className={`status-badge ${img.status}`}>
                      {img.status}
                    </span>
                  </td>
                  <td>
                    {img.driveUrl ? (
                      <a 
                        href={img.driveUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="drive-link"
                      >
                        Ver en Drive
                      </a>
                    ) : (
                      <span className="no-link">-</span>
                    )}
                  </td>
                  <td className="log-cell">{img.shortLog}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
