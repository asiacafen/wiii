export const paths = [
  {
    id: "AI-FOUNDATION",
    number: "01",
    category: "TECHNOLOGY",
    level: "Foundation",
    title: "Digital & AI Foundations",
    titleZh: "数码与人工智能基础",
    description: "Learn to use AI with care: what it may draft, what you must check, and which decision stays yours. Named tools are examples.",
    color: "blue",
    icon: "sparkles",
    certPrefix: "AI",
    duration: "4 lessons · 2.5 hours",
    sortOrder: 1,
    lessons: [
      {
        id: "ai-intro",
        title: "AI Literacy and Responsible Use",
        titleZh: "AI 素养与负责任使用",
        summary: "What AI can draft for a small business, and which decision stays with you.",
        kind: "material",
        body: "Artificial intelligence in this path means software that drafts, summarises, translates and spots patterns. It does not know your customers, your cash, or your reputation.\n\nStart with one job you already do: answering a repeated question, turning notes into a follow-up, or comparing two suppliers. Write down the input you will give the tool and the decision you will still make yourself.\n\nA useful prompt names four things: who you are, what you are trying to produce, the facts the tool must respect, and the shape of the answer. Never paste passwords, identity numbers, or a customer's private files into a public tool."
      },
      {
        id: "ai-deepseek",
        title: "AI Research and Verification",
        titleZh: "AI 研究与信息核对",
        summary: "Use a research tool to compare options, then check anything you would repeat.",
        kind: "material",
        body: "This lesson is about research and checking, not about one product. DeepSeek is the example used in class. Another research tool can do the same job later. The steps stay the same.\n\nUse the tool when the task is to research, compare, or reason through a problem. Ask it to show the steps, the assumptions, and the points you should verify.\n\nA practical workflow: describe the business question, ask for three options, then ask what would have to be true for each option to work. Check any number, law, or market claim before you repeat it to a client.\n\nKeep a short record of the question you asked and the decision you made. That record is yours. The chat is only a draft."
      },
      {
        id: "ai-kimi",
        title: "AI Documents and Workflow",
        titleZh: "AI 文档与工作流程",
        summary: "Turn long notes into decisions, open questions, and next actions.",
        kind: "material",
        body: "This lesson is about long documents and a repeatable workflow. Kimi is the example used in class. A later tool can take the same notes. The check at the end does not change.\n\nBring one long piece: meeting notes, a supplier brief, a policy page, or a stack of research. Ask for a summary with decisions, open questions, and next actions.\n\nGive it the audience. A summary for yourself can be detailed. A summary for a customer should be short, plain, and free of internal comments.\n\nBefore you send anything onward, read it once for names, prices, and promises you did not actually make."
      },
      {
        id: "ai-assess",
        title: "Practical AI Assessment",
        titleZh: "AI 实践评估",
        summary: "Show that you can choose a tool, write a careful prompt, and keep the decision.",
        kind: "assessment",
        body: "Review before you start. Responsible use means you check facts, protect customer data, and keep the final decision. A research tool, such as the DeepSeek example, is for research and structured reasoning. A document tool, such as the Kimi example, turns long notes into work you still have to read. A useful prompt names your role, the task, the context, and the output you want. Pass mark: 2 of 3.",
        quiz: [
          {
            id: "q1",
            prompt: "Which habit keeps AI use responsible in a business?",
            choices: [
              "Publish every AI draft without review",
              "Check facts, protect customer data, and keep the final decision",
              "Paste client files into any public chatbot"
            ],
            answer: 1
          },
          {
            id: "q2",
            prompt: "A research tool in this path, such as the DeepSeek example, is for:",
            choices: ["Replacing your accountant", "Research and structured reasoning you still have to check", "Issuing certificates"],
            answer: 1
          },
          {
            id: "q3",
            prompt: "A useful prompt includes:",
            choices: [
              "Only the word help",
              "Your role, the task, the context, and the output you want",
              "Your password"
            ],
            answer: 1
          }
        ]
      }
    ]
  },
  {
    id: "DIGITAL-BIZ",
    number: "02",
    category: "BUSINESS",
    level: "Foundation",
    title: "Digital Business & Marketing",
    titleZh: "数码商业与营销",
    description: "Choose one audience and one offer, then map how a person goes from seeing you to buying again.",
    color: "red",
    icon: "chart",
    certPrefix: "DM",
    duration: "4 lessons · 3 hours",
    sortOrder: 2,
    lessons: [
      {
        id: "dm-marketing",
        title: "Digital Marketing",
        titleZh: "数字营销",
        summary: "Choose one audience and one offer before you publish more content.",
        kind: "material",
        body: "Digital marketing here is not posting every day. It is helping a specific person understand a specific offer.\n\nWrite one sentence: who it is for, what they can buy or book, and why it matters this month. Use that sentence on your profile, your shop, and the next three posts.\n\nMeasure one action. A message, a saved product, or a booked call is more useful than a like from someone who will never buy."
      },
      {
        id: "dm-social",
        title: "Customer Acquisition and Conversion",
        titleZh: "客户获取与转化",
        summary: "Map how a person goes from seeing you to buying, and then to buying again.",
        kind: "material",
        body: "A post that is seen is not a sale. This lesson is the path from the first look to a second order. Save it on this course as your conversion path. Four boxes are enough.\n\nSee. Name the one place your buyer already spends time, and the one sentence from the previous lesson. That is how they meet you.\n\nAct. Write the single action you want next: a reply, a saved product, or a booked call. A caption copied from someone else does not ask for that action.\n\nTrust. Write the proof that makes the action feel safe: a real photo, a price that says what is included, a delivery time you can keep, or a named buyer you may mention. Trust here is why they act now. The next lesson still has to state the product, the price, and how it arrives.\n\nReturn. Write what happens after they pay. A clear way to order again, a note when the order is ready, or one reason to come back. A first sale that ends in silence is not a path.\n\nIf a box is still a slogan, leave it blank until you can name the person, the action, or the proof."
      },
      {
        id: "dm-commerce",
        title: "E-commerce",
        titleZh: "电子商务",
        summary: "Product, price, delivery, and the trust signals a buyer needs.",
        kind: "material",
        body: "An online offer is complete only when a stranger can tell what they will receive, what it costs, how it arrives, and how to ask for help.\n\nWrite the price with what is included. Write the delivery time you can actually keep. Add one proof: a real photo, a named review, or a clear return rule.\n\nIf you sell across a border, say which country you ship to before a customer has to ask."
      },
      {
        id: "dm-assess",
        title: "AI Content Creation",
        titleZh: "AI 内容创作",
        summary: "Use AI to draft content without handing it your brand voice.",
        kind: "assessment",
        body: "Review before you start. Your conversion path has four boxes: how they see you, the action you ask for, the proof that makes the action feel safe, and how they buy again. An online offer still needs product, price, fulfilment, and a reason to trust you. AI can draft the words, but you check the facts and keep your own voice. Pass mark: 2 of 3.",
        quiz: [
          {
            id: "q1",
            prompt: "A conversion path shows:",
            choices: ["As many hashtags as possible", "How a person goes from seeing you to buying, and what you ask them to do", "A caption copied from a competitor"],
            answer: 1
          },
          {
            id: "q2",
            prompt: "E-commerce fundamentals include:",
            choices: ["Only a logo", "Product, price, fulfilment, and trust", "Ignoring delivery"],
            answer: 1
          },
          {
            id: "q3",
            prompt: "A second purchase is more likely when:",
            choices: ["The first order ends with no next step", "The next order is clear, and the first order did what you promised", "You change the price every week"],
            answer: 1
          }
        ]
      }
    ]
  },
  {
    id: "BIZ-GROWTH",
    number: "03",
    category: "LEADERSHIP",
    level: "Intermediate",
    title: "Business Management & Growth",
    titleZh: "商业管理与企业成长",
    description: "Strengthen planning, a one-page view of the money, operations, and the decisions that let a business last.",
    color: "gold",
    icon: "target",
    certPrefix: "BM",
    duration: "4 lessons · 4 hours",
    sortOrder: 3,
    lessons: [
      {
        id: "bm-plan",
        title: "Business Planning",
        titleZh: "商业计划",
        summary: "State who pays, for what, and how the work continues.",
        kind: "material",
        body: "A plan for this path fits on one page. Name the buyer, the offer, the price, the main cost, and the next 90 days.\n\nA slogan is not a model. The model says why someone pays you more than once, or why a one-time sale is still enough.\n\nPick one number that would tell you the plan is working. A revenue target, a repeat order, or a wait-list is enough."
      },
      {
        id: "bm-finance",
        title: "Financial Literacy",
        titleZh: "财务基础",
        summary: "Work one set of numbers, then keep a one-page view of the money.",
        kind: "material",
        body: "Revenue is what customers owe you. Cash is what you can spend. They are not the same week.\n\nUse this example once, then replace the numbers with your own. The marketing cost here is part of each order.\n\nPrice RM100. Product RM40. Packing and delivery RM10. Marketing RM15. Fixed costs RM1,500 a month.\n\nEach order leaves 100 − 40 − 10 − 15 = RM35. That RM35 is what is left to pay the fixed costs. It is not yet profit, and it is not cash until the customer pays.\n\nFixed costs of RM1,500 need 1,500 ÷ 35, which is about 43 orders in the month. Fewer orders, and the month does not cover rent and the other costs that arrive even with no sales.\n\nIf sales rise but customers pay later, the order count can pass 43 while the account still cannot pay the RM1,500. Write the delay on the page. A sale that has not been collected is not money you can spend.\n\nA 10% price cut makes the price RM90. Each order then leaves 90 − 40 − 10 − 15 = RM25. The same fixed costs need 60 orders. The cut raises profit only when the extra orders are enough to cover that smaller amount. It does not raise profit by itself.\n\nSave these four lines on this course. Call the page your financial dashboard: amount left on each order, orders needed for the fixed costs, what changes if payment is late, and what a 10% cut does to the order count. Then swap in your own price and costs."
      },
      {
        id: "bm-ops",
        title: "Business Operations",
        titleZh: "业务运营",
        summary: "Write down the steps that should not live only in your head.",
        kind: "material",
        body: "Operations are the repeated steps between a yes and a delivered promise. If only you know them, the business stops when you stop.\n\nChoose one repeat job: packing an order, onboarding a client, or sending an invoice. Write the steps in the order you actually do them.\n\nMark the step where mistakes usually happen. That is the step to check, not the step to decorate."
      },
      {
        id: "bm-assess",
        title: "Strategic Decision Making",
        titleZh: "战略决策",
        summary: "Make one growth decision with a cost and a review date.",
        kind: "assessment",
        body: "Review before you start. A business model says who pays, for what, and why the work can continue. In the worked example, each order leaves RM35 after product, packing, delivery, and marketing, and about 43 orders cover RM1,500 of fixed costs. A 10% price cut leaves RM25 an order and needs about 60 orders. Late payment can make the order count look healthy while the account still cannot pay the fixed costs. Pass mark: 2 of 3.",
        quiz: [
          {
            id: "q1",
            prompt: "A business model states:",
            choices: ["Only the company slogan", "Who pays, for what, and why the work can continue", "Last year's holiday"],
            answer: 1
          },
          {
            id: "q2",
            prompt: "Financial literacy in this path means:",
            choices: ["Ignoring cash", "Knowing revenue, costs, and cash", "Sharing bank passwords"],
            answer: 1
          },
          {
            id: "q3",
            prompt: "A 10% price cut raises profit when:",
            choices: ["Enough extra orders cover the smaller amount left on each order", "Any discount raises profit, even if you sell the same number", "Customers pay later, so the discount does not matter"],
            answer: 0
          }
        ]
      }
    ]
  },
  {
    id: "CHINA-ASEAN",
    number: "04",
    category: "GLOBAL TRADE",
    level: "Intermediate",
    title: "China–ASEAN International Business",
    titleZh: "中国—东盟国际商业",
    description: "Prepare for cross-border trade, from the buyer and the route to a conversation that can become a partnership.",
    color: "blue",
    icon: "globe",
    certPrefix: "CA",
    duration: "4 lessons · 4 hours",
    sortOrder: 4,
    lessons: [
      {
        id: "ca-eco",
        title: "China Business Ecosystem",
        titleZh: "中国商业生态",
        summary: "See the market as buyers, channels, and rules, not as a single door.",
        kind: "material",
        body: "China and ASEAN are not one market each. A buyer in a city, a platform category, and a wholesale channel can behave differently.\n\nBefore you enter, write who the buyer is, which channel reaches them, and which rule you must check: labelling, tax, platform policy, or import papers.\n\nA translated logo is not market entry. A named buyer and a way to deliver is."
      },
      {
        id: "ca-cross",
        title: "Cross-border E-commerce",
        titleZh: "跨境电商",
        summary: "Payments, delivery, and after-sales across a border.",
        kind: "material",
        body: "A cross-border listing needs the same facts as a local one, plus the border. How will the customer pay? Who carries the parcel? What happens if it arrives damaged?\n\nChoose one corridor first, such as one product into one country. Learn that route before you add five more.\n\nSay the limits in the listing. A clear 'ships to' line prevents the orders you cannot fulfil."
      },
      {
        id: "ca-trade",
        title: "International Trade and Incoterms",
        titleZh: "国际贸易与贸易术语",
        summary: "Separate delivery duties from ownership, and leave official facts blank until you have a source.",
        kind: "material",
        body: "Trade basics in this lesson are questions, not a licence to give legal advice.\n\nAn Incoterm, such as FOB or CIF, says who must deliver, when the risk of loss passes from seller to buyer, and which costs are included in the price. It does not by itself decide when ownership of the goods passes. Ownership is decided by the sale contract and the law that applies to that contract. Write the term you agreed, the risk point, and the costs. Write ownership only when the contract says it.\n\nDuty, an HS code, an import licence, and origin rules differ by product and by country. Use the official page for that country, and write the date you read it. A general explanation is not that country's rule. If you do not have the official source, leave the line blank.\n\nAsk, in writing, what is being sold, which term applies, who pays the duty, and which documents travel with the goods. Keep the answer with the order. If you do not yet know the rule, do not guess it in a customer message."
      },
      {
        id: "ca-assess",
        title: "Business Matching",
        titleZh: "商业对接",
        summary: "Prepare an introduction that a partner can answer.",
        kind: "assessment",
        body: "Review before you start. Market entry means you know the buyer, how the product moves, and which rules apply. Cross-border selling still needs payment, delivery, and after-sales. An Incoterm sets delivery duties, the point where risk passes, and which costs are included. It does not by itself transfer ownership. Duty, HS codes, licences, and origin rules need the official source for that country. Business matching works when you bring a clear offer and the partnership you want. Pass mark: 60%.",
        quiz: [
          {
            id: "q1",
            prompt: "Market entry preparation includes:",
            choices: [
              "Who the buyer is, how the product moves, and which rules apply",
              "Booking a flight only",
              "Translating the logo and stopping there"
            ],
            answer: 0
          },
          {
            id: "q2",
            prompt: "Cross-border e-commerce still needs:",
            choices: ["A social post only", "Payments, delivery, and after-sales support", "No product description"],
            answer: 1
          },
          {
            id: "q3",
            prompt: "Business matching works better when you bring:",
            choices: ["Only a business card with no details", "A clear offer and the partnership you want", "A request for unpaid work"],
            answer: 1
          },
          {
            id: "q4",
            prompt: "An Incoterm such as FOB or CIF decides:",
            choices: [
              "The moment ownership of the goods passes, on its own",
              "Delivery duties, when risk passes, and which costs are included",
              "The import licence for every country"
            ],
            answer: 1
          }
        ]
      }
    ]
  },
  {
    id: "AI-CREATIVE",
    number: "05",
    category: "INNOVATION",
    level: "Intermediate",
    title: "AI Creative & Innovation",
    titleZh: "AI 创意与创新",
    description: "Make commercial images and video you have the right to publish. Seedance is the video example, not the subject of the course.",
    color: "red",
    icon: "video",
    certPrefix: "AC",
    duration: "4 lessons · 3.5 hours",
    sortOrder: 5,
    lessons: [
      {
        id: "ac-video",
        title: "Commercial Video",
        titleZh: "商业视频",
        summary: "Write a business video first. Use a video tool only as the example.",
        kind: "material",
        body: "This lesson is about a commercial video: pictures and words you could publish for a real offer. Seedance is the example used in class. If that tool changes, or you use another one, the checks below stay.\n\nWrite the video in four beats: who it is for, the problem, the offer, and the next step. Generate only after the beats are plain enough to say out loud.\n\nBefore you generate, read the tool's terms for commercial use. If the terms do not allow the use you need, do not use the result in an advertisement.\n\nWatch the result once with the sound off. If the pictures promise something the product does not do, do not publish them. An advertisement has to be true of what you sell."
      },
      {
        id: "ac-image",
        title: "Rights, Likeness, and the Real Product",
        titleZh: "使用权、肖像与真实产品",
        summary: "Check commercial use, brands, a real person's face or voice, and the product itself.",
        kind: "material",
        body: "An AI image can explore a mood, a background, or a layout. It is a poor source of truth for how a physical product looks.\n\nIf the picture shows your product, compare it with the real item: colour, parts, size, and any mark you do not own. A mark you do not own is a trademark risk. Do not put another company's brand on your picture to make the offer look larger.\n\nA living person's face, and a living person's voice, need that person's permission before you publish them. A generated face that resembles a real person is the same problem. Do not make a fake review scene.\n\nIf the tool's terms do not allow commercial use, or you are unsure you can use the image, do not use it."
      },
      {
        id: "ac-production",
        title: "AI Video Production",
        titleZh: "AI 视频制作",
        summary: "Edit the draft into something a customer can follow.",
        kind: "material",
        body: "Production is the cut. Remove the extra shot, put the offer where a busy person will see it, and end on the action: message, shop, or booking link.\n\nAdd captions. Many people watch without sound. The captions should match what you can actually deliver.\n\nExport one version for the channel you chose in the marketing path. A second format can wait until the first one earns a response."
      },
      {
        id: "ac-assess",
        title: "AI Business Applications",
        titleZh: "AI 商业应用",
        summary: "Connect a creative tool to a real business next step.",
        kind: "assessment",
        body: "Review before you start. This path is about commercial pictures and video you have the right to publish. Seedance is only the video example. Before you publish, check commercial use in the tool's terms, any brand you do not own, permission for a real person's face or voice, and whether the picture matches the product. The words in an advertisement must be true of what you sell. A business video ends with a next step for the viewer. Pass mark: 2 of 3.",
        quiz: [
          {
            id: "q1",
            prompt: "This path is mainly about:",
            choices: ["One video app that will never change", "Commercial pictures and video you have the right to publish. Seedance is the example.", "Payroll"],
            answer: 1
          },
          {
            id: "q2",
            prompt: "Before publishing an AI image of a product:",
            choices: [
              "Assume the image is automatically accurate",
              "Check that it matches the real product and that you can use it",
              "Remove your offer"
            ],
            answer: 1
          },
          {
            id: "q3",
            prompt: "Before you publish a real person's face or voice:",
            choices: ["Assume a generated clip is free to use", "No mention of the offer", "You need their permission, and the words must be true of what you sell"],
            answer: 2
          }
        ]
      }
    ]
  },
  {
    id: "DIGITAL-TRUST",
    number: "07",
    category: "GLOBAL TRADE",
    level: "Intermediate",
    title: "Digital Trust & Cross-border Verification",
    titleZh: "数字信任与跨境商业验证",
    description: "Check one partner before you pay or promise, then keep your own cross-border trust report. The report is your record. It is not a CAFEN clearance.",
    color: "gold",
    icon: "target",
    certPrefix: "DT",
    duration: "4 lessons · 3 hours",
    sortOrder: 7,
    lessons: [
      {
        id: "dt-register",
        title: "The name on the register",
        titleZh: "登记册上的名字",
        summary: "Separate the legal name from the name in the email.",
        kind: "material",
        body: "Start with one company you might pay, supply, or rely on. Write the name they use in the message. Then look for the legal name on a public register in the country where they say they are registered.\n\nOpen that register yourself. Use the official site you found, not a link inside their email. A link in the message can show you a page they prepared.\n\nA register can show that a name was filed, the date you looked, and sometimes an address or a status. It does not show that the person writing to you works there, that the goods exist, or that a contract is safe to sign.\n\nKeep the trading name and the legal name on two lines. A shop name that differs from the legal name is ordinary. Ask why, in writing, and keep the answer. A payment name that matches neither line is a reason to stop.\n\nSave the source and the date you checked. A screenshot with no date and no source is not a check.\n\nThis lesson is not a legal opinion. When the next step would create an obligation, take it to a qualified adviser in the country involved."
      },
      {
        id: "dt-sender",
        title: "The person and the proof",
        titleZh: "写信的人，和你亲眼见到的证明",
        summary: "Match the sender to the company, then ask for one proof you can check yourself.",
        kind: "material",
        body: "The company on the register can be real while the sender is not. Compare the email domain with the website named by the company itself. A free mailbox, for a firm that claims a factory, is a question to write down. It is not yet a verdict.\n\nIf you need to call, use a phone number you found on the official register or on the company's own site. Do not use only the number printed in the email that asked you to pay.\n\nAsk for one proof you can inspect yourself. A sample sent to you, a photograph of the workplace that you can ask a follow-up question about, or a customer you are allowed to contact yourself. A logo, a catalogue, and a list of famous clients stay claims until one of them is checked.\n\nWrite who replied, on what date, and what they actually showed you. \"They seemed serious\" is not a line on the report.\n\nIf they refuse a small proof and still ask you to pay first, leave the payment line blank. Do not send the money."
      },
      {
        id: "dt-payment",
        title: "Money, mail, and claims you cannot find",
        titleZh: "付款、邮件，以及查不到的说法",
        summary: "Stop when the account, the domain, or a boast does not match what you checked.",
        kind: "material",
        body: "Read the payment instruction beside the legal name. Three names have to fit together: the beneficiary of the bank account, the company named in the contract, and the company you are actually dealing with. If you cannot explain the relationship in writing, stop.\n\nA personal account, a different company, or a new account sent in a hurry is a stop. Practice this case before you need it. The email gives a phone number and asks for the deposit today. The account name is not the company you found on the official register. The award appears only in that email. You do not pay. You call the number you found yourself, and you leave the payment line blank.\n\nLook at the website and the message together. A domain one letter away from a known firm, a link that asks you to log in, or a file you were not expecting, stays unopened. Urgency is not evidence.\n\nIf a profile, a certificate, or a client list may have been drafted by a tool, treat every name, number, and award as unchecked. Look for the award or the client somewhere other than the sender's own message. If you cannot find it, it does not go on the report as a fact.\n\nSave one page on this course for this partner only. Call it your cross-border trust report. Legal name. Trading name. The official register and the date. Sender and domain. The phone you found yourself. The proof you saw. The account beneficiary, the contract name, and the company you are dealing with. Claims you checked. Claims you could not check. The questions still open: payment, delivery, and who handles a problem after the sale.\n\nLeave a blank rather than a guess. The report is your record of one check. It is not a CAFEN clearance, a permit, a contract, or a legal opinion."
      },
      {
        id: "dt-assess",
        title: "Practical assessment",
        titleZh: "实践评估",
        summary: "Decide whether the practice case should be paid.",
        kind: "assessment",
        body: "Review the three parts before you start. A register records a filing. It does not prove the sender, the goods, or a contract. Look it up on the official source, not from a link in the email. Call a number you found yourself. The account beneficiary, the contract name, and the company you are dealing with have to fit together. A claim you cannot find does not go on the report as a fact. Your report is your record. It is not a CAFEN clearance. This course does not replace a qualified adviser. Pass mark: 60%.",
        quiz: [
          {
            id: "q1",
            prompt: "A public company register shows that:",
            choices: [
              "The person emailing you works there and the goods are real",
              "A name was filed, which you still have to connect to the sender and the goods",
              "The contract is safe to sign"
            ],
            answer: 1
          },
          {
            id: "q2",
            prompt: "The supplier asks for a deposit into an account in a different name from the company you checked. You:",
            choices: [
              "Pay, and ask why afterwards",
              "Stop, and do not send the money until the name is explained in writing",
              "Ask a chatbot to decide"
            ],
            answer: 1
          },
          {
            id: "q3",
            prompt: "An award that appears only in the supplier's message, and that you cannot find anywhere else, is:",
            choices: [
              "A fact",
              "A claim you have not checked",
              "A reason to skip the register"
            ],
            answer: 1
          },
          {
            id: "q4",
            prompt: "This course is:",
            choices: [
              "A legal opinion you can rely on in a dispute",
              "A way to decide what to check before you pay or promise",
              "A replacement for the register"
            ],
            answer: 1
          },
          {
            id: "q5",
            prompt: "The report is ready when:",
            choices: [
              "Every blank is filled, including guesses",
              "It covers one partner, the checks you did, and the blanks you refused to guess",
              "You have collected ten company names"
            ],
            answer: 1
          },
          {
            id: "q6",
            prompt: "The email asks for a deposit today and gives its own phone number. The account name is not the company on the official register. You:",
            choices: [
              "Pay, because a register record means the company is real",
              "Stop. Call the number you found yourself, and leave the payment line blank",
              "Use only the phone number in the email"
            ],
            answer: 1
          }
        ]
      }
    ]
  },
  {
    id: "PRODUCT-MARKET",
    number: "08",
    category: "BUSINESS",
    level: "Intermediate",
    title: "Product-to-Market",
    titleZh: "产品市场转化与商业价值设计",
    description: "Take one product into one country: who it is for, what must change, and whether any money is left after the costs you actually know.",
    color: "blue",
    icon: "globe",
    certPrefix: "PM",
    duration: "5 lessons · 4 hours",
    sortOrder: 8,
    lessons: [
      {
        id: "pm-value",
        title: "One product, said for one buyer",
        titleZh: "一种产品，讲给一个买家",
        summary: "Restate what you sell in the words of the person who would pay in that country.",
        kind: "material",
        body: "Pick one product and one country. Write the product as it is now, in one sentence: what it is, who buys it at home, and the price they pay. That sentence is the starting point. It is not yet the offer for the other country.\n\nWrite a second sentence for the buyer there. A cafe in Penang does not buy \"Chinese ceramic heritage\". The buyer pays for a cup that stacks, survives a busy service, and still leaves room after freight. Use your own buyer. The cafe is only a model when you do not have one yet.\n\nIf the second sentence still sounds like the brochure you use at home, the country has not changed. Name the job the product does for that buyer.\n\nKeep both sentences. The blueprint starts with the gap between them."
      },
      {
        id: "pm-scene",
        title: "The scene where it is used",
        titleZh: "使用的场景",
        summary: "Name who pays, where the product is used, and what they buy today.",
        kind: "material",
        body: "Stay with the same product and the same country. Write four lines: who pays, where the product is used, what they use now, and what would make them switch.\n\nOne scene is enough. Hotels, tourists, and online shoppers are three markets. Choose the one you could visit or write to.\n\nMark the rules you are not allowed to invent. Import rules, labels, and taxes for this product in this country stay \"not checked\" until you have an official source or an adviser who works with them. A fluent paragraph is not that source.\n\nThe scene is a hypothesis. It becomes a plan when a real buyer can recognise themselves in it."
      },
      {
        id: "pm-offer",
        title: "What changes in the offer",
        titleZh: "方案要改什么",
        summary: "Pack, language, size, and the claims you will not print.",
        kind: "material",
        body: "List what has to change so the product can travel. The pack size. A language the buyer reads. The unit they order in. What you leave out of the box so freight stays possible.\n\nThen list the words you will not print until they are checked. Food-safe, official supplier, an award, or a health claim stays off the carton and off the page while it is only a sentence you hope is true.\n\nWrite the offer in the buyer's language as well as yours, and read the translation. If you cannot read that language, ask a person who can. A tool draft is not the last reader.\n\nThe offer is ready to show when a buyer can see what arrives, what you are asking them to pay, and what you are not claiming."
      },
      {
        id: "pm-price",
        title: "The price that still leaves something",
        titleZh: "留下余额的价格",
        summary: "Separate costs you know, costs you have not checked, and the price the buyer can pay.",
        kind: "material",
        body: "Make three short lists for this one route.\n\nKnown costs: the product, the pack, and any fee you have already paid or been quoted in writing.\n\nNot checked: freight, insurance, duty, a platform fee, and the cost of a return. Leave them blank, or write \"not checked\". Do not invent a round number so the page looks finished.\n\nThe buyer's price is what they already pay for the thing they use now, or the most you have heard them say they would pay. If you have not asked, label the price as a hypothesis.\n\nSubtract only the known costs from that price. What remains is not profit. It is what is left before the unchecked costs. If nothing is left before those costs, this product is not ready for this country. Change the product, the pack, the buyer, or the country. Do not hide the gap.\n\nThe blueprint is those pages together: the two sentences, the scene, the offer, the three lists, and one test. The test names the buyer, the smallest order, and a date."
      },
      {
        id: "pm-assess",
        title: "Practical assessment",
        titleZh: "实践评估",
        summary: "The blueprint is one route, with the gaps still visible.",
        kind: "assessment",
        body: "Review before you start. One product and one country. Claims you have not checked stay off the offer. The price subtracts only costs you know, and marks the rest as not checked. A test names the buyer, the smallest order, and a date. Pass mark: 60%.",
        quiz: [
          {
            id: "q1",
            prompt: "This course asks you to prepare:",
            choices: [
              "Several countries at the same time",
              "One product and one country",
              "A new logo before you have a buyer"
            ],
            answer: 1
          },
          {
            id: "q2",
            prompt: "A claim you cannot verify belongs:",
            choices: [
              "On the carton, so the offer looks complete",
              "Off the page until you have checked it",
              "Inside the price, as a discount"
            ],
            answer: 1
          },
          {
            id: "q3",
            prompt: "Freight and duty you have not been quoted:",
            choices: [
              "Can be replaced with a tidy guess in the customer price",
              "Stay marked as not checked",
              "Are the same in every ASEAN country"
            ],
            answer: 1
          },
          {
            id: "q4",
            prompt: "The amount left after the costs you know is:",
            choices: [
              "Finished profit",
              "What remains before the costs you have not checked",
              "A reason to ignore the buyer"
            ],
            answer: 1
          },
          {
            id: "q5",
            prompt: "A useful test of the blueprint is:",
            choices: [
              "A slogan",
              "One buyer, the smallest order, and a date",
              "Ten countries in one week"
            ],
            answer: 1
          }
        ]
      }
    ]
  },
  {
    id: "TRIP-QUIZ",
    number: "09",
    category: "GLOBAL TRADE",
    level: "Foundation",
    title: "Guangzhou Learning and Business Matching Mission",
    titleZh: "广州学习与商务对接考察",
    description: "A short check before a study trip: what is confirmed, what stays blank, and what you bring back.",
    color: "gold",
    icon: "globe",
    certPrefix: "TRIP",
    duration: "2 lessons · 1 hour",
    sortOrder: 9,
    lessons: [
      {
        id: "trip-brief",
        title: "Before the trip",
        titleZh: "出发之前",
        summary: "Write what is already confirmed, and leave the rest blank.",
        kind: "material",
        body: "This check is for one study trip. Write the place, the dates, and who is hosting, but only where you have it in writing from CAFEN or the host.\n\nThen write three lines you will not invent. The cost you have not been told. The buyer or workshop you have not been introduced to. The result you hope for, marked as a hope, not a promise.\n\nA trip is a visit. It is not a contract, a clearance, or a sale. What you bring back is a page of notes you can use: who you met, what you saw, and what still needs a written answer."
      },
      {
        id: "trip-assess",
        title: "Trip quiz",
        titleZh: "行程测验",
        summary: "Three questions on what a study trip confirms.",
        kind: "assessment",
        body: "Review before you start. Write only what is confirmed. Costs and introductions you do not have stay blank. The page you bring back is notes, not a contract. Pass mark: 60%.",
        quiz: [
          {
            id: "q1",
            prompt: "This quiz is about:",
            choices: [
              "A discount on the courses already on this site",
              "One study trip, and what you can confirm before you go",
              "A contract the trip signs for you"
            ],
            answer: 1
          },
          {
            id: "q2",
            prompt: "A cost the host has not told you:",
            choices: [
              "Can be filled with a round number so the page looks finished",
              "Stays blank until it is in writing",
              "Is the same on every trip"
            ],
            answer: 1
          },
          {
            id: "q3",
            prompt: "What you bring back from the trip is:",
            choices: [
              "Notes of who you met, what you saw, and what still needs a written answer",
              "A clearance that the partner is approved",
              "A sale that is already agreed"
            ],
            answer: 0
          }
        ]
      }
    ]
  }
];

export const guides = [
  {
    id: "using-cafen",
    tag: "START HERE",
    audience: "member",
    title: "How to use CAFEN",
    titleZh: "怎么使用 CAFEN",
    summary: "Where to continue a lesson, what the reading line means, and where certificates and the directory live.",
    sortOrder: 0,
    body: "## Where you land\n\nAfter you log in, the site opens on My learning. The bar shows My learning, Courses, Community, and Guidance. The mark at the top left returns to the public homepage and keeps you signed in. Back to the website in the footer does the same thing.\n\nYour name stays on the bar. Settings is under that name. If this account can also be a mentor, the same place lets you switch screens. A member account does not show that switch.\n\n## Continue a lesson\n\nOpen a course from My learning or from Courses. The card at the top of My learning returns you to the lesson you were reading, or to the next unfinished one.\n\nOn a phone the lesson is shown first. The list of parts sits behind a button that says which part you are on, such as Part 2 of 14. A thin gold bar shows how far through the course you are. The certificate card stays hidden until every part is complete.\n\n## A long lesson remembers the paragraph\n\nWhen a lesson has several paragraphs, the site remembers the last one that passed the top of the screen. Next time, a line marks it and says you left off here. English and Chinese are remembered separately, so changing the language does not move the other mark.\n\nThe place is saved when you leave the lesson, or after a short pause. If you have read further, you can jump back to that line. A short lesson can show Partway in the part list without drawing a line.\n\nThe line is only a bookmark. It does not mark the lesson complete, and it does not earn a certificate. When you have finished the part, mark it complete. The line is then cleared. A quiz does not use this line.\n\n## The practical assessment\n\nSome courses end with an assessment. Answer every question before you submit. A question you skip is pointed out, and the form does not send.\n\nThe pass mark is 60%. A pass shows a card with the score and how many answers were correct. That result stays on the account, and the questions are hidden the next time you open the lesson. A miss stays marked. Change those answers and submit again. A failed attempt is not stored as complete.\n\n## Certificates\n\nA path certificate can be generated after every part of that course is complete, including the assessment, and only when your membership includes certificates for that course. Generating it twice does not create a second number. My learning lists path certificates and lesson certificates separately.\n\nAnyone with the number can check it on the public verify page. A revoked certificate stays on record and does not verify as valid.\n\n## Community\n\nCommunity lists gatherings that are still ahead and gatherings that have finished. A gathering that is not open to your membership is one line: contact CAFEN for a seat. Seats are arranged by CAFEN.\n\nSigned-in members can write one introduction: who you want to meet, and what you can offer. The directory then shows your company, your country, and those two lines. It does not show your email.\n\n## Your company, and the language\n\nSettings holds your name, email, country, company name, and what the company does. Changing the password asks for the current password. The eye inside a password field shows or hides what you typed.\n\nEnglish and 中文 switch at the end of the bar. Course titles, lesson text, and these guides follow that choice. On a phone the same switch is inside the menu."
  },
  {
    id: "learning-guidelines",
    tag: "GUIDE",
    audience: "member",
    title: "CAFEN Learning Guidelines",
    titleZh: "学习说明",
    summary: "How parts, the 60% assessment, and the two kinds of certificate work.",
    sortOrder: 1,
    body: "## What a course contains\n\nA course is a set of parts in a fixed order. Most parts are reading. The last part is often a practical assessment. The number of parts is not the same on every course: one may have a few, another may have many. The part list is the order you are expected to follow.\n\nA reading part is complete when you mark it done. The assessment is complete only when the score reaches the pass mark. A draft course is not visible to members, and it cannot issue a certificate.\n\n## The pass mark\n\nThe pass mark is 60%. Every question needs an answer before the form will submit. The result card shows the score and, when the count is known, how many were correct. Missed questions stay marked so you can change them and try again.\n\nA score below 60% is not stored as a completed part. A pass is stored once. Opening the lesson again shows the card, not the questions.\n\n## Two kinds of certificate\n\nA lesson certificate, where a part offers one, recognises that one finished part. A path certificate recognises the whole course, including the assessment. The names are different, and so are the requirements.\n\nGenerating either certificate twice does not create a second number. A revoked certificate stays on record and will not verify as valid. The public check uses the number on the certificate, including the number in the QR code.\n\n## What the account stores\n\nThe account stores which parts are complete, the passing quiz score, and the paragraph you last reached in an unfinished reading part. The reading mark is not completion. Marking a part complete clears that mark.\n\nAnother member cannot see this record. A mentor sees progress only for members an administrator has assigned, and that view does not include your email, your password, or your payments."
  },
  {
    id: "responsible-ai",
    tag: "GUIDE",
    audience: "member",
    title: "Responsible AI Guide",
    titleZh: "负责任的 AI 指南",
    summary: "What a tool may draft, what you must check, and what never goes into a public box.",
    sortOrder: 2,
    body: "## What to use it for\n\nUse a tool to draft, compare, outline, and practise. A first draft of a product description, a list of questions for a buyer, or a translation you will read yourself are reasonable uses.\n\nYou still decide what is sent to a customer or published under your name or your company's name.\n\n## What not to invent\n\nDo not use a tool to invent credentials, customer reviews, certificates, sales figures, or a product you cannot deliver. Do not present another person's private work as your own.\n\nIf a picture or a paragraph will be published, you need the right to use it. A generated image of a real product must still match the product a buyer would receive.\n\n## What stays out of public tools\n\nKeep passwords, identity documents, bank details, and a customer's private contacts out of public tools. Rewrite a lesson draft that contains those details before you paste it anywhere.\n\nIf the tool has a setting that stops your chats being used for training, turn it on before you paste business material.\n\n## Check before you publish\n\nCheck names, prices, dates, and any claim about the law, a tax, a visa, or a market. A fluent sentence can still be wrong. If you cannot check a claim, leave it out.\n\n## The decision stays with you\n\nA contract, a medical claim, or a promise to a buyer needs a person who can stand behind it. The tool does not sign, and it does not take the complaint if the claim is wrong.\n\nOn CAFEN, the words in a lesson or a community introduction are the author's. A published lesson is something the mentor is willing to teach."
  },
  {
    id: "readiness",
    tag: "TOOLKIT",
    audience: "member",
    title: "Business Readiness Toolkit",
    titleZh: "商业准备工具",
    summary: "Five lines you can say in under a minute, and the three places on CAFEN where they should match.",
    sortOrder: 3,
    body: "## Write five lines\n\nWrite your name, your country, what you sell, who it is for, and the partnership or skill you want next. Five lines are enough. A page that says you are open to anything gives the other person nothing to answer.\n\n## Use the same lines in three places\n\nUse them when a course asks you to describe the business. Use them again in Community: who you want to meet, and what you can offer. Settings holds the company name and a short line about what the company does. Those three places should not contradict each other.\n\nThe directory shows the company and those lines. It does not show your personal email.\n\n## Say it in under a minute\n\nBefore you ask CAFEN for a seat at an introduction, be able to say the five lines out loud. Bring one request. A buyer, a supplier, or a partner is a request. A list of ten is not.\n\n## Rewrite when the offer changes\n\nA certificate shows a course you finished. It does not show what you sell this month. When the offer changes, rewrite the five lines, the community introduction, and the company line in Settings.\n\n## A profile someone can reply to\n\nA useful line names the work and the person it is for. \"I sew small runs of linen shirts for shops in Vietnam, and I want a fabric supplier in Guangdong\" can be answered. \"Looking for opportunities\" cannot."
  },
  {
    id: "market-notes",
    tag: "GUIDE",
    audience: "member",
    title: "China–ASEAN Market Notes",
    titleZh: "中国—东盟市场笔记",
    summary: "How to prepare one cross-border conversation, and what an introduction does not decide for you.",
    sortOrder: 4,
    body: "## Pick one direction\n\nPick one product, one country, and one type of partner. Write what you can supply and what you need from the other side. A second country can wait until the first conversation has a next step.\n\n## Ask three things\n\nAsk about payment, delivery, and who handles a problem after the sale. Those three answers tell you whether a match is ready. A warm conversation that never reaches them is still an introduction, not a deal.\n\n## What an introduction is\n\nA CAFEN introduction is a place to meet. It is not a permit, a distributor agreement, or legal advice. Anything that creates an obligation — a payment, a shipment, a contract — goes to a qualified adviser in the country involved.\n\nDo not announce a partnership until both sides have confirmed it.\n\n## Before the meeting\n\nSend the five lines from the readiness guide ahead of time, and ask for the same in return. Agree the language of the meeting. If you will use a translated draft, read it yourself before you send it.\n\n## After the meeting\n\nWrite what was agreed, what is still open, and the date you will follow up. If payment, delivery, or after-sales is still unknown, the next message asks for that. It does not assume the deal is done.\n\n## Rules differ by product\n\nImport rules, labels, and taxes differ by product and by country. This page cannot list them, and a general note should not be treated as the rule for your goods. Check the official source for that product and that country, or ask an adviser who works with it."
  },
  {
    id: "mentor-start",
    tag: "MENTOR",
    audience: "mentor",
    title: "A new mentor's first week",
    titleZh: "新导师的第一周",
    summary: "How to open the mentor screen, publish a course, and read the progress of members assigned to you.",
    sortOrder: 5,
    body: "## If you have just joined, start here\n\nRead this once before you build a course. The guides under For members describe the screen a learner sees: the reading line, the 60% assessment, certificates, and the directory. Read those too. Enter as a member when you want to walk through a course the way a learner does.\n\nThere is no separate handbook for administrators on this page.\n\n## Choose the mentor screen\n\nThe first time an account has more than one role, the site asks which screen to open. Choose Enter as a mentor. You can change this later from your name on the bar. Enter as a member opens My learning, Courses, Community, and Guidance, without the course editor.\n\nThe mark at the top left opens the public homepage. You stay signed in. Back to the website in the footer does the same thing.\n\n## Add a course\n\nOpen Your courses, then Add a course. Title is the name on the English site. Subtitle is the name on the Chinese site. Members see the name that matches the language they chose.\n\nAdd the parts in order. A reading part holds the text, and it can hold photos and videos. A large photo is fitted inside the lesson. It does not spread across the whole screen. Keep each part short enough to finish in one sitting. A long document can be several parts.\n\nA practical assessment does not use the text editor. Each question needs a prompt, between two and four choices, and one correct answer, in English and in Chinese. Members pass at 60%. They must answer every question before the form will submit.\n\n## Save a draft, or publish\n\nSave draft keeps the course on your list only. Members do not see it, and it cannot issue a certificate. Publish makes the course available to members whose membership includes it.\n\nYou can edit and delete a course you created. A course someone else created does not appear on your list. If you leave the form with unsaved changes, the page asks before it discards them. Preview this part shows the current language the way a member would read it.\n\n## Progress\n\nOpen Progress. The list is only the members an administrator assigned to you. For each member you can see the part they reached, a passing quiz score, a certificate number, and Stopped here when they have a reading mark but have not finished that part.\n\nYou do not see their email, their password, or their payments. If the list is empty, no member has been assigned yet. You can still create and publish courses. Ask an administrator when a member should be added to your list.\n\n## What members will treat as teaching\n\nA published lesson is teaching material. Check names, prices, and any claim about a market before you publish. Use photos and videos you have the right to show. The member guides on responsible use and on market notes are the same standard a learner is asked to follow."
  }
];

export const plans = [
  {
    code: "basic",
    name: "Basic Member",
    description: "Guidance library and the Digital & AI Foundations path.",
    priceCents: 2900,
    currency: "USD",
    tier: "basic",
    includesCertificates: 0,
    sortOrder: 1,
    features: [
      "Guides on learning, AI, and market preparation",
      "Digital & AI Foundations lessons",
      "Community introduction"
    ]
  },
  {
    code: "professional",
    name: "Professional Member",
    description: "Every learning path. Certificates are not included.",
    priceCents: 9900,
    currency: "USD",
    tier: "professional",
    includesCertificates: 0,
    sortOrder: 2,
    features: [
      "Every published course",
      "Assessments and saved progress",
      "Guidance library and community"
    ]
  },
  {
    code: "premium",
    name: "Premium Member",
    description: "All paths, certificates, premium gatherings, and the member network.",
    priceCents: 19900,
    currency: "USD",
    tier: "premium",
    includesCertificates: 1,
    sortOrder: 3,
    features: [
      "All learning paths",
      "Lesson and learning path certificates",
      "Premium community gatherings"
    ]
  },
  {
    code: "path",
    name: "Single Learning Path",
    description: "One path, including its lesson and path certificates.",
    priceCents: 4900,
    currency: "USD",
    tier: null,
    includesCertificates: 1,
    sortOrder: 4,
    features: [
      "Lessons for the path you choose",
      "Assessment",
      "Certificates for that path"
    ]
  }
];

export const events = [
  {
    id: "open-studio",
    title: "New Member Studio",
    titleZh: "新会员交流",
    eventDate: "2026-04-18",
    location: "Online",
    summary: "A short introduction session for members who have just joined.",
    premiumOnly: 0,
    sortOrder: 1
  },
  {
    id: "matching-circle",
    title: "China–ASEAN Matching Circle",
    titleZh: "中国—东盟对接会",
    eventDate: "2026-06-12",
    location: "Kuala Lumpur and online",
    summary: "Bring a one-page offer and meet founders working across the corridor.",
    premiumOnly: 1,
    sortOrder: 2
  },
  {
    id: "ai-clinic",
    title: "AI Tools Clinic",
    titleZh: "AI 工具诊所",
    eventDate: "2026-08-07",
    location: "Online",
    summary: "Practise one business task with DeepSeek, Kimi, or a video workflow.",
    premiumOnly: 1,
    sortOrder: 3
  }
];

export const SIGNATORY = "Programme Director, CAFEN Academy";

export const DEMO_ADMIN = {
  email: "admin@cafen.local",
  password: "cafen-admin-demo",
  fullName: "CAFEN Admin",
  country: "Singapore"
};

export const COUNTRIES = [
  "China",
  "Brunei",
  "Cambodia",
  "Indonesia",
  "Laos",
  "Malaysia",
  "Myanmar",
  "Philippines",
  "Singapore",
  "Thailand",
  "Vietnam",
  "Other"
];
