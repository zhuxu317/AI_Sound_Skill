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
      if(!data.standalone)await page.tap('nav button[data-group="'+name+'"]');
      const visible=page.locator('article:visible');
      assert.equal(await visible.count(),data.rows.filter(r=>r.group===name).length);
      const one=visible.first();
      const record=data.rows.find(r=>r.group===name);
      const sections=[...new Set(data.rows.filter(r=>r.group===name).map(r=>r.section).filter(Boolean))];
      if(sections.length>1){
        for(const label of sections){
          await page.locator('#sections').getByText(label,{exact:true}).tap();
          assert.equal(await visible.count(),data.rows.filter(r=>r.group===name&&r.section===label).length);
        }
        await page.locator('#sections button').first().tap();
      }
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
      if(name==='motion'||name==='arcana'){
        const r=data.rows.find(row=>row.group===name&&row.files.some(f=>f.credit!==undefined));
        const entry=page.locator('article[data-id="'+r.id+'"]');
        for(const [index,file] of r.files.entries()){
          await entry.locator('select').selectOption({index});
          const links=entry.locator('details a');
          assert.equal(await links.count(),1);
          assert.equal(await links.first().getAttribute('href'),r.credits[file.credit].href);
        }
        await page.tap('#stop');
      }
      if(name==='city'||name==='nature'){
        for(const r of data.rows.filter(r=>r.group===name)){
          const file=r.files[0];
          await page.locator('article[data-id="'+r.id+'"] .try').click();
          await page.waitForFunction(f=>{
            const a=document.querySelector('audio');
            return a.src.endsWith(f)&&!a.paused&&a.currentTime>.02;
          },file.file);
          assert.ok(Math.abs(await voice.evaluate(e=>e.duration)-file.duration)<.04);
          assert.equal(await voice.evaluate(e=>e.loop),file.loop);
          for(let i=0;i<(file.loop?2:1);i++){
            await voice.evaluate(e=>{e.currentTime=e.duration-.17});
            await page.waitForFunction(loop=>{
              const a=document.querySelector('audio');
              return !a.seeking&&(loop?!a.paused&&a.currentTime<1:a.paused&&a.ended);
            },file.loop);
          }
        }
        await page.tap('#stop');
      }
    }
    if(!data.standalone)await page.tap('#groups button:first-child');
    const multi=data.rows.find(r=>r.files.length>1);
    if(multi){
      const target=multi.files[1].file;
      await page.fill('#query','packs/'+multi.group+'/'+target.toUpperCase());
      assert.equal(await page.locator('article:visible').count(),1);
      assert.equal(await page.locator('article:visible select').evaluate(s=>s.selectedIndex),1);
      assert.ok((await page.locator('article:visible a.save').getAttribute('href')).endsWith(target));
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
