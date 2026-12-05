import {mkdir, writeFile} from 'node:fs/promises';

const apiKey = process.env.GEMINI_API_KEY;
const topic = process.env.VIDEO_TOPIC || 'José de Egipto: de esclavo a gobernador, una historia de traición, fe y perdón';
if (!apiKey) throw new Error('Falta el secreto GEMINI_API_KEY en GitHub Actions.');

const fixed = [
  {start:0,duration:210,accent:'#e9bd72'},
  {start:210,duration:240,accent:'#e8c78d'},
  {start:450,duration:270,accent:'#e9bd72'},
  {start:720,duration:390,accent:'#9bc8d2'},
  {start:1110,duration:360,accent:'#9bc8d2'},
  {start:1470,duration:330,accent:'#edc77d'}
];

const prompt = `Eres guionista de microdocumentales bíblicos en español neutro internacional. Prepara un episodio vertical sobre: "${topic}". La duración es libre: cuenta la historia completa que necesite la narración, sin intentar llegar a 60 segundos ni a una duración fija. Ritmo cinematográfico, emoción y precisión bíblica.
REGLA DE IDIOMA OBLIGATORIA: español neutro internacional, sin voseo ni modismos rioplatenses. No uses "vos", "tenés", "podés", "mirá", "sabés", "decime", "querés", "vení" ni conjugaciones voseantes. Tono documental, claro, sobrio y cinematográfico.
Devuelve ÚNICAMENTE JSON válido:
{
  "narration": "guion completo de voz en off",
  "scenes": [
    {"eyebrow":"rótulo breve en mayúsculas","title":"título de 2 a 5 palabras","sub":"subtítulo breve"}
  ]
}
Debe haber exactamente 6 escenas, en este orden:
1) LOS SUEÑOS Y LA TÚNICA: presenta a José, hijo de Jacob, la túnica especial que recibe, los celos de sus hermanos y sus sueños de gavillas que se inclinan y cuerpos celestes. Gancho: ¿cómo terminó un joven traicionado por su propia familia gobernando Egipto?
2) LA TRAICIÓN: narra cómo sus hermanos lo arrojan a una cisterna y lo venden; llega a Egipto como esclavo. No glorifiques ni inventes detalles; explica la ruptura familiar y el viaje.
3) EGIPTO Y LA PRISIÓN: cuenta su servicio en casa de Potifar, la falsa acusación y el encarcelamiento; destaca que interpreta sueños en prisión y que el relato bíblico atribuye a Dios la capacidad de interpretarlos.
4) FRENTE AL FARAÓN: representa los sueños del faraón: siete vacas robustas y siete vacas flacas, siete espigas llenas y siete espigas marchitas. José explica los siete años de abundancia y los siete de hambre y aconseja almacenar grano.
5) EL HAMBRE Y EL PODER: muestra la cosecha abundante, el almacenamiento de grano, los años de hambre y cómo José administra las reservas y llega a ser autoridad en Egipto. Evita inventar cifras o escenas que contradigan Génesis.
6) EL REENCUENTRO Y EL PERDÓN: los hermanos llegan a buscar alimento; José se da a conocer, los perdona y reúne a su familia. Cierra con la idea central: lo que otros quisieron usar para mal, Dios pudo encaminarlo para bien, citando correctamente Génesis 50:20 si lo incluyes.
REGLA VISUAL CRÍTICA: cada escena debe corresponder a los hechos exactos de su tramo de narración. El espectador debe VER lo que está escuchando. No uses escenas genéricas de personas caminando. Incluye en el texto de escena pistas visuales concretas: túnica multicolor, gavillas inclinándose y estrellas para los sueños; cisterna de piedra, cuerda, monedas y caravana para la traición; rejas, puerta de prisión, tablillas y sueños para la cárcel; vacas y espigas que cambian de abundantes a marchitas para el faraón; campos de trigo, sacos, graneros y distribución de alimento para la administración; sacos de grano, hermanos que se reconocen y abrazo para el perdón. Alterna personajes, objetos, arquitectura, documentos y fenómenos. Cada imagen debe cambiar de acción de manera visible y significativa durante la escena. No presentes especulaciones como hechos. Distingue lo que narra Génesis de las interpretaciones. No inventes citas, versículos ni detalles históricos. Narración completa, coherente y emocional, no telegráfica.`;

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
if (typeof data.narration !== 'string' || data.narration.trim().split(/\s+/).length < 90) throw new Error('El guion de narración está vacío o es demasiado corto.');
const forbidden = /\b(vos|tenés|podés|mirá|sabés|decime|querés|vení|andá)\b/i;
if (forbidden.test(data.narration)) throw new Error('La narración contiene voseo o expresiones rioplatenses; se requiere español neutro.');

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
console.log('Guion neutro y seis escenas creados por Gemini.');
