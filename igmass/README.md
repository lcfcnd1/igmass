# igmass - Sistema Automatizado de Generación de Imágenes Esotéricas

Sistema completo para generar imágenes esotéricas automáticamente cada 30 minutos, combinando fondos, velas PNG y texto, subiéndolas a Google Drive y manteniendo un historial en SQLite.

## Arquitectura

El proyecto consta de 3 componentes principales:

1. **Backend API** (Node.js + TypeScript + Express)
   - Coordina el scheduler cada 30 minutos
   - Llama al servicio Python de renderizado
   - Sube archivos a Google Drive usando rclone
   - Guarda historial y logs en SQLite
   - Expone API REST en puerto 3010

2. **Renderer Service** (Python + Flask + Pillow)
   - Servicio HTTP que renderiza imágenes combinando fondo + vela + texto
   - Formato 9:16 vertical (1080x1920)
   - Escucha en puerto 5001

3. **Frontend** (Next.js + TypeScript)
   - Panel web para ver estado, historial y logs
   - Control del scheduler (pausar/reanudar)
   - Generación manual de imágenes
   - Servido en puerto 3011

## Requisitos Previos

- Node.js LTS (v18 o superior)
- Python 3.8+
- rclone configurado con remote "gdrive" apuntando a Google Drive
- nginx instalado y configurado
- VPS con acceso SSH

## Instalación

### 1. Clonar/Descargar el proyecto

```bash
cd /ruta/del/proyecto
# El proyecto debe estar en: /ruta/del/proyecto/igmass/
```

### 2. Configurar rclone

**IMPORTANTE:** Debes configurar rclone antes de iniciar el sistema.

```bash
# Configurar rclone (solo una vez)
rclone config

# Crear un nuevo remote llamado "gdrive" apuntando a Google Drive
# Sigue las instrucciones interactivas de rclone
# Asegúrate de que el remote se llame exactamente "gdrive"
```

### 3. Backend

```bash
cd backend

# Instalar dependencias
npm install

# Copiar archivo de entorno
cp .env.example .env
# Editar .env si es necesario (por defecto funciona con valores por defecto)

# La base de datos se creará automáticamente al iniciar
# El directorio data/ se creará automáticamente

# Desarrollo
npm run dev

# Producción
npm run build
npm run start
```

El backend iniciará en `http://localhost:3010`

### 4. Renderer (Python)

```bash
cd renderer

# Crear entorno virtual (recomendado)
python3 -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Copiar archivo de entorno
cp .env.example .env
# Editar .env si es necesario

# Preparar carpetas con imágenes
# Coloca imágenes de fondo en: ./backgrounds/ (PNG, JPG)
# Coloca imágenes de velas con transparencia en: ./candles/ (PNG)

# Ejecutar servidor
python app.py

# O con gunicorn para producción:
# pip install gunicorn
# gunicorn -w 1 -b 127.0.0.1:5001 app:app
```

El renderer iniciará en `http://localhost:5001`

**Nota:** Asegúrate de tener al menos una imagen de fondo y una vela en las carpetas correspondientes, o el sistema creará fondos sólidos por defecto.

### 5. Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Copiar archivo de entorno
cp .env.example .env
# Editar .env si es necesario (NEXT_PUBLIC_API_URL)

# Desarrollo
npm run dev

# Producción
npm run build
npm run start
```

El frontend iniciará en `http://localhost:3011`

### 6. Configurar nginx

**IMPORTANTE:** Este proyecto usa `sites-default`, NO `sites-available/sites-enabled`.

1. Edita tu archivo de configuración de nginx (típicamente `/etc/nginx/sites-default/default`)

2. Agrega los bloques de `location` del archivo `nginx.conf.example` dentro de tu `server` block existente.

3. Verifica la configuración:
```bash
sudo nginx -t
```

4. Recarga nginx:
```bash
sudo systemctl reload nginx
```

El frontend estará disponible en: `http://sqsoft.top/igmass`
La API estará disponible en: `http://sqsoft.top/igmass/api/`

## Estructura del Proyecto

```
igmass/
├── backend/
│   ├── src/
│   │   ├── db/           # Base de datos SQLite
│   │   ├── models/       # Modelos de datos
│   │   ├── routes/       # Rutas API
│   │   ├── services/     # Lógica de negocio (scheduler, rclone, renderer)
│   │   ├── utils/        # Utilidades (logger)
│   │   └── index.ts      # Servidor principal
│   ├── data/             # Base de datos SQLite y outputs (generado automáticamente)
│   └── package.json
├── renderer/
│   ├── backgrounds/      # Imágenes de fondo (PNG, JPG)
│   ├── candles/          # Imágenes de velas con transparencia (PNG)
│   ├── output/           # Imágenes generadas temporalmente
│   ├── app.py            # Servidor Flask
│   ├── render_image.py   # Lógica de renderizado
│   └── requirements.txt
├── frontend/
│   ├── app/              # Next.js App Router
│   ├── components/       # Componentes React
│   ├── lib/              # Utilidades (API client)
│   └── package.json
├── nginx.conf.example    # Ejemplo de configuración nginx
└── README.md
```

## Uso

### Iniciar el sistema completo

En producción, usa un gestor de procesos como PM2 o systemd:

**Con PM2:**

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Iniciar backend
cd backend
pm2 start npm --name "igmass-backend" -- start

# Iniciar renderer (desde el directorio renderer)
cd ../renderer
source venv/bin/activate
pm2 start python --name "igmass-renderer" -- app.py

# Iniciar frontend
cd ../frontend
pm2 start npm --name "igmass-frontend" -- start

# Ver logs
pm2 logs

# Guardar configuración para auto-inicio
pm2 save
pm2 startup
```

**Con systemd (ejemplo para backend):**

Crear `/etc/systemd/system/igmass-backend.service`:

```ini
[Unit]
Description=igmass Backend API
After=network.target

[Service]
Type=simple
User=tu-usuario
WorkingDirectory=/ruta/del/proyecto/igmass/backend
ExecStart=/usr/bin/node dist/index.js
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable igmass-backend
sudo systemctl start igmass-backend
```

### Panel Web

Accede a `http://sqsoft.top/igmass` para:

- Ver el estado del scheduler (ON/OFF)
- Ver la próxima ejecución programada
- Pausar/reanudar el scheduler
- Generar una imagen manualmente
- Ver el historial de imágenes generadas
- Ver los logs del sistema (con polling automático cada 5 segundos)

## API Endpoints

### GET `/api/status`
Devuelve el estado del scheduler:
```json
{
  "schedulerEnabled": true,
  "lastRunAt": "2024-01-01T12:00:00Z",
  "nextRunAt": "2024-01-01T12:30:00Z"
}
```

### POST `/api/scheduler/toggle`
Cambia el estado del scheduler (ON/OFF):
```json
{
  "schedulerEnabled": false
}
```

### GET `/api/images?limit=50`
Lista las últimas imágenes generadas:
```json
[
  {
    "id": 1,
    "createdAt": "2024-01-01T12:00:00Z",
    "driveUrl": "gdrive:igmass-outputs/imagen.png",
    "status": "uploaded",
    "shortLog": "OK"
  }
]
```

### GET `/api/logs?limit=100`
Lista los últimos logs:
```json
[
  {
    "timestamp": "2024-01-01T12:00:00Z",
    "level": "info",
    "message": "Imagen generada exitosamente",
    "context": null
  }
]
```

### POST `/api/generate-now`
Fuerza la generación inmediata de una imagen:
```json
{
  "message": "Generación iniciada",
  "status": "processing"
}
```

## Configuración de rclone

El sistema espera que tengas configurado un remote de rclone llamado `gdrive` que apunte a Google Drive.

**Pasos para configurar:**

1. Instalar rclone: `sudo apt install rclone` (o según tu distribución)

2. Configurar:
```bash
rclone config
```

3. Crear nuevo remote:
   - Nombre: `gdrive`
   - Tipo: Google Drive
   - Sigue las instrucciones para autenticación OAuth

4. Verificar:
```bash
rclone lsd gdrive:
```

5. El sistema subirá las imágenes a: `gdrive:igmass-outputs/`

## Base de Datos

La base de datos SQLite se crea automáticamente en `backend/data/igmass.db` al iniciar el backend.

**Tablas:**

- `settings`: Configuración del sistema (scheduler_enabled)
- `images`: Historial de imágenes generadas
- `logs`: Logs del sistema

## Troubleshooting

### El scheduler no genera imágenes

1. Verifica que el scheduler esté habilitado en la base de datos:
```bash
sqlite3 backend/data/igmass.db "SELECT * FROM settings WHERE key='scheduler_enabled';"
```

2. Verifica los logs del backend:
```bash
# Si usas PM2
pm2 logs igmass-backend

# O revisa la consola donde corre el backend
```

3. Verifica que el servicio de renderizado esté corriendo y accesible:
```bash
curl http://localhost:5001/health
```

### Error al subir a Google Drive

1. Verifica que rclone esté configurado:
```bash
rclone config show gdrive
```

2. Prueba manualmente:
```bash
rclone copy /ruta/a/archivo.png gdrive:igmass-outputs
```

3. Verifica permisos de escritura en Google Drive

### El frontend no carga

1. Verifica que Next.js esté corriendo en el puerto 3011
2. Verifica la configuración de nginx:
```bash
sudo nginx -t
sudo tail -f /var/log/nginx/error.log
```

3. Verifica que el proxy_pass esté apuntando al puerto correcto

## Desarrollo

### Modo desarrollo

Cada componente tiene su propio comando `dev`:

```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Renderer
cd renderer && source venv/bin/activate && python app.py

# Terminal 3 - Frontend
cd frontend && npm run dev
```

### Agregar nuevas imágenes

1. **Fondos:** Coloca imágenes PNG o JPG en `renderer/backgrounds/`
2. **Velas:** Coloca imágenes PNG con transparencia en `renderer/candles/`

El sistema seleccionará aleatoriamente de estas carpetas al generar imágenes.

## Licencia

ISC

## Autor

Sistema desarrollado para generación automatizada de imágenes esotéricas.
