// Original vector scene. Contact times drive the sword positions and sparks.
const cv=document.querySelector('canvas'),W=cv.width,H=cv.height;
let c=cv.getContext('2d');
const createCanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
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
function text(str,x,y,size,k,font='Avenir Next',align='center',weight=700){c.font=weight+' '+size+'px "'+font+'", "Hiragino Sans GB"';c.fillStyle=k;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y,y===657?650:y<75?(x===640?370:158):210)}
let cache={},banner=false;
function baked(id,draw){if(!cache[id]){let prev=c;let b=createCanvas(W,H);c=b.getContext('2d');draw();cache[id]=b;c=prev}c.drawImage(cache[id],0,0)}
const white='#fffff4',ink='#06121d';
function sparks(x,y,age,id,k,count=24,r=1){
 if(age<0||age>.95)return;
 group(x,y,0,r);
 for(let i=0;i<count;i++){
 let q=id*71+i,life=.18+rnd(q+2)*.7;if(age>life)continue;
 let w=rnd(q)*TAU,d=(130+530*rnd(q+200)),vx=cos(w)*d,vy=sin(w)*d,px=vx*age,py=vy*age+460*age*age;
 c.globalAlpha=lim((life-age)*3.4);
 line(i%3?k:white,1.3+rnd(q+3)*2,px,py,px-vx*.034,py-(vy+age*920)*.034)
 }
 c.globalAlpha=exp(-age*14);light(0,0,166,k);light(0,0,210,white,.055);end()
}
function mountains(y,h,k,seed){
 let p=[-10,720];
 for(let x=-10;x<1310;x+=23)p.push(x,y-h*(.45+.21*sin(x*.015+seed)+.15*cos(x*.028+seed)+.15*rnd(seed+x)+.08*rnd(seed+x*4)));
 poly(k,...p,1310,720)
}
function blossomBranch(x,y,r,scale,seed){
 group(x,y,r,scale);
 poly('#071927',-12,0,-24,-84,-7,-156,-4,-234,4,-156,-10,-84,12,0);
 for(let i=0;i<7;i++){
 let d=i%2?1:-1,l=50+rnd(i+seed)*87,h=63+rnd(i+457+seed)*155;
 line('#0b1d2c',3,-9,-h,d*l*.6,-h-24,d*l,-h-68);
 for(let j=0;j<37;j++){
 let f=rnd(i*45+j+seed),sx=d*(l*(.42+.58*f)+61*(rnd(i*23+j+seed)-.5)),sy=-h-12-50*f+49*(rnd(i*112+j+seed)-.5);
 ellipse(sx,sy,7+12*rnd(i+j+seed),4+5*rnd(i*11+j+seed),['#562137','#73283f','#b34a53','#f98b7c'][Math.floor(rnd(i*12+j+seed)*3.26)],rnd(i*11+j+seed)*3)
 }
 }
 end()
}
function warrior(t,side,age,hit){
 let d=side,accent=d>0?'#ff5944':'#3ddad7',rim=d>0?'#ffb07e':'#b7f8ff',body='#081423',cloth=d>0?'#933036':'#175465';
 let wind=ease((age+.42)/.24)*(1-ease((age+.18)/.18)),lunge=ease((age+.26)/.26)*(1-ease((age-.10)/.33)),contact=ease((age+.16)/.16)*(1-ease((age-.07)/.2));
 let wobble=sin(t*4.2+side)*4*(1-contact),x=365+17*sin(t*3.3)*side;
 let px=lerp(x,235,lunge),py=585,fy=wobble-9*wind;
 group(640-px*d,py,0,d,1);
 ellipse(0,1,180,17,'#071622cf');
 // Hips, articulated legs, pleated hem.
 let hip=-103+fy+9*lunge;
 poly(body,-27,hip-22,18,hip-22,85,-72,88,-16,113,-8,119,0,68,0,56,-56,-7,-68,-64,-42,-102,-7,-96,0,-142,0,-87,-73);
 poly('#192839',-35,hip-19,38,hip-18,77,-68,28,-51,21,-62,-49,-39,-119,-52);
 poly(body,-2,hip-20,-28,-49,-91,-55,-49,-64,-31,hip-14,12,hip-16,27,-66,10,-83,16,-57,-7,-59);
 line(rim,2,40,hip-10,76,-69,86,-56,90,-19);
 for(let j=0;j<4;j++){line('#394052',3,-91-j*6,-45+j*6,-72-j*7,-37+j*6);line('#393f50',3,67,-44+j*6,84,-47+j*6)}
 // Leaning, layered jacket
 let lean=28*lunge-12*wind;
 group(0,hip,-.03+lean/180);
 poly(body,-50,4,-44,-77,1,-110,44,-93,52,-66,33,-23,54,9);
 poly('#1d3143',-42,-58,-30,-82,-4,-95,19,-91,-1,-61,-20,-20);
 poly(cloth,-43,-5,29,-21,39,-11,-45,10);
 line(accent,3,-45,-5,28,-20);
 for(let j=0;j<4;j++)line('#476071',3,-39,-45+j*8,-30,-30+j*8,-13,-39+j*8);
 // Hat and face
 group(13,-105,-.09);
 ellipse(4,0,28,31,body);poly(rim,27,-12,31,-4,30,8,21,22);
 poly('#071422',8,-59,-76,-12,-20,-8,69,-9,85,-17);
 poly(cloth,8,-59,-36,-16,46,-19);poly(body,8,-59,-55,-17,20,-20);
 line(rim,2,8,-59,85,-17,49,-15);line(accent,2,-72,-11,23,-13,84,-18);
 line(white,2,13,1,26,-2);end();
 for(let j=0;j<2;j++){
 let len=140+51*j+44*lunge;
 let a=[],b=[];
 for(let i=0;i<=24;i++){
 let q=i/24,y=-82+(11+45*j)*q+sin(t*12-i*.26+j*2)*(8+12*q)-q*lunge*46;
 a.push(-3-len*q,y);b.unshift(-3-len*q,y+15*(1-q*.82))
 }
 poly(j===0?accent:cloth,...a,...b)
 }
 poly(accent,-17,-97,41,-84,35,-72,-13,-82);
 end();
 let ax=lerp(79-61*wind,107,lunge),ay=lerp(-136+fy-86*wind,-144,contact);
 let angle=lerp(-.62+.11*sin(t*4)-1.44*wind,-.82,contact);
 if(age>0&&age<.38)angle-=.18*sin(age/.38*PI)**2;
 // Upper arm, sleeve, forearm, grip
 poly(body,18,-180+fy,65,-144+fy,ax-10,ay-12,ax+9,ay+10,54,-104+fy,4,-138+fy);
 line(rim,2,22,-179+fy,62,-145+fy,ax-10,ay-12);
 poly(cloth,6,-184+fy,39,-176+fy,58,-144+fy,9,-123+fy,-6,-150+fy);
 line(accent,3,35,-175+fy,55,-143+fy);
 if(age>-.185&&age<.1){
 group(ax,ay);c.globalAlpha=.32*sin((age+.185)/.285*PI);
 c.beginPath();c.arc(0,0,257,angle-1.02,angle);c.arc(0,0,95,angle,angle-1.02,true);c.closePath();
 fill(gradient(0,-230,190,-45,accent+'00',rim));end()
 }
 group(ax,ay,angle);
 rect(-50,-6,77,12,'#061224',3);rect(-51,-5,7,10,'#ffc882');
 rect(17,-19,9,38,'#e6bb78',3);ellipse(-5,0,19,12,body);
 poly(rim,26,-5,220,-8,262,-14,248,-3,159,4,26,6);
 line(white,3,27,3,171,1,221,-3,261,-14);
 line('#486779',2,29,-3,197,-6);
 end();end()
}
function duel(t,hit,playerAge,enemyAge,clash,wound){
 baked('moon',()=>{
 sky(H,'#051e39','#226476','#77b8b3','#ecbd97');
 light(640,208,339,'#dbfff896');ellipse(640,211,134,134,'#efffe4');
 for(let i=0;i<83;i++)ellipse(rnd(i)*1280,rnd(i+96)*339,rnd(i+300)*105,1+rnd(i+13)*4,'#fff3de25');
 mountains(427,190,'#58979d',7);mountains(467,184,'#377784',34);mountains(502,184,'#224c61',76);
 for(let d of [-1,1]){
 group(640+362*d,335,0,d*.7,.7);
 for(let j=0;j<4;j++){
 let v=j*42,a=40+7*j;
 rect(-a*.58,v-20,a*1.16,40,'#143348');
 poly('#112f41',-a*1.6,v-21,-a,v-18,0,v-56,a,v-18,a*1.6,v-21,a*.62,v-9,-a*.62,v-9);
 for(let q=-1;q<=1;q++)rect(q*13-3,v-6,5,11,'#f6b472')
 }
 line('#173849',3,0,-50,0,-82);end();
 }
 rect(0,441,1280,187,gradient(0,441,0,628,'#8bc7c1','#113749'));
 for(let j=0;j<198;j++)rect(1280*rnd(j),441+143*rnd(j+110),75*rnd(j+800),1.6,'#d1ebcf85');
 for(let x=0;x<1300;x+=118)rect(x,467,14,128,'#452136');
 for(let y of [478,531]){rect(0,y,W,12,'#5d2631');rect(0,y,W,3,'#df7956')}
 rect(0,583,W,138,gradient(0,583,0,721,'#a26854','#291f31','#0c1223'));
 for(let x=-80;x<1470;x+=92)line('#28192f',2,x,583,x+(x-640)*.63,720);
 for(let y of [596,626,671])rect(0,y,W,3,'#251c32');
 blossomBranch(-40,285,.65,1.67,32);blossomBranch(1280,284,-.44,1.53,41);
 for(let d of [-1,1]){
 let x=640+d*521;
 let y=d>0?282:238;
 line('#180f20',3,x,46,x,y);
 light(x,y,112,'#ff77468a');ellipse(x,y,37,48,'#fe6842');
 light(x,y,34,'#ffd980');for(let v of [-45,45])rect(x-19,y+v-5,38,10,'#231729',4);
 line('#fa6137',3,x,y+46,x,y+87);for(let j=-3;j<4;j++)line('#b0383190',1.6,x-33,y+j*10,x+33,y+j*10)
 }
 });
 let age=t-hit;
 let bounce=age<0?0:exp(-age*15)*sin(age*115);
 group(640,410+bounce*9,0,1+.022*bounce);c.translate(-640,-410);
 for(let d of [1,-1]){
    const push=wound===d&&age>=0?sin(lim(age/.38)*PI)*67:0;
    const thrust=wound===-d?ease((age+.17)/.17)*(1-ease((age-.04)/.23))*248:0;
    group((thrust-push)*d,0); warrior(t,d,d===1?playerAge:enemyAge,hit);end()
 }
 if(age>=0&&clash)sparks(640,304,age,hit*100,'#ffa635',73,1.27);
 if(age>=0&&wound)sparks(640-wound*295,375,age,hit*100,'#ffb767',31,.82);
 end();
 for(let j=0;j<74;j++){
 let x=(rnd(j)*1470+t*(51+rnd(j+9)*84))%1470-80,y=(rnd(j+71)*850+t*(27+rnd(j+24)*44)+21*sin(t*3+j))%850-30;
 ellipse(x,y,2+rnd(j+3)*7,1+rnd(j+1)*2,j%3?'#ff9487bd':'#ffe6ce9a',cos(t*3+j)*2)
 }
}
