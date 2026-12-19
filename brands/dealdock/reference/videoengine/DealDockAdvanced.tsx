import type {CSSProperties,ReactNode} from 'react';
import {AbsoluteFill,Easing,interpolate,interpolateColors,Sequence,staticFile,useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {Logo,Check,Arrow,Captions} from './DealDockLaunch';
import {launchPlan} from './launch-plan';

const ink='#18201d',paper='#f6f7f2',yellow='#ffe04b',green='#67a48a';
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const smooth=Easing.bezier(.42,0,.16,1);
const settle=Easing.bezier(.16,1,.3,1);
const asset=(name:string)=>staticFile(`jobs/dealdock-launch-2026-11-10/${name}`);
const card:CSSProperties={background:'#ffffff',border:'1px solid #e1e7dd',borderRadius:30,boxShadow:'0 30px 65px #2d473517,0 3px 8px #253b3010',boxSizing:'border-box'};
const lerp=(a:number,b:number,p:number)=>a+(b-a)*p;
const progress=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{...clamp,easing:smooth});
const confirmAt=launchPlan.words.find(w=>w.text.replace(/[,.!?]/g,'')==='confirmed')?.from??launchPlan.events.confirmed;

export const advancedCues=[
 {frame:18,file:'whoosh.ogg',gain:.03,description:'Opening enquiry enters'},
 {frame:launchPlan.events.love,file:'pop.ogg',gain:.037,description:'Love this message'},
 {frame:launchPlan.events.price,file:'pop.ogg',gain:.033,description:'Price question'},
 {frame:launchPlan.events.later,file:'pop.ogg',gain:.03,description:'Reply later note'},
 {frame:launchPlan.events.good,file:'whoosh.ogg',gain:.025,description:'Buying enquiry receives focus'},
 {frame:launchPlan.events.brand-3,file:'whoosh.ogg',gain:.045,description:'Logo orbit resolves'},
 {frame:launchPlan.events.focus,file:'click.ogg',gain:.03,description:'Enquiry docks into reply workspace'},
 {frame:launchPlan.events.draft,file:'click.ogg',gain:.055,description:'Draft receives focus'},
 {frame:launchPlan.events.personalize,file:'click.ogg',gain:.025,description:'Editable words receive emphasis'},
 {frame:launchPlan.events.send,file:'click.ogg',gain:.07,description:'Human approval press'},
 {frame:confirmAt,file:'pop.ogg',gain:.033,description:'Creator-confirmed record'},
 {frame:launchPlan.events.clarity,file:'whoosh.ogg',gain:.025,description:'Next steps connect'},
 {frame:launchPlan.events.close-3,file:'whoosh.ogg',gain:.035,description:'Closing brand arrival'},
] as const;

function cameraAt(f:number){
 let x=0,phase=0;
 for(let i=1;i<launchPlan.scenes.length;i++){
  const end=launchPlan.scenes[i].from+6;
  const start=end-24;
  if(f<start)break;
  if(f<end){const p=progress(f,start,end);return{x:lerp((i-1)*1080,i*1080,p),phase:i-1+p};}
  x=i*1080;phase=i;
 }
 return{x,phase};
}

const Enter=({children,at=0,style={},qa}:{children:ReactNode;at?:number;style?:CSSProperties;qa?:string})=>{
 const f=useCurrentFrame();
 return <div data-qa={qa} style={{...style,opacity:f<at?0:interpolate(f,[at,at+9],[.18,1],clamp)*Number(style.opacity??1),translate:`0 ${interpolate(f,[at,at+17],[28,0],{...clamp,easing:settle})}px`,scale:interpolate(f,[at,at+17],[.96,1],{...clamp,easing:settle})}}>{children}</div>;
};

const AdvancedBackground=()=>{
 const f=useCurrentFrame();const a=launchPlan.scenes[4].from,b=launchPlan.scenes[5].from;
 return <AbsoluteFill style={{backgroundColor:interpolateColors(f,[a-12,a+6,b-12,b+6],[paper,ink,ink,paper]),overflow:'hidden'}}>
  <div style={{position:'absolute',left:-100,top:530,width:1150,height:1100,background:'radial-gradient(ellipse,#dbe79087 0%,#9fd5b731 39%,transparent 68%)',translate:`${Math.sin(f/120)*100}px ${Math.cos(f/150)*40}px`,opacity:interpolate(f,[a-12,a+6,b-12,b+6],[1,.3,.3,1],clamp)}}/>
  <div style={{position:'absolute',left:300,top:610,width:950,height:900,background:'radial-gradient(ellipse,#75baa460,transparent 68%)',translate:`${Math.cos(f/135)*60}px 0`}}/>
  <svg width="1080" height="1920" style={{position:'absolute',inset:0,opacity:.24}}><path d="M-100 1180C240 650 850 1490 1190 880" stroke="#91ad96" fill="none" strokeWidth="1"/><path d="M-50 1220C260 670 860 1540 1200 920" stroke="#b6c6a3" fill="none" strokeWidth="1"/></svg>
 </AbsoluteFill>;
};

const AdvancedHeader=()=>{
 const f=useCurrentFrame();const a=launchPlan.scenes[4].from,b=launchPlan.scenes[5].from;
 const color=interpolateColors(f,[a-12,a+6,b-12,b+6],[ink,paper,paper,ink]);
 return <><div data-qa="advanced-brand" style={{position:'absolute',left:88,top:118,display:'flex',gap:18,alignItems:'center',color}}><Logo size={58}/><span style={{fontSize:34,fontWeight:600,letterSpacing:-1}}>DealDock</span></div><div data-qa="advanced-preview-label" style={{position:'absolute',right:88,top:142,fontSize:22,letterSpacing:2.4,color}}>PRODUCT PREVIEW</div></>;
};

const StoryTitle=()=>{
 const f=useCurrentFrame();
 const beats=[
  {at:0,kicker:'For creators with something to sell',lines:['Your next customer','might already be here.']},
  {at:101,kicker:'The inbox problem',lines:['A busy inbox.','A familiar story.']},
  {at:launchPlan.events.good,kicker:'Some messages mean more',lines:['Good enquiries.','']},
  {at:launchPlan.events.terrible,kicker:'Some messages mean more',lines:['Good enquiries.','Terrible hiding spots.']},
  {at:launchPlan.events.brand,kicker:'A clearer next step',lines:['Meet DealDock.','']},
  {at:launchPlan.events.focus,kicker:'Bring buying questions into focus',lines:['Keep promising','conversations in view.']},
  {at:launchPlan.events.draft,kicker:'Your words. Your call.',lines:['Draft a reply.','']},
  {at:launchPlan.events.personalize,kicker:'Your words. Your call.',lines:['Draft a reply.','Give it your touch.']},
  {at:launchPlan.events.approve,kicker:'Human approval stays central',lines:['You approve','every send.']},
  {at:578,kicker:'Keep a clear record',lines:['When it becomes','a confirmed sale.']},
  {at:665,kicker:'One conversation. A clearer next step.',lines:['Less inbox','hide-and-seek.']},
  {at:launchPlan.events.clarity,kicker:'One conversation. A clearer next step.',lines:['More clarity','on what’s next.']},
 ];
 let index=0;for(let i=1;i<beats.length;i++)if(f>=beats[i].at-3)index=i;
 const beat=beats[index],next=beats[index+1]?.at??launchPlan.events.close;
 const samePrevious=index>0&&beats[index-1].lines[0]===beat.lines[0];
 const sameNext=beats[index+1]?.lines[0]===beat.lines[0];
 const alpha=(index===0||samePrevious?1:interpolate(f,[beat.at-3,beat.at+5],[0,1],clamp))*(sameNext?1:interpolate(f,[next-10,next-4],[1,0],clamp));
 const color=interpolateColors(f,[510,528,560,578],[ink,paper,paper,ink]);
 return <div data-qa="advanced-heading" style={{position:'absolute',left:88,right:88,top:320,opacity:f>=launchPlan.events.close?0:alpha,color,translate:`0 ${samePrevious?0:interpolate(f,[beat.at-3,beat.at+10],[12,0],{...clamp,easing:settle})}px`}}><div style={{fontSize:26,letterSpacing:3,textTransform:'uppercase',marginBottom:28,opacity:.63}}>{beat.kicker}</div><div style={{fontSize:92,lineHeight:1.06,letterSpacing:-4.7,fontWeight:500}}>{beat.lines[0]}<br/><span style={{opacity:samePrevious?interpolate(f,[beat.at-2,beat.at+7],[0,1],clamp):1}}>{beat.lines[1]||'\u00a0'}</span></div></div>;
};

const HeroOrb=({size=210}:{size?:number})=>{
 const f=useCurrentFrame();
 return <div style={{width:size,height:size,borderRadius:'50%',position:'relative',background:'radial-gradient(circle at 28% 20%,#fff9bd 0%,#d8e878 24%,#85bd87 44%,#348f86 73%,#1e655f 100%)',boxShadow:'inset -12px -18px 30px #123b4c55,inset 8px 10px 22px #ffffff61,0 35px 55px #487c5627',rotate:`${Math.sin(f/90)*6}deg`}}><div style={{position:'absolute',inset:12,borderRadius:'50%',borderTop:'1px solid #ffffff91',borderLeft:'1px solid #ffffff54'}}/><div style={{position:'absolute',width:'45%',height:'17%',left:'16%',top:'13%',borderRadius:'50%',background:'radial-gradient(ellipse,#ffffff80,transparent 70%)',rotate:'-25deg'}}/></div>;
};

const OpeningStation=()=>{
 const f=useCurrentFrame();
 return <><svg width="952" height="730" style={{position:'absolute',inset:0}}><ellipse cx="476" cy="335" rx="355" ry="220" stroke="#afc3ab" fill="none" strokeWidth="1.3"/><ellipse cx="476" cy="335" rx="265" ry="158" stroke="#c1cdb2" fill="none" strokeWidth="1.3"/></svg><div style={{position:'absolute',left:361,top:220,translate:`0 ${Math.sin(f/40)*9}px`}}><HeroOrb size={230}/></div><Enter at={18} qa="advanced-opening-enquiry" style={{...card,position:'absolute',left:60,top:74,padding:'28px 34px',fontSize:43,background:yellow,rotate:'-2deg'}}>Can I join your course?</Enter><Enter at={46} qa="advanced-opening-included" style={{...card,position:'absolute',right:50,top:525,padding:'27px 33px',fontSize:42,rotate:'2deg'}}>What’s included?</Enter></>;
};

const MessagesStation=()=>{
 const f=useCurrentFrame();const focus=progress(f,launchPlan.events.good,launchPlan.events.good+20);
 return <><div style={{...card,position:'absolute',left:55,right:55,top:35,bottom:28,background:'#eff2e9cc',rotate:'-1.5deg',boxShadow:'0 25px 80px #2a4c2b0b'}}/>
  <Enter at={launchPlan.events.love} qa="advanced-message-love" style={{...card,position:'absolute',left:92,top:97,width:390,padding:'27px 34px',fontSize:44,rotate:'-2deg',opacity:lerp(1,.28,focus)}}>Love this!</Enter>
  <Enter at={launchPlan.events.price} qa="advanced-message-price" style={{...card,position:'absolute',left:lerp(285,190,focus),top:lerp(285,260,focus),width:530,padding:'30px 36px',fontSize:46,letterSpacing:-1,background:yellow,boxShadow:`0 ${lerp(20,35,focus)}px 60px #9e9b3724`,rotate:`${lerp(1,0,focus)}deg`}}>What’s the price?</Enter>
  <Enter at={launchPlan.events.later} qa="advanced-message-later" style={{...card,position:'absolute',left:418,top:500,width:430,padding:'27px 33px',fontSize:42,letterSpacing:-1,background:'#e5eadb',rotate:'-1deg',opacity:lerp(1,.28,focus)}}>I’ll reply later…</Enter>
 </>;
};

const BrandStation=()=>{
 const f=useCurrentFrame();const turn=(f-launchPlan.events.brand)*.3;
 return <><svg width="952" height="730" style={{position:'absolute',inset:0,rotate:`${turn}deg`}}><ellipse cx="476" cy="330" rx="330" ry="250" stroke="#b2c5af" fill="none" strokeWidth="1.5"/><ellipse cx="476" cy="330" rx="250" ry="180" stroke="#c6d1b4" fill="none" strokeWidth="1.3"/><circle cx="169" cy="242" r="7" fill={green}/><circle cx="760" cy="455" r="6" fill={yellow}/></svg><div data-qa="advanced-brand-core" style={{position:'absolute',left:356,top:200}}><Logo size={240}/></div><div data-qa="advanced-brand-description" style={{position:'absolute',left:100,right:100,top:516,textAlign:'center',fontSize:40,letterSpacing:-1}}>Enquiries. Replies. A clearer next step.</div></>;
};

const ReplyStation=()=>{
 const f=useCurrentFrame();const typed='Happy to help! What would you like to learn?';const draft=f>=launchPlan.events.draft;
 return <div data-qa="advanced-reply-card" style={{...card,position:'absolute',left:66,top:28,width:820,height:656,padding:36}}>
  <div style={{display:'flex',alignItems:'center',gap:20,paddingBottom:27,borderBottom:'1px solid #e4e8df'}}><div style={{width:62,height:62,borderRadius:'50%',background:'#edf0e5',display:'flex',alignItems:'center',justifyContent:'center',fontSize:28}}>A</div><div><div style={{fontSize:34,fontWeight:600}}>Course enquiry</div><div style={{fontSize:24,color:'#7a867d',marginTop:5}}>Fictional conversation</div></div><div style={{marginLeft:'auto',fontSize:23,padding:'10px 15px',borderRadius:20,background:'#edf2da'}}>Offer question</div></div>
  <div style={{fontSize:43,lineHeight:1.3,letterSpacing:-1,marginTop:28}}>“Is your course right for me?”</div>
  <div style={{fontSize:25,letterSpacing:1.4,textTransform:'uppercase',color:'#6d7f70',marginTop:36}}>Editable draft</div>
  <div style={{boxSizing:'border-box',marginTop:17,height:154,padding:'22px 24px',borderRadius:20,border:'1.5px solid #d5ce8b',background:interpolateColors(f,[launchPlan.events.draft,launchPlan.events.draft+12],['#f1f3eb','#faf4cb']),fontSize:39,lineHeight:1.35,color:draft?ink:'#96a091'}}>{draft?typed.slice(0,Math.floor(interpolate(f,[launchPlan.events.draft,launchPlan.events.personalize+1],[0,typed.length],clamp))):'A reply you can review and edit.'}<span style={{opacity:draft&&f<launchPlan.events.personalize+10?1:0}}>│</span></div>
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:30}}><span style={{fontSize:26,color:'#758476'}}>Ready for your touch</span><div style={{padding:'18px 25px',background:ink,color:paper,borderRadius:25,fontSize:28,display:'flex',alignItems:'center',gap:16}}>Review reply <Arrow size={27}/></div></div>
 </div>;
};

const ApprovalStation=()=>{
 const f=useCurrentFrame();const press=launchPlan.events.send;
 return <div data-qa="advanced-approval-card" style={{position:'absolute',left:90,top:130,width:772,height:448,padding:40,boxSizing:'border-box',background:'#263a2e',border:'1px solid #506655',borderRadius:34,boxShadow:'0 30px 70px #06150b25',color:paper}}>
  <div style={{fontSize:30,display:'flex',gap:16,alignItems:'center'}}><Check size={37} color={yellow}/> Draft reviewed</div>
  <div style={{height:1,background:'#49604e',margin:'31px 0'}}/>
  <div style={{fontSize:42,lineHeight:1.27}}>A useful draft.<br/>The final decision is yours.</div>
  <div style={{position:'absolute',left:40,right:40,bottom:38,padding:'24px 28px',borderRadius:25,background:yellow,color:ink,fontSize:41,display:'flex',justifyContent:'space-between',alignItems:'center',scale:interpolate(f,[press-5,press,press+7],[1,.97,1],{...clamp,easing:settle})}}>Approve &amp; send <Arrow/></div>
  <svg width="75" height="85" style={{position:'absolute',right:92,bottom:38,translate:`${interpolate(f,[press-22,press-2],[105,0],{...clamp,easing:settle})}px ${interpolate(f,[press-22,press-2],[70,0],{...clamp,easing:settle})}px`,opacity:interpolate(f,[press-22,press-13],[0,1],clamp)}} viewBox="0 0 78 90"><path d="M12 8 65 48 40 52 30 78Z" fill={paper} stroke={ink} strokeWidth="5" strokeLinejoin="round"/></svg>
 </div>;
};

const RecordStation=()=>{
 const f=useCurrentFrame();const p=progress(f,confirmAt,confirmAt+18);
 return <div data-qa="advanced-record-card" style={{...card,position:'absolute',left:120,top:72,width:712,height:552,padding:'40px 42px'}}>
  <div style={{fontSize:25,letterSpacing:2,textTransform:'uppercase',color:'#768578'}}>Creator-confirmed record</div>
  <div style={{fontSize:40,marginTop:30}}>Course enrolment</div>
  <div style={{fontSize:72,lineHeight:1.07,letterSpacing:-3,marginTop:32,opacity:interpolate(f,[confirmAt,confirmAt+8],[0,1],clamp),translate:`0 ${lerp(15,0,p)}px`}}>Enrolment<br/>confirmed.</div>
  <div style={{height:1,background:'#e1e7dc',margin:'30px 0'}}/>
  <div style={{display:'flex',gap:16,alignItems:'center',fontSize:32,color:'#4d7358'}}><svg width="48" height="48" viewBox="0 0 48 48"><circle cx="24" cy="24" r="23" fill="#edf3df"/><path d="m13 24 8 8 15-17" fill="none" stroke="#4d7358" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={50} strokeDashoffset={50*(1-p)}/></svg>Confirmed by you</div>
  <div style={{fontSize:25,color:'#7b897b',marginTop:22}}>Fictional record · Sample data</div>
 </div>;
};

const ClarityStation=()=>{
 const f=useCurrentFrame();const p=progress(f,launchPlan.events.clarity-6,launchPlan.events.clarity+20);
 return <><svg width="952" height="730" style={{position:'absolute',inset:0}}><path d="M200 155C360 155 300 365 476 365S680 225 760 225M476 365C476 485 360 550 390 565" fill="none" stroke="#94b194" strokeWidth="2" strokeDasharray={1300} strokeDashoffset={1300*(1-p)}/><ellipse cx="476" cy="365" rx="235" ry="155" stroke="#c4d2b9" fill="none"/></svg><div style={{position:'absolute',left:406,top:295}}><Logo size={140}/></div><div data-qa="advanced-step-reply" style={{...card,position:'absolute',left:80,top:95,padding:'25px 35px',fontSize:42}}>Reply</div><div data-qa="advanced-step-followup" style={{...card,position:'absolute',right:55,top:175,padding:'25px 35px',fontSize:42}}>Follow up</div><div data-qa="advanced-step-record" style={{...card,position:'absolute',left:285,top:520,padding:'25px 35px',fontSize:42,background:yellow}}>Record</div></>;
};

const ClosingStation=()=>{
 const f=useCurrentFrame();
 return <><div data-qa="advanced-close-logo" style={{position:'absolute',left:376,top:65}}><Logo size={200}/></div><div data-qa="advanced-close-name" style={{position:'absolute',left:50,right:50,top:295,textAlign:'center',fontSize:110,letterSpacing:-7}}>DealDock</div><Enter at={launchPlan.events.closingLine} qa="advanced-close-line" style={{position:'absolute',left:80,right:80,top:440,fontSize:53,lineHeight:1.15,letterSpacing:-2,textAlign:'center'}}>Good conversations<br/>deserve a next step.</Enter><Enter at={launchPlan.events.closingLine+28} qa="advanced-close-cta" style={{position:'absolute',left:250,top:612,padding:'20px 30px',background:ink,color:paper,fontSize:36,borderRadius:38,display:'flex',gap:22,alignItems:'center'}}>Explore dealdock.io <Arrow size={31}/></Enter><div style={{position:'absolute',left:80,right:80,top:716,textAlign:'center',fontSize:25,color:'#768775',opacity:interpolate(f,[launchPlan.events.closingLine+28,launchPlan.events.closingLine+40],[0,1],clamp)}}>A product preview, built around the conversation.</div></>;
};

const CameraStage=()=>{
 const f=useCurrentFrame();const camera=cameraAt(f);const zoom=interpolate(f,[0,90,launchPlan.events.price,launchPlan.events.good,launchPlan.events.brand,launchPlan.events.draft,launchPlan.events.personalize,launchPlan.events.approve,launchPlan.events.close,911],[1,1.02,1.02,1.055,1,1,1.035,1.015,1,1],clamp);
 const leg=Math.min(6,Math.floor(camera.phase));const p=camera.phase-leg;const x0=leg*1080-camera.x+476;const x1=x0+1080;
 const dotY=(1-p)**3*365+3*(1-p)**2*p*120+3*(1-p)*p*p*600+p**3*365;
 const stations=[<OpeningStation key="opening"/>,<MessagesStation key="messages"/>,<BrandStation key="brand"/>,<ReplyStation key="reply"/>,<ApprovalStation key="approval"/>,<RecordStation key="record"/>,<ClarityStation key="clarity"/>,<ClosingStation key="close"/>];
 return <div data-stage="advanced-camera" style={{position:'absolute',left:64,top:700,width:952,height:760,overflow:'hidden',perspective:1800}}>
  <svg width="952" height="760" style={{position:'absolute',inset:0}}><path d={`M${x0} 365C${x0+440} 120 ${x1-440} 600 ${x1} 365`} fill="none" stroke="#a8b99b" strokeWidth="1.5" opacity=".55"/><circle cx="476" cy={dotY} r="7" fill={yellow} opacity={p>.015&&p<.985?1:0}/><circle cx="476" cy={dotY} r="15" fill={yellow} opacity={p>.015&&p<.985?.15:0}/></svg>
  {stations.map((station,i)=>{const x=i*1080-camera.x;if(Math.abs(x)>1230)return null;return <div key={i} data-station={i} style={{position:'absolute',left:0,top:0,width:952,height:760,translate:`${x}px ${Math.sin(camera.phase*Math.PI)*8}px`,scale:zoom,transformOrigin:'50% 50%',rotate:`${Math.sin(camera.phase*Math.PI)*.45}deg`,transform:`rotateY(${Math.sin(camera.phase*Math.PI)*3}deg)`}}>{station}</div>;})}
 </div>;
};

const AdvancedEffect=({index}:{index:number})=>{const cue=advancedCues[index];return <Sequence name={cue.description} from={cue.frame} durationInFrames={20}><Audio src={asset(cue.file)} volume={f=>cue.gain*interpolate(f,[0,1,16,20],[0,1,1,0],clamp)}/></Sequence>;};

export const DealDockAdvanced=()=><AbsoluteFill style={{fontFamily:'Arial, sans-serif',color:ink,background:paper}}>
 <AdvancedBackground/><AdvancedHeader/><StoryTitle/><CameraStage/>
 <div data-qa="advanced-footnote" style={{position:'absolute',left:88,right:88,top:1505,fontSize:25,color:'#7b8a7b'}}>Illustrative UI · Sample data · Human approval required</div>
 <Audio name="Eric · original uncut narration" src={asset(launchPlan.voice.file)} volume={1}/>
 <Audio name="Quiet music bed" src={asset('coffee-or-tea.mp3')} trimBefore={12*30} durationInFrames={launchPlan.durationInFrames} volume={f=>interpolate(f,[0,24,launchPlan.durationInFrames-55,launchPlan.durationInFrames],[0,.055,.055,0],clamp)}/>
 <AdvancedEffect index={0}/><AdvancedEffect index={1}/><AdvancedEffect index={2}/><AdvancedEffect index={3}/><AdvancedEffect index={4}/><AdvancedEffect index={5}/><AdvancedEffect index={6}/><AdvancedEffect index={7}/><AdvancedEffect index={8}/><AdvancedEffect index={9}/><AdvancedEffect index={10}/><AdvancedEffect index={11}/><AdvancedEffect index={12}/>
 <Captions/>
</AbsoluteFill>;
