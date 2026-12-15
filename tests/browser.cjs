// Chromium integration checks. Install Playwright separately for this development test.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const root=path.resolve(__dirname,'..');
const screenshotDir=process.env.SFX_SCREENSHOTS;

(async function test(){
  const browser=await chromium.launch();
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'sfx-test-'));
  try{
    const page=await browser.newPage({offline:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    page.setDefaultTimeout(6500);
    await page.addInitScript(()=>{
      const start=AudioBufferSourceNode.prototype.start;
      window.plays=[];
      AudioBufferSourceNode.prototype.start=function(...args){
        plays.push({seconds:this.buffer.duration,rate:this.playbackRate.value});
        return start.apply(this,args);
      };
    });
    const file=name=>pathToFileURL(path.join(root,name)).href;
    async function openEntry(entry, destination) {
      await page.goto(file(entry),{waitUntil:'commit'});
      await page.waitForURL(file('examples/'+destination+'.html'));
      await page.waitForLoadState('load');
      console.log(entry,'→',destination);
    }
    await openEntry('index.html','library');
    assert.equal(await page.locator('article').count(),87);
    const demos=['listen','drop','library'];
    if(fs.existsSync(path.join(root,'examples/workshop.html'))) demos.push('workshop');
    for(const demo of demos){
      if(demo==='workshop') await page.goto(file('examples/workshop.html'));
      else await openEntry('examples/'+(demo==='listen'?'lab':demo)+'.template.html',demo);
      for(const [width,height] of [[320,680],[390,844],[768,920],[1280,850]]){
        await page.setViewportSize({width,height});
        await page.waitForTimeout(80);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),demo+' width '+width);
        if(screenshotDir&&[390,1280].includes(width))await page.screenshot({path:path.join(screenshotDir,demo+'-'+width+'.png'),fullPage:!['workshop','library'].includes(demo)});
      }
      assert.equal(await page.evaluate(()=>plays.length),0);
      if(demo==='listen'){
        await page.click('#compare');
        await page.waitForFunction(()=>plays.length===3&&document.querySelector('#status').textContent==='待机');
        assert.ok(await page.evaluate(()=>document.querySelector('#source').textContent.includes('采样')));
        await page.click('#loop');
        await page.waitForFunction(()=>plays.length>=7);
        await page.click('#stop');
        const n=await page.evaluate(()=>plays.length);
        await page.waitForTimeout(1050);
        assert.equal(await page.evaluate(()=>plays.length),n);
        await page.click('[data-id=metal]');
        await page.keyboard.press('b');
        await page.click('#scene');
        await page.waitForFunction(()=>document.querySelector('#scene').getAttribute('aria-pressed')==='false');
        assert.ok(await page.evaluate(()=>document.querySelector('#error').hidden));
        assert.ok(await page.evaluate(()=>plays.length)>=n+7);
      }else if(demo==='drop'){
        await page.click('#run');
        await page.waitForFunction(()=>plays.length>=8);
        await page.click('#clear');
        await page.click('#tone');
        await page.keyboard.press('3');
        await page.waitForFunction(()=>document.getElementById('log').textContent.includes('石头'));
        await page.click('#foley');
        await page.click('#pads button:nth-child(4)');
        await page.waitForFunction(()=>document.getElementById('log').textContent.includes('金属'));
      }else if(demo==='workshop'){
        assert.equal(await page.locator('article').count(),7);
        assert.equal(await page.locator('#terms').textContent(),'COOL 1.0 ↗');
        for (let i=1; i<=2; i++){
          const n=await page.evaluate(()=>plays.length);
          await page.click('#scenes button:nth-child('+i+')');
          await page.waitForFunction(n=>plays.length>n+3,n);
          await page.click('#stop');
        }
      }else{
        assert.equal(await page.locator('article').count(),87);
        assert.equal(await page.locator('#app').isVisible(),true);
        await page.click('#shuffle');
        await page.waitForFunction(()=>document.querySelector('#status').textContent==='播放结束');
        await page.fill('#query','not_an_audio_event_123');
        assert.ok(await page.locator('#reset').isVisible());
        assert.ok(await page.locator('#shuffle').isDisabled());
        await page.click('#reset');
        assert.equal(await page.locator('article:visible').count(),87);
        await page.fill('#query','刀剑碰撞');
        assert.equal(await page.locator('article:visible').count(),1);
        await page.click('article:visible .play');
        await page.waitForFunction(()=>document.querySelector('#status').textContent==='播放结束');
        await page.click('article:visible .wave');
        await page.waitForFunction(()=>document.querySelector('#status').textContent==='播放结束');
        await page.click('article:visible .take button:nth-child(2)');
        await page.waitForFunction(()=>document.querySelector('#status').textContent==='播放结束');
        const pendingDownload=page.waitForEvent('download');
        await page.click('article:visible a.download');
        const download=await pendingDownload;
        assert.equal(download.suggestedFilename(),'metal-02.wav');
        assert.deepEqual(fs.readFileSync(await download.path()),fs.readFileSync(path.join(root,'game-sfx-engineer/assets/core/metal-02.wav')));
        const bytes=await page.evaluate(async()=>{
          const url=document.querySelector('[data-id=metal] a.download').href;
          return Array.from(new Uint8Array(await (await fetch(url)).arrayBuffer()));
        });
        assert.deepEqual(Buffer.from(bytes),fs.readFileSync(path.join(root,'game-sfx-engineer/assets/core/metal-02.wav')));
        await page.fill('#query','kenney');
        assert.equal(await page.locator('article:visible').count(),64);
        await page.fill('#query','');
        await page.click('button[data-group=steps]');
        assert.equal(await page.locator('article:visible').count(),7);
        for (let i=1; i<=5; i++){
          const n=await page.evaluate(()=>plays.length);
          await page.click('#scenes button:nth-child('+i+')');
          await page.waitForFunction(n=>plays.length>n+5,n);
          await page.keyboard.press('Escape');
          assert.equal(await page.locator('#scenes [aria-pressed=true]').count(),0);
        }
        await page.click('#scenes button:first-child');
        await page.waitForFunction(()=>document.querySelector('#status').textContent==='播放结束',null,{timeout:8500});
        assert.equal(await page.locator('#scenes [aria-pressed=true]').count(),0);
      }
      console.log(demo,'offline passed, buffer starts',await page.evaluate(()=>plays.length));
    }
    const dsp=path.join(temp,'synth.js'),samples=path.join(temp,'samples.js');
    for(const [mode,file] of [['sample',samples],['synth',dsp]]){
      execFileSync('python3',[path.join(root,'game-sfx-engineer/scripts/sfx.py'),'build','all','--out',file,'--mode',mode]);
      await page.goto('about:blank');
      await page.addScriptTag({path:file});
      const results=await page.evaluate(async()=>{
        const peaks={};
        for(const id of Object.keys(GameSFXBank.events)){
          const c=new OfflineAudioContext(2,48000,48000);
          const s=GameSFX.create({context:c,bank:{events:{[id]:GameSFXBank.events[id]}},random:()=>.4});
          if(!await s.unlock()||!s.play(id,{pan:-1}))throw Error(id);
          const output=await c.startRendering();
          const peak=k=>output.getChannelData(k).reduce((a,x)=>Math.max(a,Math.abs(x)),0);
          if(!(peak(0)>.015&&peak(0)<=.876&&peak(1)<.001))throw Error('Channel check failed: '+id);
          peaks[id]=peak(0);
          s.dispose();
        }
        const c=new OfflineAudioContext(2,48000,48000);
        const s=GameSFX.create({context:c,maxVoices:8,volume:1});
        for(let i=0;i<8;i++)for(const id of Object.keys(peaks))s.play(id,{when:i*.10,gain:2});
        const bus=(await c.startRendering()).getChannelData(0);
        return [Object.keys(peaks).length,bus.reduce((a,x)=>Math.max(a,Math.abs(x)),0)];
      });
      assert.equal(results[0],mode==='sample'?87:8);
      assert.ok(results[1]>.1&&results[1]<=.876);
      console.log(mode,'events rendered, loud mix peak',results);
    }
    assert.deepEqual(errors,[]);
  }finally{
    await browser.close();
    for(const f of ['synth.js','samples.js'])fs.rmSync(path.join(temp,f),{force:true});
    fs.rmdirSync(temp);
  }
})().catch(err=>{console.error(err);process.exitCode=1});
