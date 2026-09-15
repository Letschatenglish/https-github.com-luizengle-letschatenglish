(function(){
"use strict";

const scenarios=[
  ["study habits",["you study consistently","you studied consistently","you had studied consistently"],[
    ["understand the lessons better","understood the lessons better"],
    ["remember new vocabulary longer","remembered new vocabulary longer"],
    ["make fewer grammar mistakes","made fewer grammar mistakes"],
    ["feel more confident in class","felt more confident in class"],
    ["progress more steadily","progressed more steadily"]]],
  ["leaving early",["you leave home early","you left home early","you had left home early"],[
    ["avoid the heaviest traffic","avoided the heaviest traffic"],
    ["arrive before the meeting starts","arrived before the meeting started"],
    ["have time for breakfast","had time for breakfast"],
    ["find a better parking space","found a better parking space"],
    ["feel less rushed","felt less rushed"]]],
  ["saving money",["you save money every month","you saved money every month","you had saved money every month"],[
    ["build an emergency fund","built an emergency fund"],
    ["reach your goal sooner","reached your goal sooner"],
    ["worry less about surprises","worried less about surprises"],
    ["have more choices later","had more choices later"],
    ["develop a useful habit","developed a useful habit"]]],
  ["asking questions",["you ask questions in class","you asked questions in class","you had asked questions in class"],[
    ["clarify difficult ideas","clarified difficult ideas"],
    ["learn from the explanation","learned from the explanation"],
    ["notice important details","noticed important details"],
    ["help other students too","helped other students too"],
    ["participate more actively","participated more actively"]]],
  ["pronunciation practice",["you practice pronunciation aloud","you practiced pronunciation aloud","you had practiced pronunciation aloud"],[
    ["speak more clearly","spoken more clearly"],
    ["notice difficult sounds","noticed difficult sounds"],
    ["build speaking confidence","built speaking confidence"],
    ["remember useful phrases","remembered useful phrases"],
    ["sound more natural","sounded more natural"]]],
  ["checking the weather",["you check the weather forecast","you checked the weather forecast","you had checked the weather forecast"],[
    ["choose suitable clothes","chosen suitable clothes"],
    ["plan the trip more easily","planned the trip more easily"],
    ["remember to take an umbrella","remembered to take an umbrella"],
    ["avoid an unpleasant surprise","avoided an unpleasant surprise"],
    ["prepare for the temperature","prepared for the temperature"]]],
  ["charging a phone",["you charge your phone overnight","you charged your phone overnight","you had charged your phone overnight"],[
    ["have enough battery in the morning","had enough battery in the morning"],
    ["stay reachable during the day","stayed reachable during the day"],
    ["use the map on your trip","used the map on your trip"],
    ["avoid searching for a charger","avoided searching for a charger"],
    ["start the day prepared","started the day prepared"]]],
  ["following a recipe",["you follow the recipe carefully","you followed the recipe carefully","you had followed the recipe carefully"],[
    ["use the right amount of each ingredient","used the right amount of each ingredient"],
    ["get a more consistent result","got a more consistent result"],
    ["avoid missing an important step","avoided missing an important step"],
    ["finish the dish successfully","finished the dish successfully"],
    ["learn the cooking method","learned the cooking method"]]],
  ["drinking water",["you drink enough water","you drank enough water","you had drunk enough water"],[
    ["stay better hydrated","stayed better hydrated"],
    ["concentrate more easily","concentrated more easily"],
    ["feel more energetic","felt more energetic"],
    ["recover better after exercise","recovered better after exercise"],
    ["avoid feeling thirsty","avoided feeling thirsty"]]],
  ["backing up files",["you back up your files regularly","you backed up your files regularly","you had backed up your files regularly"],[
    ["protect your important work","protected your important work"],
    ["recover documents after a problem","recovered documents after a problem"],
    ["worry less about device failure","worried less about device failure"],
    ["keep an extra copy available","kept an extra copy available"],
    ["avoid losing recent changes","avoided losing recent changes"]]],
  ["wearing sunscreen",["you wear sunscreen outdoors","you wore sunscreen outdoors","you had worn sunscreen outdoors"],[
    ["protect your skin from the sun","protected your skin from the sun"],
    ["reduce the chance of sunburn","reduced the chance of sunburn"],
    ["spend time outside more comfortably","spent time outside more comfortably"],
    ["remember an important health habit","remembered an important health habit"],
    ["prepare better for a sunny day","prepared better for a sunny day"]]],
  ["reviewing notes",["you review your notes after class","you reviewed your notes after class","you had reviewed your notes after class"],[
    ["remember the main points","remembered the main points"],
    ["identify what needs more practice","identified what needed more practice"],
    ["prepare more efficiently for tests","prepared more efficiently for tests"],
    ["connect new and old ideas","connected new and old ideas"],
    ["ask better questions next time","asked better questions next time"]]],
  ["planning a schedule",["you plan your schedule in advance","you planned your schedule in advance","you had planned your schedule in advance"],[
    ["use your time more effectively","used your time more effectively"],
    ["remember important appointments","remembered important appointments"],
    ["balance work and rest","balanced work and rest"],
    ["finish urgent tasks first","finished urgent tasks first"],
    ["feel more organized","felt more organized"]]],
  ["reading instructions",["you read the instructions first","you read the instructions first","you had read the instructions first"],[
    ["understand what to do","understood what to do"],
    ["avoid a preventable mistake","avoided a preventable mistake"],
    ["complete the task correctly","completed the task correctly"],
    ["choose the right tools","chosen the right tools"],
    ["save time later","saved time later"]]],
  ["listening carefully",["you listen carefully","you listened carefully","you had listened carefully"],[
    ["understand the speaker more accurately","understood the speaker more accurately"],
    ["notice key details","noticed key details"],
    ["respond more appropriately","responded more appropriately"],
    ["ask a relevant follow-up question","asked a relevant follow-up question"],
    ["avoid a misunderstanding","avoided a misunderstanding"]]]
];

const types={
  zero:{label:"zero conditional",meaning:"a general truth, routine, or automatic result",ifIndex:0,resultIndex:0,formula:"if + present simple, present simple"},
  first:{label:"first conditional",meaning:"a real future possibility and its likely result",ifIndex:0,resultIndex:1,formula:"if + present simple, will + base verb"},
  second:{label:"second conditional",meaning:"an imaginary or unlikely present or future situation",ifIndex:1,resultIndex:2,formula:"if + past simple, would + base verb"},
  third:{label:"third conditional",meaning:"an unreal past situation and its imagined past result",ifIndex:2,resultIndex:3,formula:"if + past perfect, would have + past participle"}
};

const promptStyles=[
  "Choose the sentence that correctly shows",
  "Mini-dialogue challenge: choose the reply that correctly shows",
  "Error correction: choose the correct version for",
  "Sentence-building challenge: select the correctly formed example of",
  "Cumulative grammar check: which sentence correctly expresses"
];

function resultText(result,index){
  if(index===0)return `you ${result[0]}`;
  if(index===1)return `you will ${result[0]}`;
  if(index===2)return `you would ${result[0]}`;
  return `you would have ${result[1]}`;
}

function sentence(condition,result,ifIndex,resultIndex){
  return `If ${condition[ifIndex]}, ${resultText(result,resultIndex)}.`;
}

const bank=[];
Object.entries(types).forEach(([type,details])=>{
  let localIndex=0;
  scenarios.forEach(([topic,condition,results],scenarioIndex)=>{
    results.forEach((result,variantIndex)=>{
      const correct=sentence(condition,result,details.ifIndex,details.resultIndex);
      const alternatives=[
        correct,
        sentence(condition,result,details.ifIndex,(details.resultIndex+1)%4),
        sentence(condition,result,(details.ifIndex+1)%3,details.resultIndex),
        sentence(condition,result,(details.ifIndex+2)%3,(details.resultIndex+3)%4)
      ];
      const correctIndex=(scenarioIndex+variantIndex)%4;
      const choices=[];
      alternatives.forEach((value,index)=>{choices[(index+correctIndex)%4]=value;});
      bank.push({
        id:`${type}-${String(localIndex+1).padStart(2,"0")}`,
        type,
        localIndex,
        q:[
          `${promptStyles[variantIndex]} ${details.meaning} (${topic}).`,
          choices,
          correctIndex,
          `${details.label[0].toUpperCase()+details.label.slice(1)} uses ${details.formula}.`
        ]
      });
      localIndex++;
    });
  });
});

window.LCEConditionalBank300=bank;
})();
