import {mkdir, writeFile} from 'node:fs/promises';

const apiKey = process.env.GEMINI_API_KEY;
const topic = process.env.VIDEO_TOPIC || 'Matusalén: 969 años, la longevidad antes del diluvio y el mundo de las primeras generaciones';
if (!apiKey) throw new Error('Falta el secreto GEMINI_API_KEY en GitHub Actions.');

const fixed = [
  {start:0,duration:210,accent:'#e9bd72'},
  {start:210,duration:240,accent:'#e8c78d'},
  {start:450,duration:270,accent:'#e9bd72'},
  {start:720,duration:390,accent:'#9bc8d2'},
  {start:1110,duration:360,accent:'#9bc8d2'},
  {start:1470,duration:330,accent:'#edc77d'}
];

const prompt = `Eres guionista de microdocumentales bíblicos en español neutro internacional. Crea un episodio vertical sobre: "${topic}". Duración libre, narración completa, ritmo cinematográfico y precisión bíblica. El tema concreto de este episodio es MATUSALÉN y las generaciones anteriores al diluvio; no escribas sobre José ni Egipto.
IDIOMA: español neutro internacional, sin voseo ni modismos rioplatenses. Tono documental, claro y sobrio.
Devuelve únicamente JSON válido con "narration" y "scenes". Debe haber exactamente 6 escenas y cada escena exactamente 7 shots, cada uno con "visual" de 35 a 65 palabras. Total: 42 ilustraciones realmente diferentes.
Estructura narrativa obligatoria:
1) EL HOMBRE DE 969 AÑOS: gancho impactante con Matusalén, hijo de Enoc y padre de Lamec. Presenta Génesis 5:21-27 y el dato de que vivió 969 años. No inventes apariencia, personalidad ni hazañas.
2) UN MUNDO DE LARGAS VIDAS: explicar la genealogía de Génesis 5, mostrando a Adán, Set, Enós, Cainán, Mahalaleel, Jared, Enoc, Matusalén y Lamec como generaciones distintas, sin afirmar que todos vivieron juntos si no está indicado.
3) ENOC Y MATUSALÉN: mostrar el vínculo familiar de Enoc y Matusalén. Enoc caminó con Dios y fue llevado por Dios, según Génesis 5:24; Matusalén fue su hijo. No atribuyas a Matusalén las acciones de Enoc.
4) ¿POR QUÉ TANTOS AÑOS?: presentar con cuidado posibles explicaciones e interpretaciones sobre la longevidad. Distingue claramente el texto bíblico de hipótesis modernas y tradiciones; no afirmes como hechos que eran inmunes a enfermedades, superhumanos o genéticamente perfectos.
5) EL MUNDO ANTES DEL DILUVIO: representar el contexto de Génesis 6: corrupción y violencia creciente, sin inventar ciudades, tecnología o escenas como hechos históricos. Contrastar la longevidad genealógica con la condición moral descrita en el relato.
6) EL FIN DE UNA ERA: Matusalén, Lamec, Noé y la transición al relato del diluvio. Explica que Génesis registra la muerte de Matusalén a los 969 años y presenta el diluvio en la generación de Noé; evita asegurar una cronología exacta que el texto no explicita. Cierra con una pregunta que invite a reflexionar.
REGLA VISUAL: 42 imágenes independientes, no crops ni variaciones de zoom. Cada visual debe describir una escena completa y distinta, con acción, objeto, paisaje, arquitectura antigua o símbolo narrativo concreto, en orden cronológico. Alterna retratos de personajes bíblicos representados con respeto, genealogías en pergamino, árboles que simbolicen generaciones, paisajes antiguos, hogares, herramientas, cielos, y escenas del mundo descrito en Génesis. No uses imágenes de José, Egipto, faraones, túnicas de colores ni escenas de su historia. No inventes retratos identificables de Matusalén: representación sobria y coherente de un anciano patriarca, sin presentar rasgos físicos como datos bíblicos. Composición vertical 9:16, un punto focal claro por imagen, estética unificada de ilustración 2D cinematográfica dibujada a mano, tinta oscura expresiva, sombreado tipo cel animation, textura sutil de papel, paleta azul noche, oro envejecido y tonos tierra, anatomía y arquitectura plausibles, sin 3D ni fotorrealismo. Sin texto, letras, subtítulos ni marcas de agua dentro de las imágenes.
No presentes especulaciones como hechos. Cita correctamente Génesis 5 y 6 cuando corresponda. Narración completa, emocional y neutral, sin voseo. No repitas escenas visuales.`;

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
const clean = raw.replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'');
const data = JSON.parse(clean);
if (!Array.isArray(data.scenes) || data.scenes.length !== 6) throw new Error('Gemini debe devolver exactamente 6 escenas.');
if (data.scenes.some(s => !Array.isArray(s.shots) || s.shots.length !== 7 || s.shots.some(x => typeof x.visual !== 'string' || x.visual.trim().length < 45))) throw new Error('Gemini debe devolver 7 descripciones visuales distintas por escena (42 en total).');
if (typeof data.narration !== 'string' || data.narration.trim().split(/\s+/).length < 90) throw new Error('El guion de narración está vacío o es demasiado corto.');
const forbidden = /\b(vos|tenés|podés|mirá|sabés|decime|querés|vení|andá)\b/i;
if (forbidden.test(data.narration)) throw new Error('La narración contiene voseo o expresiones rioplatenses; se requiere español neutro.');

const scenes = data.scenes.map((scene,i)=>({
  ...fixed[i], order:i+1,
  eyebrow:String(scene.eyebrow||'').slice(0,70).toUpperCase(),
  title:String(scene.title||'').slice(0,38),
  sub:String(scene.sub||'').slice(0,115),
  shots:scene.shots.map((shot,j)=>({order:i*7+j+1,visual:String(shot.visual).slice(0,900)}))
}));
if (scenes.some(s=>!s.eyebrow || !s.title || !s.sub)) throw new Error('Una escena contiene campos vacíos.');

await mkdir('output',{recursive:true});
await writeFile('src/generated-scenes.ts', `export const scenes = ${JSON.stringify(scenes,null,2)} as const;\n`);
await writeFile('output/guion-gemini.txt', `TEMA: ${topic}\n\n${data.narration.trim()}\n`);
await writeFile('output/narracion.txt', data.narration.trim() + '\n');
console.log('Guion neutro y 42 descripciones visuales únicas creados por Gemini.');
