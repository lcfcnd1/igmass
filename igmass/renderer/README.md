# Renderer Service - igmass

Servicio Python para renderizar imágenes esotéricas combinando fondos, velas y texto.

## Instalación

```bash
pip install -r requirements.txt
```

## Configuración

1. Copia `.env.example` a `.env` y ajusta los valores si es necesario.
2. Coloca imágenes de fondo en `./backgrounds/` (PNG, JPG)
3. Coloca imágenes de velas con transparencia en `./candles/` (PNG)

## Ejecución

```bash
# Desarrollo
python app.py

# O con gunicorn para producción
gunicorn -w 1 -b 127.0.0.1:5001 app:app
```

## Endpoints

- `GET /health` - Health check
- `POST /render` - Renderiza una imagen
  - Body: `{ "outputDir": "string" }` (opcional)
  - Response: `{ "filePath": "/ruta/completa/imagen.png" }`
