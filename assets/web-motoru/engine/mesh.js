// Things made out of formulas, in centimetres. A corner holds ten numbers: position, normal, colour in screen
// values, and what it is made of (a name in STUFF, light.js).
// A colour that is chosen when the thing is drawn: slot in the list of eight dyes, how light it is, and how far it
// leans towards the last dye. PRINT leaves that to the pattern (look.cloth). One mould, many goods for the wardrobe.
const PRINT=2,dye=(slot,shade=1,mix=0)=>[-1-slot,shade,mix];
class Mesh{
 constructor(){this.data=[]}
 quad(a,b,c,d){this.data.push(...a,...b,...d,...d,...b,...c)}
 // A skin over n by m fields, seen from where u runs to the left while v runs up. point(u,v) gives a place, color a colour or a function of (u,v), loop closes it round.
 grid(n,m,point,color,stuff,loop=true){
  const at=(i,j)=>point(loop?((i%n)+n)%n/n:clamp(i/n,0,1),clamp(j/m,0,1)),kind=PART[stuff];let prev;
  if(kind===undefined)throw Error('no such material: '+stuff);
  const side=(i,j)=>cross(minus(at(i,j+1),at(i,j-1)),minus(at(i+1,j),at(i-1,j)));
  for(let j=0;j<=m;j++){
   const row=[];
   for(let i=0;i<=n;i++){
    // At a pole all corners meet and there is no side to stand on: the one next to it will do.
    let up=side(i,j);if(Math.hypot(...up)<1e-7)up=side(i+.5,j+(j<m/2?.4:-.4));
    row.push([...at(i,j),...unit(up),...(typeof color==='function'?color(i/n,j/m):color),kind]);
    if(i&&j)this.quad(prev[i-1],prev[i],row[i],row[i-1])
   }
   prev=row
  }
  return this
 }
 // A round body from its outline [[radius, height], …], from the bottom to the top. wave(angle, v) makes it uneven.
 lathe(outline,color,stuff,wave=()=>1,n=40,[x,y,z]=[0,0,0]){
  const m=outline.length-1;
  return this.grid(n,m,(u,v)=>{const k=min(m-1,Math.floor(v*m)),t=v*m-k,r=lerp(outline[k][0],outline[k+1][0],t),a=u*2*PI,w=wave(a,v);return [x+cos(a)*r*w,y+lerp(outline[k][1],outline[k+1][1],t),z+sin(a)*r*w]},color,stuff)
 }
 ball(r,color,stuff,n=40,m=24,[x,y,z]=[0,0,0]){
  const [a,b,c]=Array.isArray(r)?r:[r,r,r];
  return this.grid(n,m,(u,v)=>{const h=(v-.5)*PI,q=u*2*PI;return [x+cos(q)*cos(h)*a,y+sin(h)*b,z+sin(q)*cos(h)*c]},color,stuff)
 }
 // A box with rounded edges. round: how far from the corner the rounding begins.
 box(w,h,d,color,stuff,round=1.2,[x,y,z]=[0,0,0]){
  const f=(k,s)=>s*(k/2-round);
  return this.grid(32,16,(u,v)=>{
   const q=u*2*PI,k=(v-.5)*PI,dir=[cos(q)*cos(k),sin(k),sin(q)*cos(k)],big=max(abs(dir[0]),abs(dir[1]),abs(dir[2])),c=dir.map(e=>clamp(e/big*1.35,-1,1));
   return [x+f(w,c[0])+dir[0]*round,y+f(h,c[1])+dir[1]*round,z+f(d,c[2])+dir[2]*round]
  },color,stuff)
 }
 // A tube along points; w is its radius or a function of the way along it.
 tube(points,w,color,stuff,N=8){
  const wide=typeof w==='function'?w:()=>w,rings=[];let ref=[0,1,0];
  points.forEach((p,i)=>{
   const dir=unit(minus(points[min(points.length-1,i+1)],points[max(i-1,0)]));if(!i&&abs(dir[1])>.95)ref=[0,0,1];
   const a=unit(cross(dir,ref)),b=unit(cross(a,dir)),r=wide(i/(points.length-1));ref=b;rings.push([times(a,r),times(b,r)])
  });
  return this.grid(N,points.length-1,(u,v)=>{
   const s=v*(points.length-1),k=min(points.length-2,Math.floor(s)),t=s-k,q=u*2*PI,ring=i=>add(points[i],add(times(rings[i][0],cos(q)),times(rings[i][1],sin(q))));
   return ring(k).map((x,i)=>lerp(x,ring(k+1)[i],t))
  },color,stuff)
 }
}
// A flat ring for a guide: colour.x runs from the middle to the rim, colour.y fills the inside (GUIDE_FS).
function ringMesh(fill=.18,n=48){
 const data=[],corner=(a,r)=>[cos(a)*r,0,sin(a)*r,0,1,0,r,fill,0,0];
 for(let i=0;i<n;i++){const a=2*PI*i/n,b=2*PI*(i+1)/n;data.push(...corner(a,0),...corner(a,1),...corner(b,1))}
 return data
}
// Two triangles for a flat drawing: middle, half sides as vectors, [left, top, width, height] in the sheet (0 to 1), strength.
function decalQuad([x,y,z],a,b,[l,t,w,h],strength=1){
 const c=(i,j)=>[x+a[0]*i+b[0]*j,y+a[1]*i+b[1]*j,z+a[2]*i+b[2]*j,l+w*(i+1)/2,t+h*(1-j)/2,strength];
 return [...c(-1,-1),...c(1,-1),...c(-1,1),...c(-1,1),...c(1,-1),...c(1,1)]
}
// A light that only adds: from one point to another, wide centimetres, square to the view. Rain, spray, fireflies.
function sparkQuad(from,to,wide,color,eye){
 const way=minus(to,from),s=times(unit(cross(way,minus(eye,from))),wide),c=(p,k,i,j)=>[...add(p,times(s,k)),i,j,...color];
 return [...c(from,-1,-1,-1),...c(from,1,1,-1),...c(to,-1,-1,1),...c(to,-1,-1,1),...c(from,1,1,-1),...c(to,1,1,1)]
}
