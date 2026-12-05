import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {scenes as generatedScenes} from './generated-scenes';
import {BabelIllustration} from './BabelIllustration';

type SceneData = {
  start: number; duration: number; order: number;
  eyebrow: string; title: string; sub: string; accent: string;
};

const scenes = generatedScenes as unknown as SceneData[];
const W = 1080, H = 1920;

const Cloud: React.FC<{x:number;y:number;s?:number}> = ({x,y,s=1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#d9d4c4" stroke="#172b36" strokeWidth="9" strokeLinejoin="round">
    <path d="M-130 35 Q-150 -35 -82 -48 Q-55 -125 18 -91 Q74 -145 119 -74 Q192 -83 194 -10 Q246 34 192 65 H-100 Q-146 64 -130 35Z"/>
  </g>
);
const Person: React.FC<{x:number;y:number;s?:number;color?:string}> = ({x,y,s=1,color="#d7b477"}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#142833" strokeWidth="9" strokeLinejoin="round">
    <circle cy="-95" r="42" fill="#c58c68"/>
    <path d="M-43 -105 Q-28 -164 22 -145 Q56 -125 40 -78 Q12 -103 -43 -105Z" fill="#40352e"/>
    <path d="M-50 -48 Q0 -78 50 -48 L88 155 L-85 155Z" fill={color}/>
    <path d="M-35 -35 L0 75 L36 -35" fill="none" stroke="#f1dfb8" strokeWidth="8"/>
    <path d="M-70 155 L-85 225 M70 155 L85 225" stroke="#142833" strokeWidth="17"/>
  </g>
);
const Waves: React.FC<{frame:number; y:number; color?:string}> = ({frame,y,color="#4c8b9a"}) => {
  const shift = (frame*6)%180;
  return <g transform={`translate(${-shift} 0)`} fill="none" stroke={color} strokeWidth="13" strokeLinecap="round">
    {Array.from({length:8},(_,i)=><path key={i} d={`M${i*180} ${y+Math.sin((frame+i*9)/10)*18} q45 -35 90 0 t90 0`}/>)}
    <path d={`M0 ${y+65} Q240 ${y+25} 480 ${y+65} T960 ${y+65} T1440 ${y+65}`} opacity=".45"/>
  </g>;
};
const Raindrops: React.FC<{frame:number}> = ({frame}) => <g fill="#9ed1d5" opacity=".95">
  {Array.from({length:34},(_,i)=>{
    const x=(i*83+40)%1080, y=((i*137+frame*21)%760)+420;
    return <path key={i} d={`M${x} ${y} q-20 32 0 48 q20 -16 0 -48`} />;
  })}
</g>;

const SceneIllustration: React.FC<{kind:number;frame:number}> = ({kind,frame}) => {
  const drift = Math.sin(frame/22)*48;
  return <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute",inset:0,transform:`scale(${1.045+Math.sin(frame/48)*0.035}) translate(${Math.sin(frame/27)*15}px,${Math.cos(frame/39)*12}px)`,transformOrigin:"center"}}>
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#142a3a"/><stop offset="1" stopColor="#456777"/></linearGradient>
      <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b58a58"/><stop offset="1" stopColor="#594a3c"/></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#bg)"/>
    <circle cx="830" cy="420" r="190" fill="#e7c98f" opacity=".2"/>
    {kind===0 && <>
      <Cloud x={260+drift} y={490} s={1.1}/><Cloud x={850-drift} y={620} s={.8}/>
      <path d="M0 1220 Q260 1070 520 1200 T1080 1160 V1920 H0Z" fill="url(#ground)" stroke="#172b36" strokeWidth="10"/>
      <path d="M0 1420 Q280 1290 560 1420 T1080 1370" fill="none" stroke="#d8b47b" strokeWidth="16"/>
      <Person x={540+Math.sin(frame/17)*22} y={1190+Math.sin(frame/11)*8} s={1.25}/>
      <g fill="#f0d49c" fontSize="90" fontWeight="bold"><text x="170" y="900">?</text><text x="850" y="1040">?</text></g>
    </>}
    {kind===1 && <>
      <circle cx="540" cy="630" r="170" fill="#edce91" opacity=".85"/>
      <path d="M0 1180 Q260 1030 540 1170 T1080 1120 V1920 H0Z" fill="#557b5c" stroke="#172b36" strokeWidth="10"/>
      <path d="M0 1430 Q300 1290 600 1430 T1080 1390 V1920 H0Z" fill="#345a4a"/>
      {Array.from({length:9},(_,i)=><g key={i} transform={`translate(${100+i*115} 0)`}><path d={`M0 1370 Q-25 1200 0 1100`} stroke="#243d32" strokeWidth="18" fill="none"/><circle cx="0" cy="1080" r={55+(i%3)*12} fill={i%2?"#73936a":"#8aa36d"} stroke="#203b32" strokeWidth="8"/></g>)}
      {Array.from({length:12},(_,i)=><path key={i} d={`M${90+i*82} 1500 q-35 -85 0 -150 q35 65 0 150`} fill="none" stroke="#c5d7b3" strokeWidth="9" opacity=".75" transform={`translate(0 ${-((frame*2+i*30)%150)})`}/>)}
      <Person x={550+Math.sin(frame/19)*18} y={1270+Math.sin(frame/13)*7} s={.8} color="#c9a36f"/>
    </>}
    {kind===2 && <>
      <path d="M0 1180 Q260 1080 540 1180 T1080 1150 V1920 H0Z" fill="#b9976d" stroke="#172b36" strokeWidth="10"/>
      <path d="M0 1350 Q250 1260 540 1350 T1080 1310 V1920 H0Z" fill="#4b8c9a" stroke="#172b36" strokeWidth="10"/>
      <Waves frame={frame} y={1430}/>
      <path d="M0 1150 Q260 1050 520 1150 T1080 1110" fill="none" stroke="#f1d8a7" strokeWidth="16"/>
      <g fill="#e6c78f" stroke="#172b36" strokeWidth="8"><circle cx="250" cy="850" r="95"/><circle cx="820" cy="760" r="65"/></g>
      <text x="540" y="610" fill="#f5e5c7" fontSize="44" fontWeight="bold" textAnchor="middle" letterSpacing="8">TIERRA Y MARES</text>
    </>}
    {kind===3 && <>
      <Cloud x={540+drift} y={650} s={1.8}/>
      <Raindrops frame={frame}/>
      <path d="M0 1320 Q260 1240 540 1320 T1080 1280 V1920 H0Z" fill="#5b7b72" stroke="#172b36" strokeWidth="10"/>
      <Person x={540+Math.sin(frame/16)*20} y={1270+Math.sin(frame/10)*9} s={.95}/>
      <g fill="#9ed1d5" opacity=".65"><ellipse cx="540" cy={1550} rx="380" ry="45"/></g>
    </>}
    {kind===4 && <>
      <Cloud x={230-drift} y={470} s={1.2}/><Cloud x={800+drift} y={570} s={1.5}/>
      <Raindrops frame={frame}/>
      <rect x="0" y="1170" width="1080" height="750" fill="#39758a" opacity=".9"/>
      <Waves frame={frame} y={1330} color="#a5d5d8"/><Waves frame={frame+30} y={1580} color="#8fc2ce"/>
      <g transform={`translate(540 ${1030+Math.sin(frame/9)*22}) rotate(${Math.sin(frame/18)*2})`} stroke="#172b36" strokeWidth="12" strokeLinejoin="round">
        <path d="M-340 0 L340 0 L245 190 H-245Z" fill="#a9794e"/>
        <path d="M-245 -5 L-180 -180 H180 L245 -5Z" fill="#d7b77e"/>
        <path d="M-85 -180 V-320 H85 V-180" fill="#b98d5b"/>
        <path d="M-340 0 H340" stroke="#f0d7a6" strokeWidth="15"/>
      </g>
    </>}
    {kind===5 && <>
      <circle cx="540" cy="930" r="360" fill="#4b8992" stroke="#172b36" strokeWidth="18"/>
      <path d="M300 700 Q390 610 480 690 L500 820 L390 900 L280 840Z M600 650 Q760 640 800 780 L720 890 L620 850 L570 760Z M400 1020 L540 960 L650 1040 L610 1190 L450 1210Z" fill="#78956a" stroke="#172b36" strokeWidth="10"/>
      <path d="M200 960 Q540 900 880 960" fill="none" stroke="#b9dfe0" strokeWidth="13" opacity=".8"/>
      <g fill="#f0d49c" fontSize="80" fontWeight="bold"><text x="140" y="500">?</text><text x="850" y="1320">?</text></g>
      <path d="M0 1510 Q270 1430 540 1510 T1080 1480 V1920 H0Z" fill="#203b49"/>
    </>}
  </svg>;
};

const cameraPlans: [number,number,number][][] = [
 [[540,960,1.04],[540,650,1.34],[540,1110,1.28],[540,350,1.32],[540,1390,1.28],[540,650,1.48],[540,960,1.08]],
 [[540,960,1.04],[540,1120,1.36],[210,1320,1.3],[850,1320,1.3],[820,1080,1.38],[540,1120,1.5],[540,960,1.08]],
 [[540,960,1.04],[540,1040,1.38],[540,720,1.35],[900,620,1.4],[540,1450,1.3],[540,1040,1.5],[540,960,1.08]],
 [[540,960,1.04],[540,680,1.35],[270,1160,1.34],[730,1160,1.34],[540,1480,1.3],[540,680,1.48],[540,960,1.08]],
 [[540,960,1.04],[540,950,1.34],[540,1430,1.34],[180,1220,1.32],[880,660,1.35],[540,950,1.48],[540,960,1.08]],
 [[540,960,1.04],[540,670,1.35],[430,1420,1.35],[650,1420,1.35],[540,1120,1.38],[540,1420,1.48],[540,960,1.08]]
];
const Scene: React.FC<{v:SceneData;camera:[number,number,number];showText:boolean}> = ({v,camera,showText}) => {
 const frame=useCurrentFrame();
 const [fx,fy,scale]=camera, tx=(540-fx)*(scale-1), ty=(960-fy)*(scale-1);
 const enter=interpolate(frame,[0,10],[0,1],{extrapolateRight:"clamp"});
 const titleOpacity=showText?enter*interpolate(frame,[0,65,82],[1,1,0],{extrapolateRight:"clamp"}):0;
 const titleSize=v.title.length>22?48:v.title.length>15?58:72;
 return <AbsoluteFill style={{background:"#142a3a",color:"#fff0d2",overflow:"hidden"}}>
  <div style={{position:"absolute",inset:0,overflow:"hidden"}}>
   <div style={{position:"absolute",inset:0,transform:`translate(${tx}px,${ty}px) scale(${scale})`,transformOrigin:"center center"}}>
    <BabelIllustration kind={v.order-1} frame={frame}/>
   </div>
  </div>
  <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(9,20,29,.12) 0%,rgba(9,20,29,0) 42%,rgba(9,20,29,.72) 100%)"}}/>
  <AbsoluteFill style={{alignItems:"center",justifyContent:"space-between",padding:"130px 64px 105px",textAlign:"center",pointerEvents:"none"}}>
   <div style={{fontSize:22,fontWeight:800,letterSpacing:5,color:v.accent,opacity:titleOpacity}}>{v.eyebrow}</div>
   <div style={{width:"100%",transform:`translateY(${interpolate(frame,[0,20],[35,0],{extrapolateRight:"clamp"})}px)`,opacity:titleOpacity,marginTop:80}}>
    <div style={{fontFamily:"Arial,sans-serif",fontSize:titleSize,fontWeight:900,lineHeight:1.08,letterSpacing:1,textShadow:"0 5px 25px #08131b"}}>{v.title}</div>
    <div style={{fontSize:34,fontWeight:700,color:v.accent,marginTop:28,lineHeight:1.25,textShadow:"0 3px 15px #08131b"}}>{v.sub}</div>
   </div>
  </AbsoluteFill>
 </AbsoluteFill>;
};

export const Matusalen:React.FC=()=> {
 const {durationInFrames}=useVideoConfig();
 const weights=scenes.map(v=>Math.max(1,v.duration));
 const totalWeight=weights.reduce((sum,n)=>sum+n,0);
 let cursor=0;
 const shotsPerScene=7;
 const sequences:React.ReactNode[]=[];
 scenes.forEach((v,i)=>{
  const sceneDuration=i===scenes.length-1?durationInFrames-cursor:Math.round(durationInFrames*weights[i]/totalWeight);
  const baseShot=Math.floor(sceneDuration/shotsPerScene);
  for(let shot=0;shot<shotsPerScene;shot++){
   const duration=shot===shotsPerScene-1?sceneDuration-baseShot*(shotsPerScene-1):baseShot;
   sequences.push(<Sequence key={`${i}-${shot}`} from={cursor} durationInFrames={duration}>
    <Scene v={v} camera={cameraPlans[i][shot]} showText={shot===0}/>
   </Sequence>);
   cursor+=duration;
  }
 });
 return <AbsoluteFill style={{background:"#142a3a"}}>
  {sequences}
  <Audio src={staticFile("audio/narracion.mp3")}/>
 </AbsoluteFill>;
};
