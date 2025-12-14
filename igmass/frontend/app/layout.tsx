import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'igmass - Sistema de Generación de Imágenes',
  description: 'Panel de control para el sistema automatizado de generación de imágenes esotéricas',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
