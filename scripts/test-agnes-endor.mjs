import {readFile, mkdir, writeFile, access} from 'node:fs/promises';
import {setTimeout as sleep} from 'node:timers/promises';
const key=process.env.AGNES_API_KEY;
if(!key) throw new Error('Falta AGNES_API_KEY en GitHub Secrets.');
const root='episodes/pitonisa-endor', out='output/agnes-test';
await mkdir(out,{recursive:true});
const manifest=JSON.parse(await readFile(root+'/prompts_imagenes.json','utf8'));
const scene=manifest.escenas.find(s=>Number(s.id)===1);
if(!scene?.prompt_imagen || !scene?.prompt_video) throw new Error('La escena 1 no tiene prompts completos.');
const headers={Authorization:'Bearer '+key,'Content-Type':'application/json'}, base='https://apihub.agnes-ai.com';
const imagePath=out+'/escena_1.png';
let imageBytes;
try {
 await access(imagePath);
 imageBytes=await readFile(imagePath);
 console.log('1/3 Reutilizando imagen de referencia ya generada; no se vuelve a consumir generación de imagen.');
} catch {
 const imagePrompt=scene.prompt_imagen.replace(/photorealistic|8k/gi,'')+' Render as a dramatic hand-painted adult anime / traditional manga illustration, never photorealistic and never 3D. Aged cinematic painting finish, visible expressive brushstrokes, dark ink contours, bold cel-like shadows, subtle paper texture. Burnt orange, amber, antique gold and earthy brown highlights, balanced by deep navy and black shadows; warm atmospheric backlight, drifting dust and mist. Preserve a believable adult anatomy and the king’s rugged identity. Vertical 9:16. No text, no watermark.';
 console.log('1/3 Generando imagen de referencia para la escena 1 con Agnes Image 2.1 Flash.');
 const imageRes=await fetch(base+'/v1/images/generations',{method:'POST',headers,body:JSON.stringify({model:'agnes-image-2.1-flash',prompt:imagePrompt,size:'1024x1536'}),signal:AbortSignal.timeout(180000)});
 if(!imageRes.ok) throw new Error('Agnes imagen HTTP '+imageRes.status+': '+(await imageRes.text()).slice(0,1000));
 const imageJson=await imageRes.json(), imageItem=imageJson.data?.[0];
 if(imageItem?.b64_json) imageBytes=Buffer.from(imageItem.b64_json,'base64');
 else if(imageItem?.url){const d=await fetch(imageItem.url,{signal:AbortSignal.timeout(120000)});if(!d.ok)throw new Error('No se pudo descargar imagen: HTTP '+d.status);imageBytes=Buffer.from(await d.arrayBuffer());}
 else throw new Error('Agnes no devolvió data[0].url ni b64_json.');
 if(imageBytes.length<20000)throw new Error('Imagen de referencia inválida: '+imageBytes.length+' bytes.');
 await writeFile(imagePath,imageBytes);
}
if(imageBytes.length<20000)throw new Error('Imagen de referencia inválida: '+imageBytes.length+' bytes.');
console.log('2/3 Enviando prueba image-to-video. Modelo bloqueado: agnes-video-2.5-flash (720P promocional).');
const motionPrompt='Create one continuous 5-second animated shot from the supplied reference image. The same rugged bearded King Saul walks slowly and visibly along the rocky mountain ridge, taking two or three natural careful steps; show coordinated leg, arm and torso movement, realistic weight transfer and subtle breathing. His heavy cloak, hair and beard respond naturally to the wind. Storm clouds and low mist drift behind him. The camera performs a smooth lateral tracking move alongside Saul, maintaining a medium-full view and stable composition; this must be real camera travel, not a digital zoom. Preserve exactly the same face, beard, clothing, silhouette and painterly adult-anime / traditional-manga look: visible brushstrokes, dark ink contours, aged painting texture, burnt orange and amber dusk highlights against deep navy shadows. Vertical 9:16. No cuts, no extra people, no new objects, no morphing, no anatomy or face distortion, no photorealism, no 3D.';
let videoRes, videoText;
for(let attempt=1;attempt<=6;attempt++){
 videoRes=await fetch(base+'/v1/videos',{method:'POST',headers,body:JSON.stringify({model:'agnes-video-2.5-flash',prompt:motionPrompt,mode:'keyframe',first_frame:'data:image/png;base64,'+imageBytes.toString('base64'),seconds:'11',size:'720P',n:1}),signal:AbortSignal.timeout(180000)});
 videoText=await videoRes.text();
 if(videoRes.ok)break;
 let err={};try{err=JSON.parse(videoText)}catch{}
 const transient=videoRes.status===503&&err.code==='video_queue_full'||[408,429,500,502,503,504,520,522,524].includes(videoRes.status);
 if(!transient||attempt===6)throw new Error('Agnes Video Flash HTTP '+videoRes.status+': '+videoText.slice(0,1500));
 const wait=attempt*30000;
 console.log('Agnes está saturado (HTTP '+videoRes.status+'). Reintento '+(attempt+1)+'/6 en '+(wait/1000)+' segundos.');
 await sleep(wait);
}
const created=JSON.parse(videoText), videoId=created.video_id;
if(!videoId)throw new Error('Agnes no devolvió video_id: '+JSON.stringify(created).slice(0,1200));
console.log('Tarea aceptada. video_id='+videoId+'. Consultando resultado sin cambiar a ningún modelo pago.');
let result=null;
for(let i=1;i<=90;i++){
 await sleep(10000);
 const url=base+'/agnesapi?video_id='+encodeURIComponent(videoId)+'&model_name=agnes-video-2.5-flash';
 const poll=await fetch(url,{headers:{Authorization:'Bearer '+key},signal:AbortSignal.timeout(60000)}), raw=await poll.text();
 if(!poll.ok){if([408,429,500,502,503,504,520,522,524].includes(poll.status)){console.log('Consulta '+i+': HTTP '+poll.status+'; reintentando.');continue;}throw new Error('Consulta de video HTTP '+poll.status+': '+raw.slice(0,1200));}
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
await writeFile(out+'/resultado.json',JSON.stringify({provider:'Agnes AI',model:'agnes-video-2.5-flash',video_id:videoId,status:result.status,seconds:result.seconds||null,size:result.size||null,url:videoUrl,bytes:clipBytes.length},null,2));
console.log('PRUEBA COMPLETA: '+clipBytes.length+' bytes guardados en '+out+'/clip_1.mp4');
