import {mkdir,readFile,writeFile} from 'node:fs/promises';

const statePath='output/provider-state.json';
const freeTextModels=['google/gemma-4-31b-it:free','google/gemma-4-26b-a4b-it:free','openrouter/free'];

async function readState(){
 try{return JSON.parse(await readFile(statePath,'utf8'));}catch{return {version:1,updatedAt:null,stages:{}};}
}
export async function recordProviderEvent(stage,event){
 await mkdir('output',{recursive:true});
 const state=await readState();
 state.stages[stage]??={events:[],lastProvider:null,status:'unknown'};
 state.stages[stage].events.push({at:new Date().toISOString(),...event});
 state.stages[stage].events=state.stages[stage].events.slice(-30);
 if(event.provider)state.stages[stage].lastProvider=event.provider;
 state.stages[stage].status=event.status||state.stages[stage].status;
 state.updatedAt=new Date().toISOString();
 await writeFile(statePath,JSON.stringify(state,null,2)+'\n');
}
export function freeTextModel(attempt){
 return freeTextModels[(Math.max(1,attempt)-1)%freeTextModels.length];
}
export function isTransientFailure(status){
 return status===408||status===425||status===429||status>=500;
}
export async function withProviderFallback(stage,providers,operation){
 const failures=[];
 for(const provider of providers){
  try{
   const result=await operation(provider);
   await recordProviderEvent(stage,{provider:provider.name,status:'healthy'});
   return {provider:provider.name,result};
  }catch(error){
   failures.push({provider:provider.name,message:error.message});
   await recordProviderEvent(stage,{provider:provider.name,status:'failed',error:error.message.slice(0,500)});
   if(provider.permanentOnly && error.permanent)throw error;
  }
 }
 const error=new Error('Todos los proveedores disponibles fallaron en '+stage+': '+failures.map(x=>x.provider).join(', '));
 error.failures=failures;
 throw error;
}
export const providerPolicy={
 paidProvidersAllowed:false,
 text:'FreeLLMAPI optional gateway (explicit free-only confirmation) → OpenRouter free models',
 images:'Agnes primary; OVHcloud SDXL anonymous fallback; reuse checkpoint',
 speech:'Fish Audio / Esqueleto voz only; stop on failure and preserve completed chunks; never switch voices',
 sound:'Local FFmpeg synthesis; no API credits',
 render:'Local Remotion; retry with single concurrency'
};
