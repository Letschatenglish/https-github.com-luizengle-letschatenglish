import {questionPool,practiceHub,nextRound,shuffle,accepts} from './round-content.js?v=20260912-1';
import {readProgress,saveProgress} from './progress.js?v=20260910-1';
import {startBuddy,stopBuddy} from './buddy.js?v=20260910-1';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function mountRoundLab(root,id){
 const hub=practiceHub(id),pool=questionPool(id);let stopped=false,audio,url,generation=0,level='all',isAdmin=false,voiceRelayRounds=10;
 fetch('/api/auth/me',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{isAdmin=!!data?.loggedIn&&data?.user?.isAdmin===true;}).catch(()=>{});
 fetch('/api/admin-command',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
   const n=Number(data?.settings?.voiceRelayRounds);
   if(Number.isInteger(n)&&n>=3&&n<=20) voiceRelayRounds=n;
 }).catch(()=>{});
 const $=s=>root.querySelector(s);
 let saved=readProgress(hub.id).mixedLab||{seen:[],attempts:0,correct:0,scored:0,reviewed:0,rounds:0};
 const persist=()=>{const p=readProgress(hub.id);p.mixedLab=saved;if(!saveProgress(hub.id,p)&&$('.save-status'))$('.save-status').textContent='Storage unavailable: this session stays in memory while the page is open.';};
 const stop=()=>{generation++;audio?.pause();audio=null;if(url)URL.revokeObjectURL(url);url=null;stopBuddy();};
 const chrome=body=>{stop();root.innerHTML=`<h2>Interactive practice rounds</h2><p>${pool.length} tasks · vocabulary, reading, listening, scenarios and speaking</p><p class="save-status notice" role="status">Progress saves on this device. Existing drafts and flashcards remain available.</p>${body}`;};
 const intro=()=>{
  chrome(`<p>Rounds move from guided tasks to more demanding communication. Questions rotate without repeating until your selected pool is finished. A final round may be shorter.</p><label>Difficulty <select id="round-level"><option value="all">Build up · all levels</option value="1">1 · Guided</option value="2">2 · Apply</option value="3">3 · Stretch</option></select></label><p>${saved.rounds} completed rounds · ${saved.scored?Math.round(saved.correct/saved.scored*100)+'%':'—'} scored accuracy · ${saved.reviewed} guided reviews</p><button id="round-start">${saved.active?'Resume saved round':'Start a new round'}</button>${saved.active?'<button id="round-discard" class="secondary">Choose a fresh round</button>':''}`);
  $('#round-level').value=level;
  $('#round-level').onchange=e=>{level=e.target.value;};
  $('#round-start').onclick=()=>{if(!saved.active)begin();else draw();};
  if($('#round-discard'))$('#round-discard').onclick=()=>{saved.active=null;persist();begin();};
 };
 function begin(){const selection=nextRound(pool,saved.seen,voiceRelayRounds,level);if(selection.reset){const eligible=new Set(pool.filter(q=>level==='all'||q.level===+level).map(q=>q.id));saved.seen=saved.seen.filter(id=>!eligible.has(id));}saved.active={ids:selection.questions.map(q=>q.id),index:0,answers:[],draft:'',assisted:false};persist();draw();}
 function draw(){
  const round=saved.active,q=pool.find(q=>q.id===round.ids[round.index]);
  if(!q){saved.active=null;persist();intro();return;}
  const old=round.answers[round.index];
  chrome(`${isAdmin?`<p class="notice"><strong>Teacher progress:</strong> Round ${round.index+1} / ${round.ids.length} · ${Math.max(0,round.ids.length-round.index-1)} remaining</p>`:''}<p>Task ${round.index+1} of ${round.ids.length} · Level ${q.level} · ${esc(q.kind)}</p><progress aria-label="Round progress" value="${round.index}" max="${round.ids.length}"></progress><h3>${esc(q.title||hub.title)}</h3>${q.text&&q.kind!=='listening'?`<article class="task-text">${esc(q.text)}</article>`:''}<p>${esc(q.prompt)}</p>${q.note?`<p class="notice">${esc(q.note)}</p>`:''}<div id="round-controls"></div><p id="round-feedback" role="status"></p><button id="round-next" hidden>${round.index===round.ids.length-1?'Finish round':'Next task'}</button>`);
  const controls=$('#round-controls');let answered=!!old;
  const feedback=answer=>{$('#round-feedback').textContent=(answer.correct===null?'Guided review saved. ':answer.assisted?'Assisted practice saved. ':answer.correct?'Correct. ':'Review this. ')+q.explanation+(q.accepted?' Answer: '+q.accepted[0]+'.':'')+(q.options?' Best answer: '+q.options[q.answer]+'.':'')+(q.pairs?' '+q.pairs.map(p=>p.join(' — ')).join('; '):'');$('#round-next').hidden=false;};
  function submit(correct,selected,assisted=false){
   if(answered)return;answered=true;stop();const answer={correct,selected,assisted};round.answers.push(answer);saved.seen=[...new Set([...saved.seen,q.id])];saved.attempts++;
   if(correct===null||assisted)saved.reviewed++;else{saved.scored++;if(correct)saved.correct++;}
   const p=readProgress(hub.id);if(correct!==null)p.results['mixed-'+q.id]={correct,assisted,at:Date.now()};p.mixedLab=saved;saveProgress(hub.id,p);persist();
   if(correct!==null)window.LCEMistakes?.record({activity:'learning-hub-'+hub.id,activityTitle:hub.title+' Learning Hub',questionId:'mixed-'+q.id,prompt:q.prompt,selected,correct:q.options?.[q.answer]||q.accepted?.[0]||q.pairs?.map(p=>p.join(': ')).join('; '),explanation:q.explanation,isCorrect:correct,category:hub.title});
   controls.querySelectorAll('button,input,textarea,select').forEach(el=>el.disabled=true);feedback(answer);
  }
  function choices(){controls.insertAdjacentHTML('beforeend',`<div class="answers">${shuffle(q.options.map((text,index)=>({text,index}))).map(o=>`<button data-choice="${o.index}">${esc(o.text)}</button>`).join('')}</div>`);controls.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>submit(+b.dataset.choice===q.answer,q.options[+b.dataset.choice],round.assisted));}
  if(old){controls.innerHTML=`<p>Your response: ${esc(old.selected)}</p>`;feedback(old);}
  else if(q.kind==='listening'){
   controls.innerHTML='<button id="round-play">Play audio</button><button id="round-stop" class="secondary">Stop audio</button><button id="round-reveal" class="secondary">Use transcript (assisted)</button><p id="round-audio" role="status"></p><div id="round-transcript" class="task-text" hidden></div>';
   let ready=false;const enable=()=>{if(!ready){ready=true;choices();}};
   const reveal=()=>{round.assisted=true;persist();$('#round-transcript').hidden=false;$('#round-transcript').textContent=q.text;$('#round-audio').textContent='Transcript-assisted practice is excluded from scored accuracy.';enable();};
   $('#round-reveal').onclick=reveal;if(round.assisted)reveal();
   $('#round-stop').onclick=()=>{stop();$('#round-play').disabled=false;$('#round-audio').textContent='Stopped. Replay to finish listening.';};
   $('#round-play').onclick=async()=>{stop();const run=generation;$('#round-play').disabled=true;$('#round-audio').textContent='Preparing audio…';try{const r=await fetch('/api/pronunciation',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:q.text,voice:'aura-2-thalia-en'})});if(!r.ok)throw Error();const blob=await r.blob();if(stopped||run!==generation)return;if(!blob.size)throw Error();url=URL.createObjectURL(blob);audio=new Audio(url);audio.onended=()=>{if(stopped||run!==generation)return;$('#round-play').disabled=false;$('#round-audio').textContent='Now choose your answer.';enable();};audio.onerror=()=>{if(stopped||run!==generation)return;$('#round-play').disabled=false;$('#round-audio').textContent='Playback failed. Retry or use the assisted transcript.';};await audio.play();}catch{if(stopped||run!==generation)return;$('#round-play').disabled=false;$('#round-audio').textContent='Audio unavailable. Retry or use the assisted transcript.';}};
  }else if(q.options)choices();
  else if(q.accepted){controls.innerHTML='<form id="round-form"><label>Your answer<input id="round-answer" autocomplete="off" required maxlength="200"></label><button>Check answer</button></form>';$('#round-answer').value=round.draft;$('#round-answer').oninput=e=>{round.draft=e.target.value;persist();};$('#round-form').onsubmit=e=>{e.preventDefault();const value=$('#round-answer').value.trim();if(value)submit(accepts(q,value),value);};}
  else if(q.kind==='matching'){
   const meanings=shuffle(q.pairs.map((p,i)=>({text:p[1],i})));
   controls.innerHTML=`<form id="round-form">${q.pairs.map((p,i)=>`<label>${esc(p[0])}<select data-match="${i}" required><option value="">Choose a meaning</option>${meanings.map(m=>`<option value="${m.i}">${esc(m.text)}</option>`).join('')}</select></label>`).join('')}<button>Check matches</button></form>`;
   $('#round-form').onsubmit=e=>{e.preventDefault();const selections=[...controls.querySelectorAll('[data-match]')];submit(selections.every(s=>s.value!==''&&s.value===s.dataset.match),selections.map(s=>q.pairs[+s.dataset.match][0]+': '+q.pairs[+s.value][1]).join('; '));};
  }else{
   controls.innerHTML='<p>Rehearse aloud or use LCE Buddy. Microphone audio uses the existing voice service. Written rehearsal is also available.</p><button id="round-buddy">Start LCE Buddy</button><button id="round-end" class="secondary">End roleplay</button><p id="round-voice" role="status"></p><div id="round-lines"></div><label>Your rehearsal notes<textarea id="round-notes"></textarea></label><button id="round-model">Compare with an example</button><div id="round-review" hidden></div>';
   $('#round-notes').value=round.draft;$('#round-notes').oninput=e=>{round.draft=e.target.value;persist();$('#round-review').hidden=true;};
   $('#round-buddy').onclick=()=>{stop();const run=generation;$('#round-buddy').disabled=true;startBuddy({...hub,speak:q.text+' '+q.prompt},async(role,text)=>{
     if(stopped||run!==generation)return;
     const p=document.createElement('p');
     p.textContent=(role==='user'?'You: ':'Buddy: ')+text;
     $('#round-lines').appendChild(p);

     if(role==='user'&&isAdmin){
       const m=String(text).match(/(?:change|set)\s+(?:the\s+)?voice\s+relay(?:\s+rounds?)?\s+(?:to\s+)?(\d{1,2})/i);
       if(m){
         const value=Number(m[1]);
         try{
           const r=await fetch('/api/admin-command',{
             method:'POST',
             headers:{'Content-Type':'application/json'},
             body:JSON.stringify({action:'preview',key:'voiceRelayRounds',value})
           });
           const data=await r.json();
           if(!r.ok||!data?.preview){
             $('#round-voice').textContent=data?.error||'Admin command could not be previewed.';
             return;
           }

           let box=$('#round-admin-command');
           if(!box){
             box=document.createElement('div');
             box.id='round-admin-command';
             box.className='notice';
             $('#round-lines').after(box);
           }

           box.innerHTML=`<p><strong>Admin preview:</strong> ${esc(data.preview.message)}</p>
             <p>Current: ${esc(data.preview.currentValue)} · Proposed: ${esc(data.preview.proposedValue)}</p>
             <button id="round-admin-confirm">Confirm change</button>
             <button id="round-admin-cancel" class="secondary">Cancel</button>`;

           $('#round-admin-confirm').onclick=async()=>{
             $('#round-admin-confirm').disabled=true;
             const apply=await fetch('/api/admin-command',{
               method:'POST',
               headers:{'Content-Type':'application/json'},
               body:JSON.stringify({action:'apply',key:'voiceRelayRounds',value,confirm:true})
             });
             const result=await apply.json();
             if(apply.ok&&result?.ok){
               voiceRelayRounds=value;
               $('#round-voice').textContent=result.message||'Admin setting updated.';
               box.remove();
             }else{
               $('#round-voice').textContent=result?.error||'Admin change could not be applied.';
               $('#round-admin-confirm').disabled=false;
             }
           };

           $('#round-admin-cancel').onclick=()=>{
             box.remove();
             $('#round-voice').textContent='Admin change cancelled.';
           };
         }catch{
           $('#round-voice').textContent='Admin command could not be processed.';
         }
       }
     }
   },text=>{if(stopped||run!==generation)return;$('#round-voice').textContent=text;if(/stopped|could not|not available/.test(text))$('#round-buddy').disabled=false;},()=>{if(stopped||run!==generation)return;round.spoken=true;persist();const p=readProgress(hub.id);p.speakingAttempts=(p.speakingAttempts||0)+1;saveProgress(hub.id,p);});};
   $('#round-end').onclick=()=>{stop();$('#round-buddy').disabled=false;$('#round-voice').textContent='Roleplay ended.';};
   $('#round-model').onclick=()=>{if(!round.spoken&&round.draft.trim().split(/\s+/).length<8){$('#round-feedback').textContent='Add at least eight words of rehearsal notes or give a spoken response to Buddy first.';return;}$('#round-review').hidden=false;$('#round-review').innerHTML=`<p>${esc(q.model)}</p><p>${esc(q.explanation)}</p><label><input id="round-reviewed" type="checkbox" style="width:auto"> I checked my facts, request and deadline.</label><button id="round-save-review">Save guided review</button>`;$('#round-save-review').onclick=()=>{if($('#round-reviewed').checked)submit(null,round.draft||'Spoken rehearsal reviewed');};};
  }
  $('#round-next').onclick=()=>{if(!answered)return;if(round.index+1<round.ids.length){round.index++;round.draft='';round.assisted=false;round.spoken=false;persist();draw();}else{
   const scored=round.answers.filter(a=>a.correct!==null&&!a.assisted),correct=scored.filter(a=>a.correct).length;
   saved.rounds++;saved.active=null;const p=readProgress(hub.id);p.completed['mixed-round-'+saved.rounds]=Date.now();p.mixedLab=saved;saveProgress(hub.id,p);persist();
   chrome(`<h3>Round complete</h3><p>${correct} / ${scored.length} scored answers correct${scored.length?' · '+Math.round(correct/scored.length*100)+'%':''}. ${round.answers.length-scored.length} assisted or guided reviews.</p><p>Review the explanations and practise another set. Speaking reviews are counted separately from accuracy.</p><button id="round-again">New round</button><button id="round-options" class="secondary">Change difficulty</button>`);$('#round-again').onclick=begin;$('#round-options').onclick=intro;
  }};
 }
 intro();const leave=()=>{stopped=true;stop();};window.addEventListener('pagehide',leave);
 return ()=>{leave();window.removeEventListener('pagehide',leave);};
}
