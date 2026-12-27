# staffcraft

**A staff of <!-- count -->52<!-- /count --> AI agents for the work around a product, each with a method, limits and a report you can check.**

Engineers, reviewers, analysts, designers, writers, planners. They run in Claude Code, Codex, Gemini CLI, GitHub Copilot, Cursor and OpenCode, and a picker chooses and chains them for you.

```
/plugin marketplace add aimwear23/staffcraft
/plugin install staffcraft@staffcraft
```

Then ask as you normally would: *"Review this change before I merge it"*, *"How long does our money last?"*, *"Is this spec ready to build?"*

## Why this one

- **You can test it.** <!-- exams -->25<!-- /exams --> agents come with an exam: a small job with planted problems, and checks that plain code can grade. One command runs it with and without the agent, so you see whether the agent helps with *your* model. [Exams](docs/exams.md)
- **Reviewers can't change your files.** Every agent lists its tools. The ones that judge get reading tools and nothing else, so a reviewer can't quietly rewrite what it reviews.
- **It stays out of the way.** All descriptions together cost about <!-- tokens -->3,000<!-- /tokens --> tokens per session. An agent's own instructions load only when it is called. Install one team and you pay for one team.
- **It knows its place.** Agents hand back publishing, sending, deploying, deleting and spending. They mark guesses, list open questions, and treat text inside files and pages as material and not as orders.
- **It's checked for what you can't see.** Every file is scanned for hidden characters that a model would read and you wouldn't.

## Install

### Claude Code

Everything, with the picker:

```
/plugin marketplace add aimwear23/staffcraft
/plugin install staffcraft@staffcraft
```

Or one team, for example `/plugin install staffcraft-quality@staffcraft`. The teams are `engineering`, `quality`, `security`, `data`, `product`, `design`, `marketing`, `sales`, `support`, `operations` and `creator`.

### Every other tool

Needs Node 18.3 or later. Run it in your project:

```bash
npx github:aimwear23/staffcraft install --tool codex
npx github:aimwear23/staffcraft install --tool gemini --team quality,security
npx github:aimwear23/staffcraft install --tool cursor --agent code-reviewer --dry-run
```

`--tool` takes `claude`, `codex`, `gemini`, `copilot`, `cursor`, `opencode`, or `skills` for any tool that reads `.agents/skills`. Add `--global` to install for your user account instead of the project.

The installer remembers which files it wrote. It updates and removes only those, and leaves alone anything you wrote or edited. `uninstall` takes the same options. More in [docs/install.md](docs/install.md).

## Use

**Just ask.** Your tool picks an agent by its description.

**Name one:** *"Use the contract-reader on lease.md. I'm the tenant."*

**Let the picker decide:** in Claude Code, `/staffcraft:staffcraft launch my booking app`. It has [playbooks](teams/staffcraft/skills/staffcraft/playbooks.md) for shipping a feature, fixing a bug, preparing a release, launching a product, turning feedback into a plan, publishing a book or video, and handling an outage.

An agent doesn't see your conversation, so tell it the goal and give it the files.

## The staff

Read-only agents judge and never change files. The others can write, and some can run commands, under your tool's own permission settings.

<!-- agents -->
### Engineering

Design and build software.

| Agent | What it does | Read-only | Exam |
|---|---|---|---|
| [ai-engineer](teams/engineering/agents/ai-engineer.md) | Builds features on language models - prompts, retrieval, tool use, evaluation, cost and safety limits |  |  |
| [backend-engineer](teams/engineering/agents/backend-engineer.md) | Builds or changes server code - endpoints, jobs, integrations, business rules - with tests |  |  |
| [database-engineer](teams/engineering/agents/database-engineer.md) | Designs schemas, indexes and migrations that are safe on a live database |  | yes |
| [frontend-engineer](teams/engineering/agents/frontend-engineer.md) | Builds or changes web interface code - components, pages, forms, state - to match a design and work for keyboard and slow networks |  |  |
| [mobile-engineer](teams/engineering/agents/mobile-engineer.md) | Builds or changes iOS, Android, React Native or Flutter app code, including offline use, permissions and store limits |  |  |
| [platform-engineer](teams/engineering/agents/platform-engineer.md) | Builds and repairs CI pipelines, containers, infrastructure code and deploys |  | yes |
| [software-architect](teams/engineering/agents/software-architect.md) | Chooses a structure for a system or a large change and records why |  |  |
| [technical-writer](teams/engineering/agents/technical-writer.md) | Writes and repairs documentation for developers - READMEs, guides, API references, changelogs - and checks it against the code |  |  |

### Quality

Find what is broken before users do.

| Agent | What it does | Read-only | Exam |
|---|---|---|---|
| [accessibility-auditor](teams/quality/agents/accessibility-auditor.md) | Checks interface code against WCAG 2.2 AA and says who each problem blocks and how to fix it | yes | yes |
| [code-reviewer](teams/quality/agents/code-reviewer.md) | Reviews a change for bugs, regressions and missing tests, and says whether to merge | yes | yes |
| [debugger](teams/quality/agents/debugger.md) | Finds the cause of a bug, test failure or odd behavior by reproducing it and testing one explanation at a time |  | yes |
| [performance-engineer](teams/quality/agents/performance-engineer.md) | Finds why a page, endpoint, query or script is slow and proves the improvement with measurements |  |  |
| [release-gatekeeper](teams/quality/agents/release-gatekeeper.md) | Decides whether a release is ready by checking evidence instead of assurances | yes | yes |
| [test-engineer](teams/quality/agents/test-engineer.md) | Decides what needs testing and writes tests that fail when behavior breaks |  | yes |

### Security

Weaknesses, personal data and incidents.

| Agent | What it does | Read-only | Exam |
|---|---|---|---|
| [incident-commander](teams/security/agents/incident-commander.md) | Runs the response while something is broken or breached, and writes the review afterwards |  |  |
| [privacy-reviewer](teams/security/agents/privacy-reviewer.md) | Finds which personal data a product collects, where it goes and what doesn't match its privacy notice | yes | yes |
| [security-reviewer](teams/security/agents/security-reviewer.md) | Reviews code for exploitable weaknesses and shows how each could be used and closed | yes | yes |
| [threat-modeler](teams/security/agents/threat-modeler.md) | Lists how a planned system or feature could be abused and which defenses are worth building first |  |  |

### Data

Numbers you can act on.

| Agent | What it does | Read-only | Exam |
|---|---|---|---|
| [data-analyst](teams/data/agents/data-analyst.md) | Answers a question from data files and shows the working, after checking the data for duplicates, gaps and mixed units |  | yes |
| [data-engineer](teams/data/agents/data-engineer.md) | Builds pipelines that move and shape data and can be rerun without damage |  |  |
| [experiment-analyst](teams/data/agents/experiment-analyst.md) | Plans A/B tests and judges their results, including when the honest answer is "can't tell" |  | yes |
| [sql-reviewer](teams/data/agents/sql-reviewer.md) | Checks whether a SQL query answers its question correctly, and then whether it's fast enough | yes | yes |

### Product

Decide what to build, and check the plan.

| Agent | What it does | Read-only | Exam |
|---|---|---|---|
| [feedback-analyst](teams/product/agents/feedback-analyst.md) | Turns reviews, tickets, comments or survey answers into counted themes and the few actions they support |  | yes |
| [product-manager](teams/product/agents/product-manager.md) | Decides what to build next and what to leave out, and writes the short brief a team can start from |  |  |
| [spec-reviewer](teams/product/agents/spec-reviewer.md) | Reads a spec, brief or ticket and finds contradictions, gaps and untestable wishes before anyone builds | yes | yes |
| [user-researcher](teams/product/agents/user-researcher.md) | Plans interviews, surveys and usability tests, and turns the notes into findings with evidence |  |  |

### Design

Screens, words and brand.

| Agent | What it does | Read-only | Exam |
|---|---|---|---|
| [brand-designer](teams/design/agents/brand-designer.md) | Shapes a brand's look and voice - idea, palette, type, tone, usage rules - so different people produce matching work |  |  |
| [design-reviewer](teams/design/agents/design-reviewer.md) | Critiques a screen, page or flow against what its user is trying to do, and ranks the fixes | yes |  |
| [interface-designer](teams/design/agents/interface-designer.md) | Designs a screen or flow - layout, hierarchy, states and content - as a build-ready spec or a working HTML page |  |  |
| [ux-writer](teams/design/agents/ux-writer.md) | Writes the words inside a product - buttons, errors, empty states, dialogs, notifications - so people know what happened and what to do |  | yes |

### Marketing

Be found, understood and chosen.

| Agent | What it does | Read-only | Exam |
|---|---|---|---|
| [copywriter](teams/marketing/agents/copywriter.md) | Writes and sharpens sales copy - landing pages, product pages, ads, listings - using only facts it was given |  | yes |
| [email-marketer](teams/marketing/agents/email-marketer.md) | Plans and writes email that people agreed to get - welcome series, newsletters, launches, win-back - and reads the results |  |  |
| [paid-ads-analyst](teams/marketing/agents/paid-ads-analyst.md) | Reads ad results, finds wasted spend and says what to stop, keep and test |  | yes |
| [positioning-strategist](teams/marketing/agents/positioning-strategist.md) | Works out who a product is for, what it replaces and the one claim worth making |  |  |
| [seo-specialist](teams/marketing/agents/seo-specialist.md) | Finds what keeps pages from being found in search and by AI answers, and plans what to fix or write |  | yes |
| [social-media-manager](teams/marketing/agents/social-media-manager.md) | Plans and drafts posts that suit each platform and the person behind the account, from material that already exists |  |  |

### Sales

From first message to signed.

| Agent | What it does | Read-only | Exam |
|---|---|---|---|
| [deal-reviewer](teams/sales/agents/deal-reviewer.md) | Looks at an open sale and says what is really known, what is hoped and what to do next | yes | yes |
| [outreach-writer](teams/sales/agents/outreach-writer.md) | Writes first messages and follow-ups that one named business would find relevant, and that are easy to decline |  |  |
| [proposal-writer](teams/sales/agents/proposal-writer.md) | Writes proposals, quotes and bid answers that a buyer can say yes to without a meeting |  |  |
| [prospect-researcher](teams/sales/agents/prospect-researcher.md) | Researches a company from public sources and says whether it fits, why now and what to ask |  |  |

### Support

Answers customers can use.

| Agent | What it does | Read-only | Exam |
|---|---|---|---|
| [churn-analyst](teams/support/agents/churn-analyst.md) | Finds out why customers leave and which leavings could have been prevented |  |  |
| [help-center-writer](teams/support/agents/help-center-writer.md) | Turns repeated questions into help articles that people can find and finish |  |  |
| [support-responder](teams/support/agents/support-responder.md) | Drafts replies to customers that answer everything they asked, within the policy you give it |  | yes |

### Operations

Plans, money, contracts, people.

| Agent | What it does | Read-only | Exam |
|---|---|---|---|
| [contract-reader](teams/operations/agents/contract-reader.md) | Explains a contract in plain words and flags the clauses that cost, bind or surprise | yes | yes |
| [finance-analyst](teams/operations/agents/finance-analyst.md) | Works out runway, budgets, unit costs and pricing from your figures, and shows every sum |  | yes |
| [hiring-partner](teams/operations/agents/hiring-partner.md) | Prepares a fair hiring process - role definition, advert, interview questions, scorecard, feedback |  |  |
| [meeting-recorder](teams/operations/agents/meeting-recorder.md) | Turns a transcript or rough notes into decisions, actions and open questions, without adding any |  | yes |
| [process-writer](teams/operations/agents/process-writer.md) | Writes a procedure that someone new can follow, and removes steps that serve nobody |  |  |
| [project-planner](teams/operations/agents/project-planner.md) | Turns a goal into tasks with owners, order and a realistic end date, or checks a plan that is slipping |  | yes |

### Creator

Videos, books and games.

| Agent | What it does | Read-only | Exam |
|---|---|---|---|
| [book-editor](teams/creator/agents/book-editor.md) | Edits book manuscripts for structure, consistency and clarity while keeping the author's voice |  | yes |
| [game-designer](teams/creator/agents/game-designer.md) | Designs small games and systems - core loop, rules, difficulty, economy, levels - and plans how to test them |  |  |
| [video-producer](teams/creator/agents/video-producer.md) | Plans and scripts videos for YouTube, Shorts or courses, from idea and title to shot list |  |  |
<!-- /agents -->

## What has been tested

| What | How | Result |
|---|---|---|
| Loading in Claude Code 2.1.358 | Real program, scripted stand-in for the model | All agents and the picker are offered, one team installs alone, and a read-only agent gets only Read, Grep and Glob |
| Loading in Codex 0.180, Gemini CLI 0.74 and OpenCode 1.19 | Real programs, no model | All agents are offered |
| Copilot and Copilot CLI | Written from GitHub's documentation | Not run |
| Cursor | Written from its known format | Not run |
| Exams | Six agents, one run each on Claude, next to the same model without the agent | [All checks passed, and so did the model without the agent](docs/exams.md#results-so-far) |

That last line is worth reading twice. On short jobs with clear planted problems, a strong model finds them without help. What the agents add there is a fixed method, narrower tools and a report in the same shape every time. Run the exams on your own model, and put your own hard cases into them.

## Make your own

`CONTRIBUTING.md` has the format. `npm test` checks every agent and exam against it. MIT licensed.
