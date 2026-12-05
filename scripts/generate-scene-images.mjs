import {readFile,mkdir,writeFile} from 'node:fs/promises';

const apiKey=process.env.GEMINI_API_KEY;
if(!apiKey) throw new Error('Falta GEMINI_API_KEY.');
const {topic,scenes}=JSON.parse(await readFile('output/scene-prompts.json','utf8'));
await mkdir('public/scenes',{recursive:true});
for(const scene of scenes){
 const prompt=`Create ONE original vertical 9:16 cinematic photorealistic historical documentary still for this exact scene in a biblical-history documentary about "${topic}". Scene visual: ${scene.visualPrompt}. Make the image visually specific to this scene, with a distinct composition and subject. No text, no captions, no typography, no logos, no collage, no split panels.`;
 console.log(`Generando imagen ${scene.order}/6...`);
 const response=await fetch('https://generativelanguage.googleapis.com/v1beta/interactions',{
  method:'POST',headers:{'x-goog-api-key':apiKey,'Content-Type':'application/json'},
  body:JSON.stringify({model:'gemini-3.1-flash-image',input:[{type:'text',text:prompt}],response_format:{type:'image',aspect_ratio:'9:16'}})
 });
 if(!response.ok) throw new Error(`Gemini Image falló en escena ${scene.order}: HTTP ${response.status} ${await response.text()}`);
 const result=await response.json();
 let imageData=result.output_image?.data||null;
 let mime=result.output_image?.mime_type||'image/png';
 if(!imageData){
  for(const step of result.steps||[]) for(const part of step.content||[]) if(part.type==='image'&&part.data){imageData=part.data;mime=part.mime_type||mime;}
 }
 if(!imageData) throw new Error(`Gemini no devolvió imagen para escena ${scene.order}.`);
 const ext=mime.includes('jpeg')?'jpg':'png';
 const path=`public/scenes/scene-${scene.order}.png`;
 await writeFile(path,Buffer.from(imageData,'base64'));
 console.log(`Imagen ${scene.order} guardada: ${path}`);
}
console.log('Las seis imágenes originales del episodio están listas.');
