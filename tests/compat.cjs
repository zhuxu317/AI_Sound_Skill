const pw=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const base=process.argv[2] || path.resolve(__dirname,'..');
 for(const engine of ['webkit','firefox']){
  const b=await pw[engine].launch(engine==='firefox'?{firefoxUserPrefs:{'media.volume_scale':'0.0'}}:{});
  try{
   const page=await b.newPage({offline:engine!=="webkit",viewport:{width:390,height:844}});
   await page.context().route(/^https?:/i, r=>r.abort());
   page.setDefaultTimeout(10500);
   page.on('pageerror',e=>{console.error(engine,'ERROR',e.message);process.exitCode=1});
   page.on('request',r=>{if(/^https?:/.test(r.url()))throw Error(r.url())});
   await page.addInitScript(()=>{
     const f=HTMLMediaElement.prototype.play;
     HTMLMediaElement.prototype.play=function(){this.muted=true;return f.call(this)};
     // Silence the destination on the QA host, leaving the entire graph running.
     const mix=new WeakMap(), connect=AudioNode.prototype.connect;
     AudioNode.prototype.connect=function(dst,...args){
       if(dst instanceof AudioDestinationNode && !(dst.context instanceof OfflineAudioContext)){
         if(!mix.has(dst)){const gain=dst.context.createGain();gain.gain.value=0;connect.call(gain,dst);mix.set(dst,gain)}
         return connect.call(this,mix.get(dst),...args)
       }
       return connect.call(this,dst,...args)
     }
   });
   const open=async p=>page.goto(pathToFileURL(path.resolve(base,p)).href);
   const run=async(name,fn)=>{
    try{await fn();console.log(engine,name,'OK')}
    catch(e){console.log(engine,name,'FAIL',e.message.split('\n')[0],await page.evaluate(()=>[document.querySelector('#status')?.textContent,document.querySelector('#now')?.textContent,document.querySelector('audio')?.error?.message]));process.exitCode=1}
   }
   await run('library',async()=>{
     await open('examples/library.template.html');
     await page.waitForSelector('article');
     assert.equal(await page.locator('article').count(),87);
     await page.fill('#query','金属');
     await page.click('[data-id=metal] .play');
     await page.waitForFunction(()=>document.querySelector('#status').textContent==='播放结束');
   });
   await run('catalog',async()=>{
     await open('examples/packs.html');
     for(const file of ['fauna_crow_caw-03.wav','city_chartres_parking.ogg','nature_park_birds.ogg']){
       await page.fill('#query',file);
       const row=page.locator('article:visible');
       assert.equal(await row.count(),1);
       await row.locator('.try').click();
       await page.waitForFunction(()=>{const a=document.querySelector('audio');return a.currentTime>.05&&!a.paused});
       assert.ok((await page.locator('audio').getAttribute('src')).endsWith(file));
       await page.click('#stop');
     }
   });
   await run('held',async()=>{
     await open('packs/held/index.html');
     await page.click('[data-sec="0.5"]');
     await page.waitForFunction(()=>document.querySelector('#status').textContent==='播放完毕');
   });
   await run('footsteps',async()=>{
     await open('packs/foley/steps.html');
     await page.click('[data-surface=wood]');
     await page.click('#run');
     await page.waitForFunction(()=>document.querySelector('#status').textContent==='播放完毕');
     assert.equal(await page.locator('#current').textContent(),'木板 · 奔跑');
     await page.click('#tour');
     await page.waitForFunction(()=>engine.activeCount>0 && terrain===1);
     await page.keyboard.press('Escape');
     assert.equal(await page.evaluate(()=>engine.activeCount),0);
     await page.click('#jump');
     await page.selectOption('#from','frost');
     await page.selectOption('#to','wet_gravel');
     await page.click('#tour');
     await page.waitForFunction(()=>document.querySelector('#status').textContent==='播放完毕');
     assert.equal(await page.locator('#current').textContent(),'冻砾石 → 湿砾石');
   });
   await run('rooms',async()=>{
     await open('packs/rooms/index.html');
     await page.click('#compare');
     await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('教堂'));
     await page.click('#stop');
   });
   await run('piano',async()=>{
     await open('packs/piano/index.html');
     await page.click('#combo');
     await page.waitForFunction(()=>chosen===14 && pads[14].audio.currentTime>.03);
     assert.equal(await page.locator('#save').textContent(),'piano_g5_mf-01.wav');
     await page.keyboard.press('Escape');
     assert.ok(await page.evaluate(()=>pads.every(p=>p.audio.paused)));
   });
   await run('window',async()=>{
     await open('examples/window.html');
     await page.click('#closed');
     await page.waitForFunction(()=>clips[0].currentTime>.05 && !clips[0].paused);
     await page.click('#opened');await page.waitForFunction(()=>clips[1].currentTime>.05&&clips[0].paused);
     await page.keyboard.press('Escape');
   });
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
