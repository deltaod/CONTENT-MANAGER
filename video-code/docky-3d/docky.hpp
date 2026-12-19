#pragma once
// Docky: DealDock's mascot as a rigged 3D character for the C++ renderer.
// Units: Docky's body is about 2 units tall. +Y up, +Z toward the camera.
// Every control lives in Pose. Actions (actions.hpp) write into a Pose; build() draws it.
#include "studio.hpp"
#include "dmark.hpp"

namespace docky {

const V orange=rgb(0xff7a1a), orangeDeep=rgb(0xc85a14), cream=rgb(0xfde4d0),
        ink=rgb(0x15171c), mouthDark=rgb(0x1e0904), tongue=rgb(0xf7562a),
        blushPink=rgb(0xf59a8e), cupDark=rgb(0x2f2828), glowCol=rgb(0xff8c1a), white=rgb(0xfffaf3);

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
  static constexpr bool USEPEAK=false;
  static inline float hoodSway=0;   // set each frame from Pose::hoodSwing
  static constexpr float TIPH=.4f,TIPX=.36f;
  static constexpr float BA=1.0f,BTOP=1.35f,BBOT=1.08f,BC=.84f,BN=2.7f;
  // Face opening: a rounded rectangle on the front, in body x,y.
  static constexpr float FW=.88f,FH=.6f,FY=.36f,FP=3.2f;
  static V shell(V d){
    float b=d.y>0?BTOP:BBOT;
    float r=powf(powf(abs(d.x)/BA,BN)+powf(abs(d.y)/b,BN)+powf(abs(d.z)/BC,BN),-1/BN);
    V p=d*r;
    if(d.y<0){float b=sinf(pi*min(1.f,-d.y*1.4f));p.x*=1+.03f*b;p.z*=1+.02f*b;}   // a little pot belly
    // The hood's tip grows out of the same surface: the crown rises, narrows and leans to screen-left.
    float h=s(1.0f,BTOP,p.y)*s(.0f,.3f,d.y);
    if(h>0){
      // The whole crown moves as one soft cap, so its end stays round instead of pinching to a point.
      float up=s(0.f,.75f,h), lean=s(.1f,.85f,h);
      p.y+=TIPH*up*(1-.45f*d.x);
      p.x=p.x*(1+.22f*up)-(TIPX-.16f*hoodSway)*lean;
      p.z*=1-.05f*up;
    }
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
      p=p-d*(.13f*s(.0f,.12f,m));
    }
    return p;
  }
  static float zOn(float x,float y){
    float b=y>0?BTOP:BBOT;
    return BC*powf(max(.002f,1-powf(abs(x)/BA,BN)-powf(abs(y)/b,BN)),1/BN);
  }
  // The face screen: a puffy cream cushion sitting in the hood opening.
  static constexpr float CN=2.45f,CD=.18f,CS=.96f;
  float cushionZ()const{ return zOn(0,FY)-.17f; }
  V cushionAt(float fx,float fy)const{
    float k=max(0.f,1-powf(abs(fx),CN)-powf(abs(fy),CN));
    float x=fx*FW*CS,y=FY+fy*FH*CS; return V{x,y,zOn(x,y)-.17f+CD*powf(k,1/CN)};
  }
  void facePoint(float fx,float fy,V& p,V& n)const{
    float e=.01f;
    p=cushionAt(fx,fy);
    V a=cushionAt(fx+e,fy)-cushionAt(fx-e,fy);
    V b=cushionAt(fx,fy+e)-cushionAt(fx,fy-e);
    n=norm(cross(a,b)); if(n.z<0)n=-n;
  }
  void cushion(){
    float zc=cushionZ();
    d.globe(SKIN,120,90,[&](V q,float u,float v){
      float r=powf(powf(abs(q.x/(FW*CS)),CN)+powf(abs(q.y/(FH*CS)),CN)+powf(abs(q.z/CD),CN),-1/CN);
      V p=q*r; p.y+=FY; p.z+=zOn(p.x,p.y)-.17f; (void)zc;
      float t=sat((q.y*r/(FH*CS)+1)*.5f);
      V col=mix(rgb(0xf0bba4),rgb(0xfad3c3),s(.05f,.9f,t))*mix(.8f,1.f,s(.05f,.6f,q.z));
      return Vertex{W(p),col,p};
    });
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
      float x=X*(FW+.01f), y=FY+Yv*(FH+.01f);
      V p=shell(norm(V{x,y,zOn(x,y)}));
      return W(p-norm(p)*.045f);
    };
    d.loft(MATTE,150,18,[&](float u){ u*=1.012f;
      float a=tau*u-pi*.5f, up=max(0.f,sinf(a));
      float th=.1f+.015f*powf(up,1.5f);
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
      float lobe=expf(-sq((t-.82f)/.2f)), kk=s(.28f,1.f,t);
      float Lx=-.78f+.16f*s(.3f,.6f,t)-.24f*lobe+sw*t;
      float Rx=-.2f+sw+1.0f*sqrtf(max(0.f,1-kk*kk));
      float cx=(Lx+Rx)*.5f, hw=(Rx-Lx)*.5f*mix(.9f,1.f,s(.0f,.5f,t));
      float dep=mix(.58f,.46f,s(.2f,1.f,t));
      // Blunt, rounded ends instead of a pointed pole.
      float r=sqrtf(q.x*q.x+q.z*q.z), f=powf(r,.3f);
      float nx=r>1e-5f?q.x/r:0, nz=r>1e-5f?q.z/r:0;
      float y=mix(.7f,1.72f,t)+.06f*(1-f)*(t>.5f?1:-1);
      V p{cx+nx*f*hw,y,-.24f+nz*f*dep};
      return Vertex{W(p),orange,p};
    });
  }

  // The white "D" mark from d-mark.svg, printed on the belly as a fine decal.
  void logo(){
    const float hgt=.34f, wid=hgt*537.f/408.f, cx=.03f, cy=-.6f;
    d.grid(MATTE,180,140,[&](float u,float v){
      float x=cx+(u-.5f)*wid, y=cy+(.5f-v)*hgt;
      bool in=dmarkInside(u*537.f,v*408.f);
      V dd=norm(V{x,y,zOn(x,y)}); V p=shell(dd);
      return Vertex{W(p+dd*(in?.006f:-.02f)),in?white*1.12f:orange,p};
    });
  }

  void eye(float side){
    float fx=side*.41f+.1f*P.lookX, fy=.15f+.08f*P.lookY;
    M F=faceFrame(fx,fy);
    float open=(1-P.blink)*(1-P.happyEyes);
    float sc=P.eyeScale;
    if(open>.04f){
      // Glossy bead: near-black with a warm brown glow at the bottom, a thin light rim, one round highlight.
      float ew=.107f*sc, eh=.158f*sc*open;
      V c=faceW(fx,fy,.006f);
      d.globe(EYE,36,24,[&](V q,float u,float v){
        V l=q*V{ew,eh,.045f};
        V col=mix(ink,rgb(0x4a3028),s(-.1f,-.95f,q.y)*.85f);
        return Vertex{c+F*l,col,l};
      });
      float sx=ew/(FW*CS), sy=eh/(FH*CS);
      d.tube(MATTE,48,6,[&](float u){ float a=tau*u; return faceW(fx+cosf(a)*(sx+.004f),fy+sinf(a)*(sy+.005f),.004f); },rgb(0xfde9dc),.0045f);
      V hl=faceW(fx+.38f*sx,fy+.48f*sy,.05f);
      d.ell(SPECK,hl,V{.03f*sc,.032f*sc*open,.01f},white,F,16);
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
    float hw=.215f*(1+.35f*P.mouthWide);
    float cy=-.13f;
    float depth=.03f+.58f*P.open;
    float sm=P.smile;
    // Top edge: flat in the middle, corners lifting into the smile. Bottom: a round, full bowl.
    // One smooth rounded outline: a near-flat top with small round corners, and a deep round bowl.
    const float ht=.07f, nt=7.f, nb=2.2f;
    float hb=max(.02f,depth-ht), c0=cy-ht;
    auto topY=[&](float x){ float ax=min(1.f,abs(x)); return c0+ht*powf(max(0.f,1-powf(ax,nt)),1/nt)+sm*.05f*x*x-(sm<0?sm*.05f*(1-x*x):0); };
    auto botY=[&](float x){ float ax=min(1.f,abs(x)); return c0-hb*powf(max(0.f,1-powf(ax,nb)),1/nb)*(sm>=0?1.f:.7f)+sm*.05f*x*x; };
    d.grid(GLAZE,48,18,[&](float u,float v){
      float x=(2*u-1);
      float top=topY(x),bot=botY(x),y=mix(top,bot,v);
      // Tongue: a soft half-ellipse resting in the bottom of the mouth.
      float th=(top-bot)*.5f*max(0.f,1-sq(x/.78f));
      float above=y-bot;
      float tg=0.f;(void)th;(void)above;
      V inner=mix(mouthDark,rgb(0x3b130b),s(.1f,.75f,v));
      V col=mix(inner,tongue,tg);
      return Vertex{faceW(x*hw,y,.01f),col,{x,v,0}};
    });
    // Tongue: fills the bottom of the bowl up to a soft curved line.
    if(P.open>.15f){
      float d0=topY(0)-botY(0);
      auto tTop=[&](float x){ return botY(0)+d0*(.5f-.38f*x*x); };
      d.grid(GLAZE,48,12,[&](float u,float v){
        float x=2*u-1;
        // keep only the part of the bowl below the tongue line
        float lim=1.f; for(int k=0;k<12;k++){ float m=(lim+0)*.5f; (void)m; }
        float xs=x*.9f;
        float b=botY(xs)+.006f, tt=max(b,tTop(xs));
        float y=mix(b,tt,v);
        V col=mix(tongue,rgb(0xff8060),s(.4f,1.f,v)*.3f);
        return Vertex{faceW(xs*hw,y,.016f),col,{x,v,0}};
      });
    }
    // Thin light lip rim around the opening.
    if(P.open>=.12f){
      d.tube(MATTE,64,6,[&](float u){
        float x=2*u-1; float t=u<.5f?0:1; (void)t;
        float xx=cosf(pi*2*u), yy;
        if(u<.5f){ xx=1-4*u; yy=topY(xx)+.012f; } else { xx=-1+4*(u-.5f); yy=botY(xx)-.012f; }
        float ex=xx*(1+.03f); (void)x;
        return faceW(ex*hw,yy,.006f);
      },rgb(0xfff0e4),.006f);
    }
    if(P.open<.12f){
      d.tube(INK,20,6,[&](float u){float x=2*u-1;return faceW(x*hw,topY(x),.02f);},mouthDark,.012f);
    }
  }
  // Headphones: a thick rounded puck on each side, its outer face slightly domed,
  // with a glowing ring set into that face near the rim.
  void headphones(){
    float g=P.glow*(.85f+.15f*sinf(P.time*5.2f));
    for(float side:{-1.f,1.f}){
      V dir=norm(V{side,.0f,.36f});
      V base=shell(norm(V{side*BA,FY-.02f,-.2f}));
      M F=orient(Wn(dir),B*Y);
      const float a=.42f,b=.52f,th=.15f;         // half width, half height, half thickness
      V c=base+dir*(th*.75f);
      auto at=[&](V l){ return W(c)+F*l; };
      // puck body: round in its face, soft edges, outer face domed
      d.globe(MATTE,64,40,[&](V q,float u,float v){
        float rr=powf(powf(abs(q.x),2.f)+powf(abs(q.y),2.f),.5f);
        float k=powf(powf(rr,4.f)+powf(abs(q.z),4.f),-.25f);
        V l{q.x*k*a,q.y*k*b,q.z*k*th};
        if(l.z>0) l.z+=.05f*max(0.f,1-sq(l.x/a)-sq(l.y/b));
        float shade=mix(1.15f,.8f,s(-.5f,.7f,q.y));
        return Vertex{at(l),rgb(0x3a2a26)*shade,l};
      });
      // darker inner plate
      d.ell(MATTE,at(V{0,0,th+.03f}),V{a*.84f,b*.84f,.035f},rgb(0x2a1d1a),F,32);
      // glow spill on the face, then the bright ring itself
      V gc=mix(glowCol,rgb(0xffc060),.3f+.2f*sat(g-1));
      d.ring(GLOW,at(V{0,0,th+.05f}),F,a*.8f,.06f,rgb(0x7a3012)*(.45f+.4f*g),64,8);
      d.ring(GLOW,at(V{0,0,th+.08f}),F,a*.86f,.03f,gc*(1.f+.45f*g),64,10);
      (void)b;
    }
  }
  void arm(float side){
    float raise=side<0?P.armRaiseL:P.armRaiseR;
    float swing=side<0?P.armSwingL:P.armSwingR;
    float wave=side<0?P.waveL:P.waveR;
    V shoulder{side*.86f,-.3f,.14f};
    float ang=raise*2.35f+wave*.42f*sinf(P.time*11.f);
    M A=rz(side*(ang+.58f))*rx(-swing*1.2f);
    // An egg: slimmer at the shoulder, fuller at the hand end.
    d.globe(MATTE,40,28,[&](V q,float u,float v){
      float taper=1+.16f*(-q.y);
      V l{q.x*.29f*taper*sqXZ,q.y*.36f*sqY-.24f,q.z*.27f*taper*sqXZ};
      return Vertex{W(shoulder+A*l),orange,l};
    });
  }
  void feet(){
    M Y0=ry(P.yaw);
    for(float side:{-1.f,1.f}){
      float lift=side<0?P.footL:P.footR;
      V c=P.pos+Y0*V{side*.37f,.26f+.22f*lift,.06f};
      M F=Y0*rz(side*.06f)*rx(-.35f*lift);
      const float a=.3f,bh=.26f,cz=.29f,nr=2.3f,ny=3.6f;
      d.globe(MATTE,48,32,[&](V q,float u,float v){
        float r=powf(powf(abs(q.x/a),nr)+powf(abs(q.y/bh),ny)+powf(abs(q.z/cz),nr),-1/max(nr,ny));
        // normalise against both exponents so the shape stays closed
        V p=q*r;
        float e=powf(abs(p.x/a),nr)+powf(abs(p.y/bh),ny)+powf(abs(p.z/cz),nr);
        p=p*powf(max(1e-4f,e),-1/(nr+ny)*2.f);
        return Vertex{c+F*p,orange,p};
      });
    }
  }
  void build(){
    hoodSway=P.hoodSwing; feet(); body(); cushion(); cuff(); if(USEPEAK)peak(); logo(); eye(-1); eye(1); brow(-1); brow(1); mouth(); headphones(); arm(-1); arm(1);
  }
};

} // namespace docky
