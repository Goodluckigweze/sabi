/* Sentient Front Door MVP.
   Chat, four services, daily free credits, mock stake/burn panel,
   roadmap panel, receipt cards. Research calls api/research when
   deployed with a provider key, and falls back to labelled demo
   mode otherwise. No wallet in this phase. */
(function () {
  "use strict";

  var DAILY_CREDITS = 20;
  var COSTS = { cv: 5, letter: 3, exam: 1, research: 4 };
  var lang = "pcm";
  try {
    var savedLang = localStorage.getItem("sfd-lang");
    if (savedLang && LANGUAGES.some(function (l) { return l.code === savedLang; })) lang = savedLang;
  } catch (e) { /* private mode, default Pidgin */ }
  var flow = null; /* active guided flow: {service, step, answers} */

  var chatLog = document.getElementById("chatLog");
  var quickReplies = document.getElementById("quickReplies");
  var chatForm = document.getElementById("chatForm");
  var chatInput = document.getElementById("chatInput");
  var traceFeed = null;
  var traceBlock = null;

  /* Visible agent registry. Marks are plain letters, status is honest:
     router and research are live, specialists run on-device, guard is
     preview until money actions launch. */
  var AGENTS = {
    router: { nameKey: "routerName", mark: "R" },
    cv: { nameKey: "cvAgentName", mark: "CV" },
    letter: { nameKey: "letterAgentName", mark: "L" },
    exam: { nameKey: "examAgentName", mark: "E" },
    research: { nameKey: "researchAgentName", mark: "Q" },
    guard: { nameKey: "guardName", mark: "G" }
  };
  var activeAgent = null;
  function agentName(id) { return AGENTS[id] ? t(AGENTS[id].nameKey) : t("routerName"); }
  function setActiveAgent(id) {
    activeAgent = id;
    document.querySelectorAll(".agent-chip").forEach(function (card) {
      var on = card.getAttribute("data-agent") === id;
      card.classList.toggle("active", on);
      if (on) card.setAttribute("aria-current", "true"); else card.removeAttribute("aria-current");
    });
    var sub = document.getElementById("chatSubtitle");
    if (sub) sub.textContent = id ? agentName(id) + " · " + t("statusWorking") : t("agentsOnline");
  }
  function startTrace(agentId) {
    setActiveAgent(agentId);
    traceBlock = document.createElement("details");
    traceBlock.className = "trace-block";
    traceBlock.open = true;
    var summary = document.createElement("summary");
    summary.textContent = t("traceTitle") + " · " + agentName(agentId);
    traceFeed = document.createElement("ol");
    traceFeed.className = "trace-feed";
    traceBlock.appendChild(summary);
    traceBlock.appendChild(traceFeed);
    chatLog.appendChild(traceBlock);
    updateEmptyState();
    scrollChat();
  }
  function trace(text, state) {
    if (!traceFeed) startTrace(activeAgent || "router");
    var li = document.createElement("li");
    li.className = "trace-step" + (state ? " trace-" + state : "");
    var dot = document.createElement("span");
    dot.className = "trace-dot";
    dot.setAttribute("aria-hidden", "true");
    var body = document.createElement("span");
    body.textContent = text;
    li.appendChild(dot);
    li.appendChild(body);
    traceFeed.appendChild(li);
    while (traceFeed.children.length > 14) traceFeed.removeChild(traceFeed.firstChild);
    scrollChat();
    return li;
  }
  function traceDone(li, text) {
    if (!li) return;
    li.className = "trace-step trace-done";
    li.lastChild.textContent = text;
  }
  function skillTrace(service) {
    var skill = window.SFD_AGENTS.SKILLS[service];
    trace(agentName(service) + ": skill loaded, " + skill.name + " (" + skill.card + ").");
    trace("Cost governor: " + COSTS[service] + " credits, cap set before work starts.");
  }

  function t(key) { return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function titleCase(s) {
    return String(s || "").trim().replace(/\s+/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }
  function sentence(s) {
    s = String(s || "").trim();
    if (!s) return "";
    s = s.charAt(0).toUpperCase() + s.slice(1);
    if (!/[.!?]$/.test(s)) s += ".";
    return s;
  }

  /* ---------- credits ---------- */
  function todayKey() { return new Date().toISOString().slice(0, 10); }
  function loadCredits() {
    try {
      var raw = JSON.parse(localStorage.getItem("sfd-credits") || "null");
      if (raw && raw.date === todayKey() && typeof raw.left === "number" && isFinite(raw.left)) {
        return Math.max(0, Math.min(DAILY_CREDITS, Math.floor(raw.left)));
      }
    } catch (e) { /* fresh start */ }
    return DAILY_CREDITS;
  }
  var creditsLeft = loadCredits();
  function saveCredits() {
    try {
      localStorage.setItem("sfd-credits", JSON.stringify({ date: todayKey(), left: creditsLeft }));
    } catch (e) { /* private mode, credits live for this session */ }
  }
  function renderCredits() {
    document.getElementById("creditCount").textContent = creditsLeft;
    document.getElementById("creditText").textContent = creditsLeft + " " + t("creditLeft");
    document.getElementById("creditFill").style.width = Math.max(0, (creditsLeft / DAILY_CREDITS) * 100) + "%";
    var cmd = document.getElementById("cmdCredits");
    if (cmd) cmd.textContent = creditsLeft + " / " + DAILY_CREDITS;
  }
  function spendCredits(amount) {
    if (creditsLeft < amount) return false;
    creditsLeft -= amount;
    saveCredits();
    renderCredits();
    return true;
  }

  /* ---------- chat rendering ---------- */
  function scrollChat() { chatLog.scrollTop = chatLog.scrollHeight; }
  function agentHead(agentId) {
    var head = document.createElement("div");
    head.className = "agent-head";
    var mark = document.createElement("span");
    mark.className = "agent-mark agent-mark-sm";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = AGENTS[agentId] ? AGENTS[agentId].mark : "R";
    var name = document.createElement("span");
    name.className = "agent-head-name";
    name.textContent = agentName(agentId);
    head.appendChild(mark);
    head.appendChild(name);
    return head;
  }
  function addMsg(text, who, agentId) {
    var div = document.createElement("div");
    div.className = "msg " + who;
    if (who === "bot") {
      div.appendChild(agentHead(agentId || activeAgent || "router"));
      var body = document.createElement("div");
      body.textContent = text;
      div.appendChild(body);
    } else {
      div.textContent = text;
    }
    chatLog.appendChild(div);
    if (who === "user") setChatTitle(text);
    updateEmptyState();
    queueSave();
    scrollChat();
    return div;
  }
  function setQuickReplies(options, onPick) {
    quickReplies.innerHTML = "";
    (options || []).forEach(function (opt) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = opt;
      b.addEventListener("click", function () {
        quickReplies.innerHTML = "";
        addMsg(opt, "user");
        onPick(opt);
      });
      quickReplies.appendChild(b);
    });
  }

  /* ---------- chat history, saved on this phone ---------- */
  var chats = [];
  var currentChatId = null;
  try {
    var savedChats = JSON.parse(localStorage.getItem("sfd-chats") || "[]");
    if (Array.isArray(savedChats)) chats = savedChats.filter(function (c) { return c && c.id && typeof c.html === "string"; }).slice(0, 40);
  } catch (e) { chats = []; }
  function persistChats() {
    try { localStorage.setItem("sfd-chats", JSON.stringify(chats.slice(0, 40))); } catch (e) { /* private mode */ }
  }
  function currentChat() {
    return chats.filter(function (c) { return c.id === currentChatId; })[0] || null;
  }
  function updateEmptyState() {
    var empty = document.getElementById("emptyState");
    if (empty) empty.hidden = chatLog.children.length > 0;
  }
  function saveCurrentChat() {
    var chat = currentChat();
    if (!chat) return;
    chat.html = chatLog.innerHTML;
    chat.ts = Date.now();
    persistChats();
    renderHistory();
  }
  var saveTimer = null;
  function queueSave() {
    updateEmptyState();
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(saveCurrentChat, 250);
  }
  function setChatTitle(title) {
    var chat = currentChat();
    if (chat && (!chat.title || chat.title === "New chat")) {
      chat.title = String(title).slice(0, 48);
      persistChats();
      renderHistory();
    }
    var head = document.getElementById("chatTitle");
    if (head) head.textContent = chat && chat.title ? chat.title : "Sentient Front Door";
  }
  function renderHistory() {
    var list = document.getElementById("historyList");
    if (!list) return;
    list.innerHTML = "";
    chats.slice().sort(function (a, b) { return b.ts - a.ts; }).forEach(function (chat) {
      var row = document.createElement("div");
      row.className = "history-row" + (chat.id === currentChatId ? " active" : "");
      var open = document.createElement("button");
      open.type = "button";
      open.className = "history-open";
      open.textContent = chat.title || "New chat";
      open.addEventListener("click", function () { openChat(chat.id); });
      var del = document.createElement("button");
      del.type = "button";
      del.className = "history-delete";
      del.setAttribute("aria-label", t("deleteChat"));
      del.innerHTML = "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m6 6 12 12M18 6 6 18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg>";
      del.addEventListener("click", function () { deleteChat(chat.id); });
      row.appendChild(open);
      row.appendChild(del);
      list.appendChild(row);
    });
  }
  function resetConversationState() {
    flow = null;
    quickReplies.innerHTML = "";
    traceFeed = null;
    traceBlock = null;
    setActiveAgent(null);
  }
  function openChat(id) {
    saveCurrentChat();
    var chat = chats.filter(function (c) { return c.id === id; })[0];
    if (!chat) return;
    currentChatId = id;
    resetConversationState();
    chatLog.innerHTML = chat.html || "";
    updateEmptyState();
    renderHistory();
    setChatTitle(chat.title || "Sentient Front Door");
    closeDrawer();
    scrollChat();
  }
  function newChat() {
    saveCurrentChat();
    var chat = { id: "c" + Date.now().toString(36), title: "New chat", ts: Date.now(), html: "" };
    chats.unshift(chat);
    currentChatId = chat.id;
    resetConversationState();
    chatLog.innerHTML = "";
    updateEmptyState();
    persistChats();
    renderHistory();
    setChatTitle("Sentient Front Door");
    closeDrawer();
    chatInput.focus();
  }
  function deleteChat(id) {
    chats = chats.filter(function (c) { return c.id !== id; });
    persistChats();
    if (id === currentChatId) {
      currentChatId = null;
      if (chats.length) { openChat(chats[0].id); return; }
      newChat();
      return;
    }
    renderHistory();
  }
  if (window.MutationObserver) {
    new MutationObserver(queueSave).observe(chatLog, { childList: true, subtree: true, characterData: true });
  }

  /* ---------- receipts ---------- */
  function fallbackHash(str) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
  }
  function hashText(str) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) {
          return b.toString(16).padStart(2, "0");
        }).join("");
      }).catch(function () { return fallbackHash(str); });
    }
    return Promise.resolve(fallbackHash(str));
  }
  function showReceipt(serviceLabel, creditsSpent, resultText, agentId) {
    var taskId = "SFD-" + Date.now().toString(36).toUpperCase();
    var stamp = new Date().toLocaleString();
    return hashText(taskId + "|" + serviceLabel + "|" + resultText).then(function (hash) {
      var card = document.createElement("div");
      card.className = "receipt";
      card.innerHTML =
        "<h4>" + esc(t("receiptTitle")) + "</h4><dl>" +
        "<dt>Task</dt><dd>" + esc(serviceLabel) + "</dd>" +
        "<dt>Agent</dt><dd>" + esc(agentName(agentId || activeAgent || "router")) + "</dd>" +
        "<dt>Task ID</dt><dd>" + esc(taskId) + "</dd>" +
        "<dt>Time</dt><dd>" + esc(stamp) + "</dd>" +
        "<dt>Credits</dt><dd>" + creditsSpent + " spent, " + creditsLeft + " left today</dd>" +
        "<dt>Proof hash</dt><dd class=\"hash\">" + esc(hash.slice(0, 32)) + "...</dd>" +
        "</dl>";
      chatLog.appendChild(card);
      scrollChat();
      trace(agentName(agentId || activeAgent || "router") + ": receipt issued, proof hash " + hash.slice(0, 12) + ".", "done");
      if (traceBlock) traceBlock.open = false;
      setActiveAgent(null);
    });
  }
  function showResult(title, bodyText, serviceLabel, creditsSpent, agentId) {
    var div = document.createElement("div");
    div.className = "msg result";
    div.appendChild(agentHead(agentId || activeAgent || "router"));
    var resultBody = document.createElement("div");
    resultBody.innerHTML = "<h3>" + esc(title) + "</h3><div>" + esc(bodyText).replace(/\n/g, "<br>") + "</div>";
    div.appendChild(resultBody);
    var actions = document.createElement("div");
    actions.className = "result-actions";
    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.setAttribute("data-action", "copy");
    copyBtn.textContent = t("copy");
    copyBtn.addEventListener("click", function () {
      function done() { copyBtn.textContent = t("copied"); setTimeout(function () { copyBtn.textContent = t("copy"); }, 1600); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(bodyText).then(done).catch(function () { fallbackCopy(bodyText); done(); });
      } else { fallbackCopy(bodyText); done(); }
    });
    var dlBtn = document.createElement("button");
    dlBtn.type = "button";
    dlBtn.setAttribute("data-action", "download");
    dlBtn.textContent = t("download");
    dlBtn.addEventListener("click", function () {
      var blob = new Blob([bodyText], { type: "text/plain" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".txt";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    });
    actions.appendChild(copyBtn);
    actions.appendChild(dlBtn);
    div.appendChild(actions);
    chatLog.appendChild(div);
    scrollChat();
    return showReceipt(serviceLabel, creditsSpent, bodyText, agentId);
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* user can long-press */ }
    ta.remove();
  }

  /* ---------- guided flows ---------- */
  var FLOWS = {
    cv: {
      label: "CV Builder",
      intro: {
        en: "Let us build your CV. I will ask a few questions, one at a time. First, what is your full name?",
        pcm: "Make we build your CV. I go ask you small questions, one by one. First, wetin be your full name?"
      },
      steps: [
        { key: "name" },
        { key: "role", q: { en: "What job or role are you applying for?", pcm: "Which job or role you dey apply for?" } },
        { key: "contact", q: { en: "Your phone number and email, in one line.", pcm: "Your phone number and email, for one line." } },
        { key: "city", q: { en: "Which city and state do you live in?", pcm: "Which city and state you dey live?" } },
        { key: "education", q: { en: "Your highest education: school, course or certificate, and year.", pcm: "Your highest education: school, course or certificate, and year." } },
        { key: "experience", q: { en: "Your work experience. Where have you worked, and what did you do there? If none yet, type: none.", pcm: "Your work experience. Where you don work, wetin you do there? If none yet, type: none." } },
        { key: "skills", q: { en: "List your skills, separated by commas. Example: Microsoft Excel, customer service, driving.", pcm: "List your skills, separate dem with comma. Example: Microsoft Excel, customer service, driving." } }
      ],
      build: function (a) {
        var skills = a.skills.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
        var summary = "Motivated " + a.role.trim().toLowerCase() + " candidate based in " + titleCase(a.city) +
          ", with strengths in " + skills.slice(0, 3).join(", ").toLowerCase() +
          ". Ready to contribute, learn fast, and deliver reliable work.";
        var lines = [
          titleCase(a.name).toUpperCase(),
          titleCase(a.role),
          a.contact.trim() + " | " + titleCase(a.city),
          "",
          "PROFESSIONAL SUMMARY",
          summary,
          "",
          "EDUCATION",
          sentence(a.education),
          "",
          "WORK EXPERIENCE",
          /^none$/i.test(a.experience.trim())
            ? "Entry level. Available for internship, training, and supervised roles."
            : sentence(a.experience),
          "",
          "SKILLS",
          skills.map(function (s) { return "- " + titleCase(s); }).join("\n"),
          "",
          "REFERENCES",
          "Available on request."
        ];
        return { title: "Your CV", body: lines.join("\n") };
      }
    },
    letter: {
      label: "Application Letter",
      intro: {
        en: "Let us write your application letter. First, what is your full name?",
        pcm: "Make we write your application letter. First, wetin be your full name?"
      },
      steps: [
        { key: "name" },
        { key: "address", q: { en: "Your address or area and city, in one line.", pcm: "Your address or area and city, for one line." } },
        { key: "org", q: { en: "Which company or organisation are you writing to?", pcm: "Which company or organisation you dey write to?" } },
        { key: "role", q: { en: "What position or purpose is the letter for?", pcm: "Which position or purpose the letter be for?" } },
        { key: "strength", q: { en: "In one line, why are you a good fit? Your qualification or strongest experience.", pcm: "For one line, why you be good fit? Your qualification or strongest experience." } }
      ],
      build: function (a) {
        var today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
        var lines = [
          titleCase(a.name),
          titleCase(a.address),
          today,
          "",
          "The Manager,",
          titleCase(a.org) + ".",
          "",
          "Dear Sir/Ma,",
          "",
          "APPLICATION FOR THE POSITION OF " + a.role.trim().toUpperCase(),
          "",
          "I write to apply for the position of " + a.role.trim().toLowerCase() + " at " + titleCase(a.org) + ".",
          "",
          sentence(a.strength) + " I am diligent, honest, and eager to contribute to the growth of your organisation while building my career.",
          "",
          "I would welcome the opportunity to discuss how my background fits your needs. Thank you for your time and consideration.",
          "",
          "Yours faithfully,",
          titleCase(a.name)
        ];
        return { title: "Your application letter", body: lines.join("\n") };
      }
    }
  };

  function startService(service) {
    if (creditsLeft < COSTS[service]) { addMsg(t("notEnough"), "bot", "router"); return; }
    startTrace(service);
    trace(t("routerName") + ": routed to " + agentName(service) + ", language " + lang + ".");
    skillTrace(service);
    trace(agentName(service) + ": on-device run started, no model spend.");
    setChatTitle(agentName(service));
    if (service === "exam") { startExam(); return; }
    if (service === "research") { startResearch(); return; }
    var def = FLOWS[service];
    if (!def) return;
    flow = { service: service, step: 0, answers: {} };
    quickReplies.innerHTML = "";
    addMsg(def.intro[lang] || def.intro.en, "bot", service);
    chatInput.focus();
  }
  function startRouter() {
    startTrace("router");
    trace(t("routerName") + ": listening. Tell me the task and I will route it to the right specialist.");
    addMsg(lang === "pcm"
      ? "Na Router Agent be this. Tell me wetin you need, CV, letter, exam topic or research, I go send am go the right agent."
      : "Router Agent here. Tell me what you need, CV, letter, exam topic or research, and I will route it to the right agent.", "bot", "router");
    setActiveAgent(null);
    if (traceBlock) traceBlock.open = false;
    chatInput.focus();
  }
  function startGuard() {
    startTrace("guard");
    var guard = window.SFD_AGENTS.guardCheck({ type: "stake", phase: "preview", amount: 0 });
    trace(t("guardName") + ": " + guard.reason, "blocked");
    addMsg(lang === "pcm"
      ? "Na Guard Agent be this. I dey check every money action before e fit move. Stake and burn still dey phase 2 preview, so I don block dem plainly. No wallet connected, nothing move."
      : "Guard Agent here. I check every money action before it can move. Stake and burn are still phase 2 preview, so I blocked them plainly. No wallet connected, nothing moved.", "bot", "guard");
    setActiveAgent(null);
  }

  function handleFlowAnswer(text) {
    var def = FLOWS[flow.service];
    var step = def.steps[flow.step];
    flow.answers[step.key] = text;
    flow.step += 1;
    trace(agentName(flow.service) + ": answer " + flow.step + " of " + def.steps.length + " collected on-device.");
    if (flow.step < def.steps.length) {
      var next = def.steps[flow.step];
      addMsg(next.q[lang] || next.q.en, "bot", flow.service);
      return;
    }
    var service = flow.service;
    var answers = flow.answers;
    flow = null;
    if (!spendCredits(COSTS[service])) { addMsg(t("notEnough"), "bot", "router"); return; }
    trace(agentName(service) + ": building result on-device, " + COSTS[service] + " credits spent, " + creditsLeft + " left.");
    var out = def.build(answers);
    addMsg(lang === "pcm" ? "Done. Na your result be this." : "Done. Here is your result.", "bot", service);
    showResult(out.title, out.body, def.label, COSTS[service], service);
  }

  /* ---------- exam explainer ---------- */
  function startExam() {
    flow = { service: "exam", step: "subject", answers: {} };
    addMsg(lang === "pcm" ? "Which subject you wan make I explain?" : "Which subject should I explain?", "bot", "exam");
    setQuickReplies(Object.keys(EXAM_DATA), function (subject) {
      flow.answers.subject = subject;
      flow.step = "topic";
      addMsg(lang === "pcm" ? "Good. Pick topic:" : "Good. Pick a topic:", "bot", "exam");
      setQuickReplies(EXAM_DATA[subject].map(function (x) { return x.topic; }), function (topicName) {
        var item = EXAM_DATA[subject].filter(function (x) { return x.topic === topicName; })[0];
        flow = null;
        if (!item) return;
        if (!spendCredits(COSTS.exam)) { addMsg(t("notEnough"), "bot", "router"); return; }
        trace(agentName("exam") + ": topic explained on-device, 1 credit spent, " + creditsLeft + " left.");
        var body = item.explain + "\n\nKey points:\n" +
          item.points.map(function (p) { return "- " + p; }).join("\n") +
          "\n\nPractice question:\n" + item.question;
        showResult(subject + ": " + item.topic, body, "Exam Explainer", COSTS.exam, "exam").then(function () {
          setQuickReplies([t("showAnswer")], function () {
            addMsg(item.answer, "bot", "exam");
          });
        });
      });
    });
  }


  /* ---------- ask and research specialist ---------- */
  function startResearch(prefilled) {
    if (prefilled) { runResearch(prefilled); return; }
    flow = { service: "research", step: "question", answers: {} };
    quickReplies.innerHTML = "";
    addMsg(lang === "pcm"
      ? "Ask me anything wey you wan research. I go break am into small questions, check sources, then answer for your language. E cost 4 credits."
      : "Ask me anything you want researched. I will split it into smaller questions, check sources, then answer in your language. It costs 4 credits.", "bot", "research");
    chatInput.focus();
  }

  var researchInFlight = false;
  function runResearch(question) {
    if (researchInFlight) { addMsg(lang === "pcm" ? "Research still dey run, wait small." : "Research is still running, please wait.", "bot", "research"); return; }
    if (creditsLeft < COSTS.research) { addMsg(t("notEnough"), "bot", "router"); return; }
    researchInFlight = true;
    if (!traceFeed || activeAgent !== "research") {
      startTrace("research");
      trace(t("routerName") + ": research question, language " + lang + ", routed to " + agentName("research") + ".");
      skillTrace("research");
    }
    var subs = window.SFD_AGENTS.planSubQuestions(question);
    trace(agentName("research") + " plan: " + subs.join(" | "));
    trace("Cost governor: tier standard, output cap 600 tokens, 4 credits.");
    var startedAt = Date.now();
    var working = trace(agentName("research") + ": live model call started...", "active");
    var payload = { question: question, language: lang, credits: COSTS.research };
    fetch("api/research", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) throw new Error("research endpoint " + res.status);
      return res.json();
    }).catch(function () {
      /* Static hosting or offline: labelled demo answer, never breaks. */
      return window.SFD_AGENTS.demoResearch(question, lang);
    }).then(function (out) {
      researchInFlight = false;
      var seconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      traceDone(working, out.mode === "live"
        ? agentName("research") + ": live model answered in about " + seconds + "s, tier " + (out.tier || "standard") + "."
        : agentName("research") + ": offline demo mode after about " + seconds + "s, labelled plainly. No key configured, no money spent.");
      if (!spendCredits(COSTS.research)) { addMsg(t("notEnough"), "bot", "router"); return; }
      trace(t("guardName") + ": no money action in this task, nothing to block.");
      var body = out.answer;
      if (out.keyPoints && out.keyPoints.length) {
        body += "\n\nKey points:\n" + out.keyPoints.map(function (k) { return "- " + k; }).join("\n");
      }
      if (out.note) body += "\n\n" + out.note;
      showResult("Research: " + question.slice(0, 80), body, "Ask and Research", COSTS.research, "research")
        .then(function () { showSources(out.sources || []); });
    });
  }

  function showSources(sources) {
    if (!sources.length) return;
    var div = document.createElement("div");
    div.className = "sources";
    var html = "<h4>" + (lang === "pcm" ? "Sources" : "Sources") + "</h4><ul>";
    sources.forEach(function (s) {
      var safeUrl = /^https?:\/\//i.test(String(s.url || "")) ? s.url : null;
      html += "<li>" + (safeUrl
        ? "<a href=\"" + esc(safeUrl) + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + esc(s.title) + "</a>"
        : esc(s.title)) + "</li>";
    });
    html += "</ul>";
    div.innerHTML = html;
    chatLog.appendChild(div);
    scrollChat();
  }

  /* ---------- free chat fallback ---------- */
  function freeChat(text) {
    var s = text.toLowerCase();
    if (/hello|hi\b|hey|good (morning|afternoon|evening)|how far/.test(s) && text.length < 30) {
      startTrace("router");
      trace(t("routerName") + ": greeting received, no specialist needed yet.");
      addMsg(t("welcome"), "bot", "router");
      setActiveAgent(null);
      if (traceBlock) traceBlock.open = false;
      return;
    }
    var routed = window.SFD_AGENTS.routeIntent(text);
    if (routed.service === "cv" || routed.service === "letter" || routed.service === "exam") {
      startService(routed.service);
      trace(t("routerName") + " decision: " + routed.reason + ".");
      return;
    }
    if (routed.service === "research") { runResearch(text); return; }
    if (routed.service === "credits") {
      startGuard();
      return;
    }
    startTrace("router");
    trace(t("routerName") + ": no clear intent yet, offering the specialists.");
    addMsg(lang === "pcm"
      ? "I hear you. I fit do CV, application letter, exam topics, or research with sources. Tap one agent chip for down, or just ask your question."
      : "I hear you. I can do CVs, application letters, exam topics, or research with sources. Tap an agent chip below, or just ask your question.", "bot", "router");
    setActiveAgent(null);
    if (traceBlock) traceBlock.open = false;
  }

  chatForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = chatInput.value.trim();
    if (!text) return;
    chatInput.value = "";
    addMsg(text, "user");
    if (flow && flow.service === "research") { flow = null; runResearch(text); return; }
    if (flow && flow.service !== "exam") { handleFlowAnswer(text); return; }
    if (flow && flow.service === "exam") {
      /* typed subject or topic instead of tapping */
      var subjects = Object.keys(EXAM_DATA);
      var matchSubject = subjects.filter(function (x) { return x.toLowerCase() === text.toLowerCase(); })[0];
      if (flow.step === "subject" && matchSubject) {
        quickReplies.innerHTML = "";
        flow = null;
        addMsg(lang === "pcm" ? "Good. Pick topic:" : "Good. Pick a topic:", "bot", "exam");
        startExamWithSubject(matchSubject);
        return;
      }
      addMsg(lang === "pcm" ? "Tap one of the options make we continue." : "Tap one of the options so we can continue.", "bot", "exam");
      return;
    }
    freeChat(text);
  });

  function startExamWithSubject(subject) {
    flow = { service: "exam", step: "topic", answers: { subject: subject } };
    setQuickReplies(EXAM_DATA[subject].map(function (x) { return x.topic; }), function (topicName) {
      var item = EXAM_DATA[subject].filter(function (x) { return x.topic === topicName; })[0];
      flow = null;
      if (!item) return;
      if (!spendCredits(COSTS.exam)) { addMsg(t("notEnough"), "bot", "router"); return; }
      trace(agentName("exam") + ": topic explained on-device, 1 credit spent, " + creditsLeft + " left.");
      var body = item.explain + "\n\nKey points:\n" +
        item.points.map(function (p) { return "- " + p; }).join("\n") +
        "\n\nPractice question:\n" + item.question;
      showResult(subject + ": " + item.topic, body, "Exam Explainer", COSTS.exam, "exam").then(function () {
        setQuickReplies([t("showAnswer")], function () { addMsg(item.answer, "bot", "exam"); });
      });
    });
  }

  document.querySelectorAll("[data-service]").forEach(function (card) {
    card.addEventListener("click", function () { startService(card.getAttribute("data-service")); });
  });
  document.querySelectorAll(".agent-chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      var agent = chip.getAttribute("data-agent");
      if (agent === "router") startRouter();
      else if (agent === "guard") startGuard();
      else startService(agent);
    });
  });
  document.getElementById("newChatBtn").addEventListener("click", newChat);

  /* ---------- drawer and menu sheet ---------- */
  var sidebar = document.getElementById("sidebar");
  var scrim = document.getElementById("scrim");
  function openDrawer() {
    sidebar.classList.add("open");
    scrim.hidden = false;
    document.getElementById("drawerBtn").setAttribute("aria-expanded", "true");
  }
  function closeDrawer() {
    if (!sidebar) return;
    sidebar.classList.remove("open");
    if (scrim) scrim.hidden = true;
    var btn = document.getElementById("drawerBtn");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }
  document.getElementById("drawerBtn").addEventListener("click", openDrawer);
  document.getElementById("drawerClose").addEventListener("click", closeDrawer);
  scrim.addEventListener("click", closeDrawer);
  var menuSheet = document.getElementById("menuSheet");
  document.getElementById("roadmapBtn").addEventListener("click", function () {
    menuSheet.hidden = false;
    closeDrawer();
  });
  document.getElementById("menuClose").addEventListener("click", function () { menuSheet.hidden = true; });
  menuSheet.addEventListener("click", function (e) { if (e.target === menuSheet) menuSheet.hidden = true; });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeDrawer(); menuSheet.hidden = true; }
  });

  /* Result actions use delegation so restored history chats keep
     working copy and download buttons. */
  chatLog.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".result-actions button") : null;
    if (!btn) return;
    var result = btn.closest(".msg.result");
    if (!result) return;
    var bodyEl = result.querySelector("div div") || result;
    var bodyText = bodyEl.innerText || bodyEl.textContent;
    if (btn.getAttribute("data-action") === "copy") {
      function done() { btn.textContent = t("copied"); setTimeout(function () { btn.textContent = t("copy"); }, 1600); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(bodyText).then(done).catch(function () { fallbackCopy(bodyText); done(); });
      } else { fallbackCopy(bodyText); done(); }
    } else if (btn.getAttribute("data-action") === "download") {
      var titleEl = result.querySelector("h3");
      var blob = new Blob([bodyText], { type: "text/plain" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = (titleEl ? titleEl.textContent : "result").toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".txt";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    }
  });

  /* ---------- theme: light and dark, persisted, system aware ---------- */
  var themeToggle = document.getElementById("themeToggle");
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }
  function applyTheme(theme, persist) {
    document.documentElement.setAttribute("data-theme", theme);
    if (persist) {
      try { localStorage.setItem("sfd-theme", theme); } catch (e) { /* private mode */ }
    }
    var meta = document.getElementById("themeColor");
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0b120e" : "#f4f1e8");
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }
  }
  applyTheme(currentTheme(), false);
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      applyTheme(currentTheme() === "dark" ? "light" : "dark", true);
    });
  }
  if (window.matchMedia) {
    var schemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
    var onSchemeChange = function (e) {
      var saved = null;
      try { saved = localStorage.getItem("sfd-theme"); } catch (err) { saved = null; }
      if (!saved) applyTheme(e.matches ? "dark" : "light", false);
    };
    if (schemeQuery.addEventListener) schemeQuery.addEventListener("change", onSchemeChange);
    else if (schemeQuery.addListener) schemeQuery.addListener(onSchemeChange);
  }

  /* ---------- language ---------- */
  function applyLanguage() {
    document.documentElement.lang = lang === "pcm" ? "en" : lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    var current = LANGUAGES.filter(function (l) { return l.code === lang; })[0];
    document.getElementById("langToggle").textContent = current ? current.name : "Pidgin";
    document.getElementById("brandSub").textContent = t("brandSub");
    document.getElementById("introTitle").textContent = t("introTitle");
    document.getElementById("introText").textContent = t("introText");
    document.getElementById("creditLabel").textContent = t("creditLabel");
    document.getElementById("creditNote").textContent = t("creditNote");
    document.getElementById("stakeTitle").textContent = t("stakeTitle");
    document.getElementById("stakeText").textContent = t("stakeText");
    document.getElementById("stakeLabel").textContent = t("stakeLabel");
    document.getElementById("burnLabel").textContent = t("burnLabel");
    document.getElementById("stakeNote").textContent = t("stakeNote");
    document.getElementById("footText").textContent = t("footText");
    chatInput.placeholder = t("placeholder");
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    renderCredits();
  }
  var langPicker = document.getElementById("langPicker");
  var langOptions = document.getElementById("langOptions");
  function renderLangOptions() {
    langOptions.innerHTML = "";
    LANGUAGES.forEach(function (l) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-current", l.code === lang ? "true" : "false");
      b.innerHTML = "<span>" + esc(l.name) + "</span><span class=\"native\">" + esc(l.native) + "</span>";
      b.addEventListener("click", function () {
        lang = l.code;
        try { localStorage.setItem("sfd-lang", lang); } catch (e) { /* private mode */ }
        langPicker.hidden = true;
        applyLanguage();
        renderHistory();
        if (chatLog.children.length) addMsg(t("welcome"), "bot", "router");
      });
      langOptions.appendChild(b);
    });
  }
  document.getElementById("langToggle").addEventListener("click", function () {
    renderLangOptions();
    langPicker.hidden = false;
  });
  document.getElementById("langClose").addEventListener("click", function () {
    langPicker.hidden = true;
  });
  langPicker.addEventListener("click", function (e) {
    if (e.target === langPicker) langPicker.hidden = true;
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !langPicker.hidden) {
      langPicker.hidden = true;
      document.getElementById("langToggle").focus();
    }
  });

  /* ---------- mock stake and burn ---------- */
  function fmt(n) { return n.toLocaleString("en-US"); }
  var stakeRange = document.getElementById("stakeRange");
  var burnRange = document.getElementById("burnRange");
  function renderStake() {
    var stake = Number(stakeRange.value);
    document.getElementById("stakeAmount").textContent = fmt(stake);
    document.getElementById("stakeCredits").textContent = fmt(Math.floor(stake / 100));
    var burn = Number(burnRange.value);
    document.getElementById("burnAmount").textContent = fmt(burn);
    document.getElementById("burnCredits").textContent = fmt(Math.floor(burn / 20));
  }
  stakeRange.addEventListener("input", renderStake);
  burnRange.addEventListener("input", renderStake);

  /* ---------- boot ---------- */
  applyLanguage();
  renderStake();
  if (chats.length) {
    var latest = chats.slice().sort(function (a, b) { return b.ts - a.ts; })[0];
    currentChatId = latest.id;
    chatLog.innerHTML = latest.html || "";
    setChatTitle(latest.title || "Sentient Front Door");
  } else {
    var first = { id: "c" + Date.now().toString(36), title: "New chat", ts: Date.now(), html: "" };
    chats.unshift(first);
    currentChatId = first.id;
    persistChats();
  }
  updateEmptyState();
  renderHistory();
  var hasSavedLang = false;
  try { hasSavedLang = !!localStorage.getItem("sfd-lang"); } catch (e) { hasSavedLang = false; }
  if (!hasSavedLang) {
    renderLangOptions();
    langPicker.hidden = false;
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline is a bonus */ });
    });
  }
})();
