function heart(x,y,r,k){
 group(x,y,0,r);
 c.beginPath();c.moveTo(0,-.51);c.bezierCurveTo(-.45,-1.42,-1.78,-.44,0,1);c.bezierCurveTo(1.78,-.44,.45,-1.42,0,-.51);fill(k);end()
}
function star(x,y,r,k){poly(k,x,y-r,x+r*.22,y-r*.22,x+r,y,x+r*.22,y+r*.22,x,y+r,x-r*.22,y+r*.22,x-r,y,x-r*.22,y-r*.22)}
function crown(x,y,r,k){
 group(x,y,0,r);poly(k,-45,-25,-21,-6,0,-41,21,-6,45,-25,33,14,-33,14);
 rect(-33,18,66,7,k,3);for(let j of [-1,0,1])ellipse(j*45,j===0?-41:-25,5,5,k);end()
}
function roundStroke(x,y,w,h,r,k,l){c.beginPath();c.roundRect(x,y,w,h,r);stroke(k,l)}
function playingCard(x,y,rot,val,front,scale=1,flip=1,suit=0){
 let red=suit<2?'#c3343d':'#133049',gold='#cb943d';
 group(x,y,rot,scale*flip,scale);rect(-84,-117,168,240,'#b79d6a',13);
 rect(-84,-120,168,240,gradient(-48,-120,52,120,'#fffdf0','#f9eccd'),13);
 function pip(x,y,r){
   if(!suit)return heart(x,y,r,red);
   group(x,y,0,r);
   if(suit===1)poly(red,-.8,0,0,-1.15,.8,0,0,1.15);
   else{
     if(suit===2){group(0,-.26,PI,.87);heart(0,0,1,red);end()}
     else for(const [a,b] of [[-.48,.14],[.48,.14],[0,-.52]])ellipse(a,b,.54,.54,red);
     poly(red,0,-.15,-.4,1,.4,1);
   }
   end()
 }
 if(front){
 roundStroke(-78,-114,156,228,9,'#c6a673',1);
 for(let j=0;j<2;j++){
 group(0,0,j*PI);text(val,-60,-91,24,red,'Georgia');pip(-60,-64,11);end()
 }
 if(+val>1&&+val<10){
   const count=Number(val),rows=floor(count/2);
   for(let i=0;i<rows;i++)for(const d of [-1,1])pip(28*d,rows===1?0:122*(i/(rows-1)-.5),17);
   if(count%2)pip(0,0,16);
 }else if(val==='10'){
 for(let i of [-1,1]){
 for(let j of [-3,-1,1,3])pip(i*29,22*j,18);
 pip(0,43*i,18)
 }
 }else if(val==='A'){
 for(let j=0;j<44;j++) {group(0,0,j*TAU/44);line('#ce9739',1.5,0,-47,0,j%2?-54:-62);end()}
 pip(0,-2,52)
 }else{
 roundStroke(-43,-78,86,156,38,gold,2);
 rect(-38,-73,76,146,'#133945',33);
 for(let j of [0,1]){
 group(0,0,j*PI);
 if(val==='K')crown(0,-43,.49,'#ffcb67');else if(val==='Q'){star(0,-44,21,'#ffc669');heart(0,-43,9,red)}else{line('#ffca66',3,-17,-34,0,-57,17,-34);heart(0,-38,12,red)}
 end()
 }
 text(val,0,1,38,'#ffeca5','Georgia');heart(0,-95,10,red);heart(0,95,10,red)
 }
 }else{
 rect(-77,-113,154,226,'#7b1734',8);
 roundStroke(-70,-106,140,212,6,'#ffd683',2);
 roundStroke(-64,-100,128,200,4,'#f3b968',1);
 for(let i=-3;i<=3;i++)for(let j=-5;j<=5;j++)star(i*18,j*18,3.5,'#ce7050');
 for(let i=0;i<4;i++){group(0,0,PI*.5*i);poly('#e3a455',0,-57,32,-32,57,0,0,0);end()}
 ellipse(0,0,40,40,'#143b40');ring(0,0,37,37,'#fff0aa',2);crown(0,1,.58,'#fff0aa')
 }
 end()
}
function chip(x,y,value,z,rot){
 let k=['#c43249','#215488','#13202b'][value],dark=['#731837','#0b2a51','#050d16'][value];
 group(x,y,0,z,z*.74);ellipse(0,9,39,39,dark);
 ellipse(0,0,39,39,k);ring(0,0,36,36,'#ebb776',1.3);
 for(let i=0;i<8;i++){group(0,0,rot+i*PI/4);rect(-6,27,12,11,'#fff1c8');end()}
 ellipse(0,0,24,24,'#faeac4');ring(0,0,20,20,k,1.5);text(['5','25','100'][value],0,1,17,k,'Georgia');end()
}
function table(d,clean){
 const gold='#f8d792',t=d.t;
 baked('velvet',()=>{
   sky(720,'#02151c','#045343','#031c20');light(640,351,759,'#248362',.6);
   for(let i=0;i<45000;i++)rect(W*rnd(i),H*rnd(92032+i),rnd(i+723)*3.2,.9,i%2?'#b9e9c015':'#05171723');
   for(let r of [475,481,493])ring(640,369,r*1.81,r*.77,'#d5b87086',r===481?2:1);
   for(const side of [-1,1]){
     group(640,0,0,side,1);
     line(gold,1,170,70,382,70,397,56,440,56);line(gold,1,195,64,375,64,392,50,432,50);
     star(175,70,7,gold);
     line(gold,1,36,345,388,345);star(388,345,8,gold);end();
   }
   crown(640,345,.5,gold);
   text('V E L V E T   2 1',640,66,32,gold,'Georgia');
   for(let z=0;z<3;z++)for(let j=0;j<6+z*2;j++)chip(86+65*z,591+8*z-j*6,z,.82,.17*j);
   for(let j=0;j<8;j++)playingCard(1109+j,192-j*2,.31,'',false,.61);
   for(let y of [214,481])for(let side of [-1,1]){
     roundStroke(640+side*80-68,y-98,136,196,12,'#ead3824a',1.6);star(640+side*80,y,14,'#f9d77f50');
   }
 });
 if(!clean)label(tr('wins')+'   '+d.points+' / '+d.round,1124,39,24,gold,254);
 if(d.status==='ready'){
   for(let j=-2;j<=2;j++)playingCard(640+135*j,349+12*j*j,j*.115,['10','J','Q','K','A'][j+2],true,1.1);
   if(!clean)label(tr('rule'),640,588,31,white,970);
   return;
 }
 function hand(cards,y,scoreY){
   const n=cards.length,step=min(157,593/max(1,n-1));
   const visible=cards.filter(k=>t>k.turn+.118);
   const value=visible.length?score(visible):'–';
   text(String(value)+(visible.some(k=>k.rank===1)&&value===21?' ★':''),152,scoreY,48,white,'Georgia');
   for(let i=0;i<n;i++){
     const card=cards[i],u=lim((t-card.born)/.29),p=ease(u);
     const v=ease((t-card.turn)/.24),bump=sin(v*PI);
     const prev=n>1&&i<n-1?min(157,593/max(1,n-2))*(i-(n-2)/2):0;
     const dest=lerp(prev,step*(i-(n-1)/2),ease((t-cards[n-1].born)/.24));
     const x=lerp(1113,640+dest,p),yy=lerp(175,y,p)-68*sin(u*PI)-bump*27;
     const rot=lerp(.31,.013*(i-n/2),p),w=max(.016,abs(cos(v*PI))),size=.61+.22*p+.105*bump;
     ellipse(x+6,yy+14,88*w*size,113*size,'#00111876',rot);
     const face=card.rank===1?'A':card.rank>10?'JQK'[card.rank-11]:String(card.rank);
     playingCard(x,yy,rot,face,v>=.5,size,w,card.suit);
   }
 }
 if(!clean){label(tr('dealer'),152,164,24,gold,230);label(tr('you'),152,396,24,gold,230)}
 hand(d.house,214,219);hand(d.you,481,452);
 if(!clean&&d.result){
   group(640,344,0,.94+.06*ease((t-d.banner)*6));
   rect(-135,-31,270,62,'#04272b',16);roundStroke(-135,-31,270,62,16,gold,2);
   label(tr(d.result),0,0,30,gold,245);end()
 }
 for(let j=0;j<d.coins.length;j++){
   const q=d.coins[j],u=lim((t-q.time)/.32);
   const x=lerp(q.win?1100:199,q.win?305:1045,ease(u)),y=lerp(q.win?351:525,q.win?572:327,ease(u))-110*sin(u*PI);
   chip(x,y-j*8,j%3,.95,3.7*u)
 }
 if(!clean&&d.status==='choose'){
   label('H  '+tr('hit'),1128,450,24,gold,215);
   label('S  '+tr('stand'),1128,497,24,gold,215);
 }
 if(!clean&&d.status==='house')text(tr('turn'),640,659,27,gold);
 if(!clean&&d.status==='dealing')text(tr('dealing'),640,659,27,gold);
}


function score(cards){
 let total=0,aces=0;
 for(const {rank} of cards){if(rank===1)aces++;total+=min(rank,10)}
 return total+(aces&&total<=11?10:0);
}
function newWorld(emit,random=Math.random){
 const keys={Enter:'canvas',Space:'canvas',KeyH:'hit',KeyS:'stand'};
 const d={t:0,status:'ready',round:0,points:0,you:[],house:[],result:'',coins:[],banner:0};
 let deck=[],queue=[];
 function at(offset,fn){queue.push({time:d.t+offset,fn});queue.sort((a,b)=>a.time-b.time)}
 function drawTo(hand,hidden=false){
   const card={...deck.pop(),born:d.t,turn:hidden?Infinity:d.t+.09};hand.push(card);
   const side=hand===d.you?-.31:.31;
   emit('deal',side);at(.23,()=>emit('place',side,.82));
 }
 function settle(){
   const you=score(d.you),house=score(d.house);
   const won=you<=21&&(house>21||you>house),draw=you===house&&you<=21;
   d.banner=d.t;d.status='pay';
   d.result=draw?'push':won?you===21?'twentyOne':'victory':you>21?'bust':'dealerWins';
   if(won)d.points++;
   for(let j=0;j<(draw?1:4);j++)at(.1+j*.135,()=>{
     d.coins.push({time:d.t,win:won});emit(j%2?'token':'payout',won?-.57:.52,.9);
   });
   at(.89,()=>{d.status='result'});
 }
 function dealer(){
   if(score(d.house)<17&&score(d.you)<=21){
     drawTo(d.house);at(.61,dealer);
   }else settle();
 }
 function stand(){
   d.status='house';d.house[1].turn=d.t;emit('flip',.34);at(.57,dealer);
 }
 function choice(){if(score(d.you)>=21)stand();else d.status='choose'}
 function start(){
   d.status='dealing';d.coins=[];d.result='';d.you=[];d.house=[];d.round++;
   deck=Array.from({length:52},(_,i)=>({rank:i%13+1,suit:floor(i/13)}));
   for(let i=51;i>0;i--){let k=floor(random()*(i+1));[deck[i],deck[k]]=[deck[k],deck[i]]}
   emit('collect',.58);
   at(.21,()=>emit('token',-.71));
   for(let j=0;j<4;j++)at(.43+.33*j,()=>drawTo(j%2?d.house:d.you,j===3));
   at(1.89,choice);
 }
 function action(key){
   if(['ready','result'].includes(d.status)&&['canvas','again','deal'].includes(key))start();
   else if(d.status==='choose'){
     if(key==='hit'||key==='canvas'){d.status='drawing';drawTo(d.you);at(.57,choice)}
     if(key==='stand')stand();
   }
 }
 function step(){
   d.t+=1/60;
   while(queue.length&&queue[0].time<=d.t+1e-7)queue.shift().fn();
 }
 const buttons=()=>({ready:['deal'],choose:['hit','stand'],result:['again']}[d.status]||[]);
 return {keys,action,step,draw:clean=>table(d,clean),buttons,get data(){return d}};
}
