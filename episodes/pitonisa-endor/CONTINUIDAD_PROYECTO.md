# Documento de continuidad — Proyecto audiovisual «La Pitonisa de Endor»

**Última actualización:** 6 de diciembre de 2026  
**Repositorio:** `checholuna9-cmd/Video-matuzalem`  
**Carpeta del episodio:** `episodes/pitonisa-endor/`

Este documento permite retomar el trabajo aunque se pierda el historial de ChatGPT. Leerlo antes de modificar archivos, ejecutar renders o contratar/generar servicios.

## 1. Objetivo del proyecto

Producir un video bíblico vertical **9:16**, de aproximadamente **85 segundos**, sobre **«La Noche Prohibida del Rey Saúl – La Pitonisa de Endor»**, basado en 1 Samuel 28.

El proyecto no se considera terminado hasta que el usuario revise y apruebe el resultado. No presentar como bueno ningún render anterior que el usuario ya rechazó.

## 2. Estructura narrativa: siete escenas

1. Saúl solo en una montaña, angustiado y de noche.
2. Saúl dentro de una tienda militar, junto a un brasero casi apagado.
3. Tres viajeros avanzando por el camino hacia Endor.
4. Saúl disfrazado frente a la pitonisa dentro de una cueva.
5. Aparición sobrenatural de Samuel.
6. Primer plano de Samuel pronunciando la sentencia.
7. Saúl desplomado en la cueva.

Las imágenes originales de las siete escenas fueron compartidas en conversaciones anteriores. No pedir al usuario que las vuelva a subir sin antes comprobar si siguen disponibles en los archivos del proyecto o en el historial. En una sesión anterior se identificaron como `42599_2.webp`, `42584_2.webp`, `42600_2.webp`, `42601_2.webp`, `42602_2.webp`, `42603_2.webp` y `42604_2.webp`, respectivamente. Se había preparado un ZIP llamado `pitonisa_endor_7_imagenes.zip`; verificar su existencia antes de reutilizarlo.

## 3. Dirección artística obligatoria

Usar la imagen de referencia que aportó el usuario únicamente para el estilo visual, la paleta, la iluminación y las pinceladas; no copiar su contenido.

- Pintura digital cinematográfica, anime adulto / manga tradicional, con atmósfera dramática tipo *Attack on Titan*.
- No aspecto fotográfico ni render 3D.
- Pinceladas visibles, contornos oscuros de tinta, sombras marcadas y acabado artesanal de pintura antigua.
- Personajes adultos, anatomía creíble y expresiones intensas.
- Paleta de naranja quemado, ámbar, dorado y marrón, con sombras azul oscuro y negras.
- Contraluz cálido, humo, polvo y textura pictórica.
- Mantener continuidad visual de Saúl, Samuel y la pitonisa entre escenas; respetar las referencias de personaje.
- Composición vertical 9:16. Encuadrar los sujetos completos y evitar recortes accidentales.

## 4. Movimiento requerido en el video

El usuario quiere **movimiento real de los personajes**, no una sucesión de imágenes estáticas con zoom.

Incluir, cuando corresponda:
- Movimiento corporal natural: caminar, cambiar de postura, girar la cabeza, gesticular y reaccionar.
- Movimiento ambiental: fuego, humo, polvo, telas y cabello.
- Cámara dinámica: travelling, acercamientos, primeros planos y cambios de encuadre con intención narrativa.
- Movimiento fluido y coherente; evitar deformaciones de caras, manos, anatomía, vestuario y objetos.
- No resolver toda la animación con zoom o paneo.

## 5. Historial técnico y problemas que no deben repetirse

- Se preparó un proyecto fuente de Remotion, pero la instalación/ejecución de Remotion quedó bloqueada por falta de acceso a npm en aquel entorno.
- Un MP4 de prueba de 85 segundos se generó con FFmpeg, no con Remotion, y utilizó imágenes genéricas antiguas de Wikimedia en lugar de las imágenes originales.
- Hubo renders posteriores con subtítulos en español y locución sintética local, pero la calidad visual y de audio fue deficiente.
- El usuario rechazó esos resultados. No volver a entregarlos como versiones satisfactorias ni repetir el mismo flujo sin corregir la causa.
- CapCut no funcionó en el Android del usuario. No insistir con CapCut salvo que el usuario cambie de entorno y lo solicite.

## 6. Proveedores y límites de gasto

- El usuario pidió explícitamente dejar de lado ElevenLabs. No recomendarlo ni usarlo para este proyecto.
- El usuario acepta utilizar **créditos gratuitos ya disponibles**, pero no autoriza gastar dinero ni activar facturación.
- Antes de cualquier generación, verificar que el uso sea realmente gratuito o esté cubierto por créditos existentes. Si no se puede verificar, detenerse y pedir autorización; nunca activar pagos.
- En pruebas anteriores, Agnes devolvió errores HTTP 503 `video_queue_full`. No repetir llamadas en bucle ni afirmar que un video se generó si no existe un resultado comprobable.
- La documentación consultada describía Agnes Video 2.5 Flash como modelo 720p, con clips de 4 a 12 segundos y una promoción gratuita temporal. La promoción, el acceso y la disponibilidad de cola pueden cambiar: comprobarlos de nuevo en la cuenta/consola antes de usarlo.
- Se exploraron como alternativas Runway (con capacidades de movimiento/actuación, pero con consumo de créditos posiblemente pago) y Viggle (que anunciaba créditos gratuitos de bienvenida). No asumir que siguen disponibles ni que la cuenta del usuario los tiene.
- Una clave de Agnes se había configurado previamente como secreto de GitHub según el historial. **No imprimir, copiar ni exponer secretos.** No asumir el nombre exacto del secreto: revisar el workflow existente y referenciarlo mediante `secrets.*`.

## 7. Próxima prueba acordada

La siguiente prueba concreta es generar un clip de **5 segundos** a partir de la imagen original de Saúl en la montaña (escena 1).

Objetivo de movimiento:
- Saúl camina de forma natural por la cresta rocosa.
- Movimiento visible de piernas, brazos, torso y ropa/capa, sin alterar su identidad ni vestuario.
- Viento suave moviendo la capa y el cabello; polvo/niebla o nubes con movimiento sutil.
- Cámara con travelling cinematográfico acompañando al personaje, no solo zoom.
- Mantener el estilo pictórico y la paleta cálida/oscura de la referencia.
- Evitar cambios de rostro, extremidades extra, deformaciones, saltos de continuidad o elementos inventados.
- Probar primero una sola escena; mostrar el resultado para aprobación antes de generar las demás.

## 8. Forma de trabajo al retomar

1. Inspeccionar el estado real del repositorio y los archivos de `episodes/pitonisa-endor/` antes de hacer cambios.
2. Revisar workflows existentes y confirmar si el secreto de Agnes está configurado sin revelar su valor.
3. Confirmar proveedor, modelo, disponibilidad y coste/créditos antes de lanzar cualquier tarea.
4. Ejecutar una sola prueba de 5 segundos de la escena 1.
5. Comprobar el archivo de salida y reproducir/inspeccionar el resultado antes de informar que funcionó.
6. Pedir aprobación del usuario antes de continuar con las demás escenas.
7. Mantener este documento actualizado con decisiones, resultados reales, errores y próximos pasos.

## 9. Mensaje para retomar en una nueva conversación

«Quiero continuar el proyecto de GitHub `checholuna9-cmd/Video-matuzalem`. Lee primero `episodes/pitonisa-endor/CONTINUIDAD_PROYECTO.md` y revisa el estado real del repositorio. Seguimos con la prueba de 5 segundos de Saúl caminando en la montaña, con movimiento corporal real y cámara dinámica. Solo créditos gratuitos; no gastar dinero ni activar facturación. No usar ElevenLabs ni repetir los renders rechazados. No afirmes que algo se generó sin comprobar el archivo.»

## 10. Corrección preparada — 6 de diciembre de 2026
- Se ajustó `scripts/test-agnes-endor.mjs` para una única prueba image-to-video de 5 segundos de Saúl caminando (dos o tres pasos visibles), con movimiento corporal y travelling lateral real de cámara.
- La imagen de referencia, si debe generarse porque no existe en el checkpoint, usa pintura anime adulta / manga tradicional, pinceladas visibles, contornos de tinta, textura de pintura antigua, naranjas quemados, ámbar y oro envejecido con sombras azul noche; se eliminaron términos contradictorios de fotorealismo.
- `.github/workflows/agnes-endor-test.yml` quedó exclusivamente manual (`workflow_dispatch`); los commits ya no disparan esta prueba ni consumen créditos automáticamente. La duración esperada se valida entre 4,5 y 5,8 segundos.
- **No se lanzó la prueba todavía.** Antes de ejecutarla, confirmar en la cuenta de Agnes que el modelo y cualquier generación de imagen necesaria estén cubiertos por créditos gratuitos disponibles y que no haya facturación. Si no se puede comprobar, no ejecutar.
- No se encontró la imagen original de Saúl ni el ZIP de siete imágenes en el árbol del repositorio ni en los archivos recuperados. El script ahora exige `episodes/pitonisa-endor/referencias/saul-montana.png` y se detiene si falta; no genera imágenes nuevas ni consume créditos de imagen. Hay que subir la imagen original a esa ruta antes de lanzar el workflow.

## 11. Reproducción integral solicitada — 6 de diciembre de 2026

El usuario autorizó rehacer el episodio completo reutilizando los recursos y proveedores ya configurados en el repositorio, con estas condiciones obligatorias:

- Rehacer las siete escenas y todas sus imágenes; regenerar también la locución con Fish Audio, efectos, subtítulos y montaje final.
- La dirección artística debe igualar la de «Los 3 Valientes del Rey David»: pintura antigua cinematográfica, anime adulto / manga tradicional, pinceladas visibles, contornos de tinta oscuros, naranja quemado, ámbar, cobre y oro de atardecer, sombras azul noche, textura pictórica envejecida y continuidad de personajes.
- Formato final vertical 9:16, 1080x1920, 30 fps, aproximadamente 85 segundos.
- El usuario desea videoclips image-to-video reales si existe un proveedor accesible y gratuito; no sustituirlos por simples zooms de imágenes fijas.
- Prohibido gastar dinero o activar facturación. Solo usar créditos gratuitos ya disponibles o proveedores anónimos sin coste, tras verificar que no se genere ningún cargo.

### Estado de proveedores comprobado en el repositorio

- **Guion:** OpenRouter; el gestor `scripts/provider-manager.mjs` alterna modelos gratuitos de Gemma y el router gratuito. El episodio Endor ya tiene guion/locución en `locucion.txt`.
- **Imágenes:** `scripts/generate-images.mjs` usa Agnes AI como proveedor principal y OVHcloud SDXL anónimo como respaldo automático. El script actual está preparado para 21 planos del episodio «3-valientes» y lee `src/generated-scenes.ts` o `SCENES_FILE`; no está conectado todavía al manifiesto Endor de siete escenas.
- **Voz:** `scripts/generate-fish-audio.mjs` usa Fish Audio, modelo `s2.1-pro-free`, referencia fija Esqueleto, y secreto `FISH_API_KEY`; el workflow también referencia `FISH_REFERENCE_ID`. El historial de ejecución anterior registró HTTP 401 Invalid Token. El secreto existe como referencia en el workflow, pero GitHub no permite comprobar desde esta integración su valor ni si el token actual es válido. No imprimir secretos ni reemplazar la voz por otra.
- **Vídeo image-to-video:** el único proveedor implementado en el repositorio es Agnes Video 2.5 Flash. La última prueba devolvió HTTP 503 `video_queue_full`. No hay segundo proveedor de vídeo configurado en el código actual. No afirmar que hay fallback de vídeo hasta integrar y verificar otro proveedor gratuito.
- **Montaje:** FFmpeg y Remotion están contemplados. El ensamblador Endor exige siete clips MP4 reales (`clip_1.mp4` a `clip_7.mp4`), la locución y subtítulos; no simula movimiento con imágenes fijas.

### Cambios ya realizados

- `prompts_imagenes.json` se actualizó en el commit `6905f489cbff343ab5c212cc19b6eebac052cb2b`: los siete prompts de imagen y vídeo ahora usan la dirección pictórica de «Los 3 Valientes del Rey David» y se eliminaron los términos contradictorios de fotorealismo/live-action.

### Pendiente antes de producción

1. Adaptar el generador de imágenes para crear los siete planos/escenas de Endor usando el manifiesto propio y la misma ruta Agnes → OVHcloud.
2. Preparar un workflow exclusivo de Endor que genere las imágenes, Fish Audio, efectos, subtítulos y checkpoint de revisión sin iniciar render final hasta aprobación.
3. Validar el token Fish Audio (HTTP 401 previo) sin exponerlo; si falla, detener solo la etapa de voz y preservar los avances.
4. Confirmar créditos gratuitos reales antes de cualquier solicitud a Agnes. Si no puede comprobarse el coste gratuito, no enviar solicitudes.
5. Para vídeo, probar Agnes únicamente si hay créditos promocionales/free verificados. Si la cola falla, buscar un proveedor alternativo solo si está disponible con créditos gratuitos confirmados; nunca elegir un proveedor con facturación.
6. No declarar producción completa hasta que existan y se validen los siete clips, audio, subtítulos y MP4 final.

**Aún no se han generado imágenes, locución nueva ni videoclips en esta reproducción integral. No se han consumido créditos.**

## 12. Preparación técnica de reconstrucción — 6 de diciembre de 2026

- Se añadió `scripts/prepare-endor.mjs`: convierte las siete escenas del manifiesto Endor en 21 planos (tres encuadres por escena), conserva la locución original de cada escena y vuelve a generar el SRT con tiempos distribuidos dentro de los 85 segundos.
- Se adaptó `scripts/generate-images.mjs` para que tanto Agnes como el respaldo OVHcloud utilicen la pintura cinematográfica de «Los 3 Valientes del Rey David», con continuidad de Saúl, la pitonisa y Samuel. El generador recibe `SCENES_FILE=src/generated-scenes-endor.ts`.
- Se creó `.github/workflows/endor-full-rebuild.yml`, exclusivamente manual. Tiene un bloqueo explícito `confirmar_creditos_gratis` que por defecto es false. No corre con cada push y no se ha despachado.
- El workflow prepara siete escenas, 21 imágenes, efectos locales y locución Fish Audio, y guarda un checkpoint de revisión. No ejecuta render final ni crea videoclips image-to-video; esos pasos requieren que primero estén validados los recursos y que haya un proveedor de vídeo gratuito comprobado.
- El flujo verifica que exista `FISH_API_KEY` sin revelar su contenido. La autenticación todavía puede fallar con el 401 histórico; si falla, no se sustituye la voz Esqueleto.
- **No se inició el workflow, no se generaron imágenes/audio/vídeos y no se consumieron créditos.** No se puede verificar desde GitHub el saldo gratuito de Agnes/Fish ni garantizar que una solicitud a esos servicios no se facture. Por eso el control de créditos permanece cerrado hasta confirmar que la cuenta dispone de créditos gratuitos.

- Se corrigió el generador compartido para mantener la compatibilidad: el estilo de Endor y la descripción de Saúl/Samuel/pitonisa se pasan solo mediante variables del workflow Endor; los otros episodios conservan sus estilos y personajes predeterminados.
- El respaldo OVHcloud ahora recibe las mismas variables de estilo y continuidad, sin texto literal de interpolación.
- El workflow sigue manual y bloqueado por defecto; no se ha ejecutado ni se han enviado solicitudes a Agnes, OVHcloud o Fish.
## 13. Nuevo proveedor de videoclips gratuito — 6 de diciembre de 2026

- Se verificó en la documentación y tabla de precios oficiales de Zhipu AI (open.bigmodel.cn, también llamado BigModel China) que **CogVideoX-Flash figura como modelo gratuito para generación de video**. No confundirlo con BigModel.io: es otro servicio, con saldo prepago y facturación.
- Fuente oficial de precios: https://docs.bigmodel.cn/cn/guide/start/pricing.md — la tabla «多模态生成» muestra CogVideoX-Flash, vídeo, varias resoluciones, precio «免费» (gratis). La misma tabla confirma que CogVideoX-3 y CogVideoX-2 son modelos pagos; no usarlos como fallback.
- Fuente oficial de capacidades: https://docs.bigmodel.cn/cn/guide/start/model-overview.md — CogVideoX-Flash figura como modelo gratuito de vídeo que admite imagen y texto.
- API oficial de creación: POST https://open.bigmodel.cn/api/paas/v4/videos/generations. Parámetros documentados: model, prompt (máximo 512 caracteres), image_url (URL pública o Base64; hasta 5 MB), size (incluye 720x1280 y 1080x1920), fps (30 o 60), duration (5 o 10 segundos), quality y with_audio.
- Consulta asíncrona: GET https://open.bigmodel.cn/api/paas/v4/async-result/{id}; el resultado incluye task_status y video_result[0].url.
- Integración preparada: scripts/test-zhipu-endor-video.mjs comprime public/images/shot-01.png, envía una única solicitud a cogvideox-flash, espera el resultado, descarga el MP4 y guarda metadatos. El script no cambia a ningún modelo de pago si el modelo gratuito no está disponible.
- .github/workflows/endor-full-rebuild.yml tiene ahora una entrada opcional probar_video_zhipu (por defecto false). Si se activa, exige el secreto ZHIPU_API_KEY, ejecuta una sola prueba y valida el MP4. El flujo completo sigue siendo manual y conserva el bloqueo general de créditos gratuitos.
- **No se ha enviado ninguna solicitud a Zhipu ni se ha generado un clip todavía.** No se han consumido créditos ni se ha activado facturación.
- Antes de ejecutar, el usuario debe crear una cuenta en https://bigmodel.cn/, obtener su API Key y guardarla en GitHub como secreto ZHIPU_API_KEY. No pegar la clave en el chat. La tabla oficial indica precio cero para CogVideoX-Flash; si la cuenta no permite usar el modelo gratis o la API devuelve que el modelo no está disponible, detener la prueba y no cambiar a un modelo pago.
- Nota técnica: la documentación de creación muestra el endpoint y los parámetros de video, pero su selector de modelos visible no enumera claramente cogvideox-flash; la integración usa el identificador publicado en el catálogo de modelos/precios. La primera prueba validará que el endpoint lo acepte. Si lo rechaza, registrar el error y detenerse sin intentar CogVideoX-3, CogVideoX-2 ni Vidu.
- Se agregó además una prueba autónoma, `.github/workflows/zhipu-video-test.yml`, que no depende de Agnes ni Fish: crea un fotograma temporal con CogView-3-Flash (también gratuito según la tabla oficial) y lo anima con CogVideoX-Flash. Así se puede validar el proveedor sin ejecutar la reconstrucción completa ni gastar créditos de Agnes/Fish.
- Script de esa prueba autónoma: `scripts/test-zhipu-standalone.mjs`. Produce un fotograma de Saúl con la dirección pictórica del proyecto y un clip vertical de cinco segundos; los dos modelos están fijados por nombre y no existe fallback a modelos pagos.
- Para lanzar esta prueba independiente, guardar primero la API Key de Zhipu como secreto de repositorio `ZHIPU_API_KEY`; luego abrir la pestaña Actions, seleccionar «Zhipu - prueba gratuita de imagen a videoclip Endor», pulsar Run workflow y marcar la confirmación. El control está desactivado por defecto.
- La prueba autónoma tampoco se ha ejecutado todavía; no se han consumido créditos.


## 12. Nueva alternativa de vídeo — Replicate / MiniMax Video-01 (6 de diciembre de 2026)

El usuario confirmó que ya tiene lista su cuenta de Replicate. Se agregó una prueba independiente y manual:
- Script: `scripts/test-replicate-endor-video.mjs`
- Workflow: `.github/workflows/replicate-video-test.yml`
- Proveedor/modelo: Replicate, `minimax/video-01` (Hailuo), un único clip de 6 segundos image-to-video.
- El workflow exige marcar explícitamente la casilla de confirmación; su valor predeterminado es false. No se ejecuta automáticamente con commits.
- Requiere el secreto de GitHub Actions `REPLICATE_API_TOKEN`, que el usuario debe crear en Settings → Secrets and variables → Actions. Nunca pedir que pegue el token en el chat ni imprimirlo.
- Requiere la imagen original de Saúl en `episodes/pitonisa-endor/referencias/saul-montana.png`. Esta imagen no estaba en el árbol del repositorio cuando se creó el workflow; hay que subirla antes de ejecutar.
- El script comprime la imagen a JPEG menor de 256 KB, consulta primero el esquema público del modelo para identificar el campo de imagen y solo entonces envía una única predicción. No cambia a otro modelo, no reintenta generación y no habilita facturación. Si la API rechaza la solicitud por saldo, permisos o límites (HTTP 402/403/429), se detiene.
- Replicate documenta que MiniMax Video-01 genera videos de 6 segundos a partir de prompts o imágenes. La página del modelo lo describe como un modelo con precio por video; por tanto, no asumir que la prueba API será gratuita solo por tener cuenta. Ejecutar únicamente si la cuenta muestra créditos promocionales gratuitos suficientes y no hay método de pago/facturación activada. Si no hay certeza, no ejecutar.
- Para ejecutar: añadir el secreto `REPLICATE_API_TOKEN`, subir la referencia de Saúl a la ruta indicada y abrir Actions → “Replicate - prueba gratuita de videoclip Endor” → Run workflow. Marcar la confirmación solo tras comprobar saldo gratuito y ausencia de facturación.
- El resultado esperado, si la cuenta permite el uso gratuito, será `output/replicate-video-test/clip_1.mp4`, subido como artefacto de Actions para revisión. Todavía no se ha lanzado ninguna generación y no existe ningún videoclip de Replicate confirmado.
