// Every stage without a picture: it can be finished with all stars, it cannot be finished by doing nothing, it plays
// the same at every frame rate, and stages differ in how they are played and not only in how they look.
const vm=require('vm'),{source}=require('./source.cjs');
vm.runInNewContext(source('math','rules','stages','hop')+`
const fail=[],ok=(yes,text)=>{if(!yes)fail.push(text)},run=(g,play,fps=120)=>{
 // The way the page does it: frames of any length, steps of one.
 g.going=true;let debt=0,n=0;while(!g.ending&&n++<2e5){debt+=1/fps;while(debt>=TICK){play?.(g);tick(g,TICK);debt-=TICK}}return g};
const table=[];
stages.forEach((s,i)=>{
 const rows=layStage(s),best=run(newRun(s),autoPlay);
 ok(best.ending==='won'&&starsOf(best)===7,s.id+': the faultless player gets '+best.ending+' '+starsOf(best));
 ok(run(newRun(s)).ending==='lost',s.id+': doing nothing finishes it');
 ok(JSON.stringify(layStage(s))===JSON.stringify(rows),s.id+': laid differently the second time');
 const ends=[30,60,120].map(f=>{const g=run(newRun(s),autoPlay,f);return [g.ending,g.steps,g.items,g.exact,g.x.toFixed(6)].join()});ok(new Set(ends).size===1,s.id+': differs with the frame rate: '+ends.join(' | '));
 rows.forEach((row,k)=>{
  if(!k||k===rows.length-1)return;const last=rows[k-1].stones.length?rows[k-1]:rows[k-2];
  ok(row.stones.length||rows[k-1].stones.length,s.id+': two missing rows at '+k);
  for(const p of spots(last))if(row.stones.length)ok(spots(row).some(q=>abs(q.x-p.x)<=REACH),s.id+': no way on from row '+(k-1));
  row.stones.forEach((a,m)=>row.stones.slice(m+1).forEach(b=>ok(abs(a.x-b.x)>a.r+b.r,s.id+': stones overlap in row '+k)));
  // Where something has to be chosen, the wrong one must be within reach too.
  if(RULES[row.rule].choice)ok(row.stones.some(q=>!q.ok&&spots(last).some(p=>abs(q.x-p.x)<=REACH+q.r)),s.id+': nothing to choose in row '+k)
 });
 if(s.rules.includes('gap'))ok(rows.slice(1,-1).filter(q=>!q.stones.length).length>=2,s.id+': hardly any row is missing');
 const same=stages[i-1],fam=q=>RULES[q.rules[0]].family;
 if(same)ok([same.rules+'',same.weather,same.goal]+''!==[s.rules+'',s.weather,s.goal]+'',s.id+': the same recipe as the stage before');
 if(i>1)ok(!(fam(s)===fam(stages[i-1])&&fam(s)===fam(stages[i-2])),s.id+': the third stage of one kind running');
 const rate={};for(const kind of Object.keys(PEOPLE)){const roll=dice(1000+i);let won=0;for(let k=0;k<150;k++)won+=run(newRun(s),person(kind,roll)).ending==='won';rate[kind]=Math.round(won/1.5)}
 ok(rate.new<=rate.fair+4&&rate.fair<=rate.good+4,s.id+': the bots are out of order');ok(rate.new>=20,s.id+': '+rate.new+' % of the beginners finish');
 table.push(s.id.padEnd(8)+fam(s)+'  '+String(best.time.toFixed(0)).padStart(3)+' s   new '+rate.new+' %, fair '+rate.fair+' %, good '+rate.good+' %')
});
for(const w of worlds){const list=stagesIn(w.id);ok(new Set(list.flatMap(s=>s.rules.map(r=>RULES[r].family))).size>=3,w.id+': fewer than three kinds of play');ok(list.at(-1).rows>=1.5*list[0].rows,w.id+': its last stage is no finale');ok(w.need<=stages.slice(0,stages.indexOf(list[0])).length*3/2,w.id+': asks for more than half of the stars before it')}
// Where one has to choose, the right stone must not always be the inner or the outer one.
for(const s of stages.filter(s=>s.rules.length===1&&RULES[s.rules[0]].choice)){let outer=0,all=0;for(let seed=1;seed<400;seed++)for(const row of layStage({...s,seed}).slice(1,-1)){const good=spots(row)[0],bad=row.stones.find(q=>!q.ok);all++;outer+=abs(good.x)>abs(bad.x)}const share=outer/all;ok(share>.28&&share<.72,s.id+': the right stone lies outside in '+share.toFixed(2)+' of the rows')}
for(const id in RULES)ok(stages.some(s=>s.rules.includes(id)),'no stage uses '+id);
// A forgiven mistake costs the life, brings the ball back, and the crossing goes on.
{const g=newRun(stages[0]);g.lives=1;let saved=0;g.going=true;for(let n=0;n<1e5&&!g.ending;n++){if(saved)autoPlay(g);tick(g,TICK,k=>saved+=k==='saved')}ok(saved===1&&g.ending==='won','forgiveness: '+saved+' '+g.ending)}
console.log(table.join('\\n'));if(fail.length)console.log('FAILED\\n '+fail.join('\\n '));else console.log('all '+stages.length+' stages hold (the rates are bots, not people)');
process.exitCode=fail.length?1:0`,{console,process});
