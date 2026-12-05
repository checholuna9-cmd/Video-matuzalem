# Los 3 Valientes del Rey David

Producción vertical 9:16, 1080x1920, 30 fps, 85 segundos.

## Dirección visual y animación
Se conserva el lenguaje visual del episodio anterior: ilustración 2D minimalista cinematográfica, tinta oscura, sombreado cel animation, textura sutil de papel y paleta azul noche, oro envejecido y tierras. El montaje Remotion alterna acercamientos y alejamientos, paneos diagonales, desplazamientos laterales, fundidos y transiciones deslizantes. Se preparan 21 planos originales (3 por cada una de las 7 escenas), no una sola imagen repetida con zoom.

## Producción por etapas
1. En GitHub Actions, ejecutar **Los 3 Valientes - producción por etapas** con `render_aprobado=false`.
2. Revisar el artefacto `3-valientes-revision-...`: contiene la hoja de 21 imágenes, locución, subtítulos, prompts y checkpoint de audio.
3. Si hay imágenes que corregir, volver a ejecutar con `regenerar_imagenes=true`; el checkpoint conserva la voz y los recursos ya válidos.
4. Solo después de aprobar voz e imágenes, ejecutar con `render_aprobado=true`. El MP4 se renderiza en H.264 con concurrencia 1.

La voz utiliza Fish Audio con la referencia fija del proyecto. Si Fish Audio falla, el flujo se detiene sin cambiar de voz. Las imágenes usan Agnes AI y el respaldo OVHcloud SDXL cuando está disponible.
