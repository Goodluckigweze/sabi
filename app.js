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
  function addMsg(text, who) {
    var div = document.createElement("div");
    div.className = "msg " + who;
    div.textContent = text;
    chatLog.appendChild(div);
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
  function showReceipt(serviceLabel, creditsSpent, resultText) {
    var taskId = "SFD-" + Date.now().toString(36).toUpperCase();
    var stamp = new Date().toLocaleString();
    return hashText(taskId + "|" + serviceLabel + "|" + resultText).then(function (hash) {
      var card = document.createElement("div");
      card.className = "receipt";
      card.innerHTML =
        "<h4>" + esc(t("receiptTitle")) + "</h4><dl>" +
        "<dt>Task</dt><dd>" + esc(serviceLabel) + "</dd>" +
        "<dt>Task ID</dt><dd>" + esc(taskId) + "</dd>" +
        "<dt>Time</dt><dd>" + esc(stamp) + "</dd>" +
        "<dt>Credits</dt><dd>" + creditsSpent + " spent, " + creditsLeft + " left today</dd>" +
        "<dt>Proof hash</dt><dd class=\"hash\">" + esc(hash.slice(0, 32)) + "...</dd>" +
        "</dl>";
      chatLog.appendChild(card);
      scrollChat();
    });
  }
  function showResult(title, bodyText, serviceLabel, creditsSpent) {
    var div = document.createElement("div");
    div.className = "msg result";
    div.innerHTML = "<h3>" + esc(title) + "</h3><div>" + esc(bodyText).replace(/\n/g, "<br>") + "</div>";
    var actions = document.createElement("div");
    actions.className = "result-actions";
    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.textContent = t("copy");
    copyBtn.addEventListener("click", function () {
      function done() { copyBtn.textContent = t("copied"); setTimeout(function () { copyBtn.textContent = t("copy"); }, 1600); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(bodyText).then(done).catch(function () { fallbackCopy(bodyText); done(); });
      } else { fallbackCopy(bodyText); done(); }
    });
    var dlBtn = document.createElement("button");
    dlBtn.type = "button";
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
    return showReceipt(serviceLabel, creditsSpent, bodyText);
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
    if (service === "exam") { startExam(); return; }
    if (service === "research") { startResearch(); return; }
    var def = FLOWS[service];
    if (!def) return;
    if (creditsLeft < COSTS[service]) { addMsg(t("notEnough"), "bot"); return; }
    flow = { service: service, step: 0, answers: {} };
    quickReplies.innerHTML = "";
    addMsg(def.intro[lang] || def.intro.en, "bot");
    chatInput.focus();
  }

  function handleFlowAnswer(text) {
    var def = FLOWS[flow.service];
    var step = def.steps[flow.step];
    flow.answers[step.key] = text;
    flow.step += 1;
    if (flow.step < def.steps.length) {
      var next = def.steps[flow.step];
      addMsg(next.q[lang] || next.q.en, "bot");
      return;
    }
    var service = flow.service;
    var answers = flow.answers;
    flow = null;
    if (!spendCredits(COSTS[service])) { addMsg(t("notEnough"), "bot"); return; }
    var out = def.build(answers);
    addMsg(lang === "pcm" ? "Done. Na your result be this." : "Done. Here is your result.", "bot");
    showResult(out.title, out.body, def.label, COSTS[service]);
  }

  /* ---------- exam explainer ---------- */
  function startExam() {
    if (creditsLeft < COSTS.exam) { addMsg(t("notEnough"), "bot"); return; }
    flow = { service: "exam", step: "subject", answers: {} };
    addMsg(lang === "pcm" ? "Which subject you wan make I explain?" : "Which subject should I explain?", "bot");
    setQuickReplies(Object.keys(EXAM_DATA), function (subject) {
      flow.answers.subject = subject;
      flow.step = "topic";
      addMsg(lang === "pcm" ? "Good. Pick topic:" : "Good. Pick a topic:", "bot");
      setQuickReplies(EXAM_DATA[subject].map(function (x) { return x.topic; }), function (topicName) {
        var item = EXAM_DATA[subject].filter(function (x) { return x.topic === topicName; })[0];
        flow = null;
        if (!item) return;
        if (!spendCredits(COSTS.exam)) { addMsg(t("notEnough"), "bot"); return; }
        var body = item.explain + "\n\nKey points:\n" +
          item.points.map(function (p) { return "- " + p; }).join("\n") +
          "\n\nPractice question:\n" + item.question;
        showResult(subject + ": " + item.topic, body, "Exam Explainer", COSTS.exam).then(function () {
          setQuickReplies([t("showAnswer")], function () {
            addMsg(item.answer, "bot");
          });
        });
      });
    });
  }


  /* ---------- agent activity line ---------- */
  function addActivity(text) {
    var div = document.createElement("div");
    div.className = "activity";
    div.textContent = text;
    chatLog.appendChild(div);
    scrollChat();
    return div;
  }

  /* ---------- ask and research specialist ---------- */
  function startResearch(prefilled) {
    if (creditsLeft < COSTS.research) { addMsg(t("notEnough"), "bot"); return; }
    if (prefilled) { runResearch(prefilled); return; }
    flow = { service: "research", step: "question", answers: {} };
    quickReplies.innerHTML = "";
    addMsg(lang === "pcm"
      ? "Ask me anything wey you wan research. I go break am into small questions, check sources, then answer for your language. E cost 4 credits."
      : "Ask me anything you want researched. I will split it into smaller questions, check sources, then answer in your language. It costs 4 credits.", "bot");
    chatInput.focus();
  }

  var researchInFlight = false;
  function runResearch(question) {
    if (researchInFlight) { addMsg(lang === "pcm" ? "Research still dey run, wait small." : "Research is still running, please wait.", "bot"); return; }
    if (creditsLeft < COSTS.research) { addMsg(t("notEnough"), "bot"); return; }
    researchInFlight = true;
    var skill = window.SFD_AGENTS.SKILLS.research;
    addActivity("Router agent: research question, language " + lang +
      ". Specialist: " + skill.name + " (" + skill.card + ").");
    var subs = window.SFD_AGENTS.planSubQuestions(question);
    addActivity("Research agent plan: " + subs.join(" | "));
    var working = addActivity(lang === "pcm" ? "Research agent dey work..." : "Research agent is working...");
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
      working.remove();
      if (!spendCredits(COSTS.research)) { addMsg(t("notEnough"), "bot"); return; }
      addActivity(out.mode === "live"
        ? "Research agent: live answer, tier " + (out.tier || "standard") + ", sources listed below."
        : "Research agent: offline demo mode, labelled plainly. No key configured, no money spent.");
      var body = out.answer;
      if (out.keyPoints && out.keyPoints.length) {
        body += "\n\nKey points:\n" + out.keyPoints.map(function (k) { return "- " + k; }).join("\n");
      }
      if (out.note) body += "\n\n" + out.note;
      showResult("Research: " + question.slice(0, 80), body, "Ask and Research", COSTS.research)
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
      addMsg(t("welcome"), "bot");
      return;
    }
    var routed = window.SFD_AGENTS.routeIntent(text);
    if (routed.service === "cv" || routed.service === "letter" || routed.service === "exam") {
      addActivity("Router agent: " + routed.reason + ", language " + lang +
        ". Specialist: " + window.SFD_AGENTS.SKILLS[routed.service].name + ".");
      startService(routed.service);
      return;
    }
    if (routed.service === "research") { runResearch(text); return; }
    if (routed.service === "credits") {
      var guard = window.SFD_AGENTS.guardCheck({ type: "stake", phase: "preview", amount: 0 });
      addActivity("Guard agent: " + guard.reason);
      addMsg(lang === "pcm"
        ? "For phase 2, you go fit stake SENT collect daily credits, or burn small SENT collect extra credits sharp sharp. Check the preview panel for down. For now, daily free credits dey work."
        : "In phase 2 you will stake SENT for daily credits, or burn a little SENT for extra credits at once. See the preview panel below. For now, daily free credits are live.", "bot");
      return;
    }
    addMsg(lang === "pcm"
      ? "I hear you. I fit do CV, application letter, exam topics, or research with sources. Tap one service for up, or just ask your question."
      : "I hear you. I can do CVs, application letters, exam topics, or research with sources. Tap a service above, or just ask your question.", "bot");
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
        addMsg(lang === "pcm" ? "Good. Pick topic:" : "Good. Pick a topic:", "bot");
        startExamWithSubject(matchSubject);
        return;
      }
      addMsg(lang === "pcm" ? "Tap one of the options make we continue." : "Tap one of the options so we can continue.", "bot");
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
      if (!spendCredits(COSTS.exam)) { addMsg(t("notEnough"), "bot"); return; }
      var body = item.explain + "\n\nKey points:\n" +
        item.points.map(function (p) { return "- " + p; }).join("\n") +
        "\n\nPractice question:\n" + item.question;
      showResult(subject + ": " + item.topic, body, "Exam Explainer", COSTS.exam).then(function () {
        setQuickReplies([t("showAnswer")], function () { addMsg(item.answer, "bot"); });
      });
    });
  }

  document.querySelectorAll(".service-card").forEach(function (card) {
    card.addEventListener("click", function () { startService(card.getAttribute("data-service")); });
  });

  document.querySelectorAll("[data-service-chip]").forEach(function (chip) {
    chip.addEventListener("click", function () { startService(chip.getAttribute("data-service-chip")); });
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
        addMsg(t("welcome"), "bot");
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
  addMsg(t("welcome"), "bot");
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
