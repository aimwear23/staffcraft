# Playbooks

Orders of work for jobs that need several agents. Each step names what is handed on. Steps marked **together** don't depend on each other, so start them at the same time. A **stop** is a point where the user decides.

Skip steps that the job doesn't need. If a step's agent isn't installed, do that step yourself and say so.

## Ship a feature

1. `product-manager`: goal and evidence in, one-page brief out. Skip it if a brief exists.
2. `spec-reviewer`: brief in, questions out. **Stop:** the user answers the ones under "Must answer first".
3. **Together,** if needed: `software-architect` for a choice that is hard to undo, `interface-designer` for a new screen, `threat-modeler` for sign-in, money or personal data.
4. Build: `backend-engineer`, `frontend-engineer` or `mobile-engineer`. When two build at once, write the contract between them first, and never let two agents edit the same files.
5. **Together:** `code-reviewer`, `security-reviewer` if it handles input or access, `accessibility-auditor` if it has a screen. Give them the diff and the brief, not the builder's summary.
6. The builder fixes what was found. Review again only what changed.
7. `test-engineer`: rules from the brief in, tests and leftover gaps out.

## Fix a bug

1. `debugger`: symptom, expected result and logs in, proven cause out. **Stop** if the cause isn't proven.
2. The debugger's fix, or a builder's when it's large.
3. `code-reviewer`: diff and cause in. Ask whether the fix treats the cause and where else the mistake appears.

## Prepare a release

1. **Together:** `security-reviewer` and `privacy-reviewer` on what changed since the last release, `database-engineer` on any migration.
2. `technical-writer`: changelog and upgrade notes.
3. `release-gatekeeper`: the evidence itself in (logs, reports, rollback plan), GO or NO-GO out. **Stop:** the user decides.

## Launch a product

1. `positioning-strategist`: product, customers and alternatives in, one claim with proof out. **Stop:** the rest is built on it.
2. **Together:** `copywriter` for the page, `email-marketer` for the messages, `social-media-manager` for the posts. All get the same claim and the same list of facts.
3. `design-reviewer` on the page, `seo-specialist` on its files.
4. `help-center-writer`: the first five questions people will have.
5. After two weeks: `paid-ads-analyst` or `data-analyst` with the real numbers.

## Turn feedback into a plan

1. `feedback-analyst`: raw messages in, counted themes out.
2. `user-researcher`: only for a theme where the reason is unclear.
3. `product-manager`: themes and limits in, one bet out. **Stop.**
4. `project-planner`: the bet and the people in, a date that holds out.

## Publish a book or a video

1. `book-editor` for structure and consistency, or `video-producer` for promise, titles and script.
2. The author revises. **Stop:** it's their work.
3. `copywriter`: the description, from facts in the finished work.
4. `seo-specialist`: words people search with, for the title and description.

## Handle an outage

1. `incident-commander` at once: what is known in, next action out. Keep it to one voice.
2. `debugger` alongside, for the cause. It must not try fixes on the live system by itself.
3. Afterwards `incident-commander` again, with the timeline, for the review.
