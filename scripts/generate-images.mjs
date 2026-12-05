import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {Blob} from 'node:buffer';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const exec=promisify(execFile);

const accountId=process.env.CLOUDFLARE_ACCOUNT_ID;
const token=process.env.CLOUDFLARE_API_TOKEN;
if(!accountId || !token) throw new Error('Faltan CLOUDFLARE_ACCOUNT_ID o CLOUDFLARE_API_TOKEN.');

const source=await readFile('src/generated-scenes.ts','utf8');
const match=source.match(/export const scenes = ([\s\S]*?) as const;/);
const scenes=match?JSON.parse(match[1]):null;
if(!scenes || scenes.length!==6 || scenes.some(s=>!Array.isArray(s.shots)||s.shots.length!==7)) {
  throw new Error('Se requieren 6 escenas con 7 imágenes únicas cada una (42 en total).');
}
const shots=scenes.flatMap(s=>s.shots);
if(shots.length!==42) throw new Error('El episodio no contiene exactamente 42 imágenes.');

const outDir='public/images';
await mkdir(outDir,{recursive:true});
const model='@cf/black-forest-labs/flux-2-klein-9b';
const endpoint=`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;
const style='Ilustración 2D cinematográfica dibujada a mano para documental bíblico, estética de animación tradicional, contornos de tinta oscura con variación natural, sombreado tipo cel animation, textura fina de papel, paleta coherente azul noche, oro envejecido y tonos tierra, iluminación dramática legible, composición vertical 2:3 pensada para recorte 9:16, detalle cuidado, anatomía y arquitectura históricamente plausibles para el mundo antiguo. Una sola escena completa, no collage, no viñetas, no díptico, no texto, no letras, no subtítulos, no logotipos, no marcas de agua, no fotografía, no 3D.';
const character='Cuando José aparezca, mantenerlo reconocible: joven hebreo de piel oliva, cabello oscuro ondulado hasta los hombros, barba corta, rostro ovalado; en su juventud viste túnica de colores tierra con detalles azul profundo y ocre; en Egipto usa vestimenta egipcia sobria acorde a su posición. No introducir vestuario moderno.';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

async function generate(shot,index,referenceBytes=null){
 const file=`${outDir}/shot-${String(index+1).padStart(2,'0')}.png`;
 const prompt=`${style} ${character} Imagen ${index+1} de 42. Ilustra este momento exacto de la narración: ${shot.visual}. La imagen debe tener una acción y composición propias, visualmente distinta de las demás. Prioriza el elemento narrativo mencionado y deja un punto focal fuerte. Sin texto dentro de la imagen.`;
 for(let attempt=1;attempt<=5;attempt++){
  try{
   const form=new FormData();
   form.set('prompt',prompt);
   form.set('width','1024');
   form.set('height','1536');
   form.set('guidance','4');
   form.set('seed',String(73000+index));
   if(referenceBytes) form.set('input_image_0',new Blob([referenceBytes],{type:'image/png'}),'jose-character-reference.png');
   const response=await fetch(endpoint,{method:'POST',headers:{Authorization:`Bearer ${token}`},body:form});
   if(!response.ok){
    const detail=await response.text();
    if([429,500,502,503,504].includes(response.status)&&attempt<5){await sleep(2500*attempt);continue;}
    throw new Error(`Cloudflare AI HTTP ${response.status}: ${detail.slice(0,1000)}`);
   }
   const type=response.headers.get('content-type')||'';
   let bytes;
   if(type.includes('image/')) bytes=Buffer.from(await response.arrayBuffer());
   else{
    const payload=await response.json();
    const encoded=payload.result?.image||payload.image;
    if(!encoded) throw new Error('Cloudflare no devolvió el campo result.image.');
    bytes=Buffer.from(encoded,'base64');
   }
   if(bytes.length<20000) throw new Error(`Imagen ${index+1} demasiado pequeña o inválida (${bytes.length} bytes).`);
   await writeFile(file,bytes);
   console.log(`Imagen ${index+1}/42 creada: ${file} (${bytes.length} bytes)`);
   return bytes;
  }catch(error){if(attempt===5) throw error;console.warn(`Reintentando imagen ${index+1}: ${error.message}`);await sleep(2000*attempt);}
 }
}

console.log('Generando 42 ilustraciones originales verticales con FLUX.2 Klein 9B.');
// La primera imagen fija el diseño visual y el personaje que se reutiliza como referencia.
await generate(shots[0],0);
await exec('ffmpeg',['-i','public/images/shot-01.png','-vf','scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2','-y','public/images/jose-character-reference.png']);
const reference=await readFile('public/images/jose-character-reference.png');
let next=1;
const concurrency=2;
async function worker(){
 while(true){
  const index=next++;
  if(index>=shots.length) return;
  await generate(shots[index],index,reference);
 }
}
await Promise.all(Array.from({length:concurrency},worker));
await writeFile('src/generated-shot-count.ts','export const generatedShotCount = 42;\\n');
console.log('Las 42 imágenes originales están listas.');
