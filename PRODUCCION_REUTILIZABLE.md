# Producción reutilizable de videos

## Parámetros permanentes
- Formato vertical 9:16, 1080 × 1920, 30 fps.
- Duración libre: el render se ajusta a la duración real del audio.
- Motor: Remotion + GitHub Actions.
- Estética: documental bíblico animado 2D minimalista, con acciones visibles dentro de cada escena; no usar solo zoom, temblor o imágenes fijas.
- Paleta: azul profundo, dorado, marrón antiguo y tonos rojizos.
- Narración: Fish Audio, voz fija **Esqueleto voz** (modelo público `a335d470fff248e8890dce6550a2874b`).
- Todos los fragmentos deben enviar el mismo `reference_id`; nunca omitirlo ni caer en la voz predeterminada.
- Los fragmentos se generan con el límite de 500 caracteres y se unen sin acelerar ni ralentizar la voz.
- No incluir barra de progreso ni línea de carga en la parte inferior del video.

## Flujo automático
1. Gemini crea el guion completo y seis escenas alineadas con la narración.
2. Fish Audio genera cada fragmento con la misma voz fija Esqueleto voz.
3. FFmpeg normaliza y une los fragmentos sin alterar la velocidad.
4. ffprobe mide la duración real del audio.
5. Remotion renderiza el video con esa duración exacta.
6. GitHub Actions publica el MP4 como artefacto.

## Reglas visuales
- Cada escena debe representar la parte correspondiente de la narración.
- Animar acciones concretas: caminar, construir, transportar objetos, dispersarse, mover agua, humo o elementos del entorno.
- Los personajes deben tener ciclos de caminar y brazos/piernas articulados; los objetos deben desplazarse con intención.
- Se permiten movimientos de cámara como apoyo, pero no como sustituto de la animación.
- No mostrar barras de progreso, indicadores de carga ni líneas que avancen hasta el final del video.

## Verificación
- No declarar un video terminado hasta que GitHub Actions finalice con éxito y el artefacto MP4 esté disponible.
