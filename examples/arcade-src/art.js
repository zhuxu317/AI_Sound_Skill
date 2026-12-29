// Drawing primitives from the project's original comparison films.
'use strict';
const cv=document.querySelector('canvas'),W=cv.width,H=cv.height;
let c=cv.getContext('2d',{alpha:false});
const createCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const {PI,sin,cos,min,max,abs,floor,exp,sqrt,pow}=Math,TAU=2*PI;
const rnd=n=>{let a=sin(n*725.9+1.1)*86235.732;return a-floor(a)},lim=n=>max(0,min(n,1)),ease=x=>(x=lim(x),x*x*(3-2*x)),lerp=(a,b,s)=>a+(b-a)*s;
function group(x=0,y=0,r=0,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy)}
const end=()=>c.restore();
function fill(k){c.fillStyle=k;c.fill()}
function stroke(k,w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
function rect(x,y,w,h,k,r=0){if(!r){c.fillStyle=k;c.fillRect(x,y,w,h)}else{c.beginPath();c.roundRect(x,y,w,h,r);fill(k)}}
function ellipse(x,y,w,h,k,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,TAU);fill(k)}
function ring(x,y,w,h,k,l=1){c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);stroke(k,l)}
function line(k,w,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);stroke(k,w)}
function poly(k,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();fill(k)}
function gradient(x,y,X,Y,...ks){let g=c.createLinearGradient(x,y,X,Y);ks.forEach((v,i)=>g.addColorStop(i/(ks.length-1),v));return g}
const sky=(h,...ks)=>rect(0,0,W,h,gradient(0,0,0,h,...ks));
function light(x,y,r,k,scale=1){group(x,y,0,1,scale);let g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');rect(-r,-r,2*r,2*r,g);end()}
function text(str,x,y,size,k,font='Avenir Next',align='center',weight=700,width=W){c.font=weight+' '+size+'px "'+font+'", "Hiragino Sans GB",system-ui,sans-serif';c.fillStyle=k;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y,width)}
const cache={};
function baked(id,draw){if(!cache[id]){let prev=c;let b=createCanvas(W,H);c=b.getContext('2d');draw();cache[id]=b;c=prev}c.drawImage(cache[id],0,0)}
const white='#fffff4',ink='#06121d';
function label(str,x,y,size,color,width){text(str,x,y,size,color,'Avenir Next','center',700,width)}
