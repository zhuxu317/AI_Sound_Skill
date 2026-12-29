// Test a local interactive bank and render real Web Audio loop/exit paths.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({args:['--mute-audio']});
  try {
    const page = await browser.newPage({offline:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(/^https?:/.test(r.url())) errors.push(r.url())});
    page.setDefaultTimeout(5000);
    await page.goto(pathToFileURL(process.argv[2]||path.resolve(__dirname,'../packs/held/index.html')).href);
    const count=await page.locator('#sounds button').count();
    assert.ok(count>=2);
    for (const width of [320,390,720,1180]){
      await page.setViewportSize({width,height:840});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      if(process.env.SFX_SCREENSHOTS) await page.screenshot({path:path.join(process.env.SFX_SCREENSHOTS,'held-'+width+'.png')});
    }
    await page.locator('#sounds button').nth(1).click();
    const hold=page.locator('#hold');
    const box=await hold.boundingBox();
    await page.mouse.move(box.x+20,box.y+20);
    await page.mouse.down();
    await page.waitForFunction(()=>engine?.activeCount===1);
    await page.mouse.move(1,1);
    await page.mouse.up();
    await page.waitForFunction(()=>play && play.end<Infinity);
    await page.waitForFunction(()=>!play);
    assert.equal(await page.locator('#status').textContent(),'播放完毕');
    await hold.focus();
    await page.keyboard.down('Space');
    assert.equal(await hold.getAttribute('aria-pressed'),'true');
    await page.keyboard.up('Space');
    await page.waitForFunction(()=>play && play.end<Infinity);
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(()=>engine.activeCount),0);
    await page.setViewportSize({width:390,height:840});
    await page.selectOption('#choose',{index:0});
    await page.tap('#hold');
    await page.waitForFunction(()=>play && play.end<Infinity);
    await page.tap('button[data-sec="6"]');
    assert.equal(await page.evaluate(()=>play.end),6);
    await page.tap('#stop');
    assert.equal(await page.evaluate(()=>engine.activeCount),0);
    const report = await page.evaluate(async()=>{
      const results=[];
      for(const id of ids){
        const sound=bank.events[id], s=sound.sustain;
        const part=s.loopEnd-s.loopStart;
        const end=s.loopEnd+part*1.6;
        const duration=atob(sound.clips[0].pcm).length/2/sound.clips[0].rate;
        const tail=duration-s.tailStart;
        for(const rate of [44100,48000]){
          const ctx=new OfflineAudioContext(1,Math.ceil((end+tail+.2)*rate),rate);
          const player=GameSFX.create({context:ctx,volume:1,bank:{events:{[id]:sound}}});
          player.hold(id).release(end);
          const data=(await ctx.startRendering()).getChannelData(0);
          function stats(a,b){
            const start=Math.round(a*rate),stop=Math.round(b*rate);
            let peak=0,energy=0,delta=0;
            for(let i=start;i<stop;i++){
              peak=Math.max(peak,Math.abs(data[i]));
              energy+=data[i]*data[i];
              if(i>0)delta=Math.max(delta,Math.abs(data[i]-data[i-1]));
            }
            return {peak,rms:Math.sqrt(energy/(stop-start)),delta};
          }
          const body=stats(s.loopStart,s.loopEnd-.01);
          // A hand crank has a quiet gap between teeth. Compare with the
          // recording's own 20 ms windows, including its quiet passages.
          const windows=[];
          for(let t=s.loopStart;t+.02<s.loopEnd;t+=.01)windows.push(stats(t,t+.02).rms);
          windows.sort((a,b)=>a-b);
          body.low=windows[Math.floor(windows.length*.01)];
          body.high=windows[Math.floor(windows.length*.99)];
          const seams=[s.loopEnd,s.loopEnd+part].map(time=>stats(time-.01,time+.01));
          results.push({id,rate,body,seams,ending:stats(end+s.fade,end+tail),
            after:stats(end+tail+.03,end+tail+.19),all:stats(0,end+tail)});
          player.dispose();
        }
      }
      return results;
    });
    for(const r of report){
      assert.ok(r.body.rms>.001 && r.ending.peak>.001,JSON.stringify(r));
      assert.ok(r.after.peak<.0001 && r.all.peak<.9,JSON.stringify(r));
      for(const s of r.seams){
        assert.ok(s.rms>r.body.low*.5 && s.rms<r.body.high*1.6,JSON.stringify(r));
        assert.ok(s.delta<Math.max(.08,r.body.delta*1.6),JSON.stringify(r));
      }
    }
    assert.equal(report.length,2*count);
    assert.deepEqual(errors,[]);
    console.log(count,'actions, pointer, keyboard and touch passed,',report.length,'renders at 44.1/48 kHz');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
