// The graphics chip: programs, textures, and the order in which one picture is made.
//
// const draw=renderer(canvas,{meshes,later,lands,sheet});
//  meshes: {name: numbers of a Mesh}, sent to the chip at once. later: {name: ()=>numbers}, built at first use.
//  lands:  {name: {layers, paint, face}}, see shaders.js. sheet: ()=>canvas with the flat drawings, or nothing.
// draw(scene,{quiet,stills}) makes one picture. draw.prepare(land) builds a land beforehand without holding up the
// page: call it when the card of a level opens. draw.relabel() paints the sheet anew. draw.quality() is the step of
// the pacer, draw.unset() names shader values that nobody ever set (a misspelt one makes no error by itself).
//
// scene={
//  key,                   another key means another place: nothing is carried over from the last picture. cut: the same once.
//  cam: look(at,target,zoom),
//  things:  [[mesh,[x,y,z],basis,id,look], …]   id: a lasting name, needed where things come and go, for motion blur.
//                                               look: {dyes: 24 numbers, cloth: [print, cm], noShadow}
//  casts:   more things that only throw a shadow,
//  grounds: [{land,quads,key}, …]               quads: x z and four numbers of your own per corner, sent anew when key changes
//  marks:   up to 32 x 4 numbers for the lands, water: true if things have to be mirrored in it this time,
//  decals, sparks: numbers from decalQuad and sparkQuad, guides: [[mesh,[x,y,z],basis,[r,g,b,strength]], …]
//  mood: moodOf(…), time, wind, rain, drift: [x,z] of the leaves overhead, lamps: [[x,y,z,reach,r,g,b], …] up to 8,
//  focus: {at:[x,y,z],wide,high}                the part of the world that gets shadows, view: how far one can see clearly
// }
// Lowers the picture size when frames take too long. A phone in low power mode draws thirty frames
// however little there is to do, so a step that does not help is taken back and left alone for a while.
function pacer(levels){
 let level=0,sum=0,n=-30,last=0,before=0,rest=0;
 return now=>{
  const dt=now-last;last=now;
  if(dt<=0||dt>120){sum=0;n=min(n,0);return level}
  if(n<0){n++;return level}
  sum+=dt;if(++n<50)return level;
  const mean=sum/n;sum=n=0;
  if(before){if(mean>before*.9){level--;rest=now+30000}before=0}
  if(mean>20.5&&level<levels-1&&now>rest){before=mean;level++;n=-6}
  return level
 }
}
// scale: how large the scene is drawn before it is put together at full size. A picture that is
// looked at for longer than a moment, like one for the store, uses STILL.
const QUALITY=[{scale:.70,shadow:1536,taps:[5,8],ao:1},{scale:.60,shadow:1024,taps:[5,7],ao:1},{scale:.50,shadow:1024,taps:[4,6],ao:0}],STILL={scale:1,shadow:1536,taps:[8,12],ao:1};
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
// The shadow picture is fitted to the part of the world in view and moves in whole texels, so that edges do not crawl.
const SHADOW_X=unit([SUN[2],0,-SUN[0]]),SHADOW_Y=cross(SUN,SHADOW_X);
function shadowBox({at,wide,high},size){
 const cm=wide/size,mid=[SHADOW_X,SHADOW_Y,SUN].map((a,i)=>{const v=dot(a,at);return i<2?Math.round(v/cm)*cm:v});
 return {at:[...mid,cm],texel:[1/wide,1/high]}
}
function renderer(canvas,game){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 if(!gl)throw Error('This device has no WebGL 2');
 // Glow is kept in a smaller format where the chip can draw into it.
 const full=gl.getExtension('EXT_color_buffer_float'),GLOW=full?gl.R11F_G11F_B10F:gl.RGBA16F;
 if(!full&&!gl.getExtension('EXT_color_buffer_half_float'))throw Error('This device cannot draw in high dynamic range');
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic'),T2=gl.TEXTURE_2D,TA=gl.TEXTURE_2D_ARRAY,TC=gl.TEXTURE_CUBE_MAP;
 // Every picture has a fixed place, so programs share them without rebinding. Some places are used by several
 // passes one after the other: whoever changes the order of the passes has to look here first.
 const UNIT={skin:0,skinMap:1,sheet:3,detail:6,skyA:7,skyB:8,blockers:10,mirror:11,ao:11,now:12,from:12,old:13,fast:13,noise:13,speed:14,bloom:14,hood:14,deep:15};
 const waiting=[];
 function program(name,vs,fs){
  const prog=gl.createProgram(),parts=[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].map(([type,src])=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(prog,sh);return sh});
  gl.linkProgram(prog);const p={name,prog,at:{}};
  // Asked for only after all of them have started, so that the driver can build them side by side.
  waiting.push(()=>{
   if(!gl.getProgramParameter(prog,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(parts.map(s=>gl.getShaderInfoLog(s)).join('\n')||gl.getProgramInfoLog(prog));
   gl.useProgram(prog);
   for(let i=gl.getProgramParameter(prog,gl.ACTIVE_UNIFORMS);i-->0;){const u=gl.getActiveUniform(prog,i);p.at[u.name]=[gl.getUniformLocation(prog,u.name),u.type,u.name in UNIT];if(u.name in UNIT)gl.uniform1i(p.at[u.name][0],UNIT[u.name])}
  });
  return p
 }
 const P={solid:program('solid',VS,FS),cast:program('cast',CAST_VS,CAST_FS),decal:program('decal',DECAL_VS,DECAL_FS),spark:program('spark',SPARK_VS,SPARK_FS),guide:program('guide',GUIDE_VS,GUIDE_FS),back:program('back',BACK_VS,BACK_FS)};
 for(const [k,fs] of Object.entries({sky:SKY_FS,blur:BLUR_FS,detail:DETAIL_FS,shade:SHADE_FS,hood:HOOD_FS,around:AROUND_FS,smooth:SMOOTH_FS,fast:FAST_FS,spread:SPREAD_FS,down:DOWN_FS,up:UP_FS,film:FILM_FS}))P[k]=program(k,SCREEN_VS,fs);
 waiting.splice(0).forEach(f=>f());
 let using=null;
 function set(p,values){
  if(using!==p){using=p;gl.useProgram(p.prog)}
  for(const k in values){
   const at=p.at[k];if(!at)continue;const [u,type]=at,v=values[k];at[2]=true;
   if(type===gl.FLOAT)gl.uniform1f(u,v);else if(type===gl.FLOAT_VEC2)gl.uniform2fv(u,v);else if(type===gl.FLOAT_VEC3)gl.uniform3fv(u,v);else if(type===gl.FLOAT_VEC4)gl.uniform4fv(u,v);
   else if(type===gl.FLOAT_MAT3)gl.uniformMatrix3fv(u,false,v);else if(type===gl.INT_VEC2)gl.uniform2iv(u,v);else gl.uniform1i(u,v)
  }
 }
 const bind=(unit,target,tex)=>{gl.activeTexture(gl.TEXTURE0+UNIT[unit]);gl.bindTexture(target,tex)};
 const empty=gl.createVertexArray(),fill=()=>{gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3)};
 const smooth=(target,mips)=>{gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR)};
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 const flat=gl.createTexture(),relabel=()=>{
  bind('sheet',T2,flat);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);const drawing=game.sheet?.();
  if(drawing)gl.texImage2D(T2,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,drawing);else gl.texImage2D(T2,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
  gl.generateMipmap(T2);smooth(T2,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
 };relabel();
 const noise=gl.createTexture(),speck=dice(77);bind('noise',T2,noise);gl.texImage2D(T2,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,Uint8Array.from({length:65536},()=>Math.floor(speck()*256)));smooth(T2,false);
 // Textures are painted once by the graphics chip: no pictures to download, and every size is sharp.
 const bench=gl.createFramebuffer();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
 function baked(unit,p,size,n,format=gl.RGBA8,values={}){
  const tex=gl.createTexture();bind('mirror',TA,tex);gl.texStorage3D(TA,Math.log2(size)+1,format,size,size,n);
  gl.bindFramebuffer(gl.FRAMEBUFFER,bench);gl.viewport(0,0,size,size);
  for(let i=0;i<n;i++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex,0,i);set(p,{...values,layer:i});fill()}
  gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,null,0,0);
  bind('mirror',TA,null);bind(unit,TA,tex);gl.generateMipmap(TA);smooth(TA,true);if(aniso)gl.texParameterf(TA,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);return tex
 }
 baked('detail',P.detail,512,DETAIL.length);
 // A land is painted and its program built when somebody first goes there, so that many lands cost no more at the
 // start than one. The textures of the last two are kept (about 11 MB for each layer).
 const lands=new Map,begun=new Map,KEEP=2;
 // Starts the programs of a land and asks nothing yet: the driver builds them while the game goes on.
 function begin(id){
  if(P['ground '+id])return null;if(begun.has(id))return begun.get(id);
  const L=game.lands[id],made={};if(!L)throw Error('no such land: '+id);
  made['paint '+id]=program('paint '+id,SCREEN_VS,PAINT_FS.replace('//@paint',L.paint));
  made['ground '+id]=program('ground '+id,GROUND_VS,GROUND_FS.replace('//@face',L.face));
  const job={made,asks:waiting.splice(0)};begun.set(id,job);return job
 }
 // The card has to show first, and a finger on it must not wait for the driver.
 const side=gl.getExtension('KHR_parallel_shader_compile');let wanted='';
 function prepare(id){
  wanted=id;const look=()=>{
   if(wanted!==id||lands.has(id)||gl.isContextLost())return;const job=begin(id),list=job?Object.values(job.made).map(p=>p.prog):[];
   if(!list.every(p=>gl.isProgram(p)))return;
   if(side&&list.some(p=>!gl.getProgramParameter(p,side.COMPLETION_STATUS_KHR)))return void requestAnimationFrame(look);
   visit(id)
  };
  requestAnimationFrame(()=>setTimeout(look))
 }
 function visit(id){
  let land=lands.get(id);if(land){lands.delete(id);lands.set(id,land);return land}
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);const job=begin(id);
  if(job){job.asks.forEach(f=>f());Object.assign(P,job.made);begun.delete(id);using=null}
  const n=game.lands[id].layers,brush=P['paint '+id];
  land={program:P['ground '+id],skin:baked('skin',brush,1024,n,gl.SRGB8_ALPHA8,{map:0}),skinMap:baked('skinMap',brush,1024,n,gl.RGBA8,{map:1})};
  for(const [k,old] of lands){if(lands.size<KEEP)break;lands.delete(k);gl.deleteTexture(old.skin);gl.deleteTexture(old.skinMap)}
  lands.set(id,land);return land
 }
 // Six sides of a cube, as [right, down, ahead].
 const SIDES=[[[0,0,-1],[0,-1,0],[1,0,0]],[[0,0,1],[0,-1,0],[-1,0,0]],[[1,0,0],[0,0,1],[0,1,0]],[[1,0,0],[0,0,-1],[0,-1,0]],[[1,0,0],[0,-1,0],[0,0,1]],[[-1,0,0],[0,-1,0],[0,0,-1]]];
 const cube=(size,levels)=>{const t=gl.createTexture();bind('from',TC,t);gl.texStorage2D(TC,levels,gl.RGBA16F,size,size);smooth(TC,true);gl.texParameteri(TC,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(TC,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
 const sides=(tex,level,size,p,values)=>{gl.viewport(0,0,size,size);SIDES.forEach(([X,Y,Z],i)=>{gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,tex,level);set(p,{X,Y,Z,...values});fill()})};
 const skies=new Map,skyOf=name=>{
  if(skies.has(name))return skies.get(name);const view=SKIES.indexOf(name);if(view<0)throw Error('no such sky: '+name);
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
  const raw=cube(256,9),out=cube(128,7);gl.bindFramebuffer(gl.FRAMEBUFFER,bench);
  sides(raw,0,256,P.sky,{view});bind('from',TC,raw);gl.generateMipmap(TC);
  for(let l=0;l<7;l++)sides(out,l,128>>l,P.blur,{rough:l<6?l/5:2});
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X,null,0);bind('from',TC,null);gl.deleteTexture(raw);skies.set(name,out);return out
 };
 const meshes={};
 function mesh(name,array,sizes=[3,3,3,1],usage=gl.STATIC_DRAW){
  const vao=meshes[name]?.vao??gl.createVertexArray(),vbo=meshes[name]?.vbo??gl.createBuffer(),wide=sizes.reduce((a,b)=>a+b);
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(array),usage);
  let from=0;sizes.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,wide*4,from*4);from+=n});
  meshes[name]={vao,vbo,count:array.length/wide}
 }
 for(const [name,data] of Object.entries(game.meshes||{}))mesh(name,data);
 const show=name=>{if(!meshes[name]){const make=game.later?.[name];if(!make)throw Error('no such mesh: '+name);mesh(name,make())}const m=meshes[name];gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.count)};
 // A picture to draw into. Sizes follow the canvas.
 function plate(format,w,h,filter=gl.LINEAR,extra=[]){
  const make=(f,q)=>{const t=gl.createTexture();bind('now',T2,t);gl.texStorage2D(T2,1,f,w,h);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(T2,k,q);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T2,k,gl.CLAMP_TO_EDGE);return t};
  const fb=gl.createFramebuffer(),tex=[];gl.bindFramebuffer(gl.FRAMEBUFFER,fb);let n=0;const at=[];
  for(const f of [format,...extra]){
   if(!f)continue;const deep=f===gl.DEPTH_COMPONENT24,t=make(f,deep||f===gl.RG16F?gl.NEAREST:filter);tex.push(t);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,deep?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0+n,T2,t,0);if(!deep)at.push(gl.COLOR_ATTACHMENT0+n++)
  }
  gl.drawBuffers(at.length?at:[gl.NONE]);return {fb,tex,w,h,free(){tex.forEach(t=>gl.deleteTexture(t));gl.deleteFramebuffer(fb)}}
 }
 const into=(p,w,h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,p?p.fb:null);gl.viewport(0,0,p?p.w:w,p?p.h:h)};
 // What a full-screen pass is about to cover need not be fetched from memory first.
 const pass=(p,to,values)=>{into(to,canvas.width,canvas.height);gl.invalidateFramebuffer(gl.FRAMEBUFFER,[to?gl.COLOR_ATTACHMENT0:gl.COLOR]);set(p,values);fill()};
 let shadow,S={},F={},drawn='',shown='',level=0;
 const HOOD=64,hood=[0,1].map(()=>plate(gl.R16F,HOOD,HOOD,gl.NEAREST)),drop=o=>Object.values(o).flat().forEach(p=>p.free());
 const pace=pacer(QUALITY.length);
 // S: what is drawn at the size of the scene. F: what has the size of the finished picture, and stays
 // when the pacer changes the first.
 function sizes(q){
  const W=canvas.width,H=canvas.height,w=max(2,Math.round(W*q.scale)),h=max(2,Math.round(H*q.scale)),half=(a,b,k)=>[max(1,a>>k),max(1,b>>k)];
  if(shadow?.w!==q.shadow){shadow?.free();shadow=plate(0,q.shadow,q.shadow,gl.NEAREST,[gl.DEPTH_COMPONENT24]);bind('blockers',T2,shadow.tex[0])}
  if(drawn!==w+'x'+h){drawn=w+'x'+h;drop(S);
   S={scene:plate(gl.RGBA16F,w,h,gl.NEAREST,[gl.RG16F,gl.DEPTH_COMPONENT24]),mirror:plate(gl.RGBA16F,...half(w,h,1),gl.LINEAR,[gl.DEPTH_COMPONENT24]),ao:plate(gl.RG16F,...half(w,h,1),gl.NEAREST),
    fast:[0,1].map(()=>plate(gl.RG16F,Math.ceil(w/16),Math.ceil(h/16),gl.NEAREST))}
  }
  if(shown===W+'x'+H)return false;shown=W+'x'+H;drop(F);
  F={past:[0,1].map(()=>plate(gl.RGBA16F,W,H)),down:[2,3,4,5].map(k=>plate(GLOW,...half(W,H,k))),up:[2,3,4].map(k=>plate(GLOW,...half(W,H,k)))};
  return true
 }
 const none=[0,0,0,0,0,0,0],fixed=(list,n)=>{const out=new Float32Array(n);out.set((list||[]).slice(0,n));return out},PLAIN={dyes:new Float32Array(24).fill(.6),cloth:[0,1]};
 let sent=[],last=null,wasPoses=new Map,frameNo=0,turn=0,run=0;
 // Where each thing is, under a name that lasts from one picture to the next.
 function posesOf(things){
  const poses=new Map,count={};for(const [name,o,b,id] of things)poses.set(id??name+(count[name]=(count[name]||0)+1),[o,b]);return poses
 }
 // done: how many layers of this still picture are already in the history, or -1 for a live one.
 function once(scene,quiet,done){
  const q=done<0?QUALITY[level]:STILL,fresh=sizes(q),ratio=canvas.width/canvas.height,{cam,mood,things}=scene,{w,h}=S.scene;
  const grounds=scene.grounds.map(({land,quads,key},i)=>{
   if(sent[i]!==key){sent[i]=key;mesh('ground '+i,quads,[2,4])}
   return {name:'ground '+i,...visit(land)}
  });
  const cut=fresh||!last||scene.cut||last.key!==scene.key||Math.hypot(...minus(cam.at,last.cam.at))>60||done===0;
  const was=cut?cam:last.cam;run=cut?0:run+1;if(cut)wasPoses.clear();frameNo++;
  const k=(done<0?frameNo:done)%16+1,jitter=[(halton(k,2)-.5)*2/w,(halton(k,3)-.5)*2/h],box=shadowBox(scene.focus,q.shadow),lit=(scene.lamps||[]).slice(0,8);
  const U={camera:[...cam.at,cam.zoom/ratio],aim:cam.aim,zoom:[cam.zoom,was.zoom],wasCamera:[...was.at,was.zoom/ratio],wasAim:was.aim,jitter,frameNo:frameNo%64,
   weather:[scene.wind||0,scene.rain||0,0,scene.time||0],sunlight:[...mood.sun,mood.soft],ambient:[...mood.air,1],canopy:[mood.canopy,...(scene.drift||[0,0]),0],fog:[mood.fog[0],(scene.view||120)*mood.fog[1],.006,0],
   'lampAt[0]':fixed(lit.flatMap(l=>l.slice(0,4)),32),'lampOf[0]':fixed(lit.flatMap(l=>l.slice(4,7)),24),lampCount:lit.length,'marks[0]':fixed(scene.marks,MARKS*4),
   shadowAt:box.at,texel:box.texel,shadowX:SHADOW_X,shadowY:SHADOW_Y,taps:done<0?q.taps:[8,12],skyMix:mood.from?mood.mix:0,pixels:[1/w,1/h],fine:[1/canvas.width,1/canvas.height],crisp:Math.log2(q.scale)-.15,over:1,bare:0};
  const skyA=skyOf(mood.sky),skyB=skyOf(mood.from||mood.sky);bind('skyA',TC,skyA);bind('skyB',TC,skyB);
  // Where each thing was a frame ago. A thing that jumps, like a leaf starting over, counts as still.
  const moves=[...posesOf(things)].map(([key,now])=>{const old=wasPoses.get(key);return old&&Math.hypot(...minus(old[0],now[0]))<42?old:now});
  if(moves.length!==things.length)throw Error('two things have the same id');
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);
  into(shadow);gl.clear(gl.DEPTH_BUFFER_BIT);set(P.cast,U);
  for(const [name,origin,basis,,look] of [...things,...(scene.casts||[])]){if(look?.noShadow)continue;set(P.cast,{origin,basis});show(name)}
  gl.disable(gl.DEPTH_TEST);
  const reach=1+70*mood.soft;
  pass(P.hood,hood[0],{wide:q.shadow/HOOD});bind('now',T2,hood[0].tex[0]);pass(P.around,hood[1],{wide:Math.ceil(reach*box.texel[0]*HOOD)+1});bind('hood',T2,hood[1].tex[0]);
  gl.enable(gl.DEPTH_TEST);
  let worn=null;const all=()=>things.forEach(([name,origin,basis,,look],i)=>{
   const own=look?.dyes?look:PLAIN;if(own!==worn){worn=own;set(P.solid,{'dyes[0]':own.dyes,cloth:own.cloth||PLAIN.cloth})}
   set(P.solid,{origin,basis,wasOrigin:moves[i][0],wasBasis:moves[i][1]});show(name)
  });
  if(scene.water){into(S.mirror);gl.clearBufferfv(gl.COLOR,0,none);gl.clear(gl.DEPTH_BUFFER_BIT);set(P.solid,{...U,over:-1,bare:1});all();gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT])}
  into(S.scene);gl.clearBufferfv(gl.COLOR,0,[...mood.air.map((x,i)=>x*[1.1,1,.9][i]),1]);gl.clearBufferfv(gl.COLOR,1,none);gl.clear(gl.DEPTH_BUFFER_BIT);
  bind('mirror',T2,scene.water?S.mirror.tex[0]:null);
  set(P.solid,U);all();bind('noise',T2,noise);
  for(const {name,program,skin,skinMap} of grounds){bind('skin',TA,skin);bind('skinMap',TA,skinMap);set(program,U);show(name)}
  gl.depthMask(false);set(P.back,U);fill();
  // Flat drawings go over the scene but leave its motion and its share of sky light alone.
  gl.enable(gl.BLEND);gl.depthMask(false);
  if(scene.decals?.length){set(P.decal,U);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);mesh('decals',scene.decals,[3,3],gl.DYNAMIC_DRAW);show('decals')}
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
  bind('deep',T2,S.scene.tex[2]);bind('ao',T2,null);
  if(q.ao)pass(P.shade,S.ao,U);
  bind('now',T2,S.scene.tex[0]);bind('old',T2,F.past[turn].tex[0]);bind('ao',T2,q.ao?S.ao.tex[0]:null);bind('speed',T2,S.scene.tex[1]);turn=1-turn;
  const OPEN=.36,shutter=quiet||cut||done>=0?0:OPEN;
  pass(P.smooth,F.past[turn],{...U,on:q.ao,shutter:OPEN,still:done<0?0:1,keep:cut?0:done<0?min(.90,run/(run+1)):done/(done+1)});
  const picture=F.past[turn].tex[0];
  if(shutter){pass(P.fast,S.fast[0],{...U,shutter});bind('now',T2,S.fast[0].tex[0]);pass(P.spread,S.fast[1],{pixels:[1/S.fast[0].w,1/S.fast[0].h],wide:[w,h]})}
  return {U,picture,shutter}
 }
 function develop(scene,{U,picture,shutter}){
  const w=canvas.width,h=canvas.height,{mood}=scene;let from=picture,fw=w,fh=h;
  F.down.forEach((to,i)=>{bind('now',T2,from);pass(P.down,to,{pixels:[1/fw,1/fh],first:i?0:1});from=to.tex[0];fw=to.w;fh=to.h});
  for(let i=F.up.length;i-->0;){bind('now',T2,from);bind('old',T2,F.down[i].tex[0]);pass(P.up,F.up[i],{pixels:[1/fw,1/fh]});from=F.up[i].tex[0];fw=F.up[i].w;fh=F.up[i].h}
  bind('now',T2,picture);bind('fast',T2,shutter?S.fast[1].tex[0]:null);bind('bloom',T2,from);
  pass(P.film,null,{pixels:[1/w,1/h],frameNo:U.frameNo,filter_:mood.tint,grade:[mood.gain,.05,.22,.26]});
  if(scene.sparks?.length){
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);mesh('sparks',scene.sparks,[3,2,3],gl.DYNAMIC_DRAW);
   set(P.spark,{...U,pixels:[1/w,1/h],grade:[mood.gain,0,0,0]});show('sparks');gl.disable(gl.BLEND)
  }
  for(const [name,origin,basis,mark] of scene.guides||[]){
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);set(P.guide,{...U,pixels:[1/w,1/h],mark,origin,basis});show(name);gl.disable(gl.BLEND)
  }
 }
 // stills: draw the same moment this many times and average it, for a picture that is seen only once.
 return Object.assign((scene,{quiet=false,stills=0}={})=>{
  if(gl.isContextLost())return;
  if(!stills)level=pace(performance.now());
  let r;for(let i=0;i<max(1,stills);i++){
   r=once(scene,quiet,stills?i:-1);wasPoses=posesOf(scene.things);last={key:scene.key,cam:scene.cam}
  }
  develop(scene,r)
 },{relabel,prepare,quality:()=>level,unset:()=>Object.values(P).flatMap(p=>Object.entries(p.at).filter(([,a])=>!a[2]).map(([k])=>p.name+': '+k)),lost:()=>gl.isContextLost()})
}
