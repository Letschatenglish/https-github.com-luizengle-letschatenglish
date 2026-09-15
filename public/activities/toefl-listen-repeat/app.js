import {sentences,categories,takeNext} from './content.js';
import {speakModel,stopModel,recorder} from '../practice-audio.js';
const $=id=>document.getElementById(id), key='lceToeflListenRepeatV1';
let seen=[],last=null,current,completed=0,cycles=0,epoch=0;
try {const saved=JSON.parse(localStorage.getItem(key)||'{}');seen=Array.isArray(saved.seen)?saved.seen.filter(id=>sentences.some(s=>s.id===id)):[];last=saved.last;completed=Number.isInteger(saved.completed)&&saved.completed>=0?saved.completed:0;}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({seen,last,completed}));$('storage').textContent='Sentence history saved on this device.';}catch{$('storage').textContent='Storage unavailable. Non-repeating practice continues for this visit.';}}
const recording=recorder({record:$('record'),stop:$('stop'),playback:$('playback'),status:$('recordStatus'),remove:$('remove')});
for(const category of categories){const option=document.createElement('option');option.value=category;option.textContent=category;$('category').append(option);}
function hide(){ $('transcript').hidden=true;$('sentence').replaceChildren();$('guidance').textContent='';$('reveal').setAttribute('aria-expanded','false');}
function reveal(){const parts=current.text.split(current.focus);$('sentence').replaceChildren();if(parts.length===2){const mark=document.createElement('mark');mark.textContent=current.focus;$('sentence').append(parts[0],mark,parts[1]);}else $('sentence').textContent=current.text;$('guidance').textContent=current.guidance;$('transcript').hidden=false;$('reveal').setAttribute('aria-expanded','true');}
function cleanup(){epoch++;stopModel();recording.erase();}
function next(){cleanup();const pool=sentences.filter(s=>$('category').value==='all'||s.category===$('category').value);const result=takeNext(pool,seen,last);if(result.exhausted)seen=seen.filter(id=>!pool.some(s=>s.id===id));current=result.item;seen=[...new Set([...seen,current.id])];last=current.id;cycles=0;hide();$('cycle').textContent='';$('audioStatus').textContent='Ready when you are.';$('recordStatus').textContent='Repeat aloud or record your response, then choose Grade my response.';$('context').textContent=`${current.category} • ${current.level}`;$('progress').textContent=`Round ${Math.floor(completed/6)+1} · Sentence ${completed%6+1} of 6 · ${completed} completed${result.exhausted?' · Category pool complete; starting a fresh cycle.':''}`;save();}

function words(text){
  return String(text||'')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}'’]+/gu,' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function lcsLength(a,b){
  const dp=Array(b.length+1).fill(0);
  for(const x of a){
    let previous=0;
    for(let j=1;j<=b.length;j++){
      const saved=dp[j];
      dp[j]=x===b[j-1] ? previous+1 : Math.max(dp[j],dp[j-1]);
      previous=saved;
    }
  }
  return dp[b.length];
}

function difference(expected,actual){
  const remaining=[...actual];
  const missing=[];
  for(const word of expected){
    const i=remaining.indexOf(word);
    if(i>=0) remaining.splice(i,1);
    else missing.push(word);
  }
  return {missing,extra:remaining};
}

function toeflPracticeGrade(target,transcript,confidence,wordData=[]){
  const expected=words(target);
  const actual=words(transcript);

  if(!actual.length){
    return {
      score:0,
      recall:0,
      intelligibility:0,
      feedback:'No usable spoken response was detected.'
    };
  }

  const matched=lcsLength(expected,actual);
  const recall=expected.length ? matched/expected.length : 0;
  const precision=actual.length ? matched/actual.length : 0;
  const sequence=(recall+precision)/2;

  const wordConfidences=wordData
    .map(w=>Number(w.confidence))
    .filter(Number.isFinite);

  const intelligibility=wordConfidences.length
    ? wordConfidences.reduce((a,b)=>a+b,0)/wordConfidences.length
    : (Number.isFinite(Number(confidence)) ? Number(confidence) : 0.75);

  const exact=expected.join(' ')===actual.join(' ');

  let score=1;

  if(exact && intelligibility>=0.88){
    score=5;
  }else if(sequence>=0.90 && recall>=0.90 && intelligibility>=0.78){
    score=4;
  }else if(sequence>=0.72 && recall>=0.70 && intelligibility>=0.65){
    score=3;
  }else if(sequence>=0.45 && recall>=0.40){
    score=2;
  }else if(sequence>0.10){
    score=1;
  }else{
    score=0;
  }

  const {missing,extra}=difference(expected,actual);
  const notes=[];

  if(score===5){
    notes.push('The repetition was essentially exact and clearly recognized.');
  }else{
    if(missing.length){
      notes.push(`Missing or changed words: ${missing.slice(0,6).join(', ')}${missing.length>6?'…':''}.`);
    }
    if(extra.length){
      notes.push(`Additional or substituted words detected: ${extra.slice(0,6).join(', ')}${extra.length>6?'…':''}.`);
    }
    if(recall<0.75){
      notes.push('A larger part of the original sentence needs to be retained.');
    }else if(recall<0.95){
      notes.push('Most of the sentence was retained, but some details changed.');
    }
    if(intelligibility<0.65){
      notes.push('Some speech was difficult for the recognizer to identify clearly.');
    }else if(intelligibility<0.80){
      notes.push('Intelligibility was generally adequate, with some unclear speech.');
    }
  }

  return {
    score,
    recall,
    intelligibility,
    feedback:notes.join(' ')
  };
}

async function gradeResponse(){
  const button=$('grade');
  const result=$('gradeResult');
  const blob=recording.getBlob?.();

  if(!blob){
    result.hidden=false;
    result.innerHTML='<strong>Record your response first.</strong><p>Then choose Grade my response.</p>';
    return;
  }

  button.disabled=true;
  button.textContent='Grading…';
  result.hidden=false;
  result.innerHTML='<strong>Analyzing your response…</strong>';

  try{
    const form=new FormData();
    form.append('audio',blob,'toefl-response.webm');

    const response=await fetch('/api/toefl-listen-repeat-assessment',{
      method:'POST',
      body:form
    });

    const data=await response.json().catch(()=>({}));

    if(!response.ok){
      throw new Error(data.error||'Assessment unavailable');
    }

    const grade=toeflPracticeGrade(
      current.text,
      data.transcript,
      data.confidence,
      data.words
    );

    reveal();

    const escapedStudent=document.createElement('div');
    escapedStudent.textContent=data.transcript||'No speech detected.';

    result.replaceChildren();

    const heading=document.createElement('strong');
    heading.textContent=`TOEFL-aligned practice score: ${grade.score} / 5`;

    const explanation=document.createElement('p');
    explanation.textContent=grade.feedback;

    const heard=document.createElement('p');
    heard.append('Recognized response: ');
    const quote=document.createElement('q');
    quote.textContent=data.transcript||'No speech detected';
    heard.append(quote);

    const metrics=document.createElement('p');
    metrics.textContent=`Sentence retained: ${Math.round(grade.recall*100)}% · Speech recognition confidence: ${Math.round(grade.intelligibility*100)}%`;

    const disclaimer=document.createElement('small');
    disclaimer.textContent='Practice estimate aligned to TOEFL Listen and Repeat performance levels. This is not an official ETS score.';

    result.append(heading,explanation,heard,metrics,disclaimer);
  }catch(error){
    result.innerHTML='<strong>Assessment unavailable.</strong><p>Your recording is still available. Please try grading it again.</p>';
  }finally{
    button.disabled=false;
    button.textContent='Grade my response';
  }
}

async function listen(slow){recording.end();$('playback').pause();const run=++epoch;await speakModel(current.text,slow,message=>{if(run===epoch)$('audioStatus').textContent=message;});}
$('grade').onclick=gradeResponse;$('listen').onclick=()=>listen(false);$('slow').onclick=()=>listen(true);$('stopAudio').onclick=()=>{epoch++;stopModel();$('audioStatus').textContent='Audio stopped.';};$('reveal').onclick=reveal;$('hide').onclick=hide;
$('repeat').onclick=()=>{cleanup();hide();cycles++;$('cycle').textContent=`Repeat cycle ${cycles+1}: listen again, speak from memory, then compare.`;$('audioStatus').textContent='Ready for another listen.';};
$('next').onclick=()=>{completed++;next();$('promptTitle').focus();};$('category').onchange=next;$('reset').onclick=()=>{seen=[];last=null;completed=0;next();};
$('playback').onplay=()=>{recording.end();epoch++;stopModel();};
window.addEventListener('pagehide',cleanup);next();
