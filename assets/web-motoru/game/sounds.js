// Offsets are written by tools/build_sounds.py.
const CLIPS={"tap0":[0.0,0.3],"tap1":[0.32,0.3],"tap2":[0.64,0.3],"tap3":[0.96,0.3],"tap4":[1.28,0.3],"splash0":[1.6,0.85],"splash1":[2.47,0.85],"hop":[3.34,0.26],"item":[3.62,0.75],"saved":[4.39,0.9],"won":[5.31,1.6]};
const LOOP={length:16,pad:0.5};
// --- playback ---
// Browsers allow sound only after the first touch. window.__silent is set by the app in the simulator, whose sound
// would come out of the computer's speakers.
let audio=null,effects=null,natureClip=null,bed=null,master=null,lastTap=-1,decoding=false;const rawSound={};
function audioStart(){
 if(window.__silent)return;
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)();
   // Nothing can add up to a harsh peak, whatever sounds together.
   master=audio.createDynamicsCompressor();master.threshold.value=-10;master.ratio.value=6;master.attack.value=.004;master.release.value=.16;master.connect(audio.destination)
  }
  if(audio.state!=='running')audio.resume().catch(()=>{});
  decodeSounds()
 }catch{}
}
// Sounds are fetched from a server, or stand in the packed page as text, because a page opened from a file may not
// fetch anything.
async function bytes(id){
 const el=$(id),inline=el.textContent.trim();if(!inline)return (await fetch(el.dataset.src)).arrayBuffer();
 const text=atob(inline),out=new Uint8Array(text.length);for(let i=0;i<text.length;i++)out[i]=text.charCodeAt(i);return out.buffer
}
function loadSounds(){for(const id of ['effects','nature'])rawSound[id]=bytes(id).catch(()=>null);if(audio)decodeSounds()}
async function decodeSounds(){
 if(decoding||!audio||!rawSound.effects)return;decoding=true;
 const decode=async id=>{const b=await rawSound[id];return b&&new Promise((ok,no)=>audio.decodeAudioData(b.slice(0),ok,no))};
 try{effects=await decode('effects');natureClip=await decode('nature')}catch{}
}
function clip(name,level=1,rate=1){
 if(!prefs.sound||!effects||!audio||audio.state!=='running')return;
 const [at,length]=CLIPS[name],src=audio.createBufferSource(),gain=audio.createGain();
 src.buffer=effects;src.playbackRate.value=rate;gain.gain.value=level;src.connect(gain);gain.connect(master);src.start(0,at,length)
}
function playSound(kind,g){
 const vary=.95+Math.random()*.1;
 // Never the same tap twice running.
 if(kind==='step'){let i;do i=Math.floor(Math.random()*5);while(i===lastTap);lastTap=i;clip('tap'+i,.66+Math.random()*.12,vary)}
 else if(kind==='lost')clip('splash'+Math.floor(Math.random()*2),.8,vary);
 else if(kind==='saved'){clip('splash0',.5,vary);clip('saved',.8)}
 else if(kind==='item')clip('item',.8,[1,1.122,1.26,1.335][max(0,g.items-1)%4]);
 else if(kind==='won'){clip('tap0',.7);clip('won',.8)}
 else if(CLIPS[kind])clip(kind,.8)
}
// The brook runs under everything. It is called every frame and only acts when something has changed.
function ambience(on){
 if(!natureClip||!audio||audio.state!=='running'||on===!!bed)return;const now=audio.currentTime;
 if(!on){const {src,gain}=bed;bed=null;gain.gain.cancelScheduledValues(now);gain.gain.setValueAtTime(gain.gain.value,now);gain.gain.linearRampToValueAtTime(0,now+.3);src.stop(now+.35);return}
 const src=audio.createBufferSource(),gain=audio.createGain();src.buffer=natureClip;src.loop=true;src.loopStart=LOOP.pad;src.loopEnd=LOOP.pad+LOOP.length;
 gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.7,now+1.1);src.connect(gain);gain.connect(master);src.start(0,LOOP.pad+Math.random()*4);bed={src,gain}
}
