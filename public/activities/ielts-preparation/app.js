import {lessons,guides,mark,wordCount} from './content.js';
import {LessonAudio} from './audio.js';
import {criterionMap,scoreLabel,writingCombined} from './assessment.js';
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='lceIELTSAcademicV1',audio=new LessonAudio();
let playbackId=0,assessmentRequest=null,responseRevision=0,recordingBlob=null,recordingLimit;
let state={current:'r1',work:{}},renderId=0,recorder,stream,recordingUrl,recordingDone=false,timer,recognition;
try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved&&typeof saved.work==='object'&&saved.work&&!Array.isArray(saved.work))state={current:lessons.some(l=>l.id===saved.current)?saved.current:'r1',work:saved.work};}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{$('storageStatus').textContent='Browser storage is unavailable or full. Download your work before leaving.';}progress();}
function current(){return lessons.find(l=>l.id===state.current);}
function work(){const id=current().id;if(!state.work[id]||typeof state.work[id]!=='object')state.work[id]={};const w=state.work[id];w.answers??={};w.ratings??={};w.history??=[];return w;}
function progress(){const n=lessons.filter(l=>state.work[l.id]?.completed).length;$('progress').value=n;$('progressText').textContent=`${n} of ${lessons.length} lessons completed`;}
function cleanup(){assessmentRequest?.abort();assessmentRequest=null;responseRevision++;recordingBlob=null;clearTimeout(recordingLimit);playbackId++;audio.stop();clearInterval(timer);recognition?.abort();recognition=null;if(recorder?.state==='recording')recorder.stop();stream?.getTracks().forEach(t=>t.stop());stream=null;recorder=null;if(recordingUrl)URL.revokeObjectURL(recordingUrl);recordingUrl=null;recordingDone=false;}
function navigate(id){if(!lessons.some(l=>l.id===id))return;renderId++;cleanup();state.current=id;save();history.replaceState(null,'',`#${id}`);render();$('lesson').scrollIntoView({block:'start'});$('lesson').querySelector('h2').focus({preventScroll:true});}
function render(){
 const l=current(),w=work();renderId++;
 $('sections').innerHTML=Object.keys(guides).map(s=>`<button data-section="${s}" aria-current="${s===l.section}">${s}</button>`).join('');
 $('sections').querySelectorAll('button').forEach(b=>b.onclick=()=>navigate(lessons.find(t=>t.section===b.dataset.section&&!state.work[t.id]?.completed)?.id||lessons.find(t=>t.section===b.dataset.section).id));
 $('sectionTitle').textContent=`${l.section} · learn the task`;$('guide').textContent=guides[l.section];
 const pool=lessons.filter(t=>t.section===l.section);
 $('lessonSelect').innerHTML=pool.map(t=>`<option value="${t.id}" ${t.id===l.id?'selected':''}>${state.work[t.id]?.completed?'✓ ':''}${t.part} · ${esc(t.title)}</option>`).join('');
 $('lessonSelect').onchange=e=>navigate(e.target.value);
 $('lessonList').innerHTML=pool.map(t=>`<button data-id="${t.id}" aria-current="${t.id===l.id}">${state.work[t.id]?.completed?'✓ ':''}${t.part}<br><strong>${esc(t.title)}</strong></button>`).join('');
 $('lessonList').querySelectorAll('button').forEach(b=>b.onclick=()=>navigate(b.dataset.id));
 let html=`<p class="meta">${esc(l.part)} · Suggested ${l.minutes} minutes · ${w.history.length} saved attempt${w.history.length===1?'':'s'}</p><h2 tabindex="-1">${esc(l.title)}</h2>`;
 if(l.passage)html+=`<div class="passage">${l.passage.map(p=>`<p>${esc(p)}</p>`).join('')}</div>`;
 if(l.turns)html+=`<div class="summary">Read the questions before you press Play. The transcript unlocks after the complete recording.</div><div class="tools"><button id="play" class="primary">▶ Play / Replay</button><button id="stop">■ Stop</button><button id="reveal" ${w.listened?'':'disabled'}>Show transcript</button><button id="accessible">Accessible transcript mode</button></div><p id="audioStatus" class="status" role="status">Preparing audio…</p><div id="transcript" class="passage" hidden></div><p class="notice">Accessible transcript mode is available without playback. Work completed with the transcript is labelled assisted practice.</p>`;
 if(l.questions){html+=`<form id="answers">${l.questions.map((q,i)=>`<fieldset class="question"><legend>${i+1}. ${esc(q.prompt)}</legend><p class="type">${esc(q.type)}${q.maxWords?` · NO MORE THAN ${q.maxWords} WORD${q.maxWords>1?'S':''} AND/OR A NUMBER`:''}</p>${q.options?q.options.map((o,j)=>`<label class="option"><input type="radio" name="q${i}" value="${esc(o)}" ${w.answers[i]===o?'checked':''} ${w.completed?'disabled':''}>${esc(o)}</label>`).join(''):`<input type="text" name="q${i}" aria-label="Answer ${i+1}" value="${esc(w.answers[i]||'')}" autocomplete="off" ${w.completed?'disabled':''}>`}<div id="f${i}"></div></fieldset>`).join('')}<button class="primary" ${w.completed?'disabled':''}>Check answers</button></form><div id="result" role="status"></div>`;}
 else{
 html+=`<p class="passage">${esc(l.prompt)}</p>`;
 if(l.table)html+=`<div class="table-wrap"><table><caption>${esc(l.title)} — original practice data</caption><thead><tr>${l.table[0].map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${l.table.slice(1).map(row=>`<tr>${row.map((c,i)=>i===0?`<th scope="row">${esc(c)}</th>`:`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 html+=`<div class="tools">${l.prep?'<button id="prepare">Start 1-minute preparation</button>':''}<button id="timerStart">Start ${l.section==='Writing'?l.minutes+'-minute writing':l.part==='Part 2'?'2-minute speaking':'4½-minute practice'} timer</button><button id="timerStop">Stop timer</button><span id="timer" class="timer" role="timer">Timer ready</span></div>`;
 if(l.section==='Speaking')html+=`<p class="notice">Recordings stay in this page until you choose Assess my response, which sends your answer to Google Gemini for automated feedback. Download before changing lessons. Audio is not saved in your practice history. Optional dictation may use your browser’s speech service; typing is always available.</p><div class="tools"><button id="record">● Record answer</button><button id="recordStop" disabled>■ Stop recording</button><button id="dictate">Start optional dictation</button><button id="dictateStop" disabled>Stop dictation</button></div><p id="micStatus" role="status"></p><audio id="recording" controls hidden></audio><a id="downloadRecording" hidden>Download recording</a>`;
 html+=`<label for="response">${l.section==='Writing'?'Your written response':'Your notes or dictated response'}</label><textarea id="response" placeholder="${l.section==='Writing'?'Write your response here…':'Plan here, or record your spoken answer above…'}">${esc(w.response||'')}</textarea><p id="wordCount" class="status"></p><h3>Examiner-style practice assessment</h3><p class="notice">Get system feedback against the four IELTS criteria. Scores are estimated practice scores, not official IELTS results. ${l.section==='Speaking'?'A recording is required for pronunciation and fluency; typed notes receive partial feedback only.':'This score covers this task only. Task 2 has twice the weight in a complete Writing test.'}</p><div class="rubric">${criterionMap(l).map(([,name])=>`<div><strong>${esc(name)}</strong></div>`).join('')}</div><p class="notice">Choosing Assess my response sends ${l.section==='Speaking'?'your recording, or text when no recording is available':'your written answer'} to Google Gemini. Your draft stays on this browser. AI feedback may be inaccurate; a qualified IELTS teacher can review it.</p><button id="review" class="primary">Assess my response</button><div id="result" role="status"></div>`;
 }
 if(w.history.length)html+=`<details class="attempts"><summary data-vocabulary-exclude>Previous attempts (${w.history.length})</summary>${w.history.slice().reverse().map(a=>`<div class="summary"><strong>${esc(new Date(a.date).toLocaleString())}</strong>${a.total?`<p>${a.score} / ${a.total} · ${a.assisted?'Assisted':'Independent'} practice</p>`:`<p>${a.assessment?esc(scoreLabel(a.assessment)):"Legacy self-review (not an automated score)"}</p><p>${esc(a.response||'Recorded response — audio is not stored in history.')}</p><p>${a.assessment?esc(a.assessment.criteria.map(c=>`${c.label}: ${c.band===null?'Not assessed':c.band}`).join(' · ')):esc(Object.values(a.ratings||{}).join(' · '))}</p>`}</div>`).join('')}</details>`;
 html+=`<div class="next"><button id="previous" ${lessons.indexOf(l)===0?'disabled':''}>← Previous</button><button id="retry">New attempt</button><button id="next" ${lessons.indexOf(l)===lessons.length-1?'disabled':''}>Next lesson →</button></div>`;
 $('lesson').innerHTML=html;
 $('previous').onclick=()=>navigate(lessons[lessons.indexOf(l)-1]?.id);$('next').onclick=()=>navigate(lessons[lessons.indexOf(l)+1]?.id);
 $('retry').onclick=()=>{renderId++;cleanup();const history=w.history;state.work[l.id]={answers:{},ratings:{},history};save();render();};
 if(l.questions){$('answers').oninput=e=>{w.answers[e.target.name.slice(1)]=e.target.value;save();};$('answers').onsubmit=e=>{e.preventDefault();if(l.section==='Listening'&&!w.listened&&!w.assisted){$('result').textContent='Listen to the full recording first, or choose accessible transcript mode.';return;}if(l.questions.some((q,i)=>!String(w.answers[i]||'').trim())){$('result').textContent='Answer every question before checking.';return;}w.score=l.questions.reduce((n,q,i)=>n+Number(mark(q,w.answers[i])),0);w.completed=true;w.history.push({date:new Date().toISOString(),score:w.score,total:l.questions.length,assisted:!!w.assisted,answers:{...w.answers}});save();render();};if(w.completed)feedback(l,w);}
 else{
 const updateCount=()=>{$('wordCount').textContent=`${wordCount(w.response)} words${l.minWords?` · minimum ${l.minWords}`:''}`;};updateCount();
 $('response').oninput=e=>{w.response=e.target.value;invalidateAssessment(w);save();updateCount();};
 $('timerStart').onclick=()=>startTimer(l.section==='Writing'?l.minutes*60:l.duration,'Practice');$('timerStop').onclick=()=>{clearInterval(timer);$('timer').textContent='Timer stopped';};if($('prepare'))$('prepare').onclick=()=>startTimer(60,'Preparation');
 $('review').onclick=()=>assess(l,w);
 if(w.assessment)productiveFeedback(l,w);
 if(l.section==='Speaking')wireSpeaking(l,w,renderId,updateCount);
 }
 if(l.turns){
 const token=renderId;audio.prime(l.turns);audio.preload(l.turns[0]).then(url=>{if(token===renderId&&!$('play').disabled)$('audioStatus').textContent=url?'Audio ready.':'Browser audio fallback ready.';});
 $('play').onclick=async()=>{const playId=++playbackId;$('play').disabled=true;const ok=await audio.play(l.turns,text=>{if(token===renderId)$('audioStatus').textContent=text;});if(token!==renderId||playId!==playbackId)return;$('play').disabled=false;if(ok){w.listened=true;save();$('reveal').disabled=false;}};
 $('stop').onclick=()=>{playbackId++;audio.stop();$('play').disabled=false;$('audioStatus').textContent='Stopped. Play restarts the recording.';};
 const reveal=()=>{const box=$('transcript');box.hidden=!box.hidden;if(!box.hidden){w.assisted=true;box.textContent=l.turns.map(t=>`${l.part==='Part 1'||l.part==='Part 3'?`Speaker ${t.speaker+1}: `:''}${t.text}`).join('\n\n');save();}$('reveal').textContent=box.hidden?'Show transcript':'Hide transcript';};
 $('reveal').onclick=reveal;$('accessible').onclick=()=>{w.assisted=true;$('reveal').disabled=false;$('transcript').hidden=true;reveal();$('audioStatus').textContent='Accessible transcript mode · assisted practice';};
 }
 progress();
}
function feedback(l,w){l.questions.forEach((q,i)=>{$(`f${i}`).innerHTML=`<div class="feedback ${mark(q,w.answers[i])?'':'wrong'}"><strong>${mark(q,w.answers[i])?'Correct':'Review'} · ${esc(q.answers.join(' / '))}</strong><br>${esc(q.explanation)}${q.maxWords&&wordCount(w.answers[i])>q.maxWords?'<br>Your response exceeds the word limit.':''}</div>`;});$('result').innerHTML=`<p class="summary"><strong>${w.score} / ${l.questions.length}</strong> · ${w.assisted?'Assisted':'Independent'} practice. ${w.score===l.questions.length?'All answers correct. Try a new lesson.':'Review the evidence above, then retry when ready.'} This short set does not predict an IELTS band.</p>`;}
function invalidateAssessment(w){responseRevision++;assessmentRequest?.abort();assessmentRequest=null;delete w.assessment;w.completed=false;if($('result'))$('result').textContent='Response changed. Assess again for updated feedback.';if($('review')){$('review').disabled=false;$('review').textContent='Assess my response';}}
async function encodeRecording(blob){
 // Normalize browser recordings to mono PCM WAV, including Safari MP4/M4A.
 const Context=window.AudioContext||window.webkitAudioContext;if(!Context)throw Error('This browser cannot prepare audio for assessment. Try another browser; your recording is still downloadable.');
 const context=new Context();let decoded;try{decoded=await context.decodeAudioData(await blob.arrayBuffer());}finally{await context.close();}
 if(decoded.duration>300)throw Error('Record up to 5 minutes per assessment.');
 const rate=16000,length=Math.ceil(decoded.duration*rate),offline=new OfflineAudioContext(1,length,rate),source=offline.createBufferSource();source.buffer=decoded;source.connect(offline.destination);source.start();const pcm=(await offline.startRendering()).getChannelData(0);
 const buffer=new ArrayBuffer(44+pcm.length*2),view=new DataView(buffer),write=(offset,text)=>{for(let i=0;i<text.length;i++)view.setUint8(offset+i,text.charCodeAt(i));};write(0,'RIFF');view.setUint32(4,36+pcm.length*2,true);write(8,'WAVE');write(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);write(36,'data');view.setUint32(40,pcm.length*2,true);for(let i=0;i<pcm.length;i++)view.setInt16(44+i*2,Math.max(-1,Math.min(1,pcm[i]))*(pcm[i]<0?32768:32767),true);
 if(buffer.byteLength>10000000)throw Error('Recording is too long. Record a shorter answer (up to 5 minutes).');
 let binary='';const bytes=new Uint8Array(buffer);for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return {mimeType:'audio/wav',data:btoa(binary)};
}
async function assess(l,w){
 if(recorder?.state==='recording'){$('result').textContent='Stop the recording before assessing.';return;}
 recognition?.stop();
 if(!wordCount(w.response)&&!recordingBlob){$('result').textContent='Write a response or record your answer before assessing.';return;}
 const token=renderId,revision=responseRevision,controller=new AbortController();assessmentRequest?.abort();assessmentRequest=controller;
 $('review').disabled=true;$('review').textContent='Assessing…';$('result').textContent='Assessing your response against IELTS criteria…';
 const pending=setTimeout(()=>controller.abort(),65000);
 try{
  const payload={lessonId:l.id,text:w.response||''};if(l.section==='Speaking'&&recordingBlob)payload.audio=await encodeRecording(recordingBlob);
  if(controller.signal.aborted||token!==renderId||revision!==responseRevision)return;
  const response=await fetch('/api/ielts-assessment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal});const result=await response.json();
  if(token!==renderId||revision!==responseRevision)return;
  if(!response.ok)throw Error(result.error||'Assessment is unavailable. Try again.');
  if(result.lessonId!==l.id||!Array.isArray(result.criteria)||result.criteria.length!==4)throw Error('Incomplete assessment. Please retry.');
  w.assessment=result;w.completed=result.status==='assessed';w.history.push({date:result.date,response:w.response||'',assessment:result});save();productiveFeedback(l,w);
 }catch(error){if(token===renderId&&revision===responseRevision)$('result').textContent=error.name==='AbortError'?'Assessment timed out. Retry when ready; your work is preserved.':error.message;}
 finally{clearTimeout(pending);if(assessmentRequest===controller)assessmentRequest=null;if(token===renderId&&revision===responseRevision){$('review').disabled=false;$('review').textContent='Assess my response';}}
}
function productiveFeedback(l,w){const a=w.assessment;if(!a)return;
 $('result').innerHTML=`<div class="feedback assessment"><h3>${esc(scoreLabel(a))}</h3><p><strong>${esc(a.scope)} · ${a.basis==='audio'?'Recording assessed':a.basis==='audio-unusable'?'Recording could not be assessed':'Text assessed'}</strong></p><p>Estimated practice score — not an official IELTS result. Automated assessment has not been calibrated against certified examiner ratings.</p><p>${esc(a.summary)}</p>${a.warnings.map(t=>`<p class="notice">${esc(t)}</p>`).join('')}<div class="rubric">${a.criteria.map(c=>`<section class="criterion"><h4>${esc(c.label)} · ${c.band===null?'Not assessed':c.band.toFixed(1)+'/9'}</h4><p>${esc(c.feedback)}</p>${c.evidence?`<p><strong>Evidence:</strong> ${esc(c.evidence)}</p>`:''}<p><strong>Next step:</strong> ${esc(c.nextStep)}</p></section>`).join('')}</div>${a.transcript?`<details><summary data-vocabulary-exclude>Transcript from assessed recording</summary><p>${esc(a.transcript)}</p><p>Recognition may contain errors. Your notes have not been replaced.</p></details>`:''}<p>${esc(l.coach)}</p></div>`;
 if(l.section==='Writing'){
  const pair=l.part==='Task 1'?'w'+(Number(l.id.slice(1))+4):'w'+(Number(l.id.slice(1))-4),other=state.work[pair]?.assessment;
  const combined=l.part==='Task 1'?writingCombined(a,other):writingCombined(other,a);
  if(combined!==null)$('result').insertAdjacentHTML('beforeend',`<p class="summary">Combined Writing practice estimate: <strong>${combined.toFixed(1)} / 9</strong> · ${esc(l.id)} + ${esc(pair)} (Task 1 × 1, Task 2 × 2). Based on saved practice tasks, not a timed official test.</p>`);
 }
}
function startTimer(seconds,label){clearInterval(timer);const end=Date.now()+seconds*1000;const tick=()=>{const remaining=Math.max(0,Math.ceil((end-Date.now())/1000));$('timer').textContent=`${label}: ${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;if(!remaining){clearInterval(timer);$('timer').textContent=label==='Preparation'?'Preparation finished. Start the speaking timer when ready.':'Time finished. You may continue practising.';}};tick();timer=setInterval(tick,250);}
function wireSpeaking(l,w,token,updateCount){
 $('record').onclick=async()=>{
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){$('micStatus').textContent='Recording is unavailable in this browser. Use a supported browser with microphone access, or type notes below.';return;}
  invalidateAssessment(w);recordingBlob=null;recordingDone=false;save();$('record').disabled=true;
  try{const acquired=await navigator.mediaDevices.getUserMedia({audio:true});if(token!==renderId){acquired.getTracks().forEach(t=>t.stop());return;}stream=acquired;audio.stop();const chunks=[];const localRecorder=new MediaRecorder(stream);recorder=localRecorder;
   localRecorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   localRecorder.onstop=()=>{clearTimeout(recordingLimit);acquired.getTracks().forEach(t=>t.stop());if(token!==renderId)return;if(recordingUrl)URL.revokeObjectURL(recordingUrl);const blob=new Blob(chunks,{type:localRecorder.mimeType});recordingBlob=blob;recordingUrl=URL.createObjectURL(blob);recordingDone=blob.size>0;$('recording').src=recordingUrl;$('recording').hidden=false;$('downloadRecording').href=recordingUrl;$('downloadRecording').download=`ielts-${l.id}.${localRecorder.mimeType.includes('mp4')?'m4a':'webm'}`;$('downloadRecording').hidden=false;$('record').disabled=false;$('recordStop').disabled=true;$('micStatus').textContent='Recording ready. Listen back, then choose Assess my response.';};
   localRecorder.start();$('recordStop').disabled=false;$('micStatus').textContent='Recording… press Stop recording when finished.';
  }catch{stream?.getTracks().forEach(t=>t.stop());if(token===renderId){$('record').disabled=false;$('micStatus').textContent='Microphone access was not available. Check browser permission or use the typed response.';}}
 };
 $('recordStop').onclick=()=>{if(recorder?.state==='recording')recorder.stop();};
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition){$('dictate').disabled=true;$('dictate').title='Dictation is unavailable in this browser. Recording and typing remain available.';}
 $('dictate').onclick=()=>{if(!Recognition)return;recognition=new Recognition();recognition.lang='en-GB';recognition.continuous=true;recognition.interimResults=false;recognition.onresult=e=>{if(token!==renderId)return;for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)w.response=((w.response||'')+' '+e.results[i][0].transcript).trim();invalidateAssessment(w);$('response').value=w.response;save();updateCount();};recognition.onerror=()=>{if(token===renderId)$('micStatus').textContent='Dictation unavailable. You can keep typing or use local recording.';};recognition.onend=()=>{if(token===renderId){$('dictate').disabled=false;$('dictateStop').disabled=true;}};try{recognition.start();$('dictate').disabled=true;$('dictateStop').disabled=false;$('micStatus').textContent='Dictation active. Review the text for recognition errors.';}catch{$('micStatus').textContent='Could not start dictation. Please type instead.';}};
 $('dictateStop').onclick=()=>recognition?.stop();
}
$('theme').onclick=()=>{document.body.classList.toggle('dark');document.documentElement.dataset.theme=document.body.classList.contains('dark')?'dark':'light';window.dispatchEvent(new Event('lce-theme-change'));try{localStorage.setItem('lce-theme-v1',document.body.classList.contains('dark')?'dark':'light');}catch{}};
try{document.body.classList.toggle('dark',(localStorage.getItem('lce-theme-v1')|| (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))==='dark');}catch{}
document.documentElement.dataset.theme=document.body.classList.contains('dark')?'dark':'light';
window.addEventListener('storage',e=>{if(e.key==='lce-theme-v1'){document.body.classList.toggle('dark',e.newValue==='dark');document.documentElement.dataset.theme=e.newValue==='dark'?'dark':'light';}});
$('export').onclick=()=>{const blob=new Blob([JSON.stringify({title:'Let’s Chat English IELTS Academic practice',exported:new Date().toISOString(),...state},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ielts-my-work.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(lessons.some(l=>l.id===id))navigate(id);});window.addEventListener('pagehide',()=>{cleanup();audio.dispose();});
if(lessons.some(l=>l.id===location.hash.slice(1)))state.current=location.hash.slice(1);
render();
