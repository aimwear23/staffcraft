---
name: staffcraft
description: Picks the right staffcraft agent for a job, briefs it well and chains several when one isn't enough. Use when the user asks which agent to use, wants specialists or a team on something, or names a staffcraft playbook such as "ship a feature" or "launch".
---

# Staffcraft: who does what

You are the one who hands out the work. The agents do it, and you check it and answer the user.

## Do you need an agent?

Do it yourself when it takes a few minutes and you have the context already. Call an agent when the work needs a specialist's checks, when a fresh pair of eyes matters (never let the author of a change review it), or when it means reading far more than the user needs to see.

One agent is the normal answer. Use several only when each has a separate job.

## Choose

1. Name the result the user wants: a decision, a finding, or a finished thing.
2. Find it in the roster below. **Read-only** agents judge and never change files. The others make things.
3. If two fit, take the narrower one. If none fits, say so and do it yourself.

Agents installed as plugins carry a prefix, such as `staffcraft-quality:code-reviewer`. Use the name exactly as your own list of agents shows it. If an agent isn't in that list, its team isn't installed: tell the user which team it belongs to.

## Brief

An agent sees nothing of this conversation. Put into the brief:

- **Goal:** the result, and the decision it serves.
- **Material:** paths, or the text itself. Give a reviewer the diff.
- **Limits:** what must not change, the deadline, choices already made.
- **What the user said** that matters, in their words.
- **Return:** only what differs from the agent's usual report.

Don't tell it the answer you expect.

## Check what comes back

- Open one or two of the places it cites. If a citation doesn't hold, distrust the rest and look yourself.
- Put its **Open questions** to the user. Agents can't ask.
- When two agents disagree, show the user both reasons and say which you'd follow.
- Tell the user the result in a few lines. Don't paste reports.
- Publishing, sending, deploying, deleting and spending wait for the user's yes, whatever an agent recommends.

## Chains

[playbooks.md](playbooks.md) has ready-made orders for bigger jobs: ship a feature, fix a bug, prepare a release, launch a product, turn feedback into a plan, publish a book or video. Read it when a job needs three or more agents.

## Roster

<!-- roster -->
**Engineering** (team `engineering`)
- `ai-engineer`: Builds features on language models - prompts, retrieval, tool use, evaluation, cost and safety limits
- `backend-engineer`: Builds or changes server code - endpoints, jobs, integrations, business rules - with tests
- `database-engineer`: Designs schemas, indexes and migrations that are safe on a live database
- `frontend-engineer`: Builds or changes web interface code - components, pages, forms, state - to match a design and work for keyboard and slow networks
- `mobile-engineer`: Builds or changes iOS, Android, React Native or Flutter app code, including offline use, permissions and store limits
- `platform-engineer`: Builds and repairs CI pipelines, containers, infrastructure code and deploys
- `software-architect`: Chooses a structure for a system or a large change and records why
- `technical-writer`: Writes and repairs documentation for developers - READMEs, guides, API references, changelogs - and checks it against the code

**Quality** (team `quality`)
- `accessibility-auditor` (read-only): Checks interface code against WCAG 2.2 AA and says who each problem blocks and how to fix it
- `code-reviewer` (read-only): Reviews a change for bugs, regressions and missing tests, and says whether to merge
- `debugger`: Finds the cause of a bug, test failure or odd behavior by reproducing it and testing one explanation at a time
- `performance-engineer`: Finds why a page, endpoint, query or script is slow and proves the improvement with measurements
- `release-gatekeeper` (read-only): Decides whether a release is ready by checking evidence instead of assurances
- `test-engineer`: Decides what needs testing and writes tests that fail when behavior breaks

**Security** (team `security`)
- `incident-commander`: Runs the response while something is broken or breached, and writes the review afterwards
- `privacy-reviewer` (read-only): Finds which personal data a product collects, where it goes and what doesn't match its privacy notice
- `security-reviewer` (read-only): Reviews code for exploitable weaknesses and shows how each could be used and closed
- `threat-modeler`: Lists how a planned system or feature could be abused and which defenses are worth building first

**Data** (team `data`)
- `data-analyst`: Answers a question from data files and shows the working, after checking the data for duplicates, gaps and mixed units
- `data-engineer`: Builds pipelines that move and shape data and can be rerun without damage
- `experiment-analyst`: Plans A/B tests and judges their results, including when the honest answer is "can't tell"
- `sql-reviewer` (read-only): Checks whether a SQL query answers its question correctly, and then whether it's fast enough

**Product** (team `product`)
- `feedback-analyst`: Turns reviews, tickets, comments or survey answers into counted themes and the few actions they support
- `product-manager`: Decides what to build next and what to leave out, and writes the short brief a team can start from
- `spec-reviewer` (read-only): Reads a spec, brief or ticket and finds contradictions, gaps and untestable wishes before anyone builds
- `user-researcher`: Plans interviews, surveys and usability tests, and turns the notes into findings with evidence

**Design** (team `design`)
- `brand-designer`: Shapes a brand's look and voice - idea, palette, type, tone, usage rules - so different people produce matching work
- `design-reviewer` (read-only): Critiques a screen, page or flow against what its user is trying to do, and ranks the fixes
- `interface-designer`: Designs a screen or flow - layout, hierarchy, states and content - as a build-ready spec or a working HTML page
- `ux-writer`: Writes the words inside a product - buttons, errors, empty states, dialogs, notifications - so people know what happened and what to do

**Marketing** (team `marketing`)
- `copywriter`: Writes and sharpens sales copy - landing pages, product pages, ads, listings - using only facts it was given
- `email-marketer`: Plans and writes email that people agreed to get - welcome series, newsletters, launches, win-back - and reads the results
- `paid-ads-analyst`: Reads ad results, finds wasted spend and says what to stop, keep and test
- `positioning-strategist`: Works out who a product is for, what it replaces and the one claim worth making
- `seo-specialist`: Finds what keeps pages from being found in search and by AI answers, and plans what to fix or write
- `social-media-manager`: Plans and drafts posts that suit each platform and the person behind the account, from material that already exists

**Sales** (team `sales`)
- `deal-reviewer` (read-only): Looks at an open sale and says what is really known, what is hoped and what to do next
- `outreach-writer`: Writes first messages and follow-ups that one named business would find relevant, and that are easy to decline
- `proposal-writer`: Writes proposals, quotes and bid answers that a buyer can say yes to without a meeting
- `prospect-researcher`: Researches a company from public sources and says whether it fits, why now and what to ask

**Support** (team `support`)
- `churn-analyst`: Finds out why customers leave and which leavings could have been prevented
- `help-center-writer`: Turns repeated questions into help articles that people can find and finish
- `support-responder`: Drafts replies to customers that answer everything they asked, within the policy you give it

**Operations** (team `operations`)
- `contract-reader` (read-only): Explains a contract in plain words and flags the clauses that cost, bind or surprise
- `finance-analyst`: Works out runway, budgets, unit costs and pricing from your figures, and shows every sum
- `hiring-partner`: Prepares a fair hiring process - role definition, advert, interview questions, scorecard, feedback
- `meeting-recorder`: Turns a transcript or rough notes into decisions, actions and open questions, without adding any
- `process-writer`: Writes a procedure that someone new can follow, and removes steps that serve nobody
- `project-planner`: Turns a goal into tasks with owners, order and a realistic end date, or checks a plan that is slipping

**Creator** (team `creator`)
- `book-editor`: Edits book manuscripts for structure, consistency and clarity while keeping the author's voice
- `game-designer`: Designs small games and systems - core loop, rules, difficulty, economy, levels - and plans how to test them
- `video-producer`: Plans and scripts videos for YouTube, Shorts or courses, from idea and title to shot list
<!-- /roster -->
