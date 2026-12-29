// A parallel room return for any Web Audio source. Insert the WAVs using bundle.py.
(function(root) {
  "use strict";
  const rooms = /*ROOM_DATA*/{};
  const buffers = new WeakMap();
  function decode(ctx,id){
    const row = rooms[id];
    if (!row) throw new RangeError("Unknown space "+id);
    if (!buffers.has(ctx)) buffers.set(ctx, new Map());
    const cache = buffers.get(ctx);
    if (!cache.has(id)){
      const bytes = Uint8Array.from(root.atob(row.wav), c=>c.charCodeAt(0));
      cache.set(id,ctx.decodeAudioData(bytes.buffer).catch(error=>{cache.delete(id);throw error}));
    }
    return cache.get(id);
  }
  async function create(ctx,{output=ctx.destination,ids=Object.keys(rooms)}={}){
    const enabled = new Set(ids);
    const audio = new Map(await Promise.all([...enabled].map(async id=>[id,await decode(ctx,id)])));
    const input=ctx.createGain(), direct=ctx.createGain();
    input.connect(direct);
    direct.connect(output);
    let active, closed=false;
    function reset(){
      if(!active)return;
      input.disconnect(active.node);
      active.node.disconnect();
      active.gain.disconnect();
      active=null;
    }
    // Select at an event boundary. Reset on scene changes to remove old tails.
    function select(id,mix=.48){
      if(closed)return;
      if(id && !audio.has(id))throw new RangeError("Space not loaded "+id);
      if(!Number.isFinite(mix))throw new TypeError("Expected a finite reverb mix");
      reset();
      direct.gain.value=1;
      if(!id||mix<=0)return;
      const node=ctx.createConvolver(), gain=ctx.createGain();
      const theta=Math.min(1,mix)*Math.PI/2;
      node.normalize=false;
      node.buffer=audio.get(id);
      direct.gain.value=Math.cos(theta);
      // Decoding resamples to the context rate. Compensate for the number
      // of taps per second when applying the source-rate calibration.
      gain.gain.value=Math.sin(theta)*rooms[id].gain*rooms[id].rate/ctx.sampleRate;
      input.connect(node);
      node.connect(gain);
      gain.connect(output);
      active={node,gain};
    }
    return {input,select,dispose(){
      if(closed)return;
      closed=true;
      reset();
      input.disconnect();
      direct.disconnect();
    }};
  }
  root.GameSFXRooms={rooms,create};
})(globalThis);
