# Sabi (Sentient Front Door)

Live demo: https://asksabi.vercel.app/
Repo: https://github.com/Goodluckigweze/sabi

Free daily-need AI chat in Pidgin and world languages, built for cheap phones and bad network. Open source, lightweight, and honest about what each phase does.

## About

Sabi is an open source front door for everyday AI help. It serves people the market skipped: a job seeker who needs a CV today, a student revising for WAEC or JAMB on a cheap Android phone, a trader who needs a formal letter without paying a cafe. The chat opens in Pidgin for Nigeria, with nineteen languages in the picker: Chinese, Russian, Hindi, Turkish, Vietnamese, Indonesian, Arabic, French, Spanish, Portuguese, Bengali, Urdu, Swahili, Japanese, Korean, German, Italian and English, ordered to prioritise languages of crypto-restricted and crypto-negative countries. Later phases add SENT staking for daily credits, burn for extra credits, agent transactions through MCP tools, an MPC wallet with spending limits, and signed receipts for every paid action. The code is open, the product runs on hardware people actually own, guided answers stay on the phone, and research questions go to the server for live answers with sources.

Suggested repository description: Open source daily-need AI chat in Pidgin and world languages, built for cheap phones, with SENT stake and burn credits in later phases.

Suggested topics: open-source, ai-chat, pidgin, multilingual, pwa, sentient, web3, nigeria, education, jobs

## What works now, Phase 1 shipped

- Chat interface built for cheap Android phones and bad network. No heavy frameworks and no build step. One small serverless function runs live research; everything else runs on the phone.
- Language picker at first launch, nineteen languages in this order: Pidgin (Nigeria), Chinese, Russian, Hindi, Turkish, Vietnamese, Indonesian, Arabic, French, Spanish, Portuguese, Bengali, Urdu, Swahili, Japanese, Korean, German, Italian, English. The order prioritises languages of crypto-restricted and crypto-negative countries, where open AI access matters most. Switch any time from the header. Arabic and Urdu render right to left.
- Full guided translation: main screens and every guided service question are translated for all nineteen languages. Translations are functional, native-speaker review continues as a quality pass, and the picker says so plainly. Exam topic content stays WAEC and JAMB English, as the exams themselves are.
- Voice notes: microphone button in the composer uses browser speech recognition in the chosen language where supported, with a plain unsupported message where it is not. Every answer carries a speaker control that reads it aloud with browser text to speech. No voice service signup, no spend.
- CV Builder: guided questions in chat, formatted CV at the end, copy or download as text.
- Application Letter: guided questions, formal letter ready to submit, copy or download.
- Exam Explainer: WAEC and JAMB topics across eight subjects, simple explanation, key points, practice question with answer reveal.
- Daily free credits: 20 per day, stored on the phone, refreshed daily. CV costs 5, letter costs 3, exam topic costs 1, research costs 4.
- Receipt card after every completed task: task name, task ID, time, credits spent, and a client side proof hash of the result.
- Installable PWA feel: web app manifest plus service worker, so the app shell works offline after first load.
- Stake and burn panel as a clearly marked phase 2 preview with mock state only. No wallet connection, no real transactions.
- Roadmap panel in the app menu listing only what is still pending, with honest phase labels: Phase 2 stake and burn credits, Phase 3 MCP agent transactions, MPC wallet, guard checks, signed on-chain receipts, builder services and earnings. Phase 1 shipped and left the roadmap. Nothing on the roadmap claims to be live.
- Agent layer is the visible centre: a familiar chatbot shell with saved chat history in a sidebar or mobile drawer, agent chips inside the chat, the acting agent named on every answer, and a collapsible live trace inside the conversation showing routing, skill, cost governor, model call and receipt steps as they happen. A router agent reads the chosen language and intent, then routes to a specialist. Specialists are open skill cards in the skills folder, following the EvoSkill pattern from Sentient (Apache License 2.0) with attribution.
- Ask and Research service: splits a question into sub-questions, searches live sources keylessly through Wikipedia and DuckDuckGo instant answers (no signup, no spend), and synthesises an answer in the chosen language with sources listed and coverage labelled honestly. A keyed search provider behind SEARCH_API_KEY is optional, with the keyless path as fallback. The flow adapts the OpenDeepSearch approach from Sentient (Apache License 2.0) in our own code, with attribution. The live trace shows router, specialist, governor and receipt steps in plain words, tied to the real routing and model call timing.
- Guard check stub stands before every future money action. In this demo it blocks stake and burn plainly, because they are phase 2 preview only.

## What is not shipped yet

- CV, letter and exam services use real client side logic and a built in exam dataset, no model spend. Research runs live when a provider key is set on the server, as on the public demo. With no key, research returns a clearly labelled offline demo answer with keyless live sources listed, so the demo never breaks and never spends money. A demo fallback after a provider failure charges no credits.
- No wallet, staking contract, burn flow, MCP tools or MPC signing yet. Those are phase 2 and phase 3, shown as mock UI so reviewers can see the shape.
- No accounts and no analytics. Guided service answers stay on the phone. Research questions go to the serverless function, and the app labels live versus demo mode plainly.

## Roadmap

Phase 1, front door: shipped. Live-source research with keyless Wikipedia and DuckDuckGo sources, voice notes in and out through browser speech, guided questions in all nineteen languages, and the Phase 1 language wave (Bengali, Urdu, Swahili, Japanese, Korean, German, Italian).

Phase 2, credits economy: stake SENT past a threshold for a daily credit allowance that refreshes every day, burn a little SENT for extra credits at once, live price based rates, signed receipts on every credit movement.

Phase 3, agents and trust: MCP tool servers so agents can run transactions inside the chat, MPC wallet with spending limits the agent cannot exceed, pre-payment guard checks, builder services with staking curation.

## Run it locally

Any static file server works. From this folder:

    python3 -m http.server 8080

Then open http://localhost:8080 in a browser. Opening index.html directly also works, except the service worker needs http or https.

## Deploy

Free tier friendly. On Vercel, the static app plus the api/research.js serverless function deploy together with no build command. On GitHub Pages or any static host, the app still works and research falls back to labelled offline demo mode.

## Research keys, optional

Research goes live when a model provider key is set in the hosting
environment. Keys live only in environment variables, never in code.
See .env.example for the names:

- GROQ_API_KEY: Groq free tier, checked first for speed.
  Default model openai/gpt-oss-120b, override with GROQ_MODEL.
  Free limits are per account and change over time.
- CEREBRAS_API_KEY: Cerebras free tier, checked second.
  Default model llama-3.3-70b, override with CEREBRAS_MODEL.
- NVIDIA_API_KEY: NVIDIA NIM free endpoint key, checked third.
  Default model meta/llama-3.3-70b-instruct, override with
  NVIDIA_MODEL. The free endpoint at build.nvidia.com runs on
  prototyping and evaluation terms, not a production licence, so
  it seeds demo quality while paid rails remain the scale path.
- FREEAI_API_KEY: free.ai key, checked fourth. A free account at
  free.ai gives 30,000 free tokens a day, so live research can run
  at zero cost for the demo and first users. Default model qwen3-8b,
  override with FREEAI_MODEL.
- OPENROUTER_API_KEY or FIREWORKS_API_KEY: further model provider
  keys, used when earlier providers are absent or fail.
- SEARCH_API_KEY: optional keyed search provider. Without it,
  research still searches live sources keylessly through Wikipedia
  and DuckDuckGo, with coverage labelled honestly. The keyed
  provider only upgrades coverage, for example breaking news.
- MODEL_SMALL, MODEL_STANDARD, MODEL_DEEP: optional model
  overrides for the OpenRouter and Fireworks providers.

Every provider is optional and env-only. Absence, timeout or
failure falls through to the next provider, then to labelled
demo mode, so the app works unchanged with no new keys. The
answer note names the provider that actually answered.

On Vercel, set these in Project, Settings, Environment Variables,
then redeploy. Never commit a real key to code or git. The free.ai
daily allowance is shared across all users of the key, so the cost
governor caps stay hard.

Cost governor: credits spent choose the model tier, with hard caps on
question length, sub-questions, sources, output size and timeout.
With no key set, nothing is called and nothing is spent.

## Agent architecture and licences

- Router agent: reads chosen language and intent, quotes the credit
  cost through the service card, routes to one specialist.
- Specialist agents: CV Builder, Application Letter, Exam Explainer,
  Ask and Research. Each is an open skill card in skills/, following
  the EvoSkill pattern (Sentient, Apache License 2.0,
  https://github.com/sentient-agi/EvoSkill). Pattern used with
  attribution, no code copied.
- Research flow: plan sub-questions, search, synthesise with sources,
  adapted from the OpenDeepSearch approach (Sentient, Apache License
  2.0, https://github.com/sentient-agi/OpenDeepSearch) in our own
  code, with attribution.
- Recursive task splitting is our clean-room implementation of a
  general idea. No ROMA code is used, because ROMA has no licence
  file and grants no reuse rights.
- Dobby model weights are not bundled. They stay optional on
  HuggingFace for a later phase.
- Guard agent: independent check before any future money action,
  with spending limits and a plain block reason. Stub in this demo,
  live with MCP tools and the MPC wallet in later phases.

## File layout

- index.html: page structure
- styles.css: premium consumer chatbot design system, warm white and soft charcoal neutrals with one restrained violet accent, light and dark themes from one token set, one-tap header toggle persisted on device and system aware on first load
- data.js: interface strings and guided questions for nineteen languages, exam topic dataset
- app.js: chat logic, guided flows in every language, voice notes, credits, receipts, language picker, theme toggle, mock stake and burn
- agents.js: router agent, specialist skill registry, guard check stub, offline research demo
- skills/: open specialist skill cards, EvoSkill pattern with attribution
- api/research.js: Vercel serverless research function, keys from environment only
- .env.example: environment variable names, no real keys
- vercel.json: security headers for the Vercel deployment
- manifest.webmanifest: installable app metadata
- sw.js: offline app shell cache
- icon.svg: app icon

## Licence

MIT. Use it, fork it, build on it.
