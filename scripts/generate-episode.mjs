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

let data;
let lastValidationError = '';
for (let generationAttempt = 1; generationAttempt <= 3; generationAttempt++) {
  let response;
  let apiError = '';
  let requestPrompt = prompt;
  if (generationAttempt > 1) {
    requestPrompt += '\n\nCORRIGE EL ERROR ANTERIOR: ' + lastValidationError + '. Genera de nuevo el JSON completo con exactamente 6 escenas, 7 shots por escena, 42 descripciones visuales distintas y narración neutra de al menos 90 palabras. No agregues explicaciones.';
  }
  for (let apiAttempt = 1; apiAttempt <= 4; apiAttempt++) {
    try {
      response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type':'application/json',
          'Authorization':'Bearer ' + apiKey,
          'HTTP-Referer':'https://github.com/checholuna9-cmd/Video-matuzalem',
          'X-Title':'Documentales bíblicos'
        },
        body: JSON.stringify({
          model: model,
          messages: [{role:'user',content:requestPrompt}],
          temperature: 0.25,
          max_tokens: 12000,
          response_format: {type:'json_object'}
        }),
        signal: AbortSignal.timeout(240000)
      });
    } catch (error) {
      apiError = error.message;
      if (apiAttempt < 4) {
        const waitMs = 3000 * Math.pow(2, apiAttempt - 1);
        console.warn('Error de conexión con OpenRouter; reintento ' + apiAttempt + '/4.');
        await new Promise(resolve => setTimeout(resolve, waitMs));
        continue;
      }
      throw new Error('No se pudo conectar con OpenRouter: ' + apiError);
    }
    if (response.ok) break;
    apiError = await response.text();
    if ([408,425,429,500,502,503,504].indexOf(response.status) < 0 || apiAttempt === 4) {
      throw new Error('OpenRouter API HTTP ' + response.status + ': ' + apiError.slice(0,1600));
    }
    const waitMs = Math.min(5000 * Math.pow(2, apiAttempt - 1), 30000);
    console.warn('OpenRouter HTTP ' + response.status + '; reintentando.');
    await new Promise(resolve => setTimeout(resolve, waitMs));
  }

  try {
    const payload = await response.json();
    let raw = payload.choices && payload.choices[0] && payload.choices[0].message && payload.choices[0].message.content;
    if (Array.isArray(raw)) raw = raw.map(part => part.text || '').join('');
    if (typeof raw !== 'string' || !raw.trim()) throw new Error('OpenRouter devolvió una respuesta vacía.');
    const clean = raw.trim().replace(/^```json\s*/i,'').replace(/\s*```$/,'');
    const candidate = JSON.parse(clean);
    if (!Array.isArray(candidate.scenes) || candidate.scenes.length !== 6) throw new Error('Se requieren exactamente 6 escenas.');
    if (candidate.scenes.some(scene => !Array.isArray(scene.shots) || scene.shots.length !== 7)) throw new Error('Cada escena debe tener exactamente 7 imágenes.');
    const allShots = candidate.scenes.flatMap(scene => scene.shots);
    if (allShots.length !== 42 || allShots.some(shot => typeof shot.visual !== 'string' || shot.visual.trim().length < 80)) throw new Error('Se requieren 42 descripciones visuales completas.');
    const uniqueVisuals = new Set(allShots.map(shot => shot.visual.toLowerCase().replace(/\s+/g,' ').trim()));
    if (uniqueVisuals.size !== 42) throw new Error('Hay descripciones visuales repetidas.');
    if (typeof candidate.narration !== 'string' || candidate.narration.trim().split(/\s+/).length < 90) throw new Error('La narración debe tener al menos 90 palabras.');
    if (/\b(vos|tenés|podés|mirá|sabés|decime|querés|vení|andá)\b/i.test(candidate.narration)) throw new Error('La narración contiene voseo; se requiere español neutro.');
    if (candidate.scenes.some(scene => !String(scene.eyebrow || '').trim() || !String(scene.title || '').trim() || !String(scene.sub || '').trim())) throw new Error('Falta eyebrow, title o sub en una escena.');
    data = candidate;
    console.log('Validación correcta: 6 escenas, 42 descripciones únicas y narración neutra.');
    break;
  } catch (error) {
    lastValidationError = error.message;
    console.warn('Respuesta inválida de OpenRouter, intento ' + generationAttempt + '/3: ' + lastValidationError);
    if (generationAttempt === 3) throw new Error('OpenRouter no generó un episodio válido tras 3 intentos: ' + lastValidationError);
  }
}
if (!data) throw new Error('No se pudo generar un episodio válido.');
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
