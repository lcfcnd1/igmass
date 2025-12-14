"""
Módulo de renderizado de imágenes esotéricas.
Combina fondo, vela PNG y texto en una imagen vertical 9:16.
"""
import os
import random
from PIL import Image, ImageDraw, ImageFont
from typing import Tuple, Optional


class ImageRenderer:
    def __init__(self, backgrounds_dir: str, candles_dir: str, output_dir: str):
        self.backgrounds_dir = backgrounds_dir
        self.candles_dir = candles_dir
        self.output_dir = output_dir
        
        # Asegurar que los directorios existen
        os.makedirs(self.backgrounds_dir, exist_ok=True)
        os.makedirs(self.candles_dir, exist_ok=True)
        os.makedirs(self.output_dir, exist_ok=True)
    
    def get_random_file(self, directory: str, extensions: Tuple[str, ...] = ('.png', '.jpg', '.jpeg')) -> Optional[str]:
        """Obtiene un archivo aleatorio del directorio especificado."""
        if not os.path.exists(directory):
            return None
        
        files = [
            f for f in os.listdir(directory)
            if os.path.isfile(os.path.join(directory, f))
            and f.lower().endswith(extensions)
        ]
        
        if not files:
            return None
        
        return os.path.join(directory, random.choice(files))
    
    def generate_text(self) -> str:
        """Genera un texto placeholder. En el futuro vendrá de una API de IA."""
        textos_placeholder = [
            "La luz guía tu camino",
            "La energía fluye contigo",
            "Momentos de transformación",
            "Confía en el proceso",
            "La sabiduría interior",
            "Renacimiento y crecimiento",
            "Paz y armonía",
            "Manifestación de deseos",
        ]
        return random.choice(textos_placeholder)
    
    def render(
        self,
        output_filename: Optional[str] = None
    ) -> str:
        """
        Renderiza una imagen combinando fondo, vela y texto.
        
        Args:
            output_filename: Nombre del archivo de salida. Si es None, se genera uno automático.
        
        Returns:
            Ruta completa del archivo generado.
        """
        # Dimensiones 9:16 vertical (1080x1920)
        width = 1080
        height = 1920
        
        # 1. Cargar fondo
        background_path = self.get_random_file(self.backgrounds_dir)
        if background_path:
            background = Image.open(background_path)
            # Redimensionar fondo si es necesario
            background = background.resize((width, height), Image.Resampling.LANCZOS)
        else:
            # Crear fondo sólido si no hay imágenes de fondo
            background = Image.new('RGB', (width, height), color=(20, 10, 30))  # Morado oscuro
        
        # 2. Cargar vela con transparencia
        candle_path = self.get_random_file(self.candles_dir, ('.png',))
        if candle_path:
            candle = Image.open(candle_path).convert('RGBA')
            # Redimensionar vela manteniendo aspecto (ajustar según necesites)
            candle_width = min(600, width - 200)
            candle_height = int(candle.height * (candle_width / candle.width))
            candle = candle.resize((candle_width, candle_height), Image.Resampling.LANCZOS)
            
            # Posicionar vela en el centro inferior
            x_offset = (width - candle_width) // 2
            y_offset = height - candle_height - 100  # 100px desde abajo
            
            # Componer vela sobre el fondo
            background = Image.alpha_composite(
                background.convert('RGBA'),
                Image.new('RGBA', (width, height), (0, 0, 0, 0))
            )
            background.paste(candle, (x_offset, y_offset), candle)
            background = background.convert('RGB')
        
        # 3. Agregar texto
        draw = ImageDraw.Draw(background)
        text = self.generate_text()
        
        # Intentar cargar una fuente, si no está disponible usar la default
        try:
            # Intentar usar una fuente del sistema
            font_size = 60
            try:
                font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", font_size)
            except:
                try:
                    font = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", font_size)
                except:
                    font = ImageFont.load_default()
        except:
            font = ImageFont.load_default()
        
        # Calcular posición del texto (arriba, dejando espacio)
        text_y = 150
        text_x = width // 2
        
        # Dibujar sombra del texto para legibilidad
        shadow_offset = 3
        shadow_color = (0, 0, 0, 180)  # Negro semi-transparente
        
        # Obtener dimensiones del texto
        bbox = draw.textbbox((0, 0), text, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]
        
        # Dibujar sombra múltiple para efecto de contorno
        for dx in [-shadow_offset, 0, shadow_offset]:
            for dy in [-shadow_offset, 0, shadow_offset]:
                if dx != 0 or dy != 0:
                    draw.text(
                        (text_x - text_width // 2 + dx, text_y + dy),
                        text,
                        font=font,
                        fill=(0, 0, 0, 200),
                        anchor='mm'
                    )
        
        # Dibujar texto principal en blanco
        draw.text(
            (text_x, text_y),
            text,
            font=font,
            fill=(255, 255, 255),
            anchor='mm'
        )
        
        # 4. Guardar imagen
        if output_filename is None:
            import datetime
            timestamp = datetime.datetime.now().strftime('%Y%m%d_%H%M%S')
            output_filename = f'igmass_{timestamp}.png'
        
        output_path = os.path.join(self.output_dir, output_filename)
        # Asegurar que la ruta sea absoluta
        output_path = os.path.abspath(output_path)
        background.save(output_path, 'PNG', quality=95)
        
        return output_path


if __name__ == '__main__':
    # Test básico
    renderer = ImageRenderer(
        backgrounds_dir='./backgrounds',
        candles_dir='./candles',
        output_dir='./output'
    )
    result = renderer.render()
    print(f"Imagen generada: {result}")
