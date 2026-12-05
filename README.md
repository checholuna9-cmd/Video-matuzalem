# Video Matusalén — Remotion + Gemini

Vídeo vertical 1080×1920, 30 fps, 60 segundos (1800 fotogramas).

## Gemini: guion y escenas

El workflow **Gemini - guion y video** crea un guion de voz en off y seis bloques de texto para las escenas. Remotion conserva la estructura visual y las animaciones existentes.

1. En GitHub, abre **Settings → Secrets and variables → Actions**.
2. Crea un **New repository secret** llamado `GEMINI_API_KEY`.
3. Pega allí tu clave de Google AI Studio. No la publiques en archivos ni en el chat.
4. Abre **Actions → Gemini - guion y video → Run workflow** y escribe el tema.

## Audio de ElevenLabs

El workflow espera el archivo `public/audio/New tts node.mp3`. Para cada nuevo episodio, reemplázalo por la narración MP3 correspondiente, generada con el guion que Gemini entrega como artefacto. El workflow ajusta la velocidad para sincronizar el audio con los 60 segundos.

## Render

Al terminar, descarga el artefacto **video-y-guion-gemini**, que incluye el MP4 y el guion de voz en off.
