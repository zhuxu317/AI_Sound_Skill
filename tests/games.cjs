// Offline checks for the four playable HTML files and the comparison player.
// Install Playwright with Chromium. Set BROWSER=webkit for a second engine.
const {chromium,webkit}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),assert=require('node:assert/strict');
const base=process.env.DEMO_URL||pathToFileURL(path.resolve(__dirname,'../examples')+path.sep).href;
const langs=['en','zh-CN','zh-TW','ja','ko','de','fr','es','pt-BR','it'];
const engine=process.env.BROWSER==='webkit'?webkit:chromium;
(async()=>{
 const options=engine===chromium?{args:['--mute-audio']}:{};
 if(base.startsWith('https:')&&process.env.HTTPS_PROXY)options.proxy={server:process.env.HTTPS_PROXY};
 const browser=await engine.launch(options);
 try{
  const p=await browser.newPage({locale:'zh-CN'});
  if(base.startsWith('file:'))await p.route(/^https?:/,r=>r.abort());
  p.setDefaultTimeout(8500);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const change=lang=>p.selectOption('#language',lang);
  const open=async(name,query='')=>{
    const url=new URL(name+'.html'+query,base);
    if(process.env.DEMO_VERSION)url.searchParams.set('v',process.env.DEMO_VERSION);
    await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000});
    await p.waitForFunction(()=>document.querySelector('#language')?.options.length===10);
  };
  const languages=async name=>{
    for(const width of [375,1120]){
      await p.setViewportSize({width,height:870});
      const titles=new Set();
      for(const lang of langs){
        await change(lang);
        const page=await p.evaluate(()=>({
          lang:document.documentElement.lang,title:document.title,
          overflow:document.documentElement.scrollWidth>innerWidth+1,
          labels:[...document.querySelectorAll('button,h1,[data-ui],[data-page],#games,[role=status]')]
           .filter(e=>e.getClientRects().length).map(e=>e.innerText).join(' '),
          bad:[...document.querySelectorAll('a[data-page]')].some(a=>new URL(a.href).searchParams.get('lang')!==UI.lang)
        }));
        assert.equal(page.lang,lang);
        assert(!page.overflow&&!page.bad,name+' '+lang+' '+width);
        if(!['zh-CN','zh-TW','ja'].includes(lang))assert.doesNotMatch(page.labels,/[\u4e00-\u9fff]/);
        titles.add(page.title);
      }
      assert.equal(titles.size,10);
    }
    await change('zh-CN');
    console.log(name,'10 languages at 375 and 1120 px');
  };
  await open('sports','?lang=de&sport=2');
  assert.equal(await p.inputValue('#language'),'de');
  assert.equal(await p.evaluate(()=>stageSound.state.profile),2);
  await languages('sports');
  assert.equal(await p.locator('#pads button').count(),25);
  await p.click('#compare');
  await p.waitForFunction(()=>stageSound.ctx?.state==='running');
  await p.click('#stop');
  await p.click('#games button');
  await p.locator('canvas').click();
  await p.waitForFunction(()=>stageSound.count>0);
  await change('fr');
  await p.waitForFunction(()=>!document.querySelector('#again').disabled);
  await p.keyboard.press('r');
  assert.equal(await p.evaluate(()=>stageSound.mode),'A');
  await p.waitForFunction(()=>!document.querySelector('#again').disabled);
  assert.equal(await p.evaluate(()=>stageSound.scores[0][1]),1);
  await p.keyboard.press('2');
  assert.equal(await p.evaluate(()=>stageSound.mode),'B');
  await open('duel','?lang=ko');
  assert.equal(await p.inputValue('#language'),'ko');
  await languages('duel');
  await p.click('#start');
  await p.waitForFunction(()=>stageSound.ctx?.state==='running');
  await p.keyboard.press('1');
  assert.equal(await p.evaluate(()=>stageSound.mode),'A');
  await change('ja');
  await p.keyboard.press('2');
  assert.equal(await p.evaluate(()=>stageSound.mode),'B');
  await p.waitForFunction(()=>{const r=stageSound.round;return r.phase==='wait'&&r.left<.3&&r.left>.045});
  await p.keyboard.press('Space');
  await p.waitForFunction(()=>stageSound.round.phase==='counter');
  await p.keyboard.press('j');
  await p.waitForFunction(()=>stageSound.round.foe===4);
  await open('underrun','?lang=it');
  assert.equal(await p.inputValue('#language'),'it');
  await languages('underrun');
  await p.waitForFunction(()=>window.entity_player&&window.audio_sfx_shoot);
  assert.deepEqual(await p.evaluate(()=>[c.width,c.height,stageSound.mode]),[1024,576,'B']);
  const box=await p.locator('canvas').boundingBox();
  await p.mouse.move(box.x+box.width*.5,box.y+box.height*.34);
  await p.mouse.down();
  await p.waitForFunction(()=>stageSound.ctx.state==='running'&&stageSound.mix.holding&&stageSound.count>=3);
  await p.mouse.up();
  await p.waitForFunction(()=>!stageSound.mix.holding);
  const before=await p.evaluate(()=>[entity_player.z,stageSound.count]);
  await p.keyboard.down('w');
  await p.waitForFunction(z=>entity_player.z<z-1,before[0]);
  await p.keyboard.up('w');
  await p.keyboard.press('1');
  assert.equal(await p.evaluate(()=>stageSound.mode),'A');
  await p.keyboard.press('q');
  assert.equal(await p.evaluate(()=>stageSound.weapon.label),'AK-47');
  await p.keyboard.down('Space');
  await p.waitForFunction(n=>stageSound.count>n,before[1]);
  await p.keyboard.up('Space');
  await p.keyboard.press('2');
  const last=await p.evaluate(()=>stageSound.count);
  await p.keyboard.down('Space');
  await p.waitForFunction(n=>stageSound.count>n&&stageSound.mix.kit.activeCount>0,last);
  await p.keyboard.up('Space');
  await p.click('#pulse');
  await p.keyboard.press('e');
  assert.deepEqual(await p.evaluate(()=>[stageSound.mode,stageSound.state.profile,!!keys[key_shoot]]),['B',3,false]);
  await p.click('#cannon');
  assert.equal(await p.evaluate(()=>stageSound.state.profile),1);
  await p.addInitScript(()=>{
    if(location.pathname.endsWith('/cards.html')){
      let seed=15;
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    }
  });
  await open('cards','?lang=fr');
  assert.equal(await p.inputValue('#language'),'fr');
  await languages('cards');
  await p.click('#deal');
  await p.waitForFunction(()=>stageSound.ctx?.state==='running'&&stageSound.count>0);
  await p.waitForFunction(()=>stageSound.state.status==='choose');
  await p.keyboard.press('1');
  await p.keyboard.press('h');
  await p.waitForFunction(()=>stageSound.state.you.length===3);
  await change('de');
  await p.click('#b');
  await p.waitForFunction(()=>stageSound.state.status==='result');
  assert.deepEqual(await p.evaluate(()=>[stageSound.mode,stageSound.state.points,stageSound.state.result]),['B',1,'twentyOne']);
  await p.click('#again');
  await p.waitForFunction(()=>stageSound.state.status==='choose');
  await p.click('#stand');
  await p.waitForFunction(()=>stageSound.state.status==='result');
  assert.equal(await p.evaluate(()=>stageSound.state.round),2);
  await open('showreel','?lang=fr&scene=cards');
  await p.waitForFunction(()=>v.readyState>=1&&document.querySelector('#go').href.includes('cards.html?lang=fr'));
  assert(Math.abs(await p.evaluate(()=>v.duration)-32)<.1);
  await p.click('#launch');
  await p.waitForFunction(()=>!v.paused&&v.currentTime>=12&&v.currentTime<14&&document.querySelector('#launch').hidden);
  await p.evaluate(()=>v.pause());
  await languages('showreel');
  const expected=['underrun',0,'duel','cards',2,1,3,4];
  assert.equal(await p.locator('#chapters button').count(),expected.length);
  for(const [i,s] of expected.entries()){
    await p.locator('#chapters button').nth(i).click();
    await p.waitForFunction(t=>!v.paused&&!v.seeking&&v.currentTime>=t&&v.currentTime<t+2,i*4);
    const link=new URL(await p.getAttribute('#go','href'));
    assert.equal(link.searchParams.get('lang'),'zh-CN');
    const sport=typeof s==='number';
    assert.equal(link.searchParams.get('sport'),sport?String(s):null);
    assert(link.pathname.endsWith((sport?'sports':s)+'.html'));
    assert((await p.textContent('#a')).includes(s==='underrun'?'原版':'合成声'));
    await p.click('#b');
    await p.waitForFunction(t=>!v.seeking&&v.currentTime>=t&&v.currentTime<t+2,i*4+2);
    await p.click('#a');
    await p.waitForFunction(t=>!v.seeking&&v.currentTime>=t&&v.currentTime<t+2,i*4);
  }
  await p.locator('#chapters button').nth(2).click();
  await change('it');
  await p.click('#go');
  await p.waitForFunction(()=>window.stageSound?.round?.phase==='intro');
  assert.equal(await p.inputValue('#language'),'it');
  await open('gallery','?lang=ja&clip=sword');
  assert.equal(await p.locator('.tile[aria-pressed=true]').getAttribute('data-clip'),'sword');
  await p.keyboard.press('Escape');
  await languages('gallery');
  await p.waitForFunction(()=>[...document.images].every(img=>img.naturalWidth>0));
  assert.equal(await p.locator('.tile').count(),6);
  await p.evaluate(()=>{
    window.plays=[];
    const audio=document.querySelector('audio');
    audio.volume=.001;
    audio.onplaying=()=>plays.push([audio.currentSrc,document.querySelector('#wav').href]);
  });
  await p.click('#all');
  await p.waitForFunction(()=>plays.length===6&&!playing,null,{timeout:45000});
  const sounds=await p.evaluate(()=>plays);
  assert.equal(new Set(sounds.map(row=>row[0])).size,6);
  assert(sounds.every(([src,file])=>src===file));
  assert.deepEqual(errors,[]);
  console.log('Sports replay, duel counter, UNDERRUN weapons, hit/stand, eight A/B scenes, handoff and six WAV previews OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
