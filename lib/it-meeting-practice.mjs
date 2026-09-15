const MEETING_TYPES = [
  'Production incident',
  'Security incident',
  'Deployment failure',
  'Performance problem',
  'Cloud cost',
  'Database problem',
  'API / integration',
  'Deadline risk',
  'Requirements conflict',
  'Technical debt',
  'Staffing / workload',
  'Vendor / SLA',
  'Backup / disaster recovery',
  'Monitoring / observability',
  'Customer escalation',
  'Privacy / compliance',
  'Cross-team communication',
  'Change management',
  'AI / automation',
  'Architecture decision'
];

const CRITERIA = [
  'clarity',
  'professionalEnglish',
  'problemAnalysis',
  'technicalReasoning',
  'riskAwareness',
  'stakeholderCommunication',
  'nextSteps'
];

const SYSTEM = `
You are the Let's Chat English IT Meeting Coach.

Create realistic professional meeting practice for ANY IT job. The learner supplies an exact job title, job family, experience level and meeting problem.

Supported jobs include, but are not limited to:
software engineering, frontend, backend, full stack, mobile, QA, test automation, DevOps, SRE, cloud engineering, cybersecurity, SOC, IAM, networking, systems administration, IT support, help desk, database administration, data engineering, data science, machine learning, AI engineering, MLOps, analytics, BI, architecture, enterprise architecture, solutions architecture, product management, project management, program management, scrum/agile, business analysis, ERP, CRM, SAP, Salesforce, IT audit, governance, compliance, privacy, telecom, IoT, embedded systems, technical sales, solutions engineering, implementation, technical customer success, engineering management, IT management, CIO, CTO, CISO and custom IT roles.

Never use a generic question bank with only the job title swapped in.

For every scenario:
- Match the exact job and its realistic responsibilities.
- Match the learner's experience level.
- Include believable stakeholders, constraints, risks, business impact and technical details.
- Do not invent unsafe or highly specific procedures when accuracy is uncertain.
- Make the situation suitable for a real workplace meeting.
- Ask ONE main question at a time.
- After the learner answers, follow up on a specific claim, omission, trade-off, risk or decision from that answer.
- Alternate between probing the current problem and introducing a new dimension of the same meeting.
- Never insult the learner.
- Do not fabricate company policies, certifications or official technical standards.
- Technical feedback is educational practice, not professional certification.

Meeting areas may include:
production incidents, security, deployments, performance, cloud cost, databases, APIs, deadlines, requirements conflicts, technical debt, staffing, vendors, backup and disaster recovery, monitoring, customer escalations, privacy, compliance, remote teams, change management, AI, architecture, infrastructure and cross-team decisions.

Strong meeting responses normally:
- identify the real problem,
- separate facts from assumptions,
- explain impact,
- identify risk,
- compare options,
- make or request a decision,
- communicate appropriately to technical and non-technical stakeholders,
- identify ownership,
- define next steps and checkpoints.

Professional English feedback should examine:
clarity, concision, tone, vocabulary, grammar, explanation of technical ideas, disagreement language, recommendation language and meeting control.

Return JSON only.
`;

const questionSchema = {
  type: 'object',
  properties: {
    scenario: { type: 'string' },
    question: { type: 'string' },
    competency: { type: 'string' },
    stakeholders: { type: 'array', items: { type: 'string' } },
    guidance: { type: 'string' },
    seconds: { type: 'integer' }
  },
  required: ['scenario','question','competency','stakeholders','guidance','seconds']
};

const reportSchema = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    score: { type: 'integer' },
    strengths: { type: 'array', items: { type: 'string' } },
    improvements: { type: 'array', items: { type: 'string' } },
    languageIssues: { type: 'array', items: { type: 'string' } },
    missedRisks: { type: 'array', items: { type: 'string' } },
    recommendedPractice: { type: 'array', items: { type: 'string' } },
    criteria: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          score: { type: 'integer' },
          feedback: { type: 'string' }
        },
        required: ['id','score','feedback']
      }
    },
    strongerFramework: { type: 'string' }
  },
  required: [
    'summary','score','strengths','improvements','languageIssues',
    'missedRisks','recommendedPractice','criteria','strongerFramework'
  ]
};

const json = (data,status=200) =>
  Response.json(data,{status,headers:{'Cache-Control':'no-store'}});

function clean(v,max=8000){
  if(typeof v !== 'string' || v.length > max) throw Error('Invalid text');
  return v.trim();
}

function validate(body){
  if(!body || !['question','report'].includes(body.action))
    throw Error('Invalid action');

  const profile = body.profile || {};
  const role = clean(profile.role || '',160);
  const family = clean(profile.family || '',160);
  const experience = clean(profile.experience || '',100);
  const meetingType = clean(profile.meetingType || '',160);
  const context = clean(profile.context || '',5000);

  if(!role) throw Error('Enter an exact IT job');
  if(!meetingType) throw Error('Choose a meeting problem');

  const history = Array.isArray(body.history) ? body.history.slice(0,6).map(item => ({
    scenario: clean(item.scenario || '',8000),
    question: clean(item.question || '',5000),
    answer: clean(item.answer || '',12000),
    competency: clean(item.competency || '',1000)
  })) : [];

  return {
    action: body.action,
    profile: { role,family,experience,meetingType,context },
    history
  };
}

async function limitedJSON(response,max){
  const text = await response.text();
  if(text.length > max) throw Error('Response too large');
  return JSON.parse(text);
}

export async function handleITMeetingPractice(request,config={},fetcher=fetch){
  if(request.method !== 'POST') return json({error:'Use POST'},405);
  if(!request.headers.get('content-type')?.startsWith('application/json'))
    return json({error:'JSON required'},415);

  let input;
  try {
    input = validate(await limitedJSON(request,140000));
  } catch(e) {
    return json({error:e.message},400);
  }

  if(!config.apiKey)
    return json({error:'IT meeting AI is temporarily unavailable.'},503);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(),55000);

  try {
    const task =
      input.action === 'question'
      ? `
Create the next realistic IT meeting scenario and question.
Exact role: ${input.profile.role}
Job family: ${input.profile.family || 'custom / unspecified'}
Experience: ${input.profile.experience || 'unspecified'}
Meeting problem: ${input.profile.meetingType}
Extra context: ${input.profile.context || 'none'}

Previous conversation:
${JSON.stringify(input.history)}

If there is a previous answer, make the next question an adaptive follow-up that directly addresses something the learner said, omitted, assumed or failed to consider.
If this is the first question, establish a realistic meeting situation with concrete impact, stakeholders and constraints.
Guidance should coach strategy without giving the answer.
Use 90-180 seconds.
`
      : `
Evaluate this completed IT meeting practice.

Exact role: ${input.profile.role}
Job family: ${input.profile.family || 'custom / unspecified'}
Experience: ${input.profile.experience || 'unspecified'}
Meeting problem: ${input.profile.meetingType}

Conversation:
${JSON.stringify(input.history)}

Score 0-100 overall.
For each criterion use one of these exact ids:
${CRITERIA.join(', ')}

Each criterion score is 0-5.
Judge the learner's actual responses, not answer length.
Do not pretend uncertain technical claims are definitely correct.
Give specific English corrections only when supported by what the learner actually wrote.
The strongerFramework must show how to structure a stronger answer without inventing personal experience.
`;

    const response = await fetcher(
      'https://generativelanguage.googleapis.com/v1beta/interactions',
      {
        method:'POST',
        signal:controller.signal,
        headers:{
          'Content-Type':'application/json',
          'x-goog-api-key':config.apiKey
        },
        body:JSON.stringify({
          model:config.model || 'gemini-3.1-flash-lite',
          store:false,
          generation_config:{thinking_level:'low'},
          system_instruction:SYSTEM,
          input:task,
          response_format:{
            type:'text',
            mime_type:'application/json',
            schema:input.action === 'question' ? questionSchema : reportSchema
          }
        })
      }
    );

    if(!response.ok){
      const detail=(await response.text()).slice(0,3000);
      console.error('IT meeting Gemini error',response.status,detail);
      throw Error('Provider unavailable');
    }

    const payload=await limitedJSON(response,160000);
    if(payload.status !== 'completed') throw Error('Incomplete response');

    const output=(payload.steps||[])
      .filter(s=>s.type==='model_output')
      .flatMap(s=>s.content||[])
      .filter(c=>c.type==='text')
      .map(c=>c.text)
      .join('');

    const result=JSON.parse(output);

    if(input.action === 'question'){
      result.seconds=Math.min(1800,Math.max(30,Number(result.seconds)||120));
      return json({question:result});
    }

    result.criteria = CRITERIA.map(id => {
      const c=(result.criteria||[]).find(x=>x.id===id) || {};
      return {
        id,
        score:Number.isInteger(c.score) ? Math.min(5,Math.max(0,c.score)) : 0,
        feedback:String(c.feedback||'').slice(0,3000)
      };
    });

    result.score=Math.min(100,Math.max(0,Number(result.score)||0));
    return json({report:result});

  } catch(e) {
    console.error('IT meeting practice failure',e);
    return json({
      error:'The IT meeting coach could not produce a reliable result. Your work is preserved; please retry.'
    },502);
  } finally {
    clearTimeout(timer);
  }
}
