// Docky renderer. Usage: render.exe <variant> <width> <height> <first frame> <count> [shot.txt]
// Writes raw RGB24 frames to stdout (24 fps). See README.md.
#include "studio.hpp"
#include "lens.hpp"
#include "actions.hpp"

static docky::Shot gShot;
static bool gHasShot=false;

V Stage::background(float x,float y){
  float v=y/(2.f*h);
  return mix(rgb(0xfbf1e6),rgb(0xf1dccb),s(.0f,1.f,v));
}
void Stage::diffuse(){}

V Stage::material(int m,V p,V N,V eye,V c,V uv,int x,int y,float z){
  if(dot(N,eye)<0)N=-N;
  if(m==GLOW){ float e=pow4(1-sat(dot(N,eye))); return c*(1.05f+.5f*e); }
  if(m==SPECK) return c;
  float a=dot(N,lamp),view=sat(dot(N,eye)),fres=pow4(1-view);
  V R=reflect(-eye,N);
  float occ=ao(x,y,N,z),vis=shade(p,N);
  float wrap=s(-.5f,1.f,a)*(.3f+.7f*vis);
  V key={.82f,.76f,.68f},skyc={.34f,.33f,.36f},bounceC={.26f,.19f,.14f};
  V env=skyc*(.78f+.22f*N.y)+bounceC*s(.3f,-.8f,N.y);
  V light=env*(.55f+.45f*occ)+key*wrap;
  float spec=.55f*powf(sat(dot(R,lamp)),30.f);
  if(m==SET) return c*light*(.6f+.4f*occ)*1.05f;
  if(m==SKIN){ V soft=V{.62f,.6f,.6f}*(.8f+.2f*occ)+key*(.25f+.35f*s(-.6f,1.f,a))*(.5f+.5f*vis); return c*soft*1.0f+V{255,240,230}*(.03f*spec*vis); }
  if(m==EYE) return c*(.5f+.3f*wrap)+V{255,250,246}*(1.1f*powf(sat(dot(R,lamp)),110.f))+V{70,72,86}*fres;
  if(m==INK) return c*(.7f+.3f*wrap);
  if(m==GLAZE) return c*light*.95f+V{255,236,226}*(.18f*spec*vis);
  float rimL=pow4(sat(dot(N,norm(V{.75f,.45f,-.55f}))));
  V add=V{255,238,220}*(.42f*spec*vis+.05f*fres)+V{255,214,176}*(.32f*rimL);
  return (c*light+add)*(.62f+.38f*occ);
}

static void studioSet(Stage& d){
  // A seamless cyclorama: floor sweeping up into the back wall.
  d.grid(SET,8,90,[&](float u,float v){
    float x=mix(-14.f,14.f,u);
    float L1=9,L2=4.7f,L3=10,Lt=L1+L2+L3,sv=v*Lt;
    V p;
    if(sv<L1) p={x,0,6-sv};
    else if(sv<L1+L2){float an=(sv-L1)/3.f;p={x,3-3*cosf(an),-3-3*sinf(an)};}
    else p={x,3+(sv-L1-L2),-6};
    return Vertex{p,rgb(0xf6e7d8),p};
  });
}

void Stage::run(int fi){
  frame=fi;verts.clear();faces.clear();
  float t=fi/24.f;
  docky::Camera2 cam;
  docky::Pose P=gHasShot?docky::animate(gShot,t,cam):docky::Pose{};
  if(!gHasShot)P.time=t;
  studioSet(*this);
  docky::Rig rig(*this,P);
  rig.build();
  float zoom=cam.zoom;
  V look{P.pos.x*.6f,1.45f+.2f*(1-zoom),0};
  view(V{look.x,look.y+.25f,10.f},look,3.4f*zoom,P.pos+V{0,1.4f,.8f},14.f);
  sun(V{-.55f,.95f,.85f},P.pos+V{0,1.2f,0},7.f);
  softness=.22f;aoStrength=.75f;keep=1.2f;bloom=.16f;grain=.7f;vignette=.22f;
  raster<true>();raster<false>();resolve();print();
}

int main(int argc,char** argv){
  if(argc<6)return 2;
  if(argc>6){gShot=docky::readShot(argv[6]);gHasShot=true;}
  Stage studio('d',atoi(argv[2]),atoi(argv[3]));
  for(int i=0;i<atoi(argv[5]);i++)studio.run(atoi(argv[4])+i);
  return 0;
}
