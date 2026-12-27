#!/usr/bin/env node
// Checks every agent, exam and text file against the house standard in CONTRIBUTING.md.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, TEAMS, BUNDLE, loadAgents, tokens } from '../lib/agents.mjs';
import { grade, loadExams } from '../lib/exams.mjs';

const TOOLS = ['Read', 'Grep', 'Glob', 'Edit', 'Write', 'Bash', 'WebSearch', 'WebFetch'];
const FIELDS = ['name', 'description', 'tools', 'color'];
const SECTIONS = ['## Start with', '## Method', '## Traps', '## Hand back', '## House rules'];
const LIMITS = { descriptionChars: 300, bodyWords: [200, 480], allDescriptionTokens: 5000 };
// Characters that a reader can't see but a model can: soft hyphens, zero-width and direction marks, tag letters.
const HIDDEN = /[\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u200B-\u200F\u202A-\u202E\u2060-\u206F\u3164\uFE00-\uFE0E\uFEFF\uFFA0]|[\u{E0000}-\u{E0FFF}]/u;
// Claims this collection doesn't make about itself, because nobody measured them.
const BOASTS = /\b(battle[- ]tested|production[- ]ready|world[- ]class|\d+ years of experience|10x|guaranteed)\b/i;

export function lintAgent(a) {
  const e = [];
  const extra = Object.keys(a.meta).filter((k) => !FIELDS.includes(k));
  if (extra.length) e.push(`unknown frontmatter: ${extra.join(', ')}`);
  if (!/^[a-z]+(-[a-z]+)*$/.test(a.name || '')) e.push('name must be lowercase words joined by hyphens');
  if (path.basename(a.file, '.md') !== a.name) e.push('file name and name differ');
  const d = a.description || '';
  if (d.length < 80 || d.length > LIMITS.descriptionChars) e.push(`description has ${d.length} characters, wanted 80 to ${LIMITS.descriptionChars}`);
  if (!/\bUse\b/.test(d)) e.push('description must say when to use it');
  if (!/\bGive it\b/.test(d)) e.push('description must say what to give it');
  if (/: |^["'[{>|*&!%@`]| #/.test(d)) e.push('description needs quoting in YAML; reword it without ": " or " #"');
  if (!a.tools.length) e.push('tools must be listed: an agent without a list gets every tool');
  for (const t of a.tools) if (!TOOLS.includes(t)) e.push(`unknown tool ${t}`);
  if (/\bRead-only\b/.test(d) !== a.readOnly) e.push(a.readOnly ? 'description must say "Read-only"' : 'says read-only but can write');
  const words = a.body.split('\n## House rules')[0].split(/\s+/).length;
  if (words < LIMITS.bodyWords[0] || words > LIMITS.bodyWords[1]) e.push(`body has ${words} words, wanted ${LIMITS.bodyWords.join(' to ')}`);
  let at = -1;
  for (const s of SECTIONS) {
    const i = a.body.indexOf(`\n${s}`);
    if (i < 0) e.push(`missing "${s}"`); else if (i < at) e.push(`"${s}" is out of order`); else at = i;
  }
  if (a.body.includes("'''")) e.push("contains ''' and would break the Codex file");
  if (BOASTS.test(a.text)) e.push(`unmeasured claim: ${BOASTS.exec(a.text)[0]}`);
  return e;
}

export function lintExam(x, agents) {
  const e = [];
  const a = agents.find((b) => b.name === x.name && b.team === x.team);
  if (!a) e.push('no agent with this name in this team');
  if (a && x.prompt.toLowerCase().includes(x.name.replace('-', ' '))) e.push('the prompt names the agent; write what a user would type');
  if (!x.good || !x.lazy) { e.push('needs samples/good.md and samples/lazy.md'); return e; }
  const missed = grade(x, x.good).filter((r) => !r.passed).map((r) => r.name);
  if (missed.length) e.push(`the good sample fails: ${missed.join(', ')}`);
  const lazy = grade(x, x.lazy);
  if (lazy.filter((r) => r.passed).length * 2 >= lazy.length) e.push('the lazy sample passes half the checks or more, so the exam is too easy');
  return e;
}

export const lintText = (text) => {
  const line = text.split('\n').findIndex((l) => HIDDEN.test(l));
  return line < 0 ? [] : [`hidden character on line ${line + 1}: U+${HIDDEN.exec(text.split('\n')[line])[0].codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`];
};

function textFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    if (['.git', 'node_modules', 'results'].includes(d.name)) return [];
    const full = path.join(dir, d.name);
    return d.isDirectory() ? textFiles(full) : /\.(md|mjs|js|json|yml|yaml|txt|csv|html|css|sql)$|^LICENSE$/.test(d.name) ? [full] : [];
  });
}

export function lintAll() {
  const problems = [];
  const add = (where, list) => list.forEach((p) => problems.push(`${where}: ${p}`));
  const agents = loadAgents(), exams = loadExams();
  const seen = new Map();
  for (const a of agents) {
    add(a.rel, lintAgent(a));
    if (seen.has(a.name)) add(a.rel, [`same name as ${seen.get(a.name)}`]);
    seen.set(a.name, a.rel);
  }
  const total = tokens(agents.map((a) => a.name + a.description).join(''));
  if (total > LIMITS.allDescriptionTokens) add('descriptions', [`about ${total} tokens together, wanted at most ${LIMITS.allDescriptionTokens}`]);
  for (const x of exams) add(`exam ${x.name}`, lintExam(x, agents));
  const playbooks = fs.readFileSync(path.join(ROOT, 'teams', BUNDLE, 'skills', BUNDLE, 'playbooks.md'), 'utf8');
  for (const [, n] of playbooks.matchAll(/`([a-z]+(?:-[a-z]+)+|debugger|copywriter)`/g)) if (!seen.has(n)) add('playbooks.md', [`names an agent that doesn't exist: ${n}`]);
  for (const f of textFiles(ROOT)) add(path.relative(ROOT, f), lintText(fs.readFileSync(f, 'utf8')));
  return { problems, agents: agents.length, exams: exams.length, teams: TEAMS.length };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const r = lintAll();
  r.problems.forEach((p) => console.log(p));
  console.log(`${r.agents} agents and ${r.exams} exams checked, ${r.problems.length} problem(s)`);
  process.exitCode = r.problems.length ? 1 : 0;
}
