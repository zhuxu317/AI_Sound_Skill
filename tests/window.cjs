// Independent real media elements exercise the same file:// paths as a download.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();
  try {
    const p=await b.newPage({offline:true,hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await p.goto(pathToFileURL(path.resolve(__dirname,'../examples/window.html')).href);
    p.setDefaultTimeout(5500);
    for(const width of [320,390,680,1100]){
      await p.setViewportSize({width,height:825});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);
      if(process.env.SFX_SCREENSHOTS&&[390,1100].includes(width)){
        await p.screenshot({path:path.join(process.env.SFX_SCREENSHOTS,'window-'+width+'.png')});
      }
    }
    assert.ok(await p.evaluate(()=>clips.every(a=>a.paused)));
    await p.tap('#closed');
    await p.waitForFunction(()=>clips[0].currentTime>.02&&!clips[0].paused);
    await p.tap('#opened');
    await p.waitForFunction(()=>!clips[1].paused&&clips[0].paused&&clips[1].volume>.32);
    assert.ok(await p.evaluate(()=>clips.every(a=>a.duration>50&&a.loop&&!a.error)));
    await p.keyboard.press('1');
    await p.keyboard.press('2');
    await p.keyboard.press('1');
    await p.waitForFunction(()=>!clips[0].paused&&clips[1].paused&&clips[0].volume>.32);
    await p.locator('#volume').fill('0');
    assert.ok(await p.evaluate(()=>clips.every(a=>a.volume===0)));
    await p.tap('#toggle');
    assert.ok(await p.evaluate(()=>clips.every(a=>a.paused)));
    await p.keyboard.press('Space');
    await p.waitForFunction(()=>!clips[0].paused);
    await p.keyboard.press('Escape');
    await p.waitForFunction(()=>clips.every(a=>a.paused&&a.currentTime<.01));
    assert.deepEqual(errors,[]);
    console.log('Window demo offline: switch, rapid changes, mute, pause and stop passed.');
  } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

