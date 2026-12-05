import React from 'react';
import {AbsoluteFill,Audio,Img,interpolate,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {TransitionSeries,linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {scenes as scenesValientes} from './generated-scenes-valientes';
const transitionFrames=18;
const Shot:React.FC<{scene:any;shot:any;index:number;showTitle:boolean}>=({scene,shot,index,showTitle})=>{
 const frame=useCurrentFrame();const {durationInFrames}=useVideoConfig();const mode=index%4;
 const from=mode===0?1.035:mode===1?1.20:mode===2?1.10:1.22;const to=mode===0?1.20:mode===1?1.035:mode===2?1.22:1.04;
 const scale=interpolate(frame,[0,durationInFrames],[from,to],{extrapolateRight:'clamp'});
 const x=interpolate(frame,[0,durationInFrames],mode%2===0?[-2.8,2.8]:[2.8,-2.8],{extrapolateRight:'clamp'});
 const y=interpolate(frame,[0,durationInFrames],mode<2?[1.8,-1.8]:[-1.8,1.8],{extrapolateRight:'clamp'});
 const opacity=showTitle?interpolate(frame,[0,12,100,125],[0,1,1,0],{extrapolateRight:'clamp'}):0;
 return <AbsoluteFill style={{background:'#101d29',overflow:'hidden'}}>
  <Img src={staticFile('images/shot-'+String(shot.order).padStart(2,'0')+'.png')} style={{width:'100%',height:'100%',objectFit:'cover',transform:'translate3d('+x+'%,'+y+'%,0) scale('+scale+')',filter:'saturate(1.08) contrast(1.06)'}}/>
  <AbsoluteFill style={{background:'linear-gradient(180deg,rgba(5,13,22,.16),rgba(5,13,22,0) 40%,rgba(5,13,22,.78))',boxShadow:'inset 0 0 170px rgba(0,0,0,.35)'}}/>
  {showTitle&&<AbsoluteFill style={{justifyContent:'space-between',alignItems:'center',padding:'110px 58px 135px',textAlign:'center',opacity,pointerEvents:'none'}}>
   <div style={{fontSize:22,fontWeight:900,letterSpacing:5,color:scene.accent,textShadow:'0 3px 18px #07111a'}}>{scene.eyebrow}</div>
   <div style={{width:'100%',marginBottom:155}}><div style={{fontFamily:'Arial,sans-serif',fontSize:scene.title.length>20?53:scene.title.length>14?62:76,fontWeight:900,lineHeight:1.06,letterSpacing:1,color:'#fff0d2',textShadow:'0 6px 28px rgba(0,0,0,.9)'}}>{scene.title}</div><div style={{fontSize:32,fontWeight:700,color:scene.accent,marginTop:22,lineHeight:1.2,textShadow:'0 4px 18px rgba(0,0,0,.95)'}}>{scene.sub}</div></div>
  </AbsoluteFill>}
  {index>0&&<Audio src={staticFile('sfx/whoosh.wav')} volume={0.40}/>}
  {index>0&&index%6===0&&<Audio src={staticFile('sfx/impact.wav')} volume={0.32}/>}
  {index>0&&index%5===0&&<Audio src={staticFile('sfx/spark.wav')} volume={0.25}/>}
 </AbsoluteFill>;
};
export const Valientes:React.FC=()=>{
 const {durationInFrames}=useVideoConfig();const entries=scenesValientes.flatMap(scene=>scene.shots.map(shot=>({scene,shot})));
 const total=durationInFrames+(entries.length-1)*transitionFrames;const weights=entries.map(e=>e.scene.duration/3);const sum=weights.reduce((a,b)=>a+b,0);let used=0;
 const durations=entries.map((e,i)=>{if(i===entries.length-1)return total-used;const v=Math.round(total*weights[i]/sum);used+=v;return v;});
 return <AbsoluteFill style={{background:'#101d29'}}><TransitionSeries>{entries.flatMap((e,i)=>{const seq=<TransitionSeries.Sequence key={'v-'+i} durationInFrames={durations[i]}><Shot scene={e.scene} shot={e.shot} index={i} showTitle={e.shot.order%3===1}/></TransitionSeries.Sequence>;const trans=i<entries.length-1?<TransitionSeries.Transition key={'t-'+i} presentation={i%3===1?slide({direction:i%2===0?'from-left':'from-right'}):fade()} timing={linearTiming({durationInFrames:transitionFrames})}/>:null;return trans?[seq,trans]:[seq];})}</TransitionSeries><Audio src={staticFile('audio/narracion.mp3')}/></AbsoluteFill>;
};
