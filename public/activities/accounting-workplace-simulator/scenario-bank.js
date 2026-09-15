(() => {
  "use strict";

  const areas = [
    {
      id: "bookkeeping",
      label: "Accounting & Bookkeeping",
      role: "Staff Accountant",
      document: "general ledger",
      party: "finance manager",
      issue: "an entry posted to the wrong account",
      process: "monthly bookkeeping",
      metric: "trial balance",
      control: "chart-of-accounts review",
      system: "ERP system",
      evidence: "journal-entry support",
      risk: "misstated account balances",
      vocab: ["asset","liability","equity","debit","credit","ledger","journal entry","trial balance","posting","chart of accounts"]
    },
    {
      id: "accounts-payable",
      label: "Accounts Payable",
      role: "Accounts Payable Accountant",
      document: "supplier invoice",
      party: "supplier",
      issue: "an invoice waiting for approval",
      process: "accounts payable cycle",
      metric: "days payable outstanding",
      control: "three-way match",
      system: "invoice workflow system",
      evidence: "purchase order and receiving record",
      risk: "duplicate or incorrect payment",
      vocab: ["invoice","accounts payable","payment terms","purchase order","three-way match","due date","supplier","approval","remittance","outstanding"]
    },
    {
      id: "accounts-receivable",
      label: "Accounts Receivable",
      role: "Accounts Receivable Accountant",
      document: "customer invoice",
      party: "customer",
      issue: "an overdue customer balance",
      process: "collections process",
      metric: "days sales outstanding",
      control: "credit review",
      system: "receivables system",
      evidence: "invoice and payment history",
      risk: "late or uncollectible receivables",
      vocab: ["accounts receivable","outstanding balance","collection","credit terms","aging report","overdue","customer account","payment","credit limit","bad debt"]
    },
    {
      id: "expenses",
      label: "Expenses & Reimbursements",
      role: "Expense Accountant",
      document: "expense report",
      party: "department manager",
      issue: "an expense without complete documentation",
      process: "employee reimbursement process",
      metric: "expense-policy compliance",
      control: "receipt and approval review",
      system: "expense-management system",
      evidence: "receipts and business-purpose documentation",
      risk: "unsupported or nonbusiness expenses",
      vocab: ["expense","reimbursement","receipt","business purpose","expense report","policy","approval","allowable","documentation","corporate card"]
    },
    {
      id: "cash-flow",
      label: "Cash Flow",
      role: "Cash Management Accountant",
      document: "rolling cash forecast",
      party: "treasury manager",
      issue: "an unexpected cash shortfall",
      process: "daily cash management",
      metric: "operating cash balance",
      control: "payment-priority review",
      system: "banking and treasury system",
      evidence: "cash forecast and bank balances",
      risk: "insufficient liquidity",
      vocab: ["cash flow","inflow","outflow","liquidity","cash balance","forecast","working capital","payment priority","cash reserve","shortfall"]
    },
    {
      id: "budgeting",
      label: "Budgeting & Forecasting",
      role: "Management Accountant",
      document: "budget variance report",
      party: "department manager",
      issue: "actual spending above budget",
      process: "budgeting and forecasting",
      metric: "forecast accuracy",
      control: "budget-owner review",
      system: "planning system",
      evidence: "budget assumptions and actual results",
      risk: "uncontrolled overspending",
      vocab: ["budget","forecast","variance","actual","planned","projection","cost center","assumption","overspend","forecast accuracy"]
    },
    {
      id: "financial-statements",
      label: "Financial Statements",
      role: "Financial Reporting Accountant",
      document: "financial statement",
      party: "CFO",
      issue: "a reporting amount that does not agree with supporting records",
      process: "financial statement preparation",
      metric: "gross margin",
      control: "financial-statement tie-out",
      system: "consolidation system",
      evidence: "supporting schedules",
      risk: "misleading financial reporting",
      vocab: ["balance sheet","income statement","cash flow statement","revenue","expense","profit","gross margin","asset","liability","equity"]
    },
    {
      id: "bank-reconciliation",
      label: "Bank Reconciliation",
      role: "Reconciliation Accountant",
      document: "bank reconciliation",
      party: "bank representative",
      issue: "an unmatched bank transaction",
      process: "bank reconciliation process",
      metric: "unreconciled items",
      control: "independent reconciliation review",
      system: "bank-feed system",
      evidence: "bank statement and ledger detail",
      risk: "duplicate, missing, or incorrect transactions",
      vocab: ["bank reconciliation","bank statement","ledger balance","outstanding check","deposit in transit","bank fee","unreconciled","matching","cleared","adjustment"]
    },
    {
      id: "tax-compliance",
      label: "Taxes & Compliance",
      role: "Tax Accountant",
      document: "tax workpaper",
      party: "tax advisor",
      issue: "missing documentation needed for a filing",
      process: "tax compliance calendar",
      metric: "filing readiness",
      control: "tax-document completeness review",
      system: "tax preparation system",
      evidence: "source documents and tax workpapers",
      risk: "late or unsupported filing",
      vocab: ["tax return","filing","taxable","deduction","compliance","deadline","workpaper","supporting document","tax period","reconciliation"]
    },
    {
      id: "audit-controls",
      label: "Audits & Internal Controls",
      role: "Internal Controls Accountant",
      document: "audit request list",
      party: "external auditor",
      issue: "missing evidence for a control",
      process: "audit fieldwork",
      metric: "open audit items",
      control: "segregation of duties",
      system: "audit portal",
      evidence: "control evidence and source documents",
      risk: "control deficiency",
      vocab: ["audit","internal control","evidence","materiality","sample","control deficiency","segregation of duties","approval","audit trail","compliance"]
    },
    {
      id: "closing",
      label: "Month-End & Year-End Closing",
      role: "Senior Accountant",
      document: "close checklist",
      party: "controller",
      issue: "a late adjusting entry",
      process: "month-end close",
      metric: "close cycle time",
      control: "close-checklist signoff",
      system: "consolidation system",
      evidence: "accrual and adjustment support",
      risk: "delayed or inaccurate reporting",
      vocab: ["month-end close","year-end close","accrual","adjusting entry","prepayment","reclassification","cutoff","closing balance","reconciliation","signoff"]
    },
    {
      id: "communication",
      label: "Accountant Communication",
      role: "Business Partner Accountant",
      document: "management report",
      party: "operations manager",
      issue: "a financial explanation that has been misunderstood",
      process: "monthly business review",
      metric: "decision turnaround time",
      control: "financial review before distribution",
      system: "reporting and presentation system",
      evidence: "source analysis and management report",
      risk: "a poor business decision based on misunderstood numbers",
      vocab: ["financial result","variance","recommendation","assumption","clarify","impact","trend","forecast","stakeholder","business decision"]
    }
  ];

  const money = n => "$" + n.toLocaleString("en-US");

  function build25(a, areaIndex) {
    const base = 18000 + areaIndex * 2500;
    const actual = base + 4200 + areaIndex * 300;
    const adjustment = 1250 + areaIndex * 125;
    const opening = 42000 + areaIndex * 3000;
    const payment = 13750 + areaIndex * 500;

    return [
      {
        type:"investigate",
        title:"Unexpected Difference",
        situation:`While reviewing the ${a.document}, you find ${a.issue}. The supporting information does not immediately explain the difference.`,
        question:`As the ${a.role}, what would you investigate first, and what evidence would you request?`,
        counterargument:`${a.party} says the difference is probably minor and asks you to continue without investigating it.`,
        challenge:"Explain why the issue should or should not be investigated before the process continues."
      },
      {
        type:"investigate",
        title:"Missing Documentation",
        situation:`A transaction affecting the ${a.document} has been recorded, but the expected ${a.evidence} is missing.`,
        question:"What steps would you take before accepting the transaction as properly supported?",
        counterargument:"A manager says the transaction is legitimate and that documentation can be added later.",
        challenge:"Respond professionally and explain what you need before proceeding."
      },
      {
        type:"investigate",
        title:"Conflicting Information",
        situation:`The ${a.system} shows one amount, while the supporting documentation shows another amount.`,
        question:"How would you determine which amount is correct?",
        counterargument:"A colleague suggests using the system amount because it is already recorded.",
        challenge:"Explain your investigation plan and how you would document the conclusion."
      },
      {
        type:"investigate",
        title:"Repeated Exception",
        situation:`The same type of problem has appeared three times during the ${a.process}.`,
        question:"Would you treat this as an isolated error or a process problem? Explain.",
        counterargument:"The process owner says each case was small and unrelated.",
        challenge:"Explain what additional evidence would help you decide."
      },
      {
        type:"investigate",
        title:"Possible Control Failure",
        situation:`A transaction appears to have bypassed the normal ${a.control}.`,
        question:"What would you check before deciding whether the control failed?",
        counterargument:"The business team says the control slows work down and was intentionally bypassed.",
        challenge:"Explain the accounting and business risks in professional language."
      },

      {
        type:"explain",
        title:"Explain the Variance",
        situation:`The reported amount was expected to be ${money(base)}, but the actual amount is ${money(actual)}.`,
        question:"How would you explain the difference to a manager who does not work in accounting?",
        counterargument:"The manager says the difference is too small to discuss.",
        challenge:"Explain whether the variance is meaningful and what additional context should be considered."
      },
      {
        type:"explain",
        title:"Explain a Delay",
        situation:`The ${a.process} cannot be completed on time because necessary ${a.evidence} has not been received.`,
        question:`How would you explain the delay to ${a.party} without sounding defensive?`,
        counterargument:"The stakeholder says accounting should finish on time regardless of missing information.",
        challenge:"Respond professionally and set a realistic next step."
      },
      {
        type:"explain",
        title:"Explain the Risk",
        situation:`You identify a potential ${a.risk} during your review.`,
        question:"How would you explain the risk, its possible impact, and the action you recommend?",
        counterargument:"A manager asks you to describe only the numbers and avoid discussing risk.",
        challenge:"Explain why the risk information is or is not important for the decision."
      },
      {
        type:"explain",
        title:"Explain a Correction",
        situation:`You discover that an earlier accounting amount requires a ${money(adjustment)} correction.`,
        question:"How would you explain the correction clearly to a stakeholder?",
        counterargument:"The stakeholder asks whether the correction can wait until next month.",
        challenge:"Explain the timing considerations without assuming a specific company's accounting policy."
      },
      {
        type:"explain",
        title:"Explain the KPI",
        situation:`Management is reviewing ${a.metric}, but several people in the meeting interpret the number differently.`,
        question:`How would you explain ${a.metric} in plain business English and connect it to a decision?`,
        counterargument:"A manager says the KPI speaks for itself and does not need explanation.",
        challenge:"Explain why context may change how a KPI should be interpreted."
      },

      {
        type:"recommend",
        title:"Improve the Process",
        situation:`The ${a.process} requires several manual steps and errors are becoming more frequent.`,
        question:"What improvement would you recommend, and how would you justify the change?",
        counterargument:"The process owner says changing the process would take too much time.",
        challenge:"Present a practical improvement that balances accuracy and efficiency."
      },
      {
        type:"recommend",
        title:"Prioritize the Work",
        situation:`You have several urgent requests, but completing all of them today could weaken the review of the ${a.document}.`,
        question:"How would you prioritize the work?",
        counterargument:"Your manager says every request should be treated as equally urgent.",
        challenge:"Recommend priorities and explain the business reasoning."
      },
      {
        type:"recommend",
        title:"Automation Proposal",
        situation:`A software tool could automate part of the ${a.process}, but it would still require human review.`,
        question:"Would you recommend automation? Explain the benefits and risks.",
        counterargument:"A colleague says automation means the accounting team would no longer need to review the work.",
        challenge:"Respond and explain where professional judgment is still necessary."
      },
      {
        type:"recommend",
        title:"Training Gap",
        situation:`Several employees misunderstand an important step in the ${a.process}, causing repeated corrections.`,
        question:"What training or process change would you recommend?",
        counterargument:"A manager says employees should simply read the existing policy.",
        challenge:"Offer a practical solution and explain why it may reduce future errors."
      },
      {
        type:"recommend",
        title:"Escalation Decision",
        situation:`You have not received the information needed to resolve ${a.issue}, and the reporting deadline is approaching.`,
        question:"At what point would you escalate the issue, and what would you communicate?",
        counterargument:"A colleague says escalation could damage the relationship with the stakeholder.",
        challenge:"Explain how to escalate professionally without creating unnecessary conflict."
      },

      {
        type:"calculate",
        title:"Revised Amount",
        situation:`A reported balance is ${money(base)}. A verified adjustment of ${money(adjustment)} must be added.`,
        question:"What is the revised amount, and how would you explain the adjustment?",
        counterargument:"A stakeholder asks whether the original number can stay in the report because the difference is small.",
        challenge:"Give the calculation and explain how you would respond.",
        technicalAnswer:{expected:base+adjustment,tolerance:0,unit:"USD"}
      },
      {
        type:"calculate",
        title:"Remaining Balance",
        situation:`An opening amount is ${money(opening)} and a ${money(payment)} payment has been applied.`,
        question:"What balance remains? Explain the result in a complete business sentence.",
        counterargument:"Someone believes the remaining balance should be based on the payment date rather than the recorded amount.",
        challenge:"State the calculation and identify what additional information, if any, you would verify.",
        technicalAnswer:{expected:opening-payment,tolerance:0,unit:"USD"}
      },
      {
        type:"calculate",
        title:"Budget Variance Percentage",
        situation:`The planned amount was ${money(base)} and the actual amount was ${money(actual)}.`,
        question:"Approximately what percentage is actual above plan? Explain what the percentage means.",
        counterargument:"A manager says only the dollar difference matters.",
        challenge:"Calculate the percentage variance and explain why both views may be useful.",
        technicalAnswer:{expected:Number((((actual-base)/base)*100).toFixed(1)),tolerance:0.2,unit:"percent"}
      },
      {
        type:"calculate",
        title:"Ten Percent Reduction",
        situation:`Management asks what a 10% reduction would mean for an amount of ${money(base)}.`,
        question:"Calculate the reduction and the resulting amount.",
        counterargument:"A stakeholder says a 10% reduction always means subtracting $10.",
        challenge:"Correct the misunderstanding professionally and explain the calculation.",
        technicalAnswer:{expected:Number((base*0.90).toFixed(2)),tolerance:0.01,unit:"USD"}
      },
      {
        type:"calculate",
        title:"Percentage of Total",
        situation:`A reviewed item of ${money(adjustment)} is part of a total of ${money(base)}.`,
        question:"Approximately what percentage of the total does the item represent?",
        counterargument:"A manager says percentages are unnecessary because the dollar amount is already known.",
        challenge:"Calculate the percentage and explain what the percentage adds to the discussion.",
        technicalAnswer:{expected:Number(((adjustment/base)*100).toFixed(1)),tolerance:0.2,unit:"percent"}
      },

      {
        type:"disagree",
        title:"Skip the Control",
        situation:`A senior manager asks you to skip the normal ${a.control} so the ${a.process} can finish faster.`,
        question:"How would you respond?",
        counterargument:"The manager says the deadline is more important than the control this time.",
        challenge:"You must disagree professionally, explain the risk, and offer a workable alternative."
      },
      {
        type:"disagree",
        title:"Use Unsupported Information",
        situation:`A stakeholder asks you to accept an amount even though the expected ${a.evidence} is unavailable.`,
        question:"Would you accept it? Explain your position.",
        counterargument:"The stakeholder says everyone involved already knows the amount is correct.",
        challenge:"Disagree professionally if appropriate and propose a way to obtain adequate support."
      },
      {
        type:"disagree",
        title:"Hide the Problem",
        situation:`A manager suggests leaving ${a.issue} out of a discussion because it may create difficult questions.`,
        question:"How would you respond?",
        counterargument:"The manager says the issue can be fixed quietly after the meeting.",
        challenge:"State your professional position, explain the risk, and suggest a transparent next step."
      },
      {
        type:"disagree",
        title:"Rush the Review",
        situation:`You are asked to approve the ${a.document} before completing the normal review.`,
        question:"What would you say to the person requesting approval?",
        counterargument:"They say there has never been a problem before, so the review is unnecessary today.",
        challenge:"Disagree professionally and propose a realistic compromise."
      },
      {
        type:"disagree",
        title:"Change the Classification",
        situation:`A manager asks whether an amount can be classified differently because the current presentation makes performance look worse.`,
        question:"How would you handle the request?",
        counterargument:"The manager says the total result is the same, so classification should not matter.",
        challenge:"Explain why classification can matter and defend an appropriate accounting process without assuming facts not provided."
      }
    ];
  }

  const scenarios = [];

  areas.forEach((area, areaIndex) => {
    build25(area, areaIndex).forEach((scenario, index) => {
      scenarios.push({
        id:`acct-${area.id}-${String(index + 1).padStart(2,"0")}`,
        area:area.id,
        areaLabel:area.label,
        role:area.role,
        level:index < 10 ? "B1" : index < 20 ? "B2" : "C1",
        type:scenario.type,
        title:scenario.title,
        situation:scenario.situation,
        question:scenario.question,
        counterargument:scenario.counterargument,
        challenge:scenario.challenge,
        technicalAnswer:scenario.technicalAnswer || null,
        mustDisagree:scenario.type === "disagree",
        accountingVocabulary:area.vocab.slice(index % 5, index % 5 + 5).length === 5
          ? area.vocab.slice(index % 5, index % 5 + 5)
          : [...area.vocab.slice(index % 5), ...area.vocab].slice(0,5),
        gradingFocus:[
          "Clear professional communication",
          "Accounting vocabulary",
          "Reasoning and support",
          "Response to the scenario",
          scenario.type === "disagree"
            ? "Professional disagreement"
            : scenario.type === "calculate"
              ? "Calculation and explanation"
              : "Complete answer"
        ]
      });
    });
  });

  window.LCEAccountingScenarioMeta = {
    title:"Accounting Workplace Simulator",
    total:scenarios.length,
    areas:areas.map(area => ({
      id:area.id,
      label:area.label,
      role:area.role
    }))
  };

  window.LCEAccountingScenarios = scenarios;
})();
