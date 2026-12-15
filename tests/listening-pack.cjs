// Run after tools/build_examples.py. Test the listening ZIP offline.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process');
(async()=>{
  const browser=await chromium.launch();
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'listening-'));
  try{
    const zip=path.resolve(__dirname,'../dist/AI_Sound_Skill-listen.zip');
    execFileSync('python3',['-m','zipfile','-e',zip,temp]);
    const files=fs.readdirSync(temp).sort();
    assert.deepEqual(files,['01 打开音效库.html','02 三种音源对比.html','03 落球实验.html','04 连续实录对比.html']);
    const urls=files.map(name=>pathToFileURL(path.join(temp,name)).href);
    const page=await browser.newPage({offline:true,isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
    page.setDefaultTimeout(8000);
    const errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    await page.goto(urls[0]);
    assert.equal(await page.locator('article').count(),87);
    await page.tap('#scenes button:first-child');
    await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('五种路面'));
    await page.tap('#stop');
    await page.fill('#query','金属');
    await page.tap('[data-id=metal] .play');
    await page.waitForFunction(()=>document.querySelector('#status').textContent==='播放结束');
    await page.tap('[data-id=metal] .take button:nth-child(3)');
    const save=page.waitForEvent('download');
    await page.tap('[data-id=metal] .download');
    assert.equal((await save).suggestedFilename(),'metal-03.wav');
    await page.tap('#other');
    await page.waitForURL(urls[1]);
    assert.ok(await page.locator('#compare').isVisible());
    await page.goBack();
    await page.waitForURL(urls[0]);
    await page.getByText('落球实验',{exact:true}).tap();
    await page.waitForURL(urls[2]);
    await page.getByText('返回音效库',{exact:true}).tap();
    await page.waitForURL(urls[0]);
    assert.equal(await page.locator('#scenes button').count(),5);
    assert.equal(await page.locator('#extras').count(),0);
    await page.getByText('连续实录对比',{exact:true}).tap();
    await page.waitForURL(urls[3]);
    await page.tap('#hold');
    await page.waitForFunction(()=>control?.state==='tail');
    await page.getByText('返回音效库',{exact:true}).tap();
    await page.waitForURL(urls[0]);
    assert.deepEqual(errors,[]);
    console.log('Offline ZIP passed: touch playback, variant 03 download, navigation and return.');
  }finally{
    await browser.close();
    for(const file of fs.readdirSync(temp))fs.unlinkSync(path.join(temp,file));
    fs.rmdirSync(temp);
  }
})().catch(e=>{console.error(e);process.exitCode=1});
