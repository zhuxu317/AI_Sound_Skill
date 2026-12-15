// MIT (see repository LICENSE). Reuse with a decoded buffer and matching loop.json.
// The source contains a recorded lead-in, an edited loop and an exit tail.
(function(root) {
  'use strict';
  function start(ctx, buffer, config, output=ctx.destination, onend=()=>{}) {
    const {loopStart,loopEnd,tailStart,exits,fade}=config;
    if(!(0<=loopStart && loopStart<loopEnd && loopEnd<=tailStart && tailStart+fade<buffer.duration
         && fade>0 && exits.some(x=>x>loopStart && x<=loopEnd))) throw Error('Invalid loop metadata');
    const master=ctx.createGain(),startTime=ctx.currentTime;
    master.connect(output);
    const makeNode=()=>{
      const node=ctx.createBufferSource(), gain=ctx.createGain();
      node.buffer=buffer;node.connect(gain).connect(master);
      return {node,level:gain.gain};
    };
    const main=makeNode();
    main.node.loop=true;main.node.loopStart=loopStart;main.node.loopEnd=loopEnd;
    main.node.start(startTime);
    let state='playing',tail;
    function finish(){
      if(state==='done')return;
      state='done';master.disconnect();onend();
    }
    function stop(){
      if(state==='done'||state==='stopping')return;
      state='stopping';
      const now=ctx.currentTime;
      master.gain.setTargetAtTime(0,now,.004);
      const last=tail||main;
      last.node.onended=finish;
      if(tail)main.node.stop(now+.025);
      last.node.stop(now+.025);
    }
    function release(){
      if(state!=='playing')return;
      state='tail';
      const elapsed=ctx.currentTime-startTime, period=loopEnd-loopStart;
      const local=elapsed<loopEnd?elapsed:loopStart+((elapsed-loopStart)%period);
      const exit=exits.find(x=>x>=local+fade+.005)??(period+exits.find(x=>x>loopStart));
      const at=ctx.currentTime+(exit-local)-fade;
      main.level.setValueAtTime(1,at);
      main.level.linearRampToValueAtTime(0,at+fade);
      main.node.stop(at+fade);
      tail=makeNode();tail.node.onended=finish;
      tail.level.setValueAtTime(0,at);
      tail.level.linearRampToValueAtTime(1,at+fade);
      tail.node.start(at,tailStart);
    }
    return {stop,release,startTime,get state(){return state}};
  }
  root.GameAudioHold={start};
})(globalThis);
