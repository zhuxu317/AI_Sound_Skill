// Live input and the demo reel share this event mixer.
function swordMixer(ctx,ref,random=Math.random){
 const kit=GameSFX.create({context:ctx,output:ref,volume:.74,maxVoices:14,random});
 const tones=new Map();
 function tone(swing,hurt,t){
   const o=ctx.createOscillator(),a=ctx.createGain(),dur=swing?.2:hurt?.23:.68;
   o.type=swing?'triangle':'sine';
   o.frequency.setValueAtTime(swing?216:hurt?183:1770,t);
   o.frequency.exponentialRampToValueAtTime(swing?513:hurt?66:1220,t+dur);
   a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(swing?.054:hurt?.19:.128,t+.001);
   a.gain.exponentialRampToValueAtTime(.0001,t+dur);
   tones.set(o,a);o.onended=()=>{tones.delete(o);o.disconnect();a.disconnect()};
   o.connect(a).connect(ref);o.start(t);o.stop(t+dur);
 }
 function cue(id,mode,when=ctx.currentTime){
   const pan=id==='swing'?.23:id==='counter'?-.13:0;
   const takes=[];
   if(mode==='A')tone(id==='swing',id==='wound',when);
   else {
     const shared={swing:[['swing',.49]],wound:[['foley_thump',1.05]]};
     const steel={
       guard:[['metal',.75],['metal_heavy',.37]],
       perfect:[['metal',1],['metal_heavy',.45],['foley_ring',.34]],
       counter:[['metal_heavy',1.1],['metal',.6]],
       finish:[['metal_heavy',1.22],['metal',.81],['foley_ring',.53]]
     };
     for(const [name,gain] of shared[id]||steel[id]){
       const h=kit.play(name,{pan,gain,when});takes.push({name,take:h?h.variant+1:null});
     }
   }
   return takes;
 }
 function stopAll(){
   kit.stopAll();
   for(const [osc,a] of tones){
     const t=ctx.currentTime;
     a.gain.cancelScheduledValues(t);
     a.gain.setTargetAtTime(0,t,.003);osc.stop(t+.02);
   }
 }
 return {cue,stopAll};
}
(()=>{
 const state={mode:'B',profile:0,volume:.48};
 const send=obj=>{if(parent!==window)parent.postMessage({type:'field-test',game:'duel',...obj},'*')};
 const tr=UI.t, $=id=>document.getElementById(id);
 let ctx,master,kit,count=0;
 function enable(){
   if(!ctx){
     ctx=new (window.AudioContext||window.webkitAudioContext)();
     master=ctx.createGain();
     const stop=ctx.createDynamicsCompressor();
     stop.threshold.value=-5;stop.knee.value=2;stop.ratio.value=14;stop.attack.value=.002;
     master.gain.value=state.volume;
     master.connect(stop).connect(ctx.destination);
     kit=swordMixer(ctx,master);
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 function set(m){
   if(['A','B'].includes(m.mode)&&m.mode!==state.mode){
     kit?.stopAll();state.mode=m.mode;
   }
   if(Number.isFinite(m.volume))state.volume=lim(m.volume);
   if(ctx)master.gain.setTargetAtTime(document.hidden?0:state.volume,ctx.currentTime,.007);
   for(const id of ['a','b'])$(id).setAttribute('aria-pressed',String(state.mode===id.toUpperCase()));
   send({state});
 }
 function sound(id){
   const takes=kit.cue(id,state.mode);
   send({event:id,count:++count,mode:state.mode,takes});
 }
 let phase='intro',time=0,hit=-5,begin=0,deadline=0,player=-5,enemy=-5,wait=0,until=0;
 let lives=3,foe=5,combo=0,score=0,turn=0,clash=false,wound=0,block='',warn=false,message='';
 const moves=[1.6,1.34,1.1,1.52,1.21,1.42,.98];
 function next(){
   begin=time;deadline=begin+moves[turn++%moves.length];phase='wait';
   warn=false;block='';wait=0;
 }
 function impact(id){
   hit=time;wound=id==='wound'?1:0;clash=!wound;
   sound(id);
 }
 function action(key){
   enable();
   if(phase==='intro'||phase==='over'){
     lives=3;foe=5;score=combo=turn=0;hit=-5;player=enemy=time+.15;
     phase='draw';sound('swing');return;
   }
   if(phase==='counter'&&key!=='Space'){
     phase='strike';player=enemy=time+.15;sound('swing');return;
   }
   if(phase!=='wait'||time<wait||block)return;
   const left=deadline-time;
   if(left>.35||key==='KeyJ'){
     player=time+.1;wait=time+.38;sound('swing');return;
   }
   block=left<=.14?'perfect':'guard';player=deadline;
 }
 function update(){
   if(phase==='draw'&&time>=player){
     impact('perfect');message='draw';phase='recover';until=time+.58;
   }else if(phase==='wait'){
     if(!warn&&time>=deadline-.19){sound('swing');warn=true}
     if(time<deadline)return;
     enemy=deadline;
     if(block){
       impact(block);combo++;score+=block==='perfect'?150:75;
       phase='counter';until=time+.87;message=block==='perfect'?'perfect':'block';
     }else{
       lives--;combo=0;impact('wound');message='wound';phase='recover';until=time+.68;
     }
   }else if(phase==='counter'&&time>=until)next();
   else if(phase==='strike'&&time>=player){
     foe--;score+=100+combo*25;
     impact(foe?'counter':'finish');phase='recover';until=time+(foe?1.06:1.55);message=foe?'counter':'finish';
   }else if(phase==='recover'&&time>=until){
     if(lives&&foe)next();else phase='over';
   }
 }
 const mint='#93f6dc',gold='#ffdb99',red='#ff8d77';
 function hud(){
   rect(0,0,W,92,gradient(0,0,0,92,'#03121ded','#03121d00'));
   text(tr('you'),42,37,24,white,'Avenir Next','left');
   text(tr('rival'),1238,37,24,white,'Avenir Next','right');
   for(let i=0;i<3;i++)rect(212+i*62,29,55,13,i<lives?red:'#586373',4);
   for(let i=0;i<5;i++)rect(1014-i*45,29,39,13,i<foe?mint:'#586373',4);
   text(score+'   ·   '+combo+' × '+tr('block'),640,38,25,white);
   let label='',sub='',hint='',color=white,bar=0;
   switch(phase){
     case 'intro':label=tr('play');sub=tr('space');hint=tr('start');break;
     case 'over':label=tr(foe?'lose':'win');sub=String(score);hint=tr('restart');break;
     case 'wait':{
       const left=deadline-time,ready=left<=.35;
       label=tr(block?'block':time<wait?'missed':ready?'block':'wait');
       sub=block?'✓':ready?tr('space'):tr('swordHint');
       hint=tr('space')+'  /  '+tr('block')+'       ·       J  /  '+tr('counter');
       bar=lim((time-begin)/(deadline-begin));color=ready?gold:white;break;
     }
     case 'counter':label=tr('counter');sub=tr(message);hint='J   /   '+tr('counter');color=mint;bar=lim((until-time)/.87);break;
     case 'strike':label=tr('counter');hint=label;break;
     case 'draw':label=tr('draw');hint=tr('swordHint');break;
     default:label=tr(message);hint=foe&&lives?tr('swordHint'):tr(foe?'lose':'win');color=wound?red:gold;
   }
   const arc=(from,to,col,w)=>{c.beginPath();c.arc(640,211,126,-PI*.5+TAU*from,-PI*.5+TAU*to);stroke(col,w)};
   arc(0,1,'#244c5c44',10);
   if(phase==='wait')arc(1-.35/(deadline-begin),1,'#ec9a3c',12);
   if(bar)arc(0,bar,phase==='counter'?'#1d9886':'#183951',9);
   text(label,640,sub?196:210,label.length>3?44:53,'#0f3244');
   if(sub)text(sub,640,250,22,'#39586a');
   rect(0,590,W,130,gradient(0,590,0,720,'#06121d00','#06121dfa'));
   rect(640-347,625,694,63,'#071722da',32);
   text(hint,640,657,27,color);
 }
 let last=performance.now();
 function draw(now){
   if(!document.hidden)time+=max(0,min(.067,(now-last)/1000));last=now;
   update();
   const aim=phase==='wait'?deadline:enemy;
   const offset=phase==='wait'&&block?min(-.012,time-player):time-player;
   duel(time,hit,offset,time-aim,clash,wound);
   if(phase==='recover'&&!foe&&time-hit<1.42){
     for(const [a,x,y] of [[.27,697,321],[.79,601,340]])sparks(x,y,time-hit-a,60+x,'#ffbf68',45,1);
   }
   $('start').hidden=!['intro','over'].includes(phase);
   hud();requestAnimationFrame(draw);
 }
 addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='sound-control')set(e.data)});
 addEventListener('keydown',e=>{
   if(e.target.matches('select,input,button')||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
   if(['1','2'].includes(e.key))set({mode:'AB'[+e.key-1]});
   if(['Space','KeyJ','Enter'].includes(e.code)){e.preventDefault();action(e.code)}
 });
 cv.addEventListener('pointerdown',e=>{if(e.button===0)action('tap')});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)kit?.stopAll();last=performance.now();set({})});
 window.stageSound={state,set,get mode(){return state.mode},get ctx(){return ctx},get master(){return master},
   get round(){return {phase,lives,foe,combo,score,turn,left:deadline-time,block}}};
 $('start').onclick=()=>{cv.focus({preventScroll:true});action('tap')};
 $('volume').oninput=e=>set({volume:e.target.value/100});
 for(const id of ['a','b'])$(id).onclick=()=>{set({mode:id.toUpperCase()});cv.focus({preventScroll:true})};
 UI.init(()=>{
   document.title=tr('duel')+' · Game SFX Skill';
   $('a').textContent='1  '+tr('synth');$('b').textContent='2  '+tr('skill');set({});
 });
 send({ready:true,state});requestAnimationFrame(draw);
})();
