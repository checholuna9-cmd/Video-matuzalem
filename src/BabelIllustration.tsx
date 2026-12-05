import React from 'react';

type Props = {kind:number; frame:number};
const ink="#172b36";
const gold="#e9bd72";
const cream="#f2dfb8";
const brown="#79563d";
const Human:React.FC<{x:number;y:number;s?:number;phase:number;robe?:string;pose?:number}> = ({x,y,s=1,phase,robe="#c69a68",pose=0}) => {
 const step=Math.sin(phase/5), bob=Math.abs(step)*5;
 return <g transform={"translate("+x+" "+(y-bob)+") scale("+s+")"} stroke={ink} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round">
  <circle cy="-130" r="48" fill="#bd8968"/><path d="M-48 -140 Q-28 -198 20 -180 Q58 -158 43 -108 Q10 -138 -48 -140Z" fill="#49372d"/>
  <path d="M-62 -78 Q0 -108 62 -78 L83 125 L-83 125Z" fill={robe}/>
  <path d="M-48 -64 L0 42 L48 -64" fill="none" stroke="#f0d8a6" strokeWidth="10"/>
  <g transform={"rotate("+(-pose*20+step*9)+" -60 -55)"}><path d="M-60 -55 L-100 45 L-83 68 L-35 -20" fill="#bd8968"/></g>
  <g transform={"rotate("+(pose*20-step*9)+" 60 -55)"}><path d="M60 -55 L100 45 L83 68 L35 -20" fill="#bd8968"/></g>
  <path d="M-50 125 L-58 230 M50 125 L58 230" stroke="#27343a" strokeWidth="23" transform={"rotate("+(step*22)+" -50 125)"}/>
  <path d="M-58 230 l-15 12 h45 M58 230 l15 12 h-45" fill="none" stroke="#27343a" strokeWidth="18"/>
 </g>;
};
const Stars:React.FC<{frame:number}> = ({frame}) => <g fill={gold}>{Array.from({length:18},(_,i)=><path key={i} d={"M"+(90+i*53)+" "+(230+(i%4)*75)+" l8 22 22 8 -22 8 -8 22 -8 -22 -22 -8 22 -8Z"} opacity={.4+Math.abs(Math.sin(frame/12+i))*.5} transform={"translate(0 "+(Math.sin(frame/13+i)*12)+")"}/>)}</g>;
const Sack:React.FC<{x:number;y:number;frame:number;scale?:number}> = ({x,y,frame,scale=1}) => <g transform={"translate("+x+" "+(y+Math.sin(frame/10+x)*3)+") scale("+scale+")"} stroke={ink} strokeWidth="8"><path d="M-45 -55 Q-20 -75 20 -55 L48 0 Q52 70 0 78 Q-52 70 -48 0Z" fill="#b88b58"/><path d="M-30 -52 Q0 -35 30 -52 M-35 15 Q0 28 35 15" fill="none" stroke="#e6c996" strokeWidth="6"/><path d="M-20 -64 Q0 -45 20 -64" fill="none"/></g>;
const Cow:React.FC<{x:number;y:number;thin?:boolean;frame:number}> = ({x,y,thin=false,frame}) => <g transform={"translate("+x+" "+(y+Math.sin(frame/8+x)*5)+") scale("+(thin?.78:1)+")"} stroke={ink} strokeWidth="7" strokeLinejoin="round"><path d="M-85 -45 Q-45 -100 35 -68 L75 -30 L45 15 H-65Z" fill={thin?"#8b8170":"#d6b77f"}/><path d="M-70 5 L-68 78 M35 5 L42 78" strokeWidth="13"/><path d="M65 -48 Q105 -70 105 -25 L75 -8" fill="none" strokeWidth="8"/><circle cx="70" cy="-54" r="7" fill={ink}/></g>;
};
const Grain:React.FC<{x:number;y:number;frame:number;dry?:boolean}> = ({x,y,frame,dry=false}) => <g transform={"translate("+x+" "+y+") rotate("+(Math.sin(frame/13+x)*4+(dry?24:0))+")"} stroke={dry?"#8a745b":"#d9bd79"} strokeWidth="8" fill="none" strokeLinecap="round"><path d="M0 100 Q-5 30 0 -55"/>{Array.from({length:5},(_,i)=><path key={i} d={"M0 "+(-45+i*22)+" q-35 -30 -26 -52 q32 0 26 52 M0 "+(-35+i*22)+" q35 -30 27 -52 q-32 0 -27 52"} fill={dry?"#987e5d":"#d8b36b"}/>)}</g>;
};
const Hills:React.FC<{y?:number}>=({y=1350})=><g><path d={"M0 "+y+" Q270 "+(y-180)+" 540 "+y+" T1080 "+(y-40)+" V1920 H0Z"} fill="#a9825c"/><path d={"M0 "+(y+150)+" Q260 "+(y+30)+" 540 "+(y+160)+" T1080 "+(y+100)+" V1920 H0Z"} fill="#5d7056"/></g>;

export const BabelIllustration:React.FC<Props> = ({kind,frame}) => {
 const sway=Math.sin(frame/15)*10;
 return <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute",inset:0}}>
  <defs>
   <linearGradient id="josephSky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#142a3a"/><stop offset=".65" stopColor="#526b70"/><stop offset="1" stopColor="#c49a69"/></linearGradient>
   <linearGradient id="josephGold" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f4dfa9"/><stop offset="1" stopColor="#c18c55"/></linearGradient>
  </defs>
  <rect width="1080" height="1920" fill="url(#josephSky)"/>
  <circle cx="840" cy="380" r="230" fill="#f0d39a" opacity=".14"/>
  {kind===0 && <>
   <Hills y={1330}/>
   <Stars frame={frame}/>
   <g transform={"translate(540 1030) rotate("+sway+")"}>
    <path d="M-180 20 L-150 -170 L-110 -250 L-70 -170 L-40 20 M20 20 L50 -170 L90 -250 L130 -170 L160 20" fill="none" stroke="#d8bd83" strokeWidth="15"/>
    <path d="M-110 -160 q-100 -80 -90 -155 q85 0 90 155 M90 -160 q100 -80 90 -155 q-85 0 -90 155" fill="none" stroke="#d8bd83" strokeWidth="15"/>
   </g>
   <g transform={"translate(540 650) scale("+(.9+Math.sin(frame/25)*.04)+")"}><path d="M-180 -60 Q-90 -150 0 -55 Q90 -150 180 -60 L145 210 Q0 270 -145 210Z" fill="#8c4d69" stroke={ink} strokeWidth="12"/><path d="M-145 -50 L-80 225 M-65 -90 L-20 250 M20 -90 L65 250 M100 -55 L145 220" stroke="#e4bd75" strokeWidth="24"/><path d="M-160 20 L150 20" stroke="#e7d39e" strokeWidth="18"/></g>
   <Human x={540} y={1390} s={1.05} phase={frame} robe="#a45c72"/>
   <g fill={cream} fontSize="42" textAnchor="middle" fontWeight="bold"><text x="540" y="330">LOS SUEÑOS DE JOSÉ</text></g>
  </>}
  {kind===1 && <>
   <Hills y={1450}/>
   <path d="M120 1120 L160 1530 L920 1530 L960 1120 Q540 990 120 1120Z" fill="#6f523d" stroke={ink} strokeWidth="14"/>
   <ellipse cx="540" cy="1120" rx="420" ry="125" fill="#b68e61" stroke={ink} strokeWidth="14"/>
   <ellipse cx="540" cy="1120" rx="330" ry="75" fill="#263e49"/>
   <g transform={"translate(540 "+(1110+Math.sin(frame/12)*18)+")"}><path d="M-20 -30 L-20 220 M20 -30 L20 220" stroke="#c6a16f" strokeWidth="12"/><path d="M-70 -35 L0 -100 L70 -35" fill="none" stroke="#e5c58e" strokeWidth="12"/></g>
   <Human x={210} y={1320} s={.75} phase={frame} robe="#9b7352" pose={1}/>
   <Human x={850} y={1330} s={.75} phase={frame+8} robe="#98704f" pose={-1}/>
   <g transform={"translate("+(820+(frame*2)%500)+" 1080)"}><path d="M-170 0 L170 0 L110 -70 L-120 -70Z" fill="#9a6844" stroke={ink} strokeWidth="10"/><path d="M-90 -75 L-60 -190 L30 -190 L75 -75" fill="#d0ad79" stroke={ink} strokeWidth="10"/><circle cx="-35" cy="-205" r="25" fill="#b98662"/><circle cx="20" cy="-205" r="25" fill="#b98662"/></g>
   <g fill="#f1d9ad"><circle cx="540" cy="1090" r="18"/><circle cx="590" cy="1110" r="10"/></g>
   <text x="540" y="390" fill={cream} textAnchor="middle" fontSize="46" fontWeight="bold">LA CISTERNA Y LA TRAICIÓN</text>
  </>}
  {kind===2 && <>
   <path d="M100 460 H980 V1600 H100Z" fill="#b48a59" stroke={ink} strokeWidth="16"/>
   {Array.from({length:8},(_,i)=><path key={i} d={"M"+(180+i*100)+" 460 V1600"} stroke="#8d6848" strokeWidth="9" opacity=".7"/>)}
   <g transform={"translate(540 1040)"}><rect x="-260" y="-230" width="520" height="520" rx="18" fill="#172d3b" stroke="#d1b17b" strokeWidth="14"/>{Array.from({length:7},(_,i)=><path key={i} d={"M"+(-210+i*70)+" -230 V290"} stroke="#c8a66e" strokeWidth="17"/>)}</g>
   <Human x={540} y={1450} s={.95} phase={frame} robe="#c29b6b"/>
   <g transform={"translate(540 "+(720+Math.sin(frame/10)*7)+")"}><rect x="-135" y="-95" width="270" height="170" rx="12" fill="#e3c996" stroke={ink} strokeWidth="12"/><path d="M-95 -50 H95 M-95 0 H65 M-95 45 H85" stroke="#8b6849" strokeWidth="10"/></g>
   <g transform={"translate(900 620) rotate("+Math.sin(frame/18)*8+")"}><path d="M-90 0 H90 V160 H-90Z" fill="#9c704a" stroke={ink} strokeWidth="12"/><circle cy="80" r="13" fill="#e8c88f"/></g>
   <text x="540" y="300" fill={cream} fontSize="48" textAnchor="middle" fontWeight="bold">LA PRISIÓN DE EGIPTO</text>
  </>}
  {kind===3 && <>
   <Hills y={1430}/>
   <g transform="translate(540 680)"><path d="M-310 180 V-160 H310 V180" fill="#b48a58" stroke={ink} strokeWidth="16"/><path d="M-370 -160 L0 -370 L370 -160Z" fill="#d1ad75" stroke={ink} strokeWidth="16"/><rect x="-190" y="-100" width="380" height="260" fill="#314c57" stroke={ink} strokeWidth="12"/><rect x="-60" y="-80" width="120" height="240" fill="#d9bb84" stroke={ink} strokeWidth="10"/></g>
   <Cow x={270} y={1160} frame={frame}/><Cow x={500} y={1160} frame={frame+8}/><Cow x={730} y={1160} thin frame={frame+14}/>
   <g>{Array.from({length:4},(_,i)=><Grain key={i} x={180+i*230} y={1480} frame={frame+i*4} dry={i>1}/>)}</g>
   <Human x={540} y={1480} s={.75} phase={frame} robe="#a35c58" pose={1}/>
   <text x="540" y="300" fill={cream} fontSize="47" textAnchor="middle" fontWeight="bold">LOS SUEÑOS DEL FARAÓN</text>
  </>}
  {kind===4 && <>
   <Hills y={1430}/>
   {Array.from({length:14},(_,i)=><g key={i} transform={"translate("+(40+i*78)+" "+(1220+Math.sin(frame/12+i)*12)+")"}><path d="M0 0 Q-10 -160 0 -300" stroke="#78603f" strokeWidth="9" fill="none"/><path d="M0 -220 q-45 -60 -35 -100 q45 8 35 100 M0 -160 q45 -60 35 -100 q-45 8 -35 100" fill="#d7b66f" stroke="#8b704a" strokeWidth="5"/></g>)}
   <g transform={"translate(540 950)"}><path d="M-330 40 L330 40 L270 250 H-270Z" fill="#a87649" stroke={ink} strokeWidth="14"/><path d="M-270 40 L-190 -160 H190 L270 40" fill="#d6b47d" stroke={ink} strokeWidth="12"/><path d="M-230 -80 H230" stroke="#f0d7a5" strokeWidth="15"/></g>
   {Array.from({length:5},(_,i)=><Sack key={i} x={190+i*175} y={1430} frame={frame+i*4} scale={.85}/>)}
   <g transform={"translate(880 660)"}><path d="M-130 0 H130 V270 H-130Z" fill="#d2ad77" stroke={ink} strokeWidth="12"/><path d="M-90 0 V-80 H90 V0" fill="#b18a5c" stroke={ink} strokeWidth="12"/><path d="M-85 90 H85 M-85 150 H85" stroke="#8e6848" strokeWidth="10"/></g>
   <text x="540" y="300" fill={cream} fontSize="46" textAnchor="middle" fontWeight="bold">LOS GRANEROS DE EGIPTO</text>
  </>}
  {kind===5 && <>
   <Hills y={1430}/>
   <g transform="translate(540 670)"><path d="M-350 120 V-160 H350 V120" fill="#b58a59" stroke={ink} strokeWidth="15"/><path d="M-400 -160 L0 -370 L400 -160Z" fill="#d7b77e" stroke={ink} strokeWidth="15"/><rect x="-70" y="-100" width="140" height="220" fill="#324d58" stroke={ink} strokeWidth="10"/></g>
   {Sack({x:220,y:1450,frame})}
   {Sack({x:850,y:1450,frame:frame+3})}
   <Human x={430} y={1420} s={.88} phase={frame} robe="#a35b68" pose={1}/>
   <Human x={650} y={1420} s={.88} phase={frame+6} robe="#9a7954" pose={-1}/>
   <g transform={"translate(540 "+(1120+Math.sin(frame/12)*9)+")"}><path d="M-30 0 Q-120 -50 -150 -5 M30 0 Q120 -50 150 -5" fill="none" stroke="#e5c38b" strokeWidth="18" strokeLinecap="round"/><circle cx="0" cy="-80" r="55" fill="#bd8968" stroke={ink} strokeWidth="8"/></g>
   <text x="540" y="300" fill={cream} fontSize="48" textAnchor="middle" fontWeight="bold">EL REENCUENTRO Y EL PERDÓN</text>
  </>}
  <g fill="#f0d8a8" opacity=".5">{Array.from({length:16},(_,i)=><circle key={i} cx={(i*91+frame*.6)%1080} cy={400+(i*113)%1000+Math.sin(frame/16+i)*8} r={i%4===0?5:3}/>)}</g>
 </svg>;
};
