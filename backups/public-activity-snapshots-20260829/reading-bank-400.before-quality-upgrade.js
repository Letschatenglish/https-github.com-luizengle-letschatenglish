const EXTRA_READINGS=[];
const COUNTS={A0:50,A1:58,A2:58,B1:58,B2:58,C1:53,C2:53};
const TOPICS=["Everyday Life","Travel","Work","Science","Society","Culture"];
const NAMES=["Ana","Bruno","Carla","Daniel","Elisa","Felipe","Gabriela","Hugo","Isabela","Joao","Laura","Marcos","Nina","Paula","Rafael","Sofia","Tiago","Vanessa"];
const DAYS=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const TIMES=["seven","seven thirty","eight","nine","ten","eleven","twelve","three","five","six"];
const DATA={
"Everyday Life":["a local market","buy food","a shopping bag","the trip saves time","the market can be crowded"],
"Travel":["the bus station","take a short trip","a ticket","the trip offers new experiences","transport can be delayed"],
"Work":["the office","prepare for a meeting","a notebook","good planning helps the team","priorities can change"],
"Science":["a science center","study a simple experiment","a small notebook","careful observation provides useful information","results can vary"],
"Society":["a community center","join a local project","a phone","the activity connects people","different groups may have different needs"],
"Culture":["a cultural festival","learn about a tradition","a camera","the experience connects people with culture","traditions can change over time"]
};
function pick(a,i,n=0){return a[(i+n)%a.length]}
function Q(q,correct,wrong,e,seed){let a=[correct,...wrong];let r=seed%a.length;a=[...a.slice(r),...a.slice(0,r)];return{q,a,c:a.indexOf(correct),e}}
function make(level,i){
 const topic=TOPICS[i%TOPICS.length],d=DATA[topic],name=pick(NAMES,i),day=pick(DAYS,i,2),time=pick(TIMES,i,3);
 let paragraphs=[];
 if(level==="A0") paragraphs=[`${name} is at ${d[0]}.`,`${name} wants to ${d[1]}.`,`${name} starts at ${time}.`];
 if(level==="A1") paragraphs=[`${name} goes to ${d[0]} on ${day}.`,`${name} wants to ${d[1]} at ${time}.`,`${name} brings ${d[2]}.`];
 if(level==="A2") paragraphs=[`On ${day}, ${name} goes to ${d[0]}. The plan is to ${d[1]}.`,`${name} starts at ${time} and brings ${d[2]}.`,`One good thing is that ${d[3]}.`];
 if(level==="B1") paragraphs=[`${name} recently decided to ${d[1]} at ${d[0]}.`,`The plan begins at ${time} on ${day}. One advantage is that ${d[3]}.`,`However, ${d[4]}. ${name} therefore tries to stay flexible.`];
 if(level==="B2") paragraphs=[`Changes connected with ${topic.toLowerCase()} can look simple at first. ${name} recently chose to ${d[1]} at ${d[0]}.`,`Supporters of this kind of choice argue that ${d[3]}.`,`However, ${d[4]}. A solution that helps one person may not work equally well for everyone.`,`The useful question is therefore how to keep the benefits while reducing the difficulties.`];
 if(level==="C1") paragraphs=[`Discussions about ${topic.toLowerCase()} often depend on assumptions that are easy to overlook. Consider the decision to ${d[1]}.`,`Its appeal is understandable because ${d[3]}. Yet success in one situation does not necessarily create a universal rule.`,`A recurring limitation is that ${d[4]}. Ignoring this factor can lead people to exaggerate the strength of their conclusions.`,`A careful evaluation therefore separates evidence that an idea can work from evidence that it will work reliably in different settings.`];
 if(level==="C2") paragraphs=[`Debates about ${topic.toLowerCase()} frequently become oversimplified when complex systems are reduced to competing slogans. The practice of choosing to ${d[1]} illustrates this tension.`,`Its defenders can reasonably argue that ${d[3]}. Nevertheless, evidence of benefit does not settle questions about distribution, timing, or unintended consequences.`,`The issue becomes more complicated because ${d[4]}. What appears to be a disagreement about values may partly reflect different assumptions about which costs deserve attention.`,`A mature evaluation makes those assumptions explicit and adjusts confidence to the quality and limits of the available evidence.`];
 const questions=[
 Q("Who is mentioned in the reading?",name,["Maria","Peter","Alex"],`The reading mentions ${name}.`,i),
 Q("Where does the situation happen?",d[0],["an airport","a hospital","a beach"],`The passage mentions ${d[0]}.`,i+1),
 Q("What activity is described?",d[1],["buy a new house","sleep all day","move overseas"],`The activity is to ${d[1]}.`,i+2),
 Q("What benefit is mentioned?",d[3],["it removes every problem","it guarantees perfect results","it stops all change"],`The reading says ${d[3]}.`,i+3),
 Q("What challenge is mentioned?",d[4],["there are no challenges","everything is free","everyone always agrees"],`The passage explains that ${d[4]}.`,i+4)
 ];
 return{id:`${level.toLowerCase()}-auto-${i+1}`,level,topic,title:`${topic}: Reading ${i+1}`,paragraphs,speaking:`What do you think about this ${topic.toLowerCase()} situation?`,questions};
}
Object.entries(COUNTS).forEach(([level,count])=>{for(let i=0;i<count;i++)EXTRA_READINGS.push(make(level,i));});
