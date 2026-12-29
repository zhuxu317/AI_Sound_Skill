// Optional soak test. Defaults to ambience. Use --short for every short take,
// or add --files=one.wav,two.ogg for a specific list from the catalog.
const assert = require('node:assert/strict');
const playwright = require('playwright');
const {pathToFileURL} = require('node:url');
const path = require('node:path');

(async () => {
  const engine = process.env.SFX_BROWSER || 'chromium';
  assert.ok(['chromium','webkit','firefox'].includes(engine));
  const browser = await playwright[engine].launch(engine==='chromium'?{args:['--mute-audio']}:{});
  try {
    // In WebKit offline mode blocks file: navigation too. Always deny HTTP(S).
    const page = await browser.newPage({offline:engine!=='webkit'});
    await page.context().route(/^https?:/i, route=>route.abort());
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
    const args = process.argv.slice(2);
    const file = args.find(a=>!a.startsWith('--')) || path.resolve(__dirname, '../examples/packs.html');
    const names = args.find(a=>a.startsWith('--files='))?.slice(8).split(',');
    await page.goto(pathToFileURL(file).href);
    await page.locator('audio').evaluate(el=>{el.muted=true});
    const tracks = await page.evaluate(({names, short}) => JSON.parse(document.querySelector('#data').textContent)
      .rows.flatMap(row => row.files.map((clip,index)=>({id:row.id,index,clip})))
      .filter(({clip}) => names ? names.includes(clip.file) : clip.file.endsWith(short?'.wav':'.ogg')),
      {names,short:args.includes('--short')});
    assert.ok(tracks.length);
    console.log(engine,tracks.length,'tracks, first',tracks[0].clip.file);
    if(names)assert.equal(names.length, tracks.length);
    let count = 0, total = 0;
    for (const track of tracks) {
      const clip = track.clip;
      const article = page.locator('article[data-id="'+track.id+'"]');
      if (track.index) await article.locator('select').selectOption({index:track.index});
      else await article.locator('.try').click();
      if (clip.loop) await page.locator('#loop').click();
      const result = await page.evaluate(seconds => new Promise((resolve, reject) => {
        const a = document.querySelector('audio');
        const timeout = setTimeout(() => reject(Error('playback timeout')), (seconds+30)*1000);
        const start = performance.now();
        let last = a.currentTime, gap = 0, high = last;
        function tick() {
          gap = Math.max(gap, a.currentTime-last);
          last = a.currentTime;
          high = Math.max(high, last);
        }
        a.addEventListener('timeupdate', tick);
        a.onerror = () => reject(Error(a.error.message));
        const finish = () => {
          clearTimeout(timeout);
          a.removeEventListener('timeupdate', tick);
          a.onended = null;
          resolve({url:a.currentSrc, duration:a.duration, rate:a.playbackRate, gap,
            high, end:a.currentTime, elapsed:(performance.now()-start)/1000});
        };
        a.onended = finish;
        if(a.ended) finish();
        if(a.error) reject(Error(a.error.message));
      }), clip.duration);
      assert.equal(result.rate, 1);
      assert.ok(result.url.endsWith('/'+clip.file), track.id);
      assert.ok(Math.abs(result.duration-clip.duration) < 0.1,
        track.id+' expected '+clip.duration+' s, reported '+result.duration+
        ' s, highest progress '+result.high+' s, end '+result.end+' s, elapsed '+result.elapsed+' s');
      assert.deepEqual(errors, []);
      total += result.duration;
      console.log(++count+'/'+tracks.length, clip.file, result.duration.toFixed(2)+'s',
        'max timeupdate interval', result.gap.toFixed(2)+'s');
    }
    console.log('Finished',count,'tracks at 1x,',total.toFixed(2),'seconds');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
