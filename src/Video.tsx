import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {scenes as generatedScenes} from './generated-scenes';

type ShotData={order:number;visual:string};
type SceneData={start:number;duration:number;order:number;eyebrow:string;title:string;sub:string;accent:string;shots:ShotData[]};
const scenes=generatedScenes as unknown as SceneData[];
const transitionFrames=18;
const Shot:React.FC<{scene:SceneData;shot:ShotData;globalIndex:number;showTitle:boolean}> = ({scene,shot,globalIndex,showTitle})=>{
 const frame=useCurrentFrame();
 const {durationInFrames}=useVideoConfig();
 const direction=globalIndex%4;
 const startScale=direction===0?1.04:direction===1?1.25:direction===2?1.08:1.22;
 const endScale=direction===0?1.25:direction===1?1.04:direction===2?1.22:1.05;
 const scale=interpolate(frame,[0,durationInFrames],[startScale,endScale],{extrapolateRight:'clamp'});
 const panX=interpolate(frame,[0,durationInFrames],direction%2===0?[-3.2,3.2]:[3.2,-3.2],{extrapolateRight:'clamp'});
 const panY=interpolate(frame,[0,durationInFrames],direction<2?[2.2,-2.2]:[-2.2,2.2],{extrapolateRight:'clamp'});
 const titleOpacity=showTitle?interpolate(frame,[0,10,92,110],[0,1,1,0],{extrapolateRight:'clamp'}):0;
 const focusBlur=interpolate(frame,[0,6,16],[9,2,0],{extrapolateRight:'clamp'});
 const titleSize=scene.title.length>22?54:scene.title.length>15?64:76;
 return <AbsoluteFill style={{background:'#101d29',overflow:'hidden'}}>
  <AbsoluteFill>
   <Img src={staticFile(`images/shot-${String(shot.order).padStart(2,'0')}.png`)} style={{width:'100%',height:'100%',objectFit:'cover',transform:`translate3d(${panX}%,${panY}%,0) scale(${scale})`,filter:'saturate(1.08) contrast(1.04)'}}/>
  </AbsoluteFill>
  <AbsoluteFill style={{backdropFilter:`blur(${focusBlur}px)`,background:'linear-gradient(180deg,rgba(5,13,22,.12) 0%,rgba(5,13,22,0) 42%,rgba(5,13,22,.72) 100%)'}}/>
  <AbsoluteFill style={{boxShadow:'inset 0 0 180px rgba(0,0,0,.38)',pointerEvents:'none'}}/>
  {showTitle&&<AbsoluteFill style={{alignItems:'center',justifyContent:'space-between',padding:'120px 62px 120px',textAlign:'center',pointerEvents:'none',opacity:titleOpacity}}>
   <div style={{fontSize:23,fontWeight:900,letterSpacing:6,color:scene.accent,textShadow:'0 3px 16px #07111a'}}>{scene.eyebrow}</div>
   <div style={{width:'100%',marginBottom:170}}>
    <div style={{fontFamily:'Arial,sans-serif',fontSize:titleSize,fontWeight:900,lineHeight:1.06,letterSpacing:1,color:'#fff0d2',textShadow:'0 6px 28px rgba(0,0,0,.85)'}}>{scene.title}</div>
    <div style={{fontSize:34,fontWeight:700,color:scene.accent,marginTop:24,lineHeight:1.22,textShadow:'0 4px 18px rgba(0,0,0,.9)'}}>{scene.sub}</div>
   </div>
  </AbsoluteFill>}
  {globalIndex>0&&<Audio src={staticFile('sfx/whoosh.wav')} volume={0.42}/>}
  {globalIndex>0&&globalIndex%6===0&&<Audio src={staticFile('sfx/impact.wav')} volume={0.34}/>}
  {globalIndex>0&&globalIndex%5===0&&<Audio src={staticFile('sfx/spark.wav')} volume={0.28}/>}
 </AbsoluteFill>;
};

export const Matusalen:React.FC=()=>{
 const {durationInFrames}=useVideoConfig();
 if(scenes.length!==6||scenes.some(s=>s.shots?.length!==3)) throw new Error('El episodio necesita 18 imágenes originales (3 por escena).');
 const weights=scenes.map(s=>Math.max(1,s.duration));
 const totalWeight=weights.reduce((a,b)=>a+b,0);
 const totalSequenceFrames=durationInFrames+17*transitionFrames;
 const shots=scenes.flatMap((scene)=>scene.shots.map(shot=>({scene,shot,weight:Math.max(1,scene.duration)/3})));
 let assigned=0;
 const durations=shots.map((entry,index)=>{
  if(index===shots.length-1)return totalSequenceFrames-assigned;
  const value=Math.max(transitionFrames+2,Math.round(totalSequenceFrames*entry.weight/totalWeight));
  assigned+=value;return value;
 });
 return <AbsoluteFill style={{background:'#101d29'}}>
  <TransitionSeries>
   {shots.flatMap((entry,index)=>{
    const sequence=<TransitionSeries.Sequence key={`shot-${entry.shot.order}`} durationInFrames={durations[index]}>
     <Shot scene={entry.scene} shot={entry.shot} globalIndex={index} showTitle={entry.shot.order%3===1}/>
    </TransitionSeries.Sequence>;
    const transition=index<shots.length-1?<TransitionSeries.Transition key={`transition-${index}`} presentation={index%3===1?slide({direction:index%2===0?'from-left':'from-right'}):fade()} timing={linearTiming({durationInFrames:transitionFrames})}/>:null;
    return transition?[sequence,transition]:[sequence];
   })}
  </TransitionSeries>
  <Audio src={staticFile('audio/narracion.mp3')}/>
 </AbsoluteFill>;
};
