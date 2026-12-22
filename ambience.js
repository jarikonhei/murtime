// The recordings are separate layers so common sounds (e.g. surf) can keep playing at dusk.
function soundscape(place,night){
 switch(place){
  case 'meadow':return night?{crickets:.57}:{birds:.65};
  case 'island':return night?{waves:.76}:{waves:.85,gulls:.43};
  case 'alps':return {wind:night ? .69:.91};
  case 'arctic':return {ice:.76,wind:.32};
  case 'dunes':return {sand:night ? .64:.83};
  case 'belgorod2':return night?{street:.1,river:.45,crickets:.36}:{street:.22,river:.53};
  case 'belgorod':return night?{street:.14,crickets:.40}:{street:.26};
  case 'city':return {street:night ? .38:.57};
  case 'sakura':return {bells:.53,woods:.29};
  case 'beacon':return {surf:.87,sand:.22};
  case 'grove':return night?{woods:.73,crickets:.31}:{woods:.85};
  case 'oryol':return {river:.85,street:night ? .12:.25};
  case 'cabin':return {fire:1,wind:.23};
  default:return {};
 }
}

// Mix the first two seconds over the tail, skipping possible MP3 padding.
function seamlessLoop(buffer){
 const rate=buffer.sampleRate,trim=Math.round(rate*.12),fade=rate*2;
 const end=buffer.length-trim;
 if(end<trim+2*fade)throw Error('Short ambient track');
 const data=buffer.getChannelData(0);
 for(let i=0;i<fade;i++){
  const phase=i*Math.PI/(2*fade);
  data[end-fade+i]=data[end-fade+i]*Math.cos(phase)+data[trim+i]*Math.sin(phase);
 }
 return {start:(trim+fade)/rate,end:end/rate};
}
// Use Cache Storage directly so audio also works on the first visit before SW activation.
async function ambientRecording(name,signal){
 const url=new URL('./sounds/'+name+'.mp3',document.baseURI).href;
 let cache;
 try{
  cache=await caches.open('murtime-audio-v1');
  const stored=await cache.match(url);
  if(stored)return stored;
 }catch{} // Private browsing may disallow storage.
 const response=await fetch(url,{signal});
 if(!response.ok)throw Error(response.status);
 try{await cache?.put(url,response.clone())}catch{}
 return response;
}
function createAmbience(){
 const tracks=new Map(),retry=new Map();
 // Outdoor loops share a smooth window filter. The fireplace stays in the room.
 let windowFilter,outdoorLevel,indoors;
 async function play(ctx,name,track){
  try{
   const response=await ambientRecording(name,track.abort.signal);
   const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
   if(tracks.get(name)!==track)return;
   const loop=seamlessLoop(buffer);
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   src.buffer=buffer;src.loop=true;src.loopStart=loop.start;src.loopEnd=loop.end;
   gain.gain.value=0;
   src.connect(gain);gain.connect(name==='fire'?ctx.destination:windowFilter);
   gain.gain.setTargetAtTime(track.volume,ctx.currentTime,.28);
   src.start(0,loop.start);
   Object.assign(track,{src,gain});
  }catch{
   if(tracks.get(name)!==track)return;
   tracks.delete(name);retry.set(name,Date.now()+20000);
  }
 }
 return function mix(ctx,place,night,volume,fire,inHouse=false){
  if(!ctx)return;
  if(!windowFilter){
   windowFilter=ctx.createBiquadFilter();
   windowFilter.type='highshelf';
   windowFilter.frequency.value=1150;
   outdoorLevel=ctx.createGain();
   windowFilter.connect(outdoorLevel);
   outdoorLevel.connect(ctx.destination);
  }
  if(indoors!==inHouse){
   indoors=inHouse;
   windowFilter.gain.setTargetAtTime(indoors?-12:0,ctx.currentTime,.12);
   outdoorLevel.gain.setTargetAtTime(indoors ? .45 : 1,ctx.currentTime,.12);
  }
  const layers=volume>0?soundscape(place,night):{};
  if(volume>0&&fire)layers.fire=.85;
  for(const [name,track] of tracks){
   if(layers[name])continue;
   tracks.delete(name);track.abort.abort();
   if(track.src){
    const delay=volume>0 ? .12 : .012;
    track.gain.gain.setTargetAtTime(0,ctx.currentTime,delay);
    track.src.stop(ctx.currentTime+delay*6);
   }
  }
  for(const [name,amount] of Object.entries(layers)){
   const level=amount*volume/100,track=tracks.get(name);
   if(track){
    if(level!==track.volume){
     track.volume=level;track.gain?.gain.setTargetAtTime(level,ctx.currentTime,.09);
    }
   }else if(!(retry.get(name)>Date.now())){
    const entry={volume:level,abort:new AbortController()};
    tracks.set(name,entry);play(ctx,name,entry);
   }
  }
 };
}
