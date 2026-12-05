import React from 'react';

type Props = {kind:number; frame:number};
const Worker:React.FC<{x:number;y:number;s?:number;phase:number;color?:string}> = ({x,y,s=1,phase,color="#c99b65"}) => {
  const step = Math.sin(phase/5);
  const travel = ((phase*1.6)%190)-95;
  return (
    <g transform={"translate("+(x+travel)+" "+(y+Math.abs(step)*7)+") scale("+s+")"} stroke="#172b36" strokeWidth="7" strokeLinejoin="round">
      <circle cy="-58" r="25" fill="#c58c68"/>
      <path d="M-25 -65 Q-20 -100 12 -91 Q34 -82 27 -52Z" fill="#46372d"/>
      <path d="M-32 -25 Q0 -43 32 -25 L48 75 H-45Z" fill={color}/>
      <path d="M-27 -12 L-65 35" fill="none" stroke="#c58c68" strokeWidth="13" strokeLinecap="round" transform={"rotate("+(step*34)+" -27 -12)"}/>
      <g transform={"rotate("+(-step*42)+" 27 -12)"}>
        <path d="M27 -12 L62 -42" fill="none" stroke="#c58c68" strokeWidth="13" strokeLinecap="round"/>
        <rect x="52" y="-61" width="48" height="28" rx="3" fill="#bd7950" stroke="#593f32" strokeWidth="5"/>
      </g>
      <path d="M-28 75 L-35 112" fill="none" stroke="#26343a" strokeWidth="13" transform={"rotate("+(step*32)+" -28 75)"}/>
      <path d="M28 75 L35 112" fill="none" stroke="#26343a" strokeWidth="13" transform={"rotate("+(-step*32)+" 28 75)"}/>
    </g>
  );
};
const Brick:React.FC<{x:number;y:number;w?:number}> = ({x,y,w=82}) => <rect x={x} y={y} width={w} height="36" rx="3" fill="#bd7950" stroke="#593f32" strokeWidth="6"/>;
const Tower:React.FC<{frame:number;progress:number}> = ({frame,progress}) => {
 const rows=Math.max(2,Math.floor(progress));
 return <g transform="translate(540 0)" stroke="#563c30" strokeWidth="8" strokeLinejoin="round">
  {Array.from({length:rows},(_,i)=>{
   const width=610-i*47, y=1330-i*92;
   return <g key={i}><path d={`M${-width/2} ${y} L${width/2} ${y} L${width/2-20} ${y-88} L${-width/2+20} ${y-88}Z`} fill={i%2?"#bd8054":"#d29a64"}/>
    <path d={`M${-width/2+20} ${y-48} H${width/2-20}`} stroke="#80543d" strokeWidth="5"/>
   </g>;
  })}
  <path d={`M-330 1330 L330 1330 L260 1450 H-260Z`} fill="#a86f4c"/>
  <path d={`M-170 ${1330-rows*92} L0 ${1110-rows*92} L170 ${1330-rows*92}`} fill="#d6a36e" opacity=".9"/>
  <g transform={`translate(${Math.sin(frame/12)*18} 0)`}><Worker x={-390} y={1320} s={.72} phase={frame}/><Worker x={390} y={1320} s={.72} phase={frame+8}/></g>
 </g>;
};
export const BabelIllustration:React.FC<Props> = ({kind,frame}) => {
 const drift=Math.sin(frame/24)*35;
 return <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute",inset:0,transform:`scale(${1.04+Math.sin(frame/45)*.025}) translate(${Math.sin(frame/28)*12}px,${Math.cos(frame/37)*10}px)`,transformOrigin:"center"}}>
  <defs>
   <linearGradient id="babelSky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#152b3c"/><stop offset="1" stopColor="#a36f50"/></linearGradient>
   <linearGradient id="babelSand" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#d0a16a"/><stop offset="1" stopColor="#75513d"/></linearGradient>
  </defs>
  <rect width="1080" height="1920" fill="url(#babelSky)"/>
  <circle cx="830" cy="390" r="165" fill="#f1ce91" opacity=".24"/>
  <path d="M0 1240 Q250 1120 520 1220 T1080 1180 V1920 H0Z" fill="url(#babelSand)" stroke="#46382f" strokeWidth="10"/>
  <path d="M0 1450 Q260 1360 540 1440 T1080 1390" fill="none" stroke="#e0b77d" strokeWidth="12" opacity=".65"/>
  {kind===0 && <>
   <g fill="#d9ad76" stroke="#513e32" strokeWidth="9"><path d="M90 1190 V900 H270 V1190Z"/><path d="M300 1190 V820 H520 V1190Z"/><path d="M560 1190 V930 H760 V1190Z"/><path d="M790 1190 V1010 H990 V1190Z"/></g>
   {Array.from({length:18},(_,i)=><Worker key={i} x={90+(i*137)%900} y={1350+(i%3)*100} s={.48} phase={frame+i*3} color={i%2?"#bd8054":"#d7b477"}/>)}
   <path d="M0 1530 Q540 1450 1080 1530" fill="none" stroke="#4f6e65" strokeWidth="18"/>
  </>}
  {kind===1 && <>
   <path d="M0 1220 Q240 1100 470 1210 T1080 1170" fill="none" stroke="#e2bd87" strokeWidth="12"/>
   <g transform={`translate(${drift} 0)`} fill="#b77d53" stroke="#533d31" strokeWidth="9"><path d="M90 1210 V1000 H260 V1210Z"/><path d="M780 1210 V960 H980 V1210Z"/><path d="M125 1000 L175 910 L225 1000Z"/><path d="M820 960 L880 865 L940 960Z"/></g>
   <Tower frame={frame} progress={2+Math.min(4,frame/38)}/>
   <g fill="#e6c28c" fontSize="44" fontWeight="bold"><text x="115" y="700">UNA SOLA LENGUA</text></g>
  </>}
  {kind===2 && <>
   <Tower frame={frame} progress={2+Math.min(8,frame/24)}/>
   {Array.from({length:7},(_,i)=><g key={i} transform={"translate("+(130+i*135+Math.sin(frame/16+i)*12)+" "+(1470+(i%2)*42)+")"}><Brick x={-30} y={0}/><Brick x={-30} y={42}/></g>)}
   {Array.from({length:5},(_,i)=><g key={"moving-"+i} transform={"translate("+(120+((frame*3+i*205)%850))+" "+(1110+Math.sin(frame/8+i)*95)+") rotate("+(Math.sin(frame/9+i)*18)+")"}><Brick x={-28} y={0}/></g>)}
   <Worker x={170+Math.sin(frame/9)*8} y={1330} s={.9} phase={frame}/>
   <Worker x={880-Math.sin(frame/9)*8} y={1340} s={.9} phase={frame+7}/>
   <g fill="#f2d29a"><circle cx={170+Math.sin(frame/9)*8} cy="1205" r="15"/><circle cx="880" cy="1210" r="15"/></g>
  </>}
  {kind===3 && <>
   <Tower frame={frame} progress={10+Math.min(1,frame/90)}/>
   <path d="M540 150 Q420 430 540 720 Q660 430 540 150Z" fill="#f5dca5" opacity=".13"/>
   {Array.from({length:7},(_,i)=><g key={i} transform={"translate("+(120+i*140+(i%2===0?-1:1)*Math.min(180,frame*1.35))+" "+(760+Math.sin(frame/7+i)*28)+")"}><circle r="44" fill="#d9a875" stroke="#26343a" strokeWidth="8"/><path d="M-45 60 Q0 25 45 60 L65 220 H-65Z" fill="#c18a5c" stroke="#26343a" strokeWidth="8"/><path d="M-18 5 Q0 18 18 5" fill="none" stroke="#51372d" strokeWidth="7"/><path d="M-95 -90 Q-45 -145 0 -90 Q45 -145 95 -90" fill="none" stroke="#f2d49d" strokeWidth="8" strokeLinecap="round"/></g>)}
   {Array.from({length:5},(_,i)=><g key={i} transform={`translate(${170+i*185} 520)`}><path d="M-38 0 Q-55 -52 0 -70 Q55 -52 38 0Z" fill="#e9c98d"/><text y="-20" textAnchor="middle" fontSize="42" fill="#6b4938" fontWeight="bold">{["א","A","文","Ω","Ж"][i]}</text></g>)}
  </>}
  {kind===4 && <>
   <path d="M540 450 L540 1150" stroke="#e7c88f" strokeWidth="8" strokeDasharray="18 22" opacity=".6"/>
   <Tower frame={frame} progress={6-Math.min(3,frame/75)}/>
   {Array.from({length:8},(_,i)=><g key={i} transform={"translate("+(80+i*135+(i<4?-1:1)*Math.min(130,frame*1.15))+" 0)"}><path d={`M540 1330 Q${(i-3.5)*110} 1430 ${(i-3.5)*150} 1750`} fill="none" stroke="#f0d2a0" strokeWidth="9" strokeDasharray="20 18" opacity=".85"/><Worker x={0} y={1450+(i%2)*90} s={.42} phase={frame+i*4}/></g>)}
   <g fill="#f3d59d" fontSize="58" fontWeight="bold"><text x="540" y="670" textAnchor="middle">SE DISPERSARON</text></g>
  </>}
  {kind===5 && <>
   <circle cx="540" cy="990" r="330" fill="#3c7880" stroke="#243b42" strokeWidth="18"/>
   <path d="M280 850 Q360 730 480 800 L520 950 L430 1060 L300 1000Z M590 750 Q760 720 820 880 L730 1010 L620 980 L560 860Z M420 1080 L550 1010 L660 1120 L620 1240 L470 1250Z" fill="#9b9a68" stroke="#39443a" strokeWidth="10"/>
   <path d="M540 620 L540 380 M540 620 L300 500 M540 620 L780 500 M540 620 L330 1190 M540 620 L750 1190" stroke="#f0d29b" strokeWidth="8" strokeDasharray="16 18" opacity=".8"/>
   <Tower frame={frame} progress={5}/>
   {Array.from({length:6},(_,i)=><g key={"caravan-"+i} transform={"translate("+((i*175+frame*1.7)%1180-50)+" "+(1320+(i%2)*105)+")"}><circle cx="0" cy="0" r="17" fill="#c58c68" stroke="#172b36" strokeWidth="6"/><path d="M-24 24 H24 L34 78 H-34Z" fill={i%2?"#c18a5c":"#d7b477"} stroke="#172b36" strokeWidth="6"/><path d="M-50 82 Q0 65 50 82" stroke="#f0d29b" strokeWidth="6" fill="none"/></g>)}
   <g fill="#f5dba9" fontSize="62" fontWeight="bold"><text x="540" y="300" textAnchor="middle">BABEL</text></g>
  </>}
 </svg>;
};
