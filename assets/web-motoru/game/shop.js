// The shop. Money is only ever handled by the app itself: this page asks it for the products and their prices, asks
// it to buy, and is told what the player owns. In a browser there is no app: the shelves then say that nothing can
// really be bought. The ids below are examples. Every line has to exist as a product in the App Store too.
const FAMILY='com.example.stones.';
const BALLS={cherry:{price:0,name:['Kiraz','Cherry']},sky:{price:0,name:['Gökyüzü','Sky']},dots:{price:120,name:['Puantiye','Dots']},zebra:{price:120,name:['Zebra','Zebra']},stars:{price:300,name:['Yıldızlı','Starry']},rainbow:{sold:true,name:['Gökkuşağı','Rainbow']}};
Object.assign(PRODUCTS,Object.fromEntries([
 ['rainbow',{once:true,things:['rainbow'],name:['Gökkuşağı topu','Rainbow ball']}],
 ['coins300',{coins:300,name:['300 çakıl','300 pebbles']}],
 ['coins900',{coins:900,name:['900 çakıl','900 pebbles']}]
].map(([id,p])=>[FAMILY+id,p])));
const hasBall=id=>BALLS[id].price===0||owns(id);
const shop={native:!!window.webkit?.messageHandlers?.shop,prices:{},asking:false,busy:'',note:''};
async function askApp(what,more={}){
 if(!shop.native)return null;
 try{return await window.webkit.messageHandlers.shop.postMessage({what,...more})}catch(e){return {error:String(e)}}
}
async function stockUp(done){
 if(!shop.native||shop.asking)return;
 shop.asking=true;const list=await askApp('products',{ids:Object.keys(PRODUCTS)});shop.asking=false;
 if(list?.products)for(const p of list.products)shop.prices[p.id]=p.price;
 done()
}
// Every end of a purchase has its own sentence; only a cancelled one needs none.
const ENDS={bought:'thanks',pending:'pending',blocked:'blocked',unsaved:'unsaved',cancelled:'',failed:'failed'};
async function buy(id,refresh){
 if(!shop.native){shop.note=say('trialNote');return refresh()}
 if(shop.busy)return;shop.busy=id;shop.note='';refresh();
 const r=await askApp('buy',{id}),end=ENDS[r?.state]??'failed';shop.busy='';shop.note=end&&say(end);
 if(r?.purse)joinPurse(r.purse,scores);refresh(r?.state==='bought'?PRODUCTS[id].things?.[0]:'')
}
async function restoreAll(refresh){
 if(shop.busy)return;shop.busy='all';refresh();const r=await askApp('restore');shop.busy='';
 shop.note=r?.state==='cancelled'?'':!r||r.error?say('failed'):say('restored');if(r?.purse)joinPurse(r.purse,scores);refresh()
}
