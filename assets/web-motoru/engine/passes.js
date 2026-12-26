// From light to picture. The order of a frame: shadows from the sun, the scene seen from under the water, the
// scene itself, contact shade, temporal smoothing, motion blur, glow, and last the film: exposure, tone curve,
// sharpening and grain. Guides are drawn on top of the finished picture, because their colour is information.
const SPACE=`uniform highp sampler2D deep;
${AWAY_GLSL}
float far(vec2 p){return away(textureLod(deep,p,0.).r);}
vec3 world(vec2 p){float d=far(p);return camera.xyz+aim*vec3((p*2.-1.)*d/vec2(camera.w,zoom.x),d);}`;
// Ambient occlusion from the depth picture, at half size.
const SHADE_FS=`#version 300 es
precision highp float;in vec2 uv;uniform vec2 pixels;uniform float frameNo;out vec4 c;
${VIEW}
${SPACE}
// A depth belongs to the middle of its pixel. Read half a pixel off, flat ground would look like fine steps.
vec3 spot(vec2 q){return world((floor(q/pixels+.01)+.5)*pixels);}
// Its own depth goes along, so that it can be spread over the full picture without crossing an edge.
void main(){
 vec3 p=spot(uv),a=spot(uv+vec2(pixels.x,0.))-p,a2=p-spot(uv-vec2(pixels.x,0.)),b=spot(uv+vec2(0.,pixels.y))-p,b2=p-spot(uv-vec2(0.,pixels.y));
 vec3 n=normalize(cross(dot(b,b)<dot(b2,b2)?b:b2,dot(a,a)<dot(a2,a2)?a:a2));if(dot(n,camera.xyz-p)<0.)n=-n;
 float d=far(uv),R=13.,turn=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588238*mod(frameNo,64.),vec2(.06711056,.00583715)))),sum=0.;
 vec2 size=vec2(camera.w,zoom.x)*R/d*.5;
 for(int i=0;i<9;i++){
  float r=(float(i)+.6)/9.,t=float(i)*2.39996+turn;vec3 v=spot(uv+vec2(cos(t),sin(t))*r*size)-p;
  float vv=dot(v,v),k=max(0.,1.-vv/(R*R));sum+=k*k*max(0.,dot(v,n)-.22)/(sqrt(vv)+.35);
 }
 c=vec4(clamp(1.-sum*.34,0.,1.),d,0.,1.);
}`;
// How far a point moved for the shutter: things in full, the moving camera itself only a little
// (own*.22), so that whatever the player has to read on the ground stays sharp.
const SMEAR=`vec2 smear(vec2 p){
 vec3 w=world(p);vec2 v=textureLod(speed,p,0.).xy,own=drift(through(w,camera,aim,zoom.x),through(w,wasCamera,wasAim,zoom.y));
 return ((v-own)+own*.22)*shutter;}`;
// The scene is drawn smaller than it is shown, each time shifted by part of a pixel. Here those
// frames are put together into the full picture: every new sample counts by how near it lies to the
// pixel being made. Contact shade is laid in on the way, and only on light that came from the sky.
const SMOOTH_FS=`#version 300 es
precision highp float;in vec2 uv;uniform vec2 pixels,fine;uniform float shutter,keep,still,on;uniform highp sampler2D now,old,speed,ao;out vec4 c;
${VIEW}
${SPACE}
${SMEAR}
vec3 near(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 back(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
vec3 split(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
vec3 unite(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
// Five-tap Catmull-Rom, so that the picture does not soften as it is carried from frame to frame.
vec3 past(vec2 p){
 vec2 s=1./fine,q=p*s,m=floor(q-.5)+.5,f=q-m,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,o=w2/w;
 vec2 a=(m-1.)*fine,b=(m+o)*fine,d=(m+2.)*fine;
 vec4 r=vec4(textureLod(old,vec2(b.x,a.y),0.).rgb,1.)*w.x*w0.y+vec4(textureLod(old,vec2(a.x,b.y),0.).rgb,1.)*w0.x*w.y+vec4(textureLod(old,b,0.).rgb,1.)*w.x*w.y
  +vec4(textureLod(old,vec2(d.x,b.y),0.).rgb,1.)*w3.x*w.y+vec4(textureLod(old,vec2(b.x,d.y),0.).rgb,1.)*w.x*w3.y;
 return max(r.rgb/r.a,0.);
}
void main(){
 vec2 at=(uv+jitter*.5)/pixels,cell=floor(at)+.5,off=cell-at,home=cell*pixels,q=home;
 float d=textureLod(deep,home,0.).r,shade=1.;
 if(on>.5){
  float z=away(d),sum=0.,w=0.;
  for(int i=0;i<5;i++){vec2 k=textureLod(ao,home+(i<4?vec2(i&1,i>>1)*2.-1.:vec2(0.))*pixels*2.,0.).rg;float g=1./(.02+abs(k.g-z)/z*6.);sum+=g*k.r;w+=g;}
  shade=sum/w;
 }
 vec3 mid=vec3(0.),m=mid,m2=mid;float all_=0.;
 for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){
  vec2 o=vec2(x,y);vec4 t=textureLod(now,home+o*pixels,0.);
  vec3 k=split(near(t.rgb*mix(1.,shade,clamp(t.a*1.15,.12,1.))));o+=off;float w=exp(-2.2*dot(o,o));mid+=k*w;all_+=w;m+=k;m2+=k*k;
 }
 mid/=all_;
 for(int i=0;i<4;i++){vec2 p=home+vec2(i&1,i>>1)*pixels*2.-pixels;float e=textureLod(deep,p,0.).r;if(e<d){d=e;q=p;}}
 vec2 v=textureLod(speed,q,0.).xy,was=uv-v;float blur=length(smear(home)/fine);
 vec3 r=mid;
 if(keep>0.&&all(equal(clamp(was,0.,1.),was))){
  vec3 o=split(near(past(was)));
  if(still>.5)r=mix(mid,o,keep);
  else{
   m/=9.;vec3 s=sqrt(max(m2/9.-m*m,0.))*1.15+.002,e=o-m,k=abs(e/s);float far_=max(k.x,max(k.y,k.z));if(far_>1.)o=m+e/far_;
   // Where something moved a frame ago and nothing does now, or the other way round, the old picture
   // shows another thing: a swinging foot would leave its outline on the stone behind it.
   float swap=clamp(abs(textureLod(old,was,0.).a-blur)*.35-.15,0.,1.);
   vec2 g=off*pixels/fine;float a=max((1.-keep+.10*clamp(length(v/fine)*.05,0.,1.)+.22*clamp(blur*.12-.1,0.,1.))*mix(.35,1.5,exp(-1.2*dot(g,g))),swap*.85);
   // Weighted by brightness, so single bright pixels do not flicker.
   float x=min(a,1.)/(1.+mid.x*2.),y=(1.-min(a,1.))/(1.+o.x*2.);r=(mid*x+o*y)/(x+y);
  }
 }
 c=vec4(back(unite(r)),blur);
}`;
const FAST_FS=`#version 300 es
precision highp float;in vec2 uv;uniform vec2 pixels;uniform float shutter;uniform sampler2D speed;out vec4 c;
${VIEW}
${SPACE}
${SMEAR}
void main(){vec2 best=vec2(0.);float most=0.;for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec2 v=smear(uv+(vec2(x,y)-1.5)*pixels*4.);float k=dot(v/pixels,v/pixels);if(k>most){most=k;best=v;}}c=vec4(best,0.,1.);}`;
const SPREAD_FS=`#version 300 es
precision highp float;in vec2 uv;uniform vec2 pixels,wide;uniform sampler2D now;out vec4 c;
void main(){vec2 best=vec2(0.);float most=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 v=textureLod(now,uv+vec2(x,y)*pixels,0.).xy;float k=dot(v*wide,v*wide);if(k>most){most=k;best=v;}}c=vec4(best,0.,1.);}`;
// For every patch of the shadow picture: the thing nearest to the sun in it, and then in its
// surroundings. Every third depth is enough, since nothing that casts a shadow is thinner than that.
const HOOD_FS=`#version 300 es
precision highp float;uniform highp sampler2D blockers;uniform int wide;out vec4 c;
void main(){float m=1.;ivec2 o=ivec2(gl_FragCoord.xy)*wide+1;for(int y=0;y<wide;y+=3)for(int x=0;x<wide;x+=3)m=min(m,texelFetch(blockers,o+ivec2(x,y),0).r);c=vec4(m-.0008);}`;
const AROUND_FS=`#version 300 es
precision highp float;uniform highp sampler2D now;uniform int wide;out vec4 c;
void main(){float m=1.;ivec2 o=ivec2(gl_FragCoord.xy);for(int y=-wide;y<=wide;y++)for(int x=-wide;x<=wide;x++)m=min(m,texelFetch(now,clamp(o+ivec2(x,y),ivec2(0),ivec2(63)),0).r);c=vec4(m);}`;
const DOWN_FS=`#version 300 es
precision highp float;in vec2 uv;uniform vec2 pixels;uniform float first;uniform sampler2D now;out vec4 c;
vec4 s(vec2 o){vec3 k=min(textureLod(now,uv+o*pixels,0.).rgb,vec3(40.));return vec4(k,1.)*(first>.5?1./(1.+max(k.r,max(k.g,k.b))):1.);}
void main(){vec4 r=s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1));if(first<.5)r+=s(vec2(0.))*4.;c=vec4(r.rgb/r.a,1.);}`;
const UP_FS=`#version 300 es
precision highp float;in vec2 uv;uniform vec2 pixels;uniform sampler2D now,old;out vec4 c;
vec3 s(vec2 o){return textureLod(now,uv+o*pixels,0.).rgb;}
// Each step back up keeps some of the finer glow of its own size.
void main(){c=vec4(mix(textureLod(old,uv,0.).rgb,(s(vec2(-1,0))+s(vec2(1,0))+s(vec2(0,-1))+s(vec2(0,1))+2.*(s(vec2(-.5,.5))+s(vec2(.5,.5))+s(vec2(.5,-.5))+s(vec2(-.5,-.5))))/12.,.62),1.);}`;
const FILM_FS=`#version 300 es
precision highp float;in vec2 uv;uniform vec2 pixels;uniform vec4 grade;uniform vec3 filter_;uniform float frameNo;uniform sampler2D now,fast,bloom;out vec4 c;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
// The reference and display curves of ACES, fitted by Stephen Hill (MIT, see ATIFLAR.md).
vec3 curve(vec3 c){
 c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;
 c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);
 return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);
}
vec3 near(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 back(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
void main(){
 vec4 mid=textureLod(now,uv,0.);vec3 r=mid.rgb;vec2 v=textureLod(fast,uv,0.).xy;float len=length(v/pixels);
 {
  vec3 a=near(textureLod(now,uv+vec2(pixels.x,0.),0.).rgb),b=near(textureLod(now,uv-vec2(pixels.x,0.),0.).rgb),d=near(textureLod(now,uv+vec2(0.,pixels.y),0.).rgb),e=near(textureLod(now,uv-vec2(0.,pixels.y),0.).rgb),m=near(r);
  vec3 lo=min(m,min(min(a,b),min(d,e))),hi=max(m,max(max(a,b),max(d,e)));
  r=back(clamp(m+(m*4.-a-b-d-e)*grade.w,lo*.94,min(hi*1.06,vec3(.995))));
 }
 if(len>.8){
  if(len>26.){v*=26./len;len=26.;}
  vec4 sum=vec4(near(r),1.)*(1.+5./(1.+mid.a));float o=ign(gl_FragCoord.xy+5.588*mod(frameNo,64.))-.5;
  for(int i=0;i<10;i++){
   float t=(float(i)+.5+o)/10.-.5;vec4 k=textureLod(now,uv+v*t,0.);float d=abs(t)*len;
   // A sample counts if it moved this far itself, or if this pixel did.
   sum+=vec4(near(k.rgb),1.)*(clamp(.5+k.a*.5-d,0.,1.)+clamp(.5+mid.a*.5-d,0.,1.));
  }
  r=back(sum.rgb/sum.a);
 }
 r=mix(r,textureLod(bloom,uv,0.).rgb,grade.y);
 vec2 q=uv-.5;r*=1.-grade.z*smoothstep(.25,1.,dot(q,q)*2.2);
 r=curve(r*grade.x*filter_);r=clamp(mix(vec3(dot(r,vec3(.2126,.7152,.0722))),r,1.10),0.,1.);
 r=mix(r*12.92,1.055*pow(max(r,vec3(.0031308)),vec3(1./2.4))-.055,step(vec3(.0031308),r));
 float g=ign(gl_FragCoord.xy+vec2(47.,17.)*mod(frameNo,64.))+ign(gl_FragCoord.yx+vec2(13.,71.)*mod(frameNo,64.))-1.;
 c=vec4(r+g*(.004+.010*(1.-r)*r),1.);
}`;
// Information for the player, drawn over the finished picture so that no light changes its colour: a flat mesh whose
// colour.x runs from 0 in the middle to 1 at the rim, and whose colour.y is how strongly the inside is filled.
const GUIDE_VS=`#version 300 es
precision highp float;layout(location=0)in vec3 pos;layout(location=2)in vec3 color;
uniform vec3 origin;uniform mat3 basis;
${VIEW}
out float edge,fill,depth;void main(){vec4 p=through(basis*pos+origin,camera,aim,zoom.x);edge=color.x;fill=color.y;depth=p.w;gl_Position=p;}`;
const GUIDE_FS=`#version 300 es
precision highp float;in float edge,fill,depth;uniform highp sampler2D deep;uniform vec2 pixels;uniform vec4 mark;out vec4 c;
${AWAY_GLSL}
void main(){
 if(away(textureLod(deep,gl_FragCoord.xy*pixels,0.).r)<depth-1.2)discard;
 float w=max(fwidth(edge),1e-4)*.75,a=max(fill,.95*smoothstep(.70-w,.70+w,edge)*(1.-smoothstep(1.-2.*w,1.,edge)));
 c=vec4(mark.rgb,1.)*mark.a*a;
}`;
