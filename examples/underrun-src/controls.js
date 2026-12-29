// Input stays on the game canvas so the language selector and mix controls never fire a shot.
const $=id=>document.getElementById(id);
let ready=false,running=false,finished=false,move=null,trigger=null;
let nextSystem=null;
function terminal_show_notice(message,advance){
 if(advance)nextSystem={at:performance.now()+1300,advance};
}
function terminal_run_outro(){
 finished=true;pauseGame();
}
function hud(){
 $('hud').textContent=ready?'CPU '+cpus_rebooted+' / '+cpus_total:'';
 $('hint').textContent=!gl?tr('webgl'):finished?tr('restart'):running?'':tr('start');
}
function controls(){
 $('a').textContent='1 · '+tr('original');
 $('b').textContent='2 · '+tr('skill');
 for(const id of ['a','b'])$(id).setAttribute('aria-pressed',stageSound.mode===id.toUpperCase());
 for(const [i,weapon] of stageSound.weapons.entries()){
   const button=$(weapon.label);
   button.textContent=tr(weapon.label);
   button.setAttribute('aria-pressed',stageSound.state.profile===i);
 }
 hud();
}
function unlock(){
 if(audio_ctx.state!=='running')audio_ctx.resume().catch(()=>{$('notice').textContent=tr('pause')});
}
function choose(options){
 unlock();stageSound.set(options);controls();c.focus({preventScroll:true});
}
for(const [profile,weapon] of stageSound.weapons.entries()){
 const button=document.createElement('button');
 button.id=weapon.label;
 button.onclick=()=>choose({profile});
 $('actions').append(button);
}
$('a').onclick=()=>choose({mode:'A'});
$('b').onclick=()=>choose({mode:'B'});
$('volume').oninput=e=>stageSound.set({volume:+e.target.value/100});
$('other').dataset.page='https://zhuxu317.github.io/AI_Sound_Skill/examples/cards.html';
UI.init(()=>{
 document.querySelector('h1').textContent=tr('underrun');
 document.title=tr('underrun')+' · AI Sound Skill';
 $('help').textContent=tr('fly');
 $('other').textContent=tr('cards');
 c.setAttribute('aria-label',tr('underrun'));
 controls();
});
function tick(){
 if(running&&ready){
   if(nextSystem&&performance.now()>=nextSystem.at){
     const {advance}=nextSystem;nextSystem=null;advance();
   }
   if(running){game_tick();hud()}
 }
 requestAnimationFrame(tick);
}
function startGame(){
 if(finished){location.reload();return}
 if(!gl)return;
 unlock();
 if(!running){time_last=performance.now();running=true;hud()}
}
function pauseGame(){
 running=false;move=trigger=null;window.tapQueued=false;
 for(const k of Object.keys(keys))keys[k]=0;
 stageSound.stop();hud();
}
function aim(e){
 const box=c.getBoundingClientRect();
 mouse_x=(e.clientX-box.left)/box.width*320;
 mouse_y=(e.clientY-box.top)/box.height*180;
}
function steer(dx,dy){
 keys[key_left]=Number(dx < -8);keys[key_right]=Number(dx > 8);
 keys[key_up]=Number(dy < -8);keys[key_down]=Number(dy > 8);
}
c.onpointerdown=e=>{
 if(e.button!==0)return;
 e.preventDefault();c.focus({preventScroll:true});startGame();
 if(!running)return;
 const box=c.getBoundingClientRect();
 c.setPointerCapture(e.pointerId);
 if(e.pointerType==='touch'&&e.clientX<box.left+box.width*.42){
   move={id:e.pointerId,x:e.clientX,y:e.clientY};
 }else if(trigger===null){
   trigger=e.pointerId;
   aim(e);window.tapQueued=true;keys[key_shoot]=1;
 }
};
c.onpointermove=e=>{
 if(e.pointerId===move?.id)steer(e.clientX-move.x,e.clientY-move.y);
 else if(e.pointerId===trigger||e.pointerType==='mouse')aim(e);
};
function releasePointer(e){
 if(e.pointerId===move?.id){move=null;steer(0,0)}
 if(e.pointerId===trigger){
   trigger=null;keys[key_shoot]=0;stageSound.release();
   if(e.type==='pointercancel')window.tapQueued=false;
 }
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(type,releasePointer);
c.oncontextmenu=e=>e.preventDefault();
const directions={KeyW:key_up,KeyS:key_down,KeyA:key_left,KeyD:key_right,
 ArrowUp:key_up,ArrowDown:key_down,ArrowLeft:key_left,ArrowRight:key_right};
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches('select,input'))return;
 if(e.target.matches('button,a')&&['Enter','Space'].includes(e.code))return;
 const direction=directions[e.code];
 if(direction||e.code==='Space'||e.code==='Enter'){
   e.preventDefault();if(e.repeat)return;
   startGame();
   if(direction)keys[direction]=1;
   if(e.code==='Space'){keys[key_shoot]=1;window.tapQueued=true}
 }else if(!e.repeat){
   if(['Digit1','Digit2'].includes(e.code))choose({mode:e.code==='Digit1'?'A':'B'});
   if(['KeyQ','KeyE'].includes(e.code))choose({profile:(stageSound.state.profile+(e.code==='KeyE'?1:3))%4});
 }
});
window.addEventListener('keyup',e=>{
 if(directions[e.code])keys[directions[e.code]]=0;
 if(e.code==='Space'){keys[key_shoot]=0;stageSound.release()}
});
window.addEventListener('blur',pauseGame);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame();stageSound.set({})});
if(gl){
 audio_init();renderer_init();
 mouse_x=160;mouse_y=38;
 load_image('q2',function(){
   renderer_bind_image(this);
   next_level(()=>{
     camera_y=0;camera_z=-entity_player.z;ready=true;
     time_last=performance.now();game_tick();hud();requestAnimationFrame(tick);
   });
 });
}
