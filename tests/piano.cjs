// Exercise the file-based piano player without a server or network access.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  const b=await chromium.launch({args:['--mute-audio']});
  try{
    const p=await b.newPage({offline:true,hasTouch:true});
    p.setDefaultTimeout(9000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await p.goto(pathToFileURL(path.resolve(process.argv[2]||'packs/piano/index.html')).href);
    for(const width of [320,390,1100]){
      await p.setViewportSize({width,height:840});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(process.env.SFX_SCREENSHOTS)await p.screenshot({path:path.join(process.env.SFX_SCREENSHOTS,'piano-'+width+'.png')});
    }
    const buttons=p.locator('#keys button');
    assert.equal(await buttons.count(),20);
    for(let i=0;i<20;i++){
      await buttons.nth(i).tap();
      await p.waitForFunction(index=>chosen===index && pads[index].audio.currentTime>.025 &&
        !pads[index].audio.paused && pads[index].audio.currentSrc===document.querySelector('#save').href,i);
    }
    const popup=p.waitForEvent('popup');
    const href=await p.locator('#save').getAttribute('href');
    assert.equal(href,'piano_g5_ff-01.wav');
    await p.tap('#save');
    const file=await popup;
    await file.waitForURL(new URL(href,p.url()).href);
    await file.close();
    await p.bringToFront();
    await p.tap('#stop');
    await p.evaluate(()=>{
      window.played=[];
      pads.forEach((pad,i)=>pad.audio.addEventListener('playing',()=>played.push(i)));
    });
    await p.tap('#ramp');
    await p.waitForFunction(()=>played.length>=4);
    assert.deepEqual(await p.evaluate(()=>played.splice(0)),[4,9,14,19]);
    await p.tap('#combo');
    await p.waitForFunction(()=>played.length>=5);
    assert.deepEqual(await p.evaluate(()=>played.splice(0)),[15,16,17,18,19]);
    await p.tap('#ramp');
    await p.waitForFunction(()=>played.length===1);
    await p.keyboard.press('Escape');
    await p.waitForTimeout(1400);
    assert.ok(await p.evaluate(()=>played.length===1 && pads.every(p=>p.audio.paused)));
    assert.deepEqual(errors,[]);
    console.log('Piano passed: 20 velocity pads, ramp, combo, file selection and cancellation.');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
