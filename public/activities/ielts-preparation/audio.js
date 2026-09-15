// Separate playback lifecycle prevents late audio from an earlier lesson.
export class LessonAudio {
  constructor(env=globalThis){this.env=env;this.cache=new Map();this.generation=0;}
  preload(turn){
    const key=JSON.stringify(turn);if(this.cache.has(key))return this.cache.get(key);
    const request=this.env.fetch('/api/pronunciation',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:turn.text,voice:turn.speaker===1?'aura-2-apollo-en':'aura-2-thalia-en',speed:.92}),signal:AbortSignal.timeout(12000)})
      .then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.blob();}).then(b=>this.env.URL.createObjectURL(b)).catch(()=>{this.cache.delete(key);return null;});
    this.cache.set(key,request);return request;
  }
  prime(turns){turns.slice(0,2).forEach(t=>this.preload(t));}
  stop(){this.generation++;if(this.current){this.current.pause();this.current=null;}this.env.speechSynthesis?.cancel();this.cancel?.();this.cancel=null;}
  async play(turns,onStatus=()=>{}){
    this.stop();const token=this.generation;const active=()=>token===this.generation;
    this.prime(turns);onStatus('Loading audio…');
    for(let i=0;i<turns.length;i++){
      const url=await this.preload(turns[i]);if(!active())return false;
      if(turns[i+1])this.preload(turns[i+1]);
      let ok=false;
      if(url)ok=await new Promise(resolve=>{
        const audio=new this.env.Audio(url);this.current=audio;let settled=false;
        const done=value=>{if(settled)return;settled=true;resolve(value);};this.cancel=()=>done(false);
        audio.onended=()=>done(true);audio.onerror=()=>done(false);audio.onplaying=()=>{if(active())onStatus('Playing audio…');};
        audio.play().catch(()=>done(false));
      });
      if(!active())return false;
      if(!ok)ok=await new Promise(resolve=>{
        if(!this.env.speechSynthesis||!this.env.SpeechSynthesisUtterance)return resolve(false);
        const u=new this.env.SpeechSynthesisUtterance(turns[i].text);u.lang='en-GB';u.rate=.92;
        const voices=this.env.speechSynthesis.getVoices().filter(v=>/^en/.test(v.lang));u.voice=voices[turns[i].speaker]||voices[0]||null;
        u.onstart=()=>{if(active())onStatus('Playing browser audio…');};u.onend=()=>resolve(true);u.onerror=()=>resolve(false);this.cancel=()=>resolve(false);this.env.speechSynthesis.speak(u);
      });
      if(!active())return false;
      if(!ok){onStatus('Audio could not play. Try Play again, or use accessible transcript mode.');return false;}
    }
    this.current=null;this.cancel=null;onStatus('Listening complete. Replay or reveal the transcript.');return true;
  }
  async dispose(){this.stop();for(const request of this.cache.values()){const url=await request;if(url)this.env.URL.revokeObjectURL(url);}this.cache.clear();}
}
