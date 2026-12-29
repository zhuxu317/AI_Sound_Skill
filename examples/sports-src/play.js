(()=>{
 const $=id=>document.getElementById(id),EMBED=parent!==window,send=msg=>{if(EMBED)parent.postMessage({game:'sports',type:'field-test',...msg},'*')};
 if(EMBED)document.body.classList.add('embed');
 const tr=UI.t;
 const padName=id=>{
   const key=id.replace(/^sport_/,'');
   const category=['basket','soccer','tennis','ping','golf'].findIndex(k=>key.startsWith(k));
   const prefix=category<0?'':tr('s'+category)+' · ';
   return prefix+(tr(key)===key?GameSFXBank.events[id].label:tr(key));
 };
 const hasNC=!!GameSFXBank.events.sport_nc_tennis;
 const state={mode:'B',volume:.55,profile:hasNC?2:0,power:true,extra:hasNC};
 const preset=new URL(location.href).searchParams.get('sport');
 if(/^[0-4]$/.test(preset))state.profile=Number(preset);
 const ncAvailable=()=>hasNC && (state.profile===2||state.profile===3);
 const extraActive=()=>state.extra&&ncAvailable();
 $('notice').hidden=!hasNC;
 $('notice').querySelector('a').onclick=()=>$('creditsTitle').open=true;
 // Calibrated against the recorded five-sport sequence, per court.
 const trims=[2.17771,1.564948,1.501412,1.527566,.968278];
 const regularTrims=[1.520548,.867961,.861986,.793414,.848203];
 const specs={basket_bounce:[170,.19],basket_net:[640,.15],shoe_squeak:[980,.09],soccer_kick:[135,.19],soccer_net:[510,.18],tennis_hit:[370,.145],tennis_bounce:[260,.09],ping_soft:[518,.076],ping_hard:[834,.065],ping_hit:[672,.06],ping_table:[1090,.056],golf_swing:[297,.10],golf_hit:[468,.127],golf_cup:[342,.16]};
 Object.assign(specs,{basket_pound:specs.basket_bounce,soccer_drive:specs.soccer_kick,
   tennis_sweet:specs.tennis_hit,ping_smash:specs.ping_hit,nc_tennis:specs.tennis_hit,
   nc_ping:specs.ping_hit,nc_ping_pop:specs.ping_hit});
 const sportById=id=>Court.sports.indexOf(GameSFXBank.events[id].tags[0]);
 function sound(ctx,out,seed=1608){
   const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
   const kit=GameSFX.create({context:ctx,output:out,volume:.83,random,maxVoices:16});
   const tones=new Set();
   function cue(e,mode,when=ctx.currentTime,raw=false){
     const {id,x,gain}=e;
     if(mode==='B'){
       const h=kit.play(id,{gain,pan:x,when});
       return [{name:id,take:h?h.variant+1:null}];
     }
     // Intentionally simple oscillator baseline for this comparison.
     const [hz,len]=specs[id.slice(6)],osc=ctx.createOscillator(),env=ctx.createGain(),pan=ctx.createStereoPanner();
     pan.pan.value=x;osc.type='sine';
     osc.frequency.setValueAtTime(hz*1.6,when);osc.frequency.exponentialRampToValueAtTime(hz*.64,when+len);
     const a=.36*gain*(raw?1:(e.power===false?regularTrims:trims)[sportById(id)]);
     env.gain.setValueAtTime(0,when);env.gain.linearRampToValueAtTime(a,when+.002);
     env.gain.exponentialRampToValueAtTime(.00001,when+len);
     osc.connect(env).connect(pan).connect(out);tones.add(osc);osc.onended=()=>{tones.delete(osc);osc.disconnect();env.disconnect();pan.disconnect()};
     osc.start(when);osc.stop(when+len+.002);
     return [];
   }
   return {cue,stop(){kit.stopAll();for(let osc of tones)osc.stop()}};
 }
 const game=$('games'),view=$('view'),status=$('status'),again=$('again');
 let mixer=null,ctx=null,bus=null,round=null,count=0,last=null,pending=0,readyAt=performance.now(),preview=false;
 let timers=[];
 const scores=Court.sports.map(()=>[0,0]);
 function enable(){
   try{
     if(!ctx){ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=state.volume;
       const limit=ctx.createDynamicsCompressor();limit.threshold.value=-4;limit.knee.value=1;limit.ratio.value=15;limit.attack.value=.002;
       bus.connect(limit).connect(ctx.destination);mixer=sound(ctx,bus)}
     if(ctx.state==='suspended')ctx.resume().catch(()=>{status.textContent=tr('pause')});
   }catch{status.textContent=tr('noSound')}
 }
 const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
 function stop(){
   timers.forEach(clearTimeout);timers=[];
   $('pairNow').textContent='';$('listenAll').textContent=tr('all');
   mixer?.stop();round=null;preview=false;again.disabled=!last;
   $('fire').disabled=false;
 }
 function set(opt){
   if(Number.isInteger(opt.profile)&&opt.profile!==state.profile&&Court.sports[opt.profile]){
     last=null;stop();state.profile=opt.profile;readyAt=performance.now();
     status.textContent=tr('ready');
   }
   if(typeof opt.power==='boolean'){
     state.power=opt.power;
     if(ncAvailable())state.extra=state.power&&!!opt.extra;
   }
   if(['A','B'].includes(opt.mode)&&opt.mode!==state.mode){
     state.mode=opt.mode;if(preview)stop();else mixer?.stop();
   }
   if(Number.isFinite(opt.volume)){state.volume=Math.max(0,Math.min(1,opt.volume));if(bus)bus.gain.setTargetAtTime(state.volume,ctx.currentTime,.009)}
   pressed($('a'),state.mode==='A');pressed($('b'),state.mode==='B');
   Array.from(game.children).forEach((b,i)=>pressed(b,state.profile===i));
   $('forceControls').hidden=$('compare').hidden=state.profile===4;
   $('nc').hidden=!ncAvailable();
   pressed($('normal'),!state.power);pressed($('heavy'),state.power&&!extraActive());pressed($('nc'),extraActive());
   $('compare').textContent='▶ '+tr('normal')+' → '+tr('heavy')+(ncAvailable()?' → '+tr('nc'):'');
   $('fire').textContent=tr((state.power&&state.profile<4?'p':'a')+state.profile)+' · '+tr('space');send({state})
 }
 function meter(now){
   const [score,attempts]=scores[state.profile];
   const zone=.5+.19*Math.sin(attempts*2.72+state.profile*1.6),half=Math.max(.104,.166-score*.008);
   const marker=.5-.5*Math.cos((now-readyAt)*.00282);
   return {score,attempts,zone,half,marker,mode:state.mode,idle:!round}
 }
 function start(replay=false){
   if(replay&&!last)return;
   if(round&&!replay)return;
   enable();stop();
   if(replay)set({mode:state.mode==='A'?'B':'A',...(last.i<4?{power:last.power,extra:last.extra}:{})});
   const now=performance.now(),m=meter(now);
   const plan=replay?last:Court.make(state.profile,(m.marker-m.zone)/m.half,state.power,extraActive());
   if(!replay){last=plan;const points=scores[state.profile];points[1]++;if(plan.win)points[0]++}
   round={plan,start:now,replay};pending=0;again.disabled=true;$('fire').disabled=true;
   status.textContent=replay?tr('repeat'):tr('listen');
 }
 function tick(now){
   const m=meter(now);
   if(round){
     const {plan,start,replay}=round,t=(now-start)/1000;
     while(plan.events[pending]?.t<=t){
       const e=plan.events[pending++],takes=mixer?.cue(e,state.mode)||[];
       const action=padName(e.id);
       send({event:e.id,label:action,mode:state.mode,takes,count:++count});
     }
     Court.draw(plan,t,{...m,replay});
     if(t>=1.63){
       status.textContent=(replay?tr('done'):plan.win?tr('good'):tr('retry'))+'　'+m.score+' / '+m.attempts;
       round=null;again.disabled=false;$('fire').disabled=false;readyAt=now;
     }
   }else Court.draw(Court.make(state.profile,0,state.power,extraActive()),0,m);
   requestAnimationFrame(tick)
 }
 // Audition a strength without changing the score. Schedule the audio
 // on one clock even if the browser delays badge updates on a slow frame.
 function audition(which){
   enable();stop();if(!mixer)return;
   const all=which==='all',pair=which==='pair';
   if(!all&&!pair)set({power:which!=='normal',extra:which==='nc',mode:'B'});
   preview=true;
   const base=ctx.currentTime+.03;
   let offset=0;
   for(const i of (all?[0,1,2,3]:[state.profile])){
     const choices=pair||all?['normal','heavy']:[which];
     if((all||pair)&&hasNC&&i>=2)choices.push('nc');
     for(const k of choices){
       const id='sport_'+Court.contact(i,k!=='normal',k==='nc');
       const step=offset;
       const title=tr('s'+i)+' · '+({normal:tr('normal'),heavy:tr('heavy'),nc:tr('nc')})[k];
       timers.push(setTimeout(()=>$('pairNow').textContent=title,step*1000));
       for(let j=0;j<(i===0?2:1);j++)mixer.cue({id,x:0,gain:1},'B',base+step+j*.315);
       offset+=i===0 ? .91 : .68;
     }
     offset+=.25;
   }
   if(all)$('listenAll').textContent=tr('stop');
   status.textContent=tr('preview');
   timers.push(setTimeout(()=>{stop();status.textContent=tr('ready')},offset*1000));
 }
 for(const [id,key] of Object.entries({normal:'normal',heavy:'heavy',nc:'nc',compare:'pair',listenAll:'all'})){
   $(id).onclick=()=>key==='all'&&timers.length&&$('listenAll').textContent===tr('stop')?$('stop').click():audition(key);
 }
 Court.sports.forEach((name,i)=>{
   const b=document.createElement('button');b.innerHTML='<i>0'+(i+1)+'</i>'+name;
   b.onclick=()=>{set({profile:i});view.focus({preventScroll:true})};game.append(b)
 });
 for(const [id,e] of Object.entries(GameSFXBank.events)){
   const b=document.createElement('button');b.textContent=e.label;b.dataset.event=id;
   if(e.group==='sports_nc'){b.dataset.nc=''}
   if([0,1,2,3].some(i=>'sport_'+Court.contact(i,true)===id))b.dataset.power='';
   b.onclick=()=>{enable();stop();preview=true;const h=mixer?.cue({id,gain:1,x:0},'B');status.textContent=padName(id)+'　'+(h?.[0]?.take||'–')+' / '+e.clips.length};
   $('pads').append(b);
 }
 for(const info of Object.values(GameSFXBank.sources)){
   const link=document.createElement('a');link.textContent=info.author+'　·　'+info.title;link.href=info.url;link.target='_blank';link.rel='noopener';
   const row=document.createElement('p');row.append(link);
   const terms=document.createElement('a');terms.href=info.license_url;terms.textContent=info.license;terms.target='_blank';terms.rel='noopener';
   row.append(' · ',terms);
   if(info.license.includes('-NC-')){const note=document.createElement('span');note.dataset.ui='processed';row.append(' · ',note);$('credits').prepend(row)}
   else $('credits').append(row);
 }
 $('stop').onclick=()=>{stop();status.textContent=tr('stopped')};
 $('a').onclick=()=>set({mode:'A'});$('b').onclick=()=>set({mode:'B'});
 $('vol').oninput=e=>set({volume:e.target.value/100});
 $('fire').onclick=()=>start();again.onclick=()=>start(true);
 view.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;view.focus({preventScroll:true});start()});
 window.addEventListener('keydown',e=>{
   if(e.target.closest('select')||e.metaKey||e.altKey||e.ctrlKey||e.repeat)return;
   if(e.code==='Space'){if(e.target.matches('input,summary'))return;e.preventDefault();start()}
   if(e.code==='Escape')$('stop').click();
   if(e.code==='KeyT'&&state.profile<4){
     if(EMBED)set({power:!state.power});
     else audition(state.power?'normal':'heavy');
   }
   if(e.code==='KeyR'&&!round)start(true);
   if(['Digit1','Digit2'].includes(e.code))set({mode:e.code==='Digit1'?'A':'B'});
   if(['KeyQ','KeyE'].includes(e.code))set({profile:(state.profile+(e.code==='KeyQ'?4:1))%5});
 });
 window.addEventListener('message',e=>{if(EMBED&&e.source===parent&&e.data?.type==='sound-control')set(e.data)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.stageSound={state,get mode(){return state.mode},get ctx(){return ctx},get count(){return count},scores,meter,set,start,sound,model:Court};
 UI.init(()=>{
   document.title=tr('sports')+(hasNC?' · '+tr('nc'):'')+' · AI Sound Skill';
   $('a').textContent='1  '+tr('synth');$('b').textContent='2  '+tr('skill');
   again.textContent=tr('replay')+' · R';
   Array.from(game.children).forEach((el,i)=>el.lastChild.nodeValue=tr('s'+i));
   for(const el of $('pads').children)el.textContent=padName(el.dataset.event)+(el.hasAttribute('data-nc')?' · '+tr('nc'):'');
   if(preview)stop();
   status.textContent=tr(round?'listen':'ready');set({});
 });
 requestAnimationFrame(tick);send({ready:true,state})
})();
