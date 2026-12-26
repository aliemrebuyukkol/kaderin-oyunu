// The game itself in a browser. hand: a real pointer loses, tries again, crosses and gets paid.
// ends: every stage to its last picture with real drawing, as a player sees it. faults: a picture that fails must not
// stop the game.                      node test/plays.cjs hand|ends|faults
const {phones,start,open,pack}=require('./browser.cjs'),what=process.argv[2]||'hand';if(!process.env.PACKED)pack();
(async()=>{
 const b=await start(),p=await open(b,phones.wide,{deviceScaleFactor:what==='ends'?1:2}),bad=[],ok=(yes,text)=>{if(!yes)bad.push(text)};let note='';
 const state=()=>p.evaluate(()=>({at:g.at,ending:g.ending,open:menu.open,title:$('heading').textContent,coins:coins(),mask:maskOf(stages[0])}));
 if(what==='hand'){
  await p.click('#go');ok((await state()).open,'the card of the stage does not open');await p.click('#actions .main');
  // First crossing: touched once and left alone. The first mistake is forgiven, the second ends it.
  await p.mouse.move(420,250);await p.mouse.down();await p.mouse.up();
  await p.waitForFunction(()=>menu.open,null,{timeout:12000});let s=await state();ok(s.ending==='lost'&&s.coins===0,'left alone it should be lost: '+JSON.stringify(s));await p.waitForTimeout(150);
  await p.click('#actions .main');ok(!(await state()).open,'no second try');
  // Second crossing: the pointer follows the stones, with nothing but what the page can feel.
  let x=420;await p.mouse.move(x,250);await p.mouse.down();
  for(let n=0;n<900;n++){
   const move=await p.evaluate(()=>{if(menu.open)return null;if(g.ending||g.back)return 0;const w=wish(g);return clamp((w.x-g.aim)/reachOf(),-26,26)});if(move===null)break;
   x+=move;await p.mouse.move(x,250);await p.waitForTimeout(16)
  }
  await p.mouse.up();s=await state();ok(s.ending==='won'&&(s.mask&1)===1&&s.coins>=20,'crossed by hand: '+JSON.stringify(s));
  const paid=s.coins;await p.reload();await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&document.getElementById('loading').hidden);s=await state();ok(s.coins===paid&&s.mask&1,'forgotten after opening the page again');
  // A tap leaps, a drag does not, and a pause stops the time.
  await p.evaluate(()=>{scores={'dere-1':{mask:7}};startStage(stageOf('dere-2'))});await p.mouse.move(400,200);await p.mouse.down();await p.mouse.up();
  await p.waitForFunction(()=>g.at===0&&g.s>.05&&g.s<.3);await p.mouse.down();await p.mouse.up();ok(await p.evaluate(()=>g.long&&g.to===2),'a tap does not leap');
  await p.keyboard.press('Escape');const [t1,t2]=[await p.evaluate(()=>g.time),(await p.waitForTimeout(300),await p.evaluate(()=>g.time))];ok(t1===t2,'the pause does not stop the time');
  await p.click('#actions .main');await p.waitForTimeout(120);ok(await p.evaluate(()=>!paused&&g.time>0),'the pause does not end');note='lost, tried again, crossed, paid '+paid
 }else if(what==='ends'){
  const out=await p.evaluate(async()=>{
   const real=turn;turn=()=>{};const list=[];let stamp=1e6;scores=Object.fromEntries(stages.map(s=>[s.id,{mask:7}]));
   for(const s of stages)for(const won of [true,false]){
    startStage(s);g.going=true;g.show=won;oldTime=stamp;let n=0;while(!menu.open&&n++<1500){real(stamp+=80);if(n%40===0)await new Promise(requestAnimationFrame)}
    list.push([s.id,won,g.ending,menu.open,$('actions').children.length,n]);
   }
   turn=real;return {list,falls,unset:draw.unset().filter(x=>!x.startsWith('decal')),lost:draw.lost()}
  });
  for(const [id,won,ending,opened,buttons,n] of out.list)ok(ending===(won?'won':'lost')&&opened&&buttons>1,id+' '+won+': '+ending+' '+opened+' '+buttons);
  ok(!out.falls.all,'pictures failed: '+out.falls.last);ok(!out.unset.length,'shader values nobody sets: '+out.unset.join(', '));ok(!out.lost,'the graphics chip gave up');
  note=out.list.length+' crossings, '+out.list.reduce((n,l)=>n+l[5],0)+' pictures'
 }else{
  // One bad picture is passed over; when they all fail the player gets a sheet with a way out.
  await p.evaluate(()=>{startStage(stages[0]);g.going=true;g.show=true;const old=draw;let n=0;window.old=old;draw=Object.assign((...a)=>{if(n++===5)throw Error('one bad picture');return old(...a)},old)});await p.waitForTimeout(700);
  let s=await p.evaluate(()=>({open:menu.open,falls,going:g.time>.3}));ok(s.falls.all===1&&!s.open&&s.going,'one bad picture: '+JSON.stringify(s));
  await p.evaluate(()=>{draw=Object.assign(()=>{throw Error('no picture at all')},old)});await p.waitForTimeout(500);s=await p.evaluate(()=>({open:menu.open,n:$('actions').children.length,paused}));ok(s.open&&s.n>1,'all pictures bad: '+JSON.stringify(s));
  await p.evaluate(()=>{draw=old;resume()});await p.waitForTimeout(300);ok(await p.evaluate(()=>falls.row===0&&!menu.open),'does not go on afterwards');
  // The chip may take everything back at any time, for instance when a phone runs out of memory.
  await p.evaluate(()=>{window.ext=canvas.getContext('webgl2').getExtension('WEBGL_lose_context');ext.loseContext()});await p.waitForTimeout(300);ok(await p.evaluate(()=>menu.open),'losing the chip does not pause');
  await p.evaluate(()=>ext.restoreContext());await p.waitForTimeout(900);await p.evaluate(()=>resume());await p.waitForTimeout(400);ok(await p.evaluate(()=>!draw.lost()&&!menu.open&&falls.row===0),'no picture after the chip came back');
  p.errors=p.errors.filter(e=>!/bad picture|no picture at all|CONTEXT_LOST/i.test(e));note='bad pictures and a lost chip'
 }
 ok(!p.errors.length,'errors: '+p.errors.slice(0,3).join(' | '));console.log(bad.length?'FAILED\n '+bad.join('\n '):'played: '+note);await b.close();process.exit(bad.length?1:0)
})().catch(e=>{console.log('FAILED '+e.message);process.exit(1)});
