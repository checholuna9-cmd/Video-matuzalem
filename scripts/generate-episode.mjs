import {freeTextModel,recordProviderEvent} from './provider-manager.mjs';
import {mkdir, readFile, writeFile} from 'node:fs/promises';

const apiKey = process.env.OPENROUTER_API_KEY;
const freeLlmBaseUrl = (process.env.FREELLMAPI_BASE_URL || '').replace(/\/+$/, '');
const freeLlmApiKey = process.env.FREELLMAPI_API_KEY;
const freeLlmModel = process.env.FREELLMAPI_MODEL || 'auto:cheap';
const freeLlmFreeOnlyConfirmed = process.env.FREELLMAPI_FREE_ONLY_CONFIRMED === 'true';
const useFreeLlmApi = Boolean(freeLlmBaseUrl && freeLlmApiKey && freeLlmFreeOnlyConfirmed);
const topic = process.env.VIDEO_TOPIC || 'Los gigantes antes del diluvio: qué dice realmente Génesis 6';
// The gateway is opt-in and used only after the operator confirms its fallback chain contains free-tier models only.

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

const pilotTopic='Los gigantes antes del diluvio: qué dice realmente Génesis 6';
const isPilotPreset=topic===pilotTopic;
if (!apiKey && !useFreeLlmApi && !isPilotPreset) throw new Error('Configura OpenRouter o activa FreeLLMAPI con URL, clave y confirmación free-only.');
const pilotPreset=[
 {narration:'Antes del diluvio, Génesis describe una humanidad que crece y se extiende por la tierra, pero también un mundo marcado por la violencia. En medio de ese relato aparece una referencia enigmática: los Nefilim.',eyebrow:chapters[0].eyebrow,title:chapters[0].title,sub:chapters[0].sub,shots:[
  {visual:'Un paisaje antiguo al amanecer, pequeñas figuras humanas dispersas bajo un cielo inmenso; una sombra de tormenta cubre lentamente el horizonte.'},
  {visual:'Manos humanas tallan una piedra con herramientas sencillas sobre tierra agrietada, composición minimalista y luz lateral dramática.'},
  {visual:'Una ciudad antigua vista desde lejos, humo tenue y siluetas pequeñas bajo nubes densas, sin edificios monumentales.'}
 ]},
 {narration:'El capítulo seis menciona a los hijos de Dios y a las hijas de los hombres, y relata que tomaron mujeres. Pero el pasaje es breve y no explica todos los detalles ni identifica sin discusión a sus protagonistas.',eyebrow:chapters[1].eyebrow,title:chapters[1].title,sub:chapters[1].sub,shots:[
  {visual:'Dos grupos humanos separados por un valle, siluetas en contraluz y composición simétrica que sugiere el encuentro descrito.'},
  {visual:'Un rollo de pergamino abierto sobre una mesa de piedra, una mano señala el pasaje de Génesis seis, sin letras legibles.'},
  {visual:'Dos siluetas humanas cruzan un umbral de luz, representación simbólica y sobria, sin alas ni rasgos sobrenaturales explícitos.'}
 ]},
 {narration:'Génesis los llama Nefilim y los relaciona con héroes de la antigüedad, hombres de renombre. Algunas traducciones dicen gigantes, pero el texto no describe su aspecto ni su estatura. No debemos completar con imaginación lo que deja sin explicar.',eyebrow:chapters[2].eyebrow,title:chapters[2].title,sub:chapters[2].sub,shots:[
  {visual:'Una silueta humana de escala imponente aparece al fondo de un valle junto a personas pequeñas, como interpretación visual prudente.'},
  {visual:'Guerreros antiguos a contraluz con armas sencillas y proporciones humanas, sin fantasía, monstruos ni armaduras exageradas.'},
  {visual:'Una sombra alargada cruza una piedra antigua junto a un pergamino sin letras legibles, símbolo visual del término Nefilim.'}
 ]},
 {narration:'A lo largo de la historia surgieron tres lecturas: seres celestiales, descendientes de Set o gobernantes poderosos. Cada una intenta explicar un texto difícil. Existen argumentos distintos, pero ninguna debe presentarse como certeza indiscutible.',eyebrow:chapters[3].eyebrow,title:chapters[3].title,sub:chapters[3].sub,shots:[
  {visual:'Tres caminos se separan en un desierto; cada uno conduce a una silueta simbólica distinta, bajo una luz tenue.'},
  {visual:'Un árbol genealógico sencillo dibujado con tinta sobre pergamino, ramas divergentes y ningún nombre ni letra visible.'},
  {visual:'Un gobernante antiguo observa a su comunidad desde una plataforma de piedra, encuadre bajo, solemne y minimalista.'}
 ]},
 {narration:'Mucho después, Números cuenta que los espías mencionaron a los Nefilim al describir Canaán. Era parte de su informe, marcado por el temor y la impresión que les causó aquella tierra. Debe leerse en ese contexto, no como prueba concluyente.',eyebrow:chapters[4].eyebrow,title:chapters[4].title,sub:chapters[4].sub,shots:[
  {visual:'Exploradores antiguos contemplan una tierra fértil desde una colina, pequeñas siluetas frente a un paisaje amplio.'},
  {visual:'Un racimo abundante de uvas cuelga de una rama entre las manos de viajeros, con colinas de Canaán al fondo.'},
  {visual:'Una sombra gigantesca se proyecta sobre una pared rocosa mientras los exploradores se miran inquietos, representación de su informe.'}
 ]},
 {narration:'El énfasis de Génesis no está en alimentar leyendas, sino en denunciar la maldad y corrupción humana antes del diluvio. El relato señala sus consecuencias. El misterio permanece, pero el mensaje central del capítulo es claro.',eyebrow:chapters[5].eyebrow,title:chapters[5].title,sub:chapters[5].sub,shots:[
  {visual:'Lluvia intensa cae sobre un valle antiguo; pequeñas figuras buscan refugio bajo un cielo oscuro, sin destrucción explícita.'},
  {visual:'Un rollo bíblico se cierra sobre una mesa de piedra, iluminado por una luz cálida y un fondo azul profundo.'},
  {visual:'Una franja de luz atraviesa nubes oscuras sobre una tierra silenciosa después de la tormenta, plano amplio y sobrio.'}
 ]}
];

const baseRules = 'Eres guionista de microdocumentales bíblicos en español neutro internacional. El tema del episodio es: "' + topic + '".\n' +
'Idioma obligatorio: español neutro internacional, sin voseo ni modismos rioplatenses. No uses "vos", "tenés", "podés", "mirá", "sabés", "decime", "querés", "vení" ni conjugaciones voseantes. Tono documental, claro, sobrio y cinematográfico.\n' +
'Precisión bíblica: no inventes citas, versículos, cifras ni detalles históricos. Distingue lo que narra Génesis de las interpretaciones. No presentes especulaciones como hechos.\n' +
'Contexto visual: mundo del antiguo Cercano Oriente anterior al diluvio. Vestimenta sencilla de época, arquitectura y paisajes sobrios. No introducir a José, Egipto faraónico ni elementos de épocas posteriores. Los Nefilim deben representarse con prudencia, sin convertir interpretaciones discutidas en hechos visuales.\n' +
'Estética unificada: ilustración 2D cinematográfica dibujada a mano, tinta oscura expresiva, sombreado tipo cel animation, textura sutil de papel, paleta azul noche, oro envejecido y tierras, anatomía coherente, sin aspecto 3D ni fotorrealista.\n' +
'Las imágenes deben ser verticales 9:16, con punto focal claro, sin texto, letras, subtítulos ni marcas de agua. Cada imagen debe ser una ilustración NUEVA, completa y autónoma, no un collage ni una secuencia de paneles. Evita repetir composición, acción o momento. Alterna objetos, arquitectura, paisajes, acciones humanas y símbolos narrativos.';

async function requestScene(index) {
  const chapter = chapters[index];
  if(isPilotPreset){
    const candidate=pilotPreset[index];
    await recordProviderEvent('script',{provider:'guion editorial verificado',status:'healthy',scene:index+1});
    console.log('Escena '+(index+1)+'/6 preparada desde el guion editorial del piloto: 3 imágenes y '+candidate.narration.trim().split(/\s+/).length+' palabras.');
    return candidate;
  }
  const prompt = baseRules + '\n\nGenera ÚNICAMENTE un objeto JSON válido para la escena ' + (index + 1) + ' de 6.\n' +
    'Contenido bíblico de esta escena: ' + chapter.story + '\n' +
    'El episodio completo tiene seis escenas cronológicas; céntrate solamente en este tramo y no adelantes acontecimientos de escenas posteriores.\n' +
    'La narración de esta escena debe tener entre 28 y 35 palabras, ser natural y completa, con transiciones narrativas y sin repetir literalmente la descripción visual.\n' +
    'Devuelve exactamente esta estructura:\n' +
    '{"narration":"narración de voz en off de esta escena","eyebrow":"' + chapter.eyebrow + '","title":"' + chapter.title + '","sub":"' + chapter.sub + '","shots":[{"visual":"descripción visual concreta, breve y de una sola oración"},{"visual":"..."}]}\n' +
    'Requisitos obligatorios: EXACTAMENTE 3 elementos en shots. Cada visual debe ser una sola oración clara y concreta, describir una imagen distinta y representar un momento de esta escena en orden cronológico. No cuentes palabras ni agregues explicaciones fuera del JSON. No hagas variaciones de zoom ni repitas una imagen con cambios menores. Mantén continuidad de época, vestuario, anatomía y composición entre planos, sin introducir personajes de otras historias. No agregues campos adicionales.';

  let lastError = '';
  for (let generationAttempt = 1; generationAttempt <= 2; generationAttempt++) {
    let response;
    let selectedModel = freeTextModel(generationAttempt);

    // Try the optional FreeLLMAPI gateway first; on failure, use OpenRouter.
    if (useFreeLlmApi) {
      selectedModel = freeLlmModel;
      try {
        response = await fetch(freeLlmBaseUrl + '/chat/completions', {
          method:'POST',
          headers:{'Content-Type':'application/json','Authorization':'Bearer ' + freeLlmApiKey},
          body:JSON.stringify({model:freeLlmModel,messages:[{role:'user',content:prompt + (lastError ? '\nCorrige este error de validación y devuelve el objeto completo: ' + lastError : '')}],temperature:0.25,max_tokens:5000}),
          signal:AbortSignal.timeout(60000)
        });
        if (response.ok) {
          const routedVia = response.headers.get('x-routed-via');
          await recordProviderEvent('script',{provider:'FreeLLMAPI' + (routedVia ? '/' + routedVia : ''),status:'healthy',scene:index+1});
          console.log('FreeLLMAPI respondió para la escena ' + (index + 1) + (routedVia ? ' vía ' + routedVia : '') + '.');
        } else {
          const body = await response.text();
          lastError = 'FreeLLMAPI HTTP ' + response.status + ': ' + body.slice(0,500);
          await recordProviderEvent('script',{provider:'FreeLLMAPI',status:'failed',scene:index+1,error:lastError});
          console.warn(lastError + '; se probará OpenRouter.');
          lastError = '';
          response = null;
        }
      } catch (error) {
        lastError = error.message;
        await recordProviderEvent('script',{provider:'FreeLLMAPI',status:'failed',scene:index+1,error:lastError.slice(0,500)});
        console.warn('FreeLLMAPI no está disponible: ' + lastError + '. Se probará OpenRouter.');
        lastError = '';
        response = null;
      }
    }

    if (!response || !response.ok) {
      if (!apiKey) throw new Error('FreeLLMAPI falló y no hay OPENROUTER_API_KEY configurada para el respaldo: ' + lastError);
      for (let apiAttempt = 1; apiAttempt <= 3; apiAttempt++) {
        selectedModel = freeTextModel(generationAttempt + apiAttempt - 1);
        try {
          response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method:'POST',
            headers:{'Content-Type':'application/json','Authorization':'Bearer ' + apiKey,'HTTP-Referer':'https://github.com/checholuna9-cmd/Video-matuzalem','X-Title':'Documentales bíblicos'},
            body:JSON.stringify({model:selectedModel,messages:[{role:'user',content:prompt + (lastError ? '\nCorrige este error de validación y devuelve el objeto completo: ' + lastError : '')}],temperature:0.25,max_tokens:5000}),
            signal:AbortSignal.timeout(60000)
          });
        } catch (error) {
          lastError = error.message;
          if (apiAttempt === 3) { response = null; break; }
          console.warn('Conexión OpenRouter: reintento ' + apiAttempt + '/3 para escena ' + (index + 1) + '.');
          await new Promise(resolve => setTimeout(resolve,3000 * Math.pow(2,apiAttempt - 1)));
          continue;
        }
        if (response.ok) break;
        const body = await response.text();
        lastError = 'HTTP ' + response.status + ': ' + body.slice(0,700);
        if (![408,425,429,500,502,503,504].includes(response.status) || apiAttempt === 3) throw new Error('OpenRouter falló en escena ' + (index + 1) + ': ' + lastError);
        console.warn('OpenRouter HTTP ' + response.status + ' con modelo ' + selectedModel + '; probando otro modelo gratuito.');
        const retryDelay=response.status===429?30000*apiAttempt:Math.min(4000*Math.pow(2,apiAttempt-1),20000);
        await new Promise(resolve=>setTimeout(resolve,retryDelay));
      }
    }

    if (!response || !response.ok) {
      if (generationAttempt === 2) throw new Error('No se pudo conectar con OpenRouter en la escena ' + (index + 1) + ': ' + lastError);
      continue;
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
      await recordProviderEvent('script',{provider:selectedModel,status:'healthy',scene:index+1});
      console.log('Escena ' + (index + 1) + '/6 validada con modelo gratuito ' + selectedModel + ': 3 imágenes y narración de ' + candidate.narration.trim().split(/\s+/).length + ' palabras.');
      return candidate;
    } catch (error) {
      lastError = error.message;
      console.warn('Escena ' + (index + 1) + ', generación ' + generationAttempt + '/5 inválida: ' + lastError);
      if (generationAttempt === 2) throw new Error('No se pudo generar una escena válida (' + (index + 1) + '/6): ' + lastError);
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
    if (isPilotPreset && completedScenes.map(scene => scene.narration).join(' ').trim().split(/\s+/).filter(Boolean).length < 185) {
      console.log('El checkpoint del piloto tiene una narración demasiado breve; se regenerará el guion ampliado y se conservarán las ilustraciones ya creadas.');
      completedScenes = [];
    }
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