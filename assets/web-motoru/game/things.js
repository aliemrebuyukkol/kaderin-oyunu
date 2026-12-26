// Everything that stands in the scene, made out of formulas (engine/mesh.js). Stones and the ball have the size 1
// and are drawn at exactly the size they are judged by: one basis, no second number anywhere.
const THINGS=(()=>{
 const make=f=>()=>{const m=new Mesh;f(m);return m.data},
  // Towards the middle of the top the pattern fades: there all corners meet, and it would turn into rays.
  shade=(a,v)=>.9+ease((.8-v)*4)*(.12*sin(a*3+v*7)+.06*sin(a*7-v*13));
 const leaf=(m,at,way,long,wide,color,bend=.25)=>{
  const side=unit(cross(way,abs(way[1])>.9?[1,0,0]:[0,1,0])),up=cross(side,way);
  m.grid(2,3,(u,v)=>{const w=sin(PI*min(1,v*.94+.06))**.8*wide*(u-.5);return add(at,add(times(way,v*long),add(times(side,w),times(up,-bend*long*v*v+abs(u-.5)*wide*.35))))},color,'leaf',false)
 };
 return {
  ball:make(m=>m.ball(1,(u,v)=>abs(v-.5)<.075?dye(1):dye(0,1,PRINT),'toy',56,40)),
  stone:make(m=>m.lathe([[0,-1.5],[.92,-1.4],[1.07,-.6],[1,0],[.985,.5],[.93,.80],[.80,.94],[.55,.99],[0,1]],(u,v)=>dye(0,shade(u*2*PI,v)),'stone',(a,v)=>v>.96?1:1-.022*(1+sin(a*3+1)*.6+sin(a*5)*.4),52)),
  moss:make(m=>m.lathe([[1.035,.05],[1.04,.45],[.985,.90],[.84,1.10],[.55,1.17],[0,1.2]],(u,v)=>dye(1,.86+ease((.8-v)*4)*.22*sin(u*6*PI+v*5)*sin(v*23)),'fur',(a,v)=>1+.025*sin(a*7)*(1-v),52)),
  daisy:make(m=>{
   for(let i=0;i<11;i++){const a=2*PI*i/11,w=[cos(a),.10,sin(a)],s=[-sin(a),0,cos(a)];m.grid(3,3,(u,v)=>add(times(w,1.2+v*4.6),add(times(s,(u-.5)*2.5*sin(PI*(.18+.74*v))),[0,2.2+.5*sin(v*PI),0])),[.97,.95,.90],'petal',false)}
   m.ball([1.7,1.1,1.7],[.98,.74,.13],'fur',16,8,[0,2.6,0])
  }),
  reed:make(m=>{
   const r=dice(4);
   for(let i=0;i<9;i++){
    const x=(r()-.5)*26,z=(r()-.5)*20,h=58+r()*44,lean=(r()-.5)*.4,turn=(r()-.5)*.3,line=[0,.3,.6,.85,1].map(t=>[x+lean*h*t*t,-8+h*t,z+turn*h*t*t]);
    m.tube(line,t=>.62*(1-t*.7),[.33,.46,.18],'leaf',6);
    if(i%3===0){const p=line.at(-1);m.lathe([[0,0],[1.5,.6],[1.75,3],[1.75,10],[1.3,12],[0,12.6]],[.36,.22,.12],'fur',()=>1,12,add(p,[0,-7,0]))}
    else leaf(m,line[1],unit([(r()-.5)*1.4,1.3,(r()-.5)*1.4]),36+r()*18,3.2,[.36,.50,.20],.35)
   }
  }),
  tuft:make(m=>{const r=dice(9);for(let i=0;i<20;i++){const a=r()*6.283,k=.35+r()*.6;leaf(m,[(r()-.5)*7,-1,(r()-.5)*7],unit([cos(a)*k,1,sin(a)*k]),9+r()*11,1.5,[.34+r()*.12,.47+r()*.12,.16],.35)}}),
  bush:make(m=>{const r=dice(21);m.ball([40,34,40],[.10,.16,.06],'leaf',20,12,[0,26,0]);for(let i=0;i<420;i++){const a=r()*6.283,h=r()*1.5-.35,c=sqrt(max(0,1-min(1,h*h))),n=[cos(a)*c,h,sin(a)*c],w=unit(add(n,[(r()-.5)*1.3,(r()-.3)*1.1,(r()-.5)*1.3])),t=r();leaf(m,add([0,26,0],[n[0]*40,n[1]*34,n[2]*40]),w,13+r()*7,8.5,[.20+t*.20,.34+t*.20,.12+t*.05],.22)}}),
  pad:make(m=>m.grid(40,3,(u,v)=>{const a=.22+u*(2*PI-.44),r=v*(1+.02*sin(a*9));return [cos(a)*r,.02+.05*v**4+.012*sin(a*5)*v,sin(a)*r]},[.24,.42,.17],'leaf',false)),
  lantern:make(m=>{m.tube([[0,-20,0],[0,62,0]],1.8,[.30,.20,.12],'wood',10);m.lathe([[0,60],[7,61],[7.4,62.5],[0,63]],[.16,.13,.11],'iron',()=>1,24);m.lathe([[0,63],[5.2,64],[6,69],[5.2,75],[0,76]],dye(0),'lamp',()=>1,24);m.lathe([[8,75.5],[5,79],[1.4,81.5],[0,84]],[.16,.13,.11],'iron',()=>1,24)}),
  flag:make(m=>{m.tube([[0,-4,0],[0,74,0]],1.3,[.93,.90,.82],'wood',10);m.ball(2.3,[.98,.76,.20],'chrome',14,10,[0,75,0]);m.grid(16,10,(u,v)=>[u*36,50+v*20*(1-.12*u),4.2*sin(u*6.5+.4)*u],dye(0),'canvas',false)}),
  ring:()=>ringMesh(.16)
 }
})();
