// Explicit activity mappings: mixed session scores never become individual skill scores.
export const skills=['Reading','Listening','Speaking','Writing','Vocabulary','Pronunciation'];
export const exams=['Not sure yet','TOEFL','IELTS','TOEIC','Cambridge'];
export const goals={
 'Not sure yet':['Explore exam formats','Build a regular practice habit'],
 TOEFL:['Build foundations','4.0','4.5','5.0','5.5','6.0'],
 IELTS:['Build foundations','5.0','5.5','6.0','6.5','7.0','7.5','8.0'],
 TOEIC:['Explore TOEIC variants','Listening & Reading target','Speaking & Writing target'],
 Cambridge:['Explore Cambridge exams','B2 First preparation','C1 Advanced preparation','C2 Proficiency preparation']
};
export const activities=[
 ['toefl-reading-practice','TOEFL Reading Practice','Reading','TOEFL','/activities/toefl-reading-practice.html'],
 ['toefl-speaking-practice-5','TOEFL Speaking Practice','Speaking','TOEFL','/activities/toefl-speaking-practice-5.html'],
 ['toefl-listen-repeat','TOEFL Listen & Repeat',null,'TOEFL','/activities/toefl-listen-repeat/'],
 ['toefl-memory-ladder','TOEFL Memory Ladder',null,'TOEFL','/activities/toefl-memory-ladder/'],
 ['toefl-interactive-practice-test','TOEFL All-Skills Practice',null,'TOEFL','/activities/toefl-interactive-practice-test.html'],
 ['ielts-preparation','IELTS Academic Studio',null,'IELTS','/activities/ielts-preparation/'],
 ['ielts-toefl-writing-builder','IELTS + TOEFL Writing Builder','Writing','Shared','/activities/ielts-toefl-writing-builder.html'],
 ['reading-lab-a1-c2','Reading Lab','Reading','Shared','/activities/reading-lab-a1-c2.html'],
 ['speaking-arena','Speaking Arena','Speaking','Shared','/activities/speaking-arena.html'],
 ['job-interview-speaking-practice','Interview Speaking Lab','Speaking','Shared','/activities/job-interview-speaking-practice.html'],
 ['past-tense-pronunciation-lab','Past Tense Pronunciation Lab','Pronunciation','Shared','/activities/past-tense-pronunciation-lab.html'],
 ['my-vocabulary-flashcards','My Vocabulary Flashcards','Vocabulary','Shared','/activities/my-vocabulary-flashcards.html'],
 ['exam-command-diagnostic','Short Academic Diagnostic',null,'Shared','#diagnostic']
].map(([id,title,skill,exam,href])=>({id,title,skill,exam,href}));
export const activityFor=id=>activities.find(a=>a.id===id);
export function destination(skill,exam){
 if(exam==='IELTS'&&['Reading','Listening','Speaking','Writing'].includes(skill))return {title:`IELTS ${skill}`,href:'/activities/ielts-preparation/#'+({Reading:'r1',Listening:'l1',Speaking:'s1-1',Writing:'w1'}[skill])};
 if(['TOEIC','Cambridge'].includes(exam)&&skill!=='Pronunciation')return {title:`${exam} ${skill} practice`,href:'#targeted-practice',exam,skill};
 return ({Reading:activityFor('toefl-reading-practice'),Listening:activityFor('toefl-memory-ladder'),Speaking:activityFor('toefl-speaking-practice-5'),Writing:activityFor('ielts-toefl-writing-builder'),Vocabulary:activityFor('my-vocabulary-flashcards'),Pronunciation:activityFor('past-tense-pronunciation-lab')})[skill]||{title:'Explore the academic learning path',href:'/learning-hubs/ielts-toefl/'};
}
const validScore=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=100;
export function percent(correct,total){return typeof correct==='number'&&typeof total==='number'&&total>0&&correct>=0&&correct<=total?Math.round(correct/total*100):null;}
export function buildModel({exam='Not sure yet',account=null,reports=[],local={},mistakes=[],diagnostic=null,ielts=null,lessons=[]}={}){
 const rows=[];
 const add=row=>{if(validScore(row.score))rows.push(row);};
 for(const r of account?.recent||[]){const a=activityFor(r.activityId);if(!a||(!['Shared',exam].includes(a.exam)&&exam!=='Not sure yet'))continue;
  // Professional reports have their own adapter; raw points are not percentages.
  add({...a,score:percent(r.correctAnswers,r.totalQuestions),at:r.date,source:'Account accuracy'});
 }
 const unique=new Map();
 for(const r of [...reports,...(local.reports||[])]){if(r.kind&&r.kind!=='exam')continue;const id=r.sessionId||r.id;if(id&&!unique.has(id))unique.set(id,r);}
 for(const r of unique.values()){if(exam!=='Not sure yet'&&r.profile?.exam!==exam)continue;add({id:r.id||r.sessionId,title:`${r.profile?.exam||'Exam'} ${r.profile?.skill||'practice'}`,skill:skills.includes(r.profile?.skill)?r.profile.skill:null,exam:r.profile?.exam,score:r.report?.score,at:r.at,source:'Estimated content score',href:'#targeted-practice'});}
 if(exam==='IELTS'||exam==='Not sure yet')for(const l of lessons){const h=ielts?.work?.[l.id]?.history;const a=Array.isArray(h)?h.at(-1):null;if(a&&!a.assisted)add({id:'ielts-'+l.id,title:l.title,skill:l.section,exam:'IELTS',score:percent(a.score,a.total),at:a.date,source:'Device accuracy',href:'/activities/ielts-preparation/#'+l.id});}
 if(diagnostic?.complete)for(const skill of ['Reading','Listening','Vocabulary']){const group=diagnostic.answers.filter(a=>a.skill===skill&&!a.assisted);if(group.length)add({id:'diagnostic-'+skill,title:'Diagnostic '+skill,skill,exam:'Shared',score:percent(group.filter(a=>a.correct).length,group.length),at:diagnostic.at,source:'Short diagnostic accuracy',href:'#diagnostic'});}
 rows.sort((a,b)=>(new Date(b.at).getTime()||Number(b.at)||0)-(new Date(a.at).getTime()||Number(a.at)||0));
 const metrics=Object.fromEntries(skills.map(skill=>{const recent=rows.filter(r=>r.skill===skill).slice(0,5);return [skill,{score:recent.length?Math.round(recent.reduce((n,r)=>n+r.score,0)/recent.length):null,samples:recent.length}];}));
 const measured=skills.filter(s=>metrics[s].score!==null).sort((a,b)=>metrics[a].score-metrics[b].score);
 const varied=measured.length>1&&metrics[measured[0]].score!==metrics[measured.at(-1)].score;
 const weak=varied?measured[0]:null,strong=varied?measured.at(-1):null;
 const relevant=mistakes.filter(m=>{const a=activityFor(m.activity_id||m.activity);return a&&(exam==='Not sure yet'||['Shared',exam].includes(a.exam));});
 const draft=local.drafts?.session;
 let next,reason;
 if(draft&&!draft.report&&(exam==='Not sure yet'||draft.profile?.exam===exam)){next={title:'Continue your saved exam session',href:'#targeted-practice',resume:true};reason='You have an unfinished session on this device.';}
 else if(relevant.length){next={title:'Review your exam mistakes',href:'/practice-mistakes'};reason=`${relevant.length} open mistakes from connected exam or supporting activities need review.`;}
 else if(weak){next=destination(weak,exam);reason=`${weak} has your lowest recent measured practice result (${metrics[weak].score}%). Strengthen it, then try another exam task.`;}
 else if(rows.length){const unmeasured=skills.find(s=>metrics[s].score===null);next=unmeasured?destination(unmeasured,exam):{title:'Try a six-task mini mock',href:'#targeted-practice',exam:exam==='Not sure yet'?'IELTS':exam,skill:'Mock test'};reason=unmeasured?`Build evidence for ${unmeasured.toLowerCase()}; no comparable score is available yet.`:'Your measured results are level. Try a mixed session and review the report.';}
 else{next={title:'Start the 12-item diagnostic',href:'#diagnostic'};reason='No comparable results yet. Sample reading, listening and vocabulary to find a starting point.';}
 return {rows,metrics,weak,strong,next,reason,relevantMistakes:relevant.length};
}
