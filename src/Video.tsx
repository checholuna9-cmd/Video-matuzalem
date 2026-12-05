import React from 'react';
import {AbsoluteFill,Audio,interpolate,Sequence,staticFile,useCurrentFrame} from 'remotion';

type SceneData={start:number;duration:number;eyebrow:string;title:string;sub:string;kind:number;accent:string};
const scenes:SceneData[]=[
{start:0,duration:210,eyebrow:'GÉNESIS 5:27 · EL HOMBRE QUE DESAFIÓ EL TIEMPO',title:'969 AÑOS',sub:'MATUSALÉN',kind:0,accent:'#e9bd72'},
{start:210,duration:240,eyebrow:'UN MUNDO ANTES DEL DILUVIO',title:'OTRA ERA',sub:'Generaciones que vivían cientos de años',kind:1,accent:'#e8c78d'},
{start:450,duration:270,eyebrow:'LAS PRIMERAS GENERACIONES',title:'930 · 800 · 700',sub:'Adán y otros patriarcas, según Génesis',kind:2,accent:'#e9bd72'},
{start:720,duration:390,eyebrow:'EL GRAN INTERROGANTE',title:'¿POR QUÉ VIVÍAN TANTO?',sub:'Ambiente, genética e interpretación teológica: hipótesis, no certezas científicas',kind:3,accent:'#9bc8d2'},
{start:1110,duration:360,eyebrow:'EL RELATO DEL GÉNESIS',title:'LLEGÓ EL DILUVIO',sub:'Después, la longevidad comienza a disminuir',kind:4,accent:'#9bc8d2'},
{start:1470,duration:330,eyebrow:'GÉNESIS 5:27',title:'969 AÑOS',sub:'¿Cómo era realmente el mundo antes del diluvio?',kind:5,accent:'#edc77d'}
];

const hills=(y:number,color:string,shift:number=0)=><path d={`M ${-120+shift} ${y+170} Q 150 ${y-80} 390 ${y+90} T 850 ${y+40} T 1250 ${y+150} V 1950 H -120Z`} fill={color}/>;
const Figure=({x=540,y=1100,scale=1,cloak='#4a4140'}:{x?:number;y?:number;scale?:number;cloak?:string})=><g transform={`translate(${x} ${y}) scale(${scale})`}><ellipse cx="0" cy="340" rx="125" ry="25" fill="#090f17" opacity=".5"/><path d="M-52 35 Q-100 105 -125 330 L-80 350 L0 270 L80 350 L125 330 Q100 105 52 35Z" fill={cloak} stroke="#b18a5a" strokeWidth="5"/><path d="M-48 45 Q0 95 48 45 L30 175 L0 230 L-30 175Z" fill="#d1b58a" opacity=".65"/><circle cy="-8" r="54" fill="#b98765"/><path d="M-58 -25 Q-45 -95 20 -75 Q75 -60 57 10 Q35 -28 0 -30 Q-30 -10 -58 -25" fill="#d0c1a2"/><path d="M-52 2 Q-30 42 0 48 Q32 40 52 2 L40 70 Q0 110 -40 70Z" fill="#d0c1a2"/><path d="M-38 -12 Q-20 -25 -5 -13 M12 -13 Q28 -25 42 -10" stroke="#392b27" strokeWidth="5" fill="none"/></g>;

const SceneArt:React.FC<{kind:number;frame:number;accent:string}> = ({kind,frame,accent})=>{
 const drift=interpolate(frame,[0,210],[0,65],{extrapolateRight:'clamp'});
 const stars=Array.from({length:34},(_,i)=><circle key={i} cx={(i*137)%1080} cy={(i*251)%1000} r={i%3===0?3:1.7} fill="#fff1d2" opacity={.2+((i*7)%7)/12}/>);
 return <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{position:'absolute',inset:0}}>
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stopColor={kind===4?'#182f45':kind===5?'#171a2b':'#101e30'}/><stop offset=".55" stopColor={kind===1?'#8c7357':kind===4?'#456b7c':'#394b55'}/><stop offset="1" stopColor="#171d26"/></linearGradient>
 <radialGradient id="sun"><stop stopColor="#fff0c5" stopOpacity=".95"/><stop offset="1" stopColor="#e6b66b" stopOpacity="0"/></radialGradient>
 <linearGradient id="water" x2="0" y2="1"><stop stopColor="#7298a5"/><stop offset="1" stopColor="#172e42"/></linearGradient>
 </defs>
 <rect width="1080" height="1920" fill="url(#sky)"/>
 <circle cx={kind===5?540:790} cy="600" r="420" fill="url(#sun)" opacity=".7"/>
 {kind===0||kind===5?stars:null}
 {kind===0&&<><g transform={`translate(${-drift} 0)`}>{hills(1050,'#273941')}{hills(1190,'#182a32',120)}</g><path d="M0 1450 Q250 1320 540 1450 T1080 1420 V1920 H0Z" fill="#121d25"/><g transform="translate(0 120)"><Figure x={540} y={1120} scale={1.9}/></g><path d="M120 1450 Q540 1370 960 1450" stroke={accent} strokeWidth="3" opacity=".35" fill="none"/></>}
 {kind===1&&<><g transform={`translate(${-drift} 0)`}>{hills(1020,'#65715e')}{hills(1190,'#3d5148',120)}<path d="M0 1260 L160 1000 L330 1260Z M210 1260 L450 900 L700 1260Z M620 1260 L850 980 L1100 1260Z" fill="#8b8068" opacity=".55"/><g fill="#b89a70" stroke="#4b443b" strokeWidth="8"><path d="M90 1190V900H300V1190Z M330 1200V980H540V1200Z M700 1190V890H930V1190Z"/><path d="M60 900L195 790L330 900Z M300 980L435 865L570 980Z M670 890L815 760L960 890Z"/></g><g fill="#263a3c"><rect x="145" y="1000" width="50" height="90"/><rect x="235" y="1000" width="40" height="90"/><rect x="390" y="1060" width="48" height="85"/><rect x="770" y="990" width="50" height="100"/></g></g><path d="M0 1360 Q300 1260 560 1360 T1080 1330 V1920 H0Z" fill="#283c34"/><g fill="#d0ad77"><circle cx="240" cy="1280" r="19"/><circle cx="835" cy="1260" r="20"/><circle cx="930" cy="1330" r="16"/></g><g stroke="#c2a17a" strokeWidth="12" fill="none"><path d="M240 1300v90m-28-55h56 M835 1280v95m-28-55h56 M930 1345v75"/></g></>}
 {kind===2&&<><path d="M0 1120 Q260 980 540 1120 T1080 1080 V1920H0Z" fill="#293b3d"/><g stroke="#d6b67c" strokeWidth="4" fill="none" opacity=".8"><path d="M150 1160V780H930"/><path d="M150 900H930 M150 1030H930" strokeDasharray="10 18" opacity=".45"/></g>{[{x:250,y:800,h:'930',n:'ADÁN'},{x:540,y:960,h:'800+',n:'PATRIARCAS'},{x:830,y:1080,h:'700+',n:'GENERACIONES'}].map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r="78" fill="#e0bd7d" opacity=".14"/><circle cx={p.x} cy={p.y} r="12" fill={accent}/><text x={p.x} y={p.y-115} fill="#f6e7c8" fontSize="62" fontWeight="bold" textAnchor="middle">{p.h}</text><text x={p.x} y={p.y+145} fill="#d6bd91" fontSize="24" letterSpacing="4" textAnchor="middle">{p.n}</text></g>)}<path d="M0 1320Q500 1200 1080 1320V1920H0Z" fill="#17262c"/></>}
 {kind===3&&<><g transform="translate(540 1040)">{[0,1,2].map((v)=><g key={v} transform={`translate(${(v-1)*260} 0)`}><circle r="118" fill="#d7c49b" opacity=".08" stroke={accent} strokeWidth="3"/><circle r="72" fill="none" stroke={accent} strokeWidth="3" opacity=".6"/><path d={v===0?'M-60 30Q0 -80 60 30M-40 50V-20M0 50V-55M40 50V-20':v===1?'M0 -75C-90 -10 -70 70 0 75C70 70 90 -10 0 -75Z M0 -65V65':'M-70 0H70M0 -70V70M-50 -50L50 50M50 -50L-50 50'} stroke={accent} strokeWidth="8" fill="none" strokeLinecap="round"/></g>)}</g><path d="M0 1370Q540 1240 1080 1370V1920H0Z" fill="#1a2933"/><g fill="#cbb58a" opacity=".8"><circle cx="540" cy="1430" r="5"/><circle cx="500" cy="1500" r="3"/><circle cx="600" cy="1540" r="4"/></g></>}
 {kind===4&&<><path d="M0 980Q200 880 390 980T780 960T1200 1000V1920H0Z" fill="#486d7b" opacity=".5"/><path d={`M-80 ${1250+Math.sin(frame/13)*24} Q180 ${1080+Math.sin(frame/13)*24} 400 1250 T900 1250 T1200 1220 V1920H-80Z`} fill="url(#water)"/><path d={`M-80 ${1440+Math.sin(frame/10)*30} Q180 ${1280+Math.sin(frame/10)*30} 400 1440 T900 1440 T1200 1410`} fill="none" stroke="#b6d1d4" strokeWidth="14" opacity=".55"/><path d="M80 1110Q540 1030 1000 1110" stroke="#d2e0dc" strokeWidth="6" fill="none" opacity=".45"/><g transform="translate(540 1050)"><path d="M-330 0L-250 -150H250L330 0Z" fill="#4b382b" stroke="#d0ae7a" strokeWidth="9"/><path d="M-250 -150L-180 -260H180L250 -150Z" fill="#654b36" stroke="#d0ae7a" strokeWidth="9"/><path d="M-70 -260V-390H70V-260" fill="#654b36" stroke="#d0ae7a" strokeWidth="8"/><path d="M-300 0L-260 90H260L300 0" fill="#322c2a" stroke="#d0ae7a" strokeWidth="8"/></g><path d="M0 1610Q540 1490 1080 1610V1920H0Z" fill="#142638"/></>}
 {kind===5&&<><g transform="translate(0 120)">{hills(1160,'#33454a')}{hills(1280,'#1b3038',100)}</g><path d="M0 1430Q540 1310 1080 1430V1920H0Z" fill="#14222b"/><g transform="translate(540 1170)"><path d="M-310 80L0 -80L310 80L260 130H-260Z" fill="#8b6746" stroke="#d6b57e" strokeWidth="8"/><path d="M-260 80L0 240L260 80" fill="#ead8b2"/><path d="M0 -80V240" stroke="#a78659" strokeWidth="7"/><path d="M-310 80L-260 130M310 80L260 130" stroke="#e5c995" strokeWidth="6"/></g><path d="M540 500V950" stroke="#f4d99c" strokeWidth="5" opacity=".4"/></>}
 </svg>;
};

const Scene:React.FC<{v:SceneData}> = ({v})=>{
 const f=useCurrentFrame();
 const enter=interpolate(f,[0,28],[0,1],{extrapolateRight:'clamp'});
 const zoom=interpolate(f,[0,v.duration],[1.08,1],{extrapolateRight:'clamp'});
 const titleSize=v.title.length>20?62:v.title.length>14?72:104;
 return <AbsoluteFill style={{background:'#101b29',color:'#f6ead2',overflow:'hidden'}}>
 <SceneArt kind={v.kind} frame={f} accent={v.accent}/>
 <AbsoluteFill style={{background:'linear-gradient(180deg,rgba(5,12,20,.58) 0%,transparent 34%,transparent 60%,rgba(4,10,17,.84) 100%)'}}/>
 <AbsoluteFill style={{justifyContent:'space-between',alignItems:'center',padding:'150px 66px 105px',textAlign:'center'}}>
 <div style={{fontSize:23,fontWeight:700,letterSpacing:4,color:v.accent,opacity:enter}}>{v.eyebrow}</div>
 <div style={{transform:`scale(${zoom}) translateY(${(1-enter)*35}px)`,opacity:enter,width:'100%',marginTop:400}}>
 <div style={{fontSize:titleSize,fontWeight:900,letterSpacing:1,lineHeight:1.08,textShadow:'0 8px 35px #000',fontFamily:'Georgia,serif'}}>{v.title}</div>
 <div style={{fontSize:38,letterSpacing:5,fontWeight:700,color:v.accent,marginTop:30,textShadow:'0 4px 18px #000'}}>{v.kind===0?'EL PATRIARCA':v.kind===5?'EL MISTERIO PERMANECE':v.sub}</div>
 {v.kind===0&&<div style={{fontSize:27,marginTop:18,color:'#e9ddc8'}}>El hombre más longevo mencionado en la Biblia</div>}
 {v.kind===5&&<div style={{fontSize:25,marginTop:22,color:'#e9ddc8'}}>UNA HISTORIA QUE ATRAVIESA LOS SIGLOS</div>}
 </div>
 <div style={{width:'100%'}}>
 <div style={{height:3,background:'#ffffff35',width:'100%'}}><div style={{height:3,width:`${(v.start+f)/1800*100}%`,background:v.accent}}/></div>
 <div style={{display:'flex',justifyContent:'space-between',marginTop:16,fontSize:18,letterSpacing:3,color:'#d9c9ab'}}><span>EL MISTERIO DE MATUSALÉN</span><span>60 SEC</span></div>
 </div>
 </AbsoluteFill>
 </AbsoluteFill>;
};

export const Matusalen:React.FC=()=> <AbsoluteFill style={{background:'#101820'}}>{scenes.map((v,i)=><Sequence key={i} from={v.start} durationInFrames={v.duration}><Scene v={v}/></Sequence>)}<Audio src={staticFile('audio/narracion-ajustada.mp3')}/></AbsoluteFill>;
