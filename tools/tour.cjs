// Reuse the demo timelines and the production mixer, with repeatable variations.
const {chromium}=require("playwright");
const fs=require("node:fs");
const path=require("node:path");
const {pathToFileURL}=require("node:url");
const wav=require("./wave.cjs");
(async()=>{
  const browser=await chromium.launch();
  const dir=path.resolve(__dirname,"../examples");
  try{
    const page=await browser.newPage({offline:true});
    await page.goto(pathToFileURL(path.join(dir,"library.html")).href);
    const result=await page.evaluate(async()=>{
      const rate=44100,block=rate*6;
      const ctx=new OfflineAudioContext(2,block*SFXScenes.length,rate);
      let seed=216;
      const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      const sfx=GameSFX.create({context:ctx,random,volume:.84});
      for(const [idx,[name,cues]] of SFXScenes.entries()){
        for(const [at,id,pan,power=1] of cues){
          if(!sfx.play(id,{when:idx*6+.10+at,power,pan}))throw Error(name+" dropped "+id);
        }
      }
      const audio=await ctx.startRendering(), sections=[];
      const pcm=new Int16Array(audio.length*2);
      for(let j=0;j<SFXScenes.length;j++){
        const l=audio.getChannelData(0).subarray(j*block,(j+1)*block);
        const r=audio.getChannelData(1).subarray(j*block,(j+1)*block);
        let peak=0,energy=0;
        for(let i=0;i<block;i++){
          peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
          energy+=l[i]*l[i]+r[i]*r[i];
        }
        if(!Number.isFinite(peak)||peak<.01||peak>.876)throw Error("Invalid section");
        // Section trims are based on measured loudness. Only round brief peaks in the reel.
        const trimDb=[4.4,1.4,1.4,2.1,3.2][j];
        const gain=Math.min(.72/peak,.042/Math.sqrt(energy/block))*10**(trimDb/20);
        const round=x=>Math.abs(x)<.56?x:Math.sign(x)*(.56+.17*Math.tanh((Math.abs(x)-.56)/.17));
        for(let i=0;i<block;i++){
          const fade=Math.min(1,(block-1-i)/(.05*rate)), off=(j*block+i)*2;
          pcm[off]=Math.round(round(l[i]*gain)*fade*32767);pcm[off+1]=Math.round(round(r[i]*gain)*fade*32767);
        }
        sections.push([SFXScenes[j][0],j*6,Math.round(round(peak*gain)*1000)/1000]);
      }
      let data="";const raw=new Uint8Array(pcm.buffer);
      for(let i=0;i<raw.length;i+=8192)data+=String.fromCharCode(...raw.subarray(i,i+8192));
      return {rate,sections,pcm:btoa(data)};
    });
    fs.writeFileSync(path.join(dir,"tour.wav"),wav(Buffer.from(result.pcm,"base64"),result.rate));
    console.log(result.sections);
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
