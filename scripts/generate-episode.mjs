import {mkdir, readFile, writeFile} from 'node:fs/promises';

const apiKey = process.env.OPENROUTER_API_KEY;
const topic = process.env.VIDEO_TOPIC || 'José de Egipto: de esclavo a gobernador, una historia de traición, fe y perdón';
// Free-only automatic routing; no paid model is ever selected.
const models = ['openrouter/free','nvidia/nemotron-3-ultra-550b-a55b:free','google/gemma-3-27b-it:free'];
if (!apiKey) throw new Error('Falta el secreto OPENROUTER_API_KEY en GitHub Actions.');

const fixed = [
  {start:0,duration:210,accent:'#e9bd72'},
  {start:210,duration:240,accent:'#e8c78d'},
  {start:450,duration:270,accent:'#e9bd72'},
  {start:720,duration:390,accent:'#9bc8d2'},
  {start:1110,duration:360,accent:'#9bc8d2'},
  {start:1470,duration:330,accent:'#edc77d'}
];

const chapters = [
  {eyebrow:'LOS SUEÑOS Y LA TÚNICA',title:'El hijo de Jacob',sub:'Unos sueños despiertan los celos de sus hermanos',story:'Presenta a José, hijo de Jacob, la túnica especial que recibe, los celos de sus hermanos y sus sueños de gavillas que se inclinan y cuerpos celestes. Abre con el gancho: ¿cómo terminó un joven traicionado por su propia familia gobernando Egipto?'},
  {eyebrow:'LA TRAICIÓN',title:'Vendido por sus hermanos',sub:'De una cisterna al camino de Egipto',story:'Narra cómo sus hermanos lo arrojan a una cisterna y lo venden; llega a Egipto como esclavo. Explica la ruptura familiar y el viaje sin glorificar la violencia ni inventar detalles.'},
  {eyebrow:'EGIPTO Y LA PRISIÓN',title:'La fe en la oscuridad',sub:'Una acusación injusta no apaga su esperanza',story:'Cuenta su servicio en casa de Potifar, la falsa acusación y el encarcelamiento. Destaca que interpreta sueños en prisión y que el relato bíblico atribuye a Dios la capacidad de interpretarlos.'},
  {eyebrow:'FRENTE AL FARAÓN',title:'Los sueños del faraón',sub:'Siete años de abundancia y siete de hambre',story:'Representa los sueños del faraón: siete vacas robustas y siete vacas flacas, siete espigas llenas y siete espigas marchitas. José explica los siete años de abundancia y los siete de hambre y aconseja almacenar grano.'},
  {eyebrow:'EL HAMBRE Y EL PODER',title:'El administrador de Egipto',sub:'La previsión salva a una nación del hambre',story:'Muestra la cosecha abundante, el almacenamiento de grano, los años de hambre y cómo José administra las reservas y llega a ser autoridad en Egipto. Evita inventar cifras o escenas que contradigan Génesis.'},
  {eyebrow:'EL REENCUENTRO Y EL PERDÓN',title:'Una familia restaurada',sub:'José elige el perdón en lugar de la venganza',story:'Los hermanos llegan a buscar alimento; José se da a conocer, los perdona y reúne a su familia. Cierra con la idea central: lo que otros quisieron usar para mal, Dios pudo encaminarlo para bien. Si citas Génesis 50:20, respeta el sentido del versículo.'}
];

const baseRules = 'Eres guionista de microdocumentales bíblicos en español neutro internacional. El tema del episodio es: "' + topic + '".\n' +
'Idioma obligatorio: español neutro internacional, sin voseo ni modismos rioplatenses. No uses "vos", "tenés", "podés", "mirá", "sabés", "decime", "querés", "vení" ni conjugaciones voseantes. Tono documental, claro, sobrio y cinematográfico.\n' +
'Precisión bíblica: no inventes citas, versículos, cifras ni detalles históricos. Distingue lo que narra Génesis de las interpretaciones. No presentes especulaciones como hechos.\n' +
'Continuidad visual de José: joven hebreo de piel oliva, cabello oscuro ondulado hasta los hombros y barba corta; al principio viste túnica de colores tierra con detalles azul profundo y ocre; más adelante usa vestimenta egipcia sobria.\n' +
'Estética unificada: ilustración 2D cinematográfica dibujada a mano, tinta oscura expresiva, sombreado tipo cel animation, textura sutil de papel, paleta azul noche, oro envejecido y tierras, anatomía coherente, sin aspecto 3D ni fotorrealista.\n' +
'Las imágenes deben ser verticales 9:16, con punto focal claro, sin texto, letras, subtítulos ni marcas de agua. Cada imagen debe ser una ilustración NUEVA, completa y autónoma, no un collage ni una secuencia de paneles. Evita repetir composición, acción o momento. Alterna objetos, arquitectura, paisajes, acciones humanas y símbolos narrativos.';

async function requestScene(index) {
  const chapter = chapters[index];
  const prompt = baseRules + '\n\nGenera ÚNICAMENTE un objeto JSON válido para la escena ' + (index + 1) + ' de 6.\n' +
    'Contenido bíblico de esta escena: ' + chapter.story + '\n' +
    'El episodio completo tiene seis escenas cronológicas; céntrate solamente en este tramo y no adelantes acontecimientos de escenas posteriores.\n' +
    'La narración de esta escena debe tener entre 75 y 100 palabras, ser natural y completa, con transiciones narrativas y sin repetir literalmente la descripción visual.\n' +
    'Devuelve exactamente esta estructura:\n' +
    '{"narration":"narración de voz en off de esta escena","eyebrow":"' + chapter.eyebrow + '","title":"' + chapter.title + '","sub":"' + chapter.sub + '","shots":[{"visual":"descripción visual concreta, breve y de una sola oración"},{"visual":"..."}]}\n' +
    'Requisitos obligatorios: EXACTAMENTE 7 elementos en shots. Cada visual debe ser una sola oración clara y concreta, describir una imagen distinta y representar un momento de esta escena en orden cronológico. No cuentes palabras ni agregues explicaciones fuera del JSON. No hagas variaciones de zoom ni repitas una imagen con cambios menores. Mantén la apariencia y edad de José coherentes con el momento de la historia. No agregues campos adicionales.';

  let lastError = '';
  for (let generationAttempt = 1; generationAttempt <= 5; generationAttempt++) {
    let response;
    for (let apiAttempt = 1; apiAttempt <= 3; apiAttempt++) {
      try {
        response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method:'POST',
          headers:{
            'Content-Type':'application/json',
            'Authorization':'Bearer ' + apiKey,
            'HTTP-Referer':'https://github.com/checholuna9-cmd/Video-matuzalem',
            'X-Title':'Documentales bíblicos'
          },
          body:JSON.stringify({
            model:models[(apiAttempt - 1) % models.length],
            messages:[{role:'user',content:prompt + (lastError ? '\nCorrige este error de validación y devuelve el objeto completo: ' + lastError : '')}],
            temperature:0.25,
            max_tokens:5000,
            response_format:{type:'json_object'}
          }),
          signal:AbortSignal.timeout(480000)
        });
      } catch (error) {
        lastError = error.message;
        if (apiAttempt === 3) throw new Error('No se pudo conectar con OpenRouter en la escena ' + (index + 1) + ': ' + lastError);
        console.warn('Conexión OpenRouter: reintento ' + apiAttempt + '/3 para escena ' + (index + 1) + '.');
        await new Promise(resolve => setTimeout(resolve,3000 * Math.pow(2,apiAttempt - 1)));
        continue;
      }
      if (response.ok) break;
      const body = await response.text();
      lastError = 'HTTP ' + response.status + ': ' + body.slice(0,700);
      if (![408,425,429,500,502,503,504].includes(response.status) || apiAttempt === 3) {
        throw new Error('OpenRouter falló en escena ' + (index + 1) + ': ' + lastError);
      }
      console.warn('OpenRouter HTTP ' + response.status + ' con modelo ' + models[(apiAttempt - 1) % models.length] + '; probando otro modelo gratuito.');
      await new Promise(resolve => setTimeout(resolve,Math.min(4000 * Math.pow(2,apiAttempt - 1),20000)));
    }

    try {
      const payload = await response.json();
      if (payload.error) throw new Error(payload.error.message || JSON.stringify(payload.error));
      const choice = payload.choices && payload.choices[0];
      if (!choice) throw new Error('OpenRouter no devolvió choices.');
      if (choice.finish_reason === 'length') throw new Error('La respuesta alcanzó el límite de tokens y quedó truncada.');
      let raw = choice.message && choice.message.content;
      if (Array.isArray(raw)) raw = raw.map(part => part.text || '').join('');
      if (typeof raw !== 'string' || !raw.trim()) throw new Error('OpenRouter devolvió contenido vacío.');
      const candidate = JSON.parse(raw.trim());
      if (!Array.isArray(candidate.shots) || candidate.shots.length !== 7) throw new Error('La escena debe contener exactamente 7 imágenes.');
      const words = candidate.shots.map(shot => String(shot.visual || '').trim().split(/\s+/).filter(Boolean).length);
      if (words.some(count => count < 8 || count > 55)) throw new Error('Cada descripción visual debe ser concreta y tener entre 8 y 55 palabras.');
      const visuals = candidate.shots.map(shot => String(shot.visual).toLowerCase().replace(/\s+/g,' ').trim());
      if (new Set(visuals).size !== 7) throw new Error('Hay imágenes repetidas dentro de la escena.');
      if (typeof candidate.narration !== 'string' || candidate.narration.trim().split(/\s+/).length < 65) throw new Error('La narración de la escena es demasiado breve; se requieren al menos 65 palabras.');
      if (/\b(vos|tenés|podés|mirá|sabés|decime|querés|vení|andá)\b/i.test(candidate.narration)) throw new Error('La narración contiene voseo; se requiere español neutro.');
      if (String(candidate.eyebrow || '').trim() !== chapter.eyebrow || String(candidate.title || '').trim() !== chapter.title || String(candidate.sub || '').trim() !== chapter.sub) {
        throw new Error('Los rótulos de la escena no coinciden con la estructura establecida.');
      }
      console.log('Escena ' + (index + 1) + '/6 validada con modelo gratuito ' + models[(apiAttempt - 1) % models.length] + ': 7 imágenes y narración de ' + candidate.narration.trim().split(/\s+/).length + ' palabras.');
      return candidate;
    } catch (error) {
      lastError = error.message;
      console.warn('Escena ' + (index + 1) + ', generación ' + generationAttempt + '/5 inválida: ' + lastError);
      if (generationAttempt === 5) throw new Error('No se pudo generar una escena válida (' + (index + 1) + '/6): ' + lastError);
    }
  }
  throw new Error('No se pudo completar la escena ' + (index + 1) + '.');
}

await mkdir('output',{recursive:true});
await mkdir('src',{recursive:true});
const progressPath = 'output/progreso-generacion.json';
let completedScenes = [];
try {
  const saved = JSON.parse(await readFile(progressPath, 'utf8'));
  if (saved.topic === topic && Array.isArray(saved.scenes)) {
    completedScenes = saved.scenes.slice(0, chapters.length).filter(scene => Array.isArray(scene.shots) && scene.shots.length === 7 && typeof scene.narration === 'string');
    console.log('Checkpoint recuperado: ' + completedScenes.length + ' de 6 escenas completas.');
  } else {
    console.log('El checkpoint pertenece a otro tema; se inicia un episodio nuevo.');
  }
} catch {
  console.log('No hay checkpoint previo; se inicia la generación.');
}

for (let i = completedScenes.length; i < chapters.length; i++) {
  console.log('Generando escena ' + (i + 1) + ' de 6: ' + chapters[i].title);
  const generated = await requestScene(i);
  completedScenes.push(generated);
  await writeFile(progressPath,JSON.stringify({topic:topic,completedScenes:i + 1,totalScenes:6,scenes:completedScenes},null,2) + '\n');
}

const allVisuals = completedScenes.flatMap(scene => scene.shots.map(shot => String(shot.visual).trim()));
const normalizedVisuals = allVisuals.map(visual => visual.toLowerCase().replace(/\s+/g,' ').trim());
if (allVisuals.length !== 42) throw new Error('La generación terminó sin producir exactamente 42 imágenes.');
if (new Set(normalizedVisuals).size !== 42) throw new Error('Se detectaron imágenes repetidas entre escenas; se detiene el flujo antes de generar imágenes.');
const narration = completedScenes.map(scene => scene.narration.trim()).join('\n\n');
if (narration.split(/\s+/).length < 390) throw new Error('La narración completa quedó demasiado breve (mínimo 390 palabras).');
if (/\b(vos|tenés|podés|mirá|sabés|decime|querés|vení|andá)\b/i.test(narration)) throw new Error('La narración completa contiene voseo.');

const scenes = completedScenes.map((scene,i)=>({
  ...fixed[i],
  order:i+1,
  eyebrow:scene.eyebrow,
  title:scene.title,
  sub:scene.sub,
  shots:scene.shots.map((shot,j)=>({order:i*7+j+1,visual:String(shot.visual).trim().slice(0,900)}))
}));

await writeFile('src/generated-scenes.ts','export const scenes = ' + JSON.stringify(scenes,null,2) + ' as const;\n');
await writeFile('output/guion-gemini.txt','TEMA: ' + topic + '\n\n' + narration + '\n');
await writeFile('output/narracion.txt',narration + '\n');
console.log('Episodio completo validado: 6 escenas, 42 imágenes únicas y narración neutra de ' + narration.split(/\s+/).length + ' palabras.');