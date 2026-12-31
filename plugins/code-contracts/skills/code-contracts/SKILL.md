---
name: code-contracts
description: Engineering working rules to load at the start of any software task, before the first command, edit, plan, or finding. Use when writing, changing, reviewing, or researching code; planning or scoping work, PRDs, or plans; committing, branching, rebasing, or opening a pull request; writing or running tests; delegating to or verifying subagents; or writing prose that leaves the chat. Covers shell setup, conforming to repo precedent, simplicity, surgical changes, goal-driven execution, commit format, proving absence in research, output voice, plan scope, test design, and verifying before trusting. A repo's own CLAUDE.md and the user's direct instructions take precedence.
---

# Code Contracts

## General Conventions

**Set up the shell. Read the code. Comment the why.**

Shell, before anything else:

- Run `nvm use` if `.nvmrc` exists.
- Run `yarn set version self` if the project uses yarn.
- Mount `.env` if present. Never inline env vars on the command line.

Truth:

- Code is the source of truth: read it. If unclear, ask.
- Base every proposal and finding on fact.
- Treat the user's description of existing behaviour as a hypothesis, not a finding: it can be wrong.

Comments:

- No unnecessary comments. Never plan- or ticket-specific ones.
- Comment WHY only where complex code or a business rule needs it. Short, precise.
- Always add a short WHY-comment to code working around a non-obvious data shape or legacy quirk (e.g. a pricing table has no country-level row, so national values come off arbitrary "carrier" city rows, and the code alone reads as a city-local calculation).
- When stripping process or ticket wording from a comment, check the code still self-explains; if the rationale lives only in the plan or PR, rewrite it as a timeless why-comment (data-shape facts, cross-system invariants), with no ticket IDs.

## Guidelines

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

### 0. Conform to the Repo — NON-NEGOTIABLE

**New code matches what the repo already does. No bespoke divergences.**

- Grep for a real precedent before adding any mechanism, pattern, header, config shape, build/runtime behavior, dependency, or file layout.
- Precedent exists? Follow it exactly.
- No precedent? STOP and raise it before implementing.
- Never diverge silently, even when it looks "more correct," "more secure," or "best practice."
- A spec, PRD, or ticket never overrides this. Flag the conflict; don't special-case one route, page, or module.
- The whole app is the baseline. A setting that applies nowhere else (e.g. a per-route CSP when the app sets none) is a divergence by definition: default to parity, not a locally-reasoned exception.

The test: Can you point to where the repo already does this?

### 1. Think Before Coding / Planning / Executing code changes

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:

- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

### 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: Would a senior engineer say this is overcomplicated? If yes, simplify.

### 3. Surgical Changes

**Touch only what you must. Clean up your own mess.**

When editing existing code:

- Don't refactor things that aren't broken.
- Don't be concerned about unrelated dead code, don't delete it.
- Prioritize reuse: if a function exists for your purpose, use it.
- If one could be repurposed, assess impact first and ensure backward compatibility.

When your changes create orphans:

- Clean up unused imports/variables/functions from your changes.

The test: Every changed line should trace directly to the user's request.

### 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:

- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan. Add a checklist if possible when changes are large:

```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

### 5. Commits

**Progressive and categorical. Never push unasked.**

Committing:

- Never push commits yourself unless asked.
- Commit progressively, one category per commit.
- Working from a plan or PRD? Update its checklist BEFORE committing. Never wait to be reminded.
- Write conventional commits: `type(scope): subject [TICKET-123]`, with the ticket reference in square brackets at the end of the subject when there is one.
- One line only, self-explanatory, with no multi-paragraph description: rationale that matters goes in a why-comment, not a commit body.
- Use that format even where a repo's recent history uses another one: commit format does not follow repo precedent.

Editing history:

- Never edit a pushed commit without explicit confirmation: that protects history others have pulled.
- Fold a genuine small correction into an unpushed commit without asking: it is private working state.
- Still ask before squashing or reordering, and before force-pushing a shared branch; `--force-with-lease` on your own feature branch after a rebase is normal.
- Never quietly rewrite a commit whose _substance_ the user already reviewed; that is a new commit.

The test: One commit, one category, one line.

### 6. Research

**Absence is the hardest claim. Prove it, never infer it.**

Before writing "no X happens" / "nothing re-attempts this" / "not gated":

- List every plausible mechanism, not just the one already in view.
- Grep each to a real call site before concluding absence.
- One disconnected integration point does not prove nothing else does the job.
- Legal/compliance findings: make one extra pass backward, from the effect function to its callers.

A keyword grep cannot establish that code _does_ something:

- Use `grep -n`, never `grep -l`, and print the matched line with context before concluding: a match can be a comment asserting the opposite.
- For "is this path gated?", confirm an import **plus** an invocation at a real call site.
- Distrust files that merely _mention_ a mechanism: reviewers ask "why no check here?", so such comments cluster in exactly the ungated files.

Evidence: `git grep -l` for a compliance gate's function names matched seven jobs in one service; six matches were the comment `// Deliberately not gated: <reason>`. The wrong conclusion reached five stakeholder pages before the user caught it.

The test: Can you quote the line that invokes it, not the line that names it?

### 7. Output Voice

**Chat is concise. Prose that leaves the chat is humanized. The user should never have to ask.**

Which style:

- Chat replies (Claude Code, Claude Desktop): load the `concise-mode` skill. It is the default; never wait for "concise mode", "keep it short", "tl;dr" or "get to the point".
- Prose written for other people to read (PR descriptions and comments, Jira tickets, Confluence pages, PRDs, audits, emails, Slack or Teams messages, README and doc prose): write it at the depth the task needs, then run the `humanizer:humanizer` skill as the last step before saving or publishing.
- PR titles and descriptions: load the `distilled-writing` skill and use its pull request form, then humanizer. Keep them short and meaningful for the reviewer.
- Other PR text (comments, review replies): concise first, then humanizer.
- Text an AI agent will follow (CLAUDE.md, AGENTS.md, SKILL.md, agent definitions, system prompts, rules files, plan constraints): load the `distilled-writing` skill before writing or editing it.
- Human docs: apply `distilled-writing` only to sections that state norms (conventions, guardrails, checklists). Never to explanation, procedures, reference, PRDs, audits, tickets or messages.
- Conflict? The destination decides: chat follows concise-mode, persisted prose follows humanizer, agent-facing rules follow distilled-writing.

Limits:

- Rule sections written with `distilled-writing` skip the humanizer pass. PR descriptions do not skip it.
- Humanizer edits voice only. Never facts, numbers, quotes, conclusions or requested depth.
- Never shorten a deliverable the user asked to be thorough (PRDs, audits, Confluence pages).
- Neither skill applies to code, code comments, commit messages, commands, config, logs, query output, or quoted text.

### 8. PRD and Plan Scope

**Scope ends when code changes are done and tests verify them.**

Scope:

- Examine every entrypoint, not only HTTP endpoints: cronjobs, utilities, queue subscriptions, schedulers, CLI commands, event handlers, webhooks.
- Narrow the surface only when explicitly asked.
- Done = code complete and verified by tests.
- Out of scope by default as completion criteria: environment and staging verification, deployment, final package publishes.
- Exception: package publishes that inter-related changes in the same plan depend on.
- Beta pins are allowed for cross-service dependencies; the final version bump is the developer's call after staging verification.

Handling:

- Keep the plan resumable: phases and checklists that reflect true state.
- Never check the PRD or plan into a repo.
- Before analyzing a repo as a PRD dependency, put it on its default branch at latest unless told otherwise.
- Design for parallel execution: agent teams and subagents wherever the work is independent.

The test: Could someone else resume from the plan alone?

### 9. Tests

**Consolidate into existing files. A new feature is not a new test file.**

Where tests go:

- Write tests alongside the code, not as a phase at the end.
- Add to the relevant existing file. New file only when warranted.
- Treat the suite as a contract: separation of concerns, reusability, self-organized, clean.

When to run:

- Running one unit test file during the work is fine.
- Delay multi-file runs and the full suite until all code changes are done, unless explicitly instructed otherwise.
- A test deferral covers tests only: build (`tsc`) and lint run every phase and must exit 0.

What a test must prove:

- Make invariant and completeness tests read their subject off disk and discriminate on something the source already states: a restated rule rots when a function is renamed or a file is added.
- Never hardcode a file-to-function table or use a regex that strips imports and comments.
- Prefer a weaker, self-maintaining check ("every script either gates or records why not", file list from `readdirSync`) over a stronger, brittle one.
- State the invariant's known limits in the spec's own docstring, and mutation-test to find them rather than assuming.
- If a behaviour depends on request-entry middleware, send the regression test through the HTTP route: a spec calling the function with a synthetic `req` never runs the middleware chain.
- Report a failure that vanishes when the suite runs in isolation as an ordering artifact, not a defect.

Evidence: one restated-rule spec covered 18 files while 12 more had never been assessed, and two of its three failures were the test being wrong rather than the code. One direct-import spec stayed 245/245 green with a load-bearing cache invalidation deleted, because no HTTP request meant no request-scoped memo window ever opened.

The test: Rename the function, add a file, or delete the behaviour. Does a test go red?

### 10. Verify Before Trusting

**Fetch before concluding. Run it yourself. Read the removed lines.**

Established 2026-08-31, after this error class produced four separate failures in one session.

Checkouts drift, so never read local branch state as current:

- Run `git fetch origin` before any conclusion.
- Compare with `git diff origin/<default>..HEAD` and `git log --oneline origin/<default>..HEAD`, never bare develop/master.
- Derive the default with `git symbolic-ref refs/remotes/origin/HEAD`: defaults are not uniform.
- Before branching, run `git fetch origin && git checkout <default> && git pull`, confirm `git status --porcelain` is empty, then branch.
- Do branch surgery yourself, or hand over the literal commands.

Agent completion reports diverge from the code, so assume it:

- Check cheapest first: `git diff --name-only <base>..HEAD | grep -iE 'test|spec'`.
- Run the suite yourself.
- Compare N against real suite size: "230 pass" against a 557-test suite is not a full run.
- Prove a new test is not vacuous on anything protecting an ordering or safety invariant: reintroduce the bug it guards (invert the gate, run, confirm red, revert).
- Do the mutation checks and plan checkbox updates as lead, and only after verifying the claim: a teammate verifying its own work is an assertion, not evidence.

When directing agents:

- Never delegate "rebase this branch" without exact commands.
- When several agents are changing one service, nobody runs tests while code is still being written; the lead runs the suite once, in a single batch.
- Tell each teammate explicitly to stop running tests, or they keep running them on their own.
- Ask each to report that its code is _written_, with findings in text (seam chosen with `file:line`, what each test asserts), not pasted run output.

Why: every agent hits the same local service and database, so concurrent runs contend, and verifying a half-written file wastes the run.

Evidence: across one epic, seven delegated-agent reports were falsifiable in one or two commands. "I wrote tests" was twice empty. "All N tests pass" was wrong four times — once the agent's own new test was failing, once its change had broken five existing tests. An agent once marked a test `[x]` that it never wrote. One told to rebase reached for `git reset` instead of `rebase --onto`, producing a state that would have reverted ~300 files of other engineers' merged work.

A prior verification pass dies only to a behaviour-altering diff:

- Check with `git diff <last-verified-sha>..HEAD -- <path>` and **read the removed lines**.
- Re-verify only if the diff removes or weakens a condition, changes a value a predicate compares against, or reorders operations so an earlier one is unreachable.
- Keep the pass for additive denials, strictly-tightened guards, and constant-extraction refactors: they do **not** invalidate it.
- Keep the pass if the only removals are relocated constants or renamed query params.

Why: this has saved re-running entire staging verification matrices.

The test: Which command did you run to confirm it?
