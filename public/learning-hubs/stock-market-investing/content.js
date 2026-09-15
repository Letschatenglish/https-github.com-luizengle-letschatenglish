export const modules = [
  {
    id: "basics",
    title: "Stock Market Basics",
    level: "B1–B2",
    description: "Learn the essential language used when discussing stocks, markets, brokers, portfolios, dividends, and earnings."
  },
  {
    id: "orders",
    title: "Buying & Selling Stocks",
    level: "B1–B2",
    description: "Practice market orders, limit orders, bid and ask prices, spreads, execution prices, and transaction language."
  },
  {
    id: "client-discovery",
    title: "Understanding the Client",
    level: "B2",
    description: "Discuss goals, risk tolerance, time horizon, liquidity needs, priorities, and investment experience."
  },
  {
    id: "portfolio",
    title: "Portfolio Conversations",
    level: "B2–C1",
    description: "Explain diversification, allocation, rebalancing, gains, losses, dividends, and portfolio performance."
  },
  {
    id: "market-events",
    title: "Market Events & Volatility",
    level: "B2–C1",
    description: "Explain market drops, rallies, corrections, earnings surprises, volatility, and investor reactions."
  },
  {
    id: "client-care",
    title: "Dealing with Clients",
    level: "B2–C1",
    description: "Handle anxious clients, difficult questions, complaints, misunderstandings, and performance reviews professionally."
  }
];

export const vocabulary = [
  { term: "stock", meaning: "A small ownership share in a company.", example: "She bought stock in a technology company." },
  { term: "share", meaning: "One unit of ownership in a company.", example: "The client purchased fifty shares." },
  { term: "ticker", meaning: "The short code used to identify a publicly traded company.", example: "Please confirm the ticker before placing the order." },
  { term: "broker", meaning: "A person or company that carries out investment transactions for clients.", example: "The broker placed the order through the trading platform." },
  { term: "portfolio", meaning: "The collection of investments owned by a person or organization.", example: "Her portfolio includes stocks, bonds, and cash." },
  { term: "dividend", meaning: "Money a company may pay to shareholders from its profits.", example: "The company announced a quarterly dividend." },
  { term: "earnings", meaning: "A company's profit during a specific period.", example: "The stock rose after strong earnings were reported." },
  { term: "market order", meaning: "An instruction to buy or sell immediately at the best available market price.", example: "A market order prioritizes speed rather than an exact price." },
  { term: "limit order", meaning: "An instruction to buy or sell only at a specified price or better.", example: "The client used a limit order to control the maximum purchase price." },
  { term: "bid", meaning: "The highest price a buyer is currently willing to pay.", example: "The bid is slightly below the current asking price." },
  { term: "ask", meaning: "The lowest price a seller is currently willing to accept.", example: "The ask price is forty-two dollars and ten cents." },
  { term: "spread", meaning: "The difference between the bid price and the ask price.", example: "A narrow spread can indicate active trading." },
  { term: "execution price", meaning: "The actual price at which a trade is completed.", example: "The execution price was slightly different from the price shown earlier." },
  { term: "volatility", meaning: "How quickly and strongly an investment price moves up and down.", example: "Technology stocks can experience significant volatility." },
  { term: "bull market", meaning: "A period when market prices generally rise.", example: "Investor confidence often increases during a bull market." },
  { term: "bear market", meaning: "A period when market prices generally fall significantly.", example: "Some investors become more cautious during a bear market." },
  { term: "correction", meaning: "A noticeable market decline after a period of rising prices.", example: "The index entered a correction after several weak trading sessions." },
  { term: "diversification", meaning: "Spreading investments across different assets or companies to reduce concentration risk.", example: "Diversification can reduce dependence on one company or sector." },
  { term: "asset allocation", meaning: "How a portfolio is divided among different types of investments.", example: "The client reviewed her asset allocation during the annual meeting." },
  { term: "rebalance", meaning: "To adjust a portfolio so its investment percentages return to the intended targets.", example: "The portfolio may need to be rebalanced after a strong market move." },
  { term: "risk tolerance", meaning: "How much uncertainty or potential loss a person is comfortable accepting.", example: "We need to understand your risk tolerance before discussing alternatives." },
  { term: "time horizon", meaning: "The amount of time before a person expects to need the invested money.", example: "A long time horizon can affect how an investor views short-term volatility." },
  { term: "liquidity", meaning: "How easily an investment can be converted into cash.", example: "The client needs enough liquidity for upcoming expenses." },
  { term: "capital gain", meaning: "The increase in value realized when an investment is sold for more than its purchase price.", example: "The sale resulted in a capital gain." },
  { term: "capital loss", meaning: "The decrease in value realized when an investment is sold for less than its purchase price.", example: "The client recorded a capital loss on the position." }
];

export const fictionalStocks = [
  { ticker: "NOVA", company: "NovaGrid Energy", sector: "Renewable Energy", price: 42.35, change: 1.8 },
  { ticker: "CLRX", company: "ClearPath Robotics", sector: "Technology", price: 87.60, change: -2.4 },
  { ticker: "HBRM", company: "Harbor Medical", sector: "Healthcare", price: 63.20, change: 0.7 },
  { ticker: "GRNF", company: "GreenField Foods", sector: "Consumer Goods", price: 28.45, change: -0.5 },
  { ticker: "SKYL", company: "Skyline Logistics", sector: "Transportation", price: 51.90, change: 3.1 },
  { ticker: "ATLS", company: "Atlas Digital Bank", sector: "Financial Services", price: 74.15, change: -1.2 }
];

export const scenarios = [
  {
    id: "new-client",
    title: "New Client Discovery Meeting",
    level: "B2",
    prompt: "A new client has saved $80,000 and wants to begin investing. Ask professional questions before discussing possible investments.",
    goals: [
      "Ask about investment goals.",
      "Ask about time horizon.",
      "Ask about risk tolerance.",
      "Ask about liquidity needs.",
      "Avoid recommending a specific stock before understanding the client."
    ]
  },
  {
    id: "buy-order",
    title: "Placing a Stock Purchase",
    level: "B1–B2",
    prompt: "A client wants to purchase 100 shares of a fictional company. Explain the difference between a market order and a limit order.",
    goals: [
      "Confirm the ticker and quantity.",
      "Explain market order clearly.",
      "Explain limit order clearly.",
      "Confirm the client's instruction before placing the simulated trade."
    ]
  },
  {
    id: "market-drop",
    title: "Anxious Client During a Market Drop",
    level: "B2–C1",
    prompt: "The market has fallen sharply. A worried client calls and asks whether everything should be sold immediately.",
    goals: [
      "Acknowledge the client's concern.",
      "Avoid emotional or absolute predictions.",
      "Review goals and time horizon.",
      "Explain volatility in simple language.",
      "Discuss reviewing the portfolio rather than making a rushed promise."
    ]
  },
  {
    id: "portfolio-review",
    title: "Quarterly Portfolio Review",
    level: "B2–C1",
    prompt: "Explain why some positions gained while others lost value and discuss whether the portfolio still matches the client's objectives.",
    goals: [
      "Explain performance clearly.",
      "Use percentage language accurately.",
      "Discuss diversification.",
      "Explain possible rebalancing.",
      "Invite client questions."
    ]
  },
  {
    id: "earnings",
    title: "Discussing an Earnings Report",
    level: "C1",
    prompt: "A fictional company reported higher revenue but lower profit. Explain why the stock price could still fall after the report.",
    goals: [
      "Separate revenue from profit.",
      "Explain expectations versus actual results.",
      "Discuss guidance or future expectations.",
      "Avoid claiming certainty about future prices."
    ]
  },
  {
    id: "execution-complaint",
    title: "Client Complaint About Execution Price",
    level: "B2–C1",
    prompt: "A client complains that the purchase price was higher than the price seen on the screen before the trade.",
    goals: [
      "Remain professional.",
      "Explain that displayed prices can move.",
      "Explain bid, ask, spread, and market-order execution.",
      "Clarify what happened without blaming the client."
    ]
  }
];

export const readingQuestions = [
  {
    passage: "Daniel wants to invest money that he expects to use for a home purchase in two years. He is uncomfortable with large short-term losses. During the meeting, his advisor asks about his goals, time horizon, and need for cash before discussing individual investments.",
    questions: [
      {
        q: "Why does the advisor ask about Daniel's time horizon first?",
        options: [
          "To understand when Daniel may need the money",
          "To predict tomorrow's stock prices",
          "To choose the company with the highest dividend",
          "To calculate the bid-ask spread"
        ],
        answer: 0
      },
      {
        q: "Which concern is especially important in Daniel's situation?",
        options: ["Liquidity and short-term risk", "Ticker symbols", "Company logos", "Trading volume only"],
        answer: 0
      }
    ]
  },
  {
    passage: "Maria placed a market order to buy shares of a fictional technology company. The price displayed on her screen was $86.90, but the final execution price was $87.12. Her broker explains that prices can move quickly and that a market order requests immediate execution at the best available price rather than guaranteeing one exact price.",
    questions: [
      {
        q: "Why was Maria's execution price different?",
        options: [
          "Market prices can change before an order is executed",
          "Market orders always include a fixed fee of $0.22 per share",
          "The ticker automatically changed",
          "The company paid a dividend"
        ],
        answer: 0
      },
      {
        q: "What does a market order primarily prioritize?",
        options: ["Immediate execution", "A guaranteed exact price", "Dividend income", "Tax reduction"],
        answer: 0
      }
    ]
  }
];

export const clientPhrases = [
  "Before we discuss individual investments, I'd like to understand your goals.",
  "How long do you expect to keep this money invested?",
  "How would you feel if the portfolio temporarily fell by ten percent?",
  "Do you expect to need any of this money in the near future?",
  "Let me explain the difference between a market order and a limit order.",
  "The price shown on the screen is not necessarily the final execution price.",
  "Today's decline is significant, so let's review the portfolio in the context of your long-term plan.",
  "One part of the portfolio performed well, while another part declined.",
  "We may want to review the current allocation and determine whether rebalancing is appropriate.",
  "I understand why that price difference concerns you. Let me explain what happened during execution."
];

export const emailTasks = [
  {
    title: "Follow-up After a Client Meeting",
    prompt: "Write a professional email summarizing the client's goals, time horizon, risk concerns, and agreed next steps."
  },
  {
    title: "Market Volatility Update",
    prompt: "Write a calm client email explaining that markets have fallen sharply and inviting the client to review the portfolio without making predictions."
  },
  {
    title: "Trade Confirmation Explanation",
    prompt: "Explain professionally why a market order may execute at a slightly different price than the price displayed before the order."
  },
  {
    title: "Portfolio Review Invitation",
    prompt: "Invite a client to a portfolio review and explain what will be discussed during the meeting."
  }
];
