# Integración opcional de FreeLLMAPI

Esta integración añade FreeLLMAPI como primer proveedor opcional de **texto/guion**. OpenRouter continúa como respaldo gratuito y su clave sigue siendo obligatoria. No modifica Agnes/OVH para imágenes, Fish Audio para la voz, FFmpeg ni Remotion.

## Importante: FreeLLMAPI no es un servicio gratuito alojado para este repositorio

FreeLLMAPI es una pasarela que se debe desplegar y configurar por separado. Necesita un servidor accesible desde GitHub Actions, su clave unificada y claves de proveedores configuradas en su panel. El proyecto no inicia ni aloja automáticamente ese servidor.

Documentación oficial:
- Instalación: https://github.com/emmgmm/FreeLLMAPI/blob/main/docs/en/install/01-install.md
- API: https://github.com/emmgmm/FreeLLMAPI/blob/main/docs/en/api/01-rest-api.md

## Activación segura

1. Despliega FreeLLMAPI en un host HTTPS accesible desde GitHub Actions. No uses `localhost` ni una dirección privada de tu teléfono/PC.
2. En el panel de FreeLLMAPI, agrega proveedores y configura la cadena de respaldo para incluir **solo modelos y endpoints gratuitos**. La pasarela puede enrutar a los proveedores que el administrador habilite; no asumimos que todos sean gratuitos.
3. Copia la clave unificada de FreeLLMAPI desde su panel.
4. En GitHub → Settings → Secrets and variables → Actions, crea estos **secrets**:
   - `FREELLMAPI_BASE_URL`: URL base, incluyendo `/v1`, por ejemplo `https://tu-servidor.example/v1`.
   - `FREELLMAPI_API_KEY`: clave unificada de FreeLLMAPI.
5. En la pestaña **Variables**, crea:
   - `FREELLMAPI_FREE_ONLY_CONFIRMED` = `true` (solo después de comprobar que la cadena no contiene modelos pagos).
   - `FREELLMAPI_MODEL` = `auto:cheap` (o un ID de modelo gratuito habilitado).

Si la confirmación no es exactamente `true`, el código no usa FreeLLMAPI. La clave `OPENROUTER_API_KEY` se mantiene obligatoria para el respaldo. Si la pasarela falla, se registra el fallo y se prueba OpenRouter. Si no se configura FreeLLMAPI, el flujo actual de OpenRouter permanece igual.

## Prueba sin generar videos

Después de integrar esta rama en `main` y guardar las claves/variables, ejecuta manualmente el workflow **Test FreeLLMAPI gateway**. Solo hace una solicitud de texto breve a FreeLLMAPI: no genera guion de episodio, imágenes, narración ni video, y no llama a OpenRouter. El log muestra el modelo solicitado y la cabecera `X-Routed-Via` si el servidor la devuelve.

Para probar luego el fallback real dentro del generador, ejecuta **OpenRouter - guion y video** con un tema distinto al piloto predeterminado (por ejemplo, `La vida cotidiana en Jericó durante el siglo primero`). Esa prueba sí continúa con las etapas habituales de audio e imágenes, pero deja `render_aprobado=false` para bloquear el render final.

No añadas claves de proveedores ni tokens al código, commits o archivos del repositorio. Usa únicamente GitHub Secrets.
