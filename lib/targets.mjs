// One entry per tool: where its agents live and how a file for it looks.
import os from 'node:os';
import path from 'node:path';

const env = (key, fallback) => process.env[key] || path.join(os.homedir(), fallback);
const home = (dir) => path.join(os.homedir(), dir);
const quote = (s) => JSON.stringify(s); // valid as a YAML and as a TOML basic string
const front = (lines, body) => `---\n${lines.filter(Boolean).join('\n')}\n---\n\n${body}`;
const map = (tools, table) => [...new Set(tools.flatMap((t) => table[t] || []))];

const GEMINI = { Read: ['read_file', 'read_many_files', 'list_directory'], Grep: ['grep_search'], Glob: ['glob'], Edit: ['replace'], Write: ['write_file'], Bash: ['run_shell_command'], WebSearch: ['google_web_search'], WebFetch: ['web_fetch'] };
const COPILOT = { Read: ['read'], Grep: ['search'], Glob: ['search'], Edit: ['edit'], Write: ['edit'], Bash: ['execute'], WebSearch: ['web'], WebFetch: ['web'] };

// A skill runs in the main conversation, where asking is possible.
const CANNOT_ASK = /^- You can't ask questions while you work\..*$/m;
const CAN_ASK = '- If something is missing and the answer would change the result, ask one short question. Otherwise take the reading that is cheaper to undo and say which you took.';

export const TARGETS = {
  claude: {
    label: 'Claude Code', project: '.claude', user: () => env('CLAUDE_CONFIG_DIR', '.claude'), picker: true,
    file: (a) => [`agents/${a.name}.md`, a.text],
  },
  cursor: {
    label: 'Cursor', project: '.cursor', user: () => home('.cursor'),
    file: (a) => [`agents/${a.name}.md`, front([`name: ${a.name}`, `description: ${quote(a.description)}`, 'model: inherit', a.readOnly && 'readonly: true'], a.body)],
  },
  codex: {
    label: 'Codex', project: '.codex', user: () => env('CODEX_HOME', '.codex'),
    file: (a) => [`agents/${a.name}.toml`, `name = ${quote(a.name)}\ndescription = ${quote(a.description)}\n${a.readOnly ? 'sandbox_mode = "read-only"\n' : ''}developer_instructions = '''\n${a.body.trimEnd()}\n'''\n`],
  },
  gemini: {
    label: 'Gemini CLI', project: '.gemini', user: () => home('.gemini'),
    file: (a) => [`agents/${a.name}.md`, front([`name: ${a.name}`, `description: ${quote(a.description)}`, 'kind: local', 'tools:', ...map(a.tools, GEMINI).map((t) => `  - ${t}`)], a.body)],
  },
  opencode: {
    label: 'OpenCode', project: '.opencode', user: () => path.join(env('XDG_CONFIG_HOME', '.config'), 'opencode'),
    file: (a) => [`agents/${a.name}.md`, front([`description: ${quote(a.description)}`, 'mode: subagent', a.readOnly && 'permission:\n  edit: deny\n  bash: deny'], a.body)],
  },
  copilot: {
    label: 'GitHub Copilot', project: '.github', user: () => home('.copilot'),
    file: (a) => [`agents/${a.name}.agent.md`, front([`name: ${a.name}`, `description: ${quote(a.description)}`, `tools: ${JSON.stringify(map(a.tools, COPILOT))}`], a.body)],
  },
  skills: {
    label: 'Any tool that reads .agents/skills', project: '.agents', user: () => home('.agents'), picker: true,
    file: (a) => [`skills/${a.name}/SKILL.md`, front([`name: ${a.name}`, `description: ${quote(a.description)}`], a.body.replace(CANNOT_ASK, CAN_ASK))],
  },
};
