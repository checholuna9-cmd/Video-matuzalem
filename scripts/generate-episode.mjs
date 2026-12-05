import {mkdir, writeFile} from 'node:fs/promises';

const apiKey = process.env.GEMINI_API_KEY;
const topic = process.env.VIDEO_TOPIC || '¿Cómo eran los cuerpos humanos antes del diluvio? ¿Vivían siglos y tenían una salud extraordinaria?';
if (!apiKey) throw new Error('Falta el secreto GEMINI_API_KEY en GitHub Actions.');

const fixed = [
  {start:0,duration:210,accent:'#e9bd72'},
  {start:210,duration:240,accent:'#e8c78d'},
  {start:450,duration:270,accent:'#e9bd72'},
  {start:720,duration:390,accent:'#9bc8d2'},
  {start:1110,duration:360,accent:'#9bc8d2'},
  {start:1470,duration:330,accent:'#edc77d'}
];

const prompt = `Eres guionista de microdocumentales bíblicos en español neutro internacional. Prepara un episodio vertical sobre: "${topic}". La duración es libre: escribe todo lo que la historia necesite para explicarse con claridad, sin intentar llegar a 60 segundos ni a ninguna duración fija. No rellenes ni recortes artificialmente el relato. Usa un ritmo natural y termina la narración de forma completa.
REGLA DE IDIOMA OBLIGATORIA: español neutro internacional, sin voseo ni modismos rioplatenses. No uses "vos", "tenés", "podés", "mirá", "sabés", "decime" ni conjugaciones voseantes. Prefiere construcciones impersonales o "tú" cuando sea natural. El tono debe ser documental, claro, sobrio y cinematográfico.
Devuelve ÚNICAMENTE un objeto JSON válido con esta estructura:
{
  "narration": "guion completo de voz en off en español neutro, tono documental cinematográfico, claro y cauteloso con los datos",
  "scenes": [
    {"eyebrow":"rótulo breve en mayúsculas","title":"título de 2 a 5 palabras","sub":"subtítulo breve"}
  ]
}
Debe haber exactamente 6 escenas.
Enfoque narrativo:
1) GANCHO impactante en forma de pregunta: antes del diluvio, ¿los seres humanos tenían cuerpos extraordinarios y vivían siglos? Presenta el misterio sin afirmar que fueran superhumanos.
2) Qué dice realmente Génesis: menciona que los primeros capítulos atribuyen edades extraordinariamente largas a varios personajes, como Matusalén, y explica que el texto bíblico habla de longevidad, no describe cuerpos invulnerables.
3) ¿Eran inmunes a las enfermedades?: responde con honestidad que Génesis no afirma que estuvieran libres de enfermedades, dolor, envejecimiento o defectos físicos. No inventes biología, genética, estaturas, fuerza ni capacidades especiales.
4) ¿Qué pudo explicar esas edades?: presenta con cuidado que existen distintas interpretaciones religiosas y académicas sobre las genealogías y sus edades; no hay evidencia científica que permita reconstruir cuerpos humanos antediluvianos ni demostrar que fueran biológicamente superiores.
5) ¿Qué cambió después del diluvio?: observa que las edades registradas en Génesis disminuyen progresivamente en las generaciones posteriores. Explica lo que muestra el texto, sin atribuirlo a una causa biológica demostrada.
6) Cierre memorable: la pregunta no es solo cuánto vivían, sino qué podemos afirmar y qué permanece como misterio. Invita a distinguir entre lo que dice la Biblia y lo que imaginamos.
No afirmes que los humanos antes del diluvio no enfermaban ni que tenían "supercuerpos". No presentes especulaciones como hechos. No inventes citas, versículos ni hechos históricos. Distingue explícitamente texto bíblico, hipótesis e interpretaciones. Cada texto de pantalla debe ser conciso y apto para móvil.`;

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
const clean = raw.replace(/^\x60\x60\x60(?:json)?\\s*/i,'').replace(/\\s*\x60\x60\x60$/,'');
const data = JSON.parse(clean);
if (!Array.isArray(data.scenes) || data.scenes.length !== 6) throw new Error('Gemini debe devolver exactamente 6 escenas.');
if (typeof data.narration !== 'string' || data.narration.trim().split(/\\s+/).length < 90) throw new Error('El guion de narración está vacío o es demasiado corto.');
const forbidden = /\\b(vos|tenés|podés|mirá|sabés|decime|querés|vení|andá)\\b/i;
if (forbidden.test(data.narration)) throw new Error('La narración contiene voseo o expresiones rioplatenses; se requiere español neutro.');

const scenes = data.scenes.map((scene,i)=>({
  ...fixed[i], order:i+1,
  eyebrow:String(scene.eyebrow||'').slice(0,70).toUpperCase(),
  title:String(scene.title||'').slice(0,38),
  sub:String(scene.sub||'').slice(0,115)
}));
if (scenes.some(s=>!s.eyebrow || !s.title || !s.sub)) throw new Error('Una escena contiene campos vacíos.');

await mkdir('output',{recursive:true});
await writeFile('src/generated-scenes.ts', `export const scenes = ${JSON.stringify(scenes,null,2)} as const;\\n`);
await writeFile('output/guion-gemini.txt', `TEMA: ${topic}\\n\\n${data.narration.trim()}\\n`);
await writeFile('output/narracion.txt', data.narration.trim() + '\\n');
console.log('Guion neutro y seis escenas creados por Gemini.');
