import {mkdir, writeFile} from 'node:fs/promises';

const apiKey = process.env.OPENROUTER_API_KEY;
const topic = process.env.VIDEO_TOPIC || 'José de Egipto: de esclavo a gobernador, una historia de traición, fe y perdón';
const model = 'nvidia/nemotron-3-ultra-550b-a55b:free';
if (!apiKey) throw new Error('Falta el secreto OPENROUTER_API_KEY en GitHub Actions.');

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
    {"eyebrow":"rótulo breve en mayúsculas","title":"título de 2 a 5 palabras","sub":"subtítulo breve",
     "shots":[
       {"visual":"descripción visual específica y autónoma para una imagen vertical"},
       {"visual":"... exactamente 7 imágenes diferentes por escena"}
     ]}
  ]
}
Debe haber exactamente 6 escenas, en este orden:
1) LOS SUEÑOS Y LA TÚNICA: presenta a José, hijo de Jacob, la túnica especial que recibe, los celos de sus hermanos y sus sueños de gavillas que se inclinan y cuerpos celestes. Gancho: ¿cómo terminó un joven traicionado por su propia familia gobernando Egipto?
2) LA TRAICIÓN: narra cómo sus hermanos lo arrojan a una cisterna y lo venden; llega a Egipto como esclavo. No glorifiques ni inventes detalles; explica la ruptura familiar y el viaje.
3) EGIPTO Y LA PRISIÓN: cuenta su servicio en casa de Potifar, la falsa acusación y el encarcelamiento; destaca que interpreta sueños en prisión y que el relato bíblico atribuye a Dios la capacidad de interpretarlos.
4) FRENTE AL FARAÓN: representa los sueños del faraón: siete vacas robustas y siete vacas flacas, siete espigas llenas y siete espigas marchitas. José explica los siete años de abundancia y los siete de hambre y aconseja almacenar grano.
5) EL HAMBRE Y EL PODER: muestra la cosecha abundante, el almacenamiento de grano, los años de hambre y cómo José administra las reservas y llega a ser autoridad en Egipto. Evita inventar cifras o escenas que contradigan Génesis.
6) EL REENCUENTRO Y EL PERDÓN: los hermanos llegan a buscar alimento; José se da a conocer, los perdona y reúne a su familia. Cierra con la idea central: lo que otros quisieron usar para mal, Dios pudo encaminarlo para bien, citando correctamente Génesis 50:20 si lo incluyes.
REGLA VISUAL CRÍTICA: cada escena debe tener EXACTAMENTE 7 "shots", cada uno con un "visual" de 35 a 65 palabras, para un total de 42 imágenes únicas. NO describas encuadres de la misma imagen ni variaciones de zoom: cada shot debe ser una ilustración NUEVA con sujeto, acción, escenario o momento diferente. Debe visualizar un fragmento concreto de la narración en orden cronológico. Alterna primeros planos de objetos, planos generales de arquitectura/paisajes, acciones humanas, documentos y símbolos narrativos. Incluye indicaciones de composición vertical 9:16 y un punto focal claro. Mantén continuidad del mismo José en todas las imágenes: joven hebreo de piel oliva, cabello oscuro ondulado hasta los hombros, barba corta, túnica de colores tierra con detalles azul profundo y ocre; más adelante vestimenta egipcia sobria. Estética unificada: ilustración 2D cinematográfica dibujada a mano, tinta oscura expresiva, sombreado tipo cel animation, textura sutil de papel, paleta azul noche, oro envejecido y tierras, anatomía coherente, sin aspecto 3D ni fotorrealista. No incluyas texto, letras, subtítulos ni marcas de agua dentro de las imágenes. Cada uno de los 42 visuales debe describir una imagen distinta y completa, no un collage ni una secuencia de paneles. No presentes especulaciones como hechos. Distingue lo que narra Génesis de las interpretaciones. No inventes citas, versículos ni detalles históricos. Narración completa, coherente y emocional, no telegráfica.`;

const requestBody = JSON.stringify({
  model,
  messages: [{role:'user',content:prompt}],
  temperature: 0.55,
  response_format: {type:'json_object'}
});
let response;
for (let attempt = 1; attempt <= 4; attempt++) {
  try {
    response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type':'application/json',
        'Authorization':`Bearer ${apiKey}`,
        'HTTP-Referer':'https://github.com/checholuna9-cmd/Video-matuzalem',
        'X-Title':'Documentales bíblicos'
      },
      body: requestBody
    });
  } catch (error) {
    if (attempt === 4) throw error;
    const waitMs = 3000 * (2 ** (attempt - 1));
    console.warn(`No se pudo conectar con OpenRouter (intento ${attempt}/4). Reintentando en ${waitMs / 1000}s...`);
    await new Promise(resolve => setTimeout(resolve, waitMs));
    continue;
  }
  if (response.ok) break;
  const errorText = await response.text();
  if (![429, 500, 502, 503, 504].includes(response.status) || attempt === 4) {
    throw new Error(`OpenRouter API respondió HTTP ${response.status}: ${errorText}`);
  }
  const waitMs = 3000 * (2 ** (attempt - 1));
  console.warn(`OpenRouter respondió HTTP ${response.status} (intento ${attempt}/4). Reintentando en ${waitMs / 1000}s...`);
  await new Promise(resolve => setTimeout(resolve, waitMs));
}
if (!response?.ok) throw new Error('OpenRouter no pudo completar la solicitud después de 4 intentos.');
const payload = await response.json();
const raw = payload.choices?.[0]?.message?.content?.trim();
if (!raw) throw new Error('OpenRouter no devolvió contenido de texto.');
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
console.log(`Guion neutro y 42 descripciones visuales únicas creados con OpenRouter (${model}).`);
