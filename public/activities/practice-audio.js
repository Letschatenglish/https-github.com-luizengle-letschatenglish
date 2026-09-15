// Shared model audio for pronunciation and professional practice.
// Uses the site's current Deepgram Aura 2 pronunciation voice.

let activeAudio = null;
let activeUrl = null;
let generation = 0;

export function stopModel() {
  generation++;

  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {}
    activeAudio = null;
  }

  if (activeUrl) {
    try {
      URL.revokeObjectURL(activeUrl);
    } catch {}
    activeUrl = null;
  }
}

export async function speakModel(text, slow = false, status = () => {}, voice = "aura-2-thalia-en") {
  stopModel();

  const run = generation;
  const content = String(text || "").trim();

  if (!content) {
    status("Nothing to play.");
    return;
  }

  status(
    "Loading LCE Buddy • " +
    (slow ? "slow" : "normal") +
    " speed"
  );

  try {
    const response = await fetch("/api/pronunciation", {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text: content,
        voice,
        speed: slow ? 0.75 : 0.95
      })
    });

    if (!response.ok) {
      throw new Error("Pronunciation service unavailable");
    }

    const blob = await response.blob();

    if (run !== generation) return;

    activeUrl = URL.createObjectURL(blob);
    const audio = new Audio(activeUrl);
    activeAudio = audio;

    audio.onplay = () => {
      if (run === generation) {
        status(
          "Playing LCE Buddy • " +
          (slow ? "slow" : "normal") +
          " speed"
        );
      }
    };

    audio.onended = () => {
      if (run !== generation) return;

      status("LCE Buddy audio complete.");

      if (activeUrl) {
        URL.revokeObjectURL(activeUrl);
        activeUrl = null;
      }

      activeAudio = null;
    };

    audio.onerror = () => {
      if (run !== generation) return;
      stopModel();
      status("Buddy audio is unavailable. Please retry.");
    };

    await audio.play();
  } catch (error) {
    if (run !== generation) return;

    stopModel();
    status("Buddy audio is unavailable. Please retry.");
  }
}

export function recorder({record,stop,playback,status,remove}){
 let media,stream,url,timer,pending=false,epoch=0,blob=null;
 function end(){if(pending)epoch++;pending=false;clearTimeout(timer);if(media?.state==='recording')media.stop();stream?.getTracks().forEach(t=>t.stop());record.disabled=false;stop.disabled=true;}
 function erase(){end();epoch++;playback.pause();playback.removeAttribute('src');playback.hidden=true;if(url)URL.revokeObjectURL(url);url=null;blob=null;}
 record.onclick=async()=>{if(pending||media?.state==='recording')return;stopModel();playback.pause();pending=true;record.disabled=true;const run=++epoch;status.textContent='Requesting microphone…';try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error();const input=await navigator.mediaDevices.getUserMedia({audio:true});if(run!==epoch){input.getTracks().forEach(t=>t.stop());return;}stream=input;const chunks=[];media=new MediaRecorder(input);const activeMedia=media;media.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};media.onstop=()=>{input.getTracks().forEach(t=>t.stop());if(run!==epoch)return;if(url)URL.revokeObjectURL(url);blob=new Blob(chunks,{type:activeMedia.mimeType});url=URL.createObjectURL(blob);playback.src=url;playback.hidden=false;status.textContent='Recording ready. Replay, compare with Buddy, then record again. Audio stays on this device; no automatic pronunciation score.';};media.start();pending=false;stop.disabled=false;status.textContent='Recording… maximum 60 seconds.';timer=setTimeout(end,60000);}catch{if(run!==epoch)return;end();status.textContent='Microphone unavailable or permission denied. Continue with spoken or written rehearsal.';}};
 stop.onclick=end;if(remove)remove.onclick=()=>{erase();status.textContent='Recording deleted.';};
 window.addEventListener('pagehide',erase);return {end,erase,getBlob:()=>blob};
}
window.addEventListener('pagehide',stopModel);
