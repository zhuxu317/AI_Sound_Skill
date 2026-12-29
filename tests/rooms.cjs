// Measure the actual dry/wet Web Audio output, including context resampling.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({args:['--mute-audio']});
  try{
    const page=await browser.newPage({offline:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    page.setDefaultTimeout(8000);
    await page.goto(pathToFileURL(process.argv[2]||path.resolve(__dirname,'../packs/rooms/index.html')).href);
    for(const width of [320,390,740,1180]){
      await page.setViewportSize({width,height:850});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      if(process.env.SFX_SCREENSHOTS)await page.screenshot({path:path.join(process.env.SFX_SCREENSHOTS,'rooms-'+width+'.png')});
    }
    await page.tap('#compare');
    await page.waitForFunction(()=>document.getElementById('status').textContent.includes('原声'));
    await page.waitForFunction(()=>document.getElementById('status').textContent.includes('教堂'));
    await page.tap('#rooms [data-id="stairs"]');
    await page.tap('#source [data-id="step_concrete"]');
    assert.ok((await page.locator('#name').textContent()).includes('水泥脚步'));
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#status').textContent(),'已停止');
    await page.tap('#compare');
    await page.tap('#stop');
    await page.waitForTimeout(1400);
    assert.equal(await page.locator('#status').textContent(),'已停止');
    const results=await page.evaluate(async()=>{
      const results=[];
      for(const rate of [44100,48000]){
        for(const key of Object.keys(GameSFXBank.events)){
          const clip=GameSFXBank.events[key].clips[0];
          const duration=atob(clip.pcm).length/2/clip.rate;
          let dry;
          for(const id of [null,...Object.keys(GameSFXRooms.rooms)]){
            const room=GameSFXRooms.rooms[id];
            const length=duration+(room?room.frames/room.rate:0);
            const ctx=new OfflineAudioContext(2,Math.ceil((length+.4)*rate),rate);
            const bus=await GameSFXRooms.create(ctx,{ids:id?[id]:[]});
            const player=GameSFX.create({context:ctx,output:bus.input,random:()=>.5,volume:.8});
            bus.select(id);
            player.play(key,{gain:demoGain(key,id)});
            const audio=await ctx.startRendering();
            let energy=0, tail=0, peak=0, after=0;
            for(let ch=0;ch<2;ch++){
              const samples=audio.getChannelData(ch);
              for(let i=0;i<samples.length;i++){
                const amp=Math.abs(samples[i]);
                energy+=amp*amp;
                if(i>(duration+.02)*rate)tail+=amp*amp;
                if(i>(length+.3)*rate)after=Math.max(after,amp);
                peak=Math.max(peak,amp);
              }
            }
            if(!id)dry=energy;
            else results.push({id,key,rate,peak,tail,after,delta:10*Math.log10(energy/dry)});
            bus.dispose();
            player.dispose();
          }
        }
      }
      return results;
    });
    if(process.env.SFX_SCREENSHOTS)require('node:fs').writeFileSync(path.join(process.env.SFX_SCREENSHOTS,'room-render.json'),JSON.stringify(results));
    for(const r of results){
      assert.ok(r.peak>0 && r.peak<.96 && r.tail>1e-7 && r.after<.0001,JSON.stringify(r));
      assert.ok(Math.abs(r.delta)<.25,JSON.stringify(r));
    }
    assert.deepEqual(errors,[]);
    assert.equal(results.length,48);
    console.log(results.length,'room renders at 44.1/48 kHz ok. Peak',Math.max(...results.map(r=>r.peak)),
      'max energy change (dB)',Math.max(...results.map(r=>Math.abs(r.delta))));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
