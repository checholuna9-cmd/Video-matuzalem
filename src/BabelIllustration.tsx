import React from 'react';

type Props = {kind:number; frame:number};

const Human:React.FC<{x:number;y:number;s?:number;phase:number;color?:string;walking?:boolean}> = ({x,y,s=1,phase,color="#d7b477",walking=true}) => {
  const stride=walking?Math.sin(phase/4.2):Math.sin(phase/18)*.12;
  const arm=Math.sin(phase/4.2);
  const bob=walking?Math.abs(Math.sin(phase/4.2))*7:Math.sin(phase/15)*2;
  return <g transform={`translate(${x+Math.sin(phase/35)*5} ${y-bob}) scale(${s})`} stroke="#172b36" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="0" cy="238" rx="75" ry="13" fill="#172b36" opacity=".2" stroke="none"/>
    <g transform={`rotate(${arm*23} -48 -42)`}><path d="M-48 -42 Q-78 8 -92 65 L-76 88 Q-42 42 -20 -12" fill="#bd8968" stroke="#172b36" strokeWidth="7"/><path d="M-82 78 l-12 17" stroke="#bd8968" strokeWidth="15"/></g>
    <g transform={`rotate(${-arm*23} 48 -42)`}><path d="M48 -42 Q78 8 92 65 L76 88 Q42 42 20 -12" fill="#bd8968" stroke="#172b36" strokeWidth="7"/><path d="M82 78 l12 17" stroke="#bd8968" strokeWidth="15"/></g>
    <path d="M-55 -55 Q0 -82 55 -55 L72 126 Q0 153 -72 126Z" fill={color}/>
    <path d="M-42 120 Q-48 160 -48 177" fill="none" stroke="#27343a" strokeWidth="23" transform={`rotate(${stride*27} -42 120)`}/>
    <path d="M42 120 Q48 160 48 177" fill="none" stroke="#27343a" strokeWidth="23" transform={`rotate(${-stride*27} 42 120)`}/>
    <path d="M-48 174 l-8 55 q-2 13 12 13 h30" fill="none" stroke="#27343a" strokeWidth="22" transform={`rotate(${stride*27} -42 120)`}/>
    <path d="M48 174 l8 55 q2 13 -12 13 h-30" fill="none" stroke="#27343a" strokeWidth="22" transform={`rotate(${-stride*27} 42 120)`}/>
    <circle cy="-112" r="48" fill="#bd8968"/>
    <path d="M-48 -120 Q-35 -177 18 -162 Q57 -145 43 -93 Q12 -120 -48 -120Z" fill="#493a32"/>
    <path d="M-27 -105 q8 6 16 0 M14 -105 q8 6 16 0" fill="none" stroke="#493a32" strokeWidth="5"/>
  </g>;
};

const Hills:React.FC<{y?:number}> = ({y=1280}) => <g><path d={`M0 ${y+80} Q260 ${y-100} 520 ${y+40} T1080 ${y+10} V1920 H0Z`} fill="#a9825c" stroke="#172b36" strokeWidth="10"/><path d={`M0 ${y+230} Q280 ${y+80} 560 ${y+220} T1080 ${y+170} V1920 H0Z`} fill="#5d7056"/></g>;
const Tree:React.FC<{x:number;y:number;phase:number;s?:number}> = ({x,y,phase,s=1}) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0 Q${Math.sin(phase/18)*9} -100 0 -190" stroke="#49392e" strokeWidth="22" fill="none"/><g transform={`rotate(${Math.sin(phase/18)*5})`} fill="#66845d" stroke="#263f37" strokeWidth="8"><circle cy="-205" r="72"/><circle cx="-48" cy="-160" r="55"/><circle cx="48" cy="-158" r="58"/></g></g>;
const Dust:React.FC<{frame:number}> = ({frame}) => <g fill="#f1d49b" opacity=".65">{Array.from({length:18},(_,i)=><circle key={i} cx={(i*97+frame*1.7)%1080} cy={1120+(i*71)%550+Math.sin(frame/12+i)*12} r={i%3===0?5:3}/>)}</g>;
const Birds:React.FC<{frame:number}> = ({frame}) => <g fill="none" stroke="#263b42" strokeWidth="7" strokeLinecap="round">{Array.from({length:5},(_,i)=>{const x=(i*205+frame*2.2)%1250-80;const y=360+(i%3)*72+Math.sin(frame/12+i)*12;return <path key={i} d={`M${x-22} ${y} q22 ${-16+Math.sin(frame/5+i)*9} 44 0`}/>})}</g>;

export const BabelIllustration:React.FC<Props> = ({kind,frame}) => {
 const drift=Math.sin(frame/24)*38;
 const cloudX=(frame*1.15)%1500-250;
 return <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute",inset:0,transform:`scale(${1.025+Math.sin(frame/53)*.018}) translate(${Math.sin(frame/31)*8}px,${Math.cos(frame/43)*6}px)`,transformOrigin:"center"}}>
  <defs>
   <linearGradient id="preFloodSky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#142a3a"/><stop offset=".58" stopColor="#687d7a"/><stop offset="1" stopColor="#d0a36d"/></linearGradient>
   <linearGradient id="goldLight" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f4dfa9" stopOpacity=".9"/><stop offset="1" stopColor="#d49c5c" stopOpacity=".04"/></linearGradient>
   <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#69a4a5"/><stop offset="1" stopColor="#244e62"/></linearGradient>
   <radialGradient id="sunGlow"><stop stopColor="#ffe5ad" stopOpacity=".65"/><stop offset="1" stopColor="#f2d39a" stopOpacity="0"/></radialGradient>
  </defs>
  <rect width="1080" height="1920" fill="url(#preFloodSky)"/>
  <circle cx={820+drift} cy="430" r="330" fill="url(#sunGlow)"/>
  <circle cx={820+drift} cy="430" r="112" fill="#f2d39a" opacity=".58"/>
  <g opacity=".45" fill="#e5d6b5"><path d={`M${cloudX} 500 q70 -65 140 0 q70 -48 125 14 q-20 45 -110 34 h-145Z`}/><path d={`M${cloudX+520} 670 q55 -48 110 0 q55 -40 105 12 q-20 35 -95 27 h-120Z`}/></g>
  <Birds frame={frame}/>
  {kind===0 && <>
    <circle cx="540" cy="900" r="390" fill="url(#goldLight)" opacity=".55"/>
    <Hills y={1280}/>
    <Tree x={120} y={1370} phase={frame} s={1.1}/><Tree x={965} y={1350} phase={frame+12} s={1.25}/>
    <Human x={365+((frame*1.1)%140)} y={1270} s={1.02} phase={frame} />
    <Human x={680-((frame*.75)%110)} y={1290} s={.98} phase={frame+10} color="#b77f58"/>
    <Dust frame={frame}/>
    <g fill="#f4e2bc" fontSize="68" fontWeight="bold" textAnchor="middle"><text x="540" y="660">¿CUERPOS</text><text x="540" y="745">EXTRAORDINARIOS?</text></g>
    <path d={`M540 790 V${900+Math.sin(frame/12)*22}`} stroke="#e9c88f" strokeWidth="8" strokeDasharray="14 18" opacity=".8"/>
  </>}
  {kind===1 && <>
    <Hills y={1320}/><Tree x={150} y={1390} phase={frame} s={1.2}/><Tree x={940} y={1400} phase={frame+8}/>
    <Human x={540} y={1320} s={1.05} phase={frame}/>
    <g transform={`translate(540 760) rotate(${Math.sin(frame/20)*5})`} stroke="#26343a" strokeWidth="12">
      <circle r="188" fill="#d5b17a" fillOpacity=".12"/><circle r="137" fill="none" stroke="#f1d8a5" strokeWidth="14"/>
      <path d="M0 -105 V0 L80 70" fill="none" stroke="#f1d8a5" strokeWidth="16" strokeLinecap="round"/>
      <path d={`M-90 -185 Q0 -245 90 -185`} fill="none" stroke="#f1d8a5" strokeWidth="12"/>
      <path d={`M0 -138 Q${Math.sin(frame/9)*24} -190 0 -215`} fill="none" stroke="#f1d8a5" strokeWidth="9"/>
    </g>
    <path d={`M140 870 Q540 ${720+Math.sin(frame/22)*20} 940 870`} fill="none" stroke="#e9c98e" strokeWidth="7" strokeDasharray="12 16" opacity=".7"/>
    <g fill="#f6e4c2" fontSize="52" fontWeight="bold" textAnchor="middle"><text x="540" y="440">EDADES DE SIGLOS</text><text x="540" y="515" fontSize="34">SEGÚN GÉNESIS</text></g>
  </>}
  {kind===2 && <>
    <Hills y={1330}/><Human x={540} y={1340} s={1.35} phase={frame}/>
    <g transform={`translate(820 ${930+Math.sin(frame/12)*22}) rotate(${Math.sin(frame/18)*8})`}><circle r="115" fill="#e8ca94" opacity=".16"/><text textAnchor="middle" y="48" fontSize="200" fill="#f4dfb1" fontWeight="bold">?</text></g>
    {Array.from({length:3},(_,i)=><circle key={i} cx={540+Math.cos(frame/28+i*2.1)*(250+i*35)} cy={900+Math.sin(frame/28+i*2.1)*(180+i*20)} r="9" fill="#f6dba5" opacity=".8"/>)}
    <path d={`M200 750 Q540 ${650+Math.sin(frame/18)*24} 880 750`} fill="none" stroke="#e8c98e" strokeWidth="8" opacity=".65"/>
    <g fill="#f4e2bc" fontSize="50" fontWeight="bold" textAnchor="middle"><text x="540" y="430">¿ERAN INMUNES?</text><text x="540" y="505" fontSize="34">EL TEXTO NO LO DICE</text></g>
    <Dust frame={frame}/>
  </>}
  {kind===3 && <>
    <path d="M0 1380 Q270 1200 540 1350 T1080 1310 V1920 H0Z" fill="#6c715a" stroke="#172b36" strokeWidth="10"/>
    <g transform={`translate(540 ${940+Math.sin(frame/16)*10}) rotate(${-5+Math.sin(frame/23)*3})`} stroke="#49392e" strokeWidth="12" strokeLinejoin="round">
      <path d="M-250 -190 Q-110 -250 0 -170 Q110 -250 250 -190 V210 Q100 150 0 230 Q-110 150 -250 210Z" fill="#d8bd8b"/>
      <path d="M0 -170 V230" stroke="#9a7954" strokeWidth="8"/>
      {Array.from({length:5},(_,i)=><path key={i} d={`M${-190+i*18} ${-105+i*52} H-35 M35 ${-105+i*52} H${190-i*18}`} stroke="#92704e" strokeWidth="7" opacity=".75"/>)}
      <path d={`M-250 -190 Q-110 -250 0 -170 Q${Math.sin(frame/7)*20} -90 0 -30`} fill="#e7d3a6" opacity=".45"/>
    </g>
    <Human x={250+Math.sin(frame/22)*18} y={1450} s={.65} phase={frame+3}/>
    <Human x={830+Math.sin(frame/22+2)*18} y={1450} s={.65} phase={frame+10} color="#c18b61"/>
    <g fill="#f3dfb8" fontSize="46" fontWeight="bold" textAnchor="middle"><text x="540" y="490">LO QUE SABEMOS</text><text x="540" y="555" fontSize="32">Y LO QUE ES HIPÓTESIS</text></g>
    <Dust frame={frame}/>
  </>}
  {kind===4 && <>
    <path d="M0 1150 Q270 1040 540 1150 T1080 1110 V1920 H0Z" fill="url(#water)" stroke="#172b36" strokeWidth="10"/>
    {Array.from({length:15},(_,i)=>{const x=((i*137-frame*4)%1300+1300)%1300-110;const y=1200+i*48;return <g key={i}><path d={`M${x} ${y} q42 ${-20+Math.sin(frame/8+i)*10} 84 0 t84 0`} fill="none" stroke="#c2e2dc" strokeWidth={i%3===0?13:7} strokeLinecap="round" opacity={.35+(i%3)*.16}/><path d={`M${x+45} ${y+15} q30 -12 60 0`} stroke="#e9d6ae" strokeWidth="4" opacity=".4"/></g>})}
    <path d="M0 1020 Q540 920 1080 1020" fill="none" stroke="#f0d39a" strokeWidth="12" opacity=".8"/>
    <Human x={250} y={970} s={.7} phase={frame}/><Human x={830} y={990} s={.7} phase={frame+9} color="#bb805b"/>
    <g fill="#f5e4c4" fontSize="52" fontWeight="bold" textAnchor="middle"><text x="540" y="520">DESPUÉS DEL DILUVIO</text><text x="540" y="590" fontSize="34">LAS EDADES DISMINUYEN</text></g>
  </>}
  {kind===5 && <>
    <Hills y={1320}/><circle cx="540" cy="800" r="310" fill="url(#goldLight)" opacity=".35"/>
    <Human x={540} y={1340} s={1.3} phase={frame}/>
    <path d={`M160 950 Q540 ${800+Math.sin(frame/18)*25} 920 950`} fill="none" stroke="#e9c98e" strokeWidth="9" strokeDasharray="16 22" opacity=".7"/>
    <g fill="#f5e5c7" fontSize="54" fontWeight="bold" textAnchor="middle"><text x="540" y="430">UN MISTERIO</text><text x="540" y="505">QUE PERMANECE</text></g>
    {Array.from({length:22},(_,i)=><circle key={i} cx={(i*83+frame*1.3)%1080} cy={700+(i*97)%650+Math.sin(frame/10+i)*16} r={i%4===0?7:4} fill="#f1d49b" opacity=".75"/>)}
  </>}
 </svg>;
};
