// What is written by hand: the name of a stage, its rules, goal, weather, length and pace. Where the stones lie
// comes from dice with a fixed seed, so every player and every test meets the same stage.
// need: stars that open the world. r: size of the stones in cm, pace: seconds for one hop.
const worlds=[
 {id:'dere',name:['Dere','The Brook'],land:'brook',mood:'meadow',need:0},
 {id:'gol',name:['Akşam Gölü','Evening Lake'],land:'lake',mood:'sunset',need:6}
];
const stages=[
 {id:'dere-1',name:['İlk taşlar','First stones'],rules:['narrow'],goal:3,rows:12,pace:.98,r:23,seed:11},
 {id:'dere-2',name:['Eksik taş','The missing stone'],rules:['gap'],goal:3,rows:14,pace:.95,r:22,seed:23},
 {id:'dere-3',name:['Yosun tuzağı','Moss trap'],rules:['moss'],goal:4,rows:16,pace:.98,r:20,seed:37},
 {id:'dere-4',name:['Rüzgârlı geçit','Windy crossing'],rules:['wind','gap'],goal:5,rows:20,pace:.92,r:20,seed:41,weather:'wind'},
 {id:'gol-1',name:['Gün batımı','Sundown'],rules:['moss','gap'],goal:4,rows:16,pace:.94,r:20,seed:53},
 {id:'gol-2',name:['Sağanak','Cloudburst'],rules:['wind'],goal:4,rows:18,pace:.90,r:19,seed:67,weather:'rain'},
 {id:'gol-3',name:['Fener ışığı','By lantern light'],rules:['narrow','gap'],goal:4,rows:18,pace:.92,r:20,seed:71,weather:'night'},
 {id:'gol-4',name:['Karşı kıyı','The far shore'],rules:['moss','wind','gap'],goal:6,rows:26,pace:.90,r:19,seed:83}
].map(s=>({...s,world:s.id.split('-')[0]}));
const stageOf=id=>stages.find(s=>s.id===id),worldOf=s=>worlds.find(w=>w.id===s.world),stagesIn=id=>stages.filter(s=>s.world===id);
// ROW: from one row to the next, REACH: how far to the side a hop can be asked to go, SIDE: half of the crossing.
const ROW=64,REACH=56,SIDE=74;
// Every place a player may stand on has to lead on, not only the best one. Two missing rows never follow each other.
const leads=(from,to)=>!to.stones.length||spots(from).every(p=>spots(to).some(q=>abs(p.x-q.x)<=REACH));
const tempts=(from,to)=>!RULES[to.rule].choice||to.stones.some(q=>!q.ok&&spots(from).some(p=>abs(p.x-q.x)<=REACH+q.r));
function layStage(s){
 const roll=dice(s.seed),n=s.rows,rows=[{stones:[stone(0,60,{bank:true})],wind:0}];
 for(let i=1;i<n;i++){
  const last=rows.at(-1).stones.length?rows.at(-1):rows.at(-2);let row;
  for(let tries=0;tries<60;tries++){
   const from=spots(last)[0].x,x=clamp(from+(roll()<.5?-1:1)*(16+roll()*(REACH-20)),-SIDE,SIDE),rule=s.rules[Math.floor(roll()*s.rules.length)];
   row={wind:0,rule,...RULES[rule].lay({x,r:s.r,i,n,roll,rows,s})};
   if(row.stones.every(q=>abs(q.x)<SIDE+46)&&leads(last,row)&&tempts(last,row))break;row=null
  }
  if(!row)throw Error(s.id+': row '+i+' cannot be laid');
  rows.push(row)
 }
 rows.push({stones:[stone(0,400,{bank:true})],wind:0});
 // Daisies lie a little beside the middle: whoever wants them has to aim for them.
 const free=rows.map((q,i)=>i).filter(i=>i>1&&i<n&&spots(rows[i]).length);
 for(let k=0;k<s.goal;k++){
  const i=free[Math.floor((k+.5)*free.length/s.goal)],q=spots(rows[i])[0];rows[i].item={x:q.x+(roll()<.5?-1:1)*q.r*.42}
 }
 return rows.map((q,i)=>({...q,z:i*ROW}))
}
