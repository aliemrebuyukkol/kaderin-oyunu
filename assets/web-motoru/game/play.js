// The loop: input, time, pictures, and what is open right now.
const canvas=$('scene'),prefs={sound:true,nature:true,vibrate:true,quiet:matchMedia('(prefers-reduced-motion: reduce)').matches,ball:'cherry',...read('choices')};
let scores=read('stars'),g,draw,homeMode=true,paused=false,ready=false,drag=null,keys=0,shownEnd=0,paid=0,W,H,oldTime=0,debt=0,calm=0,said='';
const TOUCH={step:'step',saved:'warning',lost:'warning',won:'success',item:'soft'};
function feedback(kind){
 if(homeMode)return;playSound(kind,g);
 if(prefs.vibrate&&TOUCH[kind])try{const native=window.webkit?.messageHandlers?.touch;if(native)native.postMessage(TOUCH[kind]);else navigator.vibrate?.(kind==='step'?9:kind==='lost'?[35,35,35]:20)}catch{}
}
function resize(){
 W=innerWidth;H=innerHeight;
 // A picture never has more than 1.6 million dots, however sharp the screen is: beyond that nobody sees a difference
 // and the phone only gets warm.
 const scale=min(devicePixelRatio||1,2,sqrt(1600000/(W*H)));canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);calm=10
}
// --- input ---
const field=$('field'),blocked=()=>!ready||homeMode||paused||!!g.ending;
// One centimetre of water under the finger is a little more than one centimetre for the ball.
const reachOf=()=>{const cam=cameraOf(g,W/H),[,,far]=onScreen(cam,[g.x,0,g.z+ROW],W/H);return 2*far*(W/H)/cam.zoom/W*1.25};
function begin(){if(!g.going){g.going=true;$('hint').hidden=true}}
field.onpointerdown=e=>{
 if(drag||e.button!==0||blocked())return;e.preventDefault();field.setPointerCapture(e.pointerId);audioStart();
 drag={id:e.pointerId,x:e.clientX,from:e.clientX,since:performance.now(),first:!g.going};begin()
};
field.onpointermove=e=>{if(drag?.id===e.pointerId&&!blocked()){steer(g,(e.clientX-drag.x)*reachOf());drag.x=e.clientX}};
field.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;const tap=performance.now()-drag.since<230&&abs(e.clientX-drag.from)<9&&!drag.first;drag=null;if(tap&&!blocked())leap(g)
};
field.onpointercancel=field.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
// A switch or a screen reader has no pointer: it starts the game or leaps.
field.onclick=e=>{if(!e.detail&&!blocked()){audioStart();if(g.going)leap(g);else begin()}};
document.addEventListener('keydown',e=>{
 document.documentElement.classList.add('keys');if(menu.open||homeMode||e.metaKey||e.ctrlKey||e.altKey)return;
 // Without preventDefault the same key press would go on to the sheet it has just opened, and close it.
 if(e.key==='Escape'){e.preventDefault();pause();return}if(blocked())return;
 if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();if(e.repeat)return;audioStart();if(g.going)leap(g);else begin()}
 else if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();audioStart();begin();keys=e.code==='ArrowLeft'?-1:1}
});
document.addEventListener('keyup',e=>{if(e.code===(keys<0?'ArrowLeft':'ArrowRight'))keys=0});
document.addEventListener('pointerdown',()=>document.documentElement.classList.remove('keys'),{capture:true,passive:true});
document.addEventListener('pointerup',audioStart);
// iOS shows a pressed button only on pages that listen for touches.
document.addEventListener('touchstart',()=>{},{passive:true});document.oncontextmenu=e=>e.preventDefault();
// --- what is open ---
function demo(){const s=stages[(demo.next=(demo.next??-1)+1)%stages.length],run=newRun(allStars()<worldOf(s).need?stages[0]:s);run.going=true;run.show=true;return run}
function showHome(){$('purse').innerHTML=pebble+'<span>'+digits(coins())+'</span>';$('purse').ariaLabel=say('coinsHave',digits(coins()));$('go').textContent=say('play')}
function goHome(){if(menu.open)menu.close();homeMode=true;paused=false;$('play').hidden=true;$('home').hidden=false;g=demo();showHome()}
function startStage(stage){
 if(menu.open)menu.close();homeMode=false;$('home').hidden=true;$('play').hidden=false;g=newRun(stage);shownEnd=0;said='';keys=0;drag=null;
 // The first stage of a world forgives one mistake until it has been finished once.
 if(stagesIn(stage.world)[0]===stage&&!(maskOf(stage)&1))g.lives=1;
 $('hint').textContent=say('how');$('hint').hidden=false;resume()
}
function resume(){if(menu.open)menu.close();paused=false;oldTime=performance.now();debt=0;calm=10;audioStart()}
function pause(){if(homeMode||paused||g.ending||!ready)return;paused=true;keys=0;drag=null;pauseSheet(g)}
function pickBall(id){if(hasBall(id)){prefs.ball=id;write('choices',prefs);calm=10}}
// The purse and the stars are written before the sheet opens, and only once for each crossing.
function finish(){
 paused=true;const won=g.ending==='won',old=maskOf(g.stage),mask=starsOf(g);paid=0;
 if(won&&!g.kept){g.kept=true;paid=reward(old,mask);scores={...scores,[g.stage.id]:{mask:old|mask}};write('stars',scores);purse.tell?.()}
 ending(g,won,paid)
}
menu.oncancel=e=>{e.preventDefault();if(homeMode)menu.close();else if(g.ending)goHome();else resume()};
// A tap beside a sheet puts it away, but only where nothing is lost.
menu.onclick=e=>{if(e.target===menu&&homeMode)menu.close()};
$('pause').onclick=pause;$('go').onclick=()=>brief(nextStage());$('list').onclick=stageList;$('gear').onclick=settings;$('store').onclick=$('purse').onclick=()=>{shop.note='';openShop();void stockUp(()=>menu.open&&$('heading').textContent===say('shop')&&openShop())};
document.addEventListener('visibilitychange',()=>{if(document.hidden){ambience(false);pause()}});
window.addEventListener('resize',resize);
// --- pictures ---
function hud(){
 $('track').firstElementChild.style.width=100*clamp(g.z/g.rows.at(-1).z,0,1)+'%';const state=g.items+'/'+g.stage.goal;
 if($('daisies').dataset.state!==state){$('daisies').dataset.state=state;$('daisies').innerHTML=Array.from({length:g.stage.goal},(_,i)=>flower(i<g.items)).join('')}
 const text=say('step',g.at,g.rows.length-1);if(text!==said)$('live').textContent=said=text
}
const picture=(options={})=>draw(sceneOf(g,{ratio:canvas.width/canvas.height,ball:prefs.ball,quiet:prefs.quiet}),{quiet:prefs.quiet,...options});
// One picture that goes wrong must never stop the game. The next one is ordered before this one is made, and after
// three in a row the game stands still behind a sheet the player can leave. The fault is kept, not hidden.
const falls={row:0,all:0,last:''};
function stumble(e){
 falls.all++;falls.row++;falls.last=String(e?.message||e).slice(0,160);console.error(e);if(homeMode||falls.row<3||menu.open)return;
 try{if(g.ending)finish();else pause()}catch(e){console.error(e)}
 if(!menu.open||!$('actions').children.length)goHome()
}
function loop(stamp){requestAnimationFrame(loop);try{turn(stamp);falls.row=0}catch(e){stumble(e)}}
function turn(stamp){
 const elapsed=clamp((stamp-oldTime)/1000,0,.1);oldTime=stamp;if(document.hidden)return;
 ambience(prefs.nature&&!(paused&&!g.ending)&&!window.__otherMusic);
 if(homeMode&&prefs.quiet){if(calm>0){calm--;picture()}return}
 if(paused){if(calm>0){calm--;picture()}return}
 debt+=elapsed;
 while(debt>=TICK){if(g.show)autoPlay(g);else if(keys)steer(g,keys*150*TICK);tick(g,TICK,feedback);debt-=TICK}
 if(homeMode&&g.ending&&g.after>1.6)g=demo();
 picture();if(!homeMode){hud();if(g.ending&&g.after>(g.ending==='won'?.75:.62)){calm=10;finish()}}
}
function fillWords(){
 document.documentElement.lang=LANGS[LANG];document.title=say('title');
 for(const e of document.querySelectorAll('[data-say]'))e.textContent=say(e.dataset.say);
 for(const e of document.querySelectorAll('[data-label]'))e.ariaLabel=say(e.dataset.label);
 if(ready)showHome()
}
const makeRenderer=()=>{draw=renderer(canvas,{meshes:{},later:THINGS,lands})};
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause()});
canvas.addEventListener('webglcontextrestored',()=>{makeRenderer();calm=10});
async function boot(){
 const known=LANGS.indexOf(prefs.lang);if(known>=0)LANG=known;fillWords();
 try{
  if(shop.native){
   window.purseChanged=state=>{joinPurse(state,scores)&&write('stars',scores);if(homeMode&&ready)showHome();if(menu.open&&$('heading').textContent===say('shop'))openShop()};
   purse.tell=()=>void askApp('keep',{me:purse.me,mine:purse.mine,stars:scores});
   // A silent app holds nothing up; however late its answer comes, it is taken.
   await Promise.race([askApp('purse').then(s=>s&&!s.error&&window.purseChanged(s)),new Promise(r=>setTimeout(r,900))])
  }
  if(!hasBall(prefs.ball))prefs.ball='cherry';
  resize();makeRenderer();g=demo();picture();loadSounds();ready=true;oldTime=performance.now();requestAnimationFrame(loop);
  // The first pictures are the slowest. The page opens once they are through, so that no tap falls into a frozen one.
  for(let n=0;n<3;n++)await new Promise(requestAnimationFrame);
  goHome();$('loading').hidden=true;if(window.webkit?.messageHandlers?.touch)audioStart()
 }catch(e){console.error(e);$('loading').textContent=say('noPicture')}
}
