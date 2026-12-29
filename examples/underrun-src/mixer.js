/* Local UNDERRUN audition. Original and Skill sound buses. */
(()=>{
 const tunes={under:{a:1,b:3.34965,headroom:.33612}};
 const weapons=[
   {label:'auto',delay:.087,color:[.2,.65,1],damage:1},
   {label:'cannon',delay:.34,color:[1,.36,.05],damage:3},
   {label:'pulse',delay:.10,color:[.65,.24,1],damage:1},
   {label:'AK-47',delay:.10,color:[1,.68,.14],damage:1}
 ];
 const layers={
   pulse:[['laser',.28],['foley_hard_snap',.31],['arcana_piston',.62],['hull',.72]],
   strike:[['foley_dent',.55],['arcana_ricochet',.24]],
   fracture:[['rupture',.8],['foley_thump',.83]],
   hurt:[['shield',.67],['foley_scrape_ring',.46]]
 };
 function mixer(ctx,game,out=ctx.destination){
   const tune=tunes[game],target=ctx.createGain(),native=ctx.createGain();
   native.gain.value=tune.a;target.gain.value=tune.b;
   target.connect(out);native.connect(out);
   let seed=3411001,voice=null,streak=0;
   const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const kit=GameSFX.create({context:ctx,output:target,volume:.72,maxVoices:22,random});
   function release(t=ctx.currentTime){
     if(voice)voice.handle.release(Math.max(t,voice.start+.043));
     voice=null;streak=0;
   }
   function cue(id,x,when=ctx.currentTime,weapon=0){
     let items=layers[id];
     if(id==='pulse'){
       ++streak;
       if(weapon===0){
         // One edited field recording follows the entire press, with a separate exit tail.
         if(voice)return [{name:'field_hold',take:1,continued:true}];
         const handle=kit.hold('field_hold',{when,gain:1.96});
         if(handle)voice={handle,start:when};
         return [{name:'field_hold',take:handle?1:null}];
       }
       // Stylised skin. Use recorded transients, duck the body during a held gesture.
       if(weapon===3)items=[['shot',streak===1?1.07:.82],['foley_hard_snap',.38],['foley_thump',streak===1?.66:.28]];
       if(weapon===1)items=[[streak%3===0?'field_ring':'field_single',1.45],['foley_thump',.9],['arcana_piston',.29]];
     }
     return items.map(([name,gain])=>{
       const handle=kit.play(name,{pan:Math.max(-1,Math.min(1,x))*.63,gain,when});
       return {name,take:handle?handle.variant+1:null};
     });
   }
   return {cue,native,kit,release,get holding(){return !!voice}};
 }

 function attach(ctx){
   const master=ctx.createGain(),limit=ctx.createDynamicsCompressor();
   limit.threshold.value=-4;limit.knee.value=2;limit.ratio.value=15;
   limit.attack.value=.002;limit.release.value=.13;
   master.connect(limit).connect(ctx.destination);
   const mix=mixer(ctx,'under',master),state={mode:'B',volume:.48,profile:0};
   let count=0;
   const release=()=>{mix.release()};
   function stop(){release();mix.kit.stopAll()}
   function set(opt){
     if(opt.mode&&state.mode!==opt.mode){stop();state.mode=opt.mode}
     if(weapons[opt.profile]&&state.profile!==opt.profile){release();state.profile=opt.profile}
     if(Number.isFinite(opt.volume))state.volume=opt.volume;
     mix.native.gain.setTargetAtTime(state.mode==='A'?1:0,ctx.currentTime,.007);
     master.gain.setTargetAtTime(document.hidden?0:state.volume*tunes.under.headroom,ctx.currentTime,.009);
   }
   function play(id,x,original){
     if(layers[id]){
       if(state.mode==='B')mix.cue(id,x,ctx.currentTime,state.profile);
       else original(mix.native);
       count++;
     }else original(master);
   }
   set({});
   return {set,release,play,stop,ctx,state,mix,weapons,get count(){return count},
     get mode(){return state.mode},get weapon(){return weapons[state.profile]}};
 }
 window.SoundPatch={attach};
})();
var audio_ctx = new (window.webkitAudioContext||window.AudioContext)(),
	audio_sfx_shoot,
	audio_sfx_hit,
	audio_sfx_hurt,
	audio_sfx_beep,
	audio_sfx_pickup,
	audio_sfx_terminal,
	audio_sfx_explode;

function audio_init() {
	sonantxr_generate_sound(audio_ctx, sound_shoot, 140, function(buffer){
		audio_sfx_shoot = buffer;
	});
	sonantxr_generate_sound(audio_ctx, sound_hit, 134, function(buffer){
		audio_sfx_hit = buffer;
	});
	sonantxr_generate_sound(audio_ctx, sound_beep, 173, function(buffer){
		audio_sfx_beep = buffer;
	});
	sonantxr_generate_sound(audio_ctx, sound_hurt, 144, function(buffer){
		audio_sfx_hurt = buffer;
	});
	sonantxr_generate_sound(audio_ctx, sound_pickup, 156, function(buffer){
		audio_sfx_pickup = buffer;
	});
	sonantxr_generate_sound(audio_ctx, sound_terminal, 156, function(buffer){
		audio_sfx_terminal = buffer;
	});
	sonantxr_generate_sound(audio_ctx, sound_explode, 114, function(buffer){
		audio_sfx_explode = buffer;
	});
};

window.stageSound=SoundPatch.attach(audio_ctx);
function audio_play(buffer,_,sourceX){
  if(!buffer)return;
  var kind=buffer===audio_sfx_shoot?'pulse':buffer===audio_sfx_hit?'strike':
      buffer===audio_sfx_explode?'fracture':buffer===audio_sfx_hurt?'hurt':
      buffer===audio_sfx_pickup?'pickup':buffer===audio_sfx_terminal?'terminal':'beep';
  var x=typeof sourceX==='number' ? (sourceX+camera_x)/95 : 0;
  stageSound.play(kind,x,function(output){
    var source=audio_ctx.createBufferSource();
    source.buffer=buffer;
    source.connect(output);
    source.start();
    return source;
  });
}
