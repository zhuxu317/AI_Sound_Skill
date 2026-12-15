const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();
  try{
    const p=await b.newPage({offline:true,hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await p.goto(pathToFileURL(path.resolve(__dirname,'../examples/field.html')).href);
    p.setDefaultTimeout(4500);
    for(const width of [320,390,820,1200]){
      await p.setViewportSize({width,height:860});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),String(width));
      if(process.env.SFX_SCREENSHOTS && (width===390||width===1200))
        await p.screenshot({path:path.join(process.env.SFX_SCREENSHOTS,'field-'+width+'.png'),fullPage:true});
    }
    assert.equal(await p.locator('.take button').count(),6);
    for(const btn of await p.locator('.take button').all()){
      await btn.tap();await p.waitForFunction(()=>active.size>0);
      assert.ok(await btn.evaluate(e=>e.classList.contains('active')));
      await p.click('#stop');await p.waitForFunction(()=>active.size===0);
    }
    const d=p.waitForEvent('download');
    await p.locator('.save').nth(5).click();
    const f=await d;
    assert.equal(f.suggestedFilename(),'case-3-b.wav');
    assert.ok(fs.statSync(await f.path()).size>400000);
    await p.click('#sequence');
    await p.waitForFunction(()=>document.querySelectorAll('.take button')[1].classList.contains('active'));
    await p.keyboard.press('Escape');
    await p.tap('#hold');
    await p.waitForFunction(()=>control?.state==='tail');
    await p.waitForFunction(()=>!control);
    await p.focus('#hold');await p.keyboard.down('Space');
    await p.waitForFunction(()=>document.getElementById('phase').textContent.includes('循环'));
    await p.keyboard.up('Space');await p.waitForFunction(()=>control?.state==='tail');
    await p.click('#stop');
    await p.waitForFunction(()=>!control && !hold && !pressed);
    const rect=await p.locator('#hold').boundingBox();
    await p.mouse.move(rect.x+10,rect.y+10);await p.mouse.down();
    await p.waitForFunction(()=>control?.state==='playing');
    await p.mouse.move(5,5);await p.mouse.up();
    await p.waitForFunction(()=>control?.state==='tail');
    await p.click('#one');
    await p.waitForFunction(()=>active.size===1 && !control);
    await p.waitForFunction(()=>active.size===0);
    const levels=await p.evaluate(async()=>{
      const results=[];
      for(const [rate,when] of [[44100,.005],[48000,.82],[48000,4.441]]){
        const c=new OfflineAudioContext(2,Math.ceil((when+2.2)*rate),rate);
        const buf=await c.decodeAudioData(await point('dynamic.wav').arrayBuffer());
        const voice=GameAudioHold.start(c,buf,timing);
        const scheduled=c.suspend(when);
        const render=c.startRendering();
        await scheduled;
        voice.release();voice.release();
        await c.resume();
        const result=await render;
        const x=result.getChannelData(0);
        const peak=(a,b)=>x.subarray(Math.floor(a*rate),Math.floor(b*rate)).reduce((m,v)=>Math.max(m,Math.abs(v)),0);
        results.push([peak(0,.09),peak(when+.12,when+.32),peak(when+1.96,when+2.18),peak(0,when+2.2)]);
      }
      return results;
    });
    for(const [attack,tail,silence,peak] of levels){
      assert.ok(attack>.01 && tail>.0001 && silence===0 && peak<1,JSON.stringify(levels));
    }
    assert.deepEqual(errors,[]);
    console.log('A/B, stereo download, touch, Space, drag out, sustain, release, playback restart OK');
  } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
