import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, Easing, interpolate, interpolateColors, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {launchPlan} from './launch-plan';

const ink='#18201d';
const yellow='#ffe04b';
const paper='#f6f7f2';
const muted='#758078';
const asset=(name:string)=>staticFile(`jobs/dealdock-launch-2026-11-10/${name}`);
const ease=Easing.bezier(.16,1,.3,1);
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const surface:CSSProperties={background:'#ffffff',border:'1.5px solid #e3e7df',borderRadius:30,boxShadow:'0 22px 65px #1c362514'};

const Logo=({size=64}:{size?:number})=><Img src={asset('dealdock-logo.png')} style={{width:size,height:size,objectFit:'contain'}}/>;
const Check=({size=32,color=ink}:{size?:number;color?:string})=><svg width={size} height={size} viewBox="0 0 40 40" fill="none"><path d="m10 20 7 7 14-15" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const Arrow=({size=36}:{size?:number})=><svg width={size} height={size} viewBox="0 0 40 40" fill="none"><path d="M8 20h23m-9-9 10 9-10 9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;

const Rise=({children,delay=0,style={},qa}:{children:ReactNode;delay?:number;style?:CSSProperties;qa?:string})=>{
  const f=useCurrentFrame();
  return <div data-qa={qa} style={{...style,opacity:interpolate(f,[delay,delay+10],[0,1],clamp)*Number(style.opacity??1),translate:`0 ${interpolate(f,[delay,delay+16],[26,0],{...clamp,easing:ease})}px`}}>{children}</div>;
};

const Heading=({children,kicker,dark=false,top=330}:{children:ReactNode;kicker:string;dark?:boolean;top?:number})=><div data-qa="heading" style={{position:'absolute',left:88,right:88,top}}>
  <div style={{fontSize:28,letterSpacing:4,textTransform:'uppercase',color:dark?'#b8c1b9':muted,marginBottom:30}}>{kicker}</div>
  <div style={{fontSize:94,fontWeight:500,lineHeight:1.06,letterSpacing:-5,color:dark?paper:ink}}>{children}</div>
</div>;

const PhraseSwap=({before,after,at}:{before:ReactNode;after:ReactNode;at:number})=>{
  const f=useCurrentFrame();
  return <div style={{display:'grid'}}><div style={{gridArea:'1 / 1',opacity:interpolate(f,[at-8,at-2],[1,0],clamp),translate:`0 ${interpolate(f,[at-8,at-2],[0,-12],clamp)}px`}}>{before}</div><div style={{gridArea:'1 / 1',opacity:interpolate(f,[at-1,at+7],[0,1],clamp),translate:`0 ${interpolate(f,[at-1,at+11],[15,0],{...clamp,easing:ease})}px`}}>{after}</div></div>;
};

const Ambient=({dark=false,strong=false,offset=0}:{dark?:boolean;strong?:boolean;offset?:number})=>{
  const f=useCurrentFrame()+offset;
  return <AbsoluteFill style={{background:dark?ink:paper,overflow:'hidden'}}>
    <div style={{position:'absolute',width:1120,height:1120,left:-120,top:strong?470:650,borderRadius:'50%',background:dark?'radial-gradient(circle,#b8d85726,transparent 65%)':`radial-gradient(circle,${strong?'#e8ed9a9c':'#ebf0d65e'},transparent 65%)`,translate:`${Math.sin(f/100)*55}px ${Math.cos(f/130)*40}px`}}/>
    <div style={{position:'absolute',width:1050,height:1000,left:300,top:650,background:dark?'radial-gradient(ellipse,#318c6b26,transparent 67%)':'radial-gradient(ellipse,#9ddac075,transparent 65%)',translate:`${Math.sin(f/120)*45}px 0`}}/>
  </AbsoluteFill>;
};

const Chrome=()=>{
  const f=useCurrentFrame();const s=launchPlan.scenes;
  return <><div data-qa="brand" style={{position:'absolute',left:88,top:126,display:'flex',alignItems:'center',gap:18,color:interpolateColors(f,[s[4].from,s[4].from+10,s[5].from,s[5].from+10],[ink,paper,paper,ink])}}><Logo size={58}/><span style={{fontSize:33,letterSpacing:-1,fontWeight:600}}>DealDock</span></div><div data-qa="preview-label" style={{position:'absolute',right:88,top:148,fontSize:22,letterSpacing:2.8,color:interpolateColors(f,[s[4].from,s[4].from+10,s[5].from,s[5].from+10],[muted,'#c2cbc0','#c2cbc0',muted])}}>PRODUCT PREVIEW</div></>;
};

const Scene=({children,index,dark=false,glow=false}:{children:ReactNode;index:number;dark?:boolean;glow?:boolean})=>{
  const f=useCurrentFrame();
  const span=launchPlan.scenes[index].duration;
  const entrance=index===0?1:interpolate(f,[0,10],[0,1],clamp);
  const contentIn=index===0?1:interpolate(f,[3,9],[0,1],clamp);
  const exit=index===7?1:interpolate(f,[span-6,span+1],[1,0],clamp);
  return <AbsoluteFill style={{background:dark?ink:paper,opacity:entrance}}><Ambient dark={dark} strong={glow} offset={launchPlan.scenes[index].from}/><div style={{position:'absolute',inset:0,opacity:contentIn*exit,translate:`0 ${interpolate(f,[0,14],[index?12:0,0],{...clamp,easing:ease})}px`}}>{children}</div></AbsoluteFill>;
};

const Chat=({text,kind='message',style={},delay=0,qa}:{text:string;kind?:'message'|'highlight'|'note';style?:CSSProperties;delay?:number;qa?:string})=>{
  const f=useCurrentFrame();
  return <div data-qa={qa} data-message={qa} data-onset={delay} style={{position:'absolute',...style,opacity:(f<delay?0:interpolate(f,[delay,delay+8],[.18,1],clamp))*Number(style.opacity??1),translate:`0 ${interpolate(f,[delay,delay+14],[24,0],{...clamp,easing:ease})}px`,scale:interpolate(f,[delay,delay+14],[.94,1],{...clamp,easing:ease})}}><div style={{...surface,padding:'30px 38px',maxWidth:700,background:kind==='highlight'?yellow:kind==='note'?'#e8ecdf':'#fff',color:ink,fontSize:42,lineHeight:1.28,letterSpacing:-1,border:kind==='highlight'?'1px solid #e7ca42':surface.border}}>{text}</div></div>;
};

const Customer=()=>{
  const f=useCurrentFrame();
  return <Scene index={0} glow><Heading kicker="For creators with something to sell">Your next customer<br/>might be right here.</Heading>
    <div style={{position:'absolute',left:100,top:820,width:880,height:570,scale:interpolate(f,[0,130],[.95,1.035],{...clamp,easing:ease})}}>
      <svg width="880" height="570" style={{position:'absolute',inset:0}}><ellipse cx="440" cy="290" rx="360" ry="210" stroke="#b7cbb9" strokeWidth="1.5" fill="none"/><ellipse cx="440" cy="290" rx="255" ry="145" stroke="#c8d7bb" strokeWidth="1.5" fill="none"/></svg>
      <div style={{position:'absolute',left:340,top:190,width:200,height:200,borderRadius:'50%',background:'radial-gradient(circle at 28% 24%,#fffac1,#d8e68b 39%,#60a98a 78%,#426e61)',boxShadow:'inset -15px -15px 25px #244d4320,0 35px 70px #315f3a20',translate:`0 ${Math.sin(f/28)*10}px`}}/>
      <Chat text="Can I join your course?" kind="highlight" style={{left:36,top:65,rotate:'-2deg'}} delay={18} qa="opening-enquiry"/>
      <Chat text="What's included?" style={{left:350,top:390,rotate:'2deg'}} delay={46} qa="opening-included"/>
    </div><div data-qa="footnote" style={{position:'absolute',left:88,top:1465,color:muted,fontSize:26}}>Fictional messages · No customer data</div>
  </Scene>;
};

const Inbox=()=>{
  const f=useCurrentFrame();const start=launchPlan.scenes[1].from;const reveal=launchPlan.events.good-start;
  return <Scene index={1}><Heading kicker="The inbox problem"><PhraseSwap at={reveal} before={<>A busy inbox.<br/>A familiar story.</>} after={<>Good enquiries.<br/>Terrible hiding spots.</>}/></Heading>
    <div style={{position:'absolute',left:88,right:88,top:785,height:645,scale:interpolate(f,[0,200],[1,.98],clamp)}}>
      <div style={{...surface,position:'absolute',left:30,right:30,top:0,height:610,background:'#eef0e9',boxShadow:'0 15px 60px #233c2210',rotate:'-2deg'}}/>
      <Chat text="Love this!" style={{left:45,top:55,rotate:'-2deg',opacity:interpolate(f,[reveal-5,reveal+9],[1,.55],clamp)}} delay={launchPlan.events.love-start} qa="message-love"/>
      <Chat text="What's the price?" kind="highlight" style={{left:170,top:240,rotate:'1deg',zIndex:2}} delay={launchPlan.events.price-start} qa="message-price"/>
      <Chat text="I'll reply later…" kind="note" style={{left:300,top:430,rotate:'-1deg'}} delay={launchPlan.events.later-start} qa="message-later"/>
    </div><div data-qa="footnote" style={{position:'absolute',left:88,top:1470,fontSize:26,color:muted}}>Fictional scenario · Buying questions can get buried.</div>
  </Scene>;
};

const Introduce=()=>{
  const f=useCurrentFrame();
  return <Scene index={2} glow><div data-qa="brand-reveal" style={{position:'absolute',inset:'460px 88px 500px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',paddingBottom:35}}>
    <div style={{position:'absolute',width:740,height:740,borderRadius:'50%',border:'1px solid #c5d6c2',rotate:`${f*.1}deg`,scale:interpolate(f,[0,90],[.75,1.12],{...clamp,easing:ease})}}/>
    <div style={{position:'absolute',width:560,height:560,borderRadius:'50%',border:'1px solid #d0d9bd',scale:interpolate(f,[0,90],[1.2,1],{...clamp,easing:ease})}}/>
    <Rise style={{scale:interpolate(f,[0,24],[.9,1],{...clamp,easing:ease})}}><Logo size={242}/></Rise>
    <Rise style={{fontSize:116,fontWeight:500,letterSpacing:-7,marginTop:40}}>Meet DealDock.</Rise>
    <Rise delay={4} style={{fontSize:38,color:'#536558',marginTop:28}}>A clearer next step for your DMs.</Rise>
  </div></Scene>;
};

const Workflow=()=>{
  const f=useCurrentFrame();const draftAt=launchPlan.events.draft-launchPlan.scenes[3].from;const draft=f>=draftAt;const typed="Happy to help! What would you like to learn?";
  return <Scene index={3}><Heading kicker="A reply you can review"><PhraseSwap at={draftAt} before={<>A promising enquiry.<br/>A clearer next step.</>} after={<>Draft it.<br/>Make it yours.</>}/></Heading>
    <div style={{position:'absolute',left:88,right:88,top:792,scale:interpolate(f,[0,190],[.96,1.025],{...clamp,easing:ease})}}>
      <Rise qa="reply-card" style={{...surface,padding:34}}>
        <div style={{display:'flex',alignItems:'center',gap:22,borderBottom:'1px solid #e5e9df',paddingBottom:28,marginBottom:28}}><div style={{width:68,height:68,borderRadius:'50%',background:'#eceddf',display:'flex',alignItems:'center',justifyContent:'center',fontSize:30}}>A</div><div><div style={{fontSize:34,fontWeight:600}}>Course enquiry</div><div style={{fontSize:25,color:muted,marginTop:7}}>Fictional conversation</div></div><div style={{marginLeft:'auto',fontSize:25,background:'#eef1db',padding:'12px 18px',borderRadius:25}}>Offer question</div></div>
        <div style={{fontSize:43,lineHeight:1.32,letterSpacing:-1,padding:'20px 0 32px'}}>“Is your course right for me?”</div>
        <div style={{height:1,background:'#e5e9df'}}/>
        <div style={{paddingTop:25,fontSize:25,color:muted,letterSpacing:1.3,textTransform:'uppercase'}}>Editable draft</div>
        <div style={{marginTop:18,padding:'25px 24px',height:150,boxSizing:'border-box',borderRadius:18,background:interpolateColors(f,[draftAt,draftAt+10],['#f0f2eb','#f7f4dc']),border:'1.5px solid #d9cc77',fontSize:39,lineHeight:1.35,color:draft?ink:'#a2aaa0'}}>{draft?typed.slice(0,Math.floor(interpolate(f,[draftAt,draftAt+32],[0,typed.length],clamp))):'A reply you can review and edit.'}<span style={{opacity:draft&&f<draftAt+44?1:0,color:'#9a8a31'}}>│</span></div>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:27}}><span style={{fontSize:26,color:muted}}>Ready for your review</span><div style={{background:ink,borderRadius:26,padding:'17px 28px',fontSize:29,color:paper,display:'flex',gap:12,alignItems:'center'}}>Review reply <Arrow size={27}/></div></div>
      </Rise>
    </div><div data-qa="footnote" style={{position:'absolute',left:88,top:1470,fontSize:26,color:muted}}>Illustrative UI · Sample data · Product preview</div>
  </Scene>;
};

const Approval=()=>{
  const f=useCurrentFrame();const click=launchPlan.events.send-launchPlan.scenes[4].from;
  return <Scene index={4} dark><Heading kicker="Human approval is the point" dark>You approve<br/>every send.</Heading>
    <div style={{position:'absolute',left:88,right:88,top:850}}>
      <Rise qa="approval-card" style={{border:'1px solid #4b5a50',borderRadius:35,padding:42,background:'#24332a'}}>
        <div style={{display:'flex',alignItems:'center',gap:20,fontSize:30,color:'#dbe5d7'}}><div style={{width:46,height:46,borderRadius:'50%',background:'#758f55',display:'flex',alignItems:'center',justifyContent:'center'}}><Check size={30} color={paper}/></div>Draft reviewed</div>
        <div style={{margin:'35px 0',height:1,background:'#435447'}}/>
        <div style={{fontSize:39,lineHeight:1.4,color:paper}}>A useful draft.<br/>The final decision stays with you.</div>
        <div style={{marginTop:45,borderRadius:25,background:yellow,padding:'27px 30px',fontSize:39,color:ink,display:'flex',alignItems:'center',justifyContent:'space-between',scale:interpolate(f,[click-5,click,click+7],[1,.97,1],{...clamp,easing:ease})}}>Approve &amp; send <Arrow/></div>
      </Rise>
      <div style={{position:'absolute',left:610,top:325,translate:`${interpolate(f,[5,click-3],[75,0],{...clamp,easing:ease})}px ${interpolate(f,[5,click-3],[55,0],{...clamp,easing:ease})}px`,opacity:interpolate(f,[5,14],[0,1],clamp)}}><svg width="78" height="90" viewBox="0 0 78 90"><path d="M12 8 65 48 40 52 30 78Z" fill={paper} stroke={ink} strokeWidth="5" strokeLinejoin="round"/></svg></div>
    </div><div data-qa="footnote" style={{position:'absolute',left:88,top:1470,color:'#a6b7a8',fontSize:26}}>Illustrative approval workflow · No messages sent</div>
  </Scene>;
};

const Ledger=()=>{
  const f=useCurrentFrame();
  return <Scene index={5}><Heading kicker="Keep a clear record">When it becomes<br/>a confirmed sale.</Heading>
    <div style={{position:'absolute',left:123,right:123,top:800}}>
      <Rise qa="record-card" style={{...surface,padding:'44px 40px',rotate:`${interpolate(f,[0,55],[1,0],{...clamp,easing:ease})}deg`}}>
        <div style={{fontSize:26,color:muted,textTransform:'uppercase',letterSpacing:2}}>Creator-confirmed record</div>
        <div style={{fontSize:42,letterSpacing:-1,marginTop:31}}>Course enrolment</div>
        <Rise delay={launchPlan.events.confirmed-launchPlan.scenes[5].from}><div style={{fontSize:62,letterSpacing:-2,lineHeight:1.12,marginTop:30}}>Enrolment<br/>confirmed.</div></Rise>
        <div style={{margin:'32px 0',height:1,background:'#e3e8dc'}}/>
        <div style={{display:'flex',gap:16,alignItems:'center',fontSize:35,color:'#3e644b'}}><div style={{borderRadius:'50%',background:'#e8efdc',width:52,height:52,display:'flex',alignItems:'center',justifyContent:'center'}}><Check size={35}/></div>Confirmed by you</div>
        <div style={{fontSize:26,color:muted,marginTop:29}}>Fictional record · Sample data</div>
      </Rise>
      <Rise delay={35} qa="record-note" style={{marginTop:27,padding:'25px 32px',borderRadius:24,background:'#e9eddf',fontSize:32,color:'#5c6c59'}}>Keep estimates separate from confirmed sales.</Rise>
    </div>
  </Scene>;
};

const Clarity=()=>{
  const f=useCurrentFrame();
  return <Scene index={6} glow><Heading kicker="A little less mental juggling"><PhraseSwap at={launchPlan.events.clarity-launchPlan.scenes[6].from} before={<>Less inbox<br/>hide-and-seek.</>} after={<>More clarity on<br/>what’s next.</>}/></Heading>
    <div style={{position:'absolute',left:88,top:800,width:904,height:610}}>
      <svg width="904" height="610" style={{position:'absolute',inset:0}}><path d="M170 105C330 105 285 300 452 300S650 105 760 105M452 300C452 400 300 500 180 500M452 300C452 400 650 500 760 500" stroke="#b6c8b1" strokeWidth="2" fill="none" strokeDasharray="1400" strokeDashoffset={interpolate(f,[0,80],[1400,0],{...clamp,easing:ease})}/></svg>
      <Rise delay={2} qa="workflow-logo" style={{position:'absolute',left:346,top:194}}><Logo size={210}/></Rise>
      <Chat text="Reply" style={{left:40,top:30}} delay={10} qa="step-reply"/>
      <Chat text="Follow up" style={{right:0,top:30}} delay={23} qa="step-followup"/>
      <Chat text="Record" kind="highlight" style={{left:45,top:455}} delay={35} qa="step-record"/>
      <Rise delay={40} qa="workflow-note" style={{position:'absolute',right:25,top:485,fontSize:30,color:'#63775c'}}>One next step at a time.</Rise>
    </div></Scene>;
};

const Close=()=>{
  const f=useCurrentFrame();
  return <Scene index={7} glow><div data-qa="closing-card" style={{position:'absolute',inset:'430px 88px 470px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',paddingBottom:35}}>
    <div style={{position:'absolute',width:850,height:850,border:'1px solid #c7d6bb',borderRadius:'50%',scale:interpolate(f,[0,160],[.88,1.07],{...clamp,easing:ease})}}/>
    <Rise><Logo size={180}/></Rise>
    <Rise delay={6} style={{fontSize:100,letterSpacing:-6,marginTop:28,fontWeight:500}}>DealDock</Rise>
    <Rise delay={15} style={{fontSize:58,lineHeight:1.15,letterSpacing:-2,textAlign:'center',marginTop:38}}>Good conversations<br/>deserve a next step.</Rise>
    <Rise delay={28} style={{marginTop:52,padding:'21px 32px',borderRadius:40,background:ink,color:paper,fontSize:38,letterSpacing:-1,display:'flex',gap:24,alignItems:'center'}}>Explore dealdock.io <Arrow/></Rise>
    <Rise delay={37} style={{fontSize:26,color:'#6e7e67',marginTop:35}}>Product preview · Sample-data visuals</Rise>
  </div></Scene>;
};

const Captions=()=>{
  const f=useCurrentFrame();
  const active=launchPlan.captions.find(c=>f>=c.from&&f<=c.to+3);
  if(!active)return null;
  return <div data-qa="caption" style={{position:'absolute',left:88,right:88,bottom:198,display:'flex',justifyContent:'center'}}><div style={{padding:'17px 25px',background:'#18201df0',border:'1px solid #ffffff26',borderRadius:20,color:'#fff',fontSize:36,lineHeight:1.3,textAlign:'center',maxWidth:900}}>{active.text}</div></div>;
};

const Effect=({index}:{index:number})=>{const c=launchPlan.cues[index];return <Sequence from={c.frame} durationInFrames={20} name={c.description}><Audio src={asset(c.file)} volume={(f)=>c.gain*interpolate(f,[0,1,16,20],[0,1,1,0],clamp)}/></Sequence>;};

export const DealDockLaunch=()=>{
  const s=launchPlan.scenes;
  return <AbsoluteFill style={{fontFamily:'Arial, sans-serif',color:ink,background:paper}}>
    <Sequence from={s[0].from} durationInFrames={s[0].duration+10} name="01 · Customer in the DMs"><Customer/></Sequence>
    <Sequence from={s[1].from} durationInFrames={s[1].duration+10} name="02 · Buried buying question"><Inbox/></Sequence>
    <Sequence from={s[2].from} durationInFrames={s[2].duration+10} name="03 · Meet DealDock"><Introduce/></Sequence>
    <Sequence from={s[3].from} durationInFrames={s[3].duration+10} name="04 · Editable reply"><Workflow/></Sequence>
    <Sequence from={s[4].from} durationInFrames={s[4].duration+10} name="05 · You approve every send"><Approval/></Sequence>
    <Sequence from={s[5].from} durationInFrames={s[5].duration+10} name="06 · Creator-confirmed sale"><Ledger/></Sequence>
    <Sequence from={s[6].from} durationInFrames={s[6].duration+10} name="07 · Clarity"><Clarity/></Sequence>
    <Sequence from={s[7].from} durationInFrames={s[7].duration} name="08 · Brand close"><Close/></Sequence>
    <Audio name="Eric · original uncut narration" src={asset(launchPlan.voice.file)} volume={1}/>
    <Audio name="Quiet music bed" src={asset('coffee-or-tea.mp3')} trimBefore={12*launchPlan.fps} durationInFrames={launchPlan.durationInFrames} volume={(f)=>interpolate(f,[0,24,launchPlan.durationInFrames-55,launchPlan.durationInFrames],[0,.06,.06,0],clamp)}/>
    <Effect index={0}/><Effect index={1}/><Effect index={2}/><Effect index={3}/><Effect index={4}/><Effect index={5}/><Effect index={6}/><Effect index={7}/><Effect index={8}/><Effect index={9}/>
    <Chrome/>
    <Captions/>
  </AbsoluteFill>;
};

export {Logo, Check, Arrow, Captions};
