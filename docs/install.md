# Installing

## Where files go

| `--tool` | In a project | With `--global` | What it writes |
|---|---|---|---|
| `claude` (default) | `.claude/agents/` | `~/.claude/agents/` | Markdown, as in this repo, plus the picker in `skills/staffcraft/` |
| `codex` | `.codex/agents/` | `~/.codex/agents/` | TOML. Read-only agents run in the read-only sandbox |
| `gemini` | `.gemini/agents/` | `~/.gemini/agents/` | Markdown with Gemini's tool names |
| `copilot` | `.github/agents/` | `~/.copilot/agents/` | `.agent.md` files |
| `cursor` | `.cursor/agents/` | `~/.cursor/agents/` | Markdown. Read-only agents are marked `readonly` |
| `opencode` | `.opencode/agents/` | `~/.config/opencode/agents/` | Markdown. Read-only agents may not edit or run commands |
| `skills` | `.agents/skills/` | `~/.agents/skills/` | One skill for each agent, plus the picker |

`CLAUDE_CONFIG_DIR`, `CODEX_HOME` and `XDG_CONFIG_HOME` are respected. The picker comes along when you install every team.

As skills, agents work in your main conversation instead of separately. They may then ask you a question, but nothing limits their tools.

## Options

| Option | Effect |
|---|---|
| `--team a,b` | Only these teams |
| `--agent a,b` | Only these agents. Adds to `--team` |
| `--global`, `-g` | For your user account |
| `--dry-run` | Shows what would happen and changes nothing |
| `--force` | Replaces files that you edited or made yourself. Keeps a `.bak` copy |

## What the installer won't do

It keeps a list of its files with checksums in `staffcraft.json`, next to the `agents` folder. With that it:

- updates a file only if it is unchanged since it was installed,
- removes only unchanged files that it wrote,
- never writes through a link that leads somewhere else,
- makes no network calls. `npx` itself downloads the repo from GitHub.

## Updating

Plugin: `/plugin marketplace update staffcraft`, then `/plugin update staffcraft@staffcraft`.
Files: run the same `install` command again.

## Limits to know

- Claude Code puts plugin agents under a prefix, such as `staffcraft-quality:code-reviewer`. Asking for "the code-reviewer" is enough.
- Claude Code warns when all agent descriptions together pass 15,000 tokens. The whole staff uses about a fifth of that, and the rest is shared with your other agents.
- An agent with `Bash` can change files through it. "Read-only" in the tables means that it has neither editing tools nor `Bash`.
- Agents use your main model unless you add a `model:` line to a file.
