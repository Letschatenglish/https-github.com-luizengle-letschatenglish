(() => {
"use strict";

const areas = [
  {
    id:"loss-prevention",
    label:"Loss Prevention & Asset Protection",
    role:"Loss Prevention Specialist",
    asset:"company property and inventory",
    record:"loss-prevention report",
    stakeholder:"operations manager",
    evidence:"inventory records, transaction history and physical verification",
    risk:"unexplained company loss",
    control:"asset-protection procedures",
    vocab:["loss prevention","asset protection","shrink","loss exposure","incident","control","risk","inventory","discrepancy","prevention"]
  },
  {
    id:"inventory-theft",
    label:"Inventory Theft & Property Loss",
    role:"Asset Protection Investigator",
    asset:"inventory and company equipment",
    record:"inventory discrepancy report",
    stakeholder:"inventory manager",
    evidence:"stock counts, asset records, movement logs and receiving documents",
    risk:"missing or stolen property",
    control:"inventory-control procedures",
    vocab:["inventory discrepancy","missing property","asset register","stock count","variance","custody","transfer","shortage","verification","physical count"]
  },
  {
    id:"internal-misconduct",
    label:"Employee Theft & Internal Misconduct",
    role:"Corporate Investigator",
    asset:"company assets and employee transactions",
    record:"internal investigation file",
    stakeholder:"HR manager",
    evidence:"authorized records, policy documentation, transaction history and witness information",
    risk:"employee misconduct or internal theft",
    control:"employee-access and authorization controls",
    vocab:["misconduct","internal theft","policy violation","unauthorized","allegation","evidence","employee access","investigation","conflict of interest","company property"]
  },
  {
    id:"fraud",
    label:"Fraud & False Records",
    role:"Fraud Investigator",
    asset:"financial records and company funds",
    record:"fraud review file",
    stakeholder:"finance manager",
    evidence:"invoices, approvals, expense records, system logs and supporting documents",
    risk:"fraudulent or falsified transactions",
    control:"financial approval controls",
    vocab:["fraud","false record","falsification","invoice","expense claim","supporting document","approval","duplicate transaction","irregularity","financial loss"]
  },
  {
    id:"cash-loss",
    label:"Cash & Financial Loss",
    role:"Loss Prevention Analyst",
    asset:"cash and payment transactions",
    record:"cash discrepancy report",
    stakeholder:"store or branch manager",
    evidence:"cash counts, register reports, deposit records and transaction logs",
    risk:"cash shortage or unauthorized financial loss",
    control:"cash-handling procedures",
    vocab:["cash shortage","cash count","register","deposit","reconciliation","transaction log","overage","shortage","till","cash handling"]
  },
  {
    id:"cargo",
    label:"Warehouse, Logistics & Cargo Crime",
    role:"Supply Chain Security Investigator",
    asset:"warehouse inventory and cargo",
    record:"cargo-loss investigation file",
    stakeholder:"logistics manager",
    evidence:"shipping records, seal numbers, scan history, receiving records and access logs",
    risk:"cargo theft or unexplained shipment loss",
    control:"warehouse and transport-security procedures",
    vocab:["cargo theft","shipment","seal","warehouse","receiving","dispatch","chain of custody","shortage","delivery record","access log"]
  },
  {
    id:"cyber-information",
    label:"Cyber & Information Loss",
    role:"Corporate Security Investigator",
    asset:"company information and system access",
    record:"information-security incident file",
    stakeholder:"IT security manager",
    evidence:"authorized access logs, system alerts, device records and account history",
    risk:"unauthorized access or information loss",
    control:"information-security and access-control procedures",
    vocab:["unauthorized access","credentials","access log","data loss","security alert","account activity","system access","information security","incident","digital evidence"]
  },
  {
    id:"physical-security",
    label:"CCTV, Access Control & Physical Security",
    role:"Physical Security Investigator",
    asset:"restricted areas and physical facilities",
    record:"security review report",
    stakeholder:"security manager",
    evidence:"CCTV footage, badge logs, alarm records and authorized visitor information",
    risk:"unauthorized physical access",
    control:"physical-access controls",
    vocab:["CCTV","surveillance footage","access control","badge log","restricted area","alarm","entry record","physical security","visitor log","camera footage"]
  },
  {
    id:"incident-response",
    label:"Incident Response & Scene Preservation",
    role:"Corporate Incident Investigator",
    asset:"incident location and available evidence",
    record:"initial incident report",
    stakeholder:"security supervisor",
    evidence:"observations, photographs where authorized, witness details and preserved records",
    risk:"loss, contamination or misunderstanding of evidence",
    control:"incident-response and evidence-preservation procedures",
    vocab:["incident response","scene preservation","evidence","observation","contamination","photograph","witness","timeline","preserve","document"]
  },
  {
    id:"evidence",
    label:"Corporate Investigations & Evidence",
    role:"Corporate Investigations Specialist",
    asset:"documents, records and investigative evidence",
    record:"investigation evidence log",
    stakeholder:"investigations manager",
    evidence:"documents, authorized digital records, interviews and evidence logs",
    risk:"an unsupported or unreliable investigation conclusion",
    control:"evidence-handling and documentation procedures",
    vocab:["evidence","evidence log","chain of custody","source","corroborate","verify","timeline","document","finding","investigation file"]
  },
  {
    id:"interviews",
    label:"Investigative Interviews",
    role:"Corporate Investigator",
    asset:"witness and employee information",
    record:"interview notes",
    stakeholder:"investigations manager",
    evidence:"firsthand statements, records and independently verified information",
    risk:"biased, incomplete or unreliable interview information",
    control:"neutral investigative interviewing procedures",
    vocab:["investigative interview","witness","statement","open-ended question","clarify","follow-up question","fact","assumption","inconsistency","interview notes"]
  },
  {
    id:"reporting",
    label:"Investigation Reports & Escalation",
    role:"Senior Corporate Investigator",
    asset:"investigation findings and recommendations",
    record:"final investigation report",
    stakeholder:"senior management",
    evidence:"verified facts, documented evidence, unresolved questions and approved records",
    risk:"incorrect conclusions or inappropriate escalation",
    control:"investigation-reporting and escalation procedures",
    vocab:["finding","conclusion","allegation","verified fact","unresolved","recommendation","escalation","investigation summary","management report","law enforcement referral"]
  }
];

const frameworks = [
  {
    type:"observe",
    title:"Initial Discrepancy",
    situation:a=>`During a routine review of ${a.asset}, you identify a discrepancy that has not yet been explained.`,
    question:a=>`As the ${a.role}, what facts would you document before forming a conclusion?`,
    counter:a=>`${a.stakeholder} says the cause is obvious and asks you to name the responsible person immediately.`,
    challenge:"Explain why observations and verified facts should be separated from assumptions."
  },
  {
    type:"observe",
    title:"Conflicting Records",
    situation:a=>`Two authorized records concerning ${a.asset} contain different information about the same event.`,
    question:a=>"What would you compare before deciding which record is more reliable?",
    counter:a=>`${a.stakeholder} says the newer record should automatically be accepted as correct.`,
    challenge:"Explain how you would verify the records without assuming that either one is accurate."
  },
  {
    type:"observe",
    title:"Suspicious Pattern",
    situation:a=>`You notice a repeated pattern involving ${a.asset}, but no single event proves wrongdoing.`,
    question:a=>"How would you describe the pattern objectively in an investigation note?",
    counter:a=>`${a.stakeholder} says repeated suspicious activity is enough to prove intent.`,
    challenge:"Explain the difference between a pattern that deserves investigation and proof of misconduct."
  },
  {
    type:"observe",
    title:"Incomplete Information",
    situation:a=>`An incident involving ${a.asset} is reported, but several important facts are still unknown.`,
    question:a=>"What should be documented as known, unknown and still requiring verification?",
    counter:a=>`${a.stakeholder} wants the report completed with the most likely explanation.`,
    challenge:"Explain why unknown information should not be replaced with assumptions."
  },
  {
    type:"observe",
    title:"Witness Observation",
    situation:a=>`A witness reports unusual activity involving ${a.asset}, but the witness did not see the entire event.`,
    question:a=>"How would you document the witness information accurately?",
    counter:a=>`${a.stakeholder} says the witness seems trustworthy, so the statement can be treated as fact.`,
    challenge:"Explain how a credible witness statement should still be distinguished from independently verified evidence."
  },

  {
    type:"investigate",
    title:"Missing Supporting Evidence",
    situation:a=>`A possible incident involving ${a.asset} has been reported, but key ${a.evidence} is incomplete.`,
    question:a=>"What evidence would you seek first and why?",
    counter:a=>`${a.stakeholder} says there is already enough information to close the case.`,
    challenge:"Explain what additional verification could strengthen or change the investigation conclusion."
  },
  {
    type:"investigate",
    title:"Timeline Reconstruction",
    situation:a=>`Several records concerning ${a.asset} show activity at different times during the same incident.`,
    question:a=>"How would you build a reliable timeline?",
    counter:a=>`${a.stakeholder} suggests arranging the events according to what probably happened.`,
    challenge:"Explain why the timeline should be based on documented timestamps and verified information."
  },
  {
    type:"investigate",
    title:"Possible Control Bypass",
    situation:a=>`A transaction or event appears to have bypassed normal ${a.control}.`,
    question:a=>"What would you verify before deciding that a control was intentionally bypassed?",
    counter:a=>`${a.stakeholder} says bypassing the control automatically proves misconduct.`,
    challenge:"Explain how you would distinguish a process failure, authorized exception and intentional misconduct."
  },
  {
    type:"investigate",
    title:"Multiple Possible Explanations",
    situation:a=>`The available evidence concerning ${a.asset} supports more than one possible explanation.`,
    question:a=>"How would you investigate competing explanations?",
    counter:a=>`${a.stakeholder} wants you to focus only on the explanation that involves employee wrongdoing.`,
    challenge:"Explain why alternative explanations should be tested before reaching a conclusion."
  },
  {
    type:"investigate",
    title:"Evidence From Different Sources",
    situation:a=>`You have records, witness information and other evidence concerning ${a.asset}, but they do not fully agree.`,
    question:a=>"How would you compare and corroborate the different sources?",
    counter:a=>`${a.stakeholder} says the most detailed source should be accepted as correct.`,
    challenge:"Explain why detail alone does not establish reliability."
  },

  {
    type:"analyze",
    title:"Evidence Strength",
    situation:a=>`The investigation contains several facts related to ${a.asset}, but some are direct evidence and others are indirect indicators.`,
    question:a=>"How would you explain which evidence is strongest and which requires caution?",
    counter:a=>`${a.stakeholder} says all evidence should be treated equally.`,
    challenge:"Explain how source, reliability, relevance and corroboration affect evidentiary weight."
  },
  {
    type:"analyze",
    title:"Fact or Assumption",
    situation:a=>`A draft ${a.record} mixes verified observations with statements about what someone probably intended.`,
    question:a=>"How would you revise the report?",
    counter:a=>`${a.stakeholder} says intent is obvious from the circumstances.`,
    challenge:"Separate facts, reasonable investigative questions and unsupported assumptions."
  },
  {
    type:"analyze",
    title:"Correlation Is Not Proof",
    situation:a=>`A person appears in records near the time of an unexplained loss involving ${a.asset}.`,
    question:a=>"What does this information establish, and what does it not establish?",
    counter:a=>`${a.stakeholder} says being present at the relevant time proves responsibility.`,
    challenge:"Explain what additional evidence would be needed before attributing responsibility."
  },
  {
    type:"analyze",
    title:"Loss Amount Review",
    situation:a=>`A preliminary report estimates a company loss of $18,750, but only $12,400 has been directly verified so far.`,
    question:a=>"How should the verified amount and estimated amount be reported?",
    counter:a=>`${a.stakeholder} wants the larger number used because more losses may be discovered later.`,
    challenge:"Explain how to report confirmed loss separately from estimates or potential exposure."
  },
  {
    type:"analyze",
    title:"Percentage of Verified Loss",
    situation:a=>`A case includes $25,000 of suspected loss, but $15,000 has been independently verified through records.`,
    question:a=>"What percentage of the suspected amount has been verified, and how would you communicate that?",
    counter:a=>`${a.stakeholder} says the entire $25,000 should be described as confirmed loss.`,
    challenge:"Calculate the verified percentage and explain why suspected and confirmed amounts should remain separate.",
    technicalAnswer:{expected:60,tolerance:0.1,unit:"percent"}
  },

  {
    type:"calculate",
    title:"Inventory Shortage",
    situation:a=>`Records show 240 units of ${a.asset}, but the verified physical count is 227 units.`,
    question:a=>"What is the shortage, and what should be investigated before calling it theft?",
    counter:a=>`${a.stakeholder} says the missing units prove that an employee stole them.`,
    challenge:"Calculate the shortage and list possible explanations that should be tested.",
    technicalAnswer:{expected:13,tolerance:0,unit:"units"}
  },
  {
    type:"calculate",
    title:"Cash or Asset Difference",
    situation:a=>`The expected value is $8,460, but the verified value present is $8,210.`,
    question:a=>"What is the difference, and how would you document it?",
    counter:a=>`${a.stakeholder} says the shortage amount alone identifies who is responsible.`,
    challenge:"Calculate the difference and explain why responsibility requires separate evidence.",
    technicalAnswer:{expected:250,tolerance:0,unit:"USD"}
  },
  {
    type:"calculate",
    title:"Repeated Loss Total",
    situation:a=>`Three verified losses involving ${a.asset} are valued at $1,250, $2,400 and $875.`,
    question:a=>"What is the total verified loss?",
    counter:a=>`${a.stakeholder} wants an additional unverified $3,000 estimate included in the confirmed total.`,
    challenge:"Calculate the verified total and explain how the unverified estimate should be described separately.",
    technicalAnswer:{expected:4525,tolerance:0,unit:"USD"}
  },
  {
    type:"calculate",
    title:"Loss Reduction",
    situation:a=>`A department recorded $40,000 in losses last year and $31,000 this year.`,
    question:a=>"What is the percentage reduction in recorded loss?",
    counter:a=>`${a.stakeholder} says the reduction proves the new control caused all of the improvement.`,
    challenge:"Calculate the reduction and explain why the result alone does not prove causation.",
    technicalAnswer:{expected:22.5,tolerance:0.2,unit:"percent"}
  },
  {
    type:"calculate",
    title:"Recovery Percentage",
    situation:a=>`A verified company loss totals $20,000, and $7,500 of property or funds has been recovered.`,
    question:a=>"What percentage of the verified loss has been recovered?",
    counter:a=>`${a.stakeholder} says the remaining amount should automatically be attributed to the main suspect.`,
    challenge:"Calculate the recovery percentage and explain why unrecovered value does not establish responsibility.",
    technicalAnswer:{expected:37.5,tolerance:0.2,unit:"percent"}
  },

  {
    type:"disagree",
    title:"Immediate Accusation",
    situation:a=>`A manager wants to accuse an employee immediately after an unexplained incident involving ${a.asset}.`,
    question:a=>"How would you respond?",
    counter:a=>`${a.stakeholder} says waiting for more evidence only gives the employee time to create an excuse.`,
    challenge:"You must disagree professionally and explain why evidence should be verified before making an accusation."
  },
  {
    type:"disagree",
    title:"Ignore Alternative Explanations",
    situation:a=>`The investigation of ${a.asset} has one leading explanation, but several alternatives have not been tested.`,
    question:a=>"Would you close the investigation now? Explain.",
    counter:a=>`${a.stakeholder} says investigating alternatives is a waste of time.`,
    challenge:"Disagree professionally and explain why reasonable alternative explanations should be evaluated."
  },
  {
    type:"disagree",
    title:"Rewrite the Report",
    situation:a=>`A manager asks you to change wording in the ${a.record} so the conclusion sounds more certain than the evidence supports.`,
    question:a=>"How would you handle the request?",
    counter:a=>`${a.stakeholder} says management needs a decisive report, not cautious language.`,
    challenge:"Disagree professionally and defend accurate distinctions between verified facts, allegations and unresolved questions."
  },
  {
    type:"disagree",
    title:"Skip Documentation",
    situation:a=>`A manager asks you to skip part of the normal ${a.control} because the issue seems straightforward.`,
    question:a=>"What would you say?",
    counter:a=>`${a.stakeholder} says documentation is unnecessary when everyone already knows what happened.`,
    challenge:"Disagree professionally and explain the value of consistent documentation and evidence preservation."
  },
  {
    type:"disagree",
    title:"Premature Escalation",
    situation:a=>`Someone wants to escalate an incident involving ${a.asset} as a confirmed crime before key facts are verified.`,
    question:a=>"How would you respond?",
    counter:a=>`${a.stakeholder} says it is safer to call it a crime now and correct the report later if necessary.`,
    challenge:"Disagree professionally and explain how to escalate a serious concern without overstating what the evidence proves."
  }
];

const scenarios=[];

areas.forEach((area,areaIndex)=>{
  frameworks.forEach((framework,index)=>{
    const vocabStart=index%5;
    const vocabulary=[
      ...area.vocab.slice(vocabStart),
      ...area.vocab
    ].slice(0,5);

    scenarios.push({
      id:`lpci-${area.id}-${String(index+1).padStart(2,"0")}`,
      area:area.id,
      areaLabel:area.label,
      role:area.role,
      level:index<10?"B1":index<20?"B2":"C1",
      type:framework.type,
      title:framework.title,
      situation:framework.situation(area),
      question:framework.question(area),
      counterargument:framework.counter(area),
      challenge:framework.challenge,
      technicalAnswer:framework.technicalAnswer||null,
      mustDisagree:framework.type==="disagree",
      vocabulary,
      investigationPrinciple:
        "Separate observations, verified evidence, assumptions, allegations and conclusions.",
      gradingFocus:[
        "Clear professional communication",
        "Evidence-based reasoning",
        "Loss-prevention and investigation vocabulary",
        "Investigation plan",
        framework.type==="disagree"
          ?"Professional disagreement"
          :"Accurate distinction between facts and assumptions"
      ]
    });
  });
});

window.LCECorporateInvestigationScenarioMeta={
  title:"Corporate Loss Prevention & Crime Investigation Simulator",
  total:scenarios.length,
  areas:areas.map(area=>({
    id:area.id,
    label:area.label,
    role:area.role
  }))
};

window.LCECorporateInvestigationScenarios=scenarios;

})();
