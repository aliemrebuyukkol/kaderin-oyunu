// Every sentence stands in every language, none is asked for that does not exist, and none is left over.
const vm=require('vm'),{source,read,order}=require('./source.cjs');
const used=new Set([...(order.map(read).join('\n')+read('index.html')).matchAll(/say\((?:\w+\?)?'(\w+)'|data-(?:say|label)="(\w+)"|:'(\w+)'\)|'(\w+)'/g)].flatMap(m=>m.slice(1).filter(Boolean)));
const out=vm.runInNewContext(source('math','words','rules','stages','purse','shop')+`
 const bad=[],n=LANGS.length,holes=s=>(s.match(/\\{\\d\\}/g)||[]).sort().join();
 const lists=[...Object.entries(WORDS),...Object.entries(FAULTS),...Object.entries(RULES).flatMap(([k,r])=>[[k+'.name',r.name],[k+'.say',r.say]]),...[...stages,...worlds,...Object.values(BALLS),...Object.values(PRODUCTS)].map(o=>[o.id||'thing',o.name])];
 for(const [k,list] of lists){if(list?.length!==n||list.some(s=>!s?.trim()))bad.push(k+': not in every language');else if(k!=='language'&&new Set(list.map(holes)).size>1)bad.push(k+': different blanks')}
 ({bad,keys:Object.keys(WORDS)})`,{window:{},navigator:{},localStorage:{getItem(){},setItem(){}}});
for(const k of out.keys)if(!used.has(k))out.bad.push(k+': never used');
for(const m of (order.map(read).join('\n')+read('index.html')).matchAll(/say\('(\w+)'|data-(?:say|label)="(\w+)"/g)){const k=m[1]||m[2];if(!out.keys.includes(k))out.bad.push(k+': asked for, but not written')}
console.log(out.bad.length?'FAILED\n '+out.bad.join('\n '):out.keys.length+' sentences in every language');process.exitCode=out.bad.length?1:0;
