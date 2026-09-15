import {disciplines} from './engineering/content.js';
import {hubs} from './content.js?v=20260910-1';

// Original fictional briefs: title, evidence, required action, deadline, key term, meaning.
const briefs={
 'medical-english':[
 ['Timeline check','The patient describes discomfort today and a similar episode last week.','Ask when each episode began','noon','onset','the time a symptom starts'],
 ['Handover clarification','The handover lists two different times for the same observation.','Ask the colleague to confirm the observation time','two o’clock','handover','a transfer of patient information between colleagues'],
 ['Understanding instructions','The patient nods but says the written instructions are difficult to understand.','Ask the patient to explain the instructions in their own words','three o’clock','clarification','a request that makes information clearer'],
 ['Interpreter request','The patient requests language support before discussing the history.','Arrange the requested language support','four o’clock','interpreter','a person who translates spoken communication']
 ],
 logistics:[
 ['Delivery slot','The warehouse can receive the truck on Thursday; the booking still says Wednesday.','Confirm a revised delivery slot with both teams','noon','slot','a reserved period for an activity'],
 ['Packing mismatch','The packing list shows twelve cartons, but the receiving record shows eleven.','Request a count and compare both records','two o’clock','discrepancy','a difference between records that should agree'],
 ['Tracking update','The carrier has not confirmed the final delivery time.','Give an estimated time and explain that confirmation is pending','three o’clock','estimate','an approximate value or time'],
 ['Damaged carton','A receiving photo shows a torn outer carton; the contents have not been checked.','Describe the visible damage and request an inspection','four o’clock','inspection','a careful examination of an item']
 ],
 'agricultural-commodities':[
 ['Coffee offer','The offer gives a price per ton but omits the shipment period.','Request the shipment window before confirming the offer','noon','shipment window','the agreed period for dispatching goods'],
 ['Sample comparison','Two laboratory reports identify different sample numbers.','Confirm which sample belongs to the contracted lot','two o’clock','lot','an identified batch of goods'],
 ['Price qualification','A market note links higher offers to dry weather but does not establish a single cause.','Describe dry weather as a possible contributor','three o’clock','qualify','limit a statement to reflect uncertainty'],
 ['Vessel nomination','The loading plan is ready, but the vessel name remains unconfirmed.','Ask the shipping team to confirm the vessel nomination','four o’clock','nomination','the formal identification of a selected vessel']
 ],
 it:[
 ['Incident update','Users report slow logins after a release; the cause is still under investigation.','Report the observed symptom without declaring a cause','noon','incident','an event that interrupts normal service'],
 ['Release handoff','The fix passed local checks, but staging verification is unfinished.','Ask for the staging results before confirming readiness','two o’clock','staging','an environment used to check changes before production'],
 ['Requirement check','One ticket requests weekly exports; another requests daily exports.','Ask the product owner to confirm the required frequency','three o’clock','requirement','a condition a solution must satisfy'],
 ['Access request','A colleague needs access to a report, but the request has no approval.','Ask for the required approval before changing access','four o’clock','permission','authorization to access or change something']
 ],
 'business-english':[
 ['Scope discussion','The client requests an additional workshop outside the agreed scope.','Clarify the extra work and discuss timing before committing','noon','scope','the agreed boundaries of a piece of work'],
 ['Meeting follow-up','The meeting summary names an action but no owner.','Ask who will take responsibility for the action','two o’clock','owner','the person responsible for an action'],
 ['Proposal revision','The proposal assumes ten participants, but the client now expects twenty.','Confirm the revised group size and review the proposal','three o’clock','assumption','something treated as true for planning'],
 ['Conditional offer','A supplier can reduce the price if the order is confirmed this week.','State the condition together with the offered reduction','four o’clock','concession','something offered to help reach agreement']
 ],
 accounting:[
 ['Invoice reference','The invoice and purchase order have different reference numbers.','Ask the issuing team to reconcile the references','noon','reconcile','compare records and resolve their differences'],
 ['Expense evidence','An expense entry has an amount and a date but no supporting receipt.','Request the missing receipt','two o’clock','receipt','a document acknowledging a payment'],
 ['Forecast wording','The cash forecast depends on a customer paying next week.','Explain that the forecast is conditional on that payment','three o’clock','forecast','an estimate of a future result'],
 ['Variance explanation','Actual travel costs are higher than the budget; the reason is not documented.','Request supporting detail before explaining the variance','four o’clock','variance','the difference between an actual and planned amount']
 ],
 engineering:[
 ['Test record','The test report lists a reading but omits the unit of measurement.','Ask the technician to confirm the unit','noon','unit','a standard used to express a measurement'],
 ['Drawing revision','Two teams are discussing different revisions of the same drawing.','Confirm the current revision before discussing the change','two o’clock','revision','an updated version of a document'],
 ['Trial result','One prototype completed a trial; repeat trials have not been run.','Describe the result as preliminary','three o’clock','preliminary','not yet final or fully confirmed'],
 ['Maintenance handoff','The maintenance note says a component was replaced but gives no part reference.','Request the component reference for the handoff','four o’clock','component','one part of a larger system']
 ],
 travel:[
 ['Hotel booking','The reservation email says two nights, but the guest requested three.','Ask the hotel to confirm the length of the stay','noon','reservation','an arrangement to hold a room or service'],
 ['Connection change','The first flight is delayed and the onward connection may be missed.','Ask the airline which connection options are available','two o’clock','connection','a following service on the same journey'],
 ['Baggage report','The bag did not arrive; the traveller has the baggage tag.','Give the tag reference and ask how to track the report','three o’clock','reference','an identifier used to find a record'],
 ['Tour accessibility','The tour description mentions stairs but gives no accessibility details.','Ask about access before confirming the booking','four o’clock','accessibility','how easily people with different needs can use a place']
 ],
 'ielts-toefl':[
 ['Research summary','A short passage reports a link between study breaks and recall, without proving causation.','Describe an association rather than a proven cause','noon','association','a relationship between things'],
 ['Essay planning','The writing prompt asks for both benefits and drawbacks of remote study.','Plan both sides before giving a conclusion','two o’clock','drawback','a disadvantage of an option'],
 ['Lecture notes','The lecturer presents an initial theory and then introduces evidence against it.','Include the challenge to the theory in the summary','three o’clock','counterargument','a reason offered against an argument'],
 ['Speaking rehearsal','The practice prompt asks for an opinion supported by an example.','State the opinion and explain a specific example','four o’clock','support','evidence or reasons that strengthen a claim']
 ],
 investigation:[
 ['Interview note','A witness recalls a blue vehicle but is unsure of the arrival time.','Record the uncertainty about the time','noon','recollection','something remembered about an event'],
 ['Record comparison','Two stock records show different quantities for the same item.','Compare the source records before drawing a conclusion','two o’clock','evidence','information used to assess what happened'],
 ['Neutral question','An interviewer has not established who moved a missing item.','Ask what the witness observed without naming a suspect','three o’clock','neutral','not suggesting a preferred answer or conclusion'],
 ['Camera gap','The available recording ends before the reported event.','State the recording limitation in the summary','four o’clock','limitation','a restriction on what information can establish']
 ]
};

export function practiceHub(id){return hubs.find(h=>h.id===(id==='exam-prep'?'ielts-toefl':id))||{id:'engineering',title:'Engineering English'};}
export function questionPool(id){
 const h=practiceHub(id), rows=briefs[h.id];
 const pool=[];
 rows.forEach(([title,evidence,action,deadline,term,meaning],i)=>{
  const base={family:`brief-${i}`,title};
  const add=(kind,level,data)=>pool.push({...base,id:`${h.id}-${i}-${kind}`,kind,level,...data});
  add('reading',1,{text:evidence,prompt:'Which statement is supported by the brief?',options:[evidence,'All details have been independently confirmed.','No further communication is needed.'],answer:0,explanation:'The brief supports this observation. It does not establish that all details are confirmed or that follow-up is unnecessary.'});
  add('typed',1,{prompt:`Type the term that means “${meaning}”.`,accepted:[term],explanation:`“${term}” means ${meaning}.`});
  add('matching',1,{prompt:'Match each term with its meaning.',pairs:[rows[i],rows[(i+1)%rows.length],rows[(i+2)%rows.length]].map(r=>[r[4],r[5]]),explanation:'Use the specific meaning of each term in this subject.'});
  add('listening',2,{text:`Here is the update about ${title.toLowerCase()}. ${evidence} Please send your response by ${deadline}.`,prompt:'By when should you send your response?',options:['noon','two o’clock','three o’clock','four o’clock'],answer:i,explanation:`The requested response deadline is ${deadline}.`});
  add('scenario',2,{text:evidence,prompt:'What is the most useful next communication step?',options:[action,rows[(i+1)%rows.length][2],rows[(i+2)%rows.length][2]],answer:0,explanation:`${action}. This addresses the missing information or uncertainty in the brief.`});
  const corrections=[
   ['Correct the verb only: “The update were sent this morning.”',['was'],'The singular subject “update” takes “was” in this passive sentence.'],
   ['Correct the preposition only: “We are waiting the confirmation.” Add the missing word after “waiting”.',['for'],'Use “wait for” before the thing you expect to receive.'],
   ['Correct one word: “Could you confirmed the details?”',['confirm'],'After the modal “could”, use the base form “confirm”.'],
   ['Correct one word: “We have not received a response already.”',['yet'],'Use “yet” for something expected that has not happened.']
  ];
  add('correction',3,{text:evidence,prompt:corrections[i][0],accepted:corrections[i][1],explanation:corrections[i][2]});
  add('speaking',3,{text:evidence,prompt:`Give a short update: state the known fact, explain what needs checking, and request a response by ${deadline}.`,model:`${evidence} Could you please ${action[0].toLowerCase()+action.slice(1)}? Please reply by ${deadline}.`,explanation:'Review your facts, uncertainty, request and deadline. This is guided practice, not an automatic speaking score.'});
 });
 for(const [i,q] of (h.quiz||[]).entries())pool.push({...q,id:`${h.id}-original-${q.id}`,family:`original-${i}`,kind:'choice',level:2,text:h.reading+'\n\n'+h.document});
 if(h.id==='engineering')for(const d of disciplines){
  for(const [i,t] of d.terms.entries())pool.push({id:`engineering-${d.id}-term-${i}`,family:d.id,title:d.name+' engineering',kind:'typed',level:1,prompt:`Type the technical term meaning “${t.meaning}”.`,accepted:[t.term],explanation:`${t.term}: ${t.meaning}`});
  pool.push({id:`engineering-${d.id}-case`,family:d.id,title:d.title,kind:'scenario',level:2,text:d.reading,prompt:'Which response best reflects the evidence?',options:[d.good,d.bad,'Confirm that the issue is resolved without further checks.'],answer:0,explanation:d.why});
 }
 return pool;
}

export const normalizeAnswer=value=>String(value).normalize('NFKC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?]+$/g,'').replace(/\s+/g,' ').trim();
export const accepts=(q,value)=>q.accepted.some(answer=>normalizeAnswer(answer)===normalizeAnswer(value));
export function shuffle(items,random=Math.random){const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
// Finish the unseen pool before recycling. A short final round avoids boundary repeats.
export function nextRound(pool,seen=[],size=8,level='all',random=Math.random){
 const eligible=pool.filter(q=>level==='all'||q.level===Number(level));
 let remaining=eligible.filter(q=>!seen.includes(q.id));const reset=!remaining.length;
 if(reset)remaining=eligible;
 const selected=[];
 for(const q of shuffle(remaining,random)){if(selected.length===size)break;if(!selected.some(x=>x.family===q.family))selected.push(q);}
 for(const q of shuffle(remaining,random)){if(selected.length===size)break;if(!selected.includes(q))selected.push(q);}
 return {questions:selected.sort((a,b)=>a.level-b.level),reset};
}
