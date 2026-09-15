// Public descriptor structure verified 2026-09-07. Independent practice estimates.
export const ASSESSMENT_VERSION='ielts-practice-v1';
export function criterionMap(lesson){
 if(lesson.section==='Speaking')return [['fluency','Fluency and Coherence'],['lexical','Lexical Resource'],['grammar','Grammatical Range and Accuracy'],['pronunciation','Pronunciation']];
 if(lesson.section==='Writing'&&['Task 1','Task 2'].includes(lesson.part))return [[lesson.part==='Task 1'?'achievement':'response',lesson.part==='Task 1'?'Task Achievement':'Task Response'],['cohesion','Coherence and Cohesion'],['lexical','Lexical Resource'],['grammar','Grammatical Range and Accuracy']];
 throw Error('This lesson does not support assessment.');
}
export function roundBand(value){if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>9)throw Error('Invalid band');return Math.round(value*2)/2;}
export function estimateBand(criteria){if(criteria.length!==4||criteria.some(c=>c.band===null))return null;return roundBand(criteria.reduce((s,c)=>{if(!Number.isInteger(c.band)||c.band<0||c.band>9)throw Error('Invalid criterion band');return s+c.band;},0)/4);}
export function writingCombined(task1,task2){if(!task1||!task2||task1.part!=='Task 1'||task2.part!=='Task 2'||task1.section!=='Writing'||task2.section!=='Writing')return null;const a=estimateBand(task1.criteria),b=estimateBand(task2.criteria);if(a===null||b===null)return null;return roundBand((task1.criteria.reduce((s,c)=>s+c.band,0)/4+2*task2.criteria.reduce((s,c)=>s+c.band,0)/4)/3);}
export function scoreLabel(result){return result.band===null?'Complete band unavailable':`Estimated practice band: ${result.band.toFixed(1)} / 9`;}
export function countWords(text){return (String(text||'').match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu)||[]).length;}
export function basicResult(lesson,text,hasAudio){
 const n=countWords(text),empty=!n&&!hasAudio,shortSpeaking=lesson.section==='Speaking'&&!hasAudio&&n<=3,shortWriting=lesson.section==='Writing'&&n>0&&n<=20;
 if(!empty&&!shortWriting&&!shortSpeaking)return null;
 const band=shortWriting?1:null;
 const feedback=shortSpeaking&&!empty?'Too little language to estimate Speaking ability. Extend your answer and record it.':empty?'No response to assess. Write or record an answer first.':'This response has 20 words or fewer. The public Writing descriptors place such responses at Band 1; develop a full response.';
 return {version:ASSESSMENT_VERSION,lessonId:lesson.id,section:lesson.section,part:lesson.part,band,criteria:criterionMap(lesson).map(([id,label])=>({id,label,band,feedback,evidence:'',nextStep:empty?'Attempt the task.':shortWriting?`Develop your answer towards at least ${lesson.minWords} words.`:'Extend and record your answer.'})),summary:feedback,basis:'text',status:empty||shortSpeaking?'insufficient':'assessed',transcript:'',scope:`${lesson.part} only`,warnings:[],date:new Date().toISOString()};
}
export function normalizeAssessment(raw,lesson,text,hasAudio){
 if(!raw||!Array.isArray(raw.criteria)||raw.criteria.length!==4||typeof raw.sufficientEvidence!=='boolean'||typeof raw.audioUsable!=='boolean')throw Error('Incomplete assessment');
 const clean=v=>{if(typeof v!=='string'||v.length>4000)throw Error('Invalid feedback');return v.trim();};
 const speaking=lesson.section==='Speaking';
 const audioOK=speaking&&hasAudio&&raw.audioUsable;
 const forceInsufficient=!raw.sufficientEvidence||(speaking&&hasAudio&&(!audioOK||countWords(raw.transcript)<=3));
 const criteria=criterionMap(lesson).map(([id,label])=>{
  const matches=raw.criteria.filter(c=>c.id===id);if(matches.length!==1)throw Error('Invalid criterion mapping');
  const c=matches[0];if(c.band!==null&&(!Number.isInteger(c.band)||c.band<0||c.band>9))throw Error('Invalid criterion band');
  const audioMissing=speaking&&!audioOK&&['fluency','pronunciation'].includes(id);
  const band=audioMissing||forceInsufficient?null:c.band;
  const feedback=audioMissing?'Actual usable speech audio is required for this criterion. Dictation text cannot establish pronunciation or delivery.':clean(c.feedback);
  const evidence=audioMissing?'':clean(c.evidence),nextStep=audioMissing?'Record your answer and assess again.':clean(c.nextStep);
  if(band!==null&&(!feedback||!evidence||!nextStep))throw Error('Assessment lacks evidence');
  return {id,label,band,feedback,evidence,nextStep};
 });
 const band=estimateBand(criteria),warnings=[];
 if(speaking)warnings.push('This estimates one practice response, not performance across a complete Speaking interview.');
 if(speaking&&!audioOK)warnings.push('No complete Speaking band: usable recording required.');
 if(lesson.minWords&&countWords(text)<lesson.minWords)warnings.push(`Below the ${lesson.minWords}-word minimum; develop the task fully. No fixed per-word deduction is applied.`);
 if(forceInsufficient)warnings.push('Insufficient assessable evidence. Extend your response or make a clearer recording.');
 return {version:ASSESSMENT_VERSION,lessonId:lesson.id,section:lesson.section,part:lesson.part,criteria,band,summary:clean(raw.summary),transcript:audioOK?clean(raw.transcript):'',basis:audioOK?'audio':hasAudio?'audio-unusable':'text',status:band===null?'partial':'assessed',scope:`${lesson.part} only`,warnings,date:new Date().toISOString()};
}
