#pragma once
// Docky: DealDock's mascot as a rigged 3D character for the C++ renderer.
// Units: Docky's body is about 2 units tall. +Y up, +Z toward the camera.
// Every control lives in Pose. Actions (actions.hpp) write into a Pose; build() draws it.
#include "studio.hpp"

namespace docky {

const V orange=rgb(0xf27a22), orangeDeep=rgb(0xd9601a), cream=rgb(0xfde4d0),
        ink=rgb(0x161213), mouthDark=rgb(0x5e1716), tongue=rgb(0xf0695a),
        blushPink=rgb(0xf59a8e), cupDark=rgb(0x2a2321), glowCol=rgb(0xffa040), white=rgb(0xfffaf3);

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
  float smile=.4f;         // -1 frown .. 1 big smile
  float open=.72f;         // mouth open 0..1
  float mouthWide=0;       // -1 narrow/round .. 1 wide
  float brows=0;           // how visible the brows are, 0..1
  float browL=0,browR=0;   // raise -1..1
  float browTilt=0;        // + worried (inner up), - angry (inner down)
  float blush=.12f;        // cheek blush 0..1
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
  V W(V l)const{ V q{l.x*sqXZ,(l.y+1)*sqY-1,l.z*sqXZ}; return P.pos+V{0,.2f,0}+B*(q+V{0,1,0}); }
  V Wn(V n)const{ return norm(B*V{n.x/sqXZ,n.y/sqY,n.z/sqXZ}); }

  // Body: a rounded capsule (superellipsoid), with a hood peak leaning to the left.
  static constexpr float BA=.98f,BTOP=1.22f,BBOT=1.0f,BC=.86f,BN=2.7f;
  static V shell(V d){
    float b=d.y>0?BTOP:BBOT;
    float r=powf(powf(abs(d.x)/BA,BN)+powf(abs(d.y)/b,BN)+powf(abs(d.z)/BC,BN),-1/BN);
    return d*r;
  }
  // Face window in body x,y: a rounded square. >0 inside.
  static float faceMaskXY(float x,float y){
    float X=abs(x)/.7f,Y=abs(y-.36f)/.47f;
    return 1-powf(powf(X,4.f)+powf(Y,4.f),.25f);
  }
  float hood(float x,float y,float z)const{
    float px=-.22f+.25f*P.hoodSwing;
    float w=x<px?.34f:.72f;
    return .62f*expf(-sq((x-px)/w))*s(.55f,1.1f,y)*s(-.3f,.3f,z+.1f);
  }
  V surface(V d)const{
    V p=shell(d);
    float pk=hood(p.x,p.y,p.z);
    p.y+=pk; p.z*=1-.25f*sat(pk/.6f);
    float m=d.z>0?faceMaskXY(p.x,p.y):-1;
    if(d.z>0){
      p=p-d*(.11f*s(0.f,.16f,m));
      p=p+d*(.035f*expf(-sq((m+.02f)/.05f)));
    }
    return p;
  }
  float faceMask(V d)const{ if(d.z<=0)return -1; V p=shell(d); return faceMaskXY(p.x,p.y+hood(p.x,p.y,p.z)); }
  V faceDir(float fx,float fy)const{
    float x=fx*.62f,y=.36f+fy*.42f;
    float z=BC*powf(max(.02f,1-powf(abs(x)/BA,BN)-powf(abs(y)/BTOP,BN)),1/BN);
    return norm(V{x,y,z});
  }
  // Point and normal on the face plate, face coords fx,fy in -1..1.
  void facePoint(float fx,float fy,V& p,V& n)const{
    float e=.01f;
    p=surface(faceDir(fx,fy));
    V a=surface(faceDir(fx+e,fy))-surface(faceDir(fx-e,fy));
    V b=surface(faceDir(fx,fy+e))-surface(faceDir(fx,fy-e));
    n=norm(cross(a,b));
    if(n.z<0)n=-n;
  }
  V faceW(float fx,float fy,float lift)const{ V p,n;facePoint(fx,fy,p,n); return W(p+n*lift); }
  M faceFrame(float fx,float fy)const{ V p,n;facePoint(fx,fy,p,n); return orient(Wn(n),B*Y); }

  void body(){
    d.globe(MATTE,260,170,[&](V q,float u,float v){
      V p=surface(q);
      float m=faceMask(q);
      V col=orange;
      if(m>0){
        V sp=shell(q);float fx=sp.x/.62f,fy=(sp.y-.36f)/.42f;
        col=mix(orangeDeep,cream,s(.02f,.07f,m));
        float cheek=max(bell2(fx-.62f,fy+.32f),bell2(fx+.62f,fy+.32f));
        col=mix(col,blushPink,P.blush*.75f*cheek*s(.05f,.2f,m));
      } else {
        col=orange*(1-.06f*s(-.04f,0.f,m));
      }
      return Vertex{W(p),col,p};
    });
  }
  static float bell2(float x,float y){return expf(-(x*x+y*y)/.04f);}

  void logo(){
    // Bold "D" on the belly, drawn as two flattened strokes hugging the body.
    auto chest=[&](float cx,float cy){ V dd=norm(V{cx,-.5f+cy,.86f}); V p=surface(dd); return W(p+dd*.018f); };
    float r=.19f,x0=-.1f;
    d.loft(MATTE,8,10,[&](float u){ return Vertex{chest(x0,mix(r,-r,u)),white,{.075f,.018f,0}}; },B*Z);
    d.loft(MATTE,36,10,[&](float u){ float a=mix(pi*.5f,-pi*.5f,u);
      return Vertex{chest(x0+r*1.15f*cosf(a),r*sinf(a)),white,{.072f,.018f,0}}; },B*Z);
  }

  void eye(float side){
    float fx=side*.4f+.09f*P.lookX, fy=.22f+.08f*P.lookY;
    M F=faceFrame(fx,fy);
    float open=(1-P.blink)*(1-P.happyEyes);
    float sc=P.eyeScale;
    if(open>.04f){
      V c=faceW(fx,fy,.012f);
      d.ell(EYE,c,V{.1f*sc,.14f*sc*open,.065f},ink,F,28);
      V hl=faceW(fx+.07f*sc,fy+.085f*sc*open,.06f);
      d.ell(SPECK,hl,V{.034f*sc,.036f*sc*open,.02f},white,F,12);
      V hl2=faceW(fx-.045f*sc,fy-.06f*sc*open,.05f);
      if(open>.3f)d.ell(SPECK,hl2,V{.012f*sc,.013f*sc,.01f},white,F,10);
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
    float hw=.25f*(1+.35f*P.mouthWide);
    float cy=-.26f;
    float depth=.03f+.5f*P.open;
    float sm=P.smile;
    d.grid(GLAZE,40,14,[&](float u,float v){
      float x=(2*u-1);
      float top=cy+sm*.09f*x*x-(sm<0?sm*.05f:0)+ .03f*P.open*(1-x*x)*(sm<0);
      float bot=top-depth*sqrtf(max(0.f,1-x*x))*(sm>=0?1.f:.7f);
      float y=mix(top,bot,v);
      bool tng=v>.55f&&abs(x)<.62f&&P.open>.15f;
      V col=tng?mix(mouthDark,tongue,s(.55f,.8f,v)):mouthDark;
      return Vertex{faceW(x*hw,y,.012f),col,{x,v,0}};
    });
    // Lip line keeps a closed mouth readable.
    if(P.open<.12f){
      d.tube(INK,20,6,[&](float u){float x=2*u-1;return faceW(x*hw,cy+sm*.09f*x*x,.02f);},mouthDark,.012f);
    }
  }
  void headphones(){
    for(float side:{-1.f,1.f}){
      V dir=norm(V{side,.4f,-.05f});
      V base=surface(dir);
      V c=W(base+dir*.05f);
      M F=orient(Wn(dir),B*Y);
      d.ell(MATTE,c,V{.36f,.4f,.19f},cupDark,F,30);
      d.ell(MATTE,W(base+dir*.22f),V{.24f,.28f,.06f},rgb(0x3a302c),F,26);
      float g=P.glow*(.85f+.15f*sinf(P.time*5.2f));
      d.ring(GLOW,W(base+dir*.19f),F,.29f,.045f,mix(glowCol,rgb(0xffe2b0),.35f*sat(g-1))*(.6f+.5f*g),56,10);
    }
  }
  void arm(float side){
    float raise=side<0?P.armRaiseL:P.armRaiseR;
    float swing=side<0?P.armSwingL:P.armSwingR;
    float wave=side<0?P.waveL:P.waveR;
    V shoulder{side*.86f,-.3f,.1f};
    float ang=raise*2.35f+wave*.42f*sinf(P.time*11.f);
    M A=rz(side*ang)*rx(-swing*1.2f);
    V c=shoulder+A*V{side*.08f,-.22f,0};
    d.ell(MATTE,W(c),V{.25f*sqXZ,.3f*sqY,.25f*sqXZ},orange,B*A,26);
  }
  void feet(){
    M Y0=ry(P.yaw);
    for(float side:{-1.f,1.f}){
      float lift=side<0?P.footL:P.footR;
      V c=P.pos+Y0*V{side*.38f,.17f+.22f*lift,.12f};
      d.ell(MATTE,c,V{.33f,.2f,.36f},orange,Y0*rx(-.35f*lift),26);
    }
  }
  void build(){
    feet(); body(); logo(); eye(-1); eye(1); brow(-1); brow(1); mouth(); headphones(); arm(-1); arm(1);
  }
};

} // namespace docky
