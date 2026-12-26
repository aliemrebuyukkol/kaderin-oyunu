// The books are kept twice: by the page (game/purse.js) and by the app (iOS/Purse.swift). The app's purse is built for
// the Mac and sent through two phones, refunds, a backup and a broken file. After each part the page has to read the
// same balance out of the app's state. Without Swift only the page's own part runs, and that is said.
const {execFileSync,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),vm=require('vm'),{source,root,read}=require('./source.cjs');
const page=(store={})=>vm.createContext({window:{},navigator:{},console,localStorage:{getItem:k=>store[k],setItem(k,v){store[k]=v}}}),code=source('math','words','rules','stages','hop','purse','shop'),bad=[],ok=(yes,text)=>{if(!yes)bad.push(text)};
const inPage=(store,js)=>{const c=page(store);vm.runInContext(code+'\nvar scores={};PRODUCTS.coins={coins:1200};PRODUCTS.set={things:["set"]};PRODUCTS.once={once:true,coins:50,things:["hat"]}',c);return vm.runInContext(js,c)};
// The page alone.
{const store={};ok(inPage(store,'earn(100);buyWithCoins("dots",120)+","+buyWithCoins("sky2",60)+","+coins()')==='false,true,40','buying with coins');ok(inPage(store,'coins()+","+owns("sky2")')==='40,true','kept after a restart')}
ok(inPage({},'purse.bills=[{id:"1",product:"once"},{id:"2",product:"once"},{id:"3",product:"coins"},{id:"4",product:"coins",revoked:true}];coins()+","+owns("hat")')==='1250,true','a pack that is sold once counts once');
ok(inPage({},'purse.mine.spent=900;purse.bills=[{id:"1",product:"coins",revoked:true}];coins()')===0,'after a refund nobody sees less than nothing');
ok(inPage({},'[reward(0,1),reward(0,7),reward(1,3),reward(7,7)].join()')==='20,40,10,3','what a crossing pays');
// Every way of earning together must not make the shop pointless, nor out of reach.
{const [all,price]=inPage({},'[stages.length*(PAY.finish+2*PAY.star),Object.values(BALLS).reduce((n,b)=>n+(b.price||0),0)]');ok(all>price*.25&&all<price,'all stages pay '+all+' and everything costs '+price)}
// Ids: the app only answers for products that begin with its own id.
{const id=read('Settings.xcconfig').match(/PRODUCT_BUNDLE_IDENTIFIER *= *(\S+)/)[1];ok(inPage({},'Object.keys(PRODUCTS).filter(k=>k.includes(".")).every(k=>k.startsWith(FAMILY))&&FAMILY')===id+'.','FAMILY in game/shop.js is not the id in Settings.xcconfig')}
let states=0;
if(spawnSync('which',['swiftc']).status)console.log('no Swift on this computer: iOS/Purse.swift was NOT tested');
else{
 const dir=fs.mkdtempSync(os.tmpdir()+'/purse-');
 try{
  execFileSync('swiftc',['-o',dir+'/test','iOS/Purse.swift','test/purse/main.swift'],{cwd:root,stdio:'pipe'});
  for(const line of execFileSync(dir+'/test').toString().split('\n')){
   if(!line.startsWith('STATE '))continue;states++;const want=JSON.parse(line.slice(6)),got=inPage({},'joinPurse('+JSON.stringify(want.state)+',scores);[coins(),owns("set")]');
   ok(got[0]===want.coins&&got[1]===want.set,'state '+states+': the app says '+want.coins+' '+want.set+', the page '+got.join(' '))
  }
  ok(states>=8,'only '+states+' states came out of the app')
 }catch(e){bad.push(String(e.stdout||'')+String(e.stderr||e))}finally{fs.rmSync(dir,{recursive:true})}
}
console.log(bad.length?'FAILED\n '+bad.join('\n '):'purse holds'+(states?', the app and the page agree on '+states+' states':''));process.exitCode=bad.length?1:0;
