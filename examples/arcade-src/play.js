'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const game='cards',other='underrun';
 const sound=soundDesk(),world=newWorld(sound.cue),state=world.data;
 window.stageSound=Object.assign(sound,{state});
 function unlock(){
   try{sound.unlock();$('notice').textContent=''}
   catch{$('notice').textContent=tr('noSound')}
 }
 function mix(mode){
   sound.set(mode);
   for(const id of ['a','b']){
     $(id).textContent=(id==='a'?'1 · '+tr('synth'):'2 · '+tr('skill'));
     $(id).setAttribute('aria-pressed',mode===id.toUpperCase());
   }
 }
 let last='';
 function controls(){
   const current=UI.lang+':'+state.status;
   if(last===current)return;
   last=current;
   const buttons=world.buttons();
   const box=$('actions');
   box.replaceChildren();
   for(const key of buttons){
     const button=document.createElement('button');
     button.id=key;
     button.textContent=tr(key)+({hit:'  (H)',stand:'  (S)'}[key]||'');
     button.onclick=()=>{unlock();world.action(key);controls();cv.focus({preventScroll:true})};
     box.append(button);
   }
   if(!buttons.length)box.textContent=state.result?tr(state.result):tr(state.status==='house'?'turn':'dealing');
 }
 $('a').onclick=()=>{unlock();mix('A');cv.focus({preventScroll:true})};
 $('b').onclick=()=>{unlock();mix('B');cv.focus({preventScroll:true})};
 $('volume').oninput=e=>sound.level(+e.target.value/100);
 $('other').dataset.page='https://zhuxu317.github.io/game-sfx-skill/examples/'+other+'.html';
 UI.init(()=>{
   document.querySelector('h1').textContent=tr(game);
   document.title=tr(game)+' · Game SFX Skill';
   $('other').textContent=tr(other);
   $('help').textContent=tr('hand');
   cv.setAttribute('aria-label',tr(game));
   mix(sound.mode);controls();world.draw();
 });
 cv.addEventListener('click',()=>{cv.focus({preventScroll:true});unlock();world.action('canvas');controls()});
 window.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches('select,input'))return;
   if(e.target.matches('button,a')&&['Enter','Space'].includes(e.code))return;
   const action=world.keys[e.code];
   if(!action&&!['Digit1','Digit2'].includes(e.code))return;
   e.preventDefault();
   if(e.repeat)return;
   unlock();
   if(action){world.action(action);controls()}
   else mix(e.code==='Digit1'?'A':'B');
 });
 let clock=0,lag=0;
 function pause(){
   clock=lag=0;
   sound.stop();
 }
 window.addEventListener('blur',pause);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 function frame(now){
   if(!document.hidden){
     lag+=clock?min((now-clock)/1000,.1):0;clock=now;
     while(lag>=1/60){world.step();lag-=1/60}
     controls();world.draw();
   }
   requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
})();
