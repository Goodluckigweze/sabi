/* Sentient Front Door agent layer.
   Router agent, specialist skill registry, guard check stub, and the
   offline research demo answer.

   Skill cards follow the EvoSkill pattern from Sentient (Apache
   License 2.0): named skill, trigger, steps, quality checks. The
   research flow adapts the OpenDeepSearch approach (Apache License
   2.0): plan sub-questions, search, synthesise with sources.
   Recursive task splitting is a clean-room implementation of a
   general idea. No ROMA code is used, because ROMA has no licence
   file and grants no reuse rights. Dobby weights are not bundled. */
(function (global) {
  "use strict";

  var SKILLS = {
    cv: {
      name: "cv-builder",
      label: "CV Builder",
      cost: 5,
      trigger: "CV or resume request",
      card: "skills/cv-builder.md"
    },
    letter: {
      name: "application-letter",
      label: "Application Letter",
      cost: 3,
      trigger: "application letter or job application request",
      card: "skills/application-letter.md"
    },
    exam: {
      name: "exam-explainer",
      label: "Exam Explainer",
      cost: 1,
      trigger: "WAEC or JAMB topic explanation request",
      card: "skills/exam-explainer.md"
    },
    research: {
      name: "ask-and-research",
      label: "Ask and Research",
      cost: 4,
      trigger: "research question with sources",
      card: "skills/ask-and-research.md"
    }
  };

  /* Router agent: reads intent in the chosen language. Keyword routing
     is deliberate for the demo: fast, free, works offline, and honest.
     A model router can replace it in phase 1 without changing the
     specialist skills. */
  function routeIntent(text) {
    var s = String(text || "").toLowerCase();
    if (/\bcv\b|resume|curriculum/.test(s)) return { service: "cv", reason: "CV request" };
    if (/exam|waec|jamb|study topic/.test(s)) return { service: "exam", reason: "exam topic request" };
    if (/letter|apply for|application letter/.test(s)) return { service: "letter", reason: "letter request" };
    if (/stake|burn|credits?\b/.test(s) && !/what|why|how|explain|research|news|price/.test(s)) {
      return { service: "credits", reason: "credits question" };
    }
    if (/research|what is|what are|why|how does|how do|explain|news|price of|latest|compare|sentient|sent\b|crypto|bitcoin|token/.test(s)) {
      return { service: "research", reason: "research question" };
    }
    if (/job|work\b/.test(s)) return { service: "letter", reason: "job help request" };
    return { service: null, reason: "no clear intent" };
  }

  /* Guard check stub. Stands before every future money action.
     In this demo stake and burn are phase 2 preview only, so the
     guard blocks them plainly instead of pretending they ran. */
  var MONEY_ACTIONS = ["stake", "burn", "pay", "send"];
  function guardCheck(action) {
    if (!action || MONEY_ACTIONS.indexOf(action.type) === -1) {
      return { approved: true, reason: "Not a money action." };
    }
    if (action.phase !== "live") {
      return {
        approved: false,
        reason: "Guard check: " + action.type + " is phase 2 preview in this demo. No wallet is connected and no transaction ran."
      };
    }
    if (!(action.amount > 0)) {
      return { approved: false, reason: "Guard check: amount must be above zero." };
    }
    if (action.limit != null && action.amount > action.limit) {
      return { approved: false, reason: "Guard check: amount is above the spending limit." };
    }
    if (!action.recipient || !action.task) {
      return { approved: false, reason: "Guard check: recipient and task must match what the user approved." };
    }
    return { approved: true, reason: "Guard check passed." };
  }

  /* Clean-room recursive task splitting: break one research question
     into at most four smaller sub-questions, answered in order. */
  function planSubQuestions(question) {
    var q = String(question || "").trim().replace(/\s+/g, " ");
    var parts = q.split(/\s+(?:and|plus|also)\s+/i).filter(function (p) { return p.length > 8; });
    var subs = [];
    if (parts.length > 1) {
      parts.slice(0, 3).forEach(function (p) { subs.push(p.replace(/[?.]+$/, "") + "?"); });
    } else {
      subs.push(q);
    }
    subs.push("What are the key facts and numbers?");
    subs.push("What should a beginner watch out for?");
    return subs.slice(0, 4);
  }

  /* Built-in demo knowledge for offline research mode. Clearly
     labelled demo data, never presented as live search results. */
  var DEMO_TOPICS = [
    {
      match: /sentient|sent\b|grant/,
      answer: "Sentient is an open source AI project. Its foundation runs an Open Source AGI grant programme with rolling review, and the SENT token is meant to pay for agent services and curation. In this product, SENT gets work through stake-for-daily-credits and burn-for-extra-credits, so holders fund real usage instead of only trading.",
      points: [
        "Open agents: EvoSkill and OpenDeepSearch are Apache License 2.0.",
        "The old hosted chat is gone, so a new front door has room to win users.",
        "Daily-need tasks in local languages are the adoption wedge."
      ]
    },
    {
      match: /waec|jamb|exam|study/,
      answer: "For WAEC and JAMB, past questions plus topic-by-topic revision beat random reading. Pick one subject, finish one topic, answer practice questions, then check the marking guide. The Exam Explainer service in this app follows that pattern.",
      points: [
        "Revise by topic, not by whole textbook.",
        "Practice questions reveal weak spots fast.",
        "Short daily sessions beat one long cram."
      ]
    },
    {
      match: /cv|job|letter|work/,
      answer: "A strong application is specific: name the exact role, show matching skills with proof, keep it to one or two pages, and make contact details easy to find. The CV Builder and Application Letter services in this app produce ready drafts from guided answers.",
      points: [
        "Match skills to the job advert words.",
        "Proof beats adjectives: numbers, tools, results.",
        "One clean page is better than three crowded pages."
      ]
    }
  ];

  function demoResearch(question, language) {
    var q = String(question || "").trim();
    var topic = null;
    for (var i = 0; i < DEMO_TOPICS.length; i++) {
      if (DEMO_TOPICS[i].match.test(q.toLowerCase())) { topic = DEMO_TOPICS[i]; break; }
    }
    var subs = planSubQuestions(q);
    var answer = topic
      ? topic.answer
      : "Here is a structured starting answer for: " + q + ". Break the question into smaller parts, check the key facts from trusted sources, compare at least two views, then decide. Live search and a model will fill this in fully once a provider key is configured on the server.";
    var points = topic ? topic.points : [
      "Define the question in one line before searching.",
      "Prefer primary sources over reposts.",
      "Check dates. Old answers can be wrong today."
    ];
    return {
      mode: "demo",
      language: language || "en",
      question: q,
      subQuestions: subs,
      answer: answer,
      keyPoints: points,
      sources: [
        { title: "Built-in demo data (offline mode, not live search)", url: null },
        { title: "Skill card: skills/ask-and-research.md", url: null }
      ],
      note: "Offline demo mode. No model or search key is configured, so this answer comes from built-in data and is labelled as such."
    };
  }

  var api = {
    SKILLS: SKILLS,
    routeIntent: routeIntent,
    guardCheck: guardCheck,
    planSubQuestions: planSubQuestions,
    demoResearch: demoResearch
  };

  global.SFD_AGENTS = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
