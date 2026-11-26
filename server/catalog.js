export const paths = [
  {
    id: "AI-FOUNDATION",
    number: "01",
    category: "TECHNOLOGY",
    level: "Foundation",
    title: "Digital & AI Foundations",
    titleZh: "数码与人工智能基础",
    description: "Build confidence with practical AI tools and learn how to apply them responsibly in everyday business.",
    color: "blue",
    icon: "sparkles",
    certPrefix: "AI",
    duration: "4 lessons · 2.5 hours",
    sortOrder: 1,
    lessons: [
      {
        id: "ai-intro",
        title: "Introduction to AI",
        titleZh: "AI 基础知识",
        summary: "What AI can do for a small business, and what it should not decide for you.",
        kind: "material",
        body: "Artificial intelligence in this path means software that drafts, summarises, translates and spots patterns. It does not know your customers, your cash, or your reputation.\n\nStart with one job you already do: answering a repeated question, turning notes into a follow-up, or comparing two suppliers. Write down the input you will give the tool and the decision you will still make yourself.\n\nA useful prompt names four things: who you are, what you are trying to produce, the facts the tool must respect, and the shape of the answer. Never paste passwords, identity numbers, or a customer's private files into a public tool."
      },
      {
        id: "ai-deepseek",
        title: "DeepSeek Fundamentals",
        titleZh: "DeepSeek 实际应用",
        summary: "Use DeepSeek for research and structured reasoning.",
        kind: "material",
        body: "Use DeepSeek when the task is to research, compare, or reason through a problem. Ask it to show the steps, the assumptions, and the points you should verify.\n\nA practical workflow: describe the business question, ask for three options, then ask what would have to be true for each option to work. Check any number, law, or market claim before you repeat it to a client.\n\nKeep a short record of the question you asked and the decision you made. That record is yours. The chat is only a draft."
      },
      {
        id: "ai-kimi",
        title: "Kimi AI Applications",
        titleZh: "Kimi AI 工作流程",
        summary: "Turn long notes and documents into work you can use.",
        kind: "material",
        body: "Kimi is used here for long material: meeting notes, a supplier brief, a policy page, or a stack of research. Ask for a summary with decisions, open questions, and next actions.\n\nGive it the audience. A summary for yourself can be detailed. A summary for a customer should be short, plain, and free of internal comments.\n\nBefore you send anything onward, read it once for names, prices, and promises you did not actually make."
      },
      {
        id: "ai-assess",
        title: "Practical AI Assessment",
        titleZh: "AI 实践评估",
        summary: "Show that you can choose a tool, write a careful prompt, and keep the decision.",
        kind: "assessment",
        body: "Review before you start. Responsible use means you check facts, protect customer data, and keep the final decision. DeepSeek is the tool in this path for research and structured reasoning. A useful prompt names your role, the task, the context, and the output you want. Pass mark: 2 of 3.",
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
            prompt: "In this path, DeepSeek is for:",
            choices: ["Replacing your accountant", "Research and structured reasoning", "Issuing certificates"],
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
    description: "Develop a clearer digital presence, useful content, and the basics of selling online.",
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
        title: "Social Media Strategy",
        titleZh: "社交媒体策略",
        summary: "Plan a small set of posts that lead to one next step.",
        kind: "material",
        body: "Pick one main channel where your buyers already spend time. A second channel can wait.\n\nEach post needs an audience and an action: ask a question, invite a reply, or point to a product. A caption copied from a competitor teaches people to remember the competitor.\n\nPlan four posts, not forty. One shows the product, one shows the process, one answers a common question, and one tells people how to buy."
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
        body: "Review before you start. A useful post starts with the audience and the action you want. An online offer still needs product, price, fulfilment, and a reason to trust you. AI can draft the words, but you check the facts and keep your own voice. Pass mark: 2 of 3.",
        quiz: [
          {
            id: "q1",
            prompt: "A useful social post starts with:",
            choices: ["As many hashtags as possible", "The audience and the action you want", "A caption copied from a competitor"],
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
            prompt: "AI-written content still needs:",
            choices: ["No review", "Your brand voice and a factual check", "Someone else's photos without permission"],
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
    description: "Strengthen planning, money awareness, operations, and the decisions that let a business last.",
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
        summary: "Separate revenue, cost, and the cash that is actually in the account.",
        kind: "material",
        body: "Revenue is what customers owe you. Cash is what you can spend. They are not the same week.\n\nList the costs that happen even if you make no sales, then the costs that arrive with each order. The gap between price and order cost is what pays the first list.\n\nYou do not need a complicated system to start. A monthly note of money in, money out, and what you owe is the habit this lesson asks for."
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
        body: "Review before you start. A business model says who pays, for what, and why the work can continue. Financial literacy here means you can name revenue, costs, and cash. A growth decision names a goal, a cost, and how you will know it worked. Pass mark: 2 of 3.",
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
            prompt: "A growth decision should name:",
            choices: ["A goal, a cost, and how you will know it worked", "A guess with no review date", "Only a new logo"],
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
        title: "International Trade",
        titleZh: "国际贸易基础",
        summary: "The basic questions to ask before you ship or source.",
        kind: "material",
        body: "Trade basics in this lesson are questions, not a licence to give legal advice. What is being sold, who owns it in transit, who pays the duty, and which documents travel with the goods?\n\nAsk a freight forwarder or platform those questions in writing. Keep the answer with the order.\n\nIf you do not yet know the rule, do not guess it in a customer message."
      },
      {
        id: "ca-assess",
        title: "Business Matching",
        titleZh: "商业对接",
        summary: "Prepare an introduction that a partner can answer.",
        kind: "assessment",
        body: "Review before you start. Market entry means you know the buyer, how the product moves, and which rules apply. Cross-border selling still needs payment, delivery, and after-sales. Business matching works when you bring a clear offer and the partnership you want. Pass mark: 2 of 3.",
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
    description: "Use AI for images and video while keeping the real product, the rights, and the next step clear.",
    color: "red",
    icon: "video",
    certPrefix: "AC",
    duration: "4 lessons · 3.5 hours",
    sortOrder: 5,
    lessons: [
      {
        id: "ac-video",
        title: "Seedance AI Video",
        titleZh: "Seedance AI 视频",
        summary: "A short workflow for an AI-assisted business video.",
        kind: "material",
        body: "Seedance is the video tool in this path. Use it to draft motion from a script you wrote, not to invent a product you do not sell.\n\nWrite the video in four beats: who it is for, the problem, the offer, and the next step. Generate only after the beats are plain enough to say out loud.\n\nWatch the result once with the sound off. If the pictures promise something the product does not do, do not publish them."
      },
      {
        id: "ac-image",
        title: "AI Image Generation",
        titleZh: "AI 图像生成",
        summary: "Make images that match the real offer and that you have the right to use.",
        kind: "material",
        body: "An AI image can explore a mood, a background, or a layout. It is a poor source of truth for how a physical product looks.\n\nIf the picture shows your product, compare it with the real item: colour, parts, size, and any mark you do not own.\n\nDo not generate a living person's likeness, a copied brand, or a fake review scene. If you are unsure you can use an image, do not use it."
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
        body: "Review before you start. Seedance is the AI video workflow in this path. Before you publish an AI image of a product, check that it matches the real item and that you have the right to use it. A business video ends with a next step for the viewer. Pass mark: 2 of 3.",
        quiz: [
          {
            id: "q1",
            prompt: "Seedance is used in this path for:",
            choices: ["Payroll", "An AI video workflow", "Certificate numbers"],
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
            prompt: "A business video should end with:",
            choices: ["Unrelated music only", "No mention of the offer", "A clear next step for the viewer"],
            answer: 2
          }
        ]
      }
    ]
  }
];

export const guides = [
  {
    id: "learning-guidelines",
    tag: "START HERE",
    title: "CAFEN Learning Guidelines",
    titleZh: "学习说明",
    summary: "How lessons, assessments, and the two kinds of certificate work.",
    sortOrder: 1,
    body: "Each learning path has four lessons. The last lesson is an assessment. You need 2 correct answers out of 3 to pass it. Other lessons are complete when you mark them done.\n\nA lesson certificate recognises one finished lesson. A learning path certificate recognises the whole path, including the assessment. The names are different, and so are the requirements.\n\nProgress is stored on your member account. Generating a certificate twice does not create a second number. A revoked certificate stays on record and will not verify as valid."
  },
  {
    id: "responsible-ai",
    tag: "GUIDE",
    title: "Responsible AI Guide",
    titleZh: "负责任的 AI 指南",
    summary: "Privacy, accuracy, and the decisions that stay with you.",
    sortOrder: 2,
    body: "Use AI to draft, compare, and practise. Do not use it to invent credentials, reviews, or a product you cannot deliver.\n\nKeep customer data, passwords, and identity documents out of public tools. If a tool offers a setting that stops training on your chats, turn it on before you paste business material.\n\nCheck names, prices, dates, and any claim about the law or a market. If you cannot check it, do not publish it."
  },
  {
    id: "readiness",
    tag: "TOOLKIT",
    title: "Business Readiness Toolkit",
    titleZh: "商业准备工具",
    summary: "A one-page profile you can reuse in learning and in the network.",
    sortOrder: 3,
    body: "Write five lines: your name, your country, what you sell, who it is for, and the partnership or skill you want next.\n\nUse the same five lines in your community introduction. Partners can answer a clear offer. They cannot answer a profile that only says 'open to anything'.\n\nReview the page when your offer changes. A certificate shows you finished a path. This page shows what you are building now."
  },
  {
    id: "market-notes",
    tag: "GUIDE",
    title: "China–ASEAN Market Notes",
    titleZh: "中国—东盟市场笔记",
    summary: "How to prepare one cross-border conversation without pretending the rules are simple.",
    sortOrder: 4,
    body: "Pick one direction: one product, one country, one type of partner. Write what you can supply and what you need from the other side.\n\nAsk about payment, delivery, and who handles a problem after the sale. Those three answers tell you whether a match is ready.\n\nCAFEN introductions are a place to meet. They are not a permit, a distributor agreement, or legal advice. Take anything that creates an obligation to a qualified adviser in the country involved."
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
      "All five learning paths",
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
