#pragma once
// Docky: DealDock's mascot as a rigged 3D character for the C++ renderer.
// Units: Docky's body is about 2 units tall. +Y up, +Z toward the camera.
// Every control lives in Pose. Actions (actions.hpp) write into a Pose; build() draws it.
#include "studio.hpp"

namespace docky {

const V orange=rgb(0xf47a1c), orangeDeep=rgb(0xc85a14), cream=rgb(0xfde4d0),
        ink=rgb(0x161213), mouthDark=rgb(0x4a1812), tongue=rgb(0xf2553a),
        blushPink=rgb(0xf59a8e), cupDark=rgb(0x3a3140), glowCol=rgb(0xff7808), white=rgb(0xfffaf3);

struct Pose{
  // Body
  V pos{0,0,0};        // root on the floor (feet contact)
  float yaw=0;          // turn left/right (radians)
  float lean=0;         // side tilt (radians, + leans to his left)
  float pitch=0;        // forward/back tilt (radians, + leans toward camera)
  float squash=1;       // <1 squash, >1 stretch (volume kept)
  float hoodSwing=0;    // hood tip flop, -1..1
  // Arms: raise 0 = down at side, 1 = straight up. swing = forward(+)/back(-). wave = wave strength.
  float armRaiseL=0,armRaiseR=0,armSwingL=0,armSwingR=0,waveL=0,waveR=0;
  // Feet: lift 0..1
  float footL=0,footR=0;
  // Face
  float lookX=0,lookY=0;   // -1..1, eyes move inside the face
  float blink=0;           // 0 open, 1 closed
  float eyeScale=1;        // 1 normal, >1 surprised
  float happyEyes=0;       // 0 round eyes, 1 closed ^ ^ eyes
  float smile=.3f;         // -1 frown .. 1 big smile
  float open=.72f;         // mouth open 0..1
  float mouthWide=0;       // -1 narrow/round .. 1 wide
  float brows=0;           // how visible the brows are, 0..1
  float browL=0,browR=0;   // raise -1..1
  float browTilt=0;        // + worried (inner up), - angry (inner down)
  float blush=0;        // cheek blush 0..1
  float glow=.6f;          // headphone ring glow 0..2
  float time=0;            // seconds, for small oscillations
};

struct Rig{
  Stage& d; const Pose& P;
  M B; float sqY,sqXZ;
  Rig(Stage& stage,const Pose& pose):d(stage),P(pose){
    B=ry(P.yaw)*rz(-P.lean)*rx(P.pitch);
    sqY=P.squash; sqXZ=1/sqrtf(max(.3f,P.squash));
  }
  // Body local → world. Squash and stretch happen about the floor contact (y=-1).
  V W(V l)const{ V q{l.x*sqXZ,(l.y+1)*sqY-1,l.z*sqXZ}; return P.pos+V{0,.42f,0}+B*(q+V{0,1,0}); }
  V Wn(V n)const{ return norm(B*V{n.x/sqXZ,n.y/sqY,n.z/sqXZ}); }

  // ---------- Body: a soft superellipsoid "pot" ----------
  static constexpr float BA=.93f,BTOP=1.14f,BBOT=1.08f,BC=.84f,BN=2.3f;
  // Face opening: a rounded rectangle on the front, in body x,y.
  static constexpr float FW=.72f,FH=.47f,FY=.36f,FP=3.2f;
  static V shell(V d){
    float b=d.y>0?BTOP:BBOT;
    float r=powf(powf(abs(d.x)/BA,BN)+powf(abs(d.y)/b,BN)+powf(abs(d.z)/BC,BN),-1/BN);
    V p=d*r;
    if(d.y<0){p.x*=1+.07f*(-d.y);p.z*=1+.05f*(-d.y);}   // a little pot belly
    return p;
  }
  static float faceMaskXY(float x,float y){
    float X=abs(x)/FW,Y=abs(y-FY)/FH;
    return 1-powf(powf(X,FP)+powf(Y,FP),1/FP);
  }
  float faceMask(V d)const{ if(d.z<=0)return -1; V p=shell(d); return faceMaskXY(p.x,p.y); }
  V surface(V d)const{
    V p=shell(d);
    if(d.z>0){
      float m=faceMaskXY(p.x,p.y);
      // The face sits recessed inside the cuff, gently domed.
      p=p+d*(.05f*s(.0f,.5f,m));
    }
    return p;
  }
  static float zOn(float x,float y){
    float b=y>0?BTOP:BBOT;
    return BC*powf(max(.002f,1-powf(abs(x)/BA,BN)-powf(abs(y)/b,BN)),1/BN);
  }
  V faceDir(float fx,float fy)const{
    float x=fx*FW*.92f,y=FY+fy*FH*.92f;
    return norm(V{x,y,zOn(x,y)});
  }
  void facePoint(float fx,float fy,V& p,V& n)const{
    float e=.01f;
    p=surface(faceDir(fx,fy));
    V a=surface(faceDir(fx+e,fy))-surface(faceDir(fx-e,fy));
    V b=surface(faceDir(fx,fy+e))-surface(faceDir(fx,fy-e));
    n=norm(cross(a,b)); if(n.z<0)n=-n;
  }
  V faceW(float fx,float fy,float lift)const{ V p,n;facePoint(fx,fy,p,n); return W(p+n*lift); }
  M faceFrame(float fx,float fy)const{ V p,n;facePoint(fx,fy,p,n); return orient(Wn(n),B*Y); }

  void body(){
    d.globe(MATTE,240,150,[&](V q,float u,float v){
      V p=surface(q);
      float m=faceMask(q);
      V col=orange;
      if(m>-.02f){
        float t=sat((p.y-(FY-FH))/(2*FH));
        V peach=mix(rgb(0xe9b291),rgb(0xf6d3bd),s(.0f,.85f,t));
        col=mix(orangeDeep,peach,s(-.005f,.05f,m));
      }
      return Vertex{W(p),col,p};
    });
  }
  // The thick cuff of the hood around the face (a rounded rectangle tube).
  void cuff(){
    auto at=[&](float u){
      float a=tau*u-pi*.5f, c=cosf(a), sn=sinf(a);
      float X=copysignf(powf(abs(c),2/FP),c), Yv=copysignf(powf(abs(sn),2/FP),sn);
      float x=X*(FW+.035f), y=FY+Yv*(FH+.035f);
      V p=shell(norm(V{x,y,zOn(x,y)}));
      return W(p+norm(p)*.01f);
    };
    d.loft(MATTE,150,18,[&](float u){ u*=1.012f;
      float a=tau*u-pi*.5f, up=max(0.f,sinf(a));
      float th=.075f+.075f*powf(up,1.5f);
      return Vertex{at(u),orange,{th,th*.95f,0}};
    },B*Z);
  }
  // The hood's peak: a soft fin that rises from the top and curls to Docky's right (screen left).
  // The hood's peak, seen from the front: a rounded right-angled triangle.
  // The left side rises almost straight up, the tip curls to screen-left, the right side slopes down.
  void peak(){
    float sw=.16f*P.hoodSwing;
    d.globe(MATTE,140,100,[&](V q,float u,float v){
      float t=(q.y+1)*.5f;
      // Silhouette edges seen from the front: left side nearly upright, right side sloping to the tip.
      float lobe=expf(-sq((t-.82f)/.16f)); float Lx=-.82f+.1f*t-.2f*lobe+sw*t, Rx=mix(.88f,-.2f+sw,s(.12f,1.f,t));
      float cx=(Lx+Rx)*.5f, hw=(Rx-Lx)*.5f;
      float dep=mix(.8f,.38f,s(.2f,1.f,t));
      // Blunt, rounded ends instead of a pointed pole.
      float r=sqrtf(q.x*q.x+q.z*q.z), f=powf(r,.42f);
      float nx=r>1e-5f?q.x/r:0, nz=r>1e-5f?q.z/r:0;
      float y=mix(.45f,1.55f,t)+.06f*(1-f)*(t>.5f?1:-1);
      V p{cx+nx*f*hw,y,-.08f+nz*f*dep};
      return Vertex{W(p),orange,p};
    });
  }

  // Bold slanted "D" with a chamfered lower-left corner, printed on the belly.
  void logo(){
    const float h=.2f,sl=.22f,cx=-.02f,cy=-.45f;
    auto put=[&](float x,float y){
      x+=sl*y;
      V dd=norm(V{cx+x,cy+y,zOn(cx+x,cy+y)});
      V p=shell(dd); return W(p+dd*.006f);
    };
    auto quad=[&](auto f){ d.grid(MATTE,24,6,[&](float u,float v){V q=f(u,v);return Vertex{put(q.x,q.y),white,q};}); };
    float s0=.115f;                       // stroke width
    float L=-.19f;                      // stem left
    // stem with chamfer at the bottom left
    quad([&](float u,float v){ float y=mix(-h,h,u); float cut=max(0.f,(-.05f*h-y))*1.25f;
      return V{mix(L+cut,L+s0,v),y,0}; });
    // top and bottom bars
    for(float sg:{-1.f,1.f}) quad([&](float u,float v){ return V{mix(L+s0-.01f,.0f,u),sg*mix(h,h-s0,v),0}; });
    // bowl
    quad([&](float u,float v){ float a=mix(-pi*.5f,pi*.5f,u); float r=mix(h,h-s0,v);
      return V{0+r*cosf(a)*1.02f,r*sinf(a),0}; });
  }

  void eye(float side){
    float fx=side*.4f+.1f*P.lookX, fy=.02f+.08f*P.lookY;
    M F=faceFrame(fx,fy);
    float open=(1-P.blink)*(1-P.happyEyes);
    float sc=P.eyeScale;
    if(open>.04f){
      V c=faceW(fx,fy,.012f);
      d.ell(EYE,c,V{.11f*sc,.16f*sc*open,.055f},ink,F,28);
      V hl=faceW(fx+.04f*sc,fy+.11f*sc*open,.055f);
      d.ell(SPECK,hl,V{.024f*sc,.026f*sc*open,.012f},white,F,12);
      V hl2=faceW(fx-.045f*sc,fy-.06f*sc*open,.05f);
      if(false)d.ell(SPECK,hl2,V{.012f*sc,.013f*sc,.01f},white,F,10);
    }
    // Closed lid line: happy arc (^) or a blink line.
    float closed=max(P.happyEyes,P.blink);
    if(closed>.5f){
      float arc=P.happyEyes>P.blink?1.f:-.15f;
      d.tube(INK,14,6,[&](float u){ float x=(2*u-1);
        return faceW(fx+x*.09f*sc,fy-.01f+arc*.06f*(1-x*x),.02f); },ink,.016f);
    }
  }
  void brow(float side){
    if(P.brows<.05f) return;
    float raise=side<0?P.browL:P.browR;
    float fy=.43f+.1f*raise;
    d.tube(INK,12,6,[&](float u){
      float x=2*u-1; // -1 outer .. 1 inner
      float xi=side*(.36f-.1f*x);
      float y=fy+.025f*(1-x*x)+P.browTilt*.07f*x;
      return faceW(xi,y,.015f);
    },ink,.017f*P.brows,.012f*P.brows);
  }
  void mouth(){
    float hw=.27f*(1+.35f*P.mouthWide);
    float cy=-.26f;
    float depth=.03f+.62f*P.open;
    float sm=P.smile;
    d.grid(GLAZE,40,14,[&](float u,float v){
      float x=(2*u-1);
      float top=cy+sm*.07f*x*x-(sm<0?sm*.05f:0)+ .03f*P.open*(1-x*x)*(sm<0);
      float bot=top-depth*sqrtf(max(0.f,1-x*x))*(sm>=0?1.f:.7f);
      float y=mix(top,bot,v);
      float tb=.55f+.12f*x*x;bool tng=v>tb&&P.open>.15f;
      V col=tng?mix(mouthDark,tongue,s(tb,tb+.08f,v)):mix(mouthDark,rgb(0x3a1210),s(.2f,.0f,v));
      return Vertex{faceW(x*hw,y,.012f),col,{x,v,0}};
    });
    // Lip line keeps a closed mouth readable.
    if(P.open<.12f){
      d.tube(INK,20,6,[&](float u){float x=2*u-1;return faceW(x*hw,cy+sm*.09f*x*x,.02f);},mouthDark,.012f);
    }
  }
  void headphones(){
    for(float side:{-1.f,1.f}){
      V dir=norm(V{side,.0f,.06f});
      V base=shell(norm(V{side*BA,FY,0.f}));
      V c=W(base+dir*.05f);
      M F=orient(Wn(dir),B*Y);
      d.ell(MATTE,c,V{.38f,.46f,.22f},cupDark,F,32);
      d.ell(MATTE,W(base+dir*.2f),V{.25f,.31f,.05f},rgb(0x2c2530),F,26);
      float g=P.glow*(.85f+.15f*sinf(P.time*5.2f));
      d.ring(GLOW,W(base+dir*.2f),F,.33f,.032f,mix(glowCol,rgb(0xffe2b0),.35f*sat(g-1))*(.75f+.6f*g),56,10);
    }
  }
  void arm(float side){
    float raise=side<0?P.armRaiseL:P.armRaiseR;
    float swing=side<0?P.armSwingL:P.armSwingR;
    float wave=side<0?P.waveL:P.waveR;
    V shoulder{side*.85f,-.38f,.08f};
    float ang=raise*2.35f+wave*.42f*sinf(P.time*11.f);
    M A=rz(side*(ang+.14f))*rx(-swing*1.2f);
    V c=shoulder+A*V{side*.08f,-.22f,0};
    d.ell(MATTE,W(c),V{.25f*sqXZ,.35f*sqY,.25f*sqXZ},orange,B*A,28);
  }
  void feet(){
    M Y0=ry(P.yaw);
    for(float side:{-1.f,1.f}){
      float lift=side<0?P.footL:P.footR;
      V c=P.pos+Y0*V{side*.33f,.27f+.22f*lift,.06f};
      d.ell(MATTE,c,V{.3f,.29f,.3f},orange,Y0*rx(-.35f*lift),28);
    }
  }
  void build(){
    feet(); body(); cuff(); peak(); logo(); eye(-1); eye(1); brow(-1); brow(1); mouth(); headphones(); arm(-1); arm(1);
  }
};

} // namespace docky
