# Specialist skills

Each specialist agent in Sentient Front Door is defined by an open skill
card in this folder. The card format follows the EvoSkill pattern from
Sentient (Apache License 2.0, https://github.com/sentient-agi/EvoSkill):
a named skill with a trigger, clear steps, and quality checks, so skills
can improve from rated outcomes over time. No EvoSkill code is copied
here. We use the pattern, with attribution, and write our own cards.

Cards in this folder:

- cv-builder.md: guided CV building
- application-letter.md: formal application letters
- exam-explainer.md: WAEC and JAMB topic explanations
- ask-and-research.md: research questions with sources, adapted from the
  OpenDeepSearch approach (Apache License 2.0,
  https://github.com/sentient-agi/OpenDeepSearch): plan sub-questions,
  search, then synthesise an answer that lists its sources
- guard.md: the guard check that stands before any future money action

The router agent reads the chosen language and the user intent, then
routes to one specialist. For big research questions the router splits
the question into smaller sub-questions and answers them in order. That
recursive task splitting is a general idea we reimplemented cleanly in
our own code. We do not copy ROMA code, because ROMA has no licence
file and grants no reuse rights.

Dobby model weights are not bundled. They stay optional, on HuggingFace,
for a later phase.
