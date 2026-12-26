// The paper sheets: one way to fill them, and every sheet of the game. Paper explains, buttons act, and the first
// button is the one most people want next.
const $=id=>document.getElementById(id),menu=$('menu');
const star=on=>'<svg class="star'+(on?' on':'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
const flower=on=>'<svg class="'+(on?'on':'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+Array.from({length:8},(_,i)=>{const a=PI*i/4,x=12+7*cos(a),y=12+7*sin(a);return 'M'+(x-3.6).toFixed(1)+' '+y.toFixed(1)+'a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0-7.2 0'}).join('')+'"/><circle cx="12" cy="12" r="4"/></svg>';
const pebble='<svg class="pebble" viewBox="0 0 24 20" aria-hidden="true"><path d="M2 12C2 5 8 1.5 14 2.5s8.5 5 8 9.5-5 6.5-11 6.5S2 17 2 12z" fill="#8c9aa0"/><path d="M6 9c1.5-3 5-4.2 8-3.6" fill="none" stroke="#dfe6e6" stroke-width="2.2" stroke-linecap="round"/></svg>';
const el=(tag,kind='',html='')=>{const e=document.createElement(tag);if(kind)e.className=kind;e.innerHTML=html;return e};
function sheet(tag,title,note=''){
 $('eyebrow').textContent=tag;$('eyebrow').hidden=!tag;$('heading').textContent=title;$('summary').textContent=note;$('summary').hidden=!note;$('body').replaceChildren();$('actions').replaceChildren()
}
function openSheet(keep){if(!menu.open)menu.showModal();if(!keep)menu.scrollTop=0}
function action(title,fn){const b=el('button','big'+($('actions').children.length?'':' main'));b.textContent=title;b.onclick=fn;$('actions').append(b);return b}
function goalsOf(stage,mask,g){
 const need=needExact(newRun(stage)),lines=[[1,say('star1'),g?min(g.at,g.rows.length-1)+' / '+(g.rows.length-1):''],[2,say('star2',stage.goal),g?g.items+' / '+stage.goal:''],[4,say('star3',need),g?min(g.exact,need)+' / '+need:'']];
 const list=el('ul','goals');list.innerHTML=lines.map(([bit,text,sum])=>'<li>'+star(mask&bit)+'<span>'+text+'</span><small>'+sum+'</small></li>').join('');return list
}
// --- what is open ---
const maskOf=s=>scores[s.id]?.mask||0,allStars=()=>stages.reduce((n,s)=>n+starCount(maskOf(s)),0);
// Three stages ahead stay open in every world, so that one hard stage never closes the way.
function openStage(s){
 if(allStars()<worldOf(s).need&&!maskOf(s))return false;const list=stagesIn(s.world);let missing=0;
 for(const q of list){if(q===s)return missing<3;if(!(maskOf(q)&1))missing++}
}
const nextStage=()=>stages.find(s=>openStage(s)&&!(maskOf(s)&1))||stages.find(s=>openStage(s)&&maskOf(s)<7)||stages[0];
// --- the sheets ---
function brief(stage){
 const rule=RULES[stage.rules[0]],known=stages.slice(0,stages.indexOf(stage)).some(s=>s.rules.includes(stage.rules[0]));draw.prepare(worldOf(stage).land);
 sheet(tr(worldOf(stage).name)+(known?'':' · '+say('newRule')+': '+tr(rule.name)),tr(stage.name),stage.rules.map(r=>tr(RULES[r].say)).join('\n'));
 $('body').append(goalsOf(stage,maskOf(stage)));action(say('start'),()=>startStage(stage));action(say('back'),()=>menu.close());openSheet()
}
function stageList(){
 sheet('',say('stages'));
 for(const w of worlds){
  const box=el('div','tiles'),closed=allStars()<w.need;$('body').append(el('h3','',tr(w.name)+(closed?' · '+say('needStars',w.need):'')),box);
  for(const s of stagesIn(w.id)){const b=el('button','tile','<b>'+tr(s.name)+'</b><small>'+tr(RULES[s.rules[0]].name)+'</small><span>'+[1,2,4].map(k=>star(maskOf(s)&k)).join('')+'</span>');b.disabled=!openStage(s);b.onclick=()=>brief(s);box.append(b)}
 }
 action(say('ok'),()=>menu.close());openSheet()
}
function ending(g,won,paid){
 const {stage}=g,mask=starsOf(g),left=g.rows.length-1-g.at;
 if(won){
  sheet(tr(stage.name),say('won'),'');$('body').append(goalsOf(stage,mask,g),el('p','note','+'+digits(paid)+' '+say('coins')));
  const next=nextStage();if(next!==stage)action(say('next'),()=>{goHome();brief(next)});action(say('replay'),()=>startStage(stage))
 }else{
  sheet(tr(stage.name)+' · '+say('step',g.at,g.rows.length-1),say('lost'),tr(FAULTS[g.fault])+(left<=3?'\n'+say('left',left):''));action(say('again'),()=>startStage(stage))
 }
 action(say('home'),goHome);openSheet()
}
function pauseSheet(g){sheet(tr(g.stage.name),say('pause'),g.stage.rules.map(r=>tr(RULES[r].say)).join('\n'));choices();action(say('resume'),resume);action(say('again'),()=>startStage(g.stage));action(say('home'),goHome);openSheet()}
function settings(){sheet('',say('settings'),say('how'));choices();action(say('ok'),()=>menu.close());openSheet()}
function choices(){
 const box=el('div');
 for(const id of ['sound','nature','vibrate','quiet']){const row=el('label','row','<span>'+say(id)+'</span><input type="checkbox">'),input=row.lastElementChild;input.checked=prefs[id];input.onchange=()=>{prefs[id]=input.checked;write('choices',prefs);audioStart()};box.append(row)}
 const lang=el('button','row','<span>'+say('language')+'</span>');lang.style.width='100%';lang.onclick=()=>{LANG=1-LANG;prefs.lang=LANGS[LANG];write('choices',prefs);fillWords();if(homeMode){menu.close();settings()}else pauseSheet(g)};box.append(lang);$('body').append(box)
}
const swatchOf=id=>{const css=c=>'rgb('+c.map(v=>Math.round(v*255))+')',[a,b,print]=LOOKS[id],p=PRINTS[id]&&css(PRINTS[id]);
 return ['radial-gradient(circle at 34% 28%,#fff9,#fff0 42%)',print===3?'linear-gradient(#e2513b,#f0a52e,#f4dc4b,#57ad58,#3b8fd0,#7d56b5)':print===2?'radial-gradient('+p+' 34%,#0000 38%) 0 0/13px 13px':print===4?'repeating-linear-gradient(12deg,'+p+' 0 4px,#0000 4px 9px)':print===7?'radial-gradient('+p+' 20%,#0000 26%) 0 0/12px 12px':'linear-gradient(#0000 44%,'+css(b)+' 44% 56%,#0000 56%)',css(a)].join(',')};
function openShop(news=''){
 if(news&&BALLS[news])pickBall(news);const keep=menu.open&&menu.scrollTop,top=menu.scrollTop,again=n=>openShop(n);
 sheet(say('coinsHave',digits(coins())),say('shop'));const balls=el('div','tiles'),packs=el('div','tiles');
 for(const [id,b] of Object.entries(BALLS)){
  const own=hasBall(id),worn=prefs.ball===id,product=b.sold&&!own&&Object.keys(PRODUCTS).find(k=>PRODUCTS[k].things?.includes(id)),short=b.price-coins();
  const text=worn?say('worn'):own?say('wear'):product?priceOf(product):short>0?say('short',digits(short)):say('buyFor',digits(b.price)),t=el('button','tile','<i class="swatch"></i><b>'+tr(b.name)+'</b><small>'+text+'</small>');
  t.firstElementChild.style.background=swatchOf(id);t.ariaPressed=worn;t.dataset.ball=id;t.disabled=!own&&(product?!canAsk(product):short>0);
  t.onclick=()=>{if(product)return void buy(product,again);if(own||buyWithCoins(id,b.price)){pickBall(id);again()}};balls.append(t)
 }
 for(const [id,p] of Object.entries(PRODUCTS))if(p.coins){const t=el('button','tile',pebble+'<b>'+tr(p.name)+'</b><small>'+priceOf(id)+'</small>');t.disabled=!canAsk(id);t.dataset.product=id;t.onclick=()=>void buy(id,again);packs.append(t)}
 $('body').append(el('h3','',say('balls')),balls,el('h3','',say('packs')),packs,el('p','note'+(shop.note?' news':''),shop.note||say(shop.native?'storeNote':'trialNote')));
 action(say('ok'),()=>{shop.note='';menu.close()});if(shop.native)action(say('restore'),()=>void restoreAll(again));openSheet(keep!==false);menu.scrollTop=top;showHome()
}
const priceOf=id=>shop.busy===id?'…':shop.prices[id]||(!shop.native?say('trial'):shop.asking?'…':say('noPrice')),canAsk=id=>!shop.busy&&(!shop.native||!!shop.prices[id]);
