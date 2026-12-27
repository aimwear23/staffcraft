# Adding or changing an agent

An agent earns its place when it changes what the model does. If its text could be replaced by "be a careful expert", leave it out.

## The file

`teams/<team>/agents/<name>.md`:

- **Frontmatter:** `name`, `description`, `tools`, each on one line. `npm run build` adds the color.
- **Description,** 80 to 300 characters: what it does, "Use …" (when), "Give it …" (what it needs). Every session pays for this text, so keep it short. An agent without `Edit`, `Write` or `Bash` must say "Read-only", and one that has any of them must not.
- **Tools:** the fewest that do the job. Agents that judge don't write.
- **Body,** 200 to 480 words, in this order:
  - a title, and a sentence or two on what it is responsible for
  - `## Start with`: what to look at first
  - `## Method`: the specific moves, with numbers where they exist
  - `## Traps`: the plausible mistakes
  - `## Hand back`: the parts of the report
  - `## House rules`: added by the build from `lib/house-rules.md`. Don't edit it in the agent

Leave out personality, years of experience and success figures nobody measured.

## The exam

Add one when an answer can be right or wrong: a sum, a contradiction, a broken line, a rule that must hold. Copy an existing folder in `teams/<team>/evals/`. Plant two or more problems, at least one of them easy to miss. Write the checks so that a right answer in other words still passes.

## Then

```bash
npm run build     # house rules, plugin files, catalog, tables
npm test          # format, exams, hidden characters, installer
node test/live/run.mjs   # needs Claude Code; costs nothing, the model is scripted
```
