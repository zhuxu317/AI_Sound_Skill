// Browser test of the relative-file player, including direct file: access.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch();
 try{
  const page=await b.newPage({offline:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  page.setDefaultTimeout(8000);
  for(const filename of process.argv.length>2 ? process.argv.slice(2):[path.resolve(__dirname,'../examples/packs.html')]){
    await page.goto(pathToFileURL(filename).href);
    for(const width of [320,390,720,1240]){
      await page.setViewportSize({width,height:870});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);
      if(process.env.SFX_SCREENSHOTS && (width===390||width===1240)) await page.screenshot({path:path.join(process.env.SFX_SCREENSHOTS,'packs-'+width+'.png')});
    }
    const data=await page.evaluate(()=>JSON.parse(document.getElementById('data').textContent));
    assert.equal(await page.locator('article').count(),data.rows.length);
    const voice=page.locator('audio');
    for(const name of Object.keys(data.groups)){
      await page.tap('nav button[data-group="'+name+'"]');
      const visible=page.locator('article:visible');
      assert.equal(await visible.count(),data.rows.filter(r=>r.group===name).length);
      const one=visible.first();
      const record=data.rows.find(r=>r.group===name);
      const first=record.files[0];
      await one.locator('.try').tap();
      await page.waitForFunction(()=>document.querySelector('audio').readyState>=2);
      assert.ok(Math.abs(await voice.evaluate(e=>e.duration)-first.duration)<.25);
      assert.equal(await voice.evaluate(e=>e.loop),first.loop);
      if(first.duration>20){
        await voice.evaluate(e=>{e.currentTime=e.duration*.6});
        await page.waitForFunction(()=>{const el=document.querySelector('audio');return el.currentTime>el.duration*.55&&!el.seeking});
      }
      await page.tap('#loop');
      assert.equal(await voice.evaluate(e=>e.loop),!first.loop);
      if(record.files.length>1){
        await one.locator('select').selectOption({index:1});
        await page.waitForFunction(()=>document.querySelector('audio').readyState>=2);
      }
      const save=page.waitForEvent('popup');
      const href=await one.locator('.save').getAttribute('href');
      await one.locator('.save').tap();
      const f=await save;
      await f.waitForURL(new URL(href,page.url()).href);
      assert.ok(fs.statSync(new URL(f.url())).size>0);
      await f.close();
      assert.ok(page.url().endsWith('.html'));
      await page.tap('#stop');
      assert.equal(await voice.evaluate(e=>e.hasAttribute('src')),false);
    }
    await page.fill('#query','_nomatch_xyz_');
    assert.ok(await page.locator('#empty').isVisible());
    await page.tap('#clear');
    assert.equal(await page.locator('article:visible').count(),data.rows.length);
    await page.tap('#random');
    await page.waitForFunction(()=>document.querySelector('audio').readyState>=2);
    await page.keyboard.press('Escape');
    assert.equal(await voice.evaluate(e=>e.paused),true);
    console.log(filename, data.rows.length,'events',Object.keys(data.groups));
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
