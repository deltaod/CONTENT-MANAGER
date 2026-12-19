import type {CSSProperties,ReactNode} from 'react';
import {AbsoluteFill,Audio,Easing,Img,Sequence,interpolate,staticFile,useCurrentFrame} from 'remotion';
import {launchPlan} from './launch-plan';

const Y='#ffe04b',I='#151918',P='#f6f5ed',M='#b8e8ce';
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const ease=Easing.bezier(.16,1,.3,1);
const p=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{...clamp,easing:ease});
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const asset=(n:string)=>staticFile(`jobs/dealdock-launch-2026-11-10/${n}`);
const absolute:CSSProperties={position:'absolute'};
const logo=(s:number)=><Img src={asset('dealdock-logo.png')} style={{width:s,height:s,borderRadius:s*.23}}/>;

// Original vector illustrations: all geometry is editable, no stock artwork.
const Plane=({size=200}:{size?:number})=><svg width={size} height={size} viewBox="0 0 240 240"><defs><linearGradient id="plane" x2="1" y2="1"><stop stopColor="#fffde7"/><stop offset="1" stopColor="#9db8ac"/></linearGradient></defs><path d="M20 104 218 26 165 216 112 141Z" fill="url(#plane)" stroke="#14251b" strokeWidth="3"/><path d="m218 26-106 115-3 62 30-41" fill="#789c89" stroke="#14251b" strokeWidth="3"/><path d="m112 141 106-115-79 136 26 54" fill="#e3f4e4" stroke="#14251b" strokeWidth="3"/></svg>;
const Heart=()=> <svg width="130" height="130" viewBox="0 0 100 100"><path d="M50 84 15 50C-7 18 30 1 50 27 73 0 107 22 86 50Z" fill="#ff8376" stroke={I} strokeWidth="3"/></svg>;
const Cursor=()=> <svg width="160" height="185" viewBox="0 0 110 125"><path d="M9 5 100 75 62 83 48 117Z" fill={P} stroke={I} strokeWidth="6" strokeLinejoin="round"/></svg>;
const Spark=({size=90}:{size?:number})=><svg width={size} height={size} viewBox="0 0 100 100"><path d="m50 0 12 35 38 15-38 12-12 38-15-38L0 50l35-15Z" fill={Y}/></svg>;

function Bubble({text,x,y,at,angle=0,color=P,width=730}:{text:string;x:number;y:number;at:number;angle?:number;color?:string;width?:number}){
 const f=useCurrentFrame(),t=p(f,at,at+12); if(f<at)return null;
 return <div data-qa={`bubble-${at}`} style={{...absolute,left:x,top:y,width,boxSizing:'border-box',padding:'35px 42px',fontSize:60,fontWeight:600,letterSpacing:-2,lineHeight:1.1,color:I,background:color,border:`3px solid ${I}`,borderRadius:30,boxShadow:'9px 12px 0 #151918',transform:`translate(${(1-t)*260}px,${(1-t)*100}px) rotate(${angle+(1-t)*15}deg) scale(${.6+.4*t})`,opacity:t}}>{text}<svg width="42" height="32" style={{position:'absolute',left:46,bottom:-30}}><path d="M0 0 0 27 37 0" fill={color} stroke={I} strokeWidth="3"/></svg></div>;
}

function Backdrop({dark=false}:{dark?:boolean}){
 const f=useCurrentFrame();return <AbsoluteFill style={{background:dark?I:P,overflow:'hidden'}}>
 <div style={{...absolute,inset:-800,backgroundImage:`linear-gradient(${dark?'#ffffff0b':'#1519180a'} 1px,transparent 1px),linear-gradient(90deg,${dark?'#ffffff0b':'#1519180a'} 1px,transparent 1px)`,backgroundSize:'100px 100px',transform:`rotate(-18deg) translateY(${f*.65}px)`}}/>
 <div style={{...absolute,width:1000,height:1000,left:200,top:600,borderRadius:'50%',background:dark?'radial-gradient(circle,#42625170,transparent 65%)':'radial-gradient(circle,#c9dfae90,transparent 68%)',transform:`translate(${Math.sin(f/70)*80}px,${Math.cos(f/80)*80}px)`}}/>
 </AbsoluteFill>;
}
function Title({children,y=260,size=120,color=I,at=0}:{children:ReactNode;y?:number;size?:number;color?:string;at?:number}){
 const f=useCurrentFrame(),t=p(f,at,at+14);return <div data-qa="primary-title" style={{...absolute,left:85,right:85,top:y,fontSize:size,fontWeight:800,lineHeight:.96,letterSpacing:-7,color,transform:`translateY(${(1-t)*110}px) rotate(${(1-t)*-3}deg)`,opacity:t}}>{children}</div>;
}

function Phone(){
 return <div style={{position:'relative',width:560,height:960,borderRadius:82,padding:18,boxSizing:'border-box',background:'linear-gradient(120deg,#555f59,#090d0b 40%,#88948c)',boxShadow:'18px 22px 0 #080c09,40px 65px 100px #06120b50',border:'3px solid #87948a'}}>
  <div style={{height:'100%',borderRadius:65,overflow:'hidden',background:P,padding:40,boxSizing:'border-box'}}><div style={{width:160,height:35,background:I,borderRadius:30,margin:'0 auto 65px'}}/><div style={{display:'flex',alignItems:'center',gap:20}}>{logo(64)}<b style={{fontSize:36}}>Your inbox</b></div><div style={{height:3,background:I,margin:'32px 0'}}/>{['Course enquiry','New message','A quick question','Following up'].map((v,j)=><div key={v} style={{padding:'30px 0',borderBottom:'1px solid #bec8bb',display:'flex',gap:22,alignItems:'center'}}><div style={{width:62,height:62,borderRadius:22,background:[Y,M,'#ffab9b','#d2c8f2'][j],display:'grid',placeItems:'center',fontSize:30,fontWeight:700}}>{['↗','♡','?','↻'][j]}</div><div><div style={{fontSize:29,fontWeight:600}}>{v}</div><div style={{width:210-j*25,height:10,borderRadius:9,background:'#d0d8ce',marginTop:14}}/></div></div>)}<div style={{background:I,color:Y,borderRadius:24,marginTop:35,padding:22,fontSize:25,textAlign:'center'}}>Illustrative inbox</div></div>
 </div>;
}

function Hook(){
 const f=useCurrentFrame(),enter=p(f,0,23),dive=p(f,78,95);
 return <AbsoluteFill><Backdrop/><Title y={235} size={124}>In your DMs.</Title><div style={{...absolute,left:510,top:455,transform:`rotate(${f*1.1}deg)`}}><Spark size={145}/></div>
 <div style={{...absolute,left:260,top:650,transform:`perspective(1800px) translate(${mix(450,0,enter)}px,${mix(440,0,enter)-dive*400}px) rotateY(${mix(-38,-13,enter)}deg) rotateZ(${mix(25,-12,enter)+f*.07}deg) scale(${mix(.45,1,enter)+dive*2})`,opacity:1-dive*.8}}><Phone/></div>
 <div style={{...absolute,left:25+f*2.4,top:1050-f*1.4,transform:`rotate(${-24+f*.4}deg)`,opacity:p(f,30,42)}}><Plane size={260}/></div>
 <div style={{...absolute,left:120,top:1350,background:Y,padding:'22px 36px',fontSize:57,fontWeight:800,rotate:'-7deg',boxShadow:'8px 10px 0 #151918',opacity:p(f,53,63)}}>Your next customer?</div>
 </AbsoluteFill>;
}

function Messages(){
 const f=useCurrentFrame();return <AbsoluteFill><Backdrop dark/><div style={{...absolute,inset:0,transform:`scale(${1+p(f,220,237)*.7}) rotate(${p(f,220,237)*-8}deg)`}}>
 <Title y={255} size={108} color={P}>Somewhere<br/>in here…</Title>
 {f<55&&<div style={{...absolute,left:mix(340,1100,p(f,32,55)),top:mix(850,450,p(f,32,55)),transform:`rotate(${-10-f*.45}deg) scale(${mix(.7,1,p(f,0,16))})`,opacity:1-p(f,42,55)}}><Plane size={350}/></div>}
 <div style={{...absolute,left:780,top:670,transform:`rotate(${f*.7}deg) scale(${p(f,42,53)})`}}><Heart/></div>
 <Bubble text="Love this!" x={100} y={660} at={42} width={540} angle={-5}/>
 <Bubble text="What’s the price?" x={160} y={900} at={68} width={780} angle={3} color={Y}/>
 <Bubble text="I’ll reply later…" x={105} y={1180} at={114} width={720} angle={-3} color={M}/>
 {f>=155&&<div style={{...absolute,left:125,top:865,width:820,height:220,border:`8px solid ${Y}`,borderRadius:50,transform:`scale(${1.2-.2*p(f,155,166)})`,opacity:1-p(f,192,201)}}/>}
 {f>=191&&<div style={{...absolute,inset:0,transform:`translateY(${mix(1600,0,p(f,191,208))}px)`}}>{Array.from({length:8},(_,j)=><div key={j} style={{...absolute,left:85+(j%2)*80,top:560+j*103,width:790,height:160,borderRadius:30,background:j%2?P:M,border:`3px solid ${I}`,transform:`rotate(${(j%3-1)*9}deg)`,boxShadow:'0 8px 0 #151918',padding:40,boxSizing:'border-box'}}><div style={{height:13,width:320+j*31,background:'#b1c3b3',borderRadius:20}}/></div>)}<div style={{...absolute,left:95,top:1030,color:I,background:Y,padding:32,fontSize:82,fontWeight:800,letterSpacing:-4,rotate:'-7deg'}}>Buried.</div></div>}
 </div></AbsoluteFill>;
}

function BrandBurst(){
 const f=useCurrentFrame();return <AbsoluteFill style={{background:Y}}>{[0,1,2,3].map(j=><div key={j} style={{...absolute,left:540,top:960,width:240+j*170,height:240+j*170,border:`${j===3?60:3}px solid ${I}`,borderRadius:48+j*25,transform:`translate(-50%,-50%) rotate(${45+f*(j%2?2:-2)}deg) scale(${mix(3,.8,p(f,0,25))})`,opacity:j===3?.12:.25}}/>)}<div style={{...absolute,left:350,top:650,transform:`rotate(${mix(-110,0,p(f,0,20))}deg) scale(${mix(.15,1,p(f,0,18))})`}}>{logo(380)}</div><div style={{...absolute,left:0,right:0,top:1100,textAlign:'center',fontSize:135,fontWeight:800,letterSpacing:-8,transform:`translateY(${mix(150,0,p(f,4,22))}px)`}}>DealDock.</div></AbsoluteFill>;
}

function Focus(){
 const f=useCurrentFrame(),t=p(f,3,27);return <AbsoluteFill><Backdrop/><Title size={104}>Worth a reply.</Title>
 <div style={{...absolute,left:90,top:690,width:900,height:750,perspective:1600,transform:`rotate(${mix(-9,0,t)}deg) scale(${mix(.7,1,t)})`}}>
 {[0,1,2,3,4].map(j=><div key={j} style={{...absolute,left:35+j*6,top:j*128,width:810,height:110,background:j===2?Y:'#e5e8df',border:`2px solid ${j===2?I:'#bbc5b8'}`,borderRadius:24,padding:'29px 32px',boxSizing:'border-box',fontSize:36,fontWeight:600,transform:`translateX(${j===2?0:(j%2?1:-1)*p(f,30,65)*650}px) rotate(${j===2?0:(j-2)*3}deg)`,opacity:j===2?1:1-p(f,45,73)}}>{j===2?'Is your course right for me?':['New message','Reaction','', 'Just checking','Another message'][j]}</div>)}
 <div style={{...absolute,left:50,top:265,width:800,height:110,borderRadius:24,border:`5px solid ${I}`,transform:`scale(${1.13-.13*p(f,30,45)})`,opacity:p(f,26,35)}}/>
 <div style={{...absolute,left:135,top:470,fontSize:36,color:'#435b49',opacity:p(f,48,63)}}>A promising enquiry.</div>
 <div style={{...absolute,left:700,top:340,transform:`rotate(-18deg) translate(${mix(250,0,p(f,27,55))}px,0)`}}><Cursor/></div>
 </div></AbsoluteFill>;
}

function Draft(){
 const f=useCurrentFrame();const text='Happy to help! What would you like to learn?';return <AbsoluteFill><Backdrop dark/><Title color={P} size={119}>{f<36?'Draft.':'Your touch.'}</Title>
 <div style={{...absolute,left:85,top:660,width:910,height:640,background:P,color:I,borderRadius:50,boxSizing:'border-box',padding:55,boxShadow:'16px 20px 0 #ffe04b',transform:`perspective(1800px) rotateX(${mix(25,0,p(f,0,18))}deg) rotateZ(${mix(-7,0,p(f,0,18))}deg) scale(${mix(.7,1,p(f,0,18))})`}}>
 <div style={{fontSize:31,fontWeight:700,letterSpacing:3}}>EDITABLE DRAFT</div><div style={{height:3,background:'#c6cec1',margin:'35px 0'}}/>
 <div style={{fontSize:65,lineHeight:1.13,letterSpacing:-2,height:250}}>{text.slice(0,Math.floor(mix(0,text.length,p(f,0,34))))}<span style={{color:'#668a67'}}>│</span></div>
 <div style={{display:'inline-block',fontSize:38,fontWeight:700,padding:'21px 28px',borderRadius:22,background:M,transform:`scale(${p(f,36,48)})`,transformOrigin:'left center'}}>Ready to review</div>
 </div><div style={{...absolute,left:785,top:1170,transform:`translate(${mix(170,0,p(f,35,52))}px,${mix(160,0,p(f,35,52))}px) rotate(-12deg)`}}><Cursor/></div>
 </AbsoluteFill>;
}

function Approval(){
 const f=useCurrentFrame(),hit=p(f,29,36);return <AbsoluteFill style={{background:Y}}><Title size={125}>Your call.</Title>
 <div style={{...absolute,left:175,top:720,width:730,height:230,borderRadius:115,background:I,color:P,fontSize:66,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center',gap:35,transform:`scale(${1-.06*Math.sin(hit*Math.PI)}) rotate(${mix(-9,0,p(f,0,16))}deg)`}}>Approve & send <span style={{fontSize:90}}>↗</span></div>
 <div style={{...absolute,left:740,top:900,transform:`translate(${mix(190,-60,p(f,5,28))}px,${mix(250,-65,p(f,5,28))}px)`}}><Cursor/></div>
 <div style={{...absolute,left:320,top:1100,width:440,height:260,display:'grid',placeItems:'center',fontSize:160,color:I,border:`10px solid ${I}`,borderRadius:60,transform:`rotate(-12deg) scale(${hit})`,opacity:hit}}>✓</div>
 </AbsoluteFill>;
}

function Record(){
 const f=useCurrentFrame(),t=p(f,0,18);return <AbsoluteFill><Backdrop/><Title size={112}>Keep it clear.</Title>
 <div style={{...absolute,left:190,top:650,width:700,height:820,background:'#fff',border:`3px solid ${I}`,borderRadius:30,boxShadow:'16px 20px 0 #c4d6bb',padding:'55px 48px',boxSizing:'border-box',transform:`perspective(1300px) rotateX(${mix(65,0,t)}deg) rotateZ(${mix(9,-3,t)}deg) translateY(${mix(350,0,t)}px)`,transformOrigin:'50% 0%'}}>
 <div style={{display:'flex',alignItems:'center',gap:22}}>{logo(72)}<b style={{fontSize:36}}>Course enrolment</b></div><div style={{borderTop:'3px dashed #a5b4a3',margin:'42px 0'}}/>
 <div style={{fontSize:26,letterSpacing:2,color:'#60735e'}}>CREATOR-CONFIRMED RECORD</div>
 <div style={{fontSize:75,fontWeight:800,lineHeight:1.05,letterSpacing:-4,marginTop:40}}>Enrolment<br/>confirmed.</div>
 <div style={{marginTop:45,background:M,borderRadius:30,padding:'28px 25px',fontSize:42,fontWeight:700,transform:`scale(${p(f,19,31)})`}}>✓ Confirmed by you</div>
 <div style={{fontSize:28,marginTop:48,color:'#60735e'}}>Fictional record · Sample data</div>
 </div></AbsoluteFill>;
}

function Clarity(){
 const f=useCurrentFrame(),t=p(f,9,48);return <AbsoluteFill><Backdrop dark/><Title size={114} color={P}>{f<59?<>Less searching.</>:<><span style={{color:Y}}>What’s next?</span></>}</Title>
 <svg width="1080" height="1920" style={{position:'absolute',inset:0}}><path d="M-200 1400C260 250 1100 1650 430 1350S-60 1000 470 950 1100 950 1300 700" fill="none" stroke={Y} strokeWidth="9" strokeDasharray="2200" strokeDashoffset={2200*(1-p(f,50,91))}/></svg>
 {[0,1,2,3,4,5,6,7].map(j=>{const angle=j*Math.PI/4+f*.006;return <div key={j} style={{...absolute,left:mix(40+(j%3)*300,540+Math.cos(angle)*330,t),top:mix(700+Math.floor(j/3)*220,1060+Math.sin(angle)*330,t),width:mix(270,95,t),height:mix(160,95,t),background:[Y,M,P,'#d8c8f3'][j%4],borderRadius:mix(22,48,t),border:'2px solid #859982',transform:`translate(-50%,-50%) rotate(${mix(j*13-26,f*.3,t)}deg) scale(${1-p(f,75,100)*.8})`,opacity:1-p(f,75,100)}}/>;})}
 <div style={{...absolute,left:410,top:930,transform:`scale(${p(f,12,35)}) rotate(${mix(-80,0,p(f,12,35))}deg)`}}>{logo(260)}</div>
 <div style={{...absolute,left:mix(-240,650,p(f,55,110)),top:mix(1400,800,p(f,55,110)),transform:`rotate(${mix(10,-35,p(f,55,110))}deg) scale(1.3)`}}><Plane size={220}/></div>
 </AbsoluteFill>;
}

function Close(){
 const f=useCurrentFrame(),t=p(f,0,20);return <AbsoluteFill style={{background:Y}}>
 {[0,1,2].map(j=><div key={j} style={{...absolute,left:540,top:800,width:480+j*250,height:480+j*250,border:'2px solid #15191830',borderRadius:'50%',transform:`translate(-50%,-50%) scale(${mix(.1,1,t)}) rotate(${f}deg)`}}/>)}
 <div style={{...absolute,left:375,top:535,transform:`scale(${mix(1.8,1,t)}) rotate(${mix(80,0,t)}deg)`}}>{logo(330)}</div>
 <div style={{...absolute,left:0,right:0,top:930,fontSize:140,textAlign:'center',fontWeight:800,letterSpacing:-8}}>DealDock.</div>
 <div style={{...absolute,left:90,right:90,top:1135,textAlign:'center',fontSize:64,lineHeight:1.1,fontWeight:600,letterSpacing:-3,opacity:p(f,28,40),transform:`translateY(${mix(50,0,p(f,28,45))}px)`}}>Good conversations<br/>deserve a next step.</div>
 <div style={{...absolute,left:320,top:1390,background:I,color:P,padding:'24px 45px',borderRadius:50,fontSize:46,opacity:p(f,90,103)}}>dealdock.io ↗</div>
 </AbsoluteFill>;
}

const cues=[{at:8,file:'whoosh.ogg',gain:.16},{at:93,file:'whoosh.ogg',gain:.10},{at:137,file:'pop.ogg',gain:.17},{at:163,file:'pop.ogg',gain:.16},{at:209,file:'pop.ogg',gain:.15},{at:286,file:'whoosh.ogg',gain:.16},{at:350,file:'impact.ogg',gain:.19},{at:371,file:'whoosh.ogg',gain:.11},{at:400,file:'whoosh.ogg',gain:.13},{at:456,file:'click.ogg',gain:.11},{at:492,file:'click.ogg',gain:.10},{at:557,file:'click.ogg',gain:.20},{at:576,file:'whoosh.ogg',gain:.11},{at:597,file:'pop.ogg',gain:.17},{at:657,file:'whoosh.ogg',gain:.10},{at:716,file:'whoosh.ogg',gain:.13},{at:791,file:'impact.ogg',gain:.18}];
function Overlays(){
 const f=useCurrentFrame();const dark=(f>=95&&f<332)||(f>=456&&f<528)||(f>=659&&f<771);const color=dark?P:I;
 return <><div style={{...absolute,left:85,top:105,display:'flex',alignItems:'center',gap:16,color}}>{logo(52)}<b style={{fontSize:30,letterSpacing:-1}}>DealDock</b></div><div style={{...absolute,left:85,right:85,top:1660,color,fontSize:24,textAlign:'center',opacity:.7}}>Illustrative preview · Sample data</div></>;
}

function MotionBridges(){
 const f=useCurrentFrame();
 return <>{[95,332,373,456,528,578,659,771].map((at,j)=>{
  const t=(f-at+6)/12;if(t<0||t>1)return null;
  const x=interpolate(t,[0,.5,1],[-1900,-100,1900],{easing:Easing.bezier(.65,0,.35,1)});
  return <div key={at} style={{...absolute,left:x,top:-400,width:1350,height:2700,background:j%3===0?M:Y,borderRadius:j%2?650:80,transform:`rotate(${j%2?-25:18}deg)`,boxShadow:'-40px 0 80px #00000015'}}/>;
 })}</>;
}

export function DealDockKinetic(){return <AbsoluteFill style={{fontFamily:'Arial, sans-serif',color:I,background:P,overflow:'hidden'}}>
 <Sequence name="Phone fly-in / dive" durationInFrames={95}><Hook/></Sequence>
 <Sequence name="Spoken message pops / buried enquiry" from={95} durationInFrames={237}><Messages/></Sequence>
 <Sequence name="Logo match cut" from={332} durationInFrames={41}><BrandBurst/></Sequence>
 <Sequence name="Inbox isolation" from={373} durationInFrames={83}><Focus/></Sequence>
 <Sequence name="Draft / edit" from={456} durationInFrames={72}><Draft/></Sequence>
 <Sequence name="Human approval / stamp" from={528} durationInFrames={50}><Approval/></Sequence>
 <Sequence name="Receipt unfolds" from={578} durationInFrames={81}><Record/></Sequence>
 <Sequence name="Clutter to orbit / paper plane" from={659} durationInFrames={112}><Clarity/></Sequence>
 <Sequence name="Brand landing" from={771} durationInFrames={140}><Close/></Sequence>
 <MotionBridges/><Overlays/>
 <Audio src={asset(launchPlan.voice.file)} volume={1}/>
 <Audio src={asset('coffee-or-tea.mp3')} trimBefore={360} volume={f=>interpolate(f,[0,24,865,911],[0,.07,.07,0],clamp)}/>
 {cues.map(c=><Sequence key={c.at} name={`Sound ${c.at}`} from={c.at} durationInFrames={20}><Audio src={asset(c.file)} volume={f=>c.gain*interpolate(f,[0,1,16,20],[0,1,1,0],clamp)}/></Sequence>)}
 </AbsoluteFill>;}

