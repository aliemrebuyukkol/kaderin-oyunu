// One crossing, without any picture or sound: state, one small step in time, and two players made of numbers.
// The ball hops on by itself. The player decides where it comes down, and whether it leaps over a missing row.
const REST=.10,BALL=8.5,TICK=1/120,HAND=300;
function newRun(stage){
 return {stage,rows:layStage(stage),at:0,to:0,x:0,y:0,z:0,aim:0,s:0,rest:.25,lift:26,long:false,wind:0,going:false,ending:null,fault:null,
  steps:0,exact:0,items:0,taken:[],lives:0,back:false,roll:0,squash:0,time:0,after:0,rings:[],splash:null}
}
const steer=(g,by)=>{if(!g.ending)g.aim=clamp(g.aim+by,-SIDE-40,SIDE+40)};
// A leap can be asked for until the ball is half way.
function leap(g){if(g.ending||g.long||g.back||g.to>=g.rows.length-1||g.rest<=0&&g.s>.52)return false;g.long=true;if(g.rest<=0)g.to=g.at+2;return true}
const needExact=g=>Math.ceil((g.rows.filter(q=>q.stones.length).length-2)*.6);
// dt seconds further. report(what) passes a moment on to sound and touch.
function tick(g,dt,report=()=>{}){
 g.time+=dt;g.squash*=Math.exp(-dt*11);
 g.rings=g.rings.filter(q=>(q.age+=dt)<1.6);
 if(g.ending){g.after+=dt;if(g.ending==='lost'){g.y=max(-26,g.y-dt*(40+g.after*160));g.z+=dt*18*max(0,1-g.after*2)}return}
 if(!g.going)return;
 if(g.rest>0){
  g.rest-=dt;if(g.rest>0)return;
  g.to=g.back?g.home:min(g.rows.length-1,g.at+(g.long?2:1));g.s=0;g.wind=g.back?0:g.rows[min(g.at+1,g.rows.length-1)].wind;report('hop')
 }
 // The way is not planned ahead: what is left of it is shared out over what is left of the time, so a leap that is
 // asked for in the air simply stretches the rest.
 const far=g.long,T=g.stage.pace*(far?1.36:1),ds=min(1-g.s,dt/T),goal=g.rows[g.to].z;
 if(!g.back)g.aim=clamp(g.aim+g.wind*dt,-SIDE-40,SIDE+40);
 g.x+=clamp(g.aim-g.x,-HAND*dt,HAND*dt);
 g.z+=(goal-g.z)*(ds/max(1-g.s,1e-6));g.s+=ds;g.lift+=((far?52:27)-g.lift)*min(1,dt*9);
 g.y=4*g.lift*g.s*(1-g.s);g.roll+=dt*(far?7:6);
 if(g.s>=1-1e-9)land(g,report)
}
function land(g,report){
 const row=g.rows[g.to],safe=g.at;g.y=0;g.rest=REST;g.squash=1;g.long=false;g.lift=26;g.rings.push({x:g.x,z:g.z,age:0,size:.35});
 if(g.back){g.back=false;g.at=g.to;report('step');return}
 const {stone:on,fault}=judge(row,g.x);
 if(fault){
  g.rings.push({x:g.x,z:g.z,age:0,size:1});g.splash={x:g.x,z:g.z,at:g.time};
  if(g.lives>0){g.lives--;g.back=true;g.home=safe;g.aim=g.rows[safe].stones[0].bank?0:spots(g.rows[safe])[0].x;g.rest=.02;report('saved');return}
  g.fault=fault;g.ending='lost';report('lost');return
 }
 g.at=g.to;g.steps++;
 if(!on.bank&&abs(g.x-on.x)<=on.r*.5)g.exact++;
 if(row.item&&!g.taken.includes(g.at)&&abs(g.x-row.item.x)<=11){g.taken.push(g.at);g.items++;report('item')}
 if(g.at===g.rows.length-1){g.ending='won';report('won')}else report('step')
}
// Three skills, three stars, kept as bits: the far bank, all daisies, and enough landings near the middle.
const starsOf=g=>g.ending!=='won'?0:1|(g.items>=g.stage.goal?2:0)|(g.exact>=needExact(g)?4:0);
const starCount=mask=>(mask&1)+(mask>>1&1)+(mask>>2&1);
// Where a good player wants to come down next, read from the same list as the judge.
function wish(g){
 let n=g.at+1;const missing=!spots(g.rows[n]).length;if(missing)n++;
 const row=g.rows[n],good=spots(row).sort((a,b)=>abs(a.x-g.x)-abs(b.x-g.x))[0];
 return {missing,row,good,x:good.bank?clamp(g.x,-40,40):row.item?lerp(good.x,row.item.x,.62):good.x}
}
// The faultless player proves that a stage can be finished with all three stars.
function autoPlay(g,dt=TICK){
 if(g.back||g.ending)return;const w=wish(g);if(w.missing)leap(g);steer(g,clamp(w.x-g.aim,-220*dt,220*dt))
}
// A player with a delay, a shaking hand and a limit to its speed. Good for comparing stages with each other; it is
// no real person, and it does not get tired, frightened or distracted.
const PEOPLE={new:{delay:.34,miss:8.5,hand:120,asleep:.10},fair:{delay:.26,miss:6,hand:160,asleep:.04},good:{delay:.19,miss:3.6,hand:210,asleep:.01}};
function person(kind,roll){
 const k=PEOPLE[kind],bell=()=>sqrt(-2*Math.log(1-roll()))*cos(2*PI*roll());let seen=-1,since=0,goal=null,sleeps=false;
 return (g,dt=TICK)=>{
  if(g.back||g.ending)return;
  if(seen!==g.steps){seen=g.steps;since=0;goal=null;sleeps=roll()<k.asleep}
  since+=dt;if(since<k.delay)return;
  const w=wish(g);if(w.missing&&!sleeps)leap(g);
  // It keeps as far from the edge as its hand shakes.
  goal??=w.good.bank?0:w.good.x+clamp(w.x-w.good.x,-max(0,w.good.r-k.miss*1.5),max(0,w.good.r-k.miss*1.5))+bell()*k.miss;
  steer(g,clamp(goal-g.aim,-k.hand*dt,k.hand*dt))
 }
}
