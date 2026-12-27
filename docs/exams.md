# Exams

An exam is a small job with problems planted in it, in the format of Claude Code's own `claude plugin eval`. Each has:

- `prompt.md`: what a user would type. It never names the agent.
- `files/`: the material, small enough to check by hand.
- `graders/`: checks in plain patterns, such as "names invoice.js" or "arrives at 17 days". No model grades another.
- `samples/`: a good answer that must pass and a lazy one that must fail. `npm test` proves both, so a check that can't fail doesn't get in.

## Run them

This calls your model and counts toward your plan or bill: three runs with the agent and three without, for each exam.

```bash
git clone https://github.com/aimwear23/staffcraft && cd staffcraft
claude plugin eval teams/quality --scaffold
claude plugin eval teams/data --scaffold --case data-analyst --runs 1
```

`--scaffold` lets each exam copy its files into the empty folder that a run starts in. The script for it is three lines long, in `setup.sh`.

In the result, `WITH` is the score with the team installed, `W/OUT` the score without it, and `Δ` the difference. `agent-called` tells you whether your model handed the job to the agent by itself.

Already have an answer, from any tool? Check it without a model:

```bash
node scripts/grade.mjs data-analyst answer.md
```

## Results so far

One run each on 27 December 2026, on Claude, with the agent's instructions given to a general helper, next to the same helper without them. This wasn't done through `claude plugin eval`.

| Exam | With the agent | Without |
|---|---|---|
| code-reviewer | 3 of 3 | 3 of 3 |
| release-gatekeeper | 4 of 4 | 4 of 4 |
| experiment-analyst | 4 of 4 | 4 of 4 |
| project-planner | 4 of 4 | 4 of 4 |
| copywriter | 5 of 5 | 5 of 5 |
| accessibility-auditor | 6 of 6 | 6 of 6 |

What this shows: the instructions don't get in the way, and the agents find what was planted. What it doesn't show: that they beat a strong model working alone. On these jobs they didn't, and their answers were longer: about 1.4 to 2.5 times as long in the three measured after adding a house rule against long reports. Four checks were too strict about wording at first and failed right answers from both sides; they were loosened, and all answers graded again.

The other 19 exams have been run only with a scripted model, which proves that they load, reach the agent and grade correctly. The remaining agents have no exam yet.

## What an exam can't tell you

A pattern sees whether the right fact is in the answer. It doesn't see tone, judgment or whether an answer is too long. Read a few answers yourself.
