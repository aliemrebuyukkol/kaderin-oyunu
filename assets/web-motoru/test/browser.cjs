// Opens the packed page in a real browser at the size, notch and language of a phone.
//  PLAYWRIGHT: where playwright or playwright-core lies, if node does not find it by itself
//  CHROME:     the browser, if it is not in the usual place on a Mac
const fs=require('fs'),{execFileSync}=require('child_process'),root=__dirname+'/../',out=root+'game.html';
let kit;for(const name of [process.env.PLAYWRIGHT,'playwright-core','playwright'].filter(Boolean))try{kit=require(name);break}catch{}
if(!kit){console.log('NOT RUN: no Playwright found. Give its folder in PLAYWRIGHT=…');process.exit(3)}
// [width, height, top, left, right, bottom]: the last four are what notch and home line take away.
exports.phones={small:[667,375,0,0,0,0],wide:[852,393,0,59,59,21],pro:[874,402,0,62,62,21],air:[912,420,0,68,68,21],large:[956,440,0,62,62,21],upright:[393,852,59,0,0,34],narrow:[320,568,20,0,0,0]};
exports.start=()=>kit.chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--use-angle=metal','--enable-gpu','--mute-audio']});
exports.pack=()=>execFileSync('python3',['pack.py'],{cwd:root});
exports.open=async(browser,[w,h,top,left,right,bottom],{lang='tr',before,...more}={})=>{
 const page=await (await browser.newContext({viewport:{width:w,height:h},hasTouch:true,...more})).newPage(),inset={top,left,right,bottom};page.errors=[];
 page.on('pageerror',e=>page.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')page.errors.push(m.text().slice(0,300))});
 await page.addInitScript(l=>{window.__language=l},lang);if(before)await page.addInitScript(before);
 const html=fs.readFileSync(out,'utf8').replace(/env\(safe-area-inset-(\w+)(?:,[^)]*)?\)/g,(_,k)=>inset[k]+'px');
 await page.route('http://game.test/**',r=>r.request().url()==='http://game.test/'?r.fulfill({contentType:'text/html',body:html}):r.fulfill({status:204,body:''}));
 await page.goto('http://game.test/');await page.waitForFunction(()=>typeof ready!=='undefined'&&ready&&document.getElementById('loading').hidden,null,{timeout:60000});return page
};
