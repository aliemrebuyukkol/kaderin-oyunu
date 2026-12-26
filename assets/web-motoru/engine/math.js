'use strict';
// Small helpers for all files. Every script of the page shares one scope: a name may be used only once
// (test/names.cjs watches over that).
const {min,max,abs,sin,cos,sqrt,PI}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const add=(a,b)=>a.map((x,i)=>x+b[i]),minus=(a,b)=>a.map((x,i)=>x-b[i]),times=(a,k)=>a.map(x=>x*k);
const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),unit=v=>times(v,1/(Math.hypot(...v)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Random numbers from a seed. Whatever is laid out with them is the same on every phone and in every test.
// at() and go() note a place in the row of numbers and return to it.
function dice(seed){
 let a=seed>>>0;
 const roll=()=>{a=a+0x6D2B79F5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
 roll.at=()=>a;roll.go=v=>{a=v};return roll
}
// Bases are nine numbers, column by column: where the x, y and z axes of a thing point, and how long they are.
const ONE=[1,0,0,0,1,0,0,0,1];
const sized=(x,y=x,z=x)=>[x,0,0,0,y,0,0,0,z];
const turned=(a,x=1,y=x,z=x)=>[cos(a)*x,0,-sin(a)*x,0,y,0,sin(a)*z,0,cos(a)*z];
const joined=(a,b)=>[0,1,2].flatMap(j=>[0,1,2].map(i=>a[i]*b[3*j]+a[3+i]*b[3*j+1]+a[6+i]*b[3*j+2]));
const about=(axis,a)=>{const [x,y,z]=unit(axis),c=cos(a),s=sin(a),k=1-c;return [c+x*x*k,y*x*k+z*s,z*x*k-y*s,x*y*k-z*s,c+y*y*k,z*y*k+x*s,x*z*k+y*s,y*z*k-x*s,c+z*z*k]};
// A camera: where it stands, what it looks at, and its zoom (1 is a wide view, 3 a narrow one).
function look(at,target,zoom=1.85){const z=unit(minus(target,at)),x=unit(cross([0,1,0],z));return {at,aim:[...x,...cross(z,x),...z],zoom}}
// Where a point of the world is seen, as shares of the picture from its upper left corner. For labels.
function onScreen(cam,p,ratio){
 const r=minus(p,cam.at),[x,y,z]=[0,3,6].map(k=>dot(r,cam.aim.slice(k,k+3)));
 return [.5+x*cam.zoom/ratio/(2*z),.5-y*cam.zoom/(2*z),z]
}
