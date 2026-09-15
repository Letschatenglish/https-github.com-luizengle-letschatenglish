import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const html=readFileSync(new URL("../public/activities/portuguese-spirits-business-english-voice-lab.html",import.meta.url),"utf8");
function load(buddy){
  const nodes=new Map();
  const $=id=>{if(!nodes.has(id))nodes.set(id,{textContent:""});return nodes.get(id)};
  const source=html.slice(html.indexOf("    let speechRequest="),html.indexOf("    function support()"));
  const ctx=vm.createContext({window:{LCEBuddySpeech:buddy},$});
  vm.runInContext(source+";globalThis.api={speak,cancelSpeech};",ctx);
  return {...ctx.api,status:$("audioStatus")};
}
test("Sales Role-Play uses shared Buddy for every playback and retains typed answers",()=>{
  assert.match(html,/<script src="\/activities\/lce-buddy-speech.js"><\/script>/);
  assert.doesNotMatch(html,/speechSynthesis|SpeechSynthesisUtterance|LCEVoice\.speak/);
  assert.match(html,/speak\(s.question\);els.answer.focus/);
  assert.doesNotMatch(html,/setTimeout\(\(\)=>speak/);
  assert.match(html,/"listenBtn"\).addEventListener\("click",\(\)=>speak\(session\[index\].question\)/);
  assert.match(html,/"replyListenBtn"\).addEventListener\("click",\(\)=>speak\(activeReply\)/);
  assert.match(html,/els.submit.addEventListener\("click",evaluate\)/);
  assert.match(html,/type your answer below/);
});
test("initial playback and replay use Buddy; pending older speech is discarded",async()=>{
  let ready;
  const connection=new Promise(resolve=>ready=resolve),spoken=[];
  const api=load({connect:()=>connection,cancel(){},async speak(text){spoken.push(text)}});
  const first=api.speak("first"),replay=api.speak("latest");
  assert.match(api.status.textContent,/Preparing/);
  ready();await Promise.all([first,replay]);
  assert.deepEqual(spoken,["latest"]);
  await api.speak("latest");
  assert.deepEqual(spoken,["latest","latest"]);
});
test("microphone/restart cancellation suppresses speech waiting for connection",async()=>{
  let ready;const spoken=[];
  const api=load({connect:()=>new Promise(resolve=>ready=resolve),cancel(){},async speak(text){spoken.push(text)}});
  const pending=api.speak("obsolete");api.cancelSpeech();ready();await pending;
  assert.deepEqual(spoken,[]);
  assert.equal(api.status.textContent,"");
});
test("missing or failed Buddy shows a typed fallback without browser speech",async()=>{
  for(const buddy of [undefined,{cancel(){},async connect(){throw Error("offline")}}]){
    const api=load(buddy);await api.speak("question");
    assert.match(api.status.textContent,/unavailable.*Listen again.*type your answer/);
  }
});
test("follow-up accepts typed input, preserves score, and resets between conversations",()=>{
  const nodes=new Map();
  const $=id=>{if(!nodes.has(id))nodes.set(id,{value:"",textContent:"",hidden:false,addEventListener(){}});return nodes.get(id)};
  const spoken=[],reviews=[{}],session=[{criteria:[{label:"Names a venue",terms:["hotel"]}]}];
  const source=html.slice(html.indexOf("    let rebuttalRecognition="),html.indexOf("    function render()"));
  const ctx=vm.createContext({$,Recognition:null,session,index:0,reviews,clean:s=>s.toLowerCase(),criterionMet:(c,t)=>c.terms.some(v=>t.includes(v)),speak:t=>spoken.push(t)});
  vm.runInContext(source+";globalThis.api={checkRebuttal,resetRebuttal};",ctx);
  $("rebuttalText").value="Yes";
  ctx.api.checkRebuttal();
  assert.equal(spoken.length,0);
  $("rebuttalText").value="We could arrange a tasting at your hotel next week.";
  ctx.api.checkRebuttal();
  assert.equal(reviews[0].rebuttal,$("rebuttalText").value);
  assert.match(spoken[0],/original score stays the same/);
  assert.match(spoken[0],/main details/);
  assert.equal($("rebuttalFeedback").hidden,false);
  ctx.api.resetRebuttal();
  assert.equal($("rebuttalText").value,"");
  assert.equal($("rebuttalFeedback").hidden,true);
  assert.equal($("rebuttalListenBtn").hidden,true);
});
