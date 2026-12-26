// How long a picture takes on this computer. Run it alone, and compare with a run before your change: the numbers
// say nothing about a phone, and little about a computer that is busy.
//   node test/speed.cjs [stage ids…]      without this: SPEED_WITHOUT=things|water node test/speed.cjs
const {phones,start,open,pack}=require('./browser.cjs'),pick=process.argv.slice(2),without=process.env.SPEED_WITHOUT||'';pack();
(async()=>{
 const b=await start(),p=await open(b,phones.wide,{deviceScaleFactor:2});
 const out=await p.evaluate(async([pick,without])=>{
  turn=()=>{};if(without){const old=sceneOf;sceneOf=(...a)=>{const s=old(...a);return {...s,...(without==='things'?{things:[]}:{water:false})}}}
  const gl=canvas.getContext('webgl2'),dot=new Uint8Array(4),wait=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,dot),list=[];
  for(const s of stages.filter(s=>!pick.length||pick.includes(s.id))){
   const step=()=>{autoPlay(g);tick(g,TICK);autoPlay(g);tick(g,TICK);if(g.ending){startStage(s);g.going=true}picture()},rounds=[];startStage(s);g.going=true;for(let i=0;i<20;i++)step();wait();
   // Forty pictures and one wait for the chip at the end: a wait after each would be measured too.
   for(let r=0;r<3;r++){const t=performance.now();for(let i=0;i<40;i++)step();wait();rounds.push((performance.now()-t)/40)}
   list.push(s.id.padEnd(9)+min(...rounds).toFixed(1)+' ms')
  }
  return canvas.width+' x '+canvas.height+(without?', without '+without:'')+'\n'+list.join('\n')
 },[pick,without]);
 console.log(out);await b.close()
})().catch(e=>{console.log('FAILED '+e.message);process.exit(1)});
