# Producción reutilizable de documentales bíblicos

## Estándar visual y de entrega
- Formato vertical 9:16, 1080 × 1920, 30 fps.
- Duración de esta prueba: aproximadamente 90 segundos; se valida el audio entre 65 y 115 segundos.
- Estética minimalista 2D cinematográfica: un punto focal por imagen, pocos elementos, siluetas claras, espacio negativo y paleta azul noche, oro envejecido y tierras.
- Crear 6 segmentos narrativos con 3 imágenes originales por segmento: 18 imágenes distintas.
- No reutilizar una imagen con otro zoom para simular una escena nueva.
- Remotion alterna acercamientos, alejamientos, paneos diagonales, fundidos y desplazamientos laterales.
- Añadir whooshes, impactos y acentos sonoros sincronizados con los cortes. No añadir barras de progreso.
- Narración en español neutro internacional, sin voseo ni modismos rioplatenses.

## Proveedores y política de costos
- Guion: OpenRouter con modelos gratuitos. No seleccionar modelos pagos.
- Imágenes: Agnes AI como proveedor principal; OVHcloud AI Endpoints SDXL anónimo como respaldo gratuito. El respaldo anónimo se limita a 2 solicitudes por minuto por modelo/IP; espaciar las solicitudes y reintentar con espera ante HTTP 429.
- No exigir clave de Agnes para que el respaldo anónimo pueda funcionar.
- Voz: exclusivamente Fish Audio, referencia fija Esqueleto voz (a335d470fff248e8890dce6550a2874b).
- Nunca sustituir Fish Audio por Edge TTS ni por otra voz. Si Fish falla, detener esa etapa, conservar los fragmentos válidos y notificar el problema.
- Sonidos: FFmpeg local, sin créditos de proveedores.
- Render: Remotion local en GitHub Actions, con reintento de concurrencia 1 si falla.

## Recuperación y control de calidad
1. Guardar escenas, imágenes y fragmentos de audio para poder retomar sin repetir lo ya terminado.
2. Ejecutar Fish Audio antes de generar imágenes, para detectar problemas de voz antes de consumir créditos de imagen.
3. Verificar duración de la narración antes del render; no acelerar ni ralentizar la voz.
4. Comprobar sintaxis de scripts y TypeScript/Remotion.
5. Renderizar MP4 vertical y comprobar que el archivo final exista.
6. No declarar el video terminado hasta que el workflow termine correctamente y el artefacto MP4 esté disponible.


## Corrección de diversidad visual (diciembre 2026)
- No usar una ilustración generada como referencia de entrada para los demás planos: esa referencia provocó que Agnes repitiera la misma escena base en las 18 imágenes.
- Cada plano recibe una instrucción de composición independiente y una semilla distinta; el contenido visual de cada descripción tiene prioridad.
- Para reparar un episodio existente, ejecutar el workflow con `regenerar_imagenes=true`. Esto fuerza el reemplazo de las 18 imágenes, pero conserva guion, narración Fish Audio, fragmentos y efectos sonoros recuperados del checkpoint.
- Si la generación de imágenes falla a mitad de camino, no se renderiza un video mezclado: se conserva el checkpoint y el MP4 anterior no se presenta como corregido.

## Producción por etapas y aprobación antes del render

El workflow prepara guion, narración e ilustraciones, genera `output/revision-18-imagenes.jpg` y publica un checkpoint. El render final queda bloqueado por defecto: solo se ejecuta en un `workflow_dispatch` con `render_aprobado=true`, después de revisar y aprobar guion, voz e imágenes. Para regenerar únicamente las ilustraciones, usar `regenerar_imagenes=true`; no cambiar el proveedor de voz Fish Audio. La semilla de Agnes debe permanecer entre -1 y 999.
