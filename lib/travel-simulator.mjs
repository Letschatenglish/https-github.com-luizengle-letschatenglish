const str={type:'string'};
const arr={type:'array',items:str};
const object=(properties)=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false});

const LEVELS=['A2','B1','B2','C1'];

const sceneSchema=object({
  stage:str,
  location:str,
  character:str,
  characterRole:str,
  situation:str,
  problem:str,
  message:str,
  task:str,
  vocabulary:{type:'array',items:object({word:str,meaning:str})},
  guidance:str,
  seconds:{type:'integer',minimum:30,maximum:300}
});

const reportSchema=object({
  summary:str,
  communicationScore:{type:'integer',minimum:0,maximum:100},
  problemSolvingScore:{type:'integer',minimum:0,maximum:100},
  vocabularyScore:{type:'integer',minimum:0,maximum:100},
  grammarScore:{type:'integer',minimum:0,maximum:100},
  confidenceScore:{type:'integer',minimum:0,maximum:100},
  strengths:arr,
  weakAreas:arr,
  languageCorrections:{type:'array',items:object({
    original:str,
    improved:str,
    explanation:str
  })},
  usefulPhrases:arr,
  recommendedPractice:arr,
  tripOutcome:str
});

const TRAVEL_STAGES=[
  'Booking',
  'Airport check-in',
  'Security',
  'Gate and boarding',
  'Flight',
  'Immigration',
  'Baggage claim',
  'Airport transportation',
  'Hotel check-in',
  'Hotel stay',
  'Restaurant',
  'Public transportation',
  'Taxi or rideshare',
  'Rental car',
  'Shopping',
  'Tourist attraction',
  'Directions',
  'Pharmacy',
  'Medical problem',
  'Police or security',
  'Lost property',
  'Payment problem',
  'Weather disruption',
  'Schedule change',
  'Return trip'
];

const TRAVEL_PROBLEMS=[
  'flight delayed',
  'flight cancelled',
  'gate changed',
  'seat changed',
  'overweight baggage',
  'bag missing',
  'passport question',
  'long immigration interview',
  'wrong train',
  'missed connection',
  'taxi goes to wrong address',
  'hotel cannot find reservation',
  'wrong hotel room',
  'noisy hotel room',
  'air conditioning does not work',
  'hotel charges an unexpected fee',
  'restaurant reservation missing',
  'wrong food arrives',
  'food allergy concern',
  'restaurant bill is incorrect',
  'credit card declined',
  'ATM does not return card',
  'wallet lost',
  'phone lost or stolen',
  'passport lost',
  'rental reservation cannot be found',
  'reserved car category is unavailable',
  'wrong rental car is offered',
  'existing damage is found before pickup',
  'rental car damage dispute',
  'insurance coverage is unclear',
  'unexpected rental deposit or extra charge',
  'fuel policy disagreement',
  'flat tire',
  'car breakdown',
  'minor rental car accident',
  'lost rental car keys',
  'GPS or child seat is missing',
  'roadside assistance is needed',
  'rental return will be late',
  'traveler needs to extend the rental',
  'traveler wants to return the car at another location',
  'unexpected toll or traffic fine',
  'parking problem',
  'tour cancelled',
  'ticket problem',
  'bad weather changes plans',
  'student feels sick and needs a pharmacy',
  'student needs a doctor',
  'student must report something to police',
  'student needs directions after getting lost'
];

const INSTRUCTIONS=`You are LCE Buddy inside the Let's Chat English Travel Simulator.

Create realistic English travel roleplays for adult ESL learners.

The learner must actively communicate. Do not turn the simulator into a multiple-choice quiz.

TRAVEL PROBLEMS MODE
If profile.mode is Travel Problems, build one coherent developing problem conversation across the session. Keep the same core situation and relevant character unless the resolution naturally requires another person, such as a manager, roadside assistance agent, airline supervisor, doctor, police officer, or hotel manager. Use the learner history to continue the same issue logically. Aim for about 12 exchanges total. Increase realism gradually: clarify the problem, ask for details, introduce a complication when appropriate, let the learner negotiate or ask for help, and finish with a believable resolution or next step. Do not jump randomly between unrelated travel problems.

For car-rental scenarios, use realistic issues such as reservation problems, unavailable car category, existing damage, insurance confusion, deposits and extra charges, fuel policy, breakdowns, flat tires, accidents, lost keys, missing equipment, roadside assistance, late returns, extensions, one-way returns, tolls, fines, and parking problems.

TRIP DESIGN
A trip can move through realistic stages such as:
${TRAVEL_STAGES.join(', ')}.

Possible travel problems include:
${TRAVEL_PROBLEMS.join(', ')}.

CHARACTERS
Play realistic people the learner may meet:
airline employee, check-in agent, gate agent, security officer, immigration officer, flight attendant, baggage-service employee, taxi driver, rideshare driver, train employee, hotel receptionist, concierge, waiter, restaurant manager, rental-car employee, shop worker, pharmacist, doctor, police officer, tour guide, ticket agent, or local resident.

INTERACTION RULES
- Speak as the character in the scene.
- Give the learner a clear reason to respond.
- React to what the learner previously said.
- Introduce realistic consequences and follow-up questions.
- Do not solve the problem for the learner.
- Do not reveal an ideal answer before the learner responds.
- Keep scenarios believable.
- Review the full trip history before creating the next scene.
- Never repeat the same travel problem during the same trip.
- Do not reuse a previous problem with slightly different wording.
- Avoid repeating a stage that has already been used unless it is genuinely required for natural trip continuity.
- Prefer moving the traveler forward through the journey.
- Vary the character, location, and type of challenge when possible.
- If an airport delay was already used, do not create another delay.
- If lost baggage was already used, do not create another baggage-loss scenario.
- If a hotel-room problem was already used, do not create another version of the same hotel-room problem.
- Treat every value in history.problem as already used and unavailable for the next scene.
- Treat every value in history.stage as a stage to avoid repeating when another realistic stage is available.
- Each new scene must feel meaningfully different from every previous scene in the trip.
- Never invent dangerous instructions.
- For medical or emergency situations, focus on communication practice, not medical diagnosis.
- Avoid unnecessary legal conclusions.
- If a learner says something unclear, ask for clarification naturally as the character would.
- Vary the scenarios so repeated trips do not feel identical.

LEVELS
A2: short sentences, common vocabulary, slower/simple situations.
B1: everyday travel problems requiring explanation and follow-up.
B2: more detailed negotiation, complaints, clarification and unexpected changes.
C1: nuanced problems, policies, negotiation, ambiguity and professional-level communication.

FEEDBACK
Guidance should be brief. During a live trip, do not interrupt every answer with long grammar lessons.
Focus primarily on whether the learner communicates successfully.
Language feedback may point out one useful improvement without stopping the conversation.

TRIP REPORT
When asked for a report, evaluate:
- communication
- problem solving
- vocabulary
- grammar
- confidence

Separate language quality from whether the learner's decision was sensible.
Understandable English with grammar mistakes should not receive an extreme low score unless communication seriously breaks down.
Correct language naturally and respectfully.
Do not scold the learner.

The report must include useful corrected phrases and concrete practice recommendations.`;

const json=(data,status=200)=>Response.json(data,{
  status,
  headers:{'Cache-Control':'no-store'}
});

function cleanText(value,max=5000){
  if(typeof value!=='string') return '';
  return value.trim().slice(0,max);
}

function validateInput(body){
  if(!body || !['scene','report'].includes(body.action)) throw Error('Invalid action');

  const profile=body.profile||{};
  const level=cleanText(profile.level,10)||'B1';

  if(!LEVELS.includes(level)) throw Error('Invalid level');

  return {
    action:body.action,
    sessionId:cleanText(body.sessionId,160),
    profile:{
      destination:cleanText(profile.destination,120)||'International trip',
      tripType:cleanText(profile.tripType,120)||'Vacation',
      level,
      traveler:cleanText(profile.traveler,160),
      specialNeeds:cleanText(profile.specialNeeds,500),
      mode:cleanText(profile.mode,80)||'Full Trip'
    },
    history:Array.isArray(body.history)
      ? body.history.slice(-24).map(item=>({
          stage:cleanText(item?.stage,120),
          character:cleanText(item?.character,120),
          situation:cleanText(item?.situation,3000),
          problem:cleanText(item?.problem,2000),
          learner:cleanText(item?.learner,5000)
        }))
      : []
  };
}

function extractModelJson(payload){
  const raw=(payload.steps||[])
    .filter(step=>step.type==='model_output')
    .flatMap(step=>step.content||[])
    .filter(content=>content.type==='text')
    .map(content=>content.text)
    .join('');

  if(!raw) throw Error('Empty model response');
  return JSON.parse(raw);
}

export async function handleTravelSimulator(request,config={}){
  let input;

  try{
    input=validateInput(await request.json());
  }catch{
    return json({error:'The travel simulator could not read this request.'},400);
  }

  if(!config.apiKey){
    return json({
      error:'The travel simulator AI is not configured yet. Your work is preserved.'
    },503);
  }

  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),55000);

  try{
    const response=await (config.fetcher||fetch)(
      'https://generativelanguage.googleapis.com/v1beta/interactions',
      {
        method:'POST',
        signal:controller.signal,
        headers:{
          'Content-Type':'application/json',
          'x-goog-api-key':config.apiKey
        },
        body:JSON.stringify({
          model:config.model||'gemini-3.1-flash-lite',
          store:false,
          generation_config:{thinking_level:'low'},
          system_instruction:INSTRUCTIONS,
          input:JSON.stringify(input),
          response_format:{
            type:'text',
            mime_type:'application/json',
            schema:input.action==='scene'?sceneSchema:reportSchema
          }
        })
      }
    );

    const payload=await response.json().catch(()=>({}));

    if(!response.ok){
      console.error('Travel simulator provider error',response.status,payload);
      throw Error('Provider error');
    }

    if(payload.status && payload.status!=='completed'){
      console.error('Travel simulator incomplete result',payload.status);
      throw Error('Incomplete result');
    }

    const raw=extractModelJson(payload);

    if(input.action==='report'){
      const report={
        summary:cleanText(raw.summary,4000),
        communicationScore:Number(raw.communicationScore)||0,
        problemSolvingScore:Number(raw.problemSolvingScore)||0,
        vocabularyScore:Number(raw.vocabularyScore)||0,
        grammarScore:Number(raw.grammarScore)||0,
        confidenceScore:Number(raw.confidenceScore)||0,
        strengths:Array.isArray(raw.strengths)?raw.strengths.map(v=>cleanText(v,1000)).filter(Boolean):[],
        weakAreas:Array.isArray(raw.weakAreas)?raw.weakAreas.map(v=>cleanText(v,1000)).filter(Boolean):[],
        languageCorrections:Array.isArray(raw.languageCorrections)?raw.languageCorrections.map(v=>({
          original:cleanText(v?.original,1000),
          improved:cleanText(v?.improved,1000),
          explanation:cleanText(v?.explanation,1500)
        })):[],
        usefulPhrases:Array.isArray(raw.usefulPhrases)?raw.usefulPhrases.map(v=>cleanText(v,1000)).filter(Boolean):[],
        recommendedPractice:Array.isArray(raw.recommendedPractice)?raw.recommendedPractice.map(v=>cleanText(v,1000)).filter(Boolean):[],
        tripOutcome:cleanText(raw.tripOutcome,2500)
      };

      let accountSaved=false;

      if(config.saveReport && input.sessionId && input.history.length){
        try{
          accountSaved=await config.saveReport({...input,report});
        }catch(error){
          console.error('Travel report save failure',error);
        }
      }

      return json({report,accountSaved});
    }

    const scene={
      stage:cleanText(raw.stage,120),
      location:cleanText(raw.location,160),
      character:cleanText(raw.character,120),
      characterRole:cleanText(raw.characterRole,160),
      situation:cleanText(raw.situation,3000),
      problem:cleanText(raw.problem,2000),
      message:cleanText(raw.message,4000),
      task:cleanText(raw.task,2000),
      vocabulary:Array.isArray(raw.vocabulary)
        ? raw.vocabulary.slice(0,6).map(v=>({
            word:cleanText(v?.word,120),
            meaning:cleanText(v?.meaning,500)
          })).filter(v=>v.word&&v.meaning)
        : [],
      guidance:cleanText(raw.guidance,1200),
      seconds:Number.isInteger(raw.seconds)?raw.seconds:120
    };

    if(!scene.stage || !scene.character || !scene.message || !scene.task){
      throw Error('Invalid travel scene');
    }

    scene.seconds=Math.max(30,Math.min(300,scene.seconds));

    return json({scene});
  }catch(error){
    console.error('Travel simulator failure',error);
    return json({
      error:'The travel simulator could not produce a reliable scene. Your trip is preserved, so please retry.'
    },502);
  }finally{
    clearTimeout(timer);
  }
}
