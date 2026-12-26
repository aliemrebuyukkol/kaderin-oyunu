// The scripts of the page in the order of the page, so that a test always runs what the page runs.
const fs=require('fs'),root=__dirname+'/../';
exports.root=root;
exports.order=[...fs.readFileSync(root+'index.html','utf8').matchAll(/<script src="([\w./-]+)"/g)].map(m=>m[1]);
exports.read=name=>fs.readFileSync(root+name,'utf8');
// Everything up to and including the last of the named files, without the ones that need a page.
exports.source=(...names)=>exports.order.filter(n=>names.some(k=>n.endsWith('/'+k+'.js'))).map(exports.read).join('\n');
