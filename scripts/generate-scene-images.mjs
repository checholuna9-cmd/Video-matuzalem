import {readFile,mkdir,writeFile} from 'node:fs/promises';

const accountId=process.env.CLOUDFLARE_ACCOUNT_ID;
const apiToken=process.env.CLOUDFLARE_API_TOKEN;
if(!accountId) throw new Error('Falta el secreto CLOUDFLARE_ACCOUNT_ID.');
if(!apiToken) throw new Error('Falta el secreto CLOUDFLARE_API_TOKEN.');

const {topic,scenes}=JSON.parse(await readFile('output/scene-prompts.json','utf8'));
await mkdir('public/scenes',{recursive:true});

for(const scene of scenes){
 const prompt=`Create ONE original vertical 9:16 cinematic photorealistic historical documentary still for this exact scene in a biblical-history documentary about "${topic}". Scene visual: ${scene.visualPrompt}. Keep a consistent visual language across the episode: epic biblical-era historical realism, natural dramatic lighting, rich but believable colors, atmospheric depth, detailed environments, film still quality. Make this image visually specific to this scene, with a distinct composition and subject. No text, captions, typography, logos, collage, or split panels.`;
 console.log(`Generando imagen ${scene.order}/${scenes.length} con Cloudflare FLUX...`);
 const response=await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`,{
  method:'POST',
  headers:{'Authorization':`Bearer ${apiToken}`,'Content-Type':'application/json'},
  body:JSON.stringify({prompt,width:768,height:1344})
 });
 if(!response.ok) throw new Error(`Cloudflare FLUX falló en escena ${scene.order}: HTTP ${response.status} ${(await response.text()).slice(0,1200)}`);
 const contentType=response.headers.get('content-type')||'';
 let bytes;
 if(contentType.includes('application/json')){
  const payload=await response.json();
  if(payload.success===false) throw new Error(`Cloudflare rechazó escena ${scene.order}: ${JSON.stringify(payload.errors||payload.messages)}`);
  const b64=payload.result?.image||payload.result?.data;
  if(!b64) throw new Error(`Cloudflare no devolvió imagen para escena ${scene.order}.`);
  bytes=Buffer.from(b64,'base64');
 } else bytes=Buffer.from(await response.arrayBuffer());
 if(bytes.length<1000) throw new Error(`La imagen de la escena ${scene.order} llegó vacía o incompleta.`);
 const path=`public/scenes/scene-${scene.order}.png`;
 await writeFile(path,bytes);
 console.log(`Imagen ${scene.order} guardada: ${path} (${bytes.length} bytes)`);
}
console.log('Las imágenes del episodio están listas.');
