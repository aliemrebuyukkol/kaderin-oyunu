// Every sheet on every phone in every language: nothing scrolls that should not, nothing is cut, covered, outside the
// safe area, or too small for a finger.        node test/screens.cjs [tr|en]
const {phones,start,open,pack}=require('./browser.cjs'),langs=process.argv[2]?[process.argv[2]]:['tr','en'];if(!process.env.PACKED)pack();
(async()=>{
 const b=await start();let wrong=0,n=0;
 await Promise.all(langs.flatMap(lang=>Object.entries(phones).map(async([name,box])=>{
  const [w,h,top,left,right,bottom]=box,p=await open(b,box,{lang,reducedMotion:'reduce'});
  const out=await p.evaluate(([w,h,inset])=>{
   turn=()=>{};const bad=[];let count=0;
   const see=(label,scrolls=false)=>{
    count++;const root=menu.open?menu:$('home').hidden?$('play'):$('home');
    if(menu.open){const m=menu.getBoundingClientRect();if(!scrolls&&menu.scrollHeight>menu.clientHeight+1)bad.push('scrolls by '+(menu.scrollHeight-menu.clientHeight)+' in '+label);if(menu.scrollWidth>menu.clientWidth+1)bad.push('wider than the sheet in '+label);if(m.left<inset.left-1||m.right>w-inset.right+1||m.top<inset.top-1||m.bottom>h-inset.bottom+1)bad.push('outside the safe area in '+label)}
    for(const e of root.querySelectorAll('button,h1,h2,h3,b,small,span,p,label')){
     const q=e.getBoundingClientRect();if(!q.width||e.id==='field'||e.classList.contains('unseen'))continue;
     if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')bad.push('cut: "'+e.textContent.slice(0,26)+'" in '+label);
     if(root!==menu&&(q.left<inset.left-1||q.right>w-inset.right+1||q.top<inset.top-1||q.bottom>h-inset.bottom+1))bad.push('outside: "'+(e.id||e.textContent.slice(0,20))+'" in '+label);
     if(e.tagName!=='BUTTON')continue;if(q.width<44||q.height<43.5)bad.push('small for a finger: '+(e.id||e.textContent)+' '+q.width.toFixed(0)+'x'+q.height.toFixed(0)+' in '+label);
     const y=q.top+q.height/2,mid=document.elementFromPoint(q.left+q.width/2,y);if(y<h&&y>0&&mid&&!e.contains(mid)&&!(scrolls&&root===menu)&&!e.disabled)bad.push('covered: '+(e.id||e.textContent)+' by '+(mid.id||mid.className)+' in '+label)
    }
   };
   see('home');settings();see('settings',true);menu.close();stageList();see('stages',true);menu.close();
   for(const rich of [0,1e6]){purse.mine={...newRecord(),earned:rich};showHome();see('home '+rich);for(const native of [false,true])for(const note of ['',...['trialNote','pending','blocked','failed','unsaved','thanks'].map(k=>say(k))]){Object.assign(shop,{native,note,prices:native?Object.fromEntries(Object.keys(PRODUCTS).map(k=>[k,'₺1.249,99'])):{}});openShop();see('shop',true);menu.close()}}
   Object.assign(shop,{native:false,note:'',prices:{}});
   for(const s of stages){
    scores={};brief(s);see('card '+s.id);menu.close();startStage(s);hud();see('hint '+s.id);pause();see('pause',true);
    for(const f of Object.keys(FAULTS)){startStage(s);g.at=g.rows.length-3;g.fault=f;g.ending='lost';finish();see('lost '+f)}
    startStage(s);g.at=g.rows.length-1;g.items=s.goal;g.exact=99;g.ending='won';finish();see('won '+s.id);goHome()
   }
   return {bad:[...new Set(bad)],count}
  },[w,h,{top,left,right,bottom}]);
  const same={};for(const m of [...out.bad,...p.errors.map(e=>e+' in the page')]){const k=m.split(' in ');(same[k.slice(0,-1).join(' in ')]??=[]).push(k.at(-1))}
  const list=Object.entries(same).map(([k,at])=>k+'  ('+at.length+': '+at.slice(0,3).join(', ')+')');wrong+=list.length;n+=out.count;if(list.length)console.log(lang+' '+name+'\n  '+list.slice(0,12).join('\n  '));await p.context().close()
 })));
 console.log(wrong?'FAILED: '+wrong:n+' sheets on '+Object.keys(phones).length+' phones in '+langs.join(' and '));await b.close();process.exit(wrong?1:0)
})().catch(e=>{console.log('FAILED '+e.message);process.exit(1)});
