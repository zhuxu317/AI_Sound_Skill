// Run with --all to play all takeoff / landing / flight combinations at 1x.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({args:['--mute-audio']});
  try{
    const page=await browser.newPage({offline:true,viewport:{width:360,height:800},hasTouch:true});
    const errors=[];
    page.setDefaultTimeout(8000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await page.goto(pathToFileURL(path.resolve(__dirname,'../packs/foley/steps.html')).href+'#jump');
    await page.evaluate(()=>{
      const create=GameSFX.create;
      window.calls=[];
      GameSFX.create=opts=>{
        const player=create(opts), play=player.play;
        player.play=(id,options)=>{
          const handle=play(id,options);
          calls.push({id,when:options.when,ok:!!handle});
          return handle;
        };
        return player;
      };
    });
    const [from,to,flight]=await page.evaluate(()=>['from','to','flight'].map(id=>
      Array.from(document.getElementById(id).options,o=>o.value)));
    assert.deepEqual([from.length,to.length,flight.length],[8,10,3]);
    const full=process.argv.includes('--all');
    const cases=full?from.flatMap(a=>to.flatMap(b=>flight.map(s=>[a,b,s]))):
      [['metal','pool','0.36'],['hard_snow','hard_snow','0.64'],['wet_gravel','mud','0.94']];
    let n=0;
    for(const [a,b,s] of cases){
      await page.selectOption('#from',a);
      await page.selectOption('#to',b);
      await page.selectOption('#flight',s);
      await page.tap('#tour');
      await page.waitForFunction(()=>document.querySelector('#status').textContent==='播放完毕');
      const calls=await page.evaluate(()=>window.calls.splice(0));
      const run=a==='metal'?'foley_catrun':'foley_'+a+'_run';
      assert.deepEqual(calls.map(c=>c.id),[run,run,'foley_'+a+'_jump',
        b==='hard_snow'?'foley_snow_land':'foley_'+b+'_land']);
      assert.ok(calls.every(c=>c.ok));
      const expected=[0,.32,.64,.64+Number(s)];
      for(let i=0;i<4;i++)assert.ok(Math.abs(calls[i].when-calls[0].when-expected[i])<1e-6);
      assert.equal(await page.locator('#jumper').getAttribute('cx'),'640');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(++n%30===0)console.log(n+'/'+cases.length,'jump sequences complete');
    }
    await page.tap('#tour');
    await page.waitForFunction(()=>engine.activeCount>0);
    await page.tap('#steps');
    await page.waitForTimeout(1900);
    assert.equal(await page.evaluate(()=>engine.activeCount),0);
    assert.equal(await page.locator('#status').textContent(),'选地面开始');
    assert.deepEqual(errors,[]);
    console.log(n,'jump combinations passed. Switching modes cancelled scheduled audio.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
