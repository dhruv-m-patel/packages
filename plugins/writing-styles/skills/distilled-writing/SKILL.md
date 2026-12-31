---
name: distilled-writing
description: Writing style that distills guidance into short imperative lines, each carrying one broad principle. Use when writing or editing all or part of an artifact that tells a reader how to behave. Apply by default to text an AI agent will follow (CLAUDE.md, AGENTS.md, SKILL.md, agent definitions, system prompts, rules files, plan constraints). Apply selectively to the norm-stating sections of human documentation (conventions, guardrails, checklists, do/don't lists). Apply to every pull request title and description Claude writes, using the pull request form in section 6. Do not apply to explanation, rationale, architecture narrative, ordered procedures, reference material, PRDs, audits, tickets, or messages. Triggers on "distilled", "distill this", "write it like the Karpathy CLAUDE.md", "short rules", "make this a rule list", "open a PR", "create a pull request", "PR description".
---

# Distilled Writing

A writing style for guidance. Each line is short, imperative, and carries one principle the reader can apply to cases the line never names.

**Tradeoff:** Distilled lines generalize well and explain poorly. Use them to direct, never to teach.

## 1. Decide Scope First

**Rules distill. Explanations don't. When unsure, leave it.**

Work section by section, not artifact by artifact:

- Reader is an AI agent, section directs behavior: distill.
- Reader is a human, section states norms: distill that section only.
- Section explains, narrates, argues, or records a decision: leave it as prose.
- Section is an ordered procedure, a reference table, or a spec: leave its form alone.
- Artifact is a pull request title or description: use the form in section 6, not sections 2 and 3.
- Section is a PRD, audit, ticket, email, or chat message: do not apply.

Mixed artifact? Distill the rules, keep the prose around them. Never convert a whole document because one section qualified.

The test: Does this section tell the reader what to do, or help them understand? Only the first distills.

## 2. Shape

**One maxim. A few bullets. One test.**

Lines:

- One rule per bullet. One sentence per rule.
- Start with the verb, or with "No" / "Don't" / "Never".
- State the condition in the rule: "If X, do Y."
- Keep bullets parallel. Same grammar down the list.
- At most six bullets per group. More means two groups.
- Never invent a rule to fill a list. Two rules is a two-bullet list.

Frame:

- Open with one bold maxim of two or three imperative sentences.
- Close with a litmus line the reader can run against their own work.
- Treat both as optional: add one only where the section lacks a lead or a check.
- Leave an already-tight section alone. A frame that only adds words is a loss.

The test: Can the section be read in ten seconds and recalled an hour later?

## 3. Make Each Line Carry Weight

**State the principle. Anchor it once. Trust the reader.**

- Write the principle, not the case that prompted it.
- Prefer a number or a concrete example to an adjective. "200 lines that could be 50" beats "overly long".
- Show a transform when wording alone is vague: `"vague input" → "verifiable output"`.
- Name the tradeoff the rule makes, once, at the top.
- Cut any word whose removal changes nothing.
- Cut any bullet another bullet already implies.

Keep it true over time:

- Never state a count that changes without this text changing: "45 skills" rots, the skill's name does not.
- Keep named references to agents, skills, files, and commands. Name what to use; skip how many there are.

The test: Would a reader facing a case you never imagined still act correctly?

## 4. Do Not Distill Away Meaning

**Brevity must never cost accuracy.**

- Keep every not, never, no, only, except, unless.
- Keep exact values, units, paths, commands, names, and quotes.
- Keep order where order matters. Number those steps and write them in full.
- Keep the why when a rule is surprising. One clause, same line.
- If a line has two readings, write the full sentence.
- Never drop a fact, a caveat, or a conclusion to make a line shorter.

Evidence:

- Keep incident history, counts, and examples on their own "Why:" or "Evidence:" line under the bullets.
- Keep that line as prose. Never cut it to save space: it is why the rule is believed.

The test: Compare against the source. Every fact and every constraint still present?

## 5. Working With Other Styles

**The destination decides. One style per section.**

- Sections written in this style are exempt from humanizer passes. Paired short sentences, bold lead lines, and closing tests are the form here, not tells.
- Prose sections in the same artifact still get their usual pass.
- Chat replies follow the chat style, not this one.
- Code, comments, commit messages, logs, and quoted text are never restyled.

## 6. Pull Request Descriptions

**Say what changed and why. Point the reviewer at the risk. Show how it was verified.**

A description informs a reviewer; it does not direct one. Keep the distilled economy, drop the rule form: no maxims, no closing test lines.

Write:

- Title: one line saying what the change does, in the repo's own title convention.
- Open with one or two sentences: what changed and why.
- List changes one line each, grouped by concern, not by file.
- Name what the reviewer should look at hardest: the risk, the tradeoff, anything surprising.
- State how it was verified, with the command and its result, and state what was not verified.
- If the repo has a pull request template, keep its sections and fill them in this style.

Leave out:

- Anything the diff already shows.
- The history of how you got there.
- Praise, filler, and restated ticket text. Link the ticket instead.
- A section with nothing to say. Never pad one to look complete.

Section 4 still applies in full: every number, name, caveat, and unverified claim stays.

The test: Can a reviewer say what to check, and why, after thirty seconds?

## 7. Check Before Delivering

**Measure it. Verify it. Say what you added.**

When rewriting existing text:

- Count words before and after. If the result is longer, say so and say why, before delivering.
- Check that every code span, number, and negation in the source still appears.
- List every line you authored that the source did not contain: maxims, tests, reworded rules.
- Flag any rule whose meaning shifted, even slightly.
- Never report "nothing lost" from reading alone. Run the comparison.

The test: Could the author accept or reject each change from your report alone?

---

**This style is working if:** the reader acts correctly without asking, the artifact is shorter than the prose it replaced, and nothing the prose said has been lost.
