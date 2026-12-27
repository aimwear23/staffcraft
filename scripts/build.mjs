#!/usr/bin/env node
// Writes everything that is derived: house rules and colors in the agents, plugin files, catalog and README tables.
//   node scripts/build.mjs           write
//   node scripts/build.mjs --check   fail if something is out of date
import fs from 'node:fs';
import path from 'node:path';
import { BUNDLE, ROOT, TEAMS, loadAgents, summary, tokens } from '../lib/agents.mjs';
import { loadExams } from '../lib/exams.mjs';

const check = process.argv.includes('--check');
const stale = [];
const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const REPO = 'https://github.com/aimwear23/staffcraft';

function put(rel, content) {
  const full = path.join(ROOT, rel);
  const now = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : null;
  if (now === content) return;
  if (check) { stale.push(rel); return; }
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}
const json = (o) => `${JSON.stringify(o, null, 2)}\n`;
function between(rel, tag, content) {
  const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const re = new RegExp(`(<!-- ${tag} -->)[\\s\\S]*?(<!-- /${tag} -->)`);
  if (!re.test(text)) throw new Error(`${rel} has no ${tag} markers`);
  put(rel, text.replace(re, (_, a, b) => `${a}${content}${b}`));
}

// Agents: shared rules at the end, team color in the frontmatter
const rules = fs.readFileSync(path.join(ROOT, 'lib', 'house-rules.md'), 'utf8').trim();
for (const a of loadAgents()) {
  const { color } = TEAMS.find((t) => t.key === a.team);
  const own = a.body.split('\n## House rules')[0].trim();
  const meta = Object.entries({ ...a.meta, color }).map(([k, v]) => `${k}: ${v}`).join('\n');
  put(a.rel, `---\n${meta}\n---\n\n${own}\n\n${rules}\n`);
}
const agents = loadAgents();
const exams = loadExams();

// Plugins: one for each team, and one that brings them all together with the picker
const author = { name: 'aimwear23' };
const plugins = TEAMS.map((t) => {
  const mine = agents.filter((a) => a.team === t.key);
  return { team: t, name: `${BUNDLE}-${t.key}`, description: `${t.about}: ${mine.map((a) => a.name).join(', ')}.` };
});
for (const p of plugins) put(`teams/${p.team.key}/.claude-plugin/plugin.json`, json({ name: p.name, version, description: p.description, author, repository: REPO, license: 'MIT', keywords: ['agents', 'subagents', p.team.key] }));
const all = `All ${agents.length} staffcraft agents in ${TEAMS.length} teams, with a skill that picks and chains them.`;
put(`teams/${BUNDLE}/.claude-plugin/plugin.json`, json({ name: BUNDLE, version, description: all, author, repository: REPO, license: 'MIT', keywords: ['agents', 'subagents'], dependencies: plugins.map((p) => p.name) }));
put('.claude-plugin/marketplace.json', json({
  name: BUNDLE, owner: author, metadata: { description: 'A staff of AI agents, with tests.', version },
  plugins: [{ name: BUNDLE, source: `./teams/${BUNDLE}`, description: all }, ...plugins.map((p) => ({ name: p.name, source: `./teams/${p.team.key}`, description: p.description }))],
}));

put('catalog.json', json({ version, agents: agents.map((a) => ({ name: a.name, team: a.team, summary: summary(a), description: a.description, tools: a.tools, readOnly: a.readOnly, exam: a.exam, file: a.rel })) }));

const rows = (list) => list.map((a) => `| [${a.name}](${a.rel}) | ${summary(a)} | ${a.readOnly ? 'yes' : ''} | ${a.exam ? 'yes' : ''} |`).join('\n');
between('README.md', 'agents', `\n${TEAMS.map((t) => `### ${t.label}\n\n${t.about}.\n\n| Agent | What it does | Read-only | Exam |\n|---|---|---|---|\n${rows(agents.filter((a) => a.team === t.key))}`).join('\n\n')}\n`);
between('README.md', 'count', String(agents.length));
between('README.md', 'exams', String(exams.length));
between('README.md', 'tokens', (Math.round(tokens(agents.map((a) => a.name + a.description).join('')) / 100) * 100).toLocaleString('en-US'));
between(`teams/${BUNDLE}/skills/${BUNDLE}/SKILL.md`, 'roster', `\n${TEAMS.map((t) => `**${t.label}** (team \`${t.key}\`)\n${agents.filter((a) => a.team === t.key).map((a) => `- \`${a.name}\`${a.readOnly ? ' (read-only)' : ''}: ${summary(a)}`).join('\n')}`).join('\n\n')}\n`);

if (stale.length) { console.error(`Out of date, run "npm run build":\n  ${stale.join('\n  ')}`); process.exit(1); }
console.log(`${agents.length} agents, ${TEAMS.length} teams, ${exams.length} exams: ${check ? 'up to date' : 'built'}`);
