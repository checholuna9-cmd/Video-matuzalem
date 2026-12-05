import {freeTextModel,recordProviderEvent} from './provider-manager.mjs';
import {mkdir, readFile, writeFile} from 'node:fs/promises';

const apiKey = process.env.OPENROUTER_API_KEY;
const topic = process.env.VIDEO_TOPIC || 'Los gigantes antes del diluvio: qué dice realmente Génesis 6';
// Free-only automatic routing; no paid model is ever selected.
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
  {eyebrow:'UN MUNDO ANTES DEL DILUVIO',title:'Una época inquietante',sub:'Génesis describe días de gran corrupción',story:'Abre con una pregunta intrigante sobre los gigantes mencionados antes del diluvio. Sitúa al espectador en el mundo descrito en Génesis 6, sin inventar detalles ni presentar leyendas como hechos.'},
  {eyebrow:'EL PASAJE CLAVE',title:'Los hijos de Dios',sub:'Un texto breve que ha generado debate',story:'Explica con cuidado Génesis 6:1-2: los hijos de Dios vieron a las hijas de los hombres y tomaron mujeres. Aclara que el pasaje no define todos los detalles.'},
  {eyebrow:'LOS NEFILIM',title:'¿Quiénes eran los gigantes?',sub:'La Biblia los menciona, pero no resuelve todo',story:'Presenta Génesis 6:4 y el término Nefilim, asociado en algunas traducciones con gigantes. Distingue lo que el texto afirma de las interpretaciones sobre su identidad y origen.'},
  {eyebrow:'TRES INTERPRETACIONES',title:'¿Ángeles, linajes o poderosos?',sub:'Existen distintas lecturas del pasaje',story:'Resume de forma equilibrada tres interpretaciones conocidas: seres celestiales, descendientes de Set y gobernantes o guerreros poderosos. No declares ninguna como certeza bíblica indiscutible.'},
  {eyebrow:'UNA SEGUNDA MENCIÓN',title:'El informe de los espías',sub:'Números vuelve a mencionar a los Nefilim',story:'Menciona Números 13:33: los espías dicen haber visto Nefilim en Canaán. Explica que es parte de su informe y que su lenguaje debe leerse en contexto, sin usarlo como prueba concluyente.'},
  {eyebrow:'LO QUE PODEMOS AFIRMAR',title:'El mensaje del relato',sub:'El énfasis bíblico está en la corrupción humana',story:'Cierra recordando que Génesis 6 centra su atención en la maldad y corrupción de la humanidad antes del diluvio. Separa el misterio de los Nefilim del mensaje explícito del pasaje.'}
];

const baseRules = 'Eres guionista de microdocumentales bíblicos en español neutro internacional. El tema del episodio es: "' + topic + '".\n' +
'Idioma obligatorio: español neutro internacional, sin voseo ni modismos rioplatenses. No uses "vos", "tenés", "podés", "mirá", "sabés", "decime", "querés", "vení" ni conjugaciones voseantes. Tono documental, claro, sobrio y cinematográfico.\n' +
'Precisión bíblica: no inventes citas, versículos, cifras ni detalles históricos. Distingue lo que narra Génesis de las interpretaciones. No presentes especulaciones como hechos.\n' +
'Contexto visual: mundo del antiguo Cercano Oriente anterior al diluvio. Vestimenta sencilla de época, arquitectura y paisajes sobrios. No introducir a José, Egipto faraónico ni elementos de épocas posteriores. Los Nefilim deben representarse con prudencia, sin convertir interpretaciones discutidas en hechos visuales.\n' +
'Estética unificada: ilustración 2D cinematográfica dibujada a mano, tinta oscura expresiva, sombreado tipo cel animation, textura sutil de papel, paleta azul noche, oro envejecido y tierras, anatomía coherente, sin aspecto 3D ni fotorrealista.\n' +
'Las imágenes deben ser verticales 9:16, con punto focal claro, sin texto, letras, subtítulos ni marcas de agua. Cada imagen debe ser una ilustración NUEVA, completa y autónoma, no un collage ni una secuencia de paneles. Evita repetir composición, acción o momento. Alterna objetos, arquitectura, paisajes, acciones humanas y símbolos narrativos.';

async function requestScene(index) {
  const chapter = chapters[index];
  const prompt = baseRules + '\n\nGenera ÚNICAMENTE un objeto JSON válido para la escena ' + (index + 1) + ' de 6.\n' +
    'Contenido bíblico de esta escena: ' + chapter.story + '\n' +
    'El episodio completo tiene seis escenas cronológicas; céntrate solamente en este tramo y no adelantes acontecimientos de escenas posteriores.\n' +
    'La narración de esta escena debe tener entre 28 y 35 palabras, ser natural y completa, con transiciones narrativas y sin repetir literalmente la descripción visual.\n' +
    'Devuelve exactamente esta estructura:\n' +
    '{"narration":"narración de voz en off de esta escena","eyebrow":"' + chapter.eyebrow + '","title":"' + chapter.title + '","sub":"' + chapter.sub + '","shots":[{"visual":"descripción visual concreta, breve y de una sola oración"},{"visual":"..."}]}\n' +
    'Requisitos obligatorios: EXACTAMENTE 3 elementos en shots. Cada visual debe ser una sola oración clara y concreta, describir una imagen distinta y representar un momento de esta escena en orden cronológico. No cuentes palabras ni agregues explicaciones fuera del JSON. No hagas variaciones de zoom ni repitas una imagen con cambios menores. Mantén la apariencia y edad de José coherentes con el momento de la historia. No agregues campos adicionales.';

  let lastError = '';
  for (let generationAttempt = 1; generationAttempt <= 2; generationAttempt++) {
    let response;
    for (let apiAttempt = 1; apiAttempt <= 2; apiAttempt++) {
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
            model:freeTextModel(generationAttempt + apiAttempt - 1),
            messages:[{role:'user',content:prompt + (lastError ? '\nCorrige este error de validación y devuelve el objeto completo: ' + lastError : '')}],
            temperature:0.25,
            max_tokens:5000,
          }),
          signal:AbortSignal.timeout(60000)
        });
      } catch (error) {
        lastError = error.message;
        if (apiAttempt === 2) throw new Error('No se pudo conectar con OpenRouter en la escena ' + (index + 1) + ': ' + lastError);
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
      console.warn('OpenRouter HTTP ' + response.status + ' con modelo ' + freeTextModel(generationAttempt + apiAttempt - 1) + '; probando otro modelo gratuito.');
      const retryDelay=response.status===429?30000*apiAttempt:Math.min(4000*Math.pow(2,apiAttempt-1),20000);
      await new Promise(resolve=>setTimeout(resolve,retryDelay));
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
      if (!Array.isArray(candidate.shots) || candidate.shots.length !== 3) throw new Error('La escena debe contener exactamente 3 imágenes.');
      const words = candidate.shots.map(shot => String(shot.visual || '').trim().split(/\s+/).filter(Boolean).length);
      if (words.some(count => count < 8 || count > 55)) throw new Error('Cada descripción visual debe ser concreta y tener entre 8 y 55 palabras.');
      const visuals = candidate.shots.map(shot => String(shot.visual).toLowerCase().replace(/\s+/g,' ').trim());
      if (new Set(visuals).size !== 3) throw new Error('Hay imágenes repetidas dentro de la escena.');
      if (typeof candidate.narration !== 'string' || candidate.narration.trim().split(/\s+/).length < 25 || candidate.narration.trim().split(/\s+/).length > 42) throw new Error('La narración de la escena debe tener entre 25 y 42 palabras.');
      if (/\b(vos|tenés|podés|mirá|sabés|decime|querés|vení|andá)\b/i.test(candidate.narration)) throw new Error('La narración contiene voseo; se requiere español neutro.');
      if (String(candidate.eyebrow || '').trim() !== chapter.eyebrow || String(candidate.title || '').trim() !== chapter.title || String(candidate.sub || '').trim() !== chapter.sub) {
        throw new Error('Los rótulos de la escena no coinciden con la estructura establecida.');
      }
      await recordProviderEvent('script',{provider:freeTextModel(apiAttempt),status:'healthy',scene:index+1});
      console.log('Escena ' + (index + 1) + '/6 validada con modelo gratuito ' + freeTextModel(apiAttempt) + ': 3 imágenes y narración de ' + candidate.narration.trim().split(/\s+/).length + ' palabras.');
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
    completedScenes = saved.scenes.slice(0, chapters.length).filter(scene => Array.isArray(scene.shots) && scene.shots.length === 3 && typeof scene.narration === 'string');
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
if (allVisuals.length !== 18) throw new Error('La generación terminó sin producir exactamente 18 imágenes.');
if (new Set(normalizedVisuals).size !== 18) throw new Error('Se detectaron imágenes repetidas entre escenas; se detiene el flujo antes de generar imágenes.');
const narration = completedScenes.map(scene => scene.narration.trim()).join('\n\n');
if (narration.split(/\s+/).length < 165 || narration.split(/\s+/).length > 230) throw new Error('La narración debe quedar entre 165 y 230 palabras para aproximarse a 90 segundos.');
if (/\b(vos|tenés|podés|mirá|sabés|decime|querés|vení|andá)\b/i.test(narration)) throw new Error('La narración completa contiene voseo.');

const scenes = completedScenes.map((scene,i)=>({
  ...fixed[i],
  order:i+1,
  eyebrow:scene.eyebrow,
  title:scene.title,
  sub:scene.sub,
  shots:scene.shots.map((shot,j)=>({order:i*3+j+1,visual:String(shot.visual).trim().slice(0,900)}))
}));

await writeFile('src/generated-scenes.ts','export const scenes = ' + JSON.stringify(scenes,null,2) + ' as const;\n');
await writeFile('output/guion-gemini.txt','TEMA: ' + topic + '\n\n' + narration + '\n');
await writeFile('output/narracion.txt',narration + '\n');
console.log('Episodio completo validado: 6 escenas, 18 imágenes únicas y narración neutra de ' + narration.split(/\s+/).length + ' palabras.');