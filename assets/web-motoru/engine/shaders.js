// Everything that lies or stands in the scene. All programs write linear light and the way each pixel moved
// since the last frame; light.js holds the lamp, sky and shadow they share, renderer.js turns the result into
// a picture. A land draws its ground, its lines and its water in one single pass, so that nothing painted on
// the ground can end up on top of a thing that stands there.
//
// A land is two pieces of GLSL (see game/lands.js):
//  paint: vec4 paint(vec2 p) for uniform int layer. rgb in screen colours, a: height from 0 to 1. p runs from 0
//         to 1 and must repeat without a seam (nz, many, bumps from TILE_GLSL do). And float gloss(vec4 k), the
//         roughness. Painted once by the graphics chip into textures of 1024 x 1024.
//  face:  void face(inout Stuff m,inout Pool w), what lies at P (centimetres, x and z of the world). I: the four
//         numbers of this quad, marks[]: whatever the game sends every frame.
const GROUND_VS=`#version 300 es
precision highp float;
layout(location=0)in vec2 at;layout(location=1)in vec4 info;
${VIEW}
out vec2 P;flat out vec4 I;out vec4 here,then;
void main(){P=at;I=info;vec3 p=vec3(at.x,0.,at.y);here=through(p,camera,aim,zoom.x);then=through(p,wasCamera,wasAim,zoom.y);gl_Position=seen(p);}`;
const MOVED=`vec2 moved(){return then.w<2.?vec2(0.):(here.xy/here.w-then.xy/then.w)*.5;}`;
const PAINT_FS=`#version 300 es
precision highp float;in vec2 uv;uniform int layer,map;out vec4 c;
${TILE_GLSL}
const float T=6.2831853;
//@paint
vec3 lin(vec3 c){c=max(c,0.);return c*(c*(c*.305306+.682171)+.012523);}
void main(){
 vec4 k=paint(uv);if(map==0){c=vec4(lin(k.rgb),k.a);return;}
 float e=1./1024.;vec2 g=vec2(paint(uv+vec2(e,0)).a-paint(uv-vec2(e,0)).a,paint(uv+vec2(0,e)).a-paint(uv-vec2(0,e)).a);
 c=vec4(normalize(vec3(-g*6.,1.))*.5+.5,gloss(k));
}`;
const MARKS=32;
const GROUND_FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
in vec2 P;flat in vec4 I;in vec4 here,then;
uniform sampler2DArray skin,skinMap;uniform sampler2D mirror,noise;
uniform vec4 camera,weather,marks[${MARKS}];uniform vec2 pixels;uniform float crisp;
layout(location=0)out vec4 pixel;layout(location=1)out vec2 speed;
float grain(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float cloud(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(noise,(i+f*f*(3.-2.*f)+.5)/256.,0.).r;}
float fbm(vec2 p){return cloud(p)*.5+cloud(p*2.03+7.1)*.25+cloud(p*4.11+3.7)*.125+cloud(p*8.3+1.3)*.0625+.03;}
${LIGHT}
${MOVED}
vec3 V;const vec3 up=vec3(0.,1.,0.);
// Water over a point: depth in cm (0 or less is dry land), murk, foam, colour of what floats in it, flow in cm a second.
struct Pool{float depth,murk,foam;vec3 silt;vec2 flow;};
// Colour and height of a painted layer, and its bent normal. at: in repeats of the picture.
vec4 skinAt(float layer,vec2 at){return texture(skin,vec3(at,layer),crisp);}
vec3 bent(float layer,vec2 at,float k,inout float rough){
 vec4 t=texture(skinMap,vec3(at,layer),crisp);vec3 n=t.xyz*2.-1.;rough=coarser(t.a,length(n));return normalize(vec3(n.x*k,n.z,n.y*k));
}
// Wind and raindrops on water. crest: rings gather light on the bed like small lenses.
vec3 ripple(vec2 p,out float crest){
 // Two pairs of waves alone would show as a woven pattern from afar, so slow noise pushes them out of step.
 float t=weather.w,b=9.*fbm(p*.017+t*.02);crest=0.;vec2 g=.03*vec2(sin(p.x*.31+p.y*.17+t*1.7+b)+.6*sin(p.y*.53-t*2.1-b*1.3),cos(p.y*.27-p.x*.13+t*1.4+b*1.7)+.6*sin(p.x*.47+t*1.9-b));
 if(weather.y>0.)for(int k=0;k<2;k++){
  vec2 q=p*(k==0?.075:.052)+float(k)*3.7,i=floor(q);float seed=grain(i+float(k)*17.),life=fract(seed*9.+t*(1.1+.5*seed));
  vec2 d=fract(q)-.5-.24*(vec2(grain(i+3.),grain(i+8.))-.5);float r=length(d);
  float out_=r-.42*life,k0=weather.y*(1.-life);
  g+=k0*.5*exp(-pow(out_*26.,2.))*d/max(r,.02);crest+=k0*(exp(-pow(out_*30.,2.))-.55*exp(-pow((out_+.055)*24.,2.)));
 }
 g*=V.y*V.y*1.15;return normalize(vec3(g.x,1.,g.y));
}
// Water returns little of the light that falls straight down and nearly all of it at a flat angle.
// Real water starts at a fiftieth. Here it is .07 and the clouds have more contrast, because water
// that ends a game is seen from above and has to be noticed in time.
vec4 water(vec3 bed,Pool w,float vis){
 vec2 at=P-w.flow*weather.w;float depth=w.depth,murk=w.murk,foam=w.foam,crest;vec3 silt=w.silt,n=ripple(at,crest),R=reflect(-V,n);R.y=abs(R.y);
 float nv=max(dot(n,V),.02),F=.07+.93*pow(1.-nv,5.);
 vec3 sky=heaven(R,0.);sky*=mix(.55,1.5,smoothstep(.45,1.35,dot(sky,vec3(.3,.6,.1))));vec4 things=textureLod(mirror,gl_FragCoord.xy*pixels+n.xz*.07,0.);sky=mix(sky,things.rgb,things.a);
 vec3 h=normalize(V+sun);float nh=max(dot(n,h),0.),a2=.00012,q=nh*nh*(a2-1.)+1.,shine=min(a2/(PI_*q*q)*.25/nv,55.)*(.02+.98*pow(1.-max(dot(V,h),0.),5.));
 vec3 E=heaven(up,6.),D=sunlight.rgb*vis*sun.y/PI_;
 vec3 clear=exp(-depth*(1./max(V.y,.3)+1.3)*vec3(.11,.055,.04));float stir=fbm(at*.055+vec2(0.,weather.w*.02)),thick=(1.-exp(-depth*murk))*(.58+.70*stir);
 float lens=1.+.75*crest+.9*dot(n.xz,vec2(-.77,.63));
 vec3 body=mix(bed*clear,silt*(.72+.56*stir),thick)*lens+foam*vec3(.62,.70,.74);
 vec3 far=body*E*(1.-F)+F*sky,near=body*D*(1.-F)+shine*sunlight.rgb*vis;
 float A=dot(far,vec3(.3,.6,.1)),B=dot(near,vec3(.3,.6,.1));
 return vec4(far+near+body*lamps(vec3(P.x,0.,P.y),up),A/max(A+B,1e-4)*.35);
}
//@face
void main(){
 vec3 at=vec3(P.x,0.,P.y);V=normalize(camera.xyz-at);
 Stuff m=Stuff(vec3(.3),up,.9,.04,0.,1.,0.,0.,0.);Pool w=Pool(0.,.03,0.,vec3(.12,.13,.08),vec2(0.));face(m,w);
 float vis=dapple(at)*sunny(at,up,gl_FragCoord.xy),wet=smoothstep(0.,1.2,w.depth);vec4 c=vec4(0.);
 // Where the bank is wet it is darker and smoother; then the water closes over it.
 if(wet<1.){float damp=smoothstep(-4.,0.,w.depth);if(w.depth>-4.){m.albedo*=1.-.38*damp;m.rough=mix(m.rough,.32,damp*.8);}c=lit(m,V,vis);c.rgb+=m.albedo*lamps(at,m.n);}
 if(wet>0.)c=mix(c,water(m.albedo,w,vis),wet);
 pixel=vec4(haze(c.rgb,at,camera.xyz),c.a);speed=moved();
}`;
// Behind everything: the painted sky itself, softly out of focus. It stands still while the camera walks.
const BACK_VS=`#version 300 es
precision highp float;uniform vec4 camera;uniform mat3 aim;uniform vec2 zoom;out vec3 ray;
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);ray=aim*vec3(p.x/camera.w,p.y/zoom.x,1.);gl_Position=vec4(p,1.,1.);}`;
const BACK_FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;in vec3 ray;layout(location=0)out vec4 pixel;layout(location=1)out vec2 speed;
${VIEW}
${LIGHT}
void main(){
 vec3 d=normalize(ray),far=camera.xyz+d*5e4;
 // Towards the horizon the sky sinks into the same haze as the ground, or the two would meet in a hard line.
 float deep=3e3+5e4*exp(-max(d.y,0.)*42.);pixel=vec4(haze(heaven(vec3(d.x,max(d.y,.012),d.z),0.),camera.xyz+d*deep,camera.xyz),0.);speed=drift(through(far,camera,aim,zoom.x),through(far,wasCamera,wasAim,zoom.y));
}`;
const RAINBOW='vec3 rainbow(float h){return mix(vec3(.14,.12,.16),vec3(1.,.93,.95),clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.));}';
const VS=`#version 300 es
precision highp float;
layout(location=0)in vec3 pos;layout(location=1)in vec3 normal;layout(location=2)in vec3 color;layout(location=3)in float kind;
uniform vec3 dyes[8],origin,wasOrigin;uniform mat3 basis,wasBasis;uniform float over;
${VIEW}
out vec3 point,flat_,tint,local,raw;out float print;flat out int part;out vec4 here,then;
${RAINBOW}
void main(){
 part=int(kind+.5);point=basis*pos+origin;raw=pos;tint=color;print=0.;
 // A colour below nothing names a dye, chosen when the thing is drawn. A dye below nothing is a rainbow.
 if(color.x<-.5){vec3 own=dyes[int(-color.x-.5)];if(own.r<0.){vec3 r=pos*vec3(length(basis[0]),length(basis[1]),length(basis[2]));own=rainbow((r.y-r.z)*.052+.06);}own*=color.y;print=step(1.5,color.z);tint=mix(own,dyes[7]*color.y,print>.5?0.:color.z);}
 // Limbs are stretched meshes, so normals and material scale follow the real length of each axis.
 vec3 k=vec3(length(basis[0]),length(basis[1]),length(basis[2]));flat_=normal/k;local=pos*k;
 vec3 p=vec3(point.x,point.y*over,point.z),q=wasBasis*pos+wasOrigin;
 here=through(p,camera,aim,zoom.x);then=through(q,wasCamera,wasAim,zoom.y);gl_Position=seen(p);
}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
in vec3 point,flat_,tint,local,raw;in float print;flat in int part;in vec4 here,then;
uniform mat3 basis;uniform vec4 camera;uniform vec3 dyes[8];uniform vec2 cloth;uniform float over,bare;
layout(location=0)out vec4 pixel;layout(location=1)out vec2 speed;
${LIGHT}
${MOVED}
${STUFF_GLSL()}
${RAINBOW}
void main(){
 // The picture in the water shows only what stands above it.
 if(over<0.&&point.y<0.)discard;
 vec3 eye=camera.xyz*vec3(1.,over,1.),v=normalize(eye-point),m0=normalize(flat_);
 mat3 B=mat3(normalize(basis[0]),normalize(basis[1]),normalize(basis[2]));
 float face=dot(B*m0,v)<0.?-1.:1.;m0*=face;
 vec4 a=STUFF_A[part],b=STUFF_B[part],e=STUFF_C[part];
 // Close-up structure from three sides, in centimetres, so a stretched limb keeps its weave.
 vec3 w=pow(abs(m0),vec3(4.));w/=w.x+w.y+w.z;vec3 q=local*a.y;
 vec4 x=texture(detail,vec3(q.zy,a.x)),y=texture(detail,vec3(q.xz,a.x)),z=texture(detail,vec3(q.xy,a.x));
 vec3 tx=x.xyz*2.-1.,ty=y.xyz*2.-1.,tz=z.xyz*2.-1.,d=w.x*vec3(0.,tx.y,tx.x)+w.y*vec3(ty.x,0.,ty.y)+w.z*vec3(tz.x,tz.y,0.);
 float h=dot(w,vec3(x.a,y.a,z.a)),len=dot(w,vec3(length(tx),length(ty),length(tz)));
 vec3 n=normalize(B*normalize(m0+a.z*(d-m0*dot(d,m0))));
 vec3 c=lin(tint);
 // Printed patterns: cloth.y is how many centimetres the print repeats after, cloth.x which print it is.
 // 1 rings, 2 dots, 3 rainbow rings, 4 zebra, 5 plaid, 6 upright stripes, 7 stars.
 if(print>.5&&cloth.x>.5){
  float on=0.,s;vec2 g;vec3 side=abs(m0);g=side.x>max(side.y,side.z)?local.zy:side.y>side.z?local.xz:local.xy;
  if(cloth.x<1.5){float soft=fwidth(local.y)/cloth.y+.01;s=abs(fract(local.y/cloth.y)-.5);on=smoothstep(.275+soft,.275-soft,s);}
  else if(cloth.x<2.5){float soft=fwidth(local.y)/cloth.y+.01;g=(side.y>.62?local.xz:vec2(atan(local.z,local.x)*length(local.xz),local.y))/cloth.y;g.x+=.5*mod(floor(g.y),2.);on=smoothstep(.27+soft,.27-soft,length(fract(g)-.5));}
  else if(cloth.x<3.5){c=lin(rainbow(-floor(local.y/cloth.y)/7.));}
  else if(cloth.x<4.5){float a=atan(local.z,local.x),y=local.y/cloth.y+.34*sin(2.*a+.31*local.y)+.16*sin(5.*a-.9*local.y);s=abs(fract(y)-.5);float wide=.20+.08*sin(3.*a+local.y*.7),soft=fwidth(y)+.01;on=smoothstep(wide+soft,wide-soft,s);}
  else if(cloth.x<5.5){vec2 k=abs(fract(g/cloth.y)-.5),b=step(k,vec2(.22)),t=step(abs(k-.36),vec2(.028));c=mix(c,lin(dyes[2]),.75*max(t.x,t.y));on=.46*(b.x+b.y);}
  else if(cloth.x>6.5){
   float soft=fwidth(local.y)/cloth.y+.012;g=(side.y>.62?local.xz:vec2(atan(local.z,local.x)*length(local.xz),local.y))/cloth.y;g.x+=.5*mod(floor(g.y),2.);
   vec2 f=fract(g)-.5;float a=atan(f.y,f.x)+2.4*dot(floor(g),vec2(1.,1.7)),k=.6283-abs(mod(a,1.2566)-.6283),tip=.0247/(.3*sin(k)+.14*sin(.6283-k));on=smoothstep(tip+soft,tip-soft,length(f));
  }
  else{float x=side.x>.8?local.z:local.x,soft=fwidth(x)/cloth.y+.01;s=abs(fract(x/cloth.y)-.5);on=smoothstep(.2+soft,.2-soft,s);}
  c=mix(c,lin(dyes[7]),on);
 }
 float open=mix(.62,1.,smoothstep(0.,6.,point.y+4.*max(n.y,0.)))*mix(.72,1.,h),rough=a.w+b.x*(2.*h-1.);
 c*=mix(.74,1.16,h);
 vec3 g=B*m0;float vis=dapple(point);if(bare<.5)vis*=sunny(point,g,gl_FragCoord.xy);
 vec3 glow=c*c*e.y;
 vec4 r=lit(Stuff(c,n,clamp(coarser(rough,mix(1.,len,min(a.z,1.))),.04,1.),.04,b.y,open,b.z,b.w,e.x),v,vis);
 r.rgb+=c*lamps(point,n)+glow;
 pixel=vec4(haze(r.rgb,point,eye),over<0.?1.:r.a);speed=moved();
}`;
// Only depth, as the sun sees it.
const CAST_VS=`#version 300 es
precision highp float;layout(location=0)in vec3 pos;
uniform vec4 shadowAt;uniform mat3 basis;uniform vec3 origin,shadowX,shadowY;uniform vec2 texel;${SUN_GLSL}
void main(){vec3 p=basis*pos+origin,q=vec3(dot(p,shadowX),dot(p,shadowY),dot(p,sun))-shadowAt.xyz;gl_Position=vec4(q.xy*texel.x*2.,max(-q.z*texel.y*2.,-.999),1.);}`;
const CAST_FS=`#version 300 es
precision lowp float;void main(){}`;
// Flat drawings on the ground or on a thing: textured quads out of one sheet that the game paints.
const DECAL_VS=`#version 300 es
precision highp float;
layout(location=0)in vec3 at;layout(location=1)in vec3 uv;
${VIEW}
out vec3 U,point;void main(){U=uv;point=at;gl_Position=seen(at);}`;
const DECAL_FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;in vec3 U,point;uniform sampler2D sheet;uniform vec4 camera;layout(location=0)out vec4 pixel;layout(location=1)out vec4 speed;
${LIGHT}
void main(){
 vec4 t=texture(sheet,U.xy);vec3 n=vec3(0.,1.,0.),c=lin(t.rgb/max(t.a,.02));
 float vis=dapple(point)*sunny(point,n,gl_FragCoord.xy);
 vec3 r=lit(Stuff(c,n,.88,.04,0.,1.,0.,0.,0.),normalize(camera.xyz-point),vis).rgb+c*lamps(point,n);
 pixel=vec4(haze(r,point,camera.xyz),1.)*t.a*U.z;speed=vec4(0.);
}`;
// Rain, spray and fireflies only add light. They go over the finished picture: a drop crosses many pixels
// in one frame, and putting frames together would wash it away.
const SPARK_VS=`#version 300 es
precision highp float;layout(location=0)in vec3 at;layout(location=1)in vec2 corner;layout(location=2)in vec3 color;
${VIEW}
out vec2 k;out vec3 c;out float depth;void main(){k=corner;c=color;vec4 p=through(at,camera,aim,zoom.x);depth=p.w;gl_Position=p;}`;
const SPARK_FS=`#version 300 es
precision highp float;in vec2 k;in vec3 c;in float depth;uniform highp sampler2D deep;uniform vec2 pixels;uniform vec4 grade;out vec4 pixel;
${AWAY_GLSL}
void main(){
 if(away(textureLod(deep,gl_FragCoord.xy*pixels,0.).r)<depth-1.)discard;
 float f=max(0.,1.-dot(k,k));pixel=vec4(pow(1.-exp(-c*f*f*(.25+.75*f*f)*grade.x),vec3(1./2.2)),0.);
}`;
