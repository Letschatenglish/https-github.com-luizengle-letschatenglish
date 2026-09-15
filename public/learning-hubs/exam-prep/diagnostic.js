import {lessons,mark} from '../../activities/ielts-preparation/content.js';
import {questionPool,normalizeAnswer} from '../round-content.js';
export const diagnosticBank=[
 ...['Reading','Listening'].flatMap(skill=>{const l=lessons.find(l=>l.section===skill);return l.questions.slice(0,4).map((q,i)=>({...q,id:`${l.id}-${i}`,skill,source:l.title,text:l.passage?.join('\n\n')||l.turns.map(t=>t.text).join('\n'),audio:skill==='Listening'}));}),
 ...questionPool('exam-prep').filter(q=>q.kind==='typed').slice(0,4).map(q=>({...q,skill:'Vocabulary',source:'Academic learning path',answers:q.accepted}))
];
export function grade(q,value){return q.maxWords?mark(q,value):q.answers.some(a=>normalizeAnswer(a)===normalizeAnswer(value));}
export function dailyQuestion(date=new Date()){const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);return diagnosticBank.filter(q=>!q.audio)[day%8];}
