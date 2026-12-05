import {recordProviderEvent} from './provider-manager.mjs';
import {mkdir} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const exec=promisify(execFile);
await mkdir('public/sfx',{recursive:true});
const jobs=[
 ['whoosh.wav',[
  '-f','lavfi','-i','anoisesrc=color=pink:sample_rate=44100:duration=0.85:amplitude=0.55',
  '-af','highpass=f=250,lowpass=f=8500,volume=0.42,afade=t=in:st=0:d=0.05,afade=t=out:st=0.48:d=0.37',
  '-ac','2','-ar','44100','-y','public/sfx/whoosh.wav'
 ]],
 ['impact.wav',[
  '-f','lavfi','-i','sine=frequency=72:sample_rate=44100:duration=0.65',
  '-af','lowpass=f=180,volume=0.85,afade=t=in:st=0:d=0.01,afade=t=out:st=0.12:d=0.53',
  '-ac','2','-ar','44100','-y','public/sfx/impact.wav'
 ]],
 ['spark.wav',[
  '-f','lavfi','-i','anoisesrc=color=white:sample_rate=44100:duration=0.42:amplitude=0.22',
  '-af','highpass=f=1800,lowpass=f=11000,volume=0.24,afade=t=in:st=0:d=0.02,afade=t=out:st=0.12:d=0.3',
  '-ac','2','-ar','44100','-y','public/sfx/spark.wav'
 ]]
];
for(const [name,args] of jobs){
 const existing=await import('node:fs/promises').then(fs=>fs.stat('public/sfx/'+name).catch(()=>null));
 if(existing && existing.size>1000){console.log('Efecto sonoro existente; se conserva:',name);continue;}
 await exec('ffmpeg',args);console.log('Efecto sonoro creado:',name);
 await recordProviderEvent('sound',{provider:'FFmpeg local',status:'healthy',asset:name});
}
