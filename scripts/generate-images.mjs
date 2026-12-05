import {recordProviderEvent} from './provider-manager.mjs';
import {mkdir, readFile, writeFile} from 'node:fs/promises';

const apiKey=process.env.AGNES_API_KEY;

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
const endpoint='https://apihub.agnes-ai.com/v1/images/generations';
const model='agnes-image-2.1-flash';
const style='Ilustración 2D cinematográfica dibujada a mano para documental bíblico, estética de animación tradicional, contornos de tinta oscura con variación natural, sombreado tipo cel animation, textura fina de papel, paleta coherente azul noche, oro envejecido y tonos tierra, iluminación dramática legible, composición vertical 2:3 pensada para recorte 9:16, detalle cuidado, anatomía y arquitectura históricamente plausibles para el mundo antiguo. Una sola escena completa, no collage, no viñetas, no díptico, no texto, no letras, no subtítulos, no logotipos, no marcas de agua, no fotografía, no 3D.';
const character='Cuando José aparezca, mantenerlo reconocible: joven hebreo de piel oliva, cabello oscuro ondulado hasta los hombros, barba corta, rostro ovalado; en su juventud viste túnica de colores tierra con detalles azul profundo y ocre; en Egipto usa vestimenta egipcia sobria acorde a su posición. No introducir vestuario moderno.';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

async function generate(shot,index,referenceUrl=null){
 const file=`${outDir}/shot-${String(index+1).padStart(2,'0')}.png`;
 const existing=await readFile(file).catch(()=>null);
 if(existing && existing.length>20000){console.log(`Imagen ${index+1}/42 ya existe; se conserva y no se vuelve a generar.`);return {bytes:existing,referenceUrl:null};}
 const prompt=`${style} ${character} Imagen ${index+1} de 42. Ilustra este momento exacto de la narración: ${shot.visual}. La imagen debe tener una acción y composición propias, visualmente distinta de las demás. Prioriza el elemento narrativo mencionado y deja un punto focal fuerte. Sin texto dentro de la imagen.`;
 for(let attempt=1;attempt<=5;attempt++){
  try{
   const requestBody={model,prompt,size:'1024x1536'};
   if(referenceUrl) requestBody.extra_body={image:[referenceUrl],response_format:'url'};
   const response=await fetch(endpoint,{
    method:'POST',
    headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},
    body:JSON.stringify(requestBody),
    signal:AbortSignal.timeout(180000)
   });
   if(!response.ok){
    const detail=await response.text();
    if([408,429,500,502,503,504,520,522,524].includes(response.status)&&attempt<5){
     const wait=Math.min(60000*attempt,180000);
     console.warn(`Agnes HTTP ${response.status}; esperando ${wait/1000}s antes de reintentar imagen ${index+1}/42.`);
     await sleep(wait);continue;
    }
    throw new Error(`Agnes AI HTTP ${response.status}: ${detail.slice(0,1200)}`);
   }
   const payload=await response.json();
   const item=payload.data?.[0];
   let bytes;
   if(item?.b64_json) bytes=Buffer.from(item.b64_json,'base64');
   else if(item?.url){
    const imageResponse=await fetch(item.url,{signal:AbortSignal.timeout(120000)});
    if(!imageResponse.ok) throw new Error(`No se pudo descargar la imagen de Agnes: HTTP ${imageResponse.status}`);
    bytes=Buffer.from(await imageResponse.arrayBuffer());
   } else {
    throw new Error(`Agnes no devolvió data[0].url ni data[0].b64_json: ${JSON.stringify(payload).slice(0,1200)}`);
   }
   if(bytes.length<20000) throw new Error(`Imagen ${index+1} demasiado pequeña o inválida (${bytes.length} bytes).`);
   await writeFile(file,bytes);
   console.log(`Imagen ${index+1}/42 creada: ${file} (${bytes.length} bytes)`);
   return {bytes,referenceUrl:item?.url || null};
  }catch(error){
   if(/Agnes AI HTTP (400|401|402|403|404|422):/.test(error.message) || attempt===5) throw error;
   console.warn(`Reintentando imagen ${index+1}: ${error.message}`);
   await sleep(5000*attempt);
  }
 }
}

const validExisting = await Promise.all(shots.map(async (_,i)=>{
 const bytes=await readFile(`${outDir}/shot-${String(i+1).padStart(2,'0')}.png`).catch(()=>null);
 return Boolean(bytes && bytes.length>20000);
}));
const missingCount=validExisting.filter(x=>!x).length;
if(missingCount===0){
 console.log('Las 42 imágenes válidas ya existen; se reutilizan sin consumir créditos.');
 await writeFile('output/provider-images.json',JSON.stringify({provider:'cache',reused:42,generated:0,missing:0},null,2));
 await recordProviderEvent('images',{provider:'cache',status:'complete',reused:42,generated:0});
 process.exit(0);
}
if(!apiKey) throw new Error(`Agnes no tiene credencial disponible y faltan ${missingCount} imágenes. Se detiene antes de gastar créditos de audio.`);
console.log(`Generando ${missingCount} ilustraciones faltantes con ${model} en Agnes AI; las imágenes válidas se conservan.`);
// La primera ilustración se reutiliza como referencia mediante su URL oficial, si Agnes la devuelve.
let referenceUrl=null;
if(!validExisting[0]) { const firstImage=await generate(shots[0],0); referenceUrl=firstImage.referenceUrl; }
else console.log('La imagen de referencia ya existe; se conserva.');
if(!referenceUrl) console.warn('Agnes no devolvió URL de referencia; se mantiene la continuidad mediante la descripción textual del personaje.');
let generatedCount=validExisting[0]?0:1;
for(let index=1;index<shots.length;index++){
 if(validExisting[index]) continue;
 await generate(shots[index],index,referenceUrl);
 generatedCount++;
 // Agnes free tier rate limit guard.
 await sleep(3500);
}
await writeFile('output/provider-images.json',JSON.stringify({provider:'Agnes AI',model,reused:42-missingCount,generated:generatedCount,missing:0},null,2));
await recordProviderEvent('images',{provider:'Agnes AI',status:'complete',reused:42-missingCount,generated:generatedCount});
await writeFile('src/generated-shot-count.ts','export const generatedShotCount = 42;\n');
console.log('Las 42 imágenes originales están listas.');
