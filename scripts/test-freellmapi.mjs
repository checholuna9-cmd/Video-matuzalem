const baseUrl = (process.env.FREELLMAPI_BASE_URL || '').replace(/\/+$/, '');
const apiKey = process.env.FREELLMAPI_API_KEY;
const model = process.env.FREELLMAPI_MODEL || 'auto:cheap';
const freeOnlyConfirmed = process.env.FREELLMAPI_FREE_ONLY_CONFIRMED === 'true';

if (!baseUrl || !apiKey) throw new Error('Faltan FREELLMAPI_BASE_URL o FREELLMAPI_API_KEY.');
if (!freeOnlyConfirmed) throw new Error('La prueba se bloquea: confirma primero que la cadena de FreeLLMAPI contiene únicamente modelos gratuitos.');

const response = await fetch(baseUrl + '/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + apiKey
  },
  body: JSON.stringify({
    model,
    messages: [{ role: 'user', content: 'Responde exactamente: FreeLLMAPI conectado correctamente.' }],
    temperature: 0,
    max_tokens: 40
  }),
  signal: AbortSignal.timeout(30000)
});

if (!response.ok) {
  const detail = (await response.text()).slice(0, 500);
  throw new Error('FreeLLMAPI respondió HTTP ' + response.status + ': ' + detail);
}

const payload = await response.json();
const content = payload.choices?.[0]?.message?.content;
if (typeof content !== 'string' || !content.trim()) {
  throw new Error('FreeLLMAPI respondió, pero no devolvió texto en choices[0].message.content.');
}

console.log('Conexión FreeLLMAPI: correcta.');
console.log('Modelo solicitado: ' + model);
console.log('Ruta utilizada: ' + (response.headers.get('x-routed-via') || 'el servidor no informó X-Routed-Via'));
console.log('Respuesta: ' + content.trim().slice(0, 300));
