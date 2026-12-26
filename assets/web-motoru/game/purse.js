// The coins of the game and everything that belongs to the player.
// Every installation keeps a record of its own and only ever adds to it: earned, spent, things taken. The purse
// is the sum of all records, so two phones never overwrite each other and it does not matter in which order their
// records arrive. What was paid for is listed by the number of the purchase, so it can never count twice.
// iOS/Purse.swift keeps the same books inside the app; test/purse.cjs runs both through the same story.
const STORE='stones.';
function read(key){try{return JSON.parse(localStorage.getItem(STORE+key))||{}}catch{return {}}}
function write(key,data){try{localStorage.setItem(STORE+key,JSON.stringify(data))}catch{}}
// The first finish and every new star pay; crossing again pays a little.
const PAY={finish:20,star:10,again:3};
const newRecord=()=>({earned:0,spent:0,own:{}});
// me: the name of this installation, given by the app. tell: reports the record to the app (shop.js).
const purse={mine:{...newRecord(),...read('purse')},others:[],bills:[],me:read('phone').me,tell:null};
// What a product gives. coins are counted, things are owned; shop.js fills the list.
const PRODUCTS={};
// A pack that is sold once (once) counts once, even if another phone reports it under another number.
const validBills=(p=purse)=>[...new Map(p.bills.filter(b=>!b.revoked).map(b=>[PRODUCTS[b.product]?.once?b.product:b.id,b])).values()];
const balance=(p=purse)=>{
 const all=[p.mine,...p.others],sum=k=>all.reduce((n,r)=>n+(r[k]||0),0);
 return sum('earned')-sum('spent')+validBills(p).reduce((n,b)=>n+(PRODUCTS[b.product]?.coins||0),0)
};
// A refunded pack may leave less than nothing; the player sees 0 and later coins fill the gap.
const coins=(p=purse)=>max(0,balance(p));
const owns=(thing,p=purse)=>[p.mine,...p.others].some(r=>r.own?.[thing])||validBills(p).some(b=>PRODUCTS[b.product]?.things?.includes(thing));
function keepPurse(){write('purse',purse.mine);purse.tell?.()}
function earn(n){purse.mine.earned+=n;keepPurse();return n}
function buyWithCoins(thing,price){
 if(owns(thing)||coins()<price)return false;
 purse.mine.spent+=price;purse.mine.own={...purse.mine.own,[thing]:1};keepPurse();return true
}
const reward=(before,mask)=>earn(before&1?PAY.star*starCount(mask&~before)||PAY.again:PAY.finish+PAY.star*(starCount(mask&~before)-1));
// The app sends the whole purse whenever it changes: its own copy, records of other phones, all purchases, stars.
function joinPurse(state,scores){
 if(!state)return false;
 // A backup put on another phone: its record belongs to the old phone, so this one starts afresh.
 if(state.me&&purse.me&&purse.me!==state.me)purse.mine=newRecord();
 if(state.me&&purse.me!==state.me){purse.me=state.me;write('phone',{me:state.me})}
 const theirs={...newRecord(),...state.mine},before=JSON.stringify(theirs);
 purse.mine={earned:max(purse.mine.earned,theirs.earned),spent:max(purse.mine.spent,theirs.spent),own:{...theirs.own,...purse.mine.own}};
 purse.others=state.others||[];purse.bills=state.bills||[];write('purse',purse.mine);let news=false;
 for(const [k,v] of Object.entries(state.stars||{})){const old=scores[k]||{mask:0};if((old.mask|v.mask)!==old.mask){scores[k]={...old,mask:old.mask|v.mask};news=true}}
 if(before!==JSON.stringify(purse.mine))purse.tell?.();
 return news
}
