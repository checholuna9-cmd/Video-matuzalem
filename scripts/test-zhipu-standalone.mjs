import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';

const run=promisify(execFile);
const key=process.env.ZHIPU_API_KEY;
if(!key) throw new Error('Falta ZHIPU_API_KEY en GitHub Secrets.');
const base='https://open.bigmodel.cn/api/paas/v4';
const headers={Authorization:'Bearer '+key,'Content-Type':'application/json'};
const out='output/zhipu-video-test';
await mkdir(out,{recursive:true});
await mkdir('public/images',{recursive:true});

// CogView-3-Flash is listed as free in Zhipu's official pricing.
// No paid image model is used as a fallback.
const imagePrompt='Vertical 9:16 cinematic illustration of King Saul from the biblical story of Endor: an adult rugged Israelite king, long wavy dark hair with subtle gray strands, thick dark beard, weathered anxious face, wearing layered ancient dark-brown robes and a heavy black-brown wool cloak, standing on a rocky mountain ridge at dusk. Aged traditional hand-painted anime and manga illustration, epic historical fantasy, expressive visible brushstrokes, bold dark ink contours, dramatic cel-style shadows, antique canvas texture, burnt orange, amber, copper and golden sunset highlights against deep navy and black shadows, nostalgic cinematic atmosphere, highly detailed, consistent realistic adult anatomy. No photorealism, no 3D, no text, no watermark.';
console.log('1/2 Generando un fotograma de prueba con CogView-3-Flash (modelo gratuito).');
const imageResponse=await fetch(base+'/images/generations',{
 method:'POST',headers,
 body:JSON.stringify({model:'cogview-3-flash',prompt:imagePrompt,size:'768x1344',quality:'standard'}),
 signal:AbortSignal.timeout(180000)
});
const imageText=await imageResponse.text();
if(!imageResponse.ok) throw new Error('CogView-3-Flash HTTP '+imageResponse.status+': '+imageText.slice(0,1600));
const imagePayload=JSON.parse(imageText);
const imageUrl=imagePayload.data?.[0]?.url;
if(!imageUrl) throw new Error('CogView-3-Flash no devolvió data[0].url: '+imageText.slice(0,1200));
const imageDownload=await fetch(imageUrl,{signal:AbortSignal.timeout(120000)});
if(!imageDownload.ok) throw new Error('Descarga de imagen HTTP '+imageDownload.status);
const imageBytes=Buffer.from(await imageDownload.arrayBuffer());
if(imageBytes.length<20000) throw new Error('La imagen generada es demasiado pequeña: '+imageBytes.length+' bytes.');
await writeFile('public/images/shot-01.png',imageBytes);
await writeFile(out+'/fotograma-prueba.png',imageBytes);
console.log('Fotograma listo: '+imageBytes.length+' bytes.');

console.log('2/2 Animando el fotograma con CogVideoX-Flash (modelo gratuito).');
const {stdout,stderr}=await run(process.execPath,['scripts/test-zhipu-endor-video.mjs'],{env:process.env,maxBuffer:4*1024*1024});
if(stdout) process.stdout.write(stdout);
if(stderr) process.stderr.write(stderr);
const clip=await readFile(out+'/clip_1.mp4');
if(clip.length<50000) throw new Error('No se generó un MP4 válido.');
await writeFile(out+'/resultado-completo.json',JSON.stringify({provider:'Zhipu AI / BigModel',image_model:'cogview-3-flash',video_model:'cogvideox-flash',image_bytes:imageBytes.length,video_bytes:clip.length,free_models_only:true},null,2)+'\n');
console.log('PRUEBA COMPLETA: fotograma + clip MP4 guardados en '+out+'.');
