// Render the same five-second scene three times through the offline demo's audio graph.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

function wav(raw, rate) {
  const bytes = Buffer.alloc(44);
  bytes.write("RIFF"); bytes.writeUInt32LE(36 + raw.length, 4);
  bytes.write("WAVEfmt ", 8); bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(2, 22);
  bytes.writeUInt32LE(rate, 24); bytes.writeUInt32LE(4*rate, 28);
  bytes.writeUInt16LE(4, 32); bytes.writeUInt16LE(16, 34);
  bytes.write("data", 36); bytes.writeUInt32LE(raw.length, 40);
  return Buffer.concat([bytes,raw]);
}

(async function render(){
  const dir = path.resolve(__dirname, "../examples");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({offline:true});
    await page.goto(pathToFileURL(path.join(dir,"listen.html")).href);
    const { base64, rate, peak, levels } = await page.evaluate(async () => {
      const rate=44100, ctx=new OfflineAudioContext(2,rate*15,rate);
      const cues=[
        [.13,"step",-.58,.84],[.48,"step",-.31,.96],
        [.86,"swing",.25,.92],[1.04,"metal",.22,1],
        [1.52,"swing",-.20,.8],[1.69,"metal",-.24,.83],
        [2.53,"shot",.15,1],[3.29,"shot",-.18,.96],[3.45,"shot",-.06,.92],
        [3.61,"shot",.12,.89],[4.37,"pickup",0,.90]
      ];
      const rng = () => {let n=7331;return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)};
      const b=GameSFX.create({context:ctx,mode:"synth",random:rng()});
      const c=GameSFX.create({context:ctx,mode:"sample",random:rng()});
      for(const [at,id,pan,power] of cues){
        const data=simpleTone(id,32000), src=ctx.createBufferSource();
        src.buffer=ctx.createBuffer(1,data.length,32000);src.buffer.copyToChannel(data,0);
        const amp=ctx.createGain(), stereo=ctx.createStereoPanner();
        amp.gain.value=power;stereo.pan.value=pan;
        src.connect(amp).connect(stereo).connect(ctx.destination);src.start(at);
        if(!b.play(id,{when:5+at,pan,power})||!c.play(id,{when:10+at,pan,power}))throw Error("Dropped cue: "+id);
      }
      const rendered=await ctx.startRendering();
      const channels=[0,1].map(i=>rendered.getChannelData(i));
      const levels=[0,0,0];
      let peak=0;
      for (const channel of channels) {
        let dc=0,low=0;
        for(let i=0;i<channel.length;i++){
          const x=channel[i];
          peak=Math.max(peak,Math.abs(x));
          dc+=.0071*(x-dc);const y=x-dc;low+=.215*(y-low);
          levels[Math.floor(i/(5*rate))]+=(y+.59*(y-low))**2;
        }
      }
      if(!Number.isFinite(peak)||peak<=.02||peak>=.99||Math.min(...levels)<=0)throw Error("Bad peak or silence");
      // Use one shared trim per five-second section for listening comparisons only.
      // A final +/-0.4 dB correction uses the measured EBU R128 section loudness.
      const trimDb=[0,-.4,.4];
      const gains=levels.map((p,i)=>Math.sqrt(Math.min(...levels)/p)*.76/peak*10**(trimDb[i]/20));
      const data=new Int16Array(rendered.length*2);
      for(let i=0;i<rendered.length;i++)for(let j=0;j<2;j++){
        data[2*i+j]=Math.round(channels[j][i]*gains[Math.floor(i/(5*rate))]*32767);
      }
      let str="";const buf=new Uint8Array(data.buffer);
      for(let i=0;i<buf.length;i+=8192)str+=String.fromCharCode(...buf.subarray(i,i+8192));
      return {base64:btoa(str),rate,peak,levels:levels.map(p=>10*Math.log10(p/rate))};
    });
    const file=path.join(dir,"compare.wav");
    fs.writeFileSync(file,wav(Buffer.from(base64,"base64"),rate));
    console.log(file,{peakBeforeTrim:peak,weightedEnergyBeforeTrimDb:levels});
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
