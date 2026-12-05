import {mkdir, writeFile} from 'node:fs/promises';

const apiKey = process.env.GEMINI_API_KEY;
const topic = process.env.VIDEO_TOPIC || '¿Llovía antes del diluvio? ¿Existían mares y océanos?';
if (!apiKey) throw new Error('Falta el secreto GEMINI_API_KEY en GitHub Actions.');

const fixed = [
  {start:0,duration:210,accent:'#e9bd72'},
  {start:210,duration:240,accent:'#e8c78d'},
  {start:450,duration:270,accent:'#e9bd72'},
  {start:720,duration:390,accent:'#9bc8d2'},
  {start:1110,duration:360,accent:'#9bc8d2'},
  {start:1470,duration:330,accent:'#edc77d'}
];

const prompt = `Eres guionista de microdocumentales bíblicos en español latino. Prepara un episodio vertical sobre: "${topic}". La duración es libre: escribe todo lo que la historia necesite para explicarse con claridad, sin intentar llegar a 60 segundos ni a ninguna duración fija. No rellenes ni recortes artificialmente el relato. Usa un ritmo natural y termina la narración de forma completa.
Devuelve ÚNICAMENTE un objeto JSON válido con esta estructura:
{
  "narration": "guion completo de voz en off en español latino, con la extensión que el tema necesite, tono documental cinematográfico, claro y cauteloso con los datos",
  "scenes": [
    {"eyebrow":"rótulo breve en mayúsculas","title":"título de 2 a 5 palabras","sub":"subtítulo breve"}
  ]
}
Debe haber exactamente 6 escenas. Orden narrativo sugerido:
1) Apertura impactante: una humanidad unida por un mismo idioma decide construir una ciudad y una torre que llegue al cielo.
2) Contexto de Génesis 11:1-4: toda la tierra tenía una sola lengua y comparte un mismo proyecto; explica sus palabras y motivaciones sin inventar detalles.
3) La construcción de Babel: presenta la ciudad, la torre y el deseo de hacerse un nombre; visualmente muestra una obra monumental en progreso.
4) La intervención divina: Génesis 11:5-7 relata que Dios desciende a ver la ciudad y confunde el lenguaje para que no se entiendan; distingue el relato bíblico de las interpretaciones.
5) La dispersión: Génesis 11:8-9 cuenta que la construcción se detiene y la humanidad se dispersa; explica el nombre Babel según el propio pasaje.
6) Cierre memorable: ¿el problema era construir una torre alta o la unidad humana puesta al servicio de la soberbia? Presenta esta última como una reflexión interpretativa, no como una cita literal del texto.
No afirmes como hechos arqueológicos demostrados detalles que el texto no proporciona.
No inventes citas, versículos ni hechos históricos. Distingue explícitamente texto bíblico, hipótesis e interpretaciones. Evita afirmar como científicas las explicaciones religiosas o especulativas. Cada texto debe ser conciso y apto para pantalla móvil.`;

const requestBody = JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:0.55,responseMimeType:'application/json'}});
let response;
for (let attempt = 1; attempt <= 4; attempt++) {
  try {
    response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: requestBody
    });
  } catch (error) {
    if (attempt === 4) throw error;
    const waitMs = 2000 * (2 ** (attempt - 1));
    console.warn(`No se pudo conectar con Gemini (intento ${attempt}/4). Reintentando en ${waitMs / 1000}s...`);
    await new Promise(resolve => setTimeout(resolve, waitMs));
    continue;
  }
  if (response.ok) break;
  const errorText = await response.text();
  if (![429, 500, 502, 503, 504].includes(response.status) || attempt === 4) {
    throw new Error(`Gemini API respondió HTTP ${response.status}: ${errorText}`);
  }
  const waitMs = 2000 * (2 ** (attempt - 1));
  console.warn(`Gemini respondió HTTP ${response.status} (intento ${attempt}/4). Reintentando en ${waitMs / 1000}s...`);
  await new Promise(resolve => setTimeout(resolve, waitMs));
}
if (!response?.ok) throw new Error('Gemini no pudo completar la solicitud después de 4 intentos.');
const payload = await response.json();
const raw = payload.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('').trim();
if (!raw) throw new Error('Gemini no devolvió contenido.');
const clean = raw.replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
const data = JSON.parse(clean);
if (!Array.isArray(data.scenes) || data.scenes.length !== 6) throw new Error('Gemini debe devolver exactamente 6 escenas.');
if (typeof data.narration !== 'string' || data.narration.trim().split(/\s+/).length < 90) throw new Error('El guion de narración está vacío o es demasiado corto.');

const scenes = data.scenes.map((scene,i)=>({
  ...fixed[i], order:i+1,
  eyebrow:String(scene.eyebrow||'').slice(0,70).toUpperCase(),
  title:String(scene.title||'').slice(0,38),
  sub:String(scene.sub||'').slice(0,115)
}));
if (scenes.some(s=>!s.eyebrow || !s.title || !s.sub)) throw new Error('Una escena contiene campos vacíos.');

await mkdir('output',{recursive:true});
await writeFile('src/generated-scenes.ts', `export const scenes = ${JSON.stringify(scenes,null,2)} as const;\n`);
await writeFile('output/guion-gemini.txt', `TEMA: ${topic}\n\n${data.narration.trim()}\n`);
await writeFile('output/narracion.txt', data.narration.trim() + '\n');
console.log('Guion y seis escenas 2D creados por Gemini.');
