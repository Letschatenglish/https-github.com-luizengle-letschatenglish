const EXTRA_READINGS=[];
const COUNTS={A0:52,A1:60,A2:60,B1:60,B2:60,C1:54,C2:54};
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

const ADVANCED={
B1:[
["Work","Remote Work and Daily Life","working from home several days a week","employees save commuting time","some people find it difficult to separate work and personal life"],
["Society","Life Without a Car","using public transportation instead of driving","people may spend less money on fuel","poor transport connections can make some journeys difficult"],
["Culture","Food and Family Memory","cooking traditional family dishes","familiar food can create a connection with childhood","recipes often change when families move"],
["Everyday Life","The Phone-Free Evening","putting phones away during dinner","people may pay more attention to one another","some people feel uncomfortable without notifications"],
["Travel","Traveling During the Low Season","visiting popular places outside peak months","travel can be cheaper and less crowded","some attractions may have shorter opening hours"],
["Science","Why Daily Walking Matters","walking regularly for short periods","regular movement can support physical and mental health","busy schedules make consistency difficult"]
],
B2:[
["Science","How Sleep Affects Learning","the relationship between sleep and memory","sleep can help strengthen newly learned information","sleep loss can reduce attention and decision-making"],
["Work","Automation in the Workplace","software taking over routine tasks","workers can spend more time on complex problems","remaining tasks may require more judgment and training"],
["Society","The Cost of Walkable Neighborhoods","cities creating areas where daily needs are close together","walking can support health and local businesses","successful neighborhoods can become more expensive"],
["Culture","Streaming and Cultural Choice","digital platforms recommending music and films","people can discover material from many countries","recommendation systems may repeatedly promote similar content"],
["Everyday Life","The Convenience Trade-Off","services making everyday purchases faster","people save time and effort","convenience can encourage unnecessary spending"],
["Travel","Overtourism and Local Communities","large numbers of visitors concentrating in famous destinations","tourism supports jobs and businesses","crowding and housing pressure can affect residents"]
],
C1:[
["Science","Artificial Intelligence and Human Judgment","using AI systems to support professional decisions","automation can process large amounts of information quickly","unusual cases still require human interpretation"],
["Society","Urban Policy and Unequal Benefits","investing in parks, transit, and public spaces","public investment can improve quality of life","rising property values can displace lower-income residents"],
["Work","The Hidden Cost of Constant Availability","employees being reachable outside normal working hours","fast communication can solve urgent problems","constant availability can blur boundaries and increase stress"],
["Culture","Accent, Identity, and Intelligibility","judging speakers by their accents","clear pronunciation can improve communication","accent-based judgments are unreliable measures of ability"],
["Science","What Counts as Good Evidence","using studies to support public claims","systematic evidence can improve decisions","single studies may not generalize across populations"],
["Society","Measuring Progress Beyond Averages","evaluating policies through average outcomes","averages provide useful summaries","they can hide very different experiences among groups"]
],
C2:[
["Society","The Politics of Certainty","public speakers presenting complex issues with complete confidence","clear claims are easier for audiences to remember","certainty can hide genuine uncertainty and competing evidence"],
["Science","The Replication Problem","scientific findings failing to appear consistently in repeated studies","replication can reveal which findings are robust","publication incentives may favor surprising results"],
["Work","The Efficiency Trap","organizations removing all spare capacity","lean systems can reduce routine costs","systems with no margin may become fragile during disruption"],
["Culture","Who Owns Cultural Tradition?","communities debating how traditions may be used or commercialized","sharing traditions can increase visibility","commercial use can remove meaning or benefit outsiders more than origin communities"],
["Society","When Fairness Has Competing Meanings","policies attempting to distribute opportunities fairly","equal treatment appears simple and neutral","people starting from unequal conditions may need different forms of support"],
["Science","Prediction and Explanation","models accurately predicting outcomes without explaining underlying causes","prediction can be extremely useful in practice","high predictive accuracy does not necessarily reveal why something happens"]
]
};
function pick(a,i,n=0){return a[(i+n)%a.length]}
function Q(q,correct,wrong,e,seed){let a=[correct,...wrong];let r=seed%a.length;a=[...a.slice(r),...a.slice(0,r)];return{q,a,c:a.indexOf(correct),e}}
function make(level,i){
 let topic=TOPICS[i%TOPICS.length],d=DATA[topic],name=pick(NAMES,i),day=pick(DAYS,i,2),time=pick(TIMES,i,3),articleTitle=`${topic}: Reading ${i+1}`;

 let paragraphs=[];
 if(level==="A0") paragraphs=[`${name} is at ${d[0]}.`,`${name} wants to ${d[1]}.`,`${name} starts at ${time}.`];
 if(level==="A1") paragraphs=[`${name} goes to ${d[0]} on ${day}.`,`${name} wants to ${d[1]} at ${time}.`,`${name} brings ${d[2]}.`];
 if(level==="B1"){const a=pick(ADVANCED.B1,i); topic=a[0]; articleTitle=`${a[1]} · Reading ${i+1}`; paragraphs=[`${name} has been thinking about ${a[2]}.`,`${a[3][0].toUpperCase()+a[3].slice(1)}. This can make everyday life easier, especially when people plan carefully.`,`At the same time, ${a[4]}. For that reason, the best choice may depend on the person, the place, and the situation.`];}
 if(level==="B2"){const a=pick(ADVANCED.B2,i); topic=a[0]; articleTitle=`${a[1]} · Reading ${i+1}`; paragraphs=[`${a[1]} is becoming an increasingly relevant issue. It involves ${a[2]}.`,`Supporters point out that ${a[3]}. This benefit can be significant, but it does not affect everyone in exactly the same way.`,`A major complication is that ${a[4]}. As a result, a solution that appears efficient from one perspective may create difficulties from another.`,`Evaluating the issue therefore requires weighing convenience and benefits against longer-term consequences.`];}
 if(level==="C1"){
 const a=pick(ADVANCED.C1,i);
 const style=i%3;
 topic=a[0];
 articleTitle=`${a[1]} · Reading ${i+1}`;

 if(style===0) paragraphs=[
 `${a[1]} raises questions that cannot be answered by considering only immediate outcomes. The issue involves ${a[2]}.`,
 `One argument in its favor is that ${a[3]}. However, evidence of a benefit in one context does not automatically show that the same result will appear elsewhere.`,
 `A further limitation is that ${a[4]}. This makes it necessary to examine who benefits, under what conditions, and which variables may have been overlooked.`,
 `A careful conclusion therefore distinguishes between what the available evidence supports and what remains uncertain.`
 ];

 if(style===1) paragraphs=[
 `At first, ${a[1].toLowerCase()} may appear to support a straightforward conclusion about ${a[2]}. The strongest argument for that conclusion is that ${a[3]}.`,
 `The difficulty is that an observed benefit does not by itself establish why the benefit occurred. Other conditions may have contributed to the result, and those conditions may not exist elsewhere.`,
 `This matters particularly because ${a[4]}. A comparison that ignores differences between groups, environments, or incentives may therefore exaggerate the strength of the original claim.`,
 `The most defensible interpretation is not that the argument is necessarily wrong, but that confidence should remain proportional to the breadth and quality of the supporting evidence.`
 ];

 if(style===2) paragraphs=[
 `Discussions of ${a[1].toLowerCase()} often focus on whether ${a[2]} produces desirable outcomes. Supporters point to the possibility that ${a[3]}.`,
 `Critics, however, may accept that benefit while questioning how widely it can be generalized. A positive result for one group or under one set of conditions may coexist with weaker or even different outcomes elsewhere.`,
 `The problem becomes more significant because ${a[4]}. Variables that were not measured or controlled may provide alternative explanations for what initially appears to be a clear relationship.`,
 `For this reason, a responsible evaluation identifies the conditions under which the claim is strongest, acknowledges competing explanations, and states clearly what the evidence cannot yet establish.`
 ];
 }
 if(level==="C2"){
 const a=pick(ADVANCED.C2,i);
 const style=i%3;
 topic=a[0];
 articleTitle=`${a[1]} · Reading ${i+1}`;

 if(style===0) paragraphs=[
 `${a[1]} illustrates how complex questions are often distorted when they are reduced to simple opposing positions. At the center of the debate is ${a[2]}.`,
 `Supporters can reasonably argue that ${a[3]}. Yet that claim alone does not resolve questions about distribution, incentives, unintended consequences, or the quality of the evidence being used.`,
 `The difficulty is intensified because ${a[4]}. Two people may therefore examine the same evidence and reach different conclusions because they are prioritizing different risks, values, or assumptions.`,
 `A rigorous evaluation must make those assumptions explicit, distinguish prediction from explanation, and adjust confidence according to the limits of the available evidence.`
 ];

 if(style===1) paragraphs=[
 `The controversy surrounding ${a[1].toLowerCase()} is less a dispute over a single fact than a disagreement about how ${a[2]} should be interpreted. One plausible position is that ${a[3]}.`,
 `That interpretation may be supported by evidence, but evidence can be compatible with more than one explanation. A pattern that predicts an outcome does not necessarily explain the mechanism that produced it.`,
 `The uncertainty is especially important because ${a[4]}. Different stakeholders may assign different importance to short-term gains, long-term risks, distributional effects, or outcomes that are difficult to measure.`,
 `The central analytical task is therefore to compare not only conclusions but also the assumptions behind them. Confidence should increase only when the evidence can distinguish convincingly between competing explanations.`
 ];

 if(style===2) paragraphs=[
 `Arguments about ${a[1].toLowerCase()} frequently become polarized around whether ${a[2]} should be viewed primarily as an opportunity or a risk. The case in its favor is not trivial: ${a[3]}.`,
 `Nevertheless, a credible benefit may coexist with costs that appear later, fall on different groups, or remain invisible in the most commonly cited measures. This makes the choice of evidence itself part of the debate.`,
 `Competing interpretations become even more plausible because ${a[4]}. What looks like disagreement about facts may actually involve different assumptions about causation, acceptable risk, or which consequences deserve the greatest weight.`,
 `A sophisticated conclusion therefore avoids treating uncertainty as either proof or failure. It identifies what is known, separates explanatory claims from predictions, tests alternative interpretations, and limits certainty to what the evidence can genuinely support.`
 ];
 }




 if(level==="B1") paragraphs=[`${name} recently decided to ${d[1]} at ${d[0]}.`,`The plan begins at ${time} on ${day}. One advantage is that ${d[3]}.`,`However, ${d[4]}. ${name} therefore tries to stay flexible.`];
 if(level==="B2") paragraphs=[`Changes connected with ${topic.toLowerCase()} can look simple at first. ${name} recently chose to ${d[1]} at ${d[0]}.`,`Supporters of this kind of choice argue that ${d[3]}.`,`However, ${d[4]}. A solution that helps one person may not work equally well for everyone.`,`The useful question is therefore how to keep the benefits while reducing the difficulties.`];
 // Safety fallback for beginner readings.
 // Never allow A1/A2 generated readings to have an empty article.
 if(level==="A1" && (!paragraphs || paragraphs.length===0)){
   paragraphs=[
     `${name} is at ${d[0]}. ${name} wants to ${d[1]}.`,
     `This can be helpful because ${d[3]}. But ${d[4]}.`
   ];
 }

 if(level==="A2" && (!paragraphs || paragraphs.length===0)){
   paragraphs=[
     `${name} is dealing with a situation connected with ${topic.toLowerCase()} at ${d[0]}. ${name} has decided to ${d[1]}.`,
     `One advantage is that ${d[3]}. However, ${d[4]}.`,
     `The situation shows that a choice can have both benefits and difficulties.`
   ];
 }

 let questions;

 if(level==="A0"){
 const wrongTimes=["7:00","9:00","11:00","3:00"]
   .filter(x=>x!==time)
   .slice(0,3);

 questions=[
  Q(
   "Who is in the reading?",
   name,
   ["Maria","Peter","Alex"],
   `The reading is about ${name}.`,
   i
  ),
  Q(
   "Where is the person?",
   d[0],
   ["at home","at school","at the park"],
   `${name} is at ${d[0]}.`,
   i+1
  ),
  Q(
   "What does the person want to do?",
   d[1],
   ["go to sleep","buy a car","watch television"],
   `${name} wants to ${d[1]}.`,
   i+2
  ),
  Q(
   "What time does the person start?",
   time,
   wrongTimes,
   `${name} starts at ${time}.`,
   i+3
  ),
  Q(
   "Which sentence is true?",
   `${name} starts at ${time}.`,
   [
    `${name} starts at midnight.`,
    `${name} does not want to ${d[1]}.`,
    `${name} is not at ${d[0]}.`
   ],
   `The reading says ${name} starts at ${time}.`,
   i+4
  )
 ];
 }

 if(level==="A1"||level==="A2") questions=[
 Q("Who is mentioned in the reading?",name,["Maria","Peter","Alex"],`The reading mentions ${name}.`,i),
 Q("Where does the situation happen?",d[0],["an airport","a hospital","a beach"],`The passage mentions ${d[0]}.`,i+1),
 Q("What activity is described?",d[1],["buy a new house","sleep all day","move overseas"],`The activity is to ${d[1]}.`,i+2),
 Q("What benefit is mentioned?",d[3],["it causes more problems","it has no benefit","nothing changes"],`The reading says ${d[3]}.`,i+3),
 Q("What challenge is mentioned?",d[4],["there are no challenges","everything is free","everyone always agrees"],`The passage explains that ${d[4]}.`,i+4)
 ];

 if(level==="B1") questions=[
 Q("What is the main situation described?",d[1],["avoiding all decisions","doing nothing differently","solving an unrelated problem"],`The central situation involves choosing to ${d[1]}.`,i),
 Q("Why might someone support this choice?",d[3],["because success is guaranteed","because there are no disadvantages","because everyone must make the same choice"],`One possible advantage is that ${d[3]}.`,i+1),
 Q("What difficulty does the reading identify?",d[4],["the situation has no difficulties","every person gets the same result","the change requires no effort"],`The passage identifies this difficulty: ${d[4]}.`,i+2),
 Q("What can we infer from the passage?","The choice has both potential benefits and difficulties.",["The choice is perfect for everyone.","The choice should always be avoided.","The difficulties are completely unimportant."],"The passage presents both an advantage and a challenge.",i+3),
 Q("What should someone consider before making this choice?","Both the possible benefits and the difficulties.",["Only the immediate benefit.","What everyone else is doing.","Whether the choice sounds exciting."],"The passage suggests considering advantages and difficulties together.",i+4)
 ];

 if(level==="B2") questions=[
 Q("Why does the author avoid presenting the situation as simply good or bad?","Because its effects can depend on the person and the circumstances.",["Because the author has no opinion about anything.","Because no evidence can ever be useful.","Because every choice produces identical results."],"The passage emphasizes that outcomes can vary according to context.",i),
 Q("What argument could supporters reasonably make?",d[3],["the choice guarantees success","the choice removes every possible problem","the choice works identically for everyone"],`Supporters can argue that ${d[3]}.`,i+1),
 Q("What complicates the positive argument?",d[4],["there are never any disadvantages","all people respond in exactly the same way","the outcome is known with certainty"],`The reading complicates the argument by noting that ${d[4]}.`,i+2),
 Q("What broader principle does the passage suggest?","A useful solution in one situation may not work equally well in another.",["One successful example proves a solution is universal.","Benefits should always outweigh evidence.","Individual circumstances do not matter."],"The passage warns against assuming that one solution works equally well for everyone.",i+3),
 Q("What is the most useful question according to the passage?","How can the benefits be kept while the difficulties are reduced?",["How can every disagreement be eliminated?","How can one solution be imposed on everyone?","How can all uncertainty be ignored?"],"The passage focuses on preserving benefits while reducing difficulties.",i+4)
 ];

 if(level==="C1"){
 const set=i%3;

 if(set===0) questions=[
 Q("Why are immediate outcomes alone insufficient for evaluating the issue?","Because wider conditions, distribution, and overlooked variables may affect the conclusion.",["Because immediate outcomes are always false.","Because abstract arguments should replace evidence.","Because only long-term predictions can ever be trusted."],"The passage argues that evaluation must consider conditions beyond the immediate result.",i),
 Q("What limitation does the author place on evidence of a benefit?","A benefit found in one context may not appear in another.",["One positive result proves universal success.","Context makes evidence irrelevant.","Uncertainty disappears once a benefit is observed."],"The author warns against generalizing evidence automatically.",i+1),
 Q("Why should we examine who benefits and under what conditions?","Because those factors can change how the evidence should be interpreted.",["Because no one actually benefits.","Because evidence should be replaced by opinion.","Because conditions never affect outcomes."],"Context and distribution influence interpretation.",i+2),
 Q("What distinction should a careful conclusion preserve?","What the evidence supports versus what remains uncertain.",["Popular versus unpopular views.","Easy versus difficult vocabulary.","Supporters versus critics regardless of evidence."],"The passage separates supported conclusions from uncertainty.",i+3),
 Q("Which description best captures the author's reasoning?","Qualified and evidence-sensitive rather than absolute.",["Completely certain.","Based only on preference.","Hostile to competing interpretations."],"The argument deliberately qualifies its conclusions.",i+4)
 ];

 if(set===1) questions=[
 Q("What assumption does the passage challenge?","That a positive result in one setting automatically applies elsewhere.",["That evidence can be compared.","That people may experience different outcomes.","That some conclusions remain uncertain."],"The text challenges automatic generalization.",i),
 Q("Why might the same policy produce different results in different contexts?","Relevant conditions and variables may differ.",["Because evidence changes meaning randomly.","Because all contexts are identical.","Because outcomes never depend on circumstances."],"The author emphasizes the importance of conditions.",i+1),
 Q("What would strengthen the argument presented in favor of the issue?","Evidence showing that the benefit persists across relevant conditions.",["A stronger opinion from supporters.","Ignoring contradictory examples.","Assuming the conclusion before collecting evidence."],"Broader and better evidence would strengthen the claim.",i+2),
 Q("What remains unresolved after identifying a possible benefit?","Whether the benefit applies broadly and what limitations accompany it.",["Whether the topic exists.","Whether anyone can hold an opinion.","Whether evidence should ever be considered."],"A benefit alone does not settle the wider question.",i+3),
 Q("What is the author's likely attitude toward certainty?","Conclusions should be proportional to the strength of the evidence.",["Certainty is always preferable.","Uncertainty proves an argument is false.","Confidence should ignore evidential limits."],"The passage favors calibrated confidence.",i+4)
 ];

 if(set===2) questions=[
 Q("Which factor most complicates a simple interpretation of the issue?","Different conditions can change who benefits and how strongly.",["The topic has only one possible outcome.","Evidence is unnecessary.","Every variable affects people identically."],"The passage emphasizes variation across circumstances.",i),
 Q("Why does the author mention overlooked variables?","They may provide alternative explanations for the observed result.",["They always disprove the main argument.","They are irrelevant once a benefit appears.","They guarantee the opposite conclusion."],"Unexamined variables can weaken causal interpretations.",i+1),
 Q("Which conclusion would go beyond the evidence described?","The result will necessarily occur in every context.",["The available evidence has limitations.","Conditions may affect outcomes.","Further evidence could change confidence."],"A universal conclusion would exceed what the passage supports.",i+2),
 Q("What kind of reasoning does the passage encourage?","Comparing claims with their conditions, limitations, and supporting evidence.",["Accepting the strongest sounding claim.","Treating one example as definitive proof.","Ignoring uncertainty to reach a clearer answer."],"The passage encourages critical evaluation.",i+3),
 Q("What would be the most responsible final position?","A conclusion that states both what is supported and what is still uncertain.",["An absolute conclusion regardless of evidence.","No conclusion under any circumstances.","Whichever opinion is most popular."],"The text argues for carefully qualified conclusions.",i+4)
 ];
 }

 if(level==="C2"){
 const set=i%3;

 if(set===0) questions=[
 Q("What is the author's central criticism of reducing the issue to opposing positions?","It conceals assumptions and complexities that materially affect the evaluation.",["It suggests that disagreements are mainly caused by missing information.","It implies that opposing positions usually rely on completely different evidence.","It assumes that simplifying the issue makes its central trade-offs easier to evaluate."],"Simplified opposition can hide relevant assumptions and complexities.",i),
 Q("Why is a reasonable argument in favor insufficient to settle the debate?","Distribution, incentives, unintended consequences, and evidence quality still require evaluation.",["A plausible benefit may depend on conditions that are not stated explicitly.","A strong positive result may still leave questions about who experiences the costs.","Evidence about one outcome may not resolve disagreements about which outcomes matter most."],"A plausible benefit does not resolve broader systemic questions.",i+1),
 Q("How can two people examine the same evidence yet reach different conclusions?","They may prioritize different risks, values, or underlying assumptions.",["They may agree on the facts but differ about how much weight each fact deserves.","They may use different standards for deciding when evidence is sufficient.","They may interpret the same result through different assumptions about cause and effect."],"Different priorities can shape interpretation.",i+2),
 Q("What does rigorous evaluation require?","Making assumptions explicit and distinguishing prediction from explanation.",["Selecting the explanation that fits the largest amount of evidence.","Comparing predictions before deciding which explanation is strongest.","Separating observed results from assumptions about why those results occurred."],"The text identifies explicit assumptions and conceptual distinctions as necessary.",i+3),
 Q("How should confidence relate to evidence?","Confidence should be adjusted according to evidence quality and limitations.",["Confidence should remain stable unless new evidence directly contradicts the conclusion.","Confidence should depend mainly on how consistently one explanation predicts outcomes.","Confidence should increase when several interpretations point toward the same practical decision."],"Evidential limits should constrain confidence.",i+4)
 ];

 if(set===1) questions=[
 Q("What deeper problem can exist beneath an apparent disagreement about conclusions?","The participants may be relying on different assumptions about risks, values, or causation.",["They may disagree about which consequences deserve the greatest attention.","They may accept the same evidence but apply different standards of acceptable risk.","They may differ about whether the evidence supports causation or only association."],"The passage distinguishes disagreements about evidence from disagreements about assumptions.",i),
 Q("Why is identifying assumptions important?","Because hidden assumptions influence how evidence is interpreted and which outcomes matter.",["Because assumptions determine which evidence is considered relevant.","Because assumptions can affect how strongly a conclusion appears to follow from the evidence.","Because comparing assumptions can reveal why reasonable interpretations diverge."],"Making assumptions visible allows more rigorous comparison.",i+1),
 Q("Which statement best reflects the passage's treatment of prediction?","A prediction should not be confused with an explanation of why an outcome occurs.",["A successful prediction can occur even when the underlying mechanism is not fully understood.","An explanation may describe a mechanism without producing highly accurate predictions.","Prediction and explanation can support each other without being the same analytical task."],"The author explicitly separates prediction from explanation.",i+2),
 Q("What would most weaken a confident conclusion?","Evidence that is limited, context-dependent, or compatible with competing explanations.",["Evidence drawn from a narrow population.","Results that depend strongly on unmeasured conditions.","Findings that are consistent with several different causal explanations."],"Weak or ambiguous evidence should reduce confidence.",i+3),
 Q("Which intellectual habit does the passage most strongly encourage?","Calibrating conclusions rather than treating uncertainty as a problem to hide.",["Making confidence proportional to what the evidence can actually establish.","Keeping alternative explanations open when the evidence cannot distinguish among them.","Revising conclusions when stronger evidence changes the balance between interpretations."],"The passage advocates confidence proportional to evidence.",i+4)
 ];

 if(set===2) questions=[
 Q("Why might competing interpretations both appear reasonable?","They may emphasize different costs, values, causal mechanisms, or acceptable levels of risk.",["Different interpretations may emphasize different consequences while accepting the same observations.","Competing views may rely on different assumptions about acceptable risk.","Two explanations may remain plausible when the available evidence does not clearly separate them."],"Different evaluative priorities can sustain competing interpretations.",i),
 Q("What is the danger of treating a complex issue as a binary choice?","Important trade-offs and conditional effects may disappear from the analysis.",["Important conditional effects may disappear when the issue is framed as only two alternatives.","Different stakeholder costs may be hidden by a single summary measure.","A binary framing may make trade-offs appear less important than they actually are."],"Oversimplification can conceal relevant trade-offs.",i+1),
 Q("What would count as an evidence-sensitive response to uncertainty?","Lowering confidence when the evidence cannot discriminate clearly between competing explanations.",["Reducing confidence when several explanations remain consistent with the evidence.","Separating what is observed from what is inferred about the cause.","Identifying what additional evidence would meaningfully change the conclusion."],"Confidence should reflect what the evidence can actually establish.",i+2),
 Q("Which conclusion would the author most likely reject?","One that presents a conditional or incomplete finding as universally established.",["One that generalizes beyond the conditions represented in the evidence.","One that treats a plausible mechanism as though it had already been demonstrated.","One that presents a prediction as proof of the explanation that produced it."],"The passage opposes unjustified certainty.",i+3),
 Q("What is the highest-level reasoning task demanded by the passage?","Evaluating not only conclusions, but also the assumptions and standards used to reach them.",["Comparing the assumptions used to interpret the evidence.","Evaluating whether the evidence can distinguish among competing explanations.","Judging whether the conclusion is stronger than the evidence justifies."],"C2 reasoning requires examining the framework behind the argument itself.",i+4)
 ];
 }

 let speaking=`What do you think about this ${topic.toLowerCase()} situation?`;

 if(level==="A0") speaking=`Where is ${name}? What does ${name} want to do? What time does ${name} start?`;
 if(level==="A1") speaking=`Do you like this ${topic.toLowerCase()} situation? Why or why not?`;
 if(level==="A2") speaking=`What would you do in this ${topic.toLowerCase()} situation?`;
 if(level==="B1") speaking=`What are the advantages and disadvantages of this ${topic.toLowerCase()} situation?`;
 if(level==="B2") speaking=`Do you think the benefits outweigh the difficulties? Explain your reasoning.`;
 if(level==="C1") speaking=`Discuss the issue from two different perspectives. Explain which evidence supports each interpretation, identify one important limitation, and state what additional evidence you would need before reaching a confident conclusion.`;
 if(level==="C2") speaking=`Identify the assumptions behind at least two competing interpretations. Present the strongest case for each, distinguish prediction from explanation where relevant, and explain what evidence would cause you to revise your conclusion.`;

 return{id:`${level.toLowerCase()}-auto-${i+1}`,level,topic,title:articleTitle||`${topic}: Reading ${i+1}`,paragraphs,speaking,questions};
}
Object.entries(COUNTS).forEach(([level,count])=>{for(let i=0;i<count;i++)EXTRA_READINGS.push(make(level,i));});
