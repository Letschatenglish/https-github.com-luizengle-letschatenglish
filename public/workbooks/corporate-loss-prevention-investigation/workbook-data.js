(() => {
"use strict";

window.LCECorporateInvestigationWorkbook = {
  title: "Corporate Loss Prevention & Crime Investigation English",
  subtitle: "Workplace Security, Investigations & Asset Protection · B1–C1",
  simulator: "/activities/corporate-loss-prevention-investigation-simulator.html",
  units: [

{
  id:"loss-prevention",
  number:1,
  title:"Loss Prevention & Asset Protection",
  simulatorArea:"loss-prevention",
  objectives:[
    "Explain loss-prevention risks in professional English.",
    "Describe shrink, asset protection and control failures.",
    "Separate observed loss from assumptions about responsibility."
  ],
  vocabulary:[
    {term:"loss prevention",pron:"LOSS prih-VEN-shuhn",meaning:"work done to reduce theft, fraud, damage and other preventable company losses",example:"Loss prevention reviewed the repeated inventory discrepancies."},
    {term:"asset protection",pron:"AS-set proh-TEK-shuhn",meaning:"protecting company property, money, inventory and information from loss or misuse",example:"The company strengthened asset-protection controls in the warehouse."},
    {term:"shrink",pron:"shrink",meaning:"inventory or asset loss caused by theft, error, damage or other unexplained differences",example:"The store is investigating a rise in inventory shrink."},
    {term:"discrepancy",pron:"dih-SKREP-uhn-see",meaning:"a difference between two records, counts or expected results",example:"The physical count revealed a discrepancy of 12 units."},
    {term:"incident",pron:"IN-sih-duhnt",meaning:"an event that may require review, investigation or documentation",example:"The security team documented the incident immediately."},
    {term:"control",pron:"kun-TROHL",meaning:"a procedure designed to reduce risk or prevent unauthorized activity",example:"Manager approval is an important payment control."},
    {term:"risk",pron:"risk",meaning:"the possibility that a harmful event or loss may occur",example:"The investigator explained the financial and operational risk."},
    {term:"prevention",pron:"prih-VEN-shuhn",meaning:"action taken to stop a problem before it happens",example:"Training and access controls are part of the prevention plan."}
  ],
  reading:{
    title:"An Unexplained Inventory Difference",
    text:"During a monthly review, the loss-prevention team finds that 18 high-value items are missing from inventory. The inventory system shows no approved transfers or write-offs. Rather than calling the loss theft immediately, the investigator reviews receiving records, stock adjustments, damaged-goods reports and recent cycle counts. The investigator documents the missing quantity as a verified discrepancy while keeping the cause listed as unresolved until more evidence is available."
  },
  comprehension:[
    "How many items are missing?",
    "What records does the investigator review?",
    "Why is the cause described as unresolved?"
  ],
  dialogue:[
    ["Operations Manager","Eighteen items are missing. Someone must have stolen them."],
    ["Investigator","We have confirmed the shortage, but we have not confirmed the cause."],
    ["Operations Manager","What else could explain it?"],
    ["Investigator","We still need to review transfers, write-offs, receiving records and recent adjustments."],
    ["Operations Manager","So what can we say now?"],
    ["Investigator","We can report a verified discrepancy and continue investigating the cause."]
  ],
  writing:"Write a short loss-prevention update that clearly separates the verified loss from the unknown cause.",
  speaking:"Explain why a company should investigate a confirmed loss before assigning responsibility.",
  calculation:{
    prompt:"Inventory records show 200 units, but the physical count is 188. What is the shortage?",
    answer:"12 units"
  }
},

{
  id:"inventory-theft",
  number:2,
  title:"Inventory Theft & Property Loss",
  simulatorArea:"inventory-theft",
  objectives:[
    "Discuss missing inventory and company property.",
    "Describe stock-count and asset-record evidence.",
    "Explain why missing property does not automatically prove theft."
  ],
  vocabulary:[
    {term:"inventory discrepancy",pron:"IN-ven-tor-ee dih-SKREP-uhn-see",meaning:"a difference between expected inventory and the quantity actually found",example:"The investigation began after a large inventory discrepancy."},
    {term:"asset register",pron:"AS-set REJ-uh-ster",meaning:"a record listing company-owned equipment or property",example:"The asset register still shows six laptops assigned to former employees."},
    {term:"physical count",pron:"FIZ-ih-kuhl kount",meaning:"the actual counting of inventory or assets",example:"The physical count confirmed that eight units were missing."},
    {term:"transfer",pron:"TRANS-fur",meaning:"the movement of property or inventory from one location or person to another",example:"There was no approved transfer record for the missing equipment."},
    {term:"custody",pron:"KUS-tuh-dee",meaning:"responsibility for controlling or holding property",example:"The team reviewed who had custody of the devices."},
    {term:"shortage",pron:"SHORT-ij",meaning:"an amount that is less than the expected quantity or value",example:"The warehouse reported a shortage of 15 units."},
    {term:"verification",pron:"vair-uh-fih-KAY-shuhn",meaning:"the process of checking whether information is accurate",example:"The investigator completed a second count for verification."},
    {term:"company property",pron:"KUM-puh-nee PROP-er-tee",meaning:"items or assets owned by the business",example:"Employees must return company property when they leave."}
  ],
  reading:{
    title:"Missing Laptops",
    text:"During an asset review, six company laptops cannot be located. The asset register shows that the devices were assigned to employees who left the company several months earlier. The investigator checks return records, IT tickets, storage locations and transfer documentation. Two laptops are found in a locked cabinet, one was transferred to another department without an updated record, and three remain missing. The investigation therefore narrows from six unexplained assets to three."
  },
  comprehension:[
    "How many laptops were initially missing?",
    "What happened to three of them?",
    "How many remain unexplained?"
  ],
  dialogue:[
    ["IT Manager","Six laptops are missing. Former employees probably took them."],
    ["Investigator","That is one possibility, but we need to verify the records first."],
    ["IT Manager","What have you found so far?"],
    ["Investigator","Two were in storage and one was transferred without an updated asset record."],
    ["IT Manager","So three are still missing?"],
    ["Investigator","Yes. Those three now require further investigation."]
  ],
  writing:"Write an asset-loss summary explaining the difference between the original missing count and the final unresolved count.",
  speaking:"Explain how asset records, transfer records and physical verification work together in a property-loss investigation.",
  calculation:{
    prompt:"Six laptops are reported missing. Two are found in storage and one was transferred correctly. How many remain unexplained?",
    answer:"3 laptops"
  }
},

{
  id:"internal-misconduct",
  number:3,
  title:"Employee Theft & Internal Misconduct",
  simulatorArea:"internal-misconduct",
  objectives:[
    "Discuss allegations of internal misconduct neutrally.",
    "Describe policy violations without making unsupported accusations.",
    "Explain what evidence should be reviewed before reaching a conclusion."
  ],
  vocabulary:[
    {term:"misconduct",pron:"mis-KON-dukt",meaning:"behavior that violates company rules, responsibilities or professional standards",example:"The company opened an investigation into possible misconduct."},
    {term:"internal theft",pron:"in-TUR-nuhl theft",meaning:"theft or unauthorized taking of company property by someone inside the organization",example:"The evidence did not yet establish internal theft."},
    {term:"policy violation",pron:"POL-uh-see vye-uh-LAY-shuhn",meaning:"an action that does not follow an official company rule",example:"The review confirmed a policy violation involving system access."},
    {term:"unauthorized",pron:"un-AW-thuh-rized",meaning:"not officially permitted",example:"The employee made an unauthorized change to the transaction."},
    {term:"allegation",pron:"al-uh-GAY-shuhn",meaning:"a claim that someone may have done something wrong, before it is proven",example:"The report clearly labeled the theft claim as an allegation."},
    {term:"conflict of interest",pron:"KON-flikt uhv IN-trest",meaning:"a situation where personal interests may interfere with professional responsibilities",example:"The investigator reviewed a possible conflict of interest."},
    {term:"employee access",pron:"em-PLOY-ee AK-sess",meaning:"the permissions an employee has to systems, areas or assets",example:"Security reviewed the employee's access history."},
    {term:"investigation",pron:"in-ves-tih-GAY-shuhn",meaning:"a structured process of gathering and evaluating facts and evidence",example:"The investigation remained open while additional records were reviewed."}
  ],
  reading:{
    title:"Unauthorized Discounts",
    text:"A supervisor notices that one employee has processed an unusually high number of manual discounts. The transactions are real, but several do not include the required manager approval. The investigator reviews policy, transaction logs and approval records before interviewing anyone. The evidence confirms a control violation, but it does not yet establish that the employee personally benefited from the discounts."
  },
  comprehension:[
    "What unusual pattern was identified?",
    "What violation is already confirmed?",
    "What has not yet been proven?"
  ],
  dialogue:[
    ["Supervisor","This employee must be stealing through discounts."],
    ["Investigator","We have confirmed missing approvals, but not theft."],
    ["Supervisor","Isn't the pattern enough?"],
    ["Investigator","It is enough to investigate, but not enough to prove personal benefit or intent."],
    ["Supervisor","What happens next?"],
    ["Investigator","We will review the transactions, approvals and related evidence before reaching a conclusion."]
  ],
  writing:"Write an internal-investigation note that distinguishes a confirmed policy violation from an unproven theft allegation.",
  speaking:"Explain the difference between suspicious activity, misconduct and proven theft.",
  calculation:{
    prompt:"An employee processed 40 manual discounts. 10 lack the required approval. What percentage lacked approval?",
    answer:"25%"
  }
},

{
  id:"fraud",
  number:4,
  title:"Fraud & False Records",
  simulatorArea:"fraud",
  objectives:[
    "Discuss suspicious financial transactions.",
    "Identify duplicate or inconsistent records.",
    "Explain how fraud indicators differ from proof of fraud."
  ],
  vocabulary:[
    {term:"fraud",pron:"frawd",meaning:"intentional deception used to obtain money, property or another improper benefit",example:"The records raised a fraud concern, but the investigation was still ongoing."},
    {term:"falsification",pron:"fawl-suh-fih-KAY-shuhn",meaning:"deliberately changing or creating false information",example:"The investigation examined possible falsification of expense records."},
    {term:"duplicate transaction",pron:"DOO-plih-kit tranz-AK-shuhn",meaning:"a transaction recorded or processed more than once",example:"The system identified three possible duplicate transactions."},
    {term:"expense claim",pron:"ek-SPENS klaym",meaning:"a request for reimbursement of a business expense",example:"Several expense claims used identical receipt numbers."},
    {term:"supporting document",pron:"suh-PORT-ing DOK-yuh-muhnt",meaning:"a record used as evidence for a transaction or claim",example:"The investigator requested the original supporting documents."},
    {term:"irregularity",pron:"ih-reg-yuh-LAIR-uh-tee",meaning:"something unusual or inconsistent that may require investigation",example:"The repeated invoice number was an irregularity."},
    {term:"approval",pron:"uh-PROO-vuhl",meaning:"formal authorization to continue with a transaction",example:"The payment did not have the required approval."},
    {term:"financial loss",pron:"fye-NAN-shuhl loss",meaning:"money lost by a company because of error, fraud, theft or another event",example:"The team calculated the verified financial loss."}
  ],
  reading:{
    title:"Identical Receipt Numbers",
    text:"A finance review identifies five expense claims submitted by the same employee with identical receipt numbers. The dates and amounts are different. The investigator preserves copies of the claims, reviews the reimbursement history and checks whether the receipts came from the same merchant system. The duplicate numbers are suspicious, but the investigator does not label the claims fraudulent until the source documents and merchant information are verified."
  },
  comprehension:[
    "What irregularity was identified?",
    "What evidence does the investigator preserve?",
    "Why is fraud not immediately concluded?"
  ],
  dialogue:[
    ["Finance Manager","Five claims have the same receipt number. That's fraud."],
    ["Investigator","It is a serious irregularity, but we should verify the source records first."],
    ["Finance Manager","What are you checking?"],
    ["Investigator","The original receipts, reimbursement history and merchant information."],
    ["Finance Manager","When can we call it fraud?"],
    ["Investigator","When the evidence supports intentional deception, not simply an unusual pattern."]
  ],
  writing:"Write a fraud-review note describing a suspicious pattern without overstating what has been proven.",
  speaking:"Explain what additional evidence you would seek before concluding that a false record was intentionally created.",
  calculation:{
    prompt:"Five suspicious claims total $4,800. Two claims worth $1,700 are verified as legitimate. What amount remains under investigation?",
    answer:"$3,100"
  }
},

{
  id:"cash-loss",
  number:5,
  title:"Cash & Financial Loss",
  simulatorArea:"cash-loss",
  objectives:[
    "Discuss cash shortages and register differences.",
    "Explain cash-handling investigations professionally.",
    "Separate confirmed shortages from conclusions about responsibility."
  ],
  vocabulary:[
    {term:"cash shortage",pron:"KASH SHORT-ij",meaning:"a situation where the cash present is less than the expected amount",example:"The register had a verified cash shortage of $150."},
    {term:"cash count",pron:"KASH kount",meaning:"the physical counting of cash",example:"A second cash count confirmed the difference."},
    {term:"register",pron:"REJ-uh-ster",meaning:"a system or drawer used to record and hold cash transactions",example:"The investigator reviewed the register transaction log."},
    {term:"deposit",pron:"dih-POZ-it",meaning:"money placed into a bank account",example:"The bank deposit did not match the closing report."},
    {term:"reconciliation",pron:"rek-un-sil-ee-AY-shuhn",meaning:"the process of comparing records and explaining differences",example:"The cash reconciliation identified a missing deposit slip."},
    {term:"overage",pron:"OH-ver-ij",meaning:"an amount of cash greater than expected",example:"The register showed a small overage."},
    {term:"till",pron:"til",meaning:"a cash drawer or register used during sales transactions",example:"The till was counted at the end of the shift."},
    {term:"cash handling",pron:"KASH HAN-dling",meaning:"the procedures used to receive, count, store and deposit cash",example:"The review identified weaknesses in cash-handling procedures."}
  ],
  reading:{
    title:"The Closing Register Shortage",
    text:"At closing, a register should contain $2,840, but the verified cash count is $2,690. The investigator confirms a $150 shortage. Before assigning responsibility, the investigator reviews voids, refunds, cash drops, shift changes and register access. The shortage is a confirmed fact, but the cause remains under investigation."
  },
  comprehension:[
    "What amount should have been in the register?",
    "What shortage is confirmed?",
    "What records should be reviewed before assigning responsibility?"
  ],
  dialogue:[
    ["Branch Manager","We're short $150. The cashier must have taken it."],
    ["Investigator","The $150 shortage is confirmed, but the cause is not."],
    ["Branch Manager","What else could explain it?"],
    ["Investigator","We need to review refunds, voids, cash drops, shift changes and register access."],
    ["Branch Manager","So we should not accuse anyone yet?"],
    ["Investigator","Correct. We should first determine what the evidence supports."]
  ],
  writing:"Write a cash-shortage incident note with the expected amount, actual amount, difference and next investigative steps.",
  speaking:"Explain why a cash shortage is evidence of a loss but not automatically evidence of employee theft.",
  calculation:{
    prompt:"Expected cash is $2,840 and actual cash is $2,690. What is the shortage?",
    answer:"$150"
  }
},

{
  id:"cargo",
  number:6,
  title:"Warehouse, Logistics & Cargo Crime",
  simulatorArea:"cargo",
  objectives:[
    "Discuss cargo shortages and warehouse loss.",
    "Use seal, shipment and receiving evidence correctly.",
    "Explain how to investigate possible cargo theft."
  ],
  vocabulary:[
    {term:"cargo theft",pron:"KAR-goh theft",meaning:"the unauthorized taking of goods while they are being stored or transported",example:"Security investigated possible cargo theft after the shipment arrived short."},
    {term:"shipment",pron:"SHIP-muhnt",meaning:"goods being transported from one place to another",example:"The shipment arrived with a damaged seal."},
    {term:"seal",pron:"seel",meaning:"a security device used to show whether a container or trailer may have been opened",example:"The receiving team recorded the trailer seal number."},
    {term:"receiving",pron:"rih-SEE-ving",meaning:"the process of accepting and recording delivered goods",example:"Receiving records showed a shortage of four pallets."},
    {term:"dispatch",pron:"dih-SPATCH",meaning:"the process of sending goods or vehicles from a facility",example:"Dispatch records showed the truck leaving at 6:15 p.m."},
    {term:"chain of custody",pron:"CHAYN uhv KUS-tuh-dee",meaning:"a documented record of who controlled an item or evidence over time",example:"The team reviewed the shipment chain of custody."},
    {term:"delivery record",pron:"dih-LIV-er-ee REK-erd",meaning:"documentation showing details about a completed delivery",example:"The delivery record showed a different pallet count."},
    {term:"access log",pron:"AK-sess log",meaning:"a record showing who entered a system or location and when",example:"The warehouse access log was reviewed during the investigation."}
  ],
  reading:{
    title:"A Broken Trailer Seal",
    text:"A trailer arrives at a distribution center with a seal number that does not match the number on the shipping paperwork. The receiving count also shows four missing cases. The investigator photographs the seal where authorized, preserves the receiving records and reviews dispatch documents, driver logs and warehouse access records. A mismatched seal and shortage are significant indicators, but the investigator still avoids declaring cargo theft until the timeline and custody records are verified."
  },
  comprehension:[
    "What two problems are identified at receiving?",
    "What evidence is preserved?",
    "Why is cargo theft not immediately concluded?"
  ],
  dialogue:[
    ["Logistics Manager","The seal is wrong and product is missing. This is cargo theft."],
    ["Investigator","Those are serious indicators, but we still need to establish where the discrepancy occurred."],
    ["Logistics Manager","What will you review?"],
    ["Investigator","Dispatch records, driver logs, receiving information and access history."],
    ["Logistics Manager","What are we calling it now?"],
    ["Investigator","A shipment shortage with a seal discrepancy under investigation."]
  ],
  writing:"Write a shipment-loss report describing the seal discrepancy, shortage and evidence preserved.",
  speaking:"Explain how chain-of-custody records can help identify where a cargo loss may have occurred.",
  calculation:{
    prompt:"A shipment should contain 120 cases. Receiving confirms 116. What is the shortage?",
    answer:"4 cases"
  }
},

{
  id:"cyber-information",
  number:7,
  title:"Cyber & Information Loss",
  simulatorArea:"cyber-information",
  objectives:[
    "Discuss unauthorized system access and information loss.",
    "Describe digital evidence without overstating what it proves.",
    "Explain when IT security specialists should be involved."
  ],
  vocabulary:[
    {term:"unauthorized access",pron:"un-AW-thuh-rized AK-sess",meaning:"entry into a system, account or information without permission",example:"The security alert indicated possible unauthorized access."},
    {term:"credentials",pron:"kruh-DEN-shuhlz",meaning:"information used to prove identity when accessing a system, such as a username and password",example:"The employee reported that their credentials may have been compromised."},
    {term:"access log",pron:"AK-sess log",meaning:"a record showing account or system access activity",example:"IT reviewed the access log for unusual login times."},
    {term:"data loss",pron:"DAY-tuh loss",meaning:"the loss, deletion, exposure or unauthorized removal of information",example:"The incident was escalated because of possible data loss."},
    {term:"security alert",pron:"sih-KYOOR-uh-tee uh-LURT",meaning:"a system warning that potentially risky activity has occurred",example:"A security alert showed repeated failed login attempts."},
    {term:"account activity",pron:"uh-KOUNT ak-TIV-uh-tee",meaning:"actions performed using a specific user account",example:"The investigator compared the account activity with the employee's work schedule."},
    {term:"digital evidence",pron:"DIJ-ih-tuhl EV-uh-duhns",meaning:"electronic information used to support an investigation",example:"Authorized digital evidence was preserved for specialist review."},
    {term:"information security",pron:"in-for-MAY-shuhn sih-KYOOR-uh-tee",meaning:"protecting company information and systems from unauthorized access or damage",example:"Information security led the technical response."}
  ],
  reading:{
    title:"A Login After Midnight",
    text:"An employee account is used to access a restricted system at 1:14 a.m. The employee normally works daytime hours. The access log proves that the account was used, but it does not prove who physically used the credentials. Corporate security preserves the authorized access record and refers the technical analysis to the information-security team. The investigation considers credential sharing, compromise and legitimate remote access before reaching a conclusion."
  },
  comprehension:[
    "What does the access log prove?",
    "What does it not prove?",
    "Which team handles the technical analysis?"
  ],
  dialogue:[
    ["Manager","The employee logged in at 1:14 a.m. That's proof."],
    ["Investigator","It proves the account was used at that time."],
    ["Manager","Doesn't that prove the employee did it?"],
    ["Investigator","Not by itself. We need to determine who controlled the credentials and whether the access was authorized."],
    ["Manager","Who should analyze that?"],
    ["Investigator","The information-security team should handle the technical evidence."]
  ],
  writing:"Write a cyber-incident summary clearly distinguishing account activity from proof of individual responsibility.",
  speaking:"Explain why digital account evidence may require specialist interpretation.",
  calculation:{
    prompt:"A system shows 20 unusual login attempts. 15 are confirmed as authorized testing. What percentage remains unexplained?",
    answer:"25%"
  }
},

{
  id:"physical-security",
  number:8,
  title:"CCTV, Access Control & Physical Security",
  simulatorArea:"physical-security",
  objectives:[
    "Describe CCTV and badge evidence objectively.",
    "Explain what surveillance proves and what it does not prove.",
    "Discuss restricted-area access professionally."
  ],
  vocabulary:[
    {term:"CCTV",pron:"see-see-tee-VEE",meaning:"a camera system used to monitor or record activity in specific areas",example:"The investigator reviewed CCTV from the loading dock."},
    {term:"surveillance footage",pron:"sur-VAY-luhns FOOT-ij",meaning:"video recorded by a security monitoring system",example:"The surveillance footage showed a person entering the room."},
    {term:"access control",pron:"AK-sess kun-TROHL",meaning:"systems and procedures that limit who may enter an area or use a resource",example:"The building uses badge-based access control."},
    {term:"badge log",pron:"BAJ log",meaning:"a record showing when an access badge was used",example:"The badge log showed entry at 11:42 p.m."},
    {term:"restricted area",pron:"rih-STRIK-tid AIR-ee-uh",meaning:"a location that only authorized people may enter",example:"The warehouse cage is a restricted area."},
    {term:"alarm",pron:"uh-LARM",meaning:"a warning system triggered by a security or safety event",example:"The door alarm activated after midnight."},
    {term:"entry record",pron:"EN-tree REK-erd",meaning:"documentation showing that someone or something entered a location",example:"The entry record matched the badge timestamp."},
    {term:"physical security",pron:"FIZ-ih-kuhl sih-KYOOR-uh-tee",meaning:"protection of buildings, people and physical assets",example:"Physical security reviewed the access-control weakness."}
  ],
  reading:{
    title:"Badge Access and CCTV",
    text:"CCTV shows an employee entering a restricted warehouse area at 11:42 p.m. The employee's access badge is also recorded at the door. The footage proves the employee entered the area, but it does not show any property being removed. The investigator reviews camera coverage, badge history, inventory movement and the employee's authorized work assignment before drawing a conclusion."
  },
  comprehension:[
    "What two records place the employee in the area?",
    "What does the footage not show?",
    "What additional information should be reviewed?"
  ],
  dialogue:[
    ["Security Manager","The employee entered the restricted area after hours. That's theft."],
    ["Investigator","The evidence proves entry, not theft."],
    ["Security Manager","What else do we need?"],
    ["Investigator","We need to determine why the employee was there and whether any property was actually removed."],
    ["Security Manager","What records will help?"],
    ["Investigator","Badge history, camera coverage, inventory movement and authorized work assignments."]
  ],
  writing:"Write a CCTV review note that states only what the footage actually shows.",
  speaking:"Explain the difference between presence at a location and proof of misconduct.",
  calculation:{
    prompt:"A badge was used 8 times in one week. 6 uses match approved shifts. What percentage of uses require further review?",
    answer:"25%"
  }
},

{
  id:"incident-response",
  number:9,
  title:"Incident Response & Scene Preservation",
  simulatorArea:"incident-response",
  objectives:[
    "Describe initial incident response steps.",
    "Use evidence-preservation language correctly.",
    "Explain why scenes and records should be protected from unnecessary changes."
  ],
  vocabulary:[
    {term:"incident response",pron:"IN-sih-duhnt rih-SPONS",meaning:"the immediate actions taken after a security, loss or safety event",example:"Incident response began as soon as security was notified."},
    {term:"scene preservation",pron:"seen prez-er-VAY-shuhn",meaning:"protecting an incident location from unnecessary changes or disturbance",example:"The team limited access to support scene preservation."},
    {term:"evidence",pron:"EV-uh-duhns",meaning:"information or material that may help establish facts",example:"The investigator documented and preserved relevant evidence."},
    {term:"observation",pron:"ob-zur-VAY-shuhn",meaning:"something directly seen, heard or otherwise noticed",example:"The report separated direct observation from assumptions."},
    {term:"contamination",pron:"kun-tam-uh-NAY-shuhn",meaning:"a change or disturbance that may reduce the reliability of evidence",example:"Unnecessary handling can create evidence contamination."},
    {term:"witness",pron:"WIT-niss",meaning:"a person who directly saw, heard or experienced something relevant",example:"Security identified three possible witnesses."},
    {term:"timeline",pron:"TYME-line",meaning:"an ordered record of events and times",example:"The investigator built a timeline from access records and witness statements."},
    {term:"preserve",pron:"prih-ZURV",meaning:"to protect something so that it remains available and unchanged",example:"The team preserved the original records for review."}
  ],
  reading:{
    title:"A Disturbed Storage Room",
    text:"Security responds to a report of a forced storage-room door. Several employees have already entered the room before the investigator arrives. The investigator first limits further access, documents the condition of the room and identifies who entered after the incident was discovered. Rather than rearranging items to understand what happened, the investigator records the scene as found and preserves available records for follow-up."
  },
  comprehension:[
    "What happened before the investigator arrived?",
    "What is the investigator's first priority?",
    "Why should items not be rearranged immediately?"
  ],
  dialogue:[
    ["Supervisor","Should we clean up the room so we can see what's missing?"],
    ["Investigator","Not yet. We should document the condition first."],
    ["Supervisor","Why?"],
    ["Investigator","Moving items could change or contaminate information that may be important."],
    ["Supervisor","What should we do now?"],
    ["Investigator","Limit access, document the scene and identify who entered after the incident."]
  ],
  writing:"Write an initial incident-response note describing scene condition, access and preservation actions.",
  speaking:"Explain why preserving a scene can be more important than immediately reorganizing it.",
  calculation:{
    prompt:"Eight people entered an area after an incident. Five had documented business reasons. How many entries still require explanation?",
    answer:"3 entries"
  }
},

{
  id:"evidence",
  number:10,
  title:"Corporate Investigations & Evidence",
  simulatorArea:"evidence",
  objectives:[
    "Discuss evidence reliability and corroboration.",
    "Explain chain of custody and source verification.",
    "Separate findings from unresolved questions."
  ],
  vocabulary:[
    {term:"evidence log",pron:"EV-uh-duhns log",meaning:"a record showing evidence collected or reviewed during an investigation",example:"Every item was entered into the evidence log."},
    {term:"chain of custody",pron:"CHAYN uhv KUS-tuh-dee",meaning:"a documented history showing who controlled evidence and when",example:"The investigator maintained the chain of custody."},
    {term:"source",pron:"sors",meaning:"the person, record or system from which information comes",example:"The report identified the source of each key fact."},
    {term:"corroborate",pron:"kuh-ROB-uh-rayt",meaning:"to support information with another independent source",example:"Camera footage helped corroborate the witness statement."},
    {term:"verify",pron:"VAIR-uh-fye",meaning:"to check whether information is accurate or genuine",example:"The investigator verified the transaction timestamp."},
    {term:"finding",pron:"FYE-nding",meaning:"a conclusion supported by reviewed evidence",example:"The finding was based on several independent records."},
    {term:"investigation file",pron:"in-ves-tih-GAY-shuhn file",meaning:"the organized collection of records and documentation relating to an investigation",example:"The original documents were retained in the investigation file."},
    {term:"unresolved",pron:"un-rih-ZOLVD",meaning:"not yet fully explained or decided",example:"Two questions remained unresolved at the end of the review."}
  ],
  reading:{
    title:"Three Sources, Three Stories",
    text:"An investigation includes a witness statement, a system record and CCTV footage. The witness remembers an event occurring around 8 p.m., the system records activity at 8:17 p.m., and the camera footage shows movement at 8:19 p.m. The investigator does not treat the small timing difference as dishonesty. Instead, the investigator compares the sources, identifies what each one reliably establishes and documents where the evidence agrees and where uncertainty remains."
  },
  comprehension:[
    "Which three evidence sources are available?",
    "Do all three show exactly the same time?",
    "How does the investigator handle the differences?"
  ],
  dialogue:[
    ["Manager","The witness said 8 p.m., but the system says 8:17. The witness is wrong."],
    ["Investigator","The witness gave an approximate time, while the system provides an exact timestamp."],
    ["Manager","So which one do we trust?"],
    ["Investigator","We should evaluate what each source can reliably establish and compare them together."],
    ["Manager","What about the camera?"],
    ["Investigator","The camera footage can help corroborate the sequence of events."]
  ],
  writing:"Write an evidence-analysis paragraph comparing three sources without assuming that minor differences mean deception.",
  speaking:"Explain why corroboration is stronger than relying on one source alone.",
  calculation:{
    prompt:"Four independent records support a timeline. Three agree within five minutes and one is inconsistent. What percentage of the records broadly agree?",
    answer:"75%"
  }
},

{
  id:"interviews",
  number:11,
  title:"Investigative Interviews",
  simulatorArea:"interviews",
  objectives:[
    "Ask neutral investigative questions.",
    "Distinguish witness statements from verified facts.",
    "Use follow-up questions without leading the interviewee."
  ],
  vocabulary:[
    {term:"investigative interview",pron:"in-VES-tih-gay-tiv IN-ter-vyoo",meaning:"a structured conversation used to gather relevant information during an investigation",example:"The investigator scheduled an investigative interview with the witness."},
    {term:"witness",pron:"WIT-niss",meaning:"a person with firsthand information about an event",example:"The witness described what she directly observed."},
    {term:"statement",pron:"STAYT-muhnt",meaning:"information given by a person about what they know or remember",example:"The statement was documented in the interview notes."},
    {term:"open-ended question",pron:"OH-puhn EN-did KWES-chuhn",meaning:"a question that allows a person to explain information in their own words",example:"The investigator began with an open-ended question."},
    {term:"clarify",pron:"KLAIR-uh-fye",meaning:"to ask for more detail so information becomes clearer",example:"The investigator asked the witness to clarify the timeline."},
    {term:"follow-up question",pron:"FOL-oh-up KWES-chuhn",meaning:"a question asked after an earlier answer to obtain more detail",example:"A follow-up question focused on who else was present."},
    {term:"assumption",pron:"uh-SUMP-shuhn",meaning:"something accepted as true without enough evidence",example:"The interviewer avoided building questions around assumptions."},
    {term:"inconsistency",pron:"in-kun-SIS-tuhn-see",meaning:"a difference between statements, records or details that do not fully agree",example:"The investigator asked a neutral question about the inconsistency."}
  ],
  reading:{
    title:"Interviewing Without Accusing",
    text:"A witness reports seeing an employee near a restricted storage area shortly before inventory was found missing. During the interview, the investigator begins by asking the witness to describe what happened from the beginning. The investigator then asks what the witness personally saw, what they heard from others and how certain they are about the time. The questions avoid suggesting that theft occurred or that the employee was responsible."
  },
  comprehension:[
    "How does the investigator begin the interview?",
    "What distinctions does the investigator ask the witness to make?",
    "What conclusion does the interviewer avoid suggesting?"
  ],
  dialogue:[
    ["Investigator","Please describe what happened from the beginning."],
    ["Witness","I saw Alex near the storage area around 6 p.m."],
    ["Investigator","What did you personally see Alex do?"],
    ["Witness","I only saw him walking near the door."],
    ["Investigator","Did you see him enter the room or remove anything?"],
    ["Witness","No, I did not."]
  ],
  writing:"Write five neutral interview questions for a witness who may have seen part of an incident.",
  speaking:"Practice an investigative interview using open-ended, clarification and follow-up questions without accusing the interviewee.",
  calculation:{
    prompt:"A witness gives 10 important details. 7 are independently confirmed by records. What percentage has been corroborated?",
    answer:"70%"
  }
},

{
  id:"reporting",
  number:12,
  title:"Investigation Reports & Escalation",
  simulatorArea:"reporting",
  objectives:[
    "Write clear investigation findings.",
    "Distinguish allegations, verified facts and conclusions.",
    "Escalate serious concerns without overstating what has been proven."
  ],
  vocabulary:[
    {term:"finding",pron:"FYE-nding",meaning:"a conclusion supported by the evidence reviewed",example:"The final finding was supported by transaction records and CCTV."},
    {term:"conclusion",pron:"kun-KLOO-zhuhn",meaning:"a judgment reached after evaluating available evidence",example:"The report explained how the evidence supported the conclusion."},
    {term:"allegation",pron:"al-uh-GAY-shuhn",meaning:"a claim of wrongdoing that has not yet been proven",example:"The original theft allegation remained unsubstantiated."},
    {term:"verified fact",pron:"VAIR-uh-fied fakt",meaning:"information confirmed through reliable evidence",example:"The report separated verified facts from assumptions."},
    {term:"recommendation",pron:"rek-uh-men-DAY-shuhn",meaning:"professional advice about what action should be taken",example:"The investigator recommended strengthening access controls."},
    {term:"escalation",pron:"es-kuh-LAY-shuhn",meaning:"raising an issue to a higher level of authority or specialist review",example:"The case required escalation to legal and HR."},
    {term:"investigation summary",pron:"in-ves-tih-GAY-shuhn SUM-uh-ree",meaning:"a concise overview of the investigation, evidence, findings and unresolved issues",example:"Management received a two-page investigation summary."},
    {term:"law enforcement referral",pron:"LAW en-FORSS-muhnt rih-FUR-uhl",meaning:"formal transfer of a matter to police or another law-enforcement agency when appropriate",example:"Senior management and legal reviewed whether a law-enforcement referral was appropriate."}
  ],
  reading:{
    title:"Writing a Defensible Final Report",
    text:"A corporate investigation confirms that company property was removed without authorization, but the available evidence does not establish who physically removed it. The final report therefore states the verified loss, explains the evidence reviewed and lists the responsibility question as unresolved. The investigator recommends stronger controls and management review rather than naming a person without sufficient evidence."
  },
  comprehension:[
    "What has the investigation confirmed?",
    "What remains unresolved?",
    "What does the investigator recommend instead of naming a person?"
  ],
  dialogue:[
    ["Senior Manager","We need a name in the final report."],
    ["Investigator","The evidence confirms unauthorized removal, but not who physically removed the property."],
    ["Senior Manager","Can't we identify the most likely person?"],
    ["Investigator","We can document relevant evidence, but the conclusion should not be stronger than the evidence supports."],
    ["Senior Manager","What should the report recommend?"],
    ["Investigator","Control improvements, management review and any appropriate further escalation."]
  ],
  writing:"Write a short investigation conclusion with separate sections for verified facts, unresolved questions and recommendations.",
  speaking:"Present an investigation result to management while clearly distinguishing what is proven from what remains unresolved.",
  calculation:{
    prompt:"A case includes $25,000 in suspected loss, but $15,000 is independently verified. What percentage of the suspected amount is verified?",
    answer:"60%"
  }
}

  ]
};

})();
