import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';

const run=promisify(execFile);
const apiKey=process.env.ZHIPU_API_KEY;
if(!apiKey) throw new Error('Falta ZHIPU_API_KEY en GitHub Secrets.');
const imagePath='public/images/shot-01.png';
const outDir='output/zhipu-video-test';
await mkdir(outDir,{recursive:true});
const source=await readFile(imagePath).catch(()=>{throw new Error('Falta public/images/shot-01.png. Primero deben generarse las imágenes de Endor.');});
if(source.length<20000) throw new Error('La imagen de entrada es demasiado pequeña o inválida.');
const jpegPath=outDir+'/saul-first-frame.jpg';
await run('ffmpeg',['-y','-i',imagePath,'-vf','scale=720:-2','-frames:v','1','-q:v','4',jpegPath]);
const image=await readFile(jpegPath);
if(image.length>5*1024*1024) throw new Error('La imagen comprimida supera el límite oficial de 5 MB.');
const imageUrl='data:image/jpeg;base64,'+image.toString('base64');

// CogVideoX-Flash is explicitly listed as free in Zhipu's official pricing.
// Never switch to CogVideoX-3, CogVideoX-2, Vidu, or any paid model.
const model='cogvideox-flash';
const prompt='Animate this exact reference image as a continuous 5-second vertical cinematic shot. The same adult King Saul takes two slow natural steps along the rocky ridge; show believable leg, arm and torso movement, weight transfer and subtle breathing. His heavy cloak, hair and beard move in the wind; clouds and low mist drift behind him. Preserve his exact face, beard, clothing, composition and aged hand-painted anime/manga style with visible brushstrokes, dark ink contours, burnt amber highlights and deep navy shadows. No cuts, no extra people, no morphing, no face or anatomy changes.';
if(prompt.length>512) throw new Error('El prompt excede el límite oficial de 512 caracteres.');
const base='https://open.bigmodel.cn/api/paas/v4';
const headers={Authorization:'Bearer '+apiKey,'Content-Type':'application/json'};
console.log('Enviando una única prueba image-to-video con el modelo gratuito '+model+'.');
const create=await fetch(base+'/videos/generations',{
 method:'POST',headers,
 body:JSON.stringify({model,prompt,image_url:imageUrl,size:'720x1280',fps:30,duration:5,quality:'speed',with_audio:false}),
 signal:AbortSignal.timeout(180000)
});
const createText=await create.text();
if(!create.ok) throw new Error('Zhipu video HTTP '+create.status+': '+createText.slice(0,1600));
const task=JSON.parse(createText);
if(!task.id) throw new Error('Zhipu no devolvió ID de tarea: '+createText.slice(0,1200));
console.log('Tarea aceptada: '+task.id+'. Esperando resultado.');
let result;
for(let attempt=1;attempt<=90;attempt++){
 await new Promise(resolve=>setTimeout(resolve,10000));
 const poll=await fetch(base+'/async-result/'+encodeURIComponent(task.id),{headers:{Authorization:'Bearer '+apiKey},signal:AbortSignal.timeout(60000)});
 const raw=await poll.text();
 if(!poll.ok) throw new Error('Consulta Zhipu HTTP '+poll.status+': '+raw.slice(0,1200));
 result=JSON.parse(raw);
 const status=String(result.task_status||result.status||'').toUpperCase();
 console.log('Consulta '+attempt+'/90: '+(status||'sin estado'));
 if(status==='SUCCESS'||status==='SUCCEEDED'||status==='COMPLETED') break;
 if(status==='FAIL'||status==='FAILED'||status==='CANCELLED') throw new Error('Zhipu informó fallo: '+JSON.stringify(result.error||result).slice(0,1600));
 if(attempt===90) throw new Error('Tiempo agotado esperando el clip; task_id='+task.id);
}
const videoUrl=result.video_result?.[0]?.url||result.video_url||result.url;
if(!videoUrl) throw new Error('La tarea terminó pero no devolvió video_result[0].url: '+JSON.stringify(result).slice(0,1800));
const download=await fetch(videoUrl,{signal:AbortSignal.timeout(180000)});
if(!download.ok) throw new Error('Descarga MP4 HTTP '+download.status);
const bytes=Buffer.from(await download.arrayBuffer());
if(bytes.length<50000) throw new Error('El MP4 descargado es demasiado pequeño: '+bytes.length+' bytes.');
await writeFile(outDir+'/clip_1.mp4',bytes);
await writeFile(outDir+'/resultado.json',JSON.stringify({provider:'Zhipu AI / BigModel',model,task_id:task.id,status:result.task_status||result.status||'SUCCESS',bytes:bytes.length,video_url:videoUrl,free_model_pricing_verified:true},null,2)+'\n');
console.log('CLIP DESCARGADO: '+bytes.length+' bytes en '+outDir+'/clip_1.mp4');
