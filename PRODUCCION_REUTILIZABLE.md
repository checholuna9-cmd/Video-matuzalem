# Producción reutilizable de videos

Este repositorio queda como plantilla para nuevos videos verticales.

## Parámetros base
- Duración final: 60 segundos.
- Formato: vertical 9:16, 1080 × 1920, 30 fps.
- Render: Remotion + GitHub Actions.
- Voz de referencia del proyecto anterior: narrador cinematográfico profundo en español latinoamericano. Para cada video nuevo, seleccionar la misma voz en ElevenLabs si sigue disponible y generar una narración nueva.
- Audio: colocar el MP3 nuevo en `public/audio/New tts node.mp3`.
- El componente de video debe reproducir `public/audio/narracion-ajustada.mp3`.

## Flujo para cada nuevo tema
1. El usuario indica el tema y pide el guion.
2. Preparar un guion documental de aproximadamente 60 segundos, dividido en escenas con texto en pantalla y sugerencias visuales.
3. Generar la narración en ElevenLabs con la voz elegida para el proyecto. La generación de voz consume créditos; pedir confirmación antes de cualquier gasto.
4. Sustituir el MP3 en `public/audio/New tts node.mp3`.
5. Adaptar `src/Video.tsx` al tema nuevo: escenas, ilustraciones, textos, transiciones y sincronización con la narración. Mantener 1800 fotogramas a 30 fps salvo que el usuario pida otra duración.
6. Confirmar que el componente usa `staticFile('audio/narracion-ajustada.mp3')`.
7. Hacer commit en la rama main. El workflow se ejecuta automáticamente al recibir el cambio.
8. Verificar que GitHub Actions finalice correctamente y que el artefacto `video-final-mp4` esté disponible. Descargarlo y comprobar el archivo antes de decir que está listo.

## Automatización de audio
El workflow mide la duración real del MP3 con ffprobe y calcula automáticamente la velocidad necesaria para ajustarlo a 60 segundos. No usa un valor fijo como 0.76, porque cada narración puede durar distinto. El audio se limita a 60 segundos en el procesamiento.

## Qué no debe darse por hecho
- Pedir aprobación antes de gastar créditos de ElevenLabs.
- No afirmar que un render terminó hasta comprobar el resultado de GitHub Actions.
- No prometer animación compleja o imágenes fotorrealistas si el proyecto usa ilustraciones SVG y motion graphics.
- El usuario trabaja desde el teléfono: evitar pedirle que abra una computadora, edite código o configure herramientas.
