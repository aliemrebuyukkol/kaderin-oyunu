// Light, sky and materials shared by everything in the scene. Lengths are centimetres, light is
// linear and unbounded; only the last pass in passes.js turns it into screen colours.
// The way to the sun and the depth range are written down here once, every shader is built from them.
const SUN=unit([-.5414,.7123,.4416]),NEAR=4,FAR=6000;
const number=v=>{const s=String(+Number(v).toPrecision(8));return /[.e]/.test(s)?s:s+'.'};
const SUN_GLSL='const vec3 sun=vec3('+SUN.map(number).join(',')+');';
const DEPTH_A=number((FAR+NEAR)/(FAR-NEAR)),DEPTH_B=number(2*FAR*NEAR/(FAR-NEAR));
// From a value in the depth picture back to centimetres in front of the eye.
const AWAY_GLSL='float away(float d){return '+DEPTH_B+'/('+DEPTH_A+'-(d*2.-1.));}';
const HASH=`float grain(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float cloud(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return cloud(p)*.5+cloud(p*2.03+7.1)*.25+cloud(p*4.11+3.7)*.125+cloud(p*8.3+1.3)*.0625+.03;}`;
// One camera for every pass, free to turn any way. aim: right, up and ahead as columns. zoom: now and a frame ago.
// jitter moves the picture by less than a pixel; was* is the last frame.
const VIEW=`uniform vec4 camera,wasCamera;uniform mat3 aim,wasAim;uniform vec2 zoom,jitter;
vec4 through(vec3 p,vec4 c,mat3 a,float z){vec3 r=(p-c.xyz)*a;return vec4(r.x*c.w,r.y*z,${DEPTH_A}*r.z-${DEPTH_B},r.z);}
vec4 seen(vec3 p){vec4 c=through(p,camera,aim,zoom.x);c.xy+=jitter*c.w;return c;}
vec2 drift(vec4 now,vec4 was){return was.w<2.?vec2(0.):(now.xy/now.w-was.xy/was.w)*.5;}`;
const DETAIL=['weave','rubber','twill','knit','skin','fur','leather','leaf','clay','iron','rope','plain','crowns'];
// Light falling on a point: a low sun with soft-edged shadows, and the sky picture all around.
const LIGHT=`
precision highp samplerCube;
uniform samplerCube skyA,skyB;uniform highp sampler2D blockers,hood;
uniform highp sampler2DArray detail;uniform vec4 lampAt[8];uniform vec3 lampOf[8];uniform int lampCount;
uniform vec4 sunlight,ambient,shadowAt,canopy,fog;uniform vec3 shadowX,shadowY;uniform vec2 texel;uniform ivec2 taps;uniform float skyMix,frameNo;
${SUN_GLSL}const float PI_=3.14159265;
float ign(vec2 p){return fract(52.9829189*fract(dot(p+5.588238*mod(frameNo,64.),vec2(.06711056,.00583715))));}
vec3 heaven(vec3 d,float level){vec3 a=textureLod(skyA,d,level).rgb;if(skyMix>0.)a=mix(a,textureLod(skyB,d,level).rgb,skyMix);return a*ambient.rgb;}
// Leaves overhead, met along the ray to the sun: the same dapples cross
// the ground and everything on it. canopy: how dense, and how far the wind has moved it.
float dapple(vec3 p){
 vec2 q=(p.xz-sun.xz/sun.y*p.y+canopy.yz)/430.;
 return 1.-canopy.x*smoothstep(.06,.80,1.-texture(detail,vec3(q,${number(DETAIL.length-1)})).a);
}
// Up to eight lamps without shadows: [x, y, z, reach] and [r, g, b].
vec3 lamps(vec3 p,vec3 n){
 vec3 c=vec3(0.);
 for(int i=0;i<lampCount;i++){vec3 d=lampAt[i].xyz-p;float r=length(d);c+=lampOf[i]*exp(-r*r/(lampAt[i].w*lampAt[i].w))*max(0.,.35+.65*dot(n,d/max(r,1e-3)));}
 return c;
}
// Blocker search first, so that a shadow is sharp where a sole meets the stone and soft further up.
// texel: picture widths and depth steps per centimetre. shadowAt.w: one texel in centimetres.
float sunny(vec3 p,vec3 n,vec2 pixel){
 float slope=1.-max(0.,dot(n,sun));p+=n*(shadowAt.w*(1.2+2.6*slope));
 vec3 q=vec3(dot(p,shadowX),dot(p,shadowY),dot(p,sun))-shadowAt.xyz;
 vec3 s=vec3(q.xy*texel.x+.5,.5-q.z*texel.y);
 if(any(greaterThan(abs(s-.5),vec3(.495))))return 1.;
 // Most of the ground has nothing between it and the sun anywhere near: one look settles that.
 if(textureLod(hood,s.xy,0.).r>s.z)return 1.;
 float turn=ign(pixel)*6.2832,reach=sunlight.w,sum=0.,hits=0.;
 for(int i=0;i<taps.x;i++){
  float r=sqrt((float(i)+.5)/float(taps.x)),a=float(i)*2.39996+turn;
  float d=textureLod(blockers,s.xy+vec2(cos(a),sin(a))*r*texel.x*(1.+reach*70.),0.).r;
  if(d<s.z-.15*texel.y){sum+=s.z-d;hits+=1.;}
 }
 if(hits<.5)return 1.;
 // Compared here and not by the chip's own shadow lookup, which answered "dark" everywhere in Safari on
 // the iOS simulator. Never narrower than the map's own dots, or they show as stairs on the edge.
 float wide=texel.x*clamp(sum/hits/texel.y*reach,shadowAt.w*1.5,9.),lit=0.;
 for(int i=0;i<taps.y;i++){
  float r=sqrt((float(i)+.5)/float(taps.y)),a=float(i)*2.39996+turn;
  lit+=step(s.z-.12*texel.y,textureLod(blockers,s.xy+vec2(cos(a),sin(a))*r*wide,0.).r);
 }
 return lit/float(taps.y);
}
// Air between the eye and a point. It thins with height and glows towards the sun.
vec3 haze(vec3 c,vec3 p,vec3 from){
 vec3 d=p-from;float far=length(d);d/=far;
 float k=1.-exp(-max(0.,far-fog.y)*fog.x*exp(-max(p.y,0.)*fog.z)),s=max(0.,dot(d,sun));
 return mix(c,heaven(normalize(vec3(d.x,.16,d.z)),5.)+sunlight.rgb*(.03+.16*s*s*s),k);
}
struct Stuff{vec3 albedo,n;float rough,f0,metal,open,through,sheen,wrap;};
// GGX with height-correlated masking for the sun, the prefiltered sky for the rest. w: how much of
// the result is sky light, so that ambient occlusion can later darken only that part.
vec4 lit(Stuff m,vec3 v,float vis){
 vec3 n=m.n,h=normalize(v+sun);float raw=dot(n,sun),nl=clamp(raw,0.,1.),nv=clamp(abs(dot(n,v)),.02,1.),nh=clamp(dot(n,h),0.,1.),vh=clamp(dot(v,h),0.,1.);
 float a=max(m.rough*m.rough,.004),a2=a*a,q=(nh*a2-nh)*nh+1.;
 vec3 F0=mix(vec3(m.f0),m.albedo,m.metal),base=m.albedo*(1.-m.metal);
 vec3 F=F0+(1.-F0)*pow(1.-vh,5.);
 float D=a2/(PI_*q*q),G=.5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2)+1e-4);
 float soft_=m.wrap>0.?clamp((raw+m.wrap)/((1.+m.wrap)*(1.+m.wrap)),0.,1.):nl;
 vec3 warm=m.wrap>0.?mix(vec3(1.),vec3(1.25,.82,.70),clamp((soft_-nl)*2.2,0.,1.)):vec3(1.);
 // open: hollows between leaves and chips see little of the sky, and do not glint in the sun either.
 vec3 direct=(base*(1.-F)*soft_*warm/PI_+F*min(D*G,60.)*nl*min(m.open,1.))*sunlight.rgb*vis;
 direct+=base*vec3(1.05,1.,.55)*m.through*clamp(-raw*.8+.2,0.,1.)*sunlight.rgb*vis/PI_;
 // Split-sum: the environment term of the BRDF is a fit instead of a table.
 vec4 r=m.rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float g=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;vec2 e=vec2(-1.04,1.04)*g+r.zw;
 vec3 single=F0*e.x+e.y,again=1.+F0*(1./max(e.x+e.y,.2)-1.);
 vec3 R=reflect(-v,n);float gloss=clamp(pow(nv+m.open,exp2(-16.*m.rough-1.))-1.+m.open,0.,1.);
 vec3 round_=heaven(n,6.),sky=base*(1.-single)*round_*m.open+heaven(R,m.rough*5.)*single*again*gloss;
 sky+=m.sheen*base*pow(1.-nv,3.)*round_*2.2;direct+=m.sheen*base*pow(1.-nv,3.)*nl*sunlight.rgb*vis*.35;
 float A=dot(sky,vec3(.3,.6,.1)),B=dot(direct,vec3(.3,.6,.1));
 return vec4(sky+direct,A/max(A+B,1e-4));
}
vec3 lin(vec3 c){c=max(c,0.);return c*(c*(c*.305306+.682171)+.012523);}
// A normal map shortened by averaging stands for relief too fine to see: it becomes roughness.
float coarser(float rough,float len){len=clamp(len,.5,1.);float a=rough*rough;return sqrt(sqrt(min(1.,a*a+min(1.6*(1.-len)/len,.22))));}`;
// The sky as radiance in every direction, painted by the graphics chip when it is first needed. This is the
// HDR picture that lights the scene: sun glow, clouds, tree crowns, house fronts with lit windows, open sea.
// The number is the place of a name in SKIES. Most were made to give light, not to be looked at: where the camera
// sees the horizon, take sea, overcast, dream, meadow or sunset.
const SKY_FS=`#version 300 es
precision highp float;in vec2 uv;uniform vec3 X,Y,Z;uniform int view;out vec4 c;
${HASH}
${SUN_GLSL}
vec3 air(vec3 d){
 float up=max(d.y,0.),s=max(0.,dot(d,sun)),low=pow(1.-up,3.);
 vec3 sky=mix(vec3(.20,.42,.92),vec3(.92,1.0,1.10),low)*1.25+vec3(1.,.62,.32)*low*.35;
 sky+=vec3(1.,.86,.64)*(pow(s,6.)*.9+pow(s,48.)*4.+pow(s,420.)*26.);
 vec2 q=d.xz/(up+.16);float k=smoothstep(.46,.78,fbm(q*1.15+4.)),core=fbm(q*2.3+9.);
 sky=mix(sky,vec3(2.5,2.3,2.05)*(.55+.75*core)+vec3(1.,.8,.5)*pow(s,8.)*2.5,k*smoothstep(.02,.22,up)*.85);
 return sky;
}
// A row of plastered houses on both sides of the street, met by a ray from its middle.
vec4 houses(vec3 d,float away,float high,float lamps){
 float t=away/max(abs(d.x),1e-3),y=d.y*t+1.2,z=d.z*t,plot=floor(z/7.4),top=high+2.4*grain(vec2(plot,d.x>0.?3.:8.));
 if(y>top||y<0.)return vec4(0.);
 vec2 w=vec2(fract(z/7.4)*3.,y/3.1),cell=fract(w),id=floor(w)+vec2(plot*3.,d.x>0.?0.:40.);
 float glass=step(.26,cell.x)*step(cell.x,.74)*step(.24,cell.y)*step(cell.y,.80);
 vec3 wall=mix(vec3(.62,.42,.28),vec3(.66,.60,.50),grain(vec2(plot,1.)));wall=mix(wall,vec3(.50,.27,.20),step(.7,grain(vec2(plot,5.))));
 vec3 front=wall*(d.x>0.?vec3(1.15,.98,.76):vec3(.36,.42,.54))*(.8+.3*fbm(vec2(z,y)*.9));
 vec3 pane=grain(id)<lamps?vec3(7.,3.9,1.5)*(.5+grain(id+9.)):vec3(.20,.27,.36);
 return vec4(mix(front,pane,glass)*(y>top-.35?.6:1.),1.);
}
vec4 crowns(vec3 d,float much){
 float up=d.y;vec2 q=vec2(atan(d.x,d.z)*3.,up*3.2);
 float mass=fbm(q*1.3+2.)*.75+fbm(q*5.+8.)*.25,leaf=fbm(q*17.);
 float on=smoothstep(.55-much*.24,.60-much*.24,mass+.13*(leaf-.5)+.10*smoothstep(.75,.2,up)-.16*smoothstep(.72,1.,up))*smoothstep(.02,.14,up);
 float glow=pow(max(0.,dot(d,sun)),5.);
 return vec4(mix(vec3(.075,.090,.050),vec3(.42,.45,.24),leaf*.6+.35*mass)+vec3(1.7,1.55,.70)*glow*leaf*1.5,on);
}
// A line of hills or trees at the edge of the world: how high, how uneven, how many.
float hills(vec3 d,float low,float rise,float n){float az=atan(d.x,d.z),top=low+rise*(fbm(vec2(cos(az),sin(az))*n+n)+.25*fbm(vec2(cos(az),sin(az))*n*9.)-.12);return smoothstep(top+.008,top-.008,d.y);}
void main(){
 vec3 d=normalize(X*(uv.x*2.-1.)+Y*(uv.y*2.-1.)+Z);vec3 a;
 if(view==5){
  // Under the ground: rows of lamps along a low ceiling, tiled walls, and the dark of the tunnel at both ends.
  float t_=1./max(abs(d.y),1e-3);vec2 q=d.xz*t_*2.6;float lamp=smoothstep(.30,.22,abs(abs(q.x)-1.7))*step(.16,fract(q.y*.30))*smoothstep(16.,5.,abs(q.y));
  vec3 roof=vec3(.30,.31,.32)*(.7+.3*fbm(q*.8))*smoothstep(22.,2.,abs(q.y))+vec3(7.6,8.2,8.6)*lamp;
  float s_=2.2/max(abs(d.x),1e-3),y_=d.y*s_,z_=d.z*s_;vec3 wall_=mix(vec3(.62,.66,.65),vec3(.05,.17,.40),smoothstep(.06,.04,abs(y_-.55)-.16))*(.75+.25*step(.05,fract(z_*2.)))*smoothstep(20.,3.,abs(z_));if(d.x<0.)wall_*=.42;
  a=d.y>0.&&abs(q.x)<5.6?roof:wall_;
 }else if(view==6){
  // A room with a pale ceiling and one lamp, two tall windows on the left, and pictures on the wall.
  vec3 e_=max(abs(d),vec3(1e-4));float t_=min(min(2.3/e_.x,1.5/e_.y),6./e_.z);vec3 p=d*t_;float w_=abs(abs(p.z-.2)-1.15);
  vec3 paper_=mix(vec3(.62,.55,.42),vec3(.57,.50,.38),step(.5,fract((p.x+p.z)*2.6)));
  a=e_.y*t_>1.499?vec3(.74,.71,.64)*(.75+.25*fbm(p.xz))+vec3(6.5,5.4,3.6)*smoothstep(.42,.30,length(p.xz-vec2(0.,.4))):paper_*(d.x>0.?1.:.62);
  if(e_.x*t_>2.299&&d.x<0.)a=mix(a,vec3(6.4,6.9,7.4)*(.55+.45*smoothstep(-.1,1.1,p.y)),smoothstep(.50,.47,w_)*smoothstep(1.24,1.20,p.y)*smoothstep(-.02,.02,p.y)*smoothstep(.02,.035,abs(w_)));
 }else if(view==7){
  // The sky of the dream: violet overhead, rose and peach towards the edge, heaps of lit cloud, a large moon and stars.
  float up=max(d.y,0.),s=max(0.,dot(d,sun));a=mix(mix(vec3(1.55,.92,.78),vec3(.92,.52,.98),smoothstep(0.,.34,up)),vec3(.20,.19,.66),smoothstep(.25,.95,up));a+=vec3(1.3,.72,.50)*(pow(s,5.)*.8+pow(s,60.)*3.+pow(s,420.)*18.);
  vec2 g_=d.xz/(up+.22)*16.,j_=floor(g_);a+=vec3(2.4,2.3,2.1)*step(.93,grain(j_))*smoothstep(.16,.04,length(fract(g_)-.5))*smoothstep(.35,.8,up);
  vec2 q=d.xz/(up+.24);float k=smoothstep(.50,.74,fbm(q*1.25+2.)),core=fbm(q*2.9+6.);a=mix(a,mix(vec3(.95,.50,.86),vec3(2.35,1.50,1.30),core*.9+.5*pow(s,3.)),k*smoothstep(.0,.16,up)*.88);
  vec3 m_=normalize(vec3(.42,.52,.74));float r_=length(d-m_);a=mix(a,vec3(3.1,2.9,2.5)*(.72+.45*fbm(d.xy*22.)),smoothstep(.105,.098,r_));a+=vec3(.55,.45,.62)*exp(-max(0.,r_-.1)*9.);
 }else if(view==4){
  float up=max(d.y,0.);a=vec3(.80,.88,.98)*(.50+.95*up)*(.30+1.45*smoothstep(.22,.80,fbm(d.xz/(up+.2)*2.1)));
  a=mix(a,vec3(1.35,.92,.66),.45*pow(max(0.,dot(normalize(vec3(d.x,0.,d.z)+1e-4),normalize(vec3(sun.x,0.,sun.z)))),3.)*pow(1.-up,4.));
  a=mix(a,vec3(.30,.36,.40),hills(d,.045,.075,3.)*.8);a=mix(a,vec3(.13,.17,.17),hills(d,.012,.075,11.));
 }else if(view==9){
  // The sun has just gone: gold where it went down, rose above it, violet on the other side, thin lit clouds.
  float up=max(d.y,0.),s=.5+.5*dot(normalize(vec3(d.x,0.,d.z)+1e-4),normalize(vec3(sun.x,0.,sun.z)));
  a=mix(mix(vec3(.95,.62,.62),vec3(2.7,1.30,.46),s*s),mix(vec3(.34,.33,.62),vec3(.92,.62,.72),s),smoothstep(0.,.36,up));a=mix(a,vec3(.22,.28,.62),smoothstep(.25,.95,up));
  vec2 q=d.xz/(up+.13)*vec2(1.,.45);float k=smoothstep(.48,.72,fbm(q*1.5+3.));a=mix(a,mix(vec3(.80,.42,.50),vec3(3.2,1.55,.72),s*s*(.5+fbm(q*4.))),k*smoothstep(.01,.12,up)*.8);
  a=mix(a,vec3(.42,.28,.38)*(.7+.8*s),hills(d,.045,.09,2.6)*.85);a=mix(a,vec3(.13,.12,.15),hills(d,.010,.07,9.));
 }else{
  a=air(d);
  if(view==8){
   // Open country, made to be looked at: two rows of hills and a line of trees.
   a=mix(a,vec3(.40,.52,.68),hills(d,.050,.115,2.2)*.80);a=mix(a,vec3(.27,.40,.36),hills(d,.030,.080,4.)*.85);a=mix(a,mix(vec3(.10,.17,.07),vec3(.24,.33,.12),fbm(d.xz*40.)),hills(d,.008,.075,13.));
  }else if(view==2){
   float az=atan(d.x,d.z),town=.035+.03*fbm(vec2(az*9.,2.))+.05*step(.86,fbm(vec2(az*34.,7.)));
   a=mix(a,vec3(.50,.56,.66),smoothstep(town+.006,town-.006,d.y)*.8);
  }else{
   vec4 h=view==3?houses(vec3(d.x,d.y,d.z*.4),4.6,8.4,.05):view==1?houses(d,15.,8.,.03):houses(d,8.5,9.,.05);a=mix(a,h.rgb,h.a);
   vec4 t=crowns(d,view==0?1.:view==1?.62:.36);a=mix(a,t.rgb,t.a);
  }
 }
 // Under the horizon is the lit ground itself, which throws warm light up under things.
 vec3 earth=view==0?vec3(.42,.35,.27):view==1?vec3(.28,.27,.26):view==2?vec3(.10,.24,.25):view==3?vec3(.44,.25,.19):view==5?vec3(.27,.27,.25):view==6?vec3(.24,.22,.17):view==7?vec3(.26,.21,.40):view==8?vec3(.25,.30,.17):view==9?vec3(.24,.19,.18):vec3(.15,.155,.17);
 c=vec4(mix(earth,a,smoothstep(-.03,.03,d.y)),1.);
}`;
// Level by level the picture is blurred with the lobe of a rougher surface; the last is for diffuse light.
const BLUR_FS=`#version 300 es
precision highp float;precision highp samplerCube;in vec2 uv;uniform vec3 X,Y,Z;uniform float rough;uniform samplerCube from;out vec4 c;
float radical(uint b){b=(b<<16u)|(b>>16u);b=((b&0x55555555u)<<1u)|((b&0xAAAAAAAAu)>>1u);b=((b&0x33333333u)<<2u)|((b&0xCCCCCCCCu)>>2u);b=((b&0x0F0F0F0Fu)<<4u)|((b&0xF0F0F0F0u)>>4u);b=((b&0x00FF00FFu)<<8u)|((b&0xFF00FF00u)>>8u);return float(b)*2.3283064365386963e-10;}
void main(){
 vec3 n=normalize(X*(uv.x*2.-1.)+Y*(uv.y*2.-1.)+Z),t=normalize(cross(abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0),n)),b=cross(n,t);
 vec3 sum=vec3(0.);float w=0.,a=rough*rough,a2=a*a;const uint N=48u;
 for(uint i=0u;i<N;i++){
  float u=(float(i)+.5)/float(N),p=6.2831853*radical(i);
  if(rough>1.5){float r=sqrt(u);vec3 l=t*r*cos(p)+b*r*sin(p)+n*sqrt(1.-u);sum+=textureLod(from,l,4.).rgb;w+=1.;}
  else{
   float ch=sqrt((1.-u)/(1.+(a2-1.)*u)),sh=sqrt(1.-ch*ch);vec3 h=t*sh*cos(p)+b*sh*sin(p)+n*ch,l=2.*dot(n,h)*h-n;float nl=dot(n,l);
   if(nl>0.){float q=ch*ch*(a2-1.)+1.,pdf=a2/(3.14159*q*q)*.25+1e-4,level=.5*log2(1./(float(N)*pdf)*(256.*256.*6./12.566))+1.;
    sum+=min(textureLod(from,l,clamp(level,0.,7.)).rgb,vec3(24.))*nl;w+=nl;}
  }
 }
 c=vec4(sum/max(w,1e-3),1.);
}`;
const SCREEN_VS=`#version 300 es
precision highp float;out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
// Close-up structure of what things are made of. Every layer repeats without a seam. The last one is
// not a material: it holds the gaps between leaves for the dapples on the ground.
// Noise that repeats without a seam: w says after how many cells. layer varies it.
const TILE_GLSL=`float rnd(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float nz(vec2 p,vec2 w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 #define R(a) rnd(mod(i+a,w)+float(layer)*17.)
 return mix(mix(R(vec2(0,0)),R(vec2(1,0)),f.x),mix(R(vec2(0,1)),R(vec2(1,1)),f.x),f.y);}
float many(vec2 p,vec2 w){return nz(p*w,w)*.55+nz(p*w*2.,w*2.)*.3+nz(p*w*4.,w*4.)*.15;}
float bumps(vec2 p,float n){vec2 q=p*n,i=floor(q),f=fract(q);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y),k=mod(i+o,n);float d=length(o+.5+.36*vec2(rnd(k)-.5,rnd(k+71.)-.5)*2.-f);if(d<a){b=a;a=d;}else b=min(b,d);}return smoothstep(0.,.42,b-a);}`;
const DETAIL_FS=`#version 300 es
precision highp float;in vec2 uv;uniform int layer;out vec4 c;
${TILE_GLSL}
const float T=6.2831853;
float tall(vec2 p){
 if(layer==0){vec2 q=p*24.;float o=mod(floor(q.x)+floor(q.y),2.);vec2 f=fract(q)-.5;return mix(cos(f.x*3.1)*(.6+.4*cos(f.y*3.1)),cos(f.y*3.1)*(.6+.4*cos(f.x*3.1)),o)*.8+.2*many(p,vec2(48.));}
 if(layer==1)return .7*many(p,vec2(40.))+.3*many(p,vec2(6.));
 if(layer==2){float l=p.x*30.+p.y*30.;return .40*(.5+.5*sin(T*l))+.50*many(p,vec2(60.,20.))+.10*nz(p*vec2(14.,11.),vec2(14.,11.));}
 if(layer==3){vec2 q=p*vec2(20.,26.);float v=abs(fract(q.x)-.5)*2.;return .75*(.5+.5*sin(T*(q.y+v*.55)))*(1.-.65*pow(v,5.))+.25*many(p,vec2(60.));}
 if(layer==4)return .65*bumps(p,34.)+.35*many(p,vec2(16.));
 if(layer==5)return .7*nz(vec2(p.x*110.+3.*sin(T*p.y),p.y*7.),vec2(110.,7.))+.3*nz(p*vec2(46.,5.),vec2(46.,5.));
 if(layer==6)return bumps(p,26.)*.85+.15*many(p,vec2(50.));
 if(layer==7){float m=abs(fract(p.x*2.)-.5)*2.,s=abs(fract(p.y*7.+m*.9)-.5)*2.;return .5+.5*min(smoothstep(0.,.13,m),.35+.65*smoothstep(0.,.22,s))-.18*many(p,vec2(26.));}
 if(layer==8)return .45*(.5+.5*sin(T*(p.y*9.+.12*nz(p*5.,vec2(5.)))))+.55*many(p,vec2(34.));
 if(layer==9)return .75*many(p,vec2(18.))+.25*many(p,vec2(70.));
 if(layer==10){float l=p.x*5.+p.y*9.;return sqrt(abs(sin(PI2*l)))*.8+.2*nz(vec2(l*7.,p.y*50.),vec2(35.,50.));}
 if(layer==12)return clamp((.6*many(p,vec2(6.))+.4*many(p,vec2(17.))-.28)*2.3,0.,1.);
 return .5;
}
void main(){
 float e=1./512.,h=tall(uv);vec2 g=vec2(tall(uv+vec2(e,0))-tall(uv-vec2(e,0)),tall(uv+vec2(0,e))-tall(uv-vec2(0,e)));
 float k=layer>10?0.:layer==5?.9:layer==10?1.3:layer==9||layer==1?1.6:1.15;
 c=vec4(normalize(vec3(-g*k,1.))*.5+.5,h);
}`.replace('const float T=','const float PI2=3.14159265;const float T=');
// What things are made of: [detail layer, cm per repeat, bump, roughness, roughness of the high spots,
// metal, light through it, sheen, wrap, glow]. A mesh names one of these for each of its parts.
const STUFF={
 canvas:['weave',8,.95,.88,-.10,0,0,.25,0,0],
 lace:['rope',2.2,.9,.80,-.05,0,0,.2,0,0],
 denim:['twill',9,1.1,.90,-.12,0,0,.35,0,0],
 wool:['knit',5,1,.93,-.06,0,0,.5,0,0],
 fur:['fur',17,1.5,.72,-.10,0,0,.9,.25,0],
 cotton:['knit',7,.7,.90,-.06,0,.04,.4,.12,0],
 leather:['leather',7,.75,.44,.12,0,0,.05,0,0],
 rubber:['rubber',2.4,.5,.52,.16,0,0,0,0,0],
 toy:['plain',1,0,.30,0,0,0,0,.05,0],
 marble:['plain',1,0,.12,0,0,0,0,.08,0],
 eye:['plain',1,0,.05,0,0,0,0,0,0],
 skin:['skin',3.2,.45,.50,.10,0,0,.1,.32,0],
 hair:['fur',15,1.3,.42,.14,0,0,.35,.15,0],
 nylon:['weave',9,.6,.50,.10,0,0,.15,0,0],
 leaf:['leaf',7,.9,.44,.18,0,.75,.1,0,0],
 petal:['plain',1,0,.55,0,0,.55,.4,.1,0],
 clay:['clay',9,.7,.84,-.14,0,0,0,0,0],
 stone:['iron',31,1.7,.84,-.12,0,0,0,0,0],
 wood:['rope',26,.55,.80,-.10,0,0,0,0,0],
 chrome:['iron',1.4,.25,.30,.10,.9,0,0,0,0],
 iron:['iron',7,.9,.36,.24,.55,0,0,0,0],
 paint:['iron',11,.22,.30,.12,.35,0,0,.06,0],
 snow:['skin',4.5,.85,.82,-.10,0,.12,.6,.30,0],
 lamp:['plain',1,0,.22,0,0,.3,0,.2,7]
};
const PART=Object.fromEntries(Object.keys(STUFF).map((name,i)=>[name,i]));
const STUFF_GLSL=()=>{
 const rows=Object.values(STUFF),N=rows.length,pack=(name,pick)=>'const vec4 '+name+'['+N+']=vec4['+N+']('+rows.map(r=>'vec4('+pick(r).map(number).join(',')+')').join(',')+');\n';
 return pack('STUFF_A',([d,s,b,r])=>[DETAIL.indexOf(d),1/s,b,r])+pack('STUFF_B',r=>[r[4],r[5],r[6],r[7]])+pack('STUFF_C',r=>[r[8],r[9],0,0])
};
// The light of a place by name. sky: which of the painted skies stands around it. sun, air: how strong and of
// what colour. soft: how fast shadows blur. canopy: leaves overhead. fog: density and where it begins (as a
// share of the free view). gain: exposure. A game may add its own names.
const SKIES=['garden','square','sea','street','overcast','underground','room','dream','meadow','sunset'];
const MOOD={
 garden:{sky:'garden',sun:[4.5,3.80,3.10],air:[1.12,1.06,1.24],soft:.022,canopy:.74,fog:[.00016,.95],tint:[1.01,.985,1.05],gain:1.12},
 square:{sky:'square',sun:[4.7,4.05,3.15],air:[1.10,1.08,1.18],soft:.022,canopy:.30,fog:[.00014,.95],tint:[1.01,1,.98],gain:1.12},
 sea:{sky:'sea',sun:[4.9,4.15,3.10],air:[.92,.98,1.04],soft:.016,canopy:0,fog:[.00018,.95],tint:[1.01,1,.98],gain:.92},
 street:{sky:'street',sun:[4.8,4.15,3.30],air:[1.02,1.05,1.16],soft:.018,canopy:0,fog:[.00014,.95],tint:[1.01,1,1.0],gain:1.02},
 overcast:{sky:'overcast',sun:[1.10,1.02,.94],air:[1.10,1.08,1.06],soft:.075,canopy:0,fog:[.00028,.9],tint:[1.01,1,1.0],gain:1.42},
 moon:{sky:'overcast',sun:[.50,.64,.98],air:[.105,.140,.255],soft:.030,canopy:0,fog:[.00030,.9],tint:[.98,1,1.05],gain:1.90},
 dawn:{sky:'sea',sun:[2.30,1.62,1.30],air:[.56,.54,.70],soft:.050,canopy:0,fog:[.00030,.9],tint:[1.03,.99,1.02],gain:1.42},
 underground:{sky:'underground',sun:[1.75,1.80,1.78],air:[.92,.97,1.0],soft:.060,canopy:0,fog:[.00020,.95],tint:[.99,1.005,1.01],gain:1.10},
 room:{sky:'room',sun:[3.6,3.10,2.35],air:[.98,.94,.88],soft:.040,canopy:0,fog:[.00010,.95],tint:[1.015,1,.985],gain:1.18},
 meadow:{sky:'meadow',sun:[4.7,4.05,3.20],air:[1.06,1.10,1.18],soft:.020,canopy:.22,fog:[.00020,1],tint:[1.01,1,.99],gain:1.02},
 sunset:{sky:'sunset',sun:[2.9,1.75,.95],air:[.86,.78,.86],soft:.045,canopy:0,fog:[.00026,1],tint:[1.03,.99,1.0],gain:1.22},
 dream:{sky:'dream',sun:[4.2,3.45,3.15],air:[1.0,.95,1.08],soft:.018,canopy:0,fog:[.00016,.95],tint:[1.015,.995,1.02],gain:1.02}
};
// What weather and the hour do to the light of a place: sun, air and gain are multiplied, the rest is replaced.
const WEATHER={
 rain:{sun:[.24,.26,.30],air:[1.02,1.05,1.10],soft:.075,gain:1.45,fog:[.00028,.9],sky:'overcast'},
 snow:{sun:[.36,.40,.48],air:[1.12,1.08,1.05],soft:.075,gain:1.42,fog:[.0016,1],sky:'overcast'},
 wind:{sun:[.80,.80,.84],air:[1.05,1.08,1.14],soft:.03},
 fog:{sun:[.34,.37,.42],air:[1.10,1.12,1.14],soft:.09,gain:1.22,fog:[.0125,1],sky:'overcast'},
 storm:{sun:[.020,.030,.055],air:[.050,.068,.110],soft:.05,gain:1.75,fog:[.00028,.9],sky:'overcast'},
 dusk:{sun:[.62,.40,.24],air:[.52,.58,.72],soft:.044,gain:1.62},
 night:{sun:[.020,.030,.055],air:[.024,.034,.064],soft:.05,gain:1.75,sky:'overcast'}
};
const blend=(a,b,t)=>typeof a==='string'?a:Array.isArray(a)?a.map((x,i)=>lerp(x,b[i],t)):lerp(a,b,t);
function moodOf(place,weather){
 const m=MOOD[place],w=WEATHER[weather]||{},times=(v,k)=>k?v.map((x,i)=>x*k[i]):v;
 return {...m,sky:w.sky||m.sky,sun:times(m.sun,w.sun),air:times(m.air,w.air),gain:m.gain*(w.gain||1),soft:w.soft||m.soft,fog:w.fog||m.fog,from:null,mix:0}
}
// Half way between two moods, for a border between places or a day that ends. Both skies are shown.
function between(a,b,t){const m={};for(const k in a)m[k]=k==='from'?b.sky:k==='mix'?t:blend(a[k],b[k],t);return m}
