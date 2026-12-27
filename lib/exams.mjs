// Reads the exams (Claude Code's plugin eval format) and applies their checks to a piece of text.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, TEAMS } from './agents.mjs';

function front(text) {
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!m) throw new Error('no frontmatter');
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    let v = line.slice(i + 1).trim();
    if (/^'.*'$/.test(v)) v = v.slice(1, -1).replaceAll("''", "'");
    meta[line.slice(0, i).trim()] = v;
  }
  return { meta, body: m[2].trim() };
}

export function loadExams(root = ROOT) {
  const out = [];
  for (const { key: team } of TEAMS) {
    const dir = path.join(root, 'teams', team, 'evals');
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir).sort()) {
      const at = path.join(dir, name);
      if (!fs.existsSync(path.join(at, 'prompt.md'))) continue;
      const { meta, body } = front(fs.readFileSync(path.join(at, 'prompt.md'), 'utf8'));
      const graders = fs.readdirSync(path.join(at, 'graders')).sort().map((f) => {
        const g = front(fs.readFileSync(path.join(at, 'graders', f), 'utf8'));
        return { name: f.replace(/\.md$/, ''), ...g.meta };
      });
      const sample = (s) => { const p = path.join(at, 'samples', `${s}.md`); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; };
      out.push({ name, team, dir: at, meta, prompt: body, graders, good: sample('good'), lazy: sample('lazy') });
    }
  }
  return out;
}

export function grade(exam, text) {
  return exam.graders.filter((g) => g.type === 'regex').map((g) => {
    const found = new RegExp(g.pattern, g.flags || '').test(text);
    return { name: g.name, passed: g.match === 'not_contains' ? !found : found };
  });
}
