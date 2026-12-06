import {readFile,writeFile,mkdir} from 'node:fs/promises';

const manifest=JSON.parse(await readFile('episodes/pitonisa-endor/prompts_imagenes.json','utf8'));
if(!Array.isArray(manifest.escenas)||manifest.escenas.length!==7) throw new Error('Endor requiere exactamente siete escenas.');
if(manifest.escenas.reduce((n,s)=>n+Number(s.duracion||0),0)!==85) throw new Error('Las siete escenas deben sumar 85 segundos.');

const framing=[
  'PLANO GENERAL CINEMATOGRÁFICO vertical: mostrar el entorno completo y la ubicación del personaje, con profundidad atmosférica y composición épica.',
  'PLANO MEDIO CINEMATOGRÁFICO: priorizar la acción y la expresión del personaje principal, con fondo contextual claramente reconocible.',
  'PRIMER PLANO CINEMATOGRÁFICO: enfatizar el rostro, las manos o el objeto narrativamente central de esta escena; mantener el mismo personaje, vestuario y ambiente.'
];
const scenes=manifest.escenas.map((scene,index)=>({
  start:Math.round((manifest.escenas.slice(0,index).reduce((n,s)=>n+Number(s.duracion),0))*30),
  duration:Number(scene.duracion)*30,
  eyebrow:'LA PITONISA DE ENDOR',
  title:['LA NOCHE DE SAÚL','EL SILENCIO DE DIOS','EL CAMINO A ENDOR','EL RITUAL PROHIBIDO','LA APARICIÓN','LA SENTENCIA DE SAMUEL','EL REY DERROTADO'][index],
  sub:scene.voz,
  accent:['#d88742','#d99a52','#b97842','#c78b4c','#a8a4a0','#d8a05d','#9a633d'][index],
  shots:framing.map((f,j)=>({visual:scene.prompt_imagen+' '+f+' Mantener continuidad estricta de Saúl, Samuel y la pitonisa; esta es una variante de encuadre de la misma escena, no una escena nueva.'}))
}));
await mkdir('src',{recursive:true});
await mkdir('output',{recursive:true});
await writeFile('src/generated-scenes-endor.ts','export const scenes = '+JSON.stringify(scenes,null,2)+' as const;\n');
const narration=manifest.escenas.map(s=>s.voz.trim()).join('\n\n');
await writeFile('output/narracion.txt',narration+'\n');
await writeFile('episodes/pitonisa-endor/locucion.txt',narration+'\n');
const stamp=t=>{const ms=Math.round(t*1000),h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000),s=Math.floor(ms%60000/1000),z=ms%1000;return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')+','+String(z).padStart(3,'0')};
const subs=[];let n=1,offset=0;
for(const scene of manifest.escenas){
 const words=scene.voz.trim().split(/\s+/),chunks=[];
 for(let i=0;i<words.length;i+=7)chunks.push(words.slice(i,i+7).join(' '));
 const weights=chunks.map(c=>c.split(/\s+/).length),total=weights.reduce((a,b)=>a+b,0);
 let t=offset;
 chunks.forEach((chunk,i)=>{const end=i===chunks.length-1?offset+scene.duracion:t+scene.duracion*weights[i]/total;subs.push(n+++'\n'+stamp(t)+' --> '+stamp(end)+'\n'+chunk+'\n');t=end;});
 offset+=scene.duracion;
}
await writeFile('episodes/pitonisa-endor/subtitulos.srt',subs.join('\n'));
await writeFile('output/endor-scenes-summary.json',JSON.stringify({title:manifest.titulo,duration:85,scenes:7,shots:21,format:'9:16',resolution:'1080x1920'},null,2)+'\n');
console.log('Preparación Endor completada: 7 escenas, 21 planos, locución y subtítulos sincronizados.');
