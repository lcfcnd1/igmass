#!/bin/bash
# Script de inicio rápido para desarrollo (no para producción)
# Para producción, usa PM2 o systemd como se describe en el README

echo "Iniciando igmass..."

# Colores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Backend
echo -e "${GREEN}Iniciando Backend...${NC}"
cd backend
if [ ! -d "node_modules" ]; then
    echo "Instalando dependencias del backend..."
    npm install
fi
npm run dev &
BACKEND_PID=$!
cd ..

# Renderer
echo -e "${GREEN}Iniciando Renderer...${NC}"
cd renderer
if [ ! -d "venv" ]; then
    echo "Creando entorno virtual de Python..."
    python3 -m venv venv
fi
source venv/bin/activate
if [ ! -f "venv/bin/flask" ]; then
    echo "Instalando dependencias de Python..."
    pip install -r requirements.txt
fi
python app.py &
RENDERER_PID=$!
deactivate
cd ..

# Frontend
echo -e "${GREEN}Iniciando Frontend...${NC}"
cd frontend
if [ ! -d "node_modules" ]; then
    echo "Instalando dependencias del frontend..."
    npm install
fi
npm run dev &
FRONTEND_PID=$!
cd ..

echo -e "${YELLOW}Servicios iniciados:${NC}"
echo "Backend PID: $BACKEND_PID (http://localhost:3010)"
echo "Renderer PID: $RENDERER_PID (http://localhost:5001)"
echo "Frontend PID: $FRONTEND_PID (http://localhost:3011)"
echo ""
echo "Presiona Ctrl+C para detener todos los servicios"

# Esperar a que el usuario presione Ctrl+C
trap "echo 'Deteniendo servicios...'; kill $BACKEND_PID $RENDERER_PID $FRONTEND_PID 2>/dev/null; exit" INT
wait
