(() => {
"use strict";

window.LCEAccountingWorkbook = {
  title: "Accounting English: Real-World Workbook",
  subtitle: "Professional English for Accountants · B1–C1",
  simulator: "/activities/accounting-workplace-simulator.html",
  units: [

{
  id:"bookkeeping",
  number:1,
  title:"Accounting & Bookkeeping",
  simulatorArea:"bookkeeping",
  objectives:[
    "Describe basic accounting records and transactions.",
    "Use debit, credit, asset, liability and equity correctly.",
    "Explain a journal-entry problem in professional English."
  ],
  vocabulary:[
    {term:"asset",pron:"AS-set",meaning:"something valuable that a company owns or controls",example:"Cash, equipment and accounts receivable are company assets."},
    {term:"liability",pron:"lie-uh-BIL-uh-tee",meaning:"money or another obligation that a company owes",example:"A bank loan is recorded as a liability."},
    {term:"equity",pron:"EK-wuh-tee",meaning:"the owners' remaining interest in a business after liabilities are deducted from assets",example:"The balance sheet shows total assets, liabilities and equity."},
    {term:"debit",pron:"DEB-it",meaning:"an entry on the left side of an accounting record",example:"The accountant posted a debit to the expense account."},
    {term:"credit",pron:"KRED-it",meaning:"an entry on the right side of an accounting record",example:"The journal entry included a credit to cash."},
    {term:"ledger",pron:"LEJ-er",meaning:"the accounting record that groups transactions by account",example:"She reviewed the general ledger before closing the month."},
    {term:"journal entry",pron:"JUR-nuhl EN-tree",meaning:"a formal accounting record of a business transaction",example:"We need a journal entry to record the adjustment."},
    {term:"trial balance",pron:"TRY-uhl BAL-uhns",meaning:"a report listing account balances to help check whether debits and credits are in balance",example:"The trial balance was reviewed before the financial statements were prepared."}
  ],
  reading:{
    title:"A Posting Error",
    text:"During the monthly close, Maya notices that a $12,500 equipment purchase was posted to office supplies expense. The invoice and purchase order clearly describe computer servers that will be used for several years. Maya checks the general ledger, confirms the original journal entry and prepares a correction for review. Before posting anything, she sends the supporting documents to the senior accountant and explains why the current classification may distort both expenses and assets."
  },
  comprehension:[
    "What transaction was recorded incorrectly?",
    "What documents did Maya check?",
    "Why could the incorrect classification affect the financial statements?"
  ],
  dialogue:[
    ["Senior Accountant","What did you find in the ledger?"],
    ["Maya","A $12,500 server purchase was posted to office supplies expense."],
    ["Senior Accountant","Have you verified the source documents?"],
    ["Maya","Yes. The invoice and purchase order both identify computer servers."],
    ["Senior Accountant","What do you recommend?"],
    ["Maya","I recommend correcting the classification after the supporting documentation is reviewed."]
  ],
  writing:"Write a short message to a senior accountant explaining an incorrectly posted transaction and recommending the next step.",
  speaking:"Explain a journal-entry error using this structure: problem → evidence → impact → recommendation.",
  calculation:{
    prompt:"Assets are $240,000 and liabilities are $155,000. What is equity?",
    answer:"$85,000"
  }
},

{
  id:"accounts-payable",
  number:2,
  title:"Accounts Payable",
  simulatorArea:"accounts-payable",
  objectives:[
    "Discuss supplier invoices and payment terms.",
    "Explain why an invoice cannot be paid yet.",
    "Handle an overdue-payment conversation professionally."
  ],
  vocabulary:[
    {term:"accounts payable",pron:"uh-KOUNTS PAY-uh-buhl",meaning:"money a company owes to suppliers for goods or services already received",example:"Accounts payable reviews invoices before payment."},
    {term:"invoice",pron:"IN-voys",meaning:"a document requesting payment for goods or services",example:"The supplier sent the invoice yesterday."},
    {term:"purchase order",pron:"PUR-chuhs OR-der",meaning:"a formal document authorizing a purchase",example:"The invoice amount does not match the purchase order."},
    {term:"payment terms",pron:"PAY-muhnt TERMZ",meaning:"the agreed rules about when and how an invoice must be paid",example:"The contract specifies payment terms of 30 days."},
    {term:"due date",pron:"DOO dayt",meaning:"the date by which payment is expected",example:"The invoice due date is September 30."},
    {term:"three-way match",pron:"THREE-way match",meaning:"a control comparing the purchase order, receiving information and supplier invoice",example:"The invoice failed the three-way match because the quantity was different."},
    {term:"approval",pron:"uh-PROO-vuhl",meaning:"formal permission to continue with a transaction or payment",example:"We cannot release payment without manager approval."},
    {term:"remittance",pron:"rih-MIT-uhns",meaning:"money sent as payment, or information explaining a payment",example:"We sent the supplier the remittance information after payment."}
  ],
  reading:{
    title:"The Overdue Supplier Invoice",
    text:"A supplier contacts Daniel about a $28,500 invoice that is 15 days overdue. Daniel checks the accounts-payable system and sees that the invoice was received on time, but the purchasing manager has not approved it. The purchase order agrees with the invoice, and the receiving record confirms delivery. Daniel tells the supplier that he is investigating the approval delay and gives a realistic date for an update instead of promising immediate payment."
  },
  comprehension:[
    "Why has the invoice not been paid?",
    "Which documents already agree?",
    "Why does Daniel avoid promising immediate payment?"
  ],
  dialogue:[
    ["Supplier","Our invoice is already 15 days overdue."],
    ["Daniel","I understand your concern. I am checking the approval status now."],
    ["Supplier","Can you guarantee payment today?"],
    ["Daniel","I cannot guarantee that yet, but the invoice and receiving records match."],
    ["Supplier","When will you update us?"],
    ["Daniel","I will contact the approver today and send you an update by 3 p.m. tomorrow."]
  ],
  writing:"Write an email to a supplier explaining that payment is delayed because internal approval is still pending.",
  speaking:"Respond to a supplier who is frustrated about an overdue invoice. Be professional and avoid making a promise you cannot guarantee.",
  calculation:{
    prompt:"An invoice is $28,500. A valid credit note reduces it by $3,200. What amount remains payable?",
    answer:"$25,300"
  }
},

{
  id:"accounts-receivable",
  number:3,
  title:"Accounts Receivable",
  simulatorArea:"accounts-receivable",
  objectives:[
    "Discuss overdue customer balances.",
    "Use collection and credit vocabulary.",
    "Negotiate a professional payment follow-up."
  ],
  vocabulary:[
    {term:"accounts receivable",pron:"uh-KOUNTS ree-SEE-vuh-buhl",meaning:"money customers owe a company for sales already made",example:"Accounts receivable increased after a strong month of credit sales."},
    {term:"outstanding balance",pron:"out-STAN-ding BAL-uhns",meaning:"an amount that is still unpaid",example:"The customer has an outstanding balance of $9,400."},
    {term:"aging report",pron:"AY-jing ree-PORT",meaning:"a report grouping unpaid customer balances by how long they have been outstanding",example:"The aging report shows several invoices over 60 days old."},
    {term:"collection",pron:"kuh-LEK-shuhn",meaning:"the process of obtaining money that customers owe",example:"The collection team contacted the customer about the overdue invoice."},
    {term:"credit terms",pron:"KRED-it TERMZ",meaning:"conditions that determine when a customer must pay",example:"The customer has 45-day credit terms."},
    {term:"credit limit",pron:"KRED-it LIM-it",meaning:"the maximum amount of credit a company allows a customer to use",example:"The new order would put the customer above its credit limit."},
    {term:"overdue",pron:"oh-ver-DOO",meaning:"not paid or completed by the required date",example:"Three invoices are now overdue."},
    {term:"bad debt",pron:"BAD det",meaning:"money owed by a customer that may not be collected",example:"The company recorded an allowance for possible bad debt."}
  ],
  reading:{
    title:"A Customer Requests More Time",
    text:"A customer owes $42,000 across four invoices, and the oldest invoice is now 70 days overdue. The customer asks for another 30 days because of a temporary cash-flow problem. Sofia reviews the customer's payment history and sees that the company has usually paid on time. She does not approve new terms herself. Instead, she summarizes the account, identifies the risk and sends a recommendation to the credit manager."
  },
  comprehension:[
    "How much does the customer owe?",
    "What positive information does Sofia find?",
    "Why does Sofia send a recommendation instead of approving the request herself?"
  ],
  dialogue:[
    ["Customer","We need another 30 days to pay the balance."],
    ["Sofia","Thank you for explaining the situation. I am reviewing your account history."],
    ["Customer","Can you approve the extension?"],
    ["Sofia","I can prepare the analysis, but the credit manager must approve any change in terms."],
    ["Customer","What happens next?"],
    ["Sofia","I will submit the recommendation today and update you when I receive a decision."]
  ],
  writing:"Write a payment follow-up email that is firm but professional.",
  speaking:"Explain whether you would recommend extending a customer's payment terms and what evidence supports your recommendation.",
  calculation:{
    prompt:"A customer owes $42,000 and pays $15,500. What outstanding balance remains?",
    answer:"$26,500"
  }
},

{
  id:"expenses",
  number:4,
  title:"Expenses & Reimbursements",
  simulatorArea:"expenses",
  objectives:[
    "Discuss receipts, expense reports and company policy.",
    "Ask for missing documentation professionally.",
    "Explain why an expense needs additional review."
  ],
  vocabulary:[
    {term:"expense report",pron:"ek-SPENS ree-PORT",meaning:"a document listing business costs paid by an employee or company card",example:"Please submit your expense report by Friday."},
    {term:"reimbursement",pron:"ree-im-BURS-muhnt",meaning:"money paid back to someone who personally paid an approved business cost",example:"Her travel reimbursement was processed this week."},
    {term:"receipt",pron:"rih-SEET",meaning:"a document showing that something was purchased and paid for",example:"The hotel receipt is missing from the expense report."},
    {term:"business purpose",pron:"BIZ-nuhs PUR-puhs",meaning:"the work-related reason for an expense",example:"Employees must explain the business purpose of client meals."},
    {term:"corporate card",pron:"KOR-puh-rit kard",meaning:"a company payment card used for approved business expenses",example:"He used the corporate card for the hotel reservation."},
    {term:"allowable",pron:"uh-LOW-uh-buhl",meaning:"permitted under a rule or policy",example:"Taxi costs to the airport are allowable under the travel policy."},
    {term:"documentation",pron:"dok-yuh-men-TAY-shuhn",meaning:"records or evidence supporting a transaction or decision",example:"Accounting requested additional documentation for the expense."},
    {term:"policy",pron:"POL-uh-see",meaning:"an organization's official rule or procedure",example:"The expense policy limits meal costs to $75 per person."}
  ],
  reading:{
    title:"The Missing Receipt",
    text:"Emma reviews a travel expense report and notices a $620 hotel charge without a receipt. The employee explains that the hotel emailed the receipt to an old address and asks Emma to approve the report because the trip was clearly for business. Emma confirms the trip occurred but explains that business purpose and proof of travel do not automatically replace required expense documentation. She asks the employee to request a duplicate hotel receipt."
  },
  comprehension:[
    "What document is missing?",
    "What information can Emma already confirm?",
    "What does Emma ask the employee to do?"
  ],
  dialogue:[
    ["Employee","The hotel receipt is missing, but everyone knows I attended the conference."],
    ["Emma","I can confirm the business trip, but we still need support for the hotel charge."],
    ["Employee","Can you approve it this time?"],
    ["Emma","I would prefer to complete the documentation first."],
    ["Employee","What should I do?"],
    ["Emma","Please request a duplicate receipt from the hotel and attach it to the report."]
  ],
  writing:"Write a short message requesting missing documentation for an employee expense.",
  speaking:"Politely explain why an expense cannot be approved yet and offer a practical solution.",
  calculation:{
    prompt:"An employee claims $1,480 of travel expenses. A $220 personal charge must be removed. What is the reimbursable amount?",
    answer:"$1,260"
  }
},

{
  id:"cash-flow",
  number:5,
  title:"Cash Flow",
  simulatorArea:"cash-flow",
  objectives:[
    "Explain cash inflows, outflows and liquidity.",
    "Discuss short-term cash pressure.",
    "Differentiate profit from cash availability."
  ],
  vocabulary:[
    {term:"cash flow",pron:"KASH floh",meaning:"the movement of money into and out of a business",example:"Strong sales do not always produce strong cash flow immediately."},
    {term:"inflow",pron:"IN-floh",meaning:"money entering a business",example:"Customer payments are an important cash inflow."},
    {term:"outflow",pron:"OUT-floh",meaning:"money leaving a business",example:"Payroll is one of the company's largest cash outflows."},
    {term:"liquidity",pron:"lih-KWID-uh-tee",meaning:"the ability to obtain enough cash to meet short-term obligations",example:"Management is monitoring liquidity carefully this quarter."},
    {term:"working capital",pron:"WUR-king KAP-uh-tuhl",meaning:"short-term resources available to support normal business operations",example:"Slow customer payments can put pressure on working capital."},
    {term:"cash reserve",pron:"KASH rih-ZURV",meaning:"money kept available for unexpected needs or future obligations",example:"The company used part of its cash reserve during the slowdown."},
    {term:"cash forecast",pron:"KASH FOR-kast",meaning:"an estimate of future cash receipts and payments",example:"The 13-week cash forecast shows a possible shortfall in October."},
    {term:"shortfall",pron:"SHORT-fawl",meaning:"an amount by which available money or results are less than what is needed",example:"The forecast identifies a $75,000 cash shortfall next month."}
  ],
  reading:{
    title:"Profitable but Short of Cash",
    text:"A company reports a profitable quarter, but its bank balance has fallen sharply. Revenue increased because several large customers placed orders on 60-day credit terms. At the same time, the company paid suppliers, salaries and a large annual insurance premium. The finance manager asks Leo to explain why profit increased while cash decreased. Leo prepares a simple bridge showing receivables growth, major cash outflows and the expected timing of customer collections."
  },
  comprehension:[
    "Why did revenue increase?",
    "Why has cash decreased?",
    "What does Leo prepare for the finance manager?"
  ],
  dialogue:[
    ["Finance Manager","How can we be profitable and still have less cash?"],
    ["Leo","A large part of this quarter's revenue has not been collected yet."],
    ["Finance Manager","What else affected cash?"],
    ["Leo","We also paid suppliers, payroll and the annual insurance premium."],
    ["Finance Manager","What should we watch next?"],
    ["Leo","We should monitor customer collections and update the short-term cash forecast."]
  ],
  writing:"Write a short management explanation describing why profit and cash can move differently.",
  speaking:"Explain a cash-flow problem to a non-accountant using simple business English.",
  calculation:{
    prompt:"Opening cash is $95,000. Inflows are $62,000 and outflows are $118,000. What is closing cash?",
    answer:"$39,000"
  }
},

{
  id:"budgeting",
  number:6,
  title:"Budgeting & Forecasting",
  simulatorArea:"budgeting",
  objectives:[
    "Describe budgets, forecasts and variances.",
    "Explain why actual results differ from plan.",
    "Present a revised forecast professionally."
  ],
  vocabulary:[
    {term:"budget",pron:"BUJ-it",meaning:"a financial plan for a future period",example:"The department's annual budget is $1.2 million."},
    {term:"forecast",pron:"FOR-kast",meaning:"an updated estimate of what is expected to happen financially",example:"The latest forecast includes higher shipping costs."},
    {term:"variance",pron:"VAIR-ee-uhns",meaning:"the difference between an expected amount and the actual result",example:"We need to explain the unfavorable expense variance."},
    {term:"actual",pron:"AK-choo-uhl",meaning:"the amount or result that really happened",example:"Actual spending was higher than planned."},
    {term:"projection",pron:"pruh-JEK-shuhn",meaning:"an estimate of a future financial result based on assumptions",example:"The sales projection assumes 8% growth."},
    {term:"assumption",pron:"uh-SUMP-shuhn",meaning:"an idea or estimate accepted as a basis for planning",example:"The forecast uses a fuel-price assumption of $4 per gallon."},
    {term:"cost center",pron:"KOST sen-ter",meaning:"a department or organizational area whose costs are tracked separately",example:"The software subscription is charged to the IT cost center."},
    {term:"overspend",pron:"OH-ver-spend",meaning:"to spend more than the planned or approved amount",example:"The project is likely to overspend its travel budget."}
  ],
  reading:{
    title:"The Software Budget Variance",
    text:"The IT department budgeted $85,000 for software during the quarter, but actual spending reached $103,000. The biggest difference came from an unplanned cybersecurity tool purchased after a security review. The finance business partner does not simply report an $18,000 unfavorable variance. She separates recurring subscription increases from the one-time security purchase and asks the IT manager whether the new tool should be included in the next forecast."
  },
  comprehension:[
    "How much was budgeted?",
    "What was the main reason for the variance?",
    "Why does the finance business partner separate recurring and one-time costs?"
  ],
  dialogue:[
    ["IT Manager","Why are we showing such a large unfavorable variance?"],
    ["Accountant","Actual software spending is $18,000 above budget."],
    ["IT Manager","Was all of that normal subscription growth?"],
    ["Accountant","No. A significant part came from the unplanned cybersecurity purchase."],
    ["IT Manager","What do you recommend?"],
    ["Accountant","We should separate the one-time cost and update the forecast for recurring expenses."]
  ],
  writing:"Write a variance explanation for a manager using planned amount, actual amount, reason and next action.",
  speaking:"Explain a budget variance without simply reading the numbers.",
  calculation:{
    prompt:"Budget is $85,000 and actual spending is $103,000. What is the dollar variance and approximately what percentage is actual above budget?",
    answer:"$18,000 unfavorable; approximately 21.2% above budget"
  }
},

{
  id:"financial-statements",
  number:7,
  title:"Financial Statements",
  simulatorArea:"financial-statements",
  objectives:[
    "Discuss the balance sheet, income statement and cash-flow statement.",
    "Explain revenue, expenses and profit.",
    "Present financial results to a manager."
  ],
  vocabulary:[
    {term:"balance sheet",pron:"BAL-uhns sheet",meaning:"a financial statement showing assets, liabilities and equity at a particular date",example:"Cash and accounts receivable appear on the balance sheet."},
    {term:"income statement",pron:"IN-kum STAYT-muhnt",meaning:"a financial statement showing revenue, expenses and profit or loss over a period",example:"The income statement shows stronger operating profit this quarter."},
    {term:"cash flow statement",pron:"KASH floh STAYT-muhnt",meaning:"a financial statement showing how cash changed through operating, investing and financing activities",example:"The cash flow statement explains the decrease in cash."},
    {term:"revenue",pron:"REV-uh-noo",meaning:"income earned from selling goods or services before expenses are deducted",example:"Revenue increased 12% compared with last year."},
    {term:"expense",pron:"ek-SPENS",meaning:"a cost incurred while operating a business",example:"Freight expense increased because shipping rates rose."},
    {term:"profit",pron:"PROF-it",meaning:"the amount remaining when expenses are lower than revenue",example:"The company reported a profit of $340,000."},
    {term:"gross margin",pron:"GROHS MAR-jin",meaning:"the percentage of revenue remaining after direct costs of sales are deducted",example:"Gross margin decreased because material costs increased."},
    {term:"net income",pron:"NET IN-kum",meaning:"the final profit after expenses, interest and taxes are included",example:"Net income improved despite lower revenue."}
  ],
  reading:{
    title:"Explaining the Quarter",
    text:"Revenue increased by 9% during the quarter, but net income decreased. The accounting team finds three important reasons: raw-material costs increased, freight costs rose and the company spent more on a product launch. Management initially focuses only on the revenue growth. Priya prepares a short presentation showing how each cost affected gross margin and net income. She also distinguishes temporary launch costs from continuing cost pressure."
  },
  comprehension:[
    "What happened to revenue?",
    "Why did net income decrease?",
    "Why does Priya separate temporary and continuing costs?"
  ],
  dialogue:[
    ["CFO","Revenue is up, so why is profit lower?"],
    ["Priya","Revenue grew 9%, but several costs increased faster than sales."],
    ["CFO","Which costs had the biggest effect?"],
    ["Priya","Raw materials, freight and the product launch were the main drivers."],
    ["CFO","Are all of those costs recurring?"],
    ["Priya","No. Part of the product-launch spending is temporary."]
  ],
  writing:"Write a three-paragraph management summary covering revenue, costs and profit.",
  speaking:"Present the most important changes in a company's financial results in under two minutes.",
  calculation:{
    prompt:"Revenue is $480,000 and total expenses are $365,000. What is profit?",
    answer:"$115,000"
  }
},

{
  id:"bank-reconciliation",
  number:8,
  title:"Bank Reconciliation",
  simulatorArea:"bank-reconciliation",
  objectives:[
    "Discuss differences between bank and ledger balances.",
    "Explain outstanding and unmatched transactions.",
    "Describe reconciliation steps clearly."
  ],
  vocabulary:[
    {term:"bank reconciliation",pron:"BANK rek-un-sil-ee-AY-shuhn",meaning:"the process of comparing accounting records with a bank statement and explaining differences",example:"The bank reconciliation identified two missing fees."},
    {term:"bank statement",pron:"BANK STAYT-muhnt",meaning:"a bank's record of activity and balance in an account",example:"The bank statement shows a closing balance of $74,300."},
    {term:"ledger balance",pron:"LEJ-er BAL-uhns",meaning:"the cash balance recorded in the company's accounting system",example:"The ledger balance is different from the bank balance."},
    {term:"outstanding check",pron:"out-STAN-ding chek",meaning:"a check recorded by the company that has not yet cleared the bank",example:"Two outstanding checks explain part of the difference."},
    {term:"deposit in transit",pron:"dih-POZ-it in TRAN-zit",meaning:"a deposit recorded by the company that the bank has not yet processed",example:"Yesterday's deposit is still a deposit in transit."},
    {term:"bank fee",pron:"BANK fee",meaning:"an amount charged by a bank for a service",example:"A $45 bank fee had not been recorded in the ledger."},
    {term:"unreconciled",pron:"un-REK-un-siled",meaning:"not yet matched or explained during a reconciliation",example:"Three transactions remain unreconciled."},
    {term:"cleared",pron:"kleerd",meaning:"processed and completed by the bank",example:"The payment cleared the bank on Monday."}
  ],
  reading:{
    title:"The Unmatched Withdrawal",
    text:"During the monthly bank reconciliation, Alex finds a $7,850 withdrawal on the bank statement that does not appear in the general ledger. He first checks whether it is a bank fee, an automatic payment or a transaction recorded under a different date. When he cannot identify it, he contacts treasury and obtains the bank reference number. The investigation shows that it was a legitimate insurance payment that had not been posted because of an interface error."
  },
  comprehension:[
    "What difference does Alex identify?",
    "What possibilities does he check first?",
    "What caused the transaction to be missing from the ledger?"
  ],
  dialogue:[
    ["Controller","Why is the reconciliation still open?"],
    ["Alex","There is a $7,850 bank withdrawal that is not in the ledger."],
    ["Controller","Have you identified it?"],
    ["Alex","Yes. It is a legitimate insurance payment."],
    ["Controller","Why was it missing?"],
    ["Alex","An interface error prevented the transaction from posting to the ledger."]
  ],
  writing:"Write a reconciliation note explaining an unmatched transaction, your investigation and the resolution.",
  speaking:"Explain a bank reconciliation difference to a controller in clear chronological order.",
  calculation:{
    prompt:"Ledger cash is $76,900. An unrecorded bank fee of $150 must be deducted. What is the adjusted ledger balance?",
    answer:"$76,750"
  }
},

{
  id:"tax-compliance",
  number:9,
  title:"Taxes & Compliance",
  simulatorArea:"tax-compliance",
  objectives:[
    "Discuss tax documents and filing deadlines.",
    "Request missing support professionally.",
    "Explain compliance risk without giving unsupported tax advice."
  ],
  vocabulary:[
    {term:"tax return",pron:"TAKS rih-TURN",meaning:"a formal document reporting information required by a tax authority",example:"The tax return must be filed before the deadline."},
    {term:"filing",pron:"FYE-ling",meaning:"the act of officially submitting a required document",example:"The filing is scheduled for next week."},
    {term:"taxable",pron:"TAKS-uh-buhl",meaning:"subject to tax under the applicable rules",example:"The team is confirming whether the payment is taxable."},
    {term:"deduction",pron:"dih-DUK-shuhn",meaning:"an amount that may reduce the value used to calculate tax when rules allow it",example:"The tax advisor requested support for the deduction."},
    {term:"compliance",pron:"kum-PLY-uhns",meaning:"following applicable laws, rules or required procedures",example:"The company performs regular tax-compliance reviews."},
    {term:"deadline",pron:"DED-line",meaning:"the latest time or date by which something must be completed",example:"The filing deadline is approaching."},
    {term:"workpaper",pron:"WURK-pay-per",meaning:"a document used to support an accounting or tax calculation",example:"The tax workpaper explains how the amount was calculated."},
    {term:"supporting document",pron:"suh-PORT-ing DOK-yuh-muhnt",meaning:"a record used as evidence for a reported amount or conclusion",example:"The team requested supporting documents for the transaction."}
  ],
  reading:{
    title:"A Filing Deadline Approaches",
    text:"The quarterly tax filing is due in four business days, but the team is still missing support for several transactions. Rather than guessing, Nina prepares a list of open items, identifies which amounts could affect the filing and assigns an owner to each request. She also tells the tax manager which information may not arrive before the internal review deadline. Her communication separates confirmed facts from questions that still require specialist advice."
  },
  comprehension:[
    "How much time remains before the filing deadline?",
    "What does Nina do with the open items?",
    "Why does she separate confirmed facts from questions requiring specialist advice?"
  ],
  dialogue:[
    ["Tax Manager","Are we ready to file?"],
    ["Nina","Most of the work is complete, but several transactions still need support."],
    ["Tax Manager","Can we estimate the missing information?"],
    ["Nina","I would prefer not to assume facts that have not been verified."],
    ["Tax Manager","What is your next step?"],
    ["Nina","I have assigned each open item and highlighted which ones could affect the filing."]
  ],
  writing:"Write a status update about missing documents before a tax or compliance deadline.",
  speaking:"Explain a compliance issue while clearly separating known facts, risks and questions requiring specialist review.",
  calculation:{
    prompt:"A filing includes $120,000 of transactions. $18,000 still requires documentation. What percentage of the total is still unsupported?",
    answer:"15%"
  }
},

{
  id:"audit-controls",
  number:10,
  title:"Audits & Internal Controls",
  simulatorArea:"audit-controls",
  objectives:[
    "Communicate with auditors professionally.",
    "Discuss evidence, controls and deficiencies.",
    "Explain why documentation and segregation of duties matter."
  ],
  vocabulary:[
    {term:"audit",pron:"AW-dit",meaning:"a structured examination of financial information, records or controls",example:"The external audit begins next Monday."},
    {term:"internal control",pron:"in-TUR-nuhl kun-TROHL",meaning:"a process designed to reduce risk and help ensure reliable operations or reporting",example:"Manager approval is an important internal control."},
    {term:"audit evidence",pron:"AW-dit EV-uh-duhns",meaning:"information used by an auditor to support a conclusion",example:"The auditor requested evidence that the review occurred."},
    {term:"materiality",pron:"muh-teer-ee-AL-uh-tee",meaning:"the importance of an amount or issue in influencing decisions about financial information",example:"The audit team considers both amount and context when assessing materiality."},
    {term:"sample",pron:"SAM-puhl",meaning:"a smaller group of items selected from a larger population for testing",example:"The auditor selected a sample of 25 invoices."},
    {term:"control deficiency",pron:"kun-TROHL dih-FISH-uhn-see",meaning:"a weakness in the design or operation of a control",example:"The missing approval may indicate a control deficiency."},
    {term:"segregation of duties",pron:"seg-rih-GAY-shuhn uhv DOO-teez",meaning:"dividing responsibilities so one person does not control every important step of a transaction",example:"Segregation of duties reduces the risk of unauthorized payments."},
    {term:"audit trail",pron:"AW-dit trayl",meaning:"records showing how a transaction or change moved through a system",example:"The audit trail shows who approved the entry and when."}
  ],
  reading:{
    title:"Evidence of Review",
    text:"An external auditor selects a sample of account reconciliations and asks for evidence that each reconciliation was independently reviewed. The accounting team can provide the completed files, but three of them do not contain an electronic review signoff. The manager remembers reviewing the files but there is no system record proving when the review occurred. Instead of creating evidence after the fact, the team explains what documentation is available and investigates whether another audit trail exists."
  },
  comprehension:[
    "What evidence is the auditor requesting?",
    "What is missing from three reconciliations?",
    "Why should the team avoid creating evidence after the fact?"
  ],
  dialogue:[
    ["Auditor","Can you provide evidence that this reconciliation was reviewed?"],
    ["Accountant","The reconciliation is complete, but the electronic signoff is missing."],
    ["Auditor","Did the review occur?"],
    ["Accountant","The manager remembers reviewing it, but we are checking whether another audit trail exists."],
    ["Auditor","When can you update me?"],
    ["Accountant","We will complete the system review and respond by tomorrow afternoon."]
  ],
  writing:"Write a professional response to an auditor when requested evidence is incomplete.",
  speaking:"Respond to an auditor without guessing or overstating what the available evidence proves.",
  calculation:{
    prompt:"An auditor tests 25 transactions from a population of 500. What percentage of the population is in the sample?",
    answer:"5%"
  }
},

{
  id:"closing",
  number:11,
  title:"Month-End & Year-End Closing",
  simulatorArea:"closing",
  objectives:[
    "Discuss accruals, adjustments and cutoff.",
    "Explain close delays and late entries.",
    "Communicate priorities during a reporting deadline."
  ],
  vocabulary:[
    {term:"month-end close",pron:"MUNTH-end klohz",meaning:"the process of completing accounting records and reports for a month",example:"The month-end close is scheduled to finish on working day five."},
    {term:"year-end close",pron:"YEER-end klohz",meaning:"the process of completing accounting records and reporting for the financial year",example:"Year-end close requires additional reconciliations and reviews."},
    {term:"accrual",pron:"uh-KROO-uhl",meaning:"an accounting amount recorded for revenue earned or costs incurred before cash is received or paid",example:"Accounting recorded an accrual for services received in December."},
    {term:"adjusting entry",pron:"uh-JUST-ing EN-tree",meaning:"a journal entry made to correct or update accounting records before reporting",example:"The controller approved the adjusting entry."},
    {term:"prepayment",pron:"pree-PAY-muhnt",meaning:"a payment made before the related good or service is used",example:"The annual insurance payment is initially recorded as a prepayment."},
    {term:"reclassification",pron:"ree-klas-uh-fih-KAY-shuhn",meaning:"moving an amount from one accounting classification to another without changing the total amount",example:"The team prepared a reclassification between expense accounts."},
    {term:"cutoff",pron:"KUT-off",meaning:"the point used to decide which accounting period should include a transaction",example:"The auditor tested invoice cutoff around year end."},
    {term:"signoff",pron:"SIGN-off",meaning:"formal confirmation that a review or task has been completed",example:"The close checklist requires manager signoff."}
  ],
  reading:{
    title:"The Late Invoice",
    text:"On the final day of month-end close, the accounting team receives a $36,000 supplier invoice for consulting services completed during the month. The invoice was delayed because it was sent to the wrong email address. Marcus confirms the service period and discusses whether an accrual or another close adjustment is needed under the company's accounting process. He does not simply move the invoice into the next month because the document arrived late."
  },
  comprehension:[
    "When did the consulting services occur?",
    "Why was the invoice received late?",
    "What does Marcus verify before deciding how to handle the amount?"
  ],
  dialogue:[
    ["Controller","Can we record this invoice next month?"],
    ["Marcus","The invoice arrived late, but the services were completed this month."],
    ["Controller","What have you verified?"],
    ["Marcus","I confirmed the service period and the supporting contract."],
    ["Controller","What do you recommend?"],
    ["Marcus","We should follow the close policy and determine whether an accrual or adjustment is required."]
  ],
  writing:"Write a close-status message explaining a late item, its possible reporting impact and your recommended next step.",
  speaking:"Explain why transaction timing and cutoff matter during month-end or year-end close.",
  calculation:{
    prompt:"A $36,000 annual service contract covers 12 equal months. What amount relates to one month?",
    answer:"$3,000"
  }
},

{
  id:"communication",
  number:12,
  title:"Accountant Communication",
  simulatorArea:"communication",
  objectives:[
    "Present financial information to non-accountants.",
    "Disagree professionally in finance discussions.",
    "Write concise financial emails and recommendations."
  ],
  vocabulary:[
    {term:"financial result",pron:"fye-NAN-shuhl rih-ZULT",meaning:"a measured financial outcome for a period or activity",example:"The financial results were stronger than forecast."},
    {term:"recommendation",pron:"rek-uh-men-DAY-shuhn",meaning:"professional advice about what action should be taken",example:"The accountant presented her recommendation to management."},
    {term:"impact",pron:"IM-pakt",meaning:"the effect that a decision, event or change may have",example:"We need to explain the cash impact of the proposal."},
    {term:"trend",pron:"trend",meaning:"a general direction of change over time",example:"The expense trend has been increasing for three months."},
    {term:"stakeholder",pron:"STAYK-hohl-der",meaning:"a person or group affected by or interested in a business decision",example:"The finance team shared the forecast with key stakeholders."},
    {term:"clarify",pron:"KLAIR-uh-fye",meaning:"to make information easier to understand or remove confusion",example:"Could you clarify which period the figure relates to?"},
    {term:"assumption",pron:"uh-SUMP-shuhn",meaning:"an estimate or belief used as a basis for analysis or planning",example:"The forecast depends on several sales assumptions."},
    {term:"business decision",pron:"BIZ-nuhs dih-SIZH-uhn",meaning:"a choice made about how a company should operate, spend, invest or respond",example:"Management needs reliable information before making the business decision."}
  ],
  reading:{
    title:"The Number Is Correct, but the Message Is Not",
    text:"A finance team sends management a technically accurate report showing that operating expenses increased by 14%. Several managers interpret the increase as poor cost control. In reality, most of the increase comes from a planned expansion that added employees and opened a new location. Carla revises the presentation so it separates planned growth investments from unexpected overspending. The numbers do not change, but the explanation becomes much more useful for decision-making."
  },
  comprehension:[
    "Why did managers initially misunderstand the report?",
    "What caused most of the increase in expenses?",
    "How does Carla improve the presentation without changing the numbers?"
  ],
  dialogue:[
    ["Operations Manager","Expenses are up 14%. We clearly lost control of spending."],
    ["Carla","I understand the concern, but most of the increase was planned."],
    ["Operations Manager","What do you mean?"],
    ["Carla","The new employees and location account for most of the change."],
    ["Operations Manager","So there is no problem?"],
    ["Carla","There are still some unfavorable variances, but we should separate those from planned expansion costs."]
  ],
  writing:"Write an executive-friendly email explaining one financial result in no more than 120 words.",
  speaking:"Disagree professionally with a manager who has misunderstood a financial result. Use: acknowledge → clarify → evidence → recommendation.",
  calculation:{
    prompt:"Operating expenses increased from $250,000 to $285,000. What is the percentage increase?",
    answer:"14%"
  }
}

  ]
};

})();
