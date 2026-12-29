// Original procedural art and fixed-time trajectories. Contact timestamps also drive audio.
const Court=(()=>{
 const canvas=document.querySelector('#view'),ctx=canvas.getContext('2d');
 const sports=['篮球','足球','网球','乒乓球','高尔夫'],actions=['跳投','射门','回球','对拉','挥杆'];
 const titles=['HOOPS','GOAL','TENNIS','RALLY','GOLF'],lime='#e1ff79',white='#fffce9',ink='#101e2a';
 let c=ctx,seed=714;
 const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296),cache=[];
 const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
 function fill(s){c.fillStyle=s;c.fill()}
 function grad(y,h,...a){const g=c.createLinearGradient(0,y,0,y+h);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
 function box(x,y,w,h,s,r=0){c.fillStyle=s;if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)}
 function oval(x,y,a,b,s){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);fill(s)}
 function line(s,w,...a){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=s;c.stroke()}
 function poly(s,...a){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();fill(s)}
 function at(x,y,rot,fn){c.save();c.translate(x,y);c.rotate(rot);fn();c.restore()}
 function label(str,x,y,n,color=white,align='left',font='system-ui'){c.fillStyle=color;c.font='bold '+n+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)}
 function sky(){
   box(0,0,1024,335,grad(0,290,'#4b9ce4','#a9e5e9','#fff3c8'));
   for(let j=0;j<8;j++){
     let x=rng()*1100,y=73+rng()*110;
     for(let i=0;i<7;i++)oval(x+i*21,y,32,5+rng()*18,'#fffff3a0');
   }
   oval(798,93,39,39,'#fffed0');
 }
 function trees(y,col,h=60){
   for(let i=0;i<46;i++){
     let x=-20+i*24,t=h*(.38+rng());
     box(x-4,y-t*.68,8,t*.68,col);oval(x,y-.7*t,13+rng()*28,t*.52,col);
   }
 }
 function stands(y,n,colors){
   box(0,y,1024,n*17,'#243847');
   for(let i=0;i<n;i++){
     box(0,y+i*17,1024,3,'#415065');
     for(let j=0;j<96;j++){if(j%19<3)continue;
       const x=j*11+(i%2)*4,Y=y+12+17*i;
       box(x-4,Y,9,6,colors[Math.floor(rng()*colors.length)],2);
       oval(x,Y-3,3.6,4,'#e1b182');
     }
   }
 }
 function banner(y,s){
   box(0,y,1024,33,s);
   for(let i=-2;i<1080;i+=206){
     for(let j=0;j<3;j++)poly(lime,i+8*j,y+22,i+5+8*j,y+10,i+10+8*j,y+10,i+5+8*j,y+22);
     label('SOUND  /  PLAY',i+35,y+17,15,white,'left','monospace');
   }
 }
 function floor(y,a,b){
   box(0,y,1024,576-y,grad(y,576-y,a,b));
   for(let i=0;i<15;i+=2)poly('#ffffff10',i*75-86,y,i*75-11,y,(i-7)*158+540,576,(i-8)*158+540,576);
 }
 function basket(){
   box(0,0,1024,576,grad(0,320,'#132c48','#4e6983'));
   for(let i=0;i<10;i++){
     const x=i*119-20;box(x,45,108,180,grad(50,190,'#8fb9d7','#ffda90','#f69b6c'));
     for(let b=0;b<7;b++){const h=15+rng()*60;box(x+b*15,225-h,16,h,'#50475c68')}
     for(let j=1;j<3;j++)box(x+j*36,45,4,180,'#24425c');
     box(x,130,108,5,'#24425c');line('#2d455f',8,x,46,x+52,0,x+100,46);
   }
   box(0,32,1024,12,'#122638');
   for(let x=26;x<1000;x+=173){box(x,22,109,7,'#fffdcf',3);box(x-6,17,121,17,'#fff7df32',6)}
   stands(222,6,['#c95840','#45778e','#acbac5','#eed6b3','#185877']);banner(322,'#20354c');
   floor(355,'#ffc379','#bb6538');
   for(let i=-16;i<=16;i++)line('#7b3b2538',1,520+i*46,356,520+i*97,576);
   for(let j=0;j<9;j++)line('#7b3b2538',1,0,355+j*(7+j*2.5),1024,355+j*(7+j*2.5));
   poly('#d8502e',629,382,914,382,1120,576,510,576);
   line(white,4,500,581,627,382,914,382,1116,576);
   line(white,4,0,381,1024,381);
   for(let i=0;i<8;i++)poly('#fff8bb32',i*134,353,72+i*134,353,i*134-165,576,i*134-277,576);
   oval(868,412,104,15,'#642c263e');
   box(878,110,27,301,'#203441');box(869,272,46,141,'#192737',8);box(869,272,9,136,'#455c6a',6);
   line('#142633',15,894,234,811,140,877,141);box(713,91,139,112,'#112d3c',7);
   box(719,97,127,100,'#acd6dece',3);box(726,105,113,86,'#eff6ea',2);box(731,110,103,76,'#416381');
   box(750,138,64,49,'#fffded');box(755,143,54,40,'#426682');
   box(771,187,45,8,'#9a3b1d',3);
 }
 function soccer(){
   sky();stands(155,7,['#1864ae','#edc576','#eb6158','#ffffe0','#9ba6c1']);banner(273,'#152e52');
   for(const x of [98,888]){
     box(x,71,7,84,'#2a455f');box(x-34,54,81,35,'#354e6b');
     for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)box(x+i*11,58+j*10,8,7,'#fffdec');
   }
   floor(303,'#6abb58','#248651');
   line('#effaff',4,0,431,166,343,858,343,1024,431);
   line(white,4,0,430,1024,430);oval(510,401,9,3,white);
   poly('#12283642',268,340,753,340,752,165,268,165);
   for(let x=269;x<765;x+=13)line('#ebfff1b5',1,x,166,x,339);
   for(let y=166;y<340;y+=11)line('#ebfff1ca',1,268,y,754,y);
   line('#253f43',12,264,346,264,159,759,159,759,346);
   line(white,9,266,346,266,159,757,159,757,346);
   poly('#183f3777',763,340,822,360,818,360,280,349,264,343);
 }
 function net(x1,y1,x2,y2,h){
   poly('#121b2b9e',x1,y1,x2,y2,x2,y2+h,x1,y1+h);
   for(let i=0;i<1;i+=.065){const x=mix(x1,x2,i),y=mix(y1,y2,i);line('#ffffff80',1,x,y,x,y+h)}
   for(let i=8;i<=h;i+=8)line('#ffffff6b',1,x1,y1+i,x2,y2+i);
   line(white,5,x1,y1,x2,y2);for(let [x,y] of [[x1,y1],[x2,y2]])line(ink,9,x,y-8,x,y+h+3);
 }
 function tennis(){
   sky();trees(225,'#287265',90);trees(235,'#135553',50);
   box(0,215,1024,71,'#006454');banner(235,'#096155');
   floor(286,'#f3a55b','#ae4424');poly('#d96a40',194,308,830,308,1160,518,-136,518);
   for(let i=0;i<5;i++){const x=194+i*159;line(white,4,x,308,(i-2)*323+512,518)}
   for(const y of [308,338,389,461,518]){
     const l=194-(y-308)*1.57;
     line(white,4,l,y,1024-l,y);
   }
   net(510,229,526,403,85);
 }
 function pong(){
   box(0,0,1024,576,grad(0,430,'#07192e','#20465a','#102539'));
   for(let x=-130;x<1160;x+=171){
     poly('#80edff13',x,32,x+82,32,x+231,379,x-115,379);box(x,25,83,6,'#acf6fc',3);
     line('#74cbde22',2,x,26,x,224)
   }
   label('TABLE    /    05',512,143,56,'#9ff5ff28','center','monospace');
   stands(191,5,['#2d6780','#7eb2bd','#aa3b57','#494c6a']);banner(273,'#4d239c');
   floor(306,'#8a3655','#491f39');oval(512,479,467,48,'#361c39c2');
   for(let x of [221,370,645,796]){line('#13263b',17,x,385,x-17,490);line('#607692',4,x-4,400,x-19,490)}
   poly('#132e54',84,405,940,405,940,425,84,425);
   poly('#f5fff9',202,294,822,294,940,405,84,405);
   poly(grad(299,105,'#1697db','#0860bf'),202,298,822,298,926,400,98,400);
   line(white,3,146,347,875,347);line('#7fbdd4',2,84,410,940,410);
   net(504,231,525,342,66);
 }
 function golf(){
   sky();
   poly('#709fa0',0,278,0,187,104,128,204,186,328,139,427,201,567,117,625,145,700,115,860,211,911,171,1024,215,1024,341);
   poly('#447e74',0,193,176,232,312,192,459,222,657,177,883,218,1024,180,1024,338,0,338);
   trees(274,'#195746',63);floor(267,'#b4d259','#387d41');
   oval(286,373,398,49,'#5497a5');oval(214,374,167,2,'#f1f7c580');
   oval(813,381,232,57,'#ffe2a6');oval(789,343,247,51,'#73ac45');
   oval(742,334,248,49,'#abdf61');oval(742,335,242,44,'#a3d95c');
   line('#65933f',3,745,341,863,359);oval(745,341,17,5,'#41672c');oval(745,339,16,4,ink);
   line(white,4,745,139,745,337);poly('#fc4643',746,137,837,159,746,182);
   label('5',769,159,22,white,'center');oval(164,551,462,143,'#78be41');
   for(let k=0;k<580;k++){let x=rng()*690,y=451+rng()*131;line('#578e352e',2,x,y,x+2,y-6)}
   line('#fdfefe',6,232,465,232,431);
 }
 function bg(i){
   if(!cache[i]){
     const cv=cache[i]=document.createElement('canvas');cv.width=1024;cv.height=576;c=cv.getContext('2d');seed=321;
     [basket,soccer,tennis,pong,golf][i]();
     box(0,0,1024,160,grad(0,160,'#04122672','#04122600'));
     box(0,416,1024,160,grad(416,160,'#04122600','#041226ac'));c=ctx;
   }
   c.drawImage(cache[i],0,0);
 }
 function ball(i,x,y,r,rot){
   at(x,y,rot,()=>{
     const cols=[['#ffa940','#e95a15'],['#fffefa','#e5e9e8'],['#fcff67','#bfd623'],['#fffbe8','#ffca65'],['#fff','#dde7e1']][i];
     const g=c.createRadialGradient(-r*.38,-r*.42,.4,0,0,r);
     g.addColorStop(0,cols[0]);g.addColorStop(.77,cols[1]);g.addColorStop(1,['#903018','#8999a6','#839512','#c87331','#a3b0c1'][i]);
     oval(0,0,r,r,g);c.clip();c.scale(r,r);
     if(i===0||i===2){
       const col=i===0?'#381e23':'#fff';
       if(!i){line(col,.055,-1,0,1,0);line(col,.055,0,-1,0,1)}
       for(let j of [-1,1]){
         c.beginPath();c.moveTo(j*.78,-.88);c.bezierCurveTo(j*.16,-.56,j*.16,.56,j*.78,.88);
         c.strokeStyle=col;c.lineWidth=i?.092:.05;c.stroke();
       }
     }
     if(i===1){
       for(let j=0;j<5;j++){
         at(0,0,j*Math.PI*.4,()=>{line('#122339',.035,0,-.2,0,-.74);poly(ink,-.28,-1,-.23,-.74,0,-.62,.23,-.74,.28,-1)});
       }
       poly(ink,0,-.35,.33,-.11,.21,.29,-.21,.29,-.33,-.11)
     }
     if(i===4)for(let a=-4;a<5;a++)for(let b=-4;b<5;b++)oval(a*.23+(b%2)*.11,b*.22,.063,.065,'#53628238');
     oval(-.33,-.47,.26,.112,'#ffffff33')
   });
 }
 // Nodes hold time, projected centre, apparent radius and the parabola height on approach.
 const strong=['重运跳投','大力抽射','甜区重击','正手扣杀','挥杆'];
 const ordinary=['basket_bounce','soccer_kick','tennis_hit','ping_hit'];
 const heavy=['basket_pound','soccer_drive','tennis_sweet','ping_smash'];
 function contact(i,power,extra=false){
   return !power?ordinary[i]:extra&&i===2?'nc_tennis':extra&&i===3?'nc_ping':heavy[i];
 }
 function make(i,error=0,power=true,extra=false){
   power=power&&i<4;
   const strike=contact(i,power,extra);
   const win=Math.abs(error)<=1,miss=error<0?-1:1;
   const events=[],nodes=[];
   function sound(t,id,gain=1,x=512){events.push({t,id:'sport_'+id,power,gain,x:(x-512)/740})}
   function knot(t,x,y,r,h,id,gain){nodes.push({t,x,y,r,h});if(id)sound(t,id,gain,x)}
   if(i===0){
     knot(0,206,320,52,0);
     if(power){
       knot(.083,214,407,50,0,strike);
       knot(.241,239,269,48,37);
       knot(.417,258,393,47,36,strike,1.08);
       knot(.56,284,283,43,28);
     }else{
       knot(.135,214,409,50,0,strike);knot(.335,231,286,45,28);
     }
     sound(power ? .52 : .26,'shoe_squeak',.48,238);
     const x=win?761+error*7:miss<0?636:884;
     knot(1.038,x,194,24,139,win?'basket_net':null,1.15);
     knot(1.36,x+8,388,25,0,'basket_bounce',.66);
     knot(1.66,x-40,309,26,32);
   }else if(i===1){
     const x=win?512+error*193:512+miss*384;
     knot(0,512,399,53,0);knot(.116,512,399,53,0,strike,1.14);
     knot(power ? .53 : .75,x,245,24,power?44:69,win?'soccer_net':null,1.04);
     knot(1.1,x+miss*12,321,21,1);knot(1.6,x-miss*30,317,23,28);
   }else if(i===2||i===3){
     const p=i===3,r=p?13:21,h=p?74:118,landing=p?334:347;
     const hit=p?'ping_soft':'tennis_hit',bounce=p?'ping_table':'tennis_bounce';
     knot(0,231,197,r,0);knot(.083,171,244,r,0,power?strike:hit);
     if(win){
       knot(.45,687+error*59,landing,r-2,h,bounce,.88);
       knot(.66,862,232,r,30,p?'ping_hard':hit,.94);
       knot(1.02,320,landing+10,r,h,bounce,.93);
       knot(1.18,172,241,r+1,21,power&&extra&&p?'nc_ping_pop':strike, power?1.08:1);
       knot(power?1.425:1.565,748,landing,r-1,power?h*.51:h,bounce,.83);
       if(power)knot(1.64,1120,landing-46,r-2,56);
     }else if(miss>0){
       knot(.7,1137,306,r-4,149);
     }else{
       knot(.383,417,landing+24,r,45,bounce,.8);knot(.48,497,301,r,11);
       knot(.68,374,landing+14,r,12,bounce,.55);knot(1.013,222,landing+21,r-1,34,bounce,.37);knot(1.51,-36,508,r,9);
     }
   }else{
     const x=win?709+error*18:miss<0?536:972;
     knot(0,232,413,22,0);knot(.142,232,413,22,0,'golf_hit');sound(.012,'golf_swing',.42,230);
     knot(.93,x-35,330,9,215);knot(1.092,x,329,9,14);
     knot(1.27,win?745:x+21,333,8,0,win?'golf_cup':null,.97);
     knot(1.38,win?745:x+30,win?343:333,win?0:8,0);
   }
   return {i,error,win,power,extra,events:events.sort((a,b)=>a.t-b.t),nodes};
 }
 function sample(nodes,t){
   let b=nodes.findIndex(n=>n.t>=t);
   if(b<=0)return b===0?nodes[0]:nodes.at(-1);
   const f=nodes[b-1],l=nodes[b],u=clamp((t-f.t)/(l.t-f.t));
   return {x:mix(f.x,l.x,u),y:mix(f.y,l.y,u)-4*l.h*u*(1-u),r:mix(f.r,l.r,u)}
 }
 function racquet(x,y,side,ping,power){
   at(x+side*22*power,y,side*(.45-power*.8),()=>{
     c.scale(side,1);
     line('#15202b',22,0,41,-8,126);line('#ceb68e',15,0,43,-8,116);
     for(let i=0;i<6;i++)line('#413947',3,-14,69+i*7,1,72+i*7);
     if(ping){
       oval(-6,0,40,55,'#efbe78');oval(0,0,39,55,side===1?'#ed3548':'#14202c');oval(-3,-7,25,39,'#ffffff12');
     }else{
       oval(0,0,47,72,'#182738');oval(0,0,44,68,side===1?'#ccfb38':'#e43f2a');oval(0,0,39,62,'#36434cb5');c.clip();
       for(let k=-7;k<=7;k++){line(white,1,k*8,-68,k*8,68);line(white,1,-49,k*9,48,k*9)}
     }
   })
 }
 function draw(plan,t,options={}){
   const {i,nodes,win,power}=plan,{score=0,attempts=0,marker=0,half=.142,zone=.5,idle=false,film=false,mode='B'}=options;
   bg(i);
   const n=sample(nodes,t),{x,y,r}=n;
   const punch=(t0,d=.10)=>Math.exp(-Math.pow((t-t0)/d,2));
   const sw=win?punch(1.105,.12):0;
   if(i===0){
     for(let j=0;j<10;j++){
       const xx=718+9.6*j;
       line('#fffdea',2,xx,195,738+j*5+sw*16,251+sw*15);
       line('#fffdea',1.7,xx,196,780-j*5+sw*16,251+sw*15);
     }
     oval(761,195,47,7,'#81351f');oval(761,195,43,4,'#2a2731');
   }
   if(i===1){
     if(win&&t>nodes[2].t){
       const p=punch(nodes[2].t+.075,.096);
       for(let j=0;j<9;j++){
         const xx=nodes[2].x,yy=nodes[2].y,a=Math.PI*2*j/9;
         line('rgba(255,255,255,'+p*.7+')',2,xx+13*Math.cos(a),yy+13*Math.sin(a),xx+(25+45*p)*Math.cos(a),yy+(25+45*p)*Math.sin(a));
       }
     }
     if(t<.26)at(455+100*punch(.129,.049),529-78*punch(.126,.06),-.55,()=>{
       box(-44,-7,112,45,'#112941',15);box(-38,23,107,8,'#8cc539',4);for(let j=0;j<4;j++)line(white,3,-19+9*j,-5,-22+9*j,11)
     });
   }
   if(i===2||i===3){
     racquet(114,244,1,i===3,idle?0:punch(.083)+(win?punch(1.18):0));
     racquet(909,224,-1,i===3,idle||!win?0:punch(.66));
   }
   if(i===4&&t<.48){
     at(116,176,1.19-2.36*clamp(t/.197),()=>{
       line('#253649',10,0,0,0,263);line('#dce6ea',5,-2,3,-2,253);
       box(-20,239,65,32,'#243442',12);box(-19,244,57,7,'#91a5b0',4);
     });
   }
   const floorY=[444,453,i===2?380:359,361,455][i];
   const gy=i===4?mix(454,342,clamp(t/.94)):i===1?mix(451,342,clamp(t/nodes[2].t)):i===0?mix(454,413,clamp(t/1.1)):floorY;
   if(r>0)oval(x,gy,r*1.4,r*.26,'#09172a47');
   if(t>.07)for(let j=6;j>0;j--){
     let last=sample(nodes,t-j*.013);c.globalAlpha=(7-j)*.032;oval(last.x,last.y,last.r*(1-j*.1),last.r*(1-j*.1),white);c.globalAlpha=1;
   }
   if(r>0.6)ball(i,x,y,r,Math.max(0,t-.09)*(i===1?-10:7));
   if(i===0){
     line('#ab3218',10,716,195,807,195);line('#ff7941',6,716,193,807,193);
     if(y>183&&y<263&&win)for(let j=1;j<=7;j++)line('#fff8',2,716+j*11,198,734+j*6+sw*16,252+sw*14)
   }
   if(!idle&&win&&t>1.26){
     let h=clamp((t-1.26)/.35);
     for(let k=0;k<16;k++){const a=k*2.4,rr=22+h*(60+k*3);
       at(x+rr*Math.cos(a),y-42+rr*Math.sin(a),a+5*h,()=>box(-2,-5,5,10,k%3?lime:white,1))}
   }
   box(24,21,211,59,'#0c1c2be8',14);box(36,32,40,37,lime,8);
   label('0'+(i+1),56,51,20,ink,'center','monospace');label(sports[i],88,51,24);
   label(titles[i],223,52,13,'#b5c3ca','right','monospace');
   box(826,21,174,59,'#0c1c2be8',14);
   label('命中',843,51,18,'#bed0d5');label(score+' / '+attempts,977,51,25,lime,'right','monospace');
   if(!film){
     box(244,474,536,78,'#0b1a25eb',17);
     if(idle){
       label('指针进入亮区时，点击'+(power?strong[i]:actions[i]),512,497,20,white,'center');
       box(278,518,468,12,'#465563',6);box(278+468*(zone-half),518,936*half,12,lime,6);
       box(274+marker*468,511,8,26,'#fff',4);
     }else{
       label(t<1.24?(power?strong[i]:actions[i])+'中…':win?(options.replay?'好球 · 重听':'好球！ +1'):'差一点，再试一次',512,511,26,win?lime:white,'center');
     }
     box(24,500,139,43,'#0c1c2be8',11);
     label(mode==='B'?'B   实录版':'A   合成声',93,521,19,mode==='B'?lime:'#ffce90','center');
   }else{
     box(356,483,312,58,'#0c1c2be8',15);
     label(['重运两次  /  空心入网','大力抽射  /  球网振动','甜区重击  /  落地','正手扣杀  /  落台','挥杆  /  入洞'][i],512,513,21,white,'center')
   }
 }
 return {make,draw,sports,actions,strong,contact};
})();
