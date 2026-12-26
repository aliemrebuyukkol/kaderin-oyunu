// Packs the game once and runs every test, the independent ones side by side.   node test/all.cjs [names…]
const {spawn}=require('child_process'),{execFileSync}=require('child_process'),root=__dirname+'/..';execFileSync('python3',['pack.py'],{cwd:root});
const all=['names','words','stages','purse','plays hand','plays ends','plays faults','screens tr','screens en'],pick=process.argv.slice(2),list=all.filter(t=>!pick.length||pick.includes(t.split(' ')[0]));let bad=0,skipped=0;
const run=t=>new Promise(done=>{
 const [name,...args]=t.split(' '),since=Date.now(),p=spawn('node',['test/'+name+'.cjs',...args],{cwd:root,env:{...process.env,PACKED:'1'}});let out='';p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);
 p.on('close',code=>{const s=((Date.now()-since)/1000).toFixed(0)+' s';if(code===3){skipped++;console.log('SKIP '+t+': '+out.trim())}else if(code){bad++;console.log('FAIL '+t+'\n'+out.slice(0,2500))}else console.log('ok   '+t+' ('+s+'): '+out.trim().split('\n').at(-1));done()})
});
// Pages that draw share one graphics chip: the ones that measure time in real seconds come first and alone.
(async()=>{
 const live=list.filter(t=>/hand|faults/.test(t));await Promise.all(list.filter(t=>!/plays|screens/.test(t)).map(run));for(const t of live)await run(t);await Promise.all(list.filter(t=>/ends|screens/.test(t)).map(run));
 console.log(bad?bad+' failed':'all passed'+(skipped?', '+skipped+' NOT RUN':''));process.exit(bad?1:0)
})();
