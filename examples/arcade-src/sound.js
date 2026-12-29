// The foley layers and trims follow the project's original A/B auditions.
function soundDesk(offline=null,random=Math.random){
 const layers={
   deal:[['card_slide',1.15]],place:[['card_place',.79]],flip:[['card_push',1.1],['card_place',.62,.094]],
   collect:[['card_fan',1.22]],token:[['chip',.93]],payout:[['chips',1.13]],
 };
 const notes={
   deal:[510,264,.10],place:[290,170,.063],flip:[410,740,.14],
   collect:[340,164,.24],token:[915,687,.1],payout:[784,1174,.145],
 };
 let ctx,master,kit,mode='B',count=0,volume=.48;
 const oscillators=new Set();
 function unlock(){
   if(!ctx){
     ctx=offline||new AudioContext();
     master=ctx.createGain();master.gain.value=volume;
     const limiter=ctx.createDynamicsCompressor();
     limiter.threshold.value=-6;limiter.knee.value=4;limiter.ratio.value=14;
     limiter.attack.value=.002;limiter.release.value=.12;
     master.connect(limiter).connect(ctx.destination);
     kit=GameSFX.create({context:ctx,output:master,volume:.81*.87801,maxVoices:22,random});
   }
   if(!offline&&ctx.state!=='running')ctx.resume().catch(()=>document.querySelector('#notice').textContent=tr('pause'));
 }
 function stop(){
   kit?.stopAll();
   for(const osc of oscillators)osc.stop();
   oscillators.clear();
 }
 function set(next){if(mode!==next){stop();mode=next}}
 function cue(id,pan=0,power=1,when){
   if(!ctx)return;
   const t=when??ctx.currentTime;
   if(mode==='A'){
     const [a,b,duration]=notes[id],osc=ctx.createOscillator(),amp=ctx.createGain();
     osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+duration);
     const peak=.135*power;
     amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(peak,t+.003);
     amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
     osc.connect(amp).connect(master);osc.start(t);osc.stop(t+duration+.005);
     oscillators.add(osc);osc.onended=()=>oscillators.delete(osc);count++;
     return;
   }
   for(const [name,gain,delay=0] of layers[id]){
     if(kit.play(name,{gain,when:t+delay,pan:pan*.7,power}))count++;
   }
 }
 function level(value){
   volume=value;
   if(master)master.gain.setTargetAtTime(value,ctx.currentTime,.008);
 }
 return {unlock,stop,cue,set,level,get ctx(){return ctx},get count(){return count},get mode(){return mode}};
}
