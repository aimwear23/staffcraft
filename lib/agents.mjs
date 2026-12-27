// Reads the collection from disk. Every other script goes through here.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BUNDLE = 'staffcraft'; // the plugin that holds the picker and pulls in every team

export const TEAMS = [
  ['engineering', 'Engineering', 'blue', 'Design and build software'],
  ['quality', 'Quality', 'green', 'Find what is broken before users do'],
  ['security', 'Security', 'red', 'Weaknesses, personal data and incidents'],
  ['data', 'Data', 'cyan', 'Numbers you can act on'],
  ['product', 'Product', 'purple', 'Decide what to build, and check the plan'],
  ['design', 'Design', 'pink', 'Screens, words and brand'],
  ['marketing', 'Marketing', 'orange', 'Be found, understood and chosen'],
  ['sales', 'Sales', 'yellow', 'From first message to signed'],
  ['support', 'Support', 'green', 'Answers customers can use'],
  ['operations', 'Operations', 'blue', 'Plans, money, contracts, people'],
  ['creator', 'Creator', 'purple', 'Videos, books and games'],
].map(([key, label, color, about]) => ({ key, label, color, about }));

export const WRITE_TOOLS = ['Edit', 'Write', 'Bash'];

export function parse(text) {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!m) throw new Error('no frontmatter');
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(': ');
    if (i < 1 || /^\s/.test(line)) throw new Error(`frontmatter line is not "key: value": ${line}`);
    meta[line.slice(0, i)] = line.slice(i + 2).trim();
  }
  return { meta, body: m[2].replace(/^\n+/, '') };
}

export function loadAgents(root = ROOT) {
  const out = [];
  for (const team of TEAMS) {
    const dir = path.join(root, 'teams', team.key, 'agents');
    for (const file of fs.readdirSync(dir).sort()) {
      const full = path.join(dir, file);
      const text = fs.readFileSync(full, 'utf8');
      let parsed;
      try { parsed = parse(text); } catch (e) { throw new Error(`${team.key}/${file}: ${e.message}`); }
      const { meta, body } = parsed;
      const tools = (meta.tools || '').split(',').map((t) => t.trim()).filter(Boolean);
      out.push({
        name: meta.name, description: meta.description, tools, body, text, meta, team: team.key, file: full,
        rel: path.relative(root, full).split(path.sep).join('/'),
        readOnly: tools.length > 0 && !tools.some((t) => WRITE_TOOLS.includes(t)),
        exam: fs.existsSync(path.join(root, 'teams', team.key, 'evals', meta.name || '-', 'prompt.md')),
      });
    }
  }
  return out;
}

// First sentence of the description: what the agent does, without when to use it.
export const summary = (a) => a.description.split(/\.\s+(?:Read-only|Use|Not )/)[0].replace(/\.$/, '');

// Rough on purpose: about four characters to a token for English text.
export const tokens = (text) => Math.round(text.length / 4);
