import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {setTimeout as sleep} from 'node:timers/promises';

const key=process.env.AGNES_API_KEY;
if(!key) throw new Error('Falta AGNES_API_KEY en GitHub Secrets.');

const root='episodes/pitonisa-endor', out='output/agnes-test';
await mkdir(out,{recursive:true});

const manifest=JSON.parse(await readFile(root+'/prompts_imagenes.json','utf8'));
const scene=manifest.escenas.find(s=>Number(s.id)===1);
if(!scene?.prompt_imagen || !scene?.prompt_video) throw new Error('La escena 1 no tiene prompts completos.');

const imagePath=process.env.SAUL_REFERENCE_IMAGE || root+'/referencias/saul-montana.png';
const imageBytes=await readFile(imagePath).catch(()=>{throw new Error('No se pudo recuperar la imagen de Saúl desde el artefacto histórico de Agnes.');});
if(imageBytes.length<20000)throw new Error('Imagen de referencia inválida: '+imageBytes.length+' bytes.');

console.log('1/3 Referencia de Saúl recuperada del artefacto histórico; no se generó una imagen nueva.');
console.log('2/3 Enviando una sola prueba image-to-video. Modelo: agnes-video-2.5-flash, 720P, 5 segundos.');

const headers={Authorization:'Bearer '+key,'Content-Type':'application/json'};
const base='https://apihub.agnes-ai.com';
const motionPrompt='Create one continuous 5-second image-to-video shot. Treat the supplied image as the identity and composition reference, but RE-RENDER the entire scene in the target visual style while animating: an epic hand-painted adult anime / traditional manga illustration, like an antique cinematic painting, expressive visible brushstrokes, strong dark ink contours, cel-style painted shadows, aged canvas and paper texture. Use burnt orange, amber, copper and antique-gold highlights against deep navy and black shadows. Absolutely no photorealism and no 3D. Preserve the same middle-aged rugged King Saul identity, facial structure, long dark hair, thick dark beard with subtle gray strands, heavy dark wool cloak, clothing silhouette and rocky mountain setting. Saul visibly walks two careful natural steps along the ridge with coordinated legs, arms and torso, realistic weight transfer and subtle breathing; cloak, beard and loose hair move in the wind. Storm clouds roll and thin mist drifts behind him. Smooth lateral tracking camera movement alongside Saul, not a digital zoom. Keep anatomy and face stable; no cuts, no extra people, no new objects, no morphing, no distorted hands or limbs. Vertical 9:16 composition.';

let videoRes, videoText;
for(let attempt=1;attempt<=6;attempt++){
 videoRes=await fetch(base+'/v1/videos',{
  method:'POST',
  headers,
  body:JSON.stringify({
   model:'agnes-video-2.5-flash',
   prompt:motionPrompt,
   mode:'keyframe',
   first_frame:'data:image/png;base64,'+imageBytes.toString('base64'),
   seconds:'5',
   size:'720P',
   n:1
  }),
  signal:AbortSignal.timeout(180000)
 });
 videoText=await videoRes.text();
 if(videoRes.ok)break;
 let err={};try{err=JSON.parse(videoText)}catch{}
 const transient=[408,425,429,500,502,503,504,520,522,524].includes(videoRes.status);
 if(!transient||attempt===6)throw new Error('Agnes Video Flash HTTP '+videoRes.status+': '+videoText.slice(0,1500));
 const delay=attempt*30000;
 console.log('Agnes está saturado (HTTP '+videoRes.status+'). Reintento '+(attempt+1)+'/6 en '+(delay/1000)+' segundos.');
 await sleep(delay);
}

const created=JSON.parse(videoText), videoId=created.video_id;
if(!videoId)throw new Error('Agnes no devolvió video_id: '+JSON.stringify(created).slice(0,1200));
console.log('Tarea aceptada. video_id='+videoId+'. No se cambiará a ningún modelo pago.');

let result=null;
for(let i=1;i<=90;i++){
 await sleep(10000);
 const url=base+'/agnesapi?video_id='+encodeURIComponent(videoId)+'&model_name=agnes-video-2.5-flash';
 const poll=await fetch(url,{headers:{Authorization:'Bearer '+key},signal:AbortSignal.timeout(60000)});
 const raw=await poll.text();
 if(!poll.ok){
  if([408,429,500,502,503,504,520,522,524].includes(poll.status)){
   console.log('Consulta '+i+': HTTP '+poll.status+'; reintentando.');
   continue;
  }
  throw new Error('Consulta de video HTTP '+poll.status+': '+raw.slice(0,1200));
 }
 try{result=JSON.parse(raw)}catch{throw new Error('Respuesta de consulta no JSON: '+raw.slice(0,1000));}
 console.log('Consulta '+i+': estado='+result.status+' progreso='+(result.progress??'?'));
 if(result.status==='completed')break;
 if(result.status==='failed')throw new Error('Agnes informó fallo: '+JSON.stringify(result.error||result).slice(0,1500));
}
if(result?.status!=='completed')throw new Error('Tiempo agotado esperando el video; video_id='+videoId);

const videoUrl=result.url||result.metadata?.url;
if(!videoUrl)throw new Error('Video completado pero no se encontró URL de salida: '+JSON.stringify(result).slice(0,1200));

console.log('3/3 Descargando clip generado.');
const clipRes=await fetch(videoUrl,{signal:AbortSignal.timeout(180000)});
if(!clipRes.ok)throw new Error('Descarga MP4 HTTP '+clipRes.status);
const clipBytes=Buffer.from(await clipRes.arrayBuffer());
if(clipBytes.length<100000)throw new Error('MP4 demasiado pequeño o inválido: '+clipBytes.length+' bytes.');

await writeFile(out+'/clip_1.mp4',clipBytes);
await writeFile(out+'/resultado.json',JSON.stringify({
 provider:'Agnes AI',
 model:'agnes-video-2.5-flash',
 video_id:videoId,
 status:result.status,
 seconds:result.seconds||null,
 size:result.size||null,
 source_image:imagePath,
 style_reinterpreted:true,
 bytes:clipBytes.length
},null,2));
console.log('PRUEBA COMPLETA: '+clipBytes.length+' bytes guardados en '+out+'/clip_1.mp4');
