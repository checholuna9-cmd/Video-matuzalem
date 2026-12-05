import {recordProviderEvent} from './provider-manager.mjs';
import {readFile, mkdir, writeFile, stat, readdir, unlink} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';

const apiKey=(process.env.FISH_API_KEY||'').replace(/\s+/g,'');
const voiceId=(process.env.FISH_REFERENCE_ID||'a335d470fff248e8890dce6550a2874b').trim();
const fullText=(await readFile('output/narracion.txt','utf8')).trim();
if(!fullText) throw new Error('La narración está vacía.');
if(!apiKey) throw new Error('Falta FISH_API_KEY. No se cambiará la voz: configura el acceso a Fish Audio para continuar.');
console.log('Voz principal: Esqueleto voz (Fish Audio).');

function splitNarration(text,max=500){
 const paragraphs=text.split(/\n+/).map(x=>x.trim()).filter(Boolean),chunks=[];
 let current='';
 const push=()=>{if(current.trim())chunks.push(current.trim());current='';};
 const add=(piece)=>{
  const candidate=current?current+' '+piece:piece;
  if(Array.from(candidate).length<=max)current=candidate;
  else{
   push();
   if(Array.from(piece).length<=max)current=piece;
   else for(const word of piece.split(/\s+/)){
    const next=current?current+' '+word:word;
    if(Array.from(next).length<=max)current=next;else{push();current=word;}
   }
  }
 };
 for(const p of paragraphs){
  const sentences=p.match(/[^.!?…]+[.!?…]+[”"')\]]*|[^.!?…]+$/gu)||[p];
  for(const s of sentences.map(x=>x.trim()).filter(Boolean))add(s);
  push();
 }
 push();return chunks;
}
const chunks=splitNarration(fullText,500);
const dir='public/audio/fish-parts';
await mkdir(dir,{recursive:true});
await mkdir('output',{recursive:true});
const manifestPath='output/fish-audio-manifest.json';
const textHash=createHash('sha256').update(fullText).digest('hex');
let previousHash='';
try{previousHash=JSON.parse(await readFile(manifestPath,'utf8')).textHash||'';}catch{}
if(previousHash!==textHash){
 const stale=await readdir(dir);
 for(const name of stale){if(/^part-\\d{3}\\.(mp3|wav)$/.test(name)){await unlink(dir+'/'+name);}}
 console.log('La narración cambió; se descartan únicamente los fragmentos de audio antiguos para mantener sincronía con el nuevo texto.');
 await writeFile(manifestPath,JSON.stringify({textHash,updatedAt:new Date().toISOString()},null,2)+'\\n');
}

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function validFile(path){
 try{return (await stat(path)).size>1000;}catch{return false;}
}
async function fishChunk(text,index,out){
 if(!apiKey)return false;
 const body={text,reference_id:voiceId,format:'mp3',mp3_bitrate:128,language:'es',condition_on_previous_chunks:true,temperature:0.65,top_p:0.7,prosody:{speed:1.0,volume:0}};
 for(let attempt=1;attempt<=3;attempt++){
  let response;
  try{
   response=await fetch('https://api.fish.audio/v1/tts',{
    method:'POST',
    headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json','model':'s2.1-pro-free'},
    body:JSON.stringify(body),signal:AbortSignal.timeout(120000)
   });
  }catch(error){
   if(attempt===3){console.warn('Fish Audio sin conexión en fragmento '+(index+1)+': '+error.message);return false;}
   await sleep(attempt*2500);continue;
  }
  if(response.ok){
   const bytes=Buffer.from(await response.arrayBuffer());
   if(bytes.length>1000){await writeFile(out,bytes);return true;}
   console.warn('Fish Audio devolvió un fragmento vacío.');
   return false;
  }
  const detail=await response.text();
  console.warn('Fish Audio HTTP '+response.status+' en fragmento '+(index+1)+': '+detail.slice(0,350));
  if([400,401,402,403,404,422].includes(response.status)||attempt===3)return false;
  await sleep(Math.min(attempt*5000,15000));
 }
 return false;
}
console.log('Fragmentos: '+chunks.length+'. Se conservarán los audios válidos de ejecuciones anteriores.');
const used=[];
let fishCount=0;
for(let i=0;i<chunks.length;i++){
 const name='part-'+String(i+1).padStart(3,'0')+'.mp3';
 const mp3=dir+'/'+name;
 if(await validFile(mp3)){
  console.log('Fragmento '+(i+1)+'/'+chunks.length+' ya existe; se conserva.');
  await recordProviderEvent('speech',{provider:'cache',status:'reused',chunk:i+1});
 }else{
  let ok=await fishChunk(chunks[i],i,mp3);
  if(ok){fishCount++;await recordProviderEvent('speech',{provider:'Fish Audio / Esqueleto voz',status:'healthy',chunk:i+1});console.log('Fish Audio: fragmento '+(i+1)+'/'+chunks.length+' listo.');}
  else{
   await recordProviderEvent('speech',{provider:'Fish Audio / Esqueleto voz',status:'failed',chunk:i+1});
   throw new Error('Fish Audio no pudo generar el fragmento '+(i+1)+'/'+chunks.length+'. Se conservaron los fragmentos anteriores y NO se usará otra voz. Revisa créditos o acceso y vuelve a ejecutar.');
  }
 }
 const wav=dir+'/part-'+String(i+1).padStart(3,'0')+'.wav';
 if(!(await validFile(wav))){
  const converted=spawnSync('ffmpeg',['-y','-i',mp3,'-ar','44100','-ac','1','-c:a','pcm_s16le',wav],{stdio:'inherit'});
  if(converted.status!==0)throw new Error('No se pudo normalizar el fragmento '+(i+1)+'.');
 }
 used.push('file '+name.replace(/'/g,"'\\''"));
}
await writeFile(dir+'/concat.txt',used.join('\n')+'\n');
const joined=spawnSync('ffmpeg',['-y','-f','concat','-safe','0','-i',dir+'/concat.txt','-c:a','libmp3lame','-b:a','128k','public/audio/narracion.mp3'],{stdio:'inherit'});
if(joined.status!==0)throw new Error('No se pudieron unir los fragmentos de audio.');
await recordProviderEvent('speech',{provider:'Fish Audio / Esqueleto voz',status:'complete',fishChunks:fishCount,totalChunks:chunks.length});
console.log('Narración completa lista. Fish Audio / Esqueleto voz: '+fishCount+' fragmentos nuevos; todos los fragmentos conservan la misma voz.');
