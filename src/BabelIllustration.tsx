import React from 'react';

type Props = {kind:number; frame:number};
const Human:React.FC<{x:number;y:number;s?:number;phase:number;color?:string}> = ({x,y,s=1,phase,color="#d7b477"}) => {
  const step=Math.sin(phase/5);
  return <g transform={`translate(${x+Math.sin(phase/28)*12} ${y+Math.abs(step)*5}) scale(${s})`} stroke="#172b36" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round">
    <circle cy="-112" r="48" fill="#bd8968"/>
    <path d="M-48 -120 Q-35 -177 18 -162 Q57 -145 43 -93 Q12 -120 -48 -120Z" fill="#493a32"/>
    <path d="M-55 -55 Q0 -82 55 -55 L82 130 H-82Z" fill={color}/>
    <path d="M-45 -38 L-95 50" fill="none" stroke="#bd8968" strokeWidth="22" transform={`rotate(${step*25} -45 -38)`}/>
    <path d="M45 -38 L95 50" fill="none" stroke="#bd8968" strokeWidth="22" transform={`rotate(${-step*25} 45 -38)`}/>
    <path d="M-42 130 L-55 235 M42 130 L55 235" fill="none" stroke="#27343a" strokeWidth="24" transform={`rotate(${step*10} 0 130)`}/>
  </g>;
};
const Hills:React.FC<{y?:number}> = ({y=1280}) => <g><path d={`M0 ${y+80} Q260 ${y-100} 520 ${y+40} T1080 ${y+10} V1920 H0Z`} fill="#a9825c" stroke="#172b36" strokeWidth="10"/><path d={`M0 ${y+230} Q280 ${y+80} 560 ${y+220} T1080 ${y+170} V1920 H0Z`} fill="#5d7056"/></g>;
const Star:React.FC<{x:number;y:number;r:number;phase:number}> = ({x,y,r,phase}) => <circle cx={x} cy={y+Math.sin(phase/12+x)*9} r={r} fill="#f2d69e" opacity=".85"/>;

export const BabelIllustration:React.FC<Props> = ({kind,frame}) => {
 const drift=Math.sin(frame/24)*28;
 return <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute",inset:0,transform:`scale(${1.035+Math.sin(frame/45)*.02}) translate(${Math.sin(frame/28)*10}px,${Math.cos(frame/37)*8}px)`,transformOrigin:"center"}}>
  <defs>
   <linearGradient id="preFloodSky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#142a3a"/><stop offset=".62" stopColor="#6b7770"/><stop offset="1" stopColor="#c49a68"/></linearGradient>
   <linearGradient id="goldLight" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f4dfa9" stopOpacity=".9"/><stop offset="1" stopColor="#d49c5c" stopOpacity=".08"/></linearGradient>
  </defs>
  <rect width="1080" height="1920" fill="url(#preFloodSky)"/>
  <circle cx={820+drift} cy="430" r="190" fill="#f2d39a" opacity=".22"/>
  {Array.from({length:22},(_,i)=><Star key={i} x={(i*193+45)%1040} y={220+(i*97)%560} r={i%3===0?7:4} phase={frame+i*5}/>)}
  {kind===0 && <>
    <circle cx="540" cy="860" r="350" fill="url(#goldLight)" opacity=".42"/>
    <Hills y={1270}/>
    <Human x={390+Math.sin(frame/18)*15} y={1270} s={1.12} phase={frame}/>
    <Human x={700+Math.sin(frame/18+2)*15} y={1290} s={1.05} phase={frame+9} color="#b77f58"/>
    <g fill="#f4e2bc" fontSize="68" fontWeight="bold" textAnchor="middle"><text x="540" y="660">¿CUERPOS</text><text x="540" y="745">EXTRAORDINARIOS?</text></g>
    <path d="M540 790 V940" stroke="#e9c88f" strokeWidth="8" strokeDasharray="14 18" opacity=".8"/>
  </>}
  {kind===1 && <>
    <Hills y={1300}/>
    <Human x={540} y={1300} s={1.12} phase={frame}/>
    <g transform={`translate(540 760) rotate(${Math.sin(frame/20)*4})`} stroke="#26343a" strokeWidth="12">
      <circle r="170" fill="#d5b17a" fillOpacity=".16"/>
      <circle r="125" fill="none" stroke="#f1d8a5" strokeWidth="14"/>
      <path d="M0 -105 V0 L80 70" fill="none" stroke="#f1d8a5" strokeWidth="16" strokeLinecap="round"/>
      <path d="M-90 -185 Q0 -245 90 -185" fill="none" stroke="#f1d8a5" strokeWidth="12"/>
    </g>
    <g fill="#f6e4c2" fontSize="52" fontWeight="bold" textAnchor="middle"><text x="540" y="480">EDADES DE SIGLOS</text><text x="540" y="555" fontSize="34">SEGÚN GÉNESIS</text></g>
  </>}
  {kind===2 && <>
    <Hills y={1320}/>
    <circle cx="540" cy="920" r="270" fill="#e9ca91" opacity=".13"/>
    <Human x={540} y={1330} s={1.45} phase={frame}/>
    <g transform={`translate(820 ${930+Math.sin(frame/12)*15})`}><circle r="95" fill="#e8ca94" opacity=".2"/><text textAnchor="middle" y="42" fontSize="190" fill="#f4dfb1" fontWeight="bold">?</text></g>
    <g fill="#f4e2bc" fontSize="50" fontWeight="bold" textAnchor="middle"><text x="540" y="430">¿ERAN INMUNES?</text><text x="540" y="505" fontSize="34">EL TEXTO NO LO DICE</text></g>
    <path d="M200 750 Q540 650 880 750" fill="none" stroke="#e8c98e" strokeWidth="8" opacity=".65"/>
  </>}
  {kind===3 && <>
    <path d="M0 1380 Q270 1200 540 1350 T1080 1310 V1920 H0Z" fill="#6c715a" stroke="#172b36" strokeWidth="10"/>
    <g transform={`translate(540 ${940+Math.sin(frame/16)*10}) rotate(-5)`} stroke="#49392e" strokeWidth="12" strokeLinejoin="round">
      <path d="M-250 -190 Q-110 -250 0 -170 Q110 -250 250 -190 V210 Q100 150 0 230 Q-110 150 -250 210Z" fill="#d8bd8b"/>
      <path d="M0 -170 V230" stroke="#9a7954" strokeWidth="8"/>
      {Array.from({length:5},(_,i)=><path key={i} d={`M${-190+i*18} ${-105+i*52} H-35 M35 ${-105+i*52} H${190-i*18}`} stroke="#92704e" strokeWidth="7" opacity=".75"/>)}
    </g>
    <Human x={250+Math.sin(frame/22)*8} y={1450} s={.65} phase={frame+3}/>
    <Human x={830+Math.sin(frame/22+2)*8} y={1450} s={.65} phase={frame+10} color="#c18b61"/>
    <g fill="#f3dfb8" fontSize="46" fontWeight="bold" textAnchor="middle"><text x="540" y="490">LO QUE SABEMOS</text><text x="540" y="555" fontSize="32">Y LO QUE ES HIPÓTESIS</text></g>
  </>}
  {kind===4 && <>
    <path d="M0 1150 Q270 1040 540 1150 T1080 1110 V1920 H0Z" fill="#467d88" stroke="#172b36" strokeWidth="10"/>
    {Array.from({length:9},(_,i)=><path key={i} d={`M${-150+i*150+((frame*3)%150)} ${1250+i*65} q55 -32 110 0 t110 0`} fill="none" stroke="#b9dce0" strokeWidth="12" strokeLinecap="round"/>)}
    <path d="M0 1020 Q540 920 1080 1020" fill="none" stroke="#f0d39a" strokeWidth="12" opacity=".8"/>
    <Human x={250} y={970} s={.7} phase={frame}/>
    <Human x={830} y={990} s={.7} phase={frame+9} color="#bb805b"/>
    <g fill="#f5e4c4" fontSize="52" fontWeight="bold" textAnchor="middle"><text x="540" y="520">DESPUÉS DEL DILUVIO</text><text x="540" y="590" fontSize="34">LAS EDADES DISMINUYEN</text></g>
  </>}
  {kind===5 && <>
    <Hills y={1320}/>
    <circle cx="540" cy="800" r="260" fill="#e9c98e" opacity=".12"/>
    <Human x={540} y={1340} s={1.35} phase={frame}/>
    <path d="M160 950 Q540 800 920 950" fill="none" stroke="#e9c98e" strokeWidth="9" strokeDasharray="16 22" opacity=".7"/>
    <g fill="#f5e5c7" fontSize="54" fontWeight="bold" textAnchor="middle"><text x="540" y="430">UN MISTERIO</text><text x="540" y="505">QUE PERMANECE</text></g>
    <g fill="#f1d49b"><circle cx={300+((frame*2)%480)} cy="1050" r="12"/><circle cx={780-((frame*1.5)%480)} cy="1130" r="9"/></g>
  </>}
 </svg>;
};
