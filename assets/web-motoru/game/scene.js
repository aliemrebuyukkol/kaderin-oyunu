// From the state of a crossing to the one object the renderer understands. Nothing is decided here: whatever the
// player has to read (size of a stone, moss, a daisy, the wind) is taken from the numbers the judge uses.
const LOOKS={ // [main colour, band, print, cm]; negative red is a rainbow
 cherry:[[.86,.13,.12],[.98,.95,.88],0,1],sky:[[.14,.45,.82],[.99,.90,.55],0,1],dots:[[.97,.93,.84],[.93,.45,.16],2,5.6],
 zebra:[[.95,.94,.90],[.12,.12,.13],4,7.5],stars:[[.17,.17,.42],[.98,.80,.30],7,7],rainbow:[[.9,.2,.2],[.98,.96,.92],3,3.1]
};
const PRINTS={dots:[.20,.48,.44],zebra:[.13,.13,.14],stars:[.99,.84,.36]};
// Slots 0 to 6 are colours a mesh asks for by number, slot 7 is the colour of a printed pattern.
const dyesOf=(list,print=list[0])=>{const d=new Float32Array(24).fill(.6);list.forEach((v,i)=>d.set(v,i*3));d.set(print,21);return d};
const ballLook=id=>{const [a,b,print,cm]=LOOKS[id];return {dyes:dyesOf([a,b],PRINTS[id]),cloth:[print,cm]}};
const STONES=[.56,.62,.66].map((v,i)=>({dyes:dyesOf([[v,v*.965,v*(.88+i*.03)],[.29,.42,.13]])}));
const LAMP={dyes:dyesOf([[1,.72,.34]]),noShadow:true},FLAG={dyes:dyesOf([[.93,.33,.16]])};
const lookOf=Object.fromEntries(Object.keys(LOOKS).map(id=>[id,ballLook(id)]));
// Things beside the way, laid once for each crossing. They keep clear of the stones and cannot be mistaken for one.
const sides=new WeakMap;
function sideThings(rows,seed){
 if(sides.has(rows))return sides.get(rows);
 const r=dice(seed+500),end=rows.at(-1).z,list=[],put=(mesh,x,z,basis,look,y=0)=>list.push([mesh,[x,y,z],basis,'side'+list.length,look]);
 for(let z=90;z<end-60;z+=58+r()*46)for(const side of [-1,1]){
  const x=side*(168+r()*190),a=r()*6.28,k=r();
  if(k<.42)put('reed',x,z,turned(a,.85+r()*.4));
  else if(k<.72){const s=9+r()*9;put('pad',side*(150+r()*90),z,turned(a,s),undefined,.25);put('pad',side*(150+r()*90)+s*1.3,z+s,turned(a+2,s*.7),undefined,.25)}
  else{const s=16+r()*26;put('stone',x,z,turned(a,s,s*.42,s*.8),STONES[1]);if(k<.88)put('moss',x,z,turned(a,s,s*.42,s*.8),STONES[1])}
 }
 for(let i=0;i<64;i++){const near=i%2,x=(r()-.5)*760,z=near?-34-r()*130:end+54+r()*230;if(abs(x)<56&&abs(z-(near?0:end))<90)continue;put('tuft',x,z,turned(r()*6.28,.8+r()*.9))}
 for(let i=0;i<13;i++){const x=(i-6)*105+(r()-.5)*60;put('bush',x,end+290+r()*150+abs(x)*.12,turned(r()*6.28,1.1+r()*1.2,.9+r()*1.1))}
 put('flag',58,end+34,turned(-.35),FLAG);sides.set(rows,list);return list
}
// Small squares near the ball, where the numbers have to be exact, and three huge ones out to the horizon. A ground
// that stops before the horizon shows its edge as a hard line against the sky.
function groundOf(rows,z){
 const at=Math.floor(z/600),quads=[],c=(a,b)=>[a,b,0,0,0,0],square=(x,y,X,Y)=>quads.push(...c(x,y),...c(X,y),...c(x,Y),...c(x,Y),...c(X,y),...c(X,Y)),from=(at-1)*600,to=(at+7)*600;
 for(let j=at-1;j<at+7;j++)for(let i=-4;i<4;i++)square(i*600,j*600,i*600+600,j*600+600);
 square(-6e4,to-9,6e4,to+6e4);square(-6e4,from,-2391,to);square(2391,from,6e4,to);
 return {quads,at}
}
const cameraOf=(g,ratio)=>{
 // Narrow pictures show the same width of water from further up.
 const wide=clamp((ratio-.45)/1.2,0,1),x=g.x*.55,far=lerp(1.32,1,wide);
 return look([x,lerp(168,122,wide)*far,g.z-lerp(150,138,wide)*far],[x*1.05,4,g.z+lerp(62,78,wide)],lerp(1.22,1.78,wide))
};
let groundWas={};
function sceneOf(g,{ratio=2,ball='cherry',quiet=false}={}){
 const {stage,rows}=g,world=worldOf(stage),weather=stage.weather,mood=moodOf(world.mood,weather),dark=world.id==='gol'&&weather!=='rain',end=rows.at(-1).z,cam=cameraOf(g,ratio);
 const things=[],marks=new Float32Array(MARKS*4),rings=g.rings.slice(-10),lamps=[],sparks=[],guides=[],t=g.time;let shown=0;
 const seen=z=>z>g.z-150&&z<g.z+760;
 rows.forEach((row,i)=>{
  if(!seen(row.z))return;
  row.stones.forEach((q,k)=>{
   if(q.bank)return;const press=i===g.at&&g.rest>0?g.squash*.9:0,basis=turned((i*7+k*3)%6,q.r,5.4,q.r),at=[q.x,-press,row.z],look=STONES[(i*5+k)%3];
   things.push(['stone',at,basis,'stone'+i+'-'+k,look]);if(q.moss)things.push(['moss',at,basis,'moss'+i+'-'+k,look]);
   if(shown<16)marks.set([q.x,row.z,q.r,0],(2+shown++)*4)
  });
  if(row.item&&!g.taken.includes(i))things.push(['daisy',[row.item.x,5.2+(quiet?0:.8*sin(t*2+i)),row.z],turned(t*.5+i,1.25),'daisy'+i])
 });
 marks.set([10,end-34,world.land==='lake'?5:21,0],0);marks.set([shown,rings.length,0,0],4);
 rings.forEach((q,i)=>marks.set([q.x,q.z,q.age,q.size],(18+i)*4));
 const side=sideThings(rows,stage.seed);things.push(...side.filter(q=>q[1][2]>g.z-190&&q[1][2]<g.z+1500));
 if(dark){
  // Lanterns stand along the crossing. The four nearest give light.
  for(let z=100;z<end;z+=210){const s=(z/210|0)%2?-1:1;if(z>g.z-170&&z<g.z+800){things.push(['lantern',[s*118,0,z],ONE,'lantern'+z,LAMP]);if(lamps.length<8)lamps.push([s*118,70,z,weather==='night'?165:120,...(weather==='night'?[2.5,1.35,.52]:[.9,.46,.16])])}}
  for(let i=0;i<26;i++){const k=i*1.7,x=170*sin(k*3.1+t*.21),z=g.z+60+(i*97%520)+20*sin(t*.4+k),y=16+26*abs(sin(k+t*.33)),b=max(0,sin(t*1.3+k*2.4))**2;if(b>.05)sparks.push(...sparkQuad([x,y-1,z],[x,y+1,z],1,[1.3*b,1.15*b,.35*b],cam.at))}
 }
 // The ball: pressed flat where it lands, stretched while it flies.
 const flying=g.rest<=0&&!g.ending,up=flying?.10*abs(1-2*g.s):0,flat=g.squash*.24*(g.ending==='lost'?0:1),h=1+up-flat,w=1/sqrt(h),surface=g.rows[g.at].stones[0].bank&&!flying&&g.at===g.to?0:5.4;
 // It rises from the height it stood on and comes down on the height it will meet.
 const heightOf=i=>rows[i].stones[0]?.bank?0:5.4,floor=flying?lerp(heightOf(g.at),heightOf(g.to),g.s):surface;
 things.push(['ball',[g.x,floor+BALL*h+g.y,g.z],joined(sized(BALL*w,BALL*h,BALL*w),about([1,0,-(g.aim-g.x)*.01],g.roll)),'ball',lookOf[ball]]);
 // Where it would come down now. The mark never says whether that is a good place.
 if(g.going&&!g.ending&&!g.back){const i=min(rows.length-1,g.rest>0?g.at+(g.long?2:1):g.to);guides.push(['ring',[g.aim,heightOf(i)+.7,rows[i].z],sized(BALL*1.05),g.long?[1,.82,.28,.95]:[1,1,1,.85]])}
 if(g.splash){
  const age=t-g.splash.at,r=dice(g.splash.at*1000|0);
  if(age<1.1)for(let i=0;i<46;i++){const a=r()*6.283,v=30+r()*85,up=120+r()*170,p=k=>[g.splash.x+cos(a)*v*k,up*k-330*k*k,g.splash.z+sin(a)*v*k*.8],q=p(age);if(q[1]>0)sparks.push(...sparkQuad(p(max(0,age-.022)),q,.55+r()*.5,times([1.1,1.25,1.35],.8*(1-age)*(dark?.35:1)),cam.at))}
 }
 if(weather==='rain'&&!quiet)for(let i=0;i<120;i++){const k=(i*.6180339)%1,fall=(t*1.9+k*7.3)%1,x=g.x+((i*73)%420)-210,z=g.z-70+(i*131%560),y=230*(1-fall);sparks.push(...sparkQuad([x+3,y+15,z],[x,y,z],.17,[.34,.40,.48],cam.at))}
 const push=g.rows[min(g.at+1,rows.length-1)].wind;
 // The wind is something to see: leaves blow over the water the way the ball will be pushed.
 if(push&&!quiet)for(let i=0;i<34;i++){const k=(i*.6180339)%1,x=((k*900+t*push*(5+i%4))%520+520)%520-260+g.x,z=g.z+20+(i*89%420),y=10+(i*37%46)+5*sin(t*3+i),d=Math.sign(push)*(7+i%5);sparks.push(...sparkQuad([x-d,y,z],[x+d,y+sin(t*5+i)*1.5,z],.34,times([.75,.80,.62],dark?.3:.8),cam.at))}
 const {quads,at}=groundWas.rows===rows&&groundWas.at===Math.floor(g.z/600)?groundWas:groundOf(rows,g.z);groundWas={rows,quads,at};
 return {key:stage.id,cam,things,grounds:[{land:world.land,quads,key:at}],marks,water:true,mood,time:t,wind:weather==='wind'?1:.4,rain:weather==='rain'?1:0,
  drift:[t*(push||6)*.4+6*sin(t*.5),5*cos(t*.4)],lamps,sparks,guides,focus:{at:[g.x*.6,0,g.z+150],wide:470,high:620},view:420}
}
