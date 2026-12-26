// All scripts share one scope. A name that is declared twice as a function silently replaces the first one, so it is
// caught here.
const {order,read}=require('./source.cjs'),seen={};let bad=0,n=0;
for(const file of order)for(const line of read(file).split('\n')){
 // (Lines of GLSL inside a template begin like this too, but go on with a type.)
 if(!/^(const|let|var|function|async function|class) (?!(float|int|vec\d|mat\d) )/.test(line))continue;
 // Names at the outermost level: brackets are counted, strings and templates are jumped over.
 const names=[],fn=line.match(/^(?:async )?function\*? (\w+)|^class (\w+)/);
 if(fn)names.push(fn[1]||fn[2]);
 else{let depth=0,quote='',want=true;const body=line.replace(/^\w+ /,'');
  for(let i=0;i<body.length;i++){const c=body[i];
   if(quote){if(c==='\\')i++;else if(c===quote)quote='';continue}
   if(c==='/'&&body[i+1]==='/')break;
   if('\'"`'.includes(c)){quote=c;continue}
   if('([{'.includes(c)){if(!depth&&want&&c==='{'){const m=body.slice(i).match(/^\{([\w,\s:]+)\}/);if(m)names.push(...m[1].split(',').map(s=>s.split(':').at(-1).trim()));want=false}depth++;continue}
   if(')]}'.includes(c)){depth--;continue}
   if(!depth&&c===','){want=true;continue}
   if(!depth&&c===';')break;
   if(!depth&&want&&/\w/.test(c)){const m=body.slice(i).match(/^\w+/)[0];names.push(m);i+=m.length-1;want=false}
  }}
 for(const name of names){n++;if(seen[name]){bad++;console.log(name+' in '+seen[name]+' and in '+file)}else seen[name]=file}
}
console.log(n+' names, '+bad+' used twice');process.exit(bad?1:0);
