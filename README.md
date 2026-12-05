# Documentales bíblicos — Remotion + GitHub Actions

Pipeline para producir documentales bíblicos verticales con narración, ilustraciones originales, movimiento de cámara, transiciones y efectos sonoros.

## Estándar audiovisual
- Video vertical 1080 × 1920, 30 fps.
- Piloto actual: aproximadamente 90 segundos.
- Seis segmentos narrativos y 18 imágenes originales minimalistas.
- Cámara con zoom de acercamiento y alejamiento, paneos diagonales y transiciones alternadas.
- Efectos de sonido de transición, impactos y acentos sincronizados.
- Narración en español neutro internacional, sin voseo.

## Proveedores
- Guion: OpenRouter con modelos gratuitos.
- Imágenes: Agnes AI; respaldo anónimo gratuito OVHcloud SDXL cuando Agnes falla.
- Voz: exclusivamente Fish Audio, referencia Esqueleto voz. No se sustituye por otra voz. Si Fish falla, el flujo se detiene y conserva los fragmentos terminados.
- Sonido: FFmpeg local.
- Render: Remotion.

No se seleccionan proveedores de pago ni se activa facturación por API. OVHcloud anónimo aplica un límite de dos solicitudes por minuto por modelo e IP, por lo que su respaldo puede tardar más.

## Ejecución y entrega
El workflow **OpenRouter - guion y video** puede ejecutarse desde GitHub Actions. El tema predeterminado es: **Los gigantes antes del diluvio: qué dice realmente Génesis 6**.

Al terminar correctamente, descarga el artefacto **video-y-guion-gemini**. El MP4 solo se considera terminado después de verificar que el render existe y que el workflow finalizó con éxito.

## Recuperación
- El guion rota entre Gemma 4 31B Free, Gemma 4 26B Free y el router gratuito de OpenRouter, con esperas ampliadas ante HTTP 429.
Los guiones, imágenes y fragmentos de Fish Audio se guardan como checkpoints. Si Fish falla, no se usa otra voz y se conservan los fragmentos válidos para continuar después de recuperar el acceso.

## Piloto en curso
- Tema: Los gigantes antes del diluvio: qué dice realmente Génesis 6.
- Guion: Gemma 4 31B Free → Gemma 4 26B Free → OpenRouter Free Router, con tres intentos por escena y espera progresiva ante HTTP 429.

## Control de ejecución
Las correcciones publicadas no interrumpen una ejecución activa. El piloto se inicia únicamente con un commit marcado `[render-video]` o desde la ejecución manual de GitHub Actions.


Reparación visual del piloto: regeneración independiente de los 18 planos, sin volver a generar ni reemplazar la narración Fish Audio, el guion o los efectos sonoros.
