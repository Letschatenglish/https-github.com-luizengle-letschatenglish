// Reuses the site's existing token endpoint, Deepgram bundle and Cartesia voice.
let session,player,microphone,connectTimer,generation=0;
export function stopBuddy(){generation++;clearTimeout(connectTimer);microphone?.stop();player?.dispose();session?.disconnect();microphone=player=session=null;}
export async function startBuddy(hub,onLine,onStatus,onAttempt){
 stopBuddy();const run=generation;let heard=false;
 onStatus('Connecting to LCE Buddy…');
 try{
  let siteUser="";
  let siteAdmin=false;
  try{
    const me=await fetch("/api/auth/me",{cache:"no-store"});
    const data=me.ok?await me.json():null;
    if(data?.loggedIn&&data?.user){
      siteUser=data.user.username?String(data.user.username):"";
      siteAdmin=data.user.isAdmin===true;
    }
  }catch{}
  const [{AgentSession,AgentPlayer},{AgentMicrophone}]=await Promise.all([import('/activities/deepgram-agents.bundle.js'),import('./microphone.js?v=20260910-1')]);if(run!==generation)return;
  player=new AgentPlayer({sampleRate:24000});
  session=new AgentSession({auth:{tokenFactory:async()=>{const r=await fetch('/api/deepgram-token',{method:'POST',cache:'no-store'});const t=(await r.text()).trim();if(!r.ok||!/^\w[\w-]*\.[\w-]+\.[\w-]+$/.test(t))throw Error('Voice service is unavailable. Please try again.');return t;}},agent:{greeting:'Let’s practise '+hub.title+'. '+hub.speak,listen:{provider:{type:'deepgram',version:'v2',model:'flux-general-multi',language_hints:['en','pt']}},think:{provider:{type:'google',model:'gemini-3.1-flash-lite'},prompt:'You are LCE Buddy, a patient English teacher. '+(siteUser?'The current logged-in site username is '+siteUser+'. Use the learner username naturally and occasionally, especially when greeting them. Treat it as a site username, not a legal name. ':'')+(siteAdmin?'This logged-in user is an administrator of the Let\'s Chat English site. Treat administrator status as private internal context. Do not announce or reveal it unless the administrator directly asks about their site role or it is relevant to an administrative task. ':'')+'Run this fictional language roleplay: '+hub.speak+' Ask one short question at a time. Stay in the assigned role. After three student responses, give specific feedback on clarity, vocabulary, grammar and professional tone using examples from what the student actually said. Do not invent facts or assess pronunciation from text. Do not give official exam scores, medical diagnoses or professional advice. Help in Portuguese briefly if requested, then return to English.'},speak:{provider:{type:'cartesia',model_id:'sonic-2',voice:{mode:'id',id:'db6b0ed5-d5d3-463d-ae85-518a07d3c2b4'},language:'en'}}},audio:{input:{encoding:'linear16',sampleRate:48000},output:{encoding:'linear16',sampleRate:24000}},tags:['lets-chat-english','learning-hub',hub.id]});
  connectTimer=setTimeout(()=>{if(run===generation){stopBuddy();onStatus('Voice connection stopped before it was ready. Please retry.');}},25000);
  const active=session;microphone=new AgentMicrophone(data=>{if(run===generation&&active.state==='connected')try{active.sendAudio(data);}catch{onStatus('Connection interrupted. End the session and retry.');}},{sampleRate:48000});
  active.on('settings-applied',async()=>{if(run!==generation)return;try{const mic=microphone;await mic.start();if(run!==generation){mic.stop();return;}clearTimeout(connectTimer);onStatus('Listening — speak when you are ready.');}catch{stopBuddy();onStatus('Microphone access was not available. You can use the written rehearsal below.');}});
  active.on('audio',chunk=>{if(run===generation)player?.queue(chunk);});
  active.on('user-started-speaking',()=>{if(run===generation)player?.interrupt();});
  active.on('conversation-text',m=>{if(run!==generation||!m.content)return;onLine(m.role,m.content);if(m.role==='user'&&!heard){heard=true;onAttempt();}});
  const failed=()=>{if(run!==generation)return;stopBuddy();onStatus('Voice connection stopped. Please retry or use the written rehearsal.');};
  active.on('error',failed);active.on('sdk-error',failed);active.on('disconnected',failed);
  await active.connect();
 }catch{if(run===generation){stopBuddy();onStatus('LCE Buddy could not connect. Please retry or use the written rehearsal.');}}
}
window.addEventListener('pagehide',stopBuddy);
