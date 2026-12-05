import {mkdir, writeFile} from 'node:fs/promises';

const apiKey = process.env.GEMINI_API_KEY;
const topic = process.env.VIDEO_TOPIC || 'Matusalén y la longevidad antes del diluvio';
if (!apiKey) throw new Error('Falta el secreto GEMINI_API_KEY en GitHub Actions.');

const fixed = [
  {start:0,duration:210,accent:'#e9bd72'},
  {start:210,duration:240,accent:'#e8c78d'},
  {start:450,duration:270,accent:'#e9bd72'},
  {start:720,duration:390,accent:'#9bc8d2'},
  {start:1110,duration:360,accent:'#9bc8d2'},
  {start:1470,duration:330,accent:'#edc77d'}
];

const prompt = `Eres guionista de microdocumentales bíblicos en español latino. Prepara un episodio vertical de exactamente 60 segundos sobre: "${topic}".
Devuelve ÚNICAMENTE un objeto JSON válido con esta estructura:
{
  "narration": "guion completo de voz en off en español latino, entre 115 y 135 palabras, tono documental cinematográfico, claro y cauteloso con los datos",
  "scenes": [
    {"eyebrow":"rótulo breve en mayúsculas","title":"título de 2 a 5 palabras","sub":"subtítulo breve","visualPrompt":"cinematic image description in English for this exact narrated scene, no text"}
  ]
}
Debe haber exactamente 6 escenas. La primera presenta el misterio; la segunda ubica la época/contexto; la tercera aporta el dato bíblico principal; la cuarta plantea la pregunta o explicación; la quinta desarrolla el desenlace/contexto; la sexta cierra con una pregunta memorable.
No inventes citas, versículos ni hechos históricos. Distingue explícitamente texto bíblico, hipótesis e interpretaciones. Evita afirmar como científicas las explicaciones religiosas o especulativas. Cada texto debe ser conciso y apto para pantalla móvil. Cada visualPrompt debe ilustrar literalmente la narración de esa escena. Las seis imágenes deben ser diferentes entre sí, con sujetos, lugares, acciones y encuadres distintos. Escribe los visualPrompt en inglés, con estilo de fotograma de documental histórico bíblico de gran presupuesto, realismo cinematográfico, formato vertical 9:16, luz natural dramática y mucho detalle. No incluir texto, letras, subtítulos ni logos en la imagen.`;

const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`, {
  method: 'POST',
  headers: {'Content-Type':'application/json'},
  body: JSON.stringify({
    contents: [{role:'user',parts:[{text:prompt}]}],
    generationConfig: {temperature:0.65,responseMimeType:'application/json'}
  })
});
if (!response.ok) {
  const detail = await response.text();
  throw new Error(`Gemini API respondió HTTP ${response.status}: ${detail}`);
}
const payload = await response.json();
const raw = payload.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('').trim();
if (!raw) throw new Error('Gemini no devolvió contenido.');
const clean = raw.replace(/^\`\`\`(?:json)?\s*/i,'').replace(/\s*\`\`\`$/,'');
const data = JSON.parse(clean);
if (!Array.isArray(data.scenes) || data.scenes.length !== 6) throw new Error('Gemini debe devolver exactamente 6 escenas.');
if (typeof data.narration !== 'string' || data.narration.trim().split(/\s+/).length < 90) throw new Error('El guion de narración está vacío o es demasiado corto.');

const scenes = data.scenes.map((scene,i)=>({
  ...fixed[i],
  order:i+1,
  eyebrow:String(scene.eyebrow||'').slice(0,70).toUpperCase(),
  title:String(scene.title||'').slice(0,38),
  sub:String(scene.sub||'').slice(0,115),
  visualPrompt:String(scene.visualPrompt||'').slice(0,1800)
}));
if (scenes.some(s=>!s.eyebrow || !s.title || !s.sub || !s.visualPrompt || s.visualPrompt.length<30)) throw new Error('Una escena contiene campos vacíos.');

await mkdir('output',{recursive:true});
await writeFile('src/generated-scenes.ts', `export const scenes = ${JSON.stringify(scenes,null,2)} as const;\n`);
await writeFile('output/scene-prompts.json', JSON.stringify({topic,scenes:scenes.map(({order,visualPrompt})=>({order,visualPrompt}))},null,2));
await writeFile('output/guion-gemini.txt', `TEMA: ${topic}\n\n${data.narration.trim()}\n`);
await writeFile('output/narracion.txt', data.narration.trim() + '\n');
console.log('Guion y seis escenas creados por Gemini.');
