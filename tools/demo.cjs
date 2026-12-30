// Rebuild the demo from game renderers and the same game event mixers.
// Run after tools/build_sports.py, with Playwright Chromium and FFmpeg installed.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../examples'),work=process.env.REEL_DIR||fs.mkdtempSync(path.join(os.tmpdir(),'sfx-'));
const output=process.env.OUTPUT_DIR||root;
const ffmpeg=(args,input)=>{
 const r=spawnSync(process.env.FFMPEG||'ffmpeg',['-hide_banner','-nostdin','-y',...args],{cwd:work,input,maxBuffer:20000000});
 if(r.status!==0)throw r.error||Error(r.stderr.toString().slice(-440));
 return r;
};
const readPCM=['-f','f32le','-ar','48000','-ac','2','-i','pipe:0'];
function loudness(bytes){
 const result=ffmpeg([...readPCM,'-af','loudnorm=print_format=json','-f','null','-'],bytes);
 const obj=JSON.parse(result.stderr.toString().match(/\{\s*"input_i"[\s\S]*?\}/)[0]);
 return {lufs:+obj.input_i,peak:+obj.input_tp};
}
const write=(file,b64)=>fs.writeFileSync(path.join(work,file),Buffer.from(b64,'base64'));
const scenes=require('../examples/reel-scenes.js');
// Record one two-second play at 60 simulation ticks/s. Keep the frames and
// the actual event times together so the two mixes always use the same take.
async function recordArcade(browser,game,errors){
 const page=await browser.newPage({offline:true});
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0});
 await page.goto(pathToFileURL(path.join(root,game+'.html')).href+'?lang=en');
 if(game==='underrun')await page.waitForFunction(()=>window.entity_player&&window.audio_sfx_shoot,null,{polling:25});
 const stats=await page.evaluate(game=>{
   const frames=[],events=[],canvas=document.querySelector('canvas');
   let seed=15,tick=0;
   const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   function capture(){
     const out=document.createElement('canvas');out.width=1280;out.height=720;
     const ctx=out.getContext('2d');
     if(game==='underrun'){
       ctx.imageSmoothingEnabled=false;
       ctx.filter='brightness(1.18)';
       ctx.drawImage(canvas,112,102,800,450,0,0,1280,720);
     }else ctx.drawImage(canvas,0,0);
     frames.push(out);
   }
   if(game==='cards'){
     const world=newWorld((id,pan,power)=>events.push({id,pan,power,t:world.data.t-122/60}),random);
     world.action('deal');
     for(let j=0;j<122;j++)world.step();
     events.length=0;
     for(tick=0;tick<120;tick++){
       if(tick===6)world.action('hit');
       if(tick%2===0){world.draw(true);capture()}
       world.step();
     }
     if(world.data.points!==1||!['deal','flip','payout','token'].every(id=>events.some(e=>e.id===id)))
       throw Error('Missing card action');
     window.mixTake=(ctx,mode)=>{
       let n=7;
       const desk=soundDesk(ctx,()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296));
       desk.unlock();desk.set(mode);
       for(const e of events)desk.cue(e.id,e.pan,e.power,e.t);
       if(desk.count<events.length)throw Error('Missing card sounds');
     };
   }else{
     performance.now=()=>time_last+1000/60;
     Math.random=random;
     let firing=false;
     // Log events at the game's mixer boundary, without playing anything live.
     stageSound.play=(id,pan)=>{
       if(id==='pulse')firing=true;
       if(tick>=0)events.push({id,pan,t:tick/60});
     };
     stageSound.release=()=>{
       if(firing&&tick>=0)events.push({id:'release',t:tick/60});
       firing=false;
     };
     for(tick=-174;tick<120;tick++){
       const frame=174+tick;
       keys[key_up]=Number(frame<207);
       keys[key_left]=Number(frame>=219);
       keys[key_shoot]=Number(tick>=4&&tick<24||tick>=37&&tick<82);
       const dist=e=>Math.hypot(e.x-entity_player.x,e.z-entity_player.z);
       const enemy=entities.filter(e=>e instanceof entity_spider_t||e instanceof entity_sentry_t)
         .sort((a,b)=>dist(a)-dist(b))[0];
       const angle=enemy?Math.atan2(enemy.z-entity_player.z,enemy.x-entity_player.x):-Math.PI/2;
       mouse_x=entity_player.x+6+camera_x+160+86*Math.cos(angle);
       mouse_y=110+86*Math.sin(angle);
       game_tick();
       if(tick>=0&&tick%2===0)capture();
     }
     if(events.filter(e=>e.id==='release').length!==2||!events.some(e=>e.id==='strike'))
       throw Error('Expected two bursts and at least one impact');
     window.mixTake=(ctx,mode)=>{
       const desk=SoundPatch.attach(ctx);
       desk.set({mode});
       const original={pulse:audio_sfx_shoot,strike:audio_sfx_hit,fracture:audio_sfx_explode,hurt:audio_sfx_hurt};
       for(const {id,pan,t} of events){
         if(id==='release'){desk.mix.release(t);continue}
         if(!original[id])throw Error('Unexpected game sound '+id);
         if(mode==='A'){
           const node=ctx.createBufferSource();node.buffer=original[id];
           node.connect(desk.mix.native);node.start(t);
         }else{
           const layers=desk.mix.cue(id,pan,t,0);
           if(id==='pulse'&&!layers.some(layer=>layer.take))throw Error('Missing burst');
         }
       }
       if(desk.mix.holding)throw Error('Missing release');
     };
   }
   if(frames.length!==60)throw Error('Bad take length');
   window.renderScene=(_,t)=>frames[Math.round(t*30)];
   return events.map(e=>e.id+'@'+Math.round(e.t*60));
 },game);
 console.log(game,stats.join(' '));
 return page;
}

async function capture(){
 const browser=await chromium.launch({args:['--mute-audio']});
 const errors=[];
 try{
  const pages=[];
  for(const name of ['sports','duel']){
    const p=await browser.newPage({offline:true});
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});
    await p.goto(pathToFileURL(path.join(root,name+'.html')).href+'?lang=en');
    await p.evaluate(()=>{
      if(!window.stageSound)throw Error('Game not ready');
      const cv=document.querySelector('canvas');
      if(stageSound.model){
        cv.width=1280;cv.height=720;cv.getContext('2d').scale(1.25,1.25);
      }
      window.renderScene=(i,t)=>{
        if(i<5){
          const court=stageSound.model;
          court.draw(court.make(i,.37,true),t,{clean:true});
        }else{
          // Enemy winds up, the player blocks and then counters.
          const hit=t<.84?.52:1.16,age=t-hit;
          duel(4+t,hit,age,age,true,0);
        }
        return cv;
      };
    });
    pages.push(p);
  }
  // Use the same renderers as the games, without the video badges or sound.
  if(!process.env.REEL_ONLY){
    const previews=path.join(output,'preview');
    fs.mkdirSync(previews,{recursive:true});
    for(const [file,scenes] of [['sports',[0,2,3]],['duel',[5]]]){
      const images=[];
      for(const i of scenes){
        const shots=await pages[+(i===5)].evaluate(index=>{
          const frame=document.createElement('canvas');frame.width=448;frame.height=252;
          const c=frame.getContext('2d');c.imageSmoothingQuality='high';
          return Array.from({length:index===5?32:25},(_,j)=>{
            c.drawImage(renderScene(index,j/15),0,0,448,252);
            return frame.toDataURL('image/png').split(',')[1];
          });
        },i);
        for(const img of shots)images.push(Buffer.from(img,'base64'));
      }
      ffmpeg(['-f','image2pipe','-framerate','15','-vcodec','png','-i','pipe:0',
        '-c:v','libwebp_anim','-lossless','1','-compression_level','4',
        '-loop','0',path.join(previews,file+'.webp')],Buffer.concat(images));
    }
    // Drive the playable games with fixed inputs. The card seed belongs only to this capture.
    for(const name of ['underrun','cards']){
      const p=await browser.newPage({offline:true});
      p.on('pageerror',e=>errors.push(e.message));
      await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});
      await p.goto(pathToFileURL(path.join(root,name+'.html')).href+'?lang=en');
      if(name==='underrun')await p.waitForFunction(()=>window.entity_player&&window.audio_sfx_shoot,null,{polling:25});
      const frames=await p.evaluate(game=>{
        const frame=document.createElement('canvas');
        frame.width=448;frame.height=252;
        const ctx=frame.getContext('2d');ctx.imageSmoothingQuality='high';
        const images=[];
        function captureFrame(){
          const canvas=document.querySelector('canvas');
          if(game==='underrun')ctx.drawImage(canvas,112,116,800,450,0,0,448,252);
          else ctx.drawImage(canvas,0,0,448,252);
          images.push(frame.toDataURL('image/png').split(',')[1]);
        }
        let seed=15;
        const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
        if(game==='cards'){
          const world=newWorld(()=>{},random);
          for(let tick=0;tick<292;tick++){
            if(tick===21)world.action('deal');
            if(tick===150)world.action('hit');
            world.step();
            if(tick%4===0){world.draw(true);captureFrame()}
          }
          if(world.data.points!==1)throw Error('Card preview missed the payout');
        }else{
          // Replay the Game Lab movement path in the live WebGL demo at 60 Hz.
          performance.now=()=>time_last+1000/60;
          Math.random=random;
          stageSound.set({profile:1,volume:0});
          for(let tick=0;tick<537;tick++){
            keys[key_up]=Number(tick<207);
            keys[key_left]=Number(tick>=219&&tick<330);
            keys[key_right]=Number(tick>=404);
            if(tick>=348&&tick<390)keys[key_up]=1;
            if(tick===245)stageSound.set({profile:0});
            if(tick===382)stageSound.set({profile:3});
            keys[key_shoot]=Number(tick>=129&&tick<193||tick>=215&&tick<319||tick>=350);
            const dist=e=>Math.hypot(e.x-entity_player.x,e.z-entity_player.z);
            const enemy=entities.filter(e=>e instanceof entity_spider_t||e instanceof entity_sentry_t)
              .sort((a,b)=>dist(a)-dist(b))[0];
            const angle=enemy?Math.atan2(enemy.z-entity_player.z,enemy.x-entity_player.x):-Math.PI/2;
            mouse_x=entity_player.x+6+camera_x+160+86*Math.cos(angle);
            mouse_y=110+86*Math.sin(angle);
            game_tick();
            if((tick>=180&&tick<260||tick>=416)&&tick%4===0)captureFrame();
          }
          if(!stageSound.count)throw Error('UNDERRUN preview missed the action');
        }
        return images;
      },name);
      ffmpeg(['-f','image2pipe','-framerate','15','-vcodec','png','-i','pipe:0',
        '-c:v','libwebp_anim','-lossless','0','-quality','83','-compression_level','4',
        '-loop','0',path.join(previews,name+'.webp')],Buffer.concat(frames.map(f=>Buffer.from(f,'base64'))));
      await p.close();
    }
    if(errors.length)throw Error(errors.join('\n'));
    if(process.env.PREVIEWS_ONLY)return;
  }
  const games={sports:pages[0],duel:pages[1]};
  for(const game of ['underrun','cards'])games[game]=await recordArcade(browser,game,errors);
  const screenFor=scene=>games[scene.sport==null?scene.id:'sports'];
  const indexFor=scene=>scene.sport??5;
  // Compose the cover directly from these scenes at the selected contact times.
  const covers=[];
  for(const [take,t] of [[scenes[1],.999],[scenes[2],.602],[scenes[0],38/30],[scenes[3],1.45]]){
   const i=indexFor(take);
   const scene=await screenFor(take).evaluate(([i,t])=>renderScene(i,t).toDataURL('image/png'),[i,t]);
   covers.push(scene);
  }
  const [jpg,poster]=await pages[0].evaluate(async shots=>{
    const sheet=document.createElement('canvas');sheet.width=1800;sheet.height=550;
    const c=sheet.getContext('2d');
    const draw=async (k,x1,x2,cx,cy,s)=>{
      const el=new Image();el.src=shots[k];await el.decode();
      c.save();c.beginPath();c.moveTo(x1+70,-1);c.lineTo(x2+70,-1);c.lineTo(x2-70,sheet.height+1);c.lineTo(x1-70,sheet.height+1);c.closePath();c.clip();
      c.drawImage(el,(x1+x2)/2-cx*s,sheet.height/2-cy*s,1280*s,720*s);
      c.restore();
    };
    c.fillStyle='#071621';c.fillRect(0,0,1800,550);
    await draw(0,-80,399,890,286,1);
    await draw(2,400,900,655,342,.94);
    await draw(1,901,1430,646,338,.79);
    await draw(3,1431,1880,694,355,.79);
    for(const x of [400,900,1430]){
      c.beginPath();c.moveTo(x+70,0);c.lineTo(x-70,550);c.strokeStyle='#f6ffeb';c.lineWidth=6;c.stroke();
    }
    c.fillStyle='#0a1825c9';c.beginPath();c.arc(900,275,83,0,Math.PI*2);c.fill();
    c.lineWidth=5;c.strokeStyle='#ffffffde';c.stroke();
    c.fillStyle='white';c.beginPath();c.moveTo(880,238);c.lineTo(880,312);c.lineTo(940,275);c.closePath();c.fill();
    const exportJpg=()=>sheet.toDataURL('image/jpeg',.94).split(',')[1];
    const wide=exportJpg();
    // Keep the browser's play control separate from the 16:9 player poster.
    sheet.width=1280;sheet.height=720;
    for(const [i,x,y] of [[2,0,0],[0,642,0],[1,0,362],[3,642,362]]){
      const el=new Image();el.src=shots[i];await el.decode();
      c.drawImage(el,x,y,638,358);
    }
    return [wide,exportJpg()];
  },covers);
  fs.writeFileSync(path.join(output,'four-games.jpg'),Buffer.from(jpg,'base64'));
  fs.writeFileSync(path.join(output,'poster.jpg'),Buffer.from(poster,'base64'));
  if(process.env.COVER_ONLY)return;
  const pcm=[],audioStats=[];
  for(const [idx,scene] of scenes.entries()){
   const p=screenFor(scene),i=indexFor(scene);
   const pair=await p.evaluate(async i=>{
      const result=[];
      const items=window.mixTake?[]:i===5?[['swing',.33],['perfect',.52],['swing',1.01],['counter',1.16]].map(([id,t])=>({id,t})):stageSound.model.make(i,.37,true).events;
      for(const mix of ['A','B']){
        const ctx=new OfflineAudioContext(2,96000,48000);
        if(window.mixTake)window.mixTake(ctx,mix);
        else {
          const mixer=i<5?stageSound.sound(ctx,ctx.destination):swordMixer(ctx,ctx.destination,()=>.41);
          for(const e of items){
            const takes=mixer.cue(i<5?e:e.id,mix,e.t);
            if(mix==='B'&&!takes.every(t=>t.take))throw Error('Missing '+e.id);
          }
        }
        const raw=await ctx.startRendering(),v=new Float32Array(192000);
        for(let ch=0;ch<2;ch++){
          const x=raw.getChannelData(ch);
          for(let k=0;k<x.length;k++)v[2*k+ch]=x[k]*Math.min(1,k/192,(x.length-1-k)/2400);
        }
        const bytes=new Uint8Array(v.buffer);let base='';
        for(let n=0;n<bytes.length;n+=16384)base+=String.fromCharCode(...bytes.subarray(n,n+16384));
        result.push(btoa(base));
      }
      return result;
   },i);
   const buffers=pair.map(x=>Buffer.from(x,'base64')),stats=buffers.map(loudness);
   const target=Math.min(-20,...stats.map(x=>x.lufs-x.peak-2.1));
   stats.forEach(({lufs},k)=>{
     const gain=10**((target-lufs)/20),buf=buffers[k];
     for(let j=0;j<buf.length;j+=4)buf.writeFloatLE(buf.readFloatLE(j)*gain,j);
     pcm.push(buf);
   });
   audioStats.push({scene:scene.title,target});
   for(let j=0;j<60;j+=10){
     const data=await p.evaluate(({j,i,idx,name,total,original})=>{
       const screen=document.createElement('canvas');screen.width=1280;screen.height=720;
       const c=screen.getContext('2d');
       return Array.from({length:10},(_,k)=>{
         const frame=j+k;c.drawImage(renderScene(i,frame/30),0,0);
         const shade=c.createLinearGradient(0,0,0,720);
         shade.addColorStop(0,'#06101ea6');shade.addColorStop(.22,'#06101e00');
         shade.addColorStop(.75,'#06101e00');shade.addColorStop(1,'#06101ed1');
         c.fillStyle=shade;c.fillRect(0,0,1280,720);
         c.font='bold 26px system-ui';c.textAlign='right';c.fillStyle='#f8fafb';
         c.fillText(name,1234,67);c.textAlign='left';c.font='bold 21px monospace';
         c.fillText('GAME SFX SKILL',44,670);c.textAlign='right';c.fillText(String(idx+1).padStart(2,'0')+' / '+String(total).padStart(2,'0'),1236,670);
         for(let n=0;n<60;n++){
           c.fillStyle=n<=frame?'#ddff77':'#ffffff64';c.fillRect(302+n*11.3,656,7,6);
         }
         return ['A','B'].map((m,n)=>{
           c.fillStyle=n?'#deff76':'#ffd299';c.beginPath();c.roundRect(41,31,194,58,13);c.fill();
           c.fillStyle='#0b1821';c.font='800 27px system-ui';c.textAlign='center';
           c.fillText(n?'B   /   SKILL':original?'A   /   ORIGINAL':'A   /   SYNTH',138,70,170);
           return screen.toDataURL('image/jpeg',.965).split(',')[1];
         });
       });
     },{j,i,idx,name:scene.title,total:scenes.length,original:scene.id==='underrun'});
     data.forEach((pair,k)=>pair.forEach((frame,m)=>write('f'+String(idx*120+m*60+j+k).padStart(4,'0')+'.jpg',frame)));
   }
   console.log(scene.title,target.toFixed(2));
  }
  if(errors.length)throw Error(errors.join(' '));
  fs.writeFileSync(path.join(work,'master.f32'),Buffer.concat(pcm));
  ffmpeg(['-framerate','30','-i','f%04d.jpg','-f','f32le','-ar','48000','-ac','2','-i','master.f32','-t',String(scenes.length*4),'-c:v','libx264','-preset','fast','-crf','17','-g','60','-pix_fmt','yuv420p','-c:a','aac','-b:a','224k','-movflags','+faststart',path.join(output,'showreel.mp4')]);
  ffmpeg(['-f','f32le','-ar','48000','-ac','2','-i','master.f32','-ar','32000','-c:a','pcm_s16le',path.join(output,'showreel.wav')]);
  const sample=ffmpeg(['-i',path.join(output,'showreel.mp4'),'-vn','-f','f32le','pipe:1']).stdout;
  const stride=48000*2*2*4;
  if(Math.abs(sample.length-stride*scenes.length*2)>1024*8)throw Error('Unexpected AAC length');
  for(const [idx,a] of audioStats.entries()){
    const [left,right]=[idx*2,idx*2+1].map(n=>loudness(sample.subarray(n*stride,(n+1)*stride)));
    console.log(a.scene,left,right);
    if(Math.abs(left.lufs-right.lufs)>.55||Math.max(left.peak,right.peak)>-.5)throw Error('Check levels: '+a.scene);
  }
 }finally{await browser.close()}
}
capture().catch(e=>{console.error(e.stack);process.exitCode=1});
