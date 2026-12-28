/* Sentient Front Door.
   Chatbot shell with history, visible agents, four services, daily
   free credits, voice notes, live-source research, mock stake/burn
   panel, roadmap panel, receipt cards. Research calls api/research
   when deployed with a provider key, and falls back to labelled
   demo mode otherwise. No wallet in this phase. */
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
  function g(key) { return (GUIDED[lang] && GUIDED[lang][key]) || GUIDED.en[key] || key; }
  var VOICE_LANGS = { pcm: "en-NG", en: "en-US", zh: "zh-CN", ru: "ru-RU", hi: "hi-IN", tr: "tr-TR", vi: "vi-VN", id: "id-ID", ar: "ar-SA", fr: "fr-FR", es: "es-ES", pt: "pt-PT", bn: "bn-BD", ur: "ur-PK", sw: "sw-KE", ja: "ja-JP", ko: "ko-KR", de: "de-DE", it: "it-IT" };
  function voiceLang() { return VOICE_LANGS[lang] || "en-US"; }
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
  function todayKey() {
    /* Local calendar day, so credits refresh at local midnight,
       not at 01:00 in Nigeria on a UTC date. */
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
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
      body.className = "msg-body";
      body.textContent = text;
      div.appendChild(body);
      div.appendChild(speakRow());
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
    /* Cap stored history so a few long chats cannot exhaust the
       localStorage quota and silently stop saving. Oldest chats
       drop first; the current chat is always kept. */
    var kept = chats.slice(0, 40);
    var total = 0;
    kept = kept.filter(function (c) {
      total += (c.html || "").length;
      return c.id === currentChatId || total <= 1500000;
    });
    try { localStorage.setItem("sfd-chats", JSON.stringify(kept)); } catch (e) { /* private mode or quota */ }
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
    chat.html = chatLog.innerHTML.slice(0, 400000);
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
  function chatHasContent(chat) {
    return !!chat && String(chat.html || "").replace(/<[^>]*>/g, "").trim().length > 0;
  }
  /* Empty chats must never pile up in history: a blank row that
     reopens to a blank screen reads as lost history. Keep only
     the chat on screen plus chats with real content. */
  function pruneEmptyChats() {
    chats = chats.filter(function (c) { return c.id === currentChatId || chatHasContent(c); });
  }
  function updateChatHeader() {
    var chat = currentChat();
    var head = document.getElementById("chatTitle");
    if (head) head.textContent = chat && chat.title && chat.title !== "New chat" ? chat.title : "Sabi";
  }
  /* provisional titles (the agent name when a service starts) are
     replaced by the first thing the user actually says, so every
     history row names its own conversation. Header text is not a
     title: writing "Sabi" into chat.title here used to freeze
     every new chat with that name and block real titles. */
  function setChatTitle(title, provisional) {
    var chat = currentChat();
    if (chat && (!chat.title || chat.title === "New chat" || (chat.titleProvisional && !provisional))) {
      chat.title = String(title).slice(0, 48);
      chat.titleProvisional = !!provisional;
      persistChats();
      renderHistory();
    }
    updateChatHeader();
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
      open.textContent = !chat.title || chat.title === "New chat" ? t("newChat") : chat.title;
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
  /* Stored history is rendered HTML. Sanitise on restore so a
     tampered localStorage entry cannot inject script, event
     handlers or javascript links into the page. */
  function sanitizeHistoryHtml(html) {
    var tpl = document.createElement("template");
    tpl.innerHTML = String(html || "");
    tpl.content.querySelectorAll("script, iframe, object, embed, form, link, meta, base").forEach(function (el) { el.remove(); });
    tpl.content.querySelectorAll("*").forEach(function (el) {
      Array.prototype.slice.call(el.attributes).forEach(function (attr) {
        var name = attr.name.toLowerCase();
        /* Browsers strip tabs and newlines inside a scheme, so
           compare with all whitespace and controls removed. */
        var value = String(attr.value || "").replace(/[\u0000-\u0020]+/g, "").toLowerCase();
        var urlAttr = name === "href" || name === "src" || name === "xlink:href" || name === "action" || name === "formaction" || name === "poster" || name === "background";
        if (name.indexOf("on") === 0 || name === "style" || name === "srcset" ||
            (urlAttr && (value.indexOf("javascript:") === 0 || value.indexOf("data:text/html") === 0 || value.indexOf("vbscript:") === 0))) {
          el.removeAttribute(attr.name);
        }
      });
    });
    return tpl.innerHTML;
  }
  function openChat(id) {
    saveCurrentChat();
    var chat = chats.filter(function (c) { return c.id === id; })[0];
    if (!chat) return;
    currentChatId = id;
    pruneEmptyChats();
    resetConversationState();
    chatLog.innerHTML = sanitizeHistoryHtml(chat.html);
    updateEmptyState();
    persistChats();
    renderHistory();
    updateChatHeader();
    closeDrawer();
    scrollChat();
  }
  function newChat() {
    saveCurrentChat();
    pruneEmptyChats();
    /* Already on a blank chat: reuse it instead of stacking
       another empty history row. */
    if (currentChat() && !chatHasContent(currentChat())) {
      resetConversationState();
      chatLog.innerHTML = "";
      updateEmptyState();
      persistChats();
      renderHistory();
      updateChatHeader();
      closeDrawer();
      chatInput.focus();
      return;
    }
    var chat = { id: "c" + Date.now().toString(36), title: "New chat", ts: Date.now(), html: "" };
    chats.unshift(chat);
    currentChatId = chat.id;
    resetConversationState();
    chatLog.innerHTML = "";
    updateEmptyState();
    persistChats();
    renderHistory();
    updateChatHeader();
    closeDrawer();
    chatInput.focus();
  }
  function deleteChat(id) {
    chats = chats.filter(function (c) { return c.id !== id; });
    if (id === currentChatId) {
      currentChatId = null;
      pruneEmptyChats();
      persistChats();
      var next = chats.slice().sort(function (a, b) { return b.ts - a.ts; })[0];
      if (next) { openChat(next.id); return; }
      newChat();
      return;
    }
    pruneEmptyChats();
    persistChats();
    renderHistory();
  }
  if (window.MutationObserver) {
    new MutationObserver(queueSave).observe(chatLog, { childList: true, subtree: true, characterData: true });
  }

  /* ---------- voice notes: browser speech in and out ---------- */
  var SPEAKER_SVG = "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 9v6h4l5 4V5L8 9H4z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linejoin=\"round\"/><path d=\"M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\"/></svg>";
  function speakRow() {
    var row = document.createElement("div");
    row.className = "msg-actions";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "speak-btn";
    btn.setAttribute("data-action", "speak");
    btn.innerHTML = SPEAKER_SVG + "<span>" + esc(g("speak")) + "</span>";
    row.appendChild(btn);
    return row;
  }
  var speakingBtn = null;
  var speakResumeTimer = null;
  function stopSpeaking() {
    if (speakResumeTimer) { clearInterval(speakResumeTimer); speakResumeTimer = null; }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (speakingBtn) {
      speakingBtn.classList.remove("speaking");
      var label = speakingBtn.querySelector("span");
      if (label) label.textContent = g("speak");
      speakingBtn = null;
    }
  }
  /* Full-answer listening. Browsers cut long utterances (Chrome
     pauses around 15 seconds, several engines cap length), so the
     answer is cleaned of markdown, split into short sentence
     chunks and queued in order. Nothing is truncated. */
  function speechChunks(text) {
    var clean = String(text || "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/`([^`]*)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/\[\d+\]/g, "")
      .replace(/[#>*_~|]/g, " ")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!clean) return [];
    var sentences = clean.match(/[^.!?。！？…]+[.!?。！？…]*/g) || [clean];
    var chunks = [];
    sentences.forEach(function (sentence) {
      var rest = sentence.trim();
      while (rest.length > 180) {
        var cut = rest.lastIndexOf(" ", 180);
        if (cut < 60) cut = 180;
        chunks.push(rest.slice(0, cut).trim());
        rest = rest.slice(cut).trim();
      }
      if (rest) chunks.push(rest);
    });
    return chunks.filter(Boolean);
  }
  function speakText(text, btn) {
    if (!("speechSynthesis" in window)) { addMsg(g("voiceUnsupported"), "bot", "router"); return; }
    if (speakingBtn === btn) { stopSpeaking(); return; }
    stopSpeaking();
    var chunks = speechChunks(text);
    if (!chunks.length) return;
    var langCode = voiceLang();
    var voices = window.speechSynthesis.getVoices() || [];
    var match = voices.filter(function (v) {
      return v.lang && v.lang.toLowerCase() === langCode.toLowerCase();
    })[0] || voices.filter(function (v) {
      return v.lang && v.lang.toLowerCase().indexOf(langCode.slice(0, 2)) === 0;
    })[0];
    speakingBtn = btn;
    if (btn) {
      btn.classList.add("speaking");
      var label = btn.querySelector("span");
      if (label) label.textContent = g("stopSpeak");
    }
    var remaining = chunks.length;
    chunks.forEach(function (chunk) {
      var utter = new SpeechSynthesisUtterance(chunk);
      utter.lang = langCode;
      if (match) utter.voice = match;
      utter.onend = function () {
        remaining -= 1;
        if (remaining <= 0) stopSpeaking();
      };
      utter.onerror = function (event) {
        if (event.error === "interrupted" || event.error === "canceled") return;
        remaining -= 1;
        if (remaining <= 0) stopSpeaking();
      };
      window.speechSynthesis.speak(utter);
    });
    /* Chrome long-speech pause bug: nudge resume while speaking. */
    speakResumeTimer = setInterval(function () {
      if (!window.speechSynthesis.speaking) {
        clearInterval(speakResumeTimer);
        speakResumeTimer = null;
        return;
      }
      window.speechSynthesis.pause();
      window.speechSynthesis.resume();
    }, 10000);
  }
  var recognition = null;
  var listening = false;
  function setupVoiceInput() {
    var micBtn = document.getElementById("micBtn");
    if (!micBtn) return;
    micBtn.setAttribute("aria-label", g("micLabel"));
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    micBtn.addEventListener("click", function () {
      if (!SR) { addMsg(g("voiceUnsupported"), "bot", "router"); return; }
      if (listening && recognition) { recognition.stop(); return; }
      recognition = new SR();
      recognition.lang = voiceLang();
      recognition.interimResults = true;
      recognition.continuous = false;
      var base = chatInput.value ? chatInput.value + " " : "";
      recognition.onstart = function () {
        listening = true;
        micBtn.classList.add("listening");
        micBtn.setAttribute("aria-pressed", "true");
        chatInput.placeholder = g("voiceListening");
      };
      recognition.onresult = function (event) {
        var transcript = "";
        for (var i = 0; i < event.results.length; i++) transcript += event.results[i][0].transcript;
        chatInput.value = base + transcript;
      };
      recognition.onerror = function (event) {
        if (event.error !== "aborted") addMsg(g("voiceError"), "bot", "router");
      };
      recognition.onend = function () {
        listening = false;
        micBtn.classList.remove("listening");
        micBtn.setAttribute("aria-pressed", "false");
        chatInput.placeholder = t("placeholder");
    var mic = document.getElementById("micBtn");
    if (mic) mic.setAttribute("aria-label", g("micLabel"));
        chatInput.focus();
      };
      try { recognition.start(); } catch (e) { addMsg(g("voiceError"), "bot", "router"); }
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
    var speakBtn = document.createElement("button");
    speakBtn.type = "button";
    speakBtn.className = "speak-btn";
    speakBtn.setAttribute("data-action", "speak");
    speakBtn.innerHTML = SPEAKER_SVG + "<span>" + esc(g("speak")) + "</span>";
    actions.appendChild(copyBtn);
    actions.appendChild(dlBtn);
    actions.appendChild(speakBtn);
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
      introKey: "cvIntro",
      steps: [
        { key: "name" },
        { key: "role", qKey: "cvRole" },
        { key: "contact", qKey: "cvContact" },
        { key: "city", qKey: "cvCity" },
        { key: "education", qKey: "cvEducation" },
        { key: "experience", qKey: "cvExperience" },
        { key: "skills", qKey: "cvSkills" }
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
        return { title: g("yourCv"), body: lines.join("\n") };
      }
    },
    letter: {
      label: "Application Letter",
      introKey: "letterIntro",
      steps: [
        { key: "name" },
        { key: "address", qKey: "letterAddress" },
        { key: "org", qKey: "letterOrg" },
        { key: "role", qKey: "letterRole" },
        { key: "strength", qKey: "letterStrength" }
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
        return { title: g("yourLetter"), body: lines.join("\n") };
      }
    }
  };

  function startService(service) {
    if (creditsLeft < COSTS[service]) { addMsg(t("notEnough"), "bot", "router"); return; }
    startTrace(service);
    trace(t("routerName") + ": routed to " + agentName(service) + ", language " + lang + ".");
    skillTrace(service);
    trace(agentName(service) + ": on-device run started, no model spend.");
    setChatTitle(agentName(service), true);
    if (service === "exam") { startExam(); return; }
    if (service === "research") { startResearch(); return; }
    var def = FLOWS[service];
    if (!def) return;
    flow = { service: service, step: 0, answers: {} };
    quickReplies.innerHTML = "";
    addMsg(g(def.introKey), "bot", service);
    chatInput.focus();
  }
  function startRouter() {
    startTrace("router");
    trace(t("routerName") + ": listening. Tell me the task and I will route it to the right specialist.");
    addMsg(g("routerIntro"), "bot", "router");
    setActiveAgent(null);
    if (traceBlock) traceBlock.open = false;
    chatInput.focus();
  }
  function startGuard() {
    startTrace("guard");
    var guard = window.SFD_AGENTS.guardCheck({ type: "stake", phase: "preview", amount: 0 });
    trace(t("guardName") + ": " + guard.reason, "blocked");
    addMsg(g("guardIntro"), "bot", "guard");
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
      addMsg(g(next.qKey), "bot", flow.service);
      return;
    }
    var service = flow.service;
    var answers = flow.answers;
    flow = null;
    if (!spendCredits(COSTS[service])) { addMsg(t("notEnough"), "bot", "router"); return; }
    trace(agentName(service) + ": building result on-device, " + COSTS[service] + " credits spent, " + creditsLeft + " left.");
    var out = def.build(answers);
    addMsg(g("done"), "bot", service);
    showResult(out.title, out.body, def.label, COSTS[service], service);
  }

  /* ---------- exam explainer ---------- */
  function startExam() {
    flow = { service: "exam", step: "subject", answers: {} };
    addMsg(g("examSubject"), "bot", "exam");
    setQuickReplies(Object.keys(EXAM_DATA), function (subject) {
      flow.answers.subject = subject;
      flow.step = "topic";
      addMsg(g("examTopic"), "bot", "exam");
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
    addMsg(g("researchIntro"), "bot", "research");
    chatInput.focus();
  }

  var researchInFlight = false;
  function runResearch(question) {
    if (researchInFlight) { addMsg(g("researchWait"), "bot", "research"); return; }
    if (creditsLeft < COSTS.research) { addMsg(t("notEnough"), "bot", "router"); return; }
    researchInFlight = true;
    if (!traceFeed || activeAgent !== "research") {
      startTrace("research");
      trace(t("routerName") + ": research question, language " + lang + ", routed to " + agentName("research") + ".");
      skillTrace("research");
    }
    var subs = window.SFD_AGENTS.planSubQuestions(question);
    trace(agentName("research") + " plan: " + subs.join(" | "));
    trace("Cost governor: tier standard, output cap 500 tokens, 4 credits.");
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
      /* Charge only for a live answer. A labelled demo fallback
         after a provider failure costs the user nothing. */
      var charged = 0;
      if (out.mode === "live") {
        /* Credits may have been spent on another task while the
           model call ran. The answer already exists, so show it
           and charge only what is actually available. */
        if (spendCredits(COSTS.research)) charged = COSTS.research;
      }
      trace(t("guardName") + ": no money action in this task, nothing to block.");
      var body = out.answer;
      if (out.keyPoints && out.keyPoints.length) {
        body += "\n\nKey points:\n" + out.keyPoints.map(function (k) { return "- " + k; }).join("\n");
      }
      if (out.note) body += "\n\n" + out.note;
      showResult("Research: " + question.slice(0, 80), body, "Ask and Research", charged, "research")
        .then(function () { showSources(out.sources || []); });
    });
  }

  function showSources(sources) {
    if (!sources.length) return;
    var div = document.createElement("div");
    div.className = "sources";
    var html = "<h4>" + esc(g("sources")) + "</h4><ul>";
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
    addMsg(g("freeFallback"), "bot", "router");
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
        addMsg(g("examTopic"), "bot", "exam");
        startExamWithSubject(matchSubject);
        return;
      }
      addMsg(g("examPick"), "bot", "exam");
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
    var speakBtn = e.target.closest ? e.target.closest("[data-action=\"speak\"]") : null;
    if (speakBtn) {
      var holder = speakBtn.closest(".msg");
      var speakBody = holder ? (holder.querySelector(".msg-body") || holder.querySelector("div div") || holder) : null;
      var speakValue = speakBody ? (speakBody.innerText || speakBody.textContent) : "";
      /* Read the full answer body, then announce the source count
         instead of reading raw links aloud. */
      var next = holder ? holder.nextElementSibling : null;
      if (next && next.classList.contains("sources")) {
        var sourceCount = next.querySelectorAll("li").length;
        if (sourceCount) speakValue += " " + g("sources") + ": " + sourceCount + ".";
      }
      speakText(speakValue, speakBtn);
      return;
    }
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
    if (meta) meta.setAttribute("content", theme === "dark" ? "#171717" : "#faf9f7");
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
    document.documentElement.dir = (lang === "ar" || lang === "ur") ? "rtl" : "ltr";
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
  setupVoiceInput();
  applyLanguage();
  renderStake();
  /* Drop blank rows left by older builds, and reopen the newest
     chat with content, never a blank screen over real history. */
  chats = chats.filter(chatHasContent);
  if (chats.length) {
    var latest = chats.slice().sort(function (a, b) { return b.ts - a.ts; })[0];
    currentChatId = latest.id;
    chatLog.innerHTML = sanitizeHistoryHtml(latest.html);
    persistChats();
    updateChatHeader();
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
