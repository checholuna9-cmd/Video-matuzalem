import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';

const run = promisify(execFile);
const token = process.env.REPLICATE_API_TOKEN;
if (!token) throw new Error('Falta el secreto REPLICATE_API_TOKEN en GitHub Actions.');
const sourcePath = process.env.SAUL_REFERENCE_IMAGE || 'episodes/pitonisa-endor/referencias/saul-montana.png';
const outDir = 'output/replicate-video-test';
await mkdir(outDir, {recursive:true});
const source = await readFile(sourcePath).catch(() => {
  throw new Error('No se encontró la imagen de referencia de Saúl en ' + sourcePath + '. Súbela allí antes de ejecutar la prueba.');
});
if (source.length < 10000) throw new Error('La imagen de referencia parece inválida.');
const jpegPath = outDir + '/saul-reference.jpg';
await run('ffmpeg', ['-y','-i',sourcePath,'-vf','scale=512:912:force_original_aspect_ratio=decrease,pad=512:912:(ow-iw)/2:(oh-ih)/2','-frames:v','1','-q:v','8',jpegPath]);
const jpeg = await readFile(jpegPath);
if (jpeg.length > 256 * 1024) throw new Error('La imagen comprimida supera 256 KB; se detiene para no subir un archivo grande.');
const imageData = 'data:image/jpeg;base64,' + jpeg.toString('base64');
const base = 'https://api.replicate.com/v1';
const headers = {Authorization:'Bearer ' + token, 'Content-Type':'application/json'};
const modelResponse = await fetch(base + '/models/minimax/video-01', {headers, signal:AbortSignal.timeout(60000)});
const modelText = await modelResponse.text();
if (!modelResponse.ok) throw new Error('No se pudo consultar el modelo MiniMax: HTTP ' + modelResponse.status + ' ' + modelText.slice(0,1000));
const model = JSON.parse(modelText);
const schema = model.latest_version?.openapi_schema?.components?.schemas?.Input?.properties || {};
const imageKey = ['first_frame_image','image','image_url'].find(k => schema[k]);
if (!imageKey) throw new Error('No se pudo identificar de forma segura el campo de imagen en el esquema del modelo; no se envió ninguna generación.');
const input = {
  prompt: 'A continuous 6-second vertical cinematic image-to-video shot. King Saul, the exact same adult bearded king in the reference image, walks slowly along the rocky mountain ridge, taking two natural visible steps. Clear coordinated movement in legs, arms and torso; his heavy dark wool cloak and hair move naturally in the wind. Clouds and thin mist drift behind him. Camera makes a gentle lateral tracking move alongside him. Preserve his exact face, beard, clothing, age, anatomy and the aged hand-painted adult-anime / traditional-manga style: expressive brushstrokes, dark ink contours, antique canvas texture, burnt orange, amber and copper highlights, deep navy shadows. No cuts, no morphing, no extra people, no new objects, no face or limb distortions.',
  [imageKey]: imageData
};
if (schema.prompt_optimizer) input.prompt_optimizer = false;
console.log('Preparando una única predicción: minimax/video-01; duración fija de 6 segundos.');
const create = await fetch(base + '/models/minimax/video-01/predictions', {
  method:'POST', headers:{...headers, Prefer:'wait=60', 'Cancel-After':'10m'},
  body:JSON.stringify({input}),
  signal:AbortSignal.timeout(90000)
});
const createText = await create.text();
if (!create.ok) {
  if ([402,403,429].includes(create.status)) throw new Error('Replicate no autorizó la prueba gratuita (HTTP ' + create.status + '). Puede que el crédito gratuito no esté disponible. No se intentó otro modelo ni se habilitó facturación. ' + createText.slice(0,1000));
  throw new Error('Replicate HTTP ' + create.status + ': ' + createText.slice(0,1200));
}
let prediction = JSON.parse(createText);
if (!prediction.id) throw new Error('Replicate no devolvió ID de predicción: ' + createText.slice(0,1000));
console.log('Predicción creada: ' + prediction.id + '; estado: ' + prediction.status);
for (let i=1; i<=60 && !['succeeded','failed','canceled'].includes(prediction.status); i++) {
  await new Promise(r => setTimeout(r, 10000));
  const poll = await fetch(base + '/predictions/' + encodeURIComponent(prediction.id), {headers, signal:AbortSignal.timeout(60000)});
  const raw = await poll.text();
  if (!poll.ok) throw new Error('Consulta de predicción HTTP ' + poll.status + ': ' + raw.slice(0,1000));
  prediction = JSON.parse(raw);
  console.log('Estado ' + i + '/60: ' + prediction.status);
}
if (prediction.status !== 'succeeded') throw new Error('La predicción terminó en estado ' + prediction.status + ': ' + String(prediction.error || '').slice(0,1200));
const output = prediction.output;
const videoUrl = typeof output === 'string' ? output : Array.isArray(output) ? output.find(x => typeof x === 'string') : output?.url;
if (!videoUrl || !/^https:\/\//.test(videoUrl)) throw new Error('El modelo no devolvió una URL MP4 reconocible: ' + JSON.stringify(output).slice(0,1000));
const download = await fetch(videoUrl, {signal:AbortSignal.timeout(180000)});
if (!download.ok) throw new Error('Descarga del clip HTTP ' + download.status);
const video = Buffer.from(await download.arrayBuffer());
if (video.length < 50000) throw new Error('El archivo descargado es demasiado pequeño para ser un MP4 válido.');
await writeFile(outDir + '/clip_1.mp4', video);
await writeFile(outDir + '/resultado.json', JSON.stringify({
  provider:'Replicate', model:'minimax/video-01', prediction_id:prediction.id,
  status:prediction.status, bytes:video.length, free_credits_only:true,
  billing_enabled_by_workflow:false, duration_seconds:6
}, null, 2) + '\n');
console.log('CLIP DESCARGADO: ' + video.length + ' bytes en ' + outDir + '/clip_1.mp4');
