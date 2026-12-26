// The ground of each world as two pieces of GLSL (the contract stands at the top of engine/shaders.js).
// The numbers the game sends along (marks, see scene.js):
//  marks[0]: near bank, far bank, flow in cm a second, 0        marks[1]: how many stones and how many rings follow
//  marks[2…17]: stones x, z, radius, 0                          marks[18…27]: rings x, z, age, size
// Bank and water are found from the same numbers that place the stones, so nothing has to be drawn twice.
const PEBBLES=` float k=bumps(p,11.),l=bumps(p+.37,23.),tone=nz(p*11.+3.,vec2(11.)),h=max(k*.95,l*.62);vec3 c=mix(vec3(.45,.41,.36),vec3(.70,.66,.58),tone);c=mix(c,vec3(.52,.44,.40),step(.7,nz(p*23.,vec2(23.)))*.6);
 return vec4(c*(.62+.42*h)*(.9+.2*many(p,vec2(40.))),h);`;
const CROSSING=`
float shore(float x){return 34.*(fbm(vec2(x*.011,2.))-.47)+7.*(fbm(vec2(x*.06,9.))-.47);}
// How far into the water, in cm. Below nothing: on the bank. Water fills most of the picture, so whatever only the
// bank needs is worked out near the bank alone; the same goes for the foam below. Noise is what a frame costs here.
float into(vec2 p){
 float a=p.y-marks[0].x,b=marks[0].y-p.y,near=min(a,b);if(near>130.)return near;
 return near+shore(a<b?p.x:p.x+900.)*smoothstep(130.,90.,near);
}
float foamAt(vec2 p){
 float f=0.;ivec2 n=ivec2(marks[1].xy);
 for(int i=0;i<n.x;i++){vec4 q=marks[2+i];vec2 d=p-q.xy;float r=length(d)-q.z*1.04;if(abs(r-1.3)>4.2)continue;float wake=.7+.5*d.x/max(length(d),1.);f+=wake*smoothstep(3.2,0.,abs(r-1.3-.9*sin(weather.w*2.3+float(i)*2.+atan(d.y,d.x)*3.)))*smoothstep(.30,.62,fbm(p*.30-vec2(weather.w*1.6,0.)))*.75;}
 for(int i=0;i<n.y;i++){vec4 q=marks[18+i];float r=length(p-q.xy),w=8.+q.z*62.*(.6+.4*q.w);f+=q.w*.8*max(0.,1.-q.z/1.5)*smoothstep(5.5,0.,abs(r-w));}
 return min(f,1.1);
}`;
const lands={
 brook:{layers:2,
  paint:`vec4 paint(vec2 p){
 if(layer==1){${PEBBLES}}
 float a=nz(vec2(p.x*88.,p.y*9.),vec2(88.,9.)),b=nz(vec2(p.x*64.+p.y*64.,p.y*11.),vec2(64.,11.)),d=nz(vec2(p.x*64.-p.y*64.,p.y*11.+4.),vec2(64.,11.)),h=max(a,max(b,d)*.96);h=smoothstep(.42,.98,h);
 vec3 c=mix(vec3(.17,.27,.09),vec3(.50,.62,.22),h);c=mix(c,vec3(.62,.60,.30),.35*smoothstep(.62,.9,nz(p*7.,vec2(7.)))*h);return vec4(c*(.82+.3*many(p,vec2(5.))),h);
}
float gloss(vec4 k){return layer==0?.88-.12*k.a:.80-.18*k.a;}`,
  face:`${CROSSING}
void face(inout Stuff m,inout Pool w){
 float d=into(P);vec2 q=P;vec4 g=mix(skinAt(0.,q/86.),skinAt(0.,q.yx/137.+.31),.5*smoothstep(.4,.6,fbm(q*.012))),s=skinAt(1.,q/74.);
 // Grass gives way to pebbles where the blades are short, not along a line.
 float k=smoothstep(-13.,-30.,d+11.*(g.a-.5)+9.*(fbm(q*.05)-.5)),r1,r2;vec3 n1=bent(0.,q/86.,1.1,r1),n2=bent(1.,q/74.,1.2,r2);
 m.albedo=mix(s.rgb,g.rgb*(.75+.6*fbm(q*.02)),k);m.n=normalize(mix(n2,n1,k));m.rough=mix(r2,r1,k);m.open=mix(.7+.3*s.a,.55+.45*g.a,k);m.sheen=.5*k;m.through=.12*k;
 w.depth=clamp(d*.34,-6.,24.);w.murk=.035;w.silt=vec3(.085,.12,.075);w.flow=vec2(marks[0].z,0.);w.foam=d>0.?foamAt(P)+(d<5.?.25*smoothstep(5.,0.,d)*fbm(P*.2+weather.w*.4):0.):0.;
}`},
 lake:{layers:2,
  paint:`vec4 paint(vec2 p){
 if(layer==1){${PEBBLES}}
 float w=.5+.5*sin(T*(p.y*9.+.35*nz(p*4.,vec2(4.))+.12*nz(p*13.,vec2(13.)))),g=many(p,vec2(120.)),h=.55*w+.45*g;
 vec3 c=mix(vec3(.60,.48,.34),vec3(.82,.70,.52),.35+.4*w+.25*g);c=mix(c,vec3(.42,.36,.30),step(.86,nz(p*90.,vec2(90.)))*.5);return vec4(c,h);
}
float gloss(vec4 k){return layer==0?.92-.08*k.a:.78-.2*k.a;}`,
  face:`${CROSSING}
void face(inout Stuff m,inout Pool w){
 float d=into(P);vec4 g=skinAt(0.,P/118.),s=skinAt(1.,P/66.);float k=1.-smoothstep(.45,.62,fbm(P*.021+4.))*smoothstep(-70.,-10.,d),r1,r2;vec3 n1=bent(0.,P/118.,.8,r1),n2=bent(1.,P/66.,1.2,r2);
 k=smoothstep(.35,.65,k+.4*(g.a-s.a));m.albedo=mix(s.rgb*.8,g.rgb,k);m.n=normalize(mix(n2,n1,k));m.rough=mix(r2,r1,k);m.open=.7+.3*mix(s.a,g.a,k);m.sheen=.15*k;
 w.depth=clamp(d*.26,-6.,30.);w.murk=.045;w.silt=vec3(.06,.10,.115);w.flow=vec2(marks[0].z,0.);w.foam=d>0.?foamAt(P)+(d<4.?.3*smoothstep(4.,0.,d)*fbm(P*.2+weather.w*.4):0.):0.;
}`}
};
