(function(){
"use strict";
const contexts=[
  {
    "id": "hotel",
    "role": "Hotel beverage director",
    "buyer": "a hotel group",
    "goal": "introducing a Portuguese selection in six hotel restaurants",
    "constraint": "staff need a simple food-pairing story",
    "use": "restaurant menus",
    "base": 120,
    "bulk": 240,
    "rate": 4,
    "price": 14
  },
  {
    "id": "retail",
    "role": "Independent retail buyer",
    "buyer": "an independent shop group",
    "goal": "planning a premium shelf launch",
    "constraint": "shelf space is limited to two new products",
    "use": "shelf tastings",
    "base": 60,
    "bulk": 120,
    "rate": 3,
    "price": 12
  },
  {
    "id": "wholesale",
    "role": "Regional wholesaler",
    "buyer": "a regional wholesaler",
    "goal": "supplying independent restaurants",
    "constraint": "customers reorder in small batches",
    "use": "mixed customer orders",
    "base": 300,
    "bulk": 600,
    "rate": 6,
    "price": 11
  },
  {
    "id": "restaurant",
    "role": "Restaurant group buyer",
    "buyer": "a restaurant group",
    "goal": "updating the seasonal drinks list",
    "constraint": "each chef wants a pairing sample before listing",
    "use": "food-pairing sessions",
    "base": 96,
    "bulk": 192,
    "rate": 4,
    "price": 15
  },
  {
    "id": "resort",
    "role": "Resort purchasing manager",
    "buyer": "a coastal resort",
    "goal": "preparing for the summer season",
    "constraint": "demand drops sharply after the season",
    "use": "seasonal menus",
    "base": 180,
    "bulk": 360,
    "rate": 5,
    "price": 13
  },
  {
    "id": "ecommerce",
    "role": "Online drinks buyer",
    "buyer": "an online drinks shop",
    "goal": "building a Portuguese discovery collection",
    "constraint": "the website needs original product photos",
    "use": "online discovery packs",
    "base": 150,
    "bulk": 300,
    "rate": 5,
    "price": 12
  },
  {
    "id": "specialist",
    "role": "Specialist merchant",
    "buyer": "a specialist drinks merchant",
    "goal": "replacing a slow-selling premium line",
    "constraint": "customers ask detailed questions about origin",
    "use": "guided tastings",
    "base": 72,
    "bulk": 144,
    "rate": 3,
    "price": 18
  },
  {
    "id": "wine-tasting-events",
    "role": "Wine-tasting event organiser",
    "buyer": "a wine-tasting event organiser",
    "goal": "planning a wine-tasting event where adult guests can taste products and place orders",
    "constraint": "tasting interest must become confirmed bottle or case orders, and the final guest count is still uncertain",
    "use": "wine-tasting events with a staffed sales table, clear case prices and order forms",
    "base": 240,
    "bulk": 480,
    "rate": 6,
    "price": 14
  },
  {
    "id": "boutique",
    "role": "Boutique hotel owner",
    "buyer": "a boutique hotel",
    "goal": "developing a regional welcome menu",
    "constraint": "storage space is limited to one monthly delivery",
    "use": "welcome-menu pairings",
    "base": 48,
    "bulk": 96,
    "rate": 3,
    "price": 16
  },
  {
    "id": "chain",
    "role": "Retail category manager",
    "buyer": "a supermarket chain",
    "goal": "testing a regional premium range",
    "constraint": "listings need a central buying-team decision",
    "use": "a six-store trial",
    "base": 600,
    "bulk": 1200,
    "rate": 8,
    "price": 10
  },
  {
    "id": "club",
    "role": "Private club buyer",
    "buyer": "an adult members club",
    "goal": "launching a monthly tasting programme",
    "constraint": "members expect a different story each month",
    "use": "member tasting evenings",
    "base": 84,
    "bulk": 168,
    "rate": 4,
    "price": 17
  },
  {
    "id": "airport",
    "role": "Travel retail buyer",
    "buyer": "an airport retailer",
    "goal": "planning a Portuguese gift display",
    "constraint": "packaging must be easy for travellers to carry",
    "use": "gift displays",
    "base": 360,
    "bulk": 720,
    "rate": 6,
    "price": 16
  },
  {
    "id": "importer",
    "role": "Specialty importer",
    "buyer": "a specialty importer",
    "goal": "entering a new regional sales territory",
    "constraint": "the first order must prove repeat demand",
    "use": "regional account visits",
    "base": 420,
    "bulk": 840,
    "rate": 7,
    "price": 12
  },
  {
    "id": "bistro",
    "role": "Bistro owner",
    "buyer": "a neighbourhood bistro",
    "goal": "adding a premium Portuguese option",
    "constraint": "the owner needs a clear per-serving value story",
    "use": "staff recommendations",
    "base": 36,
    "bulk": 72,
    "rate": 3,
    "price": 15
  },
  {
    "id": "gifts",
    "role": "Corporate gifting buyer",
    "buyer": "a corporate gifting supplier",
    "goal": "preparing adult client gift orders",
    "constraint": "custom sleeves need artwork approval",
    "use": "branded gift packs",
    "base": 200,
    "bulk": 400,
    "rate": 5,
    "price": 18
  },
  {
    "id": "conference",
    "role": "Conference hotel buyer",
    "buyer": "a conference hotel",
    "goal": "refreshing banquet packages",
    "constraint": "several events share one fixed budget",
    "use": "banquet packages",
    "base": 288,
    "bulk": 576,
    "rate": 6,
    "price": 13
  },
  {
    "id": "deli",
    "role": "Deli group buyer",
    "buyer": "a gourmet deli group",
    "goal": "pairing Portuguese drinks with food hampers",
    "constraint": "each hamper has a strict retail price target",
    "use": "food hampers",
    "base": 108,
    "bulk": 216,
    "rate": 4,
    "price": 14
  },
  {
    "id": "winebar",
    "role": "Wine bar group buyer",
    "buyer": "a premium drinks bar group",
    "goal": "running a Portuguese discovery month",
    "constraint": "staff need concise tasting notes before launch",
    "use": "discovery flights",
    "base": 132,
    "bulk": 264,
    "rate": 5,
    "price": 16
  },
  {
    "id": "subscription",
    "role": "Subscription buyer",
    "buyer": "an adult drinks subscription business",
    "goal": "curating the next discovery box",
    "constraint": "subscriber numbers close two weeks before dispatch",
    "use": "curated discovery boxes",
    "base": 450,
    "bulk": 900,
    "rate": 7,
    "price": 11
  },
  {
    "id": "venue",
    "role": "Cultural venue buyer",
    "buyer": "a performing arts venue",
    "goal": "updating its adult hospitality packages",
    "constraint": "interval service needs an easy-to-explain product",
    "use": "hospitality packages",
    "base": 156,
    "bulk": 312,
    "rate": 5,
    "price": 15
  }
];
const moves=[
  {
    "id": "discovery",
    "title": "Discover the buying need",
    "question": "Before you quote, what would you ask about our launch and buying decision?",
    "objective": "Ask about demand, the buying decision, and a next step.",
    "phrases": [
      "Which volume do you expect?",
      "Who approves the order?",
      "Could we schedule…?"
    ],
    "groups": [
      [
        "volume",
        "demand",
        "bottles"
      ],
      [
        "approve",
        "decision",
        "buyer"
      ],
      [
        "schedule",
        "call",
        "meeting"
      ]
    ],
    "model": "Before I quote, what volume do you expect for {use}, and who approves the order? I understand that {constraint}. Could we schedule a short meeting to agree the launch needs?"
  },
  {
    "id": "value",
    "title": "Sell the value",
    "question": "Why should we add your Portuguese product when we already have suppliers?",
    "objective": "Connect a buyer benefit to the channel and ask for a trial.",
    "phrases": [
      "For your customers…",
      "The benefit is…",
      "Would you consider a trial?"
    ],
    "groups": [
      [
        "customer",
        "guest",
        "member"
      ],
      [
        "portuguese",
        "origin"
      ],
      [
        "trial",
        "test",
        "pilot"
      ]
    ],
    "model": "For your customers, a Portuguese product adds a new origin story to {use}. Since {constraint}, I suggest a focused trial of {base} bottles. Would you consider testing customer demand before expanding?"
  },
  {
    "id": "sample",
    "title": "Turn samples into a meeting",
    "question": "We can accept samples, but our team is busy. How will you keep this moving?",
    "objective": "Offer a sample with useful material and secure a review date.",
    "phrases": [
      "I can send…",
      "Along with tasting notes…",
      "Can we review it next week?"
    ],
    "groups": [
      [
        "sample"
      ],
      [
        "notes",
        "sheet",
        "information"
      ],
      [
        "next week",
        "date",
        "schedule"
      ]
    ],
    "model": "I can send a sample with tasting notes for {use}. I know {constraint}, so I will include the information your team needs. Can we schedule a review next week and discuss a {base}-bottle trial?"
  },
  {
    "id": "pilot",
    "title": "Close a pilot order",
    "question": "We are interested, but we will not commit to a large order before testing demand. What can you propose?",
    "objective": "Offer the base quantity at the standard price and set a review.",
    "phrases": [
      "We can start with…",
      "At the standard price…",
      "Then review…"
    ],
    "groups": [
      [
        "trial",
        "pilot",
        "test"
      ],
      [
        "standard",
        "full price"
      ],
      [
        "review",
        "reorder"
      ]
    ],
    "model": "We can start with a pilot of {base} bottles at the standard price of EUR {price} per bottle. This gives you a controlled test for {use}. Let us review demand after the trial and plan the first reorder."
  },
  {
    "id": "volume",
    "title": "Offer a volume discount",
    "question": "If we increase from {base} to {bulk} bottles, what better price can you offer?",
    "objective": "State the approved discount, minimum quantity, and ask for the order.",
    "phrases": [
      "If you order…",
      "I can offer…",
      "Shall I prepare the order?"
    ],
    "groups": "offer",
    "model": "If you order at least {bulk} bottles, I can offer a {rate}% discount, bringing the price to EUR {net} per bottle. That saves EUR {saving} on {bulk} bottles. Shall I prepare the order for your approval?"
  },
  {
    "id": "threshold",
    "title": "Protect the volume threshold",
    "question": "We want the {rate}% volume discount, but only on {base} bottles. Can you agree?",
    "objective": "Keep the quantity condition and offer two clear choices.",
    "phrases": [
      "That rate applies only if…",
      "For the smaller order…",
      "Which option works?"
    ],
    "groups": "offer",
    "model": "The {rate}% discount applies only if you order at least {bulk} bottles. For {base} bottles, the standard price is EUR {price} per bottle. Would you prefer the smaller test or the larger order at EUR {net} per bottle?"
  },
  {
    "id": "excess",
    "title": "Handle a bigger discount request",
    "question": "Another seller offered a large reduction. Can you give us {extra}% off on {bulk} bottles?",
    "objective": "Hold the approved limit, explain a useful alternative, and seek a decision.",
    "phrases": [
      "Our approved offer is…",
      "We can support…",
      "Would that work?"
    ],
    "groups": "offer",
    "model": "Our approved offer is a {rate}% discount if you order at least {bulk} bottles. I cannot approve a larger reduction, but I can provide product notes for {use}. Would you approve that package for your buying team?"
  },
  {
    "id": "savings",
    "title": "Explain the savings",
    "question": "Show me what moving to {bulk} bottles at your volume rate saves compared with your standard price.",
    "objective": "Explain unit savings and order savings, then ask for approval.",
    "phrases": [
      "The price becomes…",
      "You save…",
      "Can you approve…?"
    ],
    "groups": "offer",
    "model": "If you order at least {bulk} bottles, the {rate}% discount reduces each bottle from EUR {price} to EUR {net}. You save EUR {unitSaving} per bottle and EUR {saving} on this order. Can you approve the volume proposal?"
  },
  {
    "id": "storage",
    "title": "Handle limited storage",
    "question": "We could buy {bulk} bottles, but cannot store them all now. How can you keep the larger order realistic?",
    "objective": "Offer the discount condition and check split delivery feasibility.",
    "phrases": [
      "If you commit to…",
      "We can check…",
      "Subject to confirmation…"
    ],
    "groups": "offer",
    "model": "If you commit to at least {bulk} bottles, I can offer a {rate}% discount. We can check whether split delivery is possible, subject to warehouse confirmation and separate freight costs. Could you send your delivery schedule?"
  },
  {
    "id": "cashflow",
    "title": "Discuss payment without giving everything away",
    "question": "We want {bulk} bottles at the discount, but also want extra time to pay. What can you do?",
    "objective": "State the volume offer and make extra credit subject to approval.",
    "phrases": [
      "The volume offer is…",
      "Credit needs approval…",
      "Shall we review…?"
    ],
    "groups": "offer",
    "model": "I can offer a {rate}% discount if you order at least {bulk} bottles under the standard payment terms. Extra credit needs finance approval. Shall we review your payment request while I prepare the volume quote?"
  },
  {
    "id": "forecast",
    "title": "Separate a forecast from an order",
    "question": "We expect to buy {bulk} bottles over the year. Can you discount our first {base} bottles now?",
    "objective": "Distinguish forecast from commitment and protect the threshold.",
    "phrases": [
      "A forecast helps…",
      "The discount requires…",
      "Could you confirm…?"
    ],
    "groups": "offer",
    "model": "A forecast helps us plan, but the {rate}% discount requires a confirmed order of at least {bulk} bottles. We can start {base} bottles at EUR {price} each or discuss a committed volume order. Could you confirm which option fits your plan?"
  },
  {
    "id": "deadline",
    "title": "Use a real quote deadline",
    "question": "Our buying meeting is next week. How will you keep the proposal moving without rushing us?",
    "objective": "Use the brief’s quote validity and agree a decision date.",
    "phrases": [
      "The quote is valid for…",
      "What decision date…?",
      "May I follow up…?"
    ],
    "groups": [
      [
        "14 days",
        "fourteen days"
      ],
      [
        "decision",
        "approve"
      ],
      [
        "follow up",
        "follow-up",
        "call"
      ]
    ],
    "model": "The practice quote is valid for 14 days, so your meeting next week fits that window. What decision date should we use? May I follow up after the meeting to confirm the quantity and next step?"
  },
  {
    "id": "competition",
    "title": "Respond to a cheaper competitor",
    "question": "A competitor has a lower headline price. Why should we continue this discussion?",
    "objective": "Compare the same price basis, show buyer value, and ask to compare quotes.",
    "phrases": [
      "Let us compare…",
      "On the same basis…",
      "Can we review…?"
    ],
    "groups": [
      [
        "compare"
      ],
      [
        "freight",
        "tax",
        "basis"
      ],
      [
        "value",
        "origin",
        "support"
      ]
    ],
    "model": "Let us compare both offers on the same basis, including freight and tax. The Portuguese origin and product support can add value to {use}. Can we review the two quotes together before you decide?"
  },
  {
    "id": "decision",
    "title": "Reach the decision maker",
    "question": "I like the proposal, but someone else signs the order. What is your next move?",
    "objective": "Find the approver, supply a summary, and arrange a joint meeting.",
    "phrases": [
      "Who signs off…?",
      "I will send a summary…",
      "Could we meet together?"
    ],
    "groups": [
      [
        "approve",
        "approver",
        "sign"
      ],
      [
        "summary",
        "proposal"
      ],
      [
        "meeting",
        "meet",
        "call"
      ]
    ],
    "model": "Who signs off the order for {use}? I will send a short summary of the quantities, prices and launch support, including your concern that {constraint}. Could we arrange a joint meeting with the approver?"
  },
  {
    "id": "hesitation",
    "title": "Handle “we need to think”",
    "question": "We need more time to think about it. How would you follow up without repeating your pitch?",
    "objective": "Ask what remains unresolved, clarify it, and agree a follow-up.",
    "phrases": [
      "What is still unclear?",
      "Is the concern…?",
      "When can we review it?"
    ],
    "groups": [
      [
        "concern",
        "unclear",
        "question",
        "unresolved"
      ],
      [
        "price",
        "timing",
        "quantity",
        "volume"
      ],
      [
        "review",
        "follow up",
        "follow-up",
        "call"
      ]
    ],
    "model": "What is still unclear: the price, quantity or timing? I know {constraint}, and I would like to resolve the main concern rather than repeat the pitch. When can we review the remaining question together?"
  },
  {
    "id": "reorder",
    "title": "Grow a successful trial",
    "question": "Our {base}-bottle trial went well. How would you turn that result into a larger reorder?",
    "objective": "Link trial demand to a conditional volume offer and request a reorder.",
    "phrases": [
      "Based on the trial…",
      "If you reorder…",
      "Can we confirm…?"
    ],
    "groups": "offer",
    "model": "Based on the successful trial, we can plan a larger reorder for {use}. If you reorder at least {bulk} bottles, I can offer a {rate}% discount at EUR {net} per bottle. Can we confirm the reorder quantity this week?"
  },
  {
    "id": "written",
    "title": "Confirm the negotiated deal",
    "question": "We are ready to order {bulk} bottles. What exactly will you put in writing before we approve?",
    "objective": "Confirm volume, rate, price basis and written approval.",
    "phrases": [
      "To confirm…",
      "The price excludes…",
      "Please approve…"
    ],
    "groups": "offer",
    "model": "To confirm, the {rate}% discount applies if you order at least {bulk} bottles, at EUR {net} per bottle excluding freight and tax. I will include the payment terms and delivery estimate. Please approve the written order summary."
  },
  {
    "id": "launch",
    "title": "Sell support instead of another price cut",
    "question": "We need launch support more than another price reduction. What practical help will you offer?",
    "objective": "Tailor support to the brief and agree responsibilities and a date.",
    "phrases": [
      "For your launch…",
      "We can provide…",
      "Let us agree…"
    ],
    "groups": [
      [
        "notes",
        "training",
        "photos",
        "sheet",
        "materials"
      ],
      [
        "launch",
        "support"
      ],
      [
        "date",
        "schedule",
        "agree"
      ]
    ],
    "model": "For your launch through {use}, we can provide product notes and a short staff briefing. Since {constraint}, let us agree which materials you need, who prepares them and a delivery date. Can we schedule that plan alongside the order?"
  },
  {
    "id": "mixed",
    "title": "Clarify mixed-order eligibility",
    "question": "Can we combine different products to reach {bulk} bottles and get the discount?",
    "objective": "Avoid assuming eligibility; offer the approved single-product condition and check mixing.",
    "phrases": [
      "For this product…",
      "Mixed eligibility needs checking…",
      "Would you prefer…?"
    ],
    "groups": "offer",
    "model": "For this product, I can offer a {rate}% discount if you order at least {bulk} bottles. Mixed-product eligibility needs checking before I promise the same rate. Would you prefer a confirmed single-product quote or a separate mixed-order review?"
  },
  {
    "id": "close",
    "title": "Ask for the sale",
    "question": "You have answered our questions. How will you move from a good conversation to a confirmed order?",
    "objective": "Summarise the buyer benefit, ask for approval, and agree the next action.",
    "phrases": [
      "This supports…",
      "May I send the order…?",
      "Can we confirm…?"
    ],
    "groups": [
      [
        "benefit",
        "supports",
        "fit",
        "value"
      ],
      [
        "order",
        "approve"
      ],
      [
        "confirm",
        "send",
        "today"
      ]
    ],
    "model": "This product supports your plan for {use}, with a clear Portuguese origin story and an agreed price basis. May I send the order for {base} bottles today? Can we confirm the approver and delivery details so the order can move forward?"
  }
];
const money=n=>n.toFixed(2);
function format(text,c){return text.replace(/\{(\w+)\}/g,(_,key)=>String(c[key]));}
const scenarios=contexts.flatMap(context=>moves.map(move=>{
  const c={...context,extra:context.rate+5,net:money(context.price*(1-context.rate/100)),unitSaving:money(context.price*context.rate/100),saving:money(context.price*context.rate/100*context.bulk)};
  const offer=move.groups==="offer";
  const criteria=offer?[
    {label:"States the approved "+c.rate+"% discount",rate:c.rate},
    {label:"Makes the discount conditional on at least "+c.bulk+" bottles",quantity:c.bulk,conditional:true},
    {label:"Asks for a concrete sales next step",terms:["shall","could you","can you","can we","would you","please approve","please confirm","send your","which option"]}
  ]:move.groups.map((terms,i)=>({label:["Addresses the buyer’s need","Gives a specific commercial response","Moves the sale forward"][i],terms}));
  return {
    id:"sales-"+context.id+"-"+move.id,category:move.title,skill:move.id,channel:context.id,role:c.role,
    question:"We are "+c.buyer+", "+c.goal+", and "+c.constraint+". "+format(move.question,c),
    objective:move.objective,phrases:move.phrases,plan:move.objective,
    brief:"Practice deal: standard price EUR "+c.price+" per bottle; trial "+c.base+" bottles. Approved volume offer: "+c.rate+"% off for a confirmed order of at least "+c.bulk+" bottles of the selected product (EUR "+c.net+" per bottle). Freight and tax excluded. Standard payment terms; quote valid 14 days. Extra credit, mixed-product discounts and split delivery need separate approval. These are fictional practice terms, not your company’s prices.",
    criteria,model:format(move.model,c),
    goodReply:offer?"That gives us a clear volume offer to consider. Before we decide, explain how the larger order would support "+c.use+" while addressing the fact that "+c.constraint+".":"That gives us a useful next step for "+c.use+". Before we commit, how would you address the fact that "+c.constraint+"?",
    tryReply:offer?"Please clarify the approved discount and the minimum bottle quantity. Then ask us for a concrete next step; we have not agreed to an order yet.":"Please be more specific about this buying situation. "+move.objective,
    deal:{base:c.base,bulk:c.bulk,rate:c.rate,price:c.price,net:Number(c.net),saving:Number(c.saving)}
  };
}));
if(scenarios.length!==400||new Set(scenarios.map(s=>s.id)).size!==400||new Set(scenarios.map(s=>s.question.toLowerCase().trim())).size!==400)throw new Error("Sales bank must contain 400 unique scenarios and visible prompts.");
function createPicker(shuffle,channel=null){
  const pool=channel?scenarios.filter(s=>s.channel===channel):scenarios;
  if(!pool.length)throw new Error("No sales scenarios found for channel: "+channel);
  const storageKey=channel?"lcePortugueseSalesCycleV1:"+channel:"lcePortugueseSales400CycleV1";
  let persistent=false;
  try{const probe=storageKey+"Probe";localStorage.setItem(probe,"1");persistent=localStorage.getItem(probe)==="1";localStorage.removeItem(probe);}catch{}
  const cycle=persistent?window.LCEQuestionCycle.create({storageKey,poolSize:pool.length,shuffle}):null;
  let used=new Set();
  function progress(){return cycle?cycle.progress():{seen:used.size,total:pool.length,mistakes:0};}
  function select(size){
    const seen=progress().seen;
    // Finish the current cycle with a shorter session, never pad it with repeats.
    const count=Math.min(size,seen<pool.length?pool.length-seen:pool.length);
    if(cycle)return cycle.select(count).map(i=>pool[i]);
    if(used.size===pool.length)used=new Set();
    const indexes=shuffle(pool.map((_,i)=>i).filter(i=>!used.has(i))).slice(0,count);
    indexes.forEach(i=>used.add(i));
    return indexes.map(i=>pool[i]);
  }
  return{select,progress,persistent};
}
window.LCESalesBank={scenarios,createPicker};
})();
