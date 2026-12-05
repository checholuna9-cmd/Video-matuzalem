import {recordProviderEvent} from './provider-manager.mjs';
import {mkdir, readFile, writeFile} from 'node:fs/promises';

const apiKey=process.env.AGNES_API_KEY || '';

const source=await readFile(process.env.SCENES_FILE || 'src/generated-scenes.ts','utf8');
const match=source.match(/export const scenes = ([\s\S]*?) as const;/);
const scenes=match?JSON.parse(match[1]):null;
if(!scenes || scenes.length<1 || scenes.some(s=>!Array.isArray(s.shots)||s.shots.length!==3)) {
  throw new Error('Se requiere al menos una escena y exactamente 3 planos por escena.');
}
const shots=scenes.flatMap(s=>s.shots);
if(shots.length<3) throw new Error('El episodio necesita al menos 3 imágenes.');

const outDir='public/images';
await mkdir(outDir,{recursive:true});
const endpoint='https://apihub.agnes-ai.com/v1/images/generations';
const model='agnes-image-2.1-flash';
const style='Ilustración 2D minimalista y cinematográfica para documental bíblico, composición vertical 2:3, un único sujeto o símbolo protagonista, siluetas limpias, pocos elementos cuidadosamente elegidos, amplio espacio negativo, formas legibles en pantalla móvil, tinta oscura expresiva, sombreado tipo cel animation, textura sutil de papel, paleta limitada azul noche, oro envejecido y tonos tierra, luz dramática controlada. Cada imagen debe tener composición y acción distintas. Una sola escena completa, sin collage ni paneles, sin texto ni letras, sin logotipos ni marcas de agua, no fotografía ni 3D.';
const character='Contexto bíblico anterior al diluvio: antiguo Cercano Oriente, vestimenta sencilla y arquitectura sobria de época. No incluir a José ni elementos egipcios faraónicos. Representar los Nefilim con prudencia y sin inventar rasgos físicos que el texto bíblico no describe.';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

let lastOvhRequestAt=0;
let agnesGenerated=0,ovhGenerated=0;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));

async function saveAgnesResult(payload,file,index){
 const item=payload.data?.[0];
 let bytes;
 if(item?.b64_json) bytes=Buffer.from(item.b64_json,'base64');
 else if(item?.url){
  const imageResponse=await fetch(item.url,{signal:AbortSignal.timeout(120000)});
  if(!imageResponse.ok) throw new Error(`No se pudo descargar la imagen de Agnes: HTTP ${imageResponse.status}`);
  bytes=Buffer.from(await imageResponse.arrayBuffer());
 } else throw new Error(`Agnes no devolvió una imagen válida: ${JSON.stringify(payload).slice(0,800)}`);
 if(bytes.length<20000) throw new Error(`Imagen ${index+1} demasiado pequeña o inválida (${bytes.length} bytes).`);
 await writeFile(file,bytes);
 return {bytes,referenceUrl:item?.url || null};
}

async function generateOvh(prompt,file,index){
 const endpoint='https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/images/generations';
 const modelId='stabilityai/stable-diffusion-xl-base-1.0';
 for(let attempt=1;attempt<=5;attempt++){
  const elapsed=Date.now()-lastOvhRequestAt;
  if(lastOvhRequestAt && elapsed<31000) await wait(31000-elapsed);
  try{
   lastOvhRequestAt=Date.now();
   const response=await fetch(endpoint,{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({model:modelId,prompt:'Minimalist cinematic 2D biblical documentary illustration, vertical composition with one clear focal subject, clean silhouettes, limited elements, generous negative space, dark ink outlines, traditional cel shading, subtle paper texture, restrained deep navy, aged gold and earth-tone palette. '+prompt,size:'1024x1024'}),
    signal:AbortSignal.timeout(180000)
   });
   if(!response.ok){
    const detail=await response.text();
    if((response.status===408||response.status===425||response.status===429||response.status>=500)&&attempt<5){
     const delay=response.status===429?65000:Math.min(30000*attempt,120000);
     console.warn(`OVHcloud HTTP ${response.status}; espera ${delay/1000}s antes de reintentar imagen ${index+1}/18.`);
     await wait(delay);continue;
    }
    throw new Error(`OVHcloud AI Endpoints HTTP ${response.status}: ${detail.slice(0,900)}`);
   }
   const payload=await response.json();
   const encoded=payload.data?.[0]?.b64_json;
   if(!encoded) throw new Error('OVHcloud no devolvió data[0].b64_json.');
   const bytes=Buffer.from(encoded,'base64');
   if(bytes.length<20000) throw new Error(`OVHcloud devolvió una imagen inválida (${bytes.length} bytes).`);
   await writeFile(file,bytes);
   ovhGenerated++;
   await recordProviderEvent('images',{provider:'OVHcloud AI Endpoints / SDXL anónimo',status:'fallback',image:index+1});
   console.log(`Imagen ${index+1}/18 creada con OVHcloud SDXL como respaldo (${bytes.length} bytes).`);
   return {bytes,referenceUrl:null};
  }catch(error){
   if(attempt===5) throw error;
   console.warn(`OVHcloud intento ${attempt}/5 falló: ${error.message}`);
   await wait(10000*attempt);
  }
 }
 throw new Error('OVHcloud no pudo generar la imagen '+(index+1)+'.');
}

async function generate(shot,index){
 const file=`${outDir}/shot-${String(index+1).padStart(2,'0')}.png`;
 const existing=await readFile(file).catch(()=>null);
 if(existing && existing.length>20000 && !forceRegenerate){console.log(`Imagen ${index+1}/18 ya existe; se conserva y no se vuelve a generar.`);return {bytes:existing,referenceUrl:null};}
 const compositions=[
  'Plano general panorámico de establecimiento; horizonte alto y figuras pequeñas.',
  'Primerísimo primer plano de manos trabajando un objeto; fondo sin paisaje dominante.',
  'Plano arquitectónico de una ciudad o construcción antigua; vista oblicua.',
  'Composición simétrica de dos grupos humanos separados por un espacio central.',
  'Naturaleza muerta cenital de un rollo, pergamino o herramienta sobre una mesa.',
  'Plano medio de dos figuras humanas en una acción concreta junto a un umbral.',
  'Contrapicado de una figura humana de escala normal frente al entorno.',
  'Plano de acción de viajeros en movimiento; diagonales dinámicas.',
  'Detalle simbólico de una piedra o sombra; encuadre macro.',
  'Vista cenital de tres caminos que se bifurcan en el terreno.',
  'Detalle de árbol genealógico dibujado a mano sobre pergamino, sin letras.',
  'Plano medio de un gobernante ante su comunidad; arquitectura visible.',
  'Plano general de exploradores observando un valle fértil desde una elevación.',
  'Primer plano de un racimo de uvas sostenido por manos; fruto protagonista.',
  'Plano subjetivo desde detrás de exploradores hacia una pared rocosa.',
  'Escena de lluvia sobre un asentamiento antiguo; agua visible en primer plano.',
  'Primer plano de un rollo bíblico cerrándose sobre una mesa.',
  'Paisaje posterior a la tormenta con luz atravesando nubes.'
 ];
 const composition=compositions[index] || 'Composición narrativa propia y diferente.';
 const prompt=`${style} ${character} PLANO ${index+1} DE 18. CONTENIDO OBLIGATORIO: ${shot.visual}. COMPOSICIÓN EXCLUSIVA: ${composition} Representa literalmente el objeto, acción o lugar mencionado. No conviertas todo en un paisaje desértico. No uses la misma escena base, horizonte, grupo de figuras ni distribución visual de otros planos. Si se pide un objeto, debe dominar el encuadre; si se pide acción humana, debe ser visible; si se pide arquitectura, debe ocupar el encuadre. Cada solicitud produce una ilustración nueva e independiente. Sin texto dentro de la imagen.`;
 let lastAgnesError='No se configuró AGNES_API_KEY.';
 if(apiKey){
  for(let attempt=1;attempt<=3;attempt++){
   try{
    const requestBody={model,prompt,size:'1024x1536',seed:100+((index*47)%900)};
    const response=await fetch(endpoint,{
     method:'POST',
     headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},
     body:JSON.stringify(requestBody),
     signal:AbortSignal.timeout(180000)
    });
    if(!response.ok){
     const detail=await response.text();
     lastAgnesError=`Agnes AI HTTP ${response.status}: ${detail.slice(0,900)}`;
     if([408,425,429,500,502,503,504,520,522,524].includes(response.status)&&attempt<3){
      await wait(Math.min(15000*attempt,45000));continue;
     }
     break;
    }
    const saved=await saveAgnesResult(await response.json(),file,index);
    agnesGenerated++;
    await recordProviderEvent('images',{provider:'Agnes AI',status:'healthy',image:index+1});
    console.log(`Imagen ${index+1}/18 creada con Agnes AI (${saved.bytes.length} bytes).`);
    return saved;
   }catch(error){
    lastAgnesError=error.message;
    if(attempt<3) await wait(5000*attempt);
   }
  }
 }
 console.warn(`Agnes no pudo generar la imagen ${index+1}/18: ${lastAgnesError}. Cambio automático a OVHcloud SDXL.`);
 return await generateOvh(prompt,file,index);
}
const forceRegenerate=process.env.REGENERATE_IMAGES==='true';
const validExisting = await Promise.all(shots.map(async (_,i)=>{
 const bytes=await readFile(`${outDir}/shot-${String(i+1).padStart(2,'0')}.png`).catch(()=>null);
 return Boolean(bytes && bytes.length>20000) && !forceRegenerate;
}));
const missingCount=validExisting.filter(x=>!x).length;
if(missingCount===0){
 console.log('Las 18 imágenes válidas ya existen; se reutilizan sin consumir créditos.');
 await writeFile('output/provider-images.json',JSON.stringify({provider:'cache',reused:shots.length,generated:0,missing:0},null,2));
 await recordProviderEvent('images',{provider:'cache',status:'complete',reused:shots.length,generated:0});
 process.exit(0);
}
if(!apiKey) console.warn('AGNES_API_KEY no está configurada; se intentará el proveedor de respaldo OVHcloud SDXL anónimo.');
console.log(`${forceRegenerate?'REGENERACIÓN COMPLETA':'Generando ilustraciones faltantes'}: ${missingCount} imágenes; Agnes AI principal y OVHcloud SDXL de respaldo. No se aplican imágenes de referencia entre planos.`);
let generatedCount=0;
for(let index=0;index<shots.length;index++){
 if(validExisting[index]) continue;
 await generate(shots[index],index);
 generatedCount++;
 // Agnes free tier rate limit guard.
 await sleep(3500);
}
await writeFile('output/provider-images.json',JSON.stringify({provider:ovhGenerated?'Agnes AI + OVHcloud SDXL':'Agnes AI',model,agnesGenerated,ovhGenerated,reused:shots.length-missingCount,generated:generatedCount,missing:0,forced:forceRegenerate},null,2));
await recordProviderEvent('images',{provider:ovhGenerated?'Agnes AI + OVHcloud SDXL':'Agnes AI',status:'complete',reused:18-missingCount,generated:generatedCount,agnesGenerated,ovhGenerated});
await writeFile('src/generated-shot-count.ts','export const generatedShotCount = '+shots.length+';\n');
console.log('Las '+shots.length+' imágenes originales están listas.');
