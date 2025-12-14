"""
Servidor Flask para el servicio de renderizado de imágenes.
"""
import os
from flask import Flask, request, jsonify
from dotenv import load_dotenv
from render_image import ImageRenderer
import traceback

load_dotenv()

app = Flask(__name__)

# Configuración
PORT = int(os.getenv('PORT', 5001))
BACKGROUNDS_DIR = os.getenv('BACKGROUNDS_DIR', './backgrounds')
CANDLES_DIR = os.getenv('CANDLES_DIR', './candles')
OUTPUT_DIR = os.getenv('OUTPUT_DIR', './output')

# Inicializar renderer
renderer = ImageRenderer(
    backgrounds_dir=BACKGROUNDS_DIR,
    candles_dir=CANDLES_DIR,
    output_dir=OUTPUT_DIR
)


@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint."""
    return jsonify({'status': 'ok'})


@app.route('/render', methods=['POST'])
def render():
    """
    Endpoint para renderizar una imagen.
    
    Body JSON esperado:
    {
        "outputDir": "string"  # Opcional, directorio donde guardar
    }
    
    Retorna:
    {
        "filePath": "/ruta/completa/imagen.png"
    }
    """
    try:
        data = request.get_json() or {}
        output_dir = data.get('outputDir', OUTPUT_DIR)
        
        # Convertir a ruta absoluta si es relativa
        if not os.path.isabs(output_dir):
            output_dir = os.path.abspath(output_dir)
        
        # Si se proporciona un outputDir diferente, crear un renderer temporal
        if output_dir != os.path.abspath(OUTPUT_DIR):
            temp_renderer = ImageRenderer(
                backgrounds_dir=os.path.abspath(BACKGROUNDS_DIR),
                candles_dir=os.path.abspath(CANDLES_DIR),
                output_dir=output_dir
            )
            file_path = temp_renderer.render()
        else:
            file_path = renderer.render()
        
        return jsonify({
            'filePath': file_path,
            'success': True
        }), 200
    
    except Exception as e:
        error_msg = str(e)
        traceback.print_exc()
        return jsonify({
            'error': error_msg,
            'success': False
        }), 500


if __name__ == '__main__':
    print(f"Iniciando servidor de renderizado en puerto {PORT}")
    print(f"Backgrounds: {BACKGROUNDS_DIR}")
    print(f"Candles: {CANDLES_DIR}")
    print(f"Output: {OUTPUT_DIR}")
    
    app.run(host='127.0.0.1', port=PORT, debug=False)
