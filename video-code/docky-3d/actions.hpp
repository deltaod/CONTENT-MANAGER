#pragma once
// Docky's action library and the shot script reader.
// A shot script is a text file, one action per line:
//   <start seconds> <end seconds> <action> [argument]
// Lines starting with # are notes. Actions overlap freely and blend in and out.
#include <fstream>
#include <sstream>
#include <string>
#include "docky.hpp"

namespace docky {

struct Act{ float a,b; std::string name,arg; };
struct LipKey{ float t,open,wide; };
struct Shot{ std::vector<Act> acts; float length=6; std::string bg="studio";
  std::vector<LipKey> lips; float lipStart=0; };   // from "lipsync <file.lips.txt> [start]"

inline Shot readShot(const char* path){
  Shot s; std::ifstream f(path); std::string line;
  while(std::getline(f,line)){
    if(line.empty()||line[0]=='#') continue;
    std::istringstream in(line); Act a;
    std::string first; in>>first;
    if(first=="length"){ in>>s.length; continue; }
    if(first=="background"){ in>>s.bg; continue; }
    if(first=="lipsync"){
      std::string file; in>>file; in>>s.lipStart;
      std::ifstream lf(file); LipKey k;
      while(lf>>k.t>>k.open>>k.wide) s.lips.push_back(k);
      continue;
    }
    a.a=std::stof(first); in>>a.b>>a.name; in>>a.arg;
    s.acts.push_back(a);
  }
  return s;
}

// Smooth in and out envelope for an action from a to b.
inline float env(float t,float a,float b){
  float e=std::min(.25f,(b-a)*.3f);
  return pulse(a,a+e,b-e,b,t);
}
inline float sideOf(const std::string& arg){ return arg=="left"?-1.f:1.f; }

struct Camera2{ float zoom=1, x=0, y=0; };

inline Pose animate(const Shot& shot,float t,Camera2& cam){
  Pose P; P.time=t;
  // Idle life: breathing, hood sway, tiny weight shifts, auto blink.
  P.squash=1+.018f*sinf(t*2.4f);
  P.hoodSwing=.25f*sinf(t*1.7f);
  P.lean=.025f*sinf(t*.9f);
  P.armSwingL=.05f*sinf(t*2.4f); P.armSwingR=.05f*sinf(t*2.4f+.6f);
  float bt=fmodf(t+.9f,3.4f); P.blink=pulse(0,.06f,.1f,.17f,bt);

  for(const Act& A:shot.acts){
    if(A.name=="walk"||A.name=="camera"||A.name=="move"){
      // Persistent actions: their effect holds after they end.
      float k=s(A.a,A.b,t);
      if(A.name=="walk"||A.name=="move"){
        float dx=std::stof(A.arg.empty()?"1":A.arg);
        P.pos.x+=dx*k;
        if(A.name=="walk"&&t>A.a&&t<A.b){
          float ph=(t-A.a)*7.f;
          P.footL=max(0.f,sinf(ph))*.8f; P.footR=max(0.f,-sinf(ph))*.8f;
          P.squash+=.05f*abs(sinf(ph)); P.lean+=.08f*sinf(ph);
          P.armSwingL+=.35f*sinf(ph); P.armSwingR-=.35f*sinf(ph);
          P.yaw+=.25f*(dx>0?1:-1)*env(t,A.a,A.b);
        }
      } else {
        float z=A.arg=="close"?.62f:A.arg=="medium"?.8f:A.arg=="wide"?1.25f:1.f;
        cam.zoom=mix(cam.zoom,z,k);
      }
      continue;
    }
    if(t<A.a||t>A.b) continue;
    float e=env(t,A.a,A.b), ph=(t-A.a)/max(.01f,A.b-A.a);
    const std::string& n=A.name;
    if(n=="wave"){
      float sd=sideOf(A.arg.empty()?"right":A.arg);
      if(sd<0){P.armRaiseL=mix(P.armRaiseL,.95f,e);P.waveL=e;} else {P.armRaiseR=mix(P.armRaiseR,.95f,e);P.waveR=e;}
      P.smile=mix(P.smile,.9f,e);P.open=mix(P.open,.6f,e);P.lean+=-sd*.06f*e;
    } else if(n=="jump"||n=="hop"){
      float hgt=n=="jump"?1.1f:.45f;
      float air=s(.18f,.22f,ph)*s(.8f,.76f,ph);
      float u=sat((ph-.2f)/.58f);
      P.pos.y+=hgt*4*u*(1-u)*air;
      float pre=pulse(0,.1f,.15f,.2f,ph), land=pulse(.76f,.8f,.86f,1.f,ph);
      P.squash*=1-.22f*pre-.2f*land+.14f*air*(1-abs(2*u-1));
      P.armRaiseL=mix(P.armRaiseL,.55f,air);P.armRaiseR=mix(P.armRaiseR,.55f,air);
      P.hoodSwing+=.6f*air*sinf(u*pi*2);
      P.footL=P.footR=.4f*air;
    } else if(n=="nod"){
      P.pitch+=.17f*sinf(ph*tau*2)*e;
    } else if(n=="shake"){
      P.yaw+=.32f*sinf(ph*tau*3)*e;
    } else if(n=="look"){
      float x=0,y=0;
      if(A.arg=="left")x=-1; else if(A.arg=="right")x=1; else if(A.arg=="up")y=1; else if(A.arg=="down")y=-1;
      P.lookX=mix(P.lookX,x,e);P.lookY=mix(P.lookY,y,e);
      P.yaw+=x*.28f*e;P.pitch-=y*.08f*e;
    } else if(n=="turn"){
      float deg=std::stof(A.arg.empty()?"30":A.arg);
      P.yaw+=deg*pi/180*e;
    } else if(n=="happy"){
      P.smile=mix(P.smile,1.f,e);P.open=mix(P.open,.75f,e);P.happyEyes=mix(P.happyEyes,1.f,e);
      P.blush=mix(P.blush,.9f,e);P.squash+=.04f*sinf(t*12)*e;
    } else if(n=="surprised"){
      P.eyeScale=mix(P.eyeScale,1.38f,e);P.open=mix(P.open,.9f,e);P.mouthWide=mix(P.mouthWide,-.7f,e);
      P.smile=mix(P.smile,.05f,e);P.brows=mix(P.brows,1.f,e);P.browL=mix(P.browL,1.f,e);P.browR=mix(P.browR,1.f,e);
      P.squash*=1+.07f*e;P.glow=mix(P.glow,1.6f,e);P.blink*=1-e;
    } else if(n=="worried"){
      P.smile=mix(P.smile,-.55f,e);P.open=mix(P.open,.12f,e);P.brows=mix(P.brows,1.f,e);
      P.browTilt=mix(P.browTilt,.9f,e);P.browL=mix(P.browL,.25f,e);P.browR=mix(P.browR,.25f,e);
      P.lookY=mix(P.lookY,-.35f,e);P.squash*=1-.04f*e;P.blush=mix(P.blush,.15f,e);
      P.armSwingL+=.4f*e;P.armSwingR+=.4f*e;P.armRaiseL=mix(P.armRaiseL,.2f,e);P.armRaiseR=mix(P.armRaiseR,.2f,e);
    } else if(n=="sad"){
      P.smile=mix(P.smile,-.85f,e);P.open=mix(P.open,.05f,e);P.brows=mix(P.brows,.9f,e);
      P.browTilt=mix(P.browTilt,.7f,e);P.lookY=mix(P.lookY,-.7f,e);P.pitch+=.1f*e;P.squash*=1-.06f*e;
      P.hoodSwing+=.4f*e;P.glow=mix(P.glow,.2f,e);
    } else if(n=="angry"){
      P.brows=mix(P.brows,1.f,e);P.browTilt=mix(P.browTilt,-.9f,e);P.smile=mix(P.smile,-.45f,e);
      P.open=mix(P.open,.25f,e);P.mouthWide=mix(P.mouthWide,.4f,e);P.squash*=1-.05f*e;P.blush=mix(P.blush,.8f,e);
    } else if(n=="thinking"){
      P.lookX=mix(P.lookX,.7f,e);P.lookY=mix(P.lookY,.75f,e);P.smile=mix(P.smile,.12f,e);
      P.open=mix(P.open,.06f,e);P.mouthWide=mix(P.mouthWide,-.5f,e);P.brows=mix(P.brows,.9f,e);
      P.browR=mix(P.browR,.8f,e);P.browL=mix(P.browL,-.1f,e);
      P.armRaiseL=mix(P.armRaiseL,.62f,e);P.armSwingL+=.85f*e;P.yaw-=.12f*e;P.lean-=.05f*e;
    } else if(n=="talk"){
      float syl=.15f+.55f*abs(sinf(t*9.5f+2*sinf(t*3.1f)))*s(.2f,.6f,abs(sinf(t*2.2f)));
      P.open=mix(P.open,syl,e);P.squash+=.02f*sinf(t*9.5f)*e;
    } else if(n=="glow"){
      P.glow=mix(P.glow,2.f,e);
    } else if(n=="point"){
      float sd=sideOf(A.arg.empty()?"right":A.arg);
      if(sd<0){P.armRaiseL=mix(P.armRaiseL,.55f,e);P.armSwingL+=.3f*e;} else {P.armRaiseR=mix(P.armRaiseR,.55f,e);P.armSwingR+=.3f*e;}
      P.yaw+=sd*.25f*e;P.lookX=mix(P.lookX,sd,e);
    } else if(n=="celebrate"){
      P.armRaiseL=mix(P.armRaiseL,1.f,e);P.armRaiseR=mix(P.armRaiseR,1.f,e);P.waveL=P.waveR=e;
      P.happyEyes=mix(P.happyEyes,1.f,e);P.smile=mix(P.smile,1.f,e);P.open=mix(P.open,.85f,e);
      P.pos.y+=.35f*abs(sinf(ph*pi*4))*e;P.glow=mix(P.glow,2.f,e);P.blush=mix(P.blush,1.f,e);
    } else if(n=="dance"){
      P.lean+=.22f*sinf(t*6.3f)*e;P.pos.y+=.12f*abs(sinf(t*6.3f))*e;P.hoodSwing+=.8f*sinf(t*6.3f)*e;
      P.armRaiseL=mix(P.armRaiseL,.45f+.3f*sinf(t*6.3f),e);P.armRaiseR=mix(P.armRaiseR,.45f-.3f*sinf(t*6.3f),e);
      P.smile=mix(P.smile,.9f,e);P.happyEyes=mix(P.happyEyes,.8f,e);
    } else if(n=="blink"){
      P.blink=max(P.blink,pulse(0,.3f,.6f,1,ph));
    } else if(n=="sleep"){
      P.blink=mix(P.blink,1.f,e);P.smile=mix(P.smile,.2f,e);P.open=mix(P.open,.05f,e);
      P.pitch+=.12f*e;P.squash+=.03f*sinf(t*1.3f)*e;P.glow=mix(P.glow,.15f,e);
    }
  }
  // Lip sync: mouth shapes from the voice's timings. Lips lead the sound by ~40 ms, as real mouths do,
  // and each shape eases in over 60 ms (shorter for quick sounds) so neighbouring sounds blend.
  if(!shot.lips.empty()){
    float lt=t-shot.lipStart+.04f;
    const auto& L=shot.lips;
    if(lt>=L.front().t && lt<=L.back().t+.3f){
      size_t i=0; while(i+1<L.size() && L[i+1].t<=lt) ++i;
      const LipKey& cur=L[i]; const LipKey& prev=L[i>0?i-1:0];
      float span=i+1<L.size()?L[i+1].t-cur.t:.2f;
      float k=s(0.f,min(.06f,max(.025f,span*.7f)),lt-cur.t);
      float o=mix(prev.open,cur.open,k), w=mix(prev.wide,cur.wide,k);
      P.open=o; P.mouthWide=w;
      // While talking: a warm half-smile, a little jaw bob and eyebrow life on open vowels.
      P.smile=max(P.smile,.45f); P.squash+=.015f*o; P.brows=max(P.brows,.0f);
    }
  }
  return P;
}

} // namespace docky
