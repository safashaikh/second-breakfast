// Short, local Web Audio cues. Nothing is fetched or played before Start.
let ctx,out,noise,asia=false;
export function soundOn(on,seal){
  if(!window.AudioContext)return;
  if(!ctx){
    ctx=new AudioContext();out=ctx.createGain();out.connect(ctx.destination);
    noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  ctx.resume();out.gain.value=on?.29:0;asia=seal;
}
function voice(freq,end,duration,volume,delay=0,type='sine'){
  if(!ctx||!out.gain.value)return;
  const t=ctx.currentTime+delay,g=ctx.createGain();g.connect(out);
  const source=type==='noise'?ctx.createBufferSource():ctx.createOscillator();
  if(type==='noise'){
    source.buffer=noise;const filter=ctx.createBiquadFilter();filter.frequency.value=freq;
    source.connect(filter).connect(g);
  }else{
    source.type=type;source.frequency.value=freq;
    source.frequency.setValueAtTime(freq,t);source.frequency.exponentialRampToValueAtTime(end,t+duration);
    source.connect(g);
  }
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t+duration);source.start(t);source.stop(t+duration);
}
export function sound(kind){
  if(kind==='meow'){
    const pitch=asia?570:408;
    for(const harmonic of [1,2,3]){
      voice(pitch*harmonic,pitch*harmonic*1.42,.22,.39/harmonic);
      voice(pitch*harmonic*1.36,pitch*harmonic*.65,.64,.52/harmonic,.13,'triangle');
    }
  }else if(kind==='purr'){
    for(let i=0;i<28;i++)voice(86,46,.09,.18,i*.044,'triangle');
  }else if(kind==='bird'){
    voice(1950,3800,.23,.15);voice(3150,2050,.19,.11,.23);
  }else if(kind==='food'||kind==='eat'){
    for(let i=0;i<6;i++)voice(3100,0,.13,.38,i*.068,'noise');
    if(kind==='food')voice(1170,1140,.38,.17);
  }else if(kind==='door')voice(128,55,.42,.45,0,'triangle');
  else if(kind==='wind')voice(520,0,.94,.12,0,'noise');
  else if(kind==='water')voice(490,930,.27,.32);
  else voice(kind==='grass'?1400:520,0,.12,kind==='land'?.6:.24,0,'noise');
}
