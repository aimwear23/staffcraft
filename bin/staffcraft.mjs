#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { BUNDLE, ROOT, TEAMS, loadAgents, summary, tokens } from '../lib/agents.mjs';
import { TARGETS } from '../lib/targets.mjs';
import { install, uninstall } from '../lib/install.mjs';

const HELP = `staffcraft - a staff of AI agents, with tests

  staffcraft list [--team quality]            who is on the staff
  staffcraft show <agent>                     read one agent
  staffcraft install [options]                put agents where your tool looks for them
  staffcraft uninstall [options]              take them out again

Options for install and uninstall
  --tool <name>    ${Object.keys(TARGETS).join(', ')} (default: claude)
  --team <a,b>     only these teams: ${TEAMS.map((t) => t.key).join(', ')}
  --agent <a,b>    only these agents
  --global         for your user account instead of this folder
  --dry-run        say what would happen and change nothing
  --force          install over files you edited or made yourself (a .bak copy is kept)
`;

const fail = (msg) => { console.error(msg); process.exit(1); };
const names = (v) => (v || []).flatMap((s) => s.split(',')).map((s) => s.trim()).filter(Boolean);

function pick(agents, opts) {
  const teams = names(opts.team), wanted = names(opts.agent);
  for (const t of teams) if (!TEAMS.some((x) => x.key === t)) fail(`No team called "${t}". Teams: ${TEAMS.map((x) => x.key).join(', ')}`);
  for (const n of wanted) {
    if (!agents.some((a) => a.name === n)) {
      const near = agents.filter((a) => n.split('-').some((w) => w.length > 3 && a.name.includes(w))).map((a) => a.name);
      fail(`No agent called "${n}".${near.length ? ` Did you mean ${near.join(' or ')}?` : ' Run: staffcraft list'}`);
    }
  }
  if (!teams.length && !wanted.length) return agents;
  return agents.filter((a) => teams.includes(a.team) || wanted.includes(a.name));
}

function main() {
  let parsed;
  try {
    parsed = parseArgs({ allowPositionals: true, options: {
      tool: { type: 'string', default: 'claude' }, team: { type: 'string', multiple: true }, agent: { type: 'string', multiple: true },
      global: { type: 'boolean', short: 'g' }, 'dry-run': { type: 'boolean' }, force: { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
    } });
  } catch (e) { fail(`${e.message}\n\n${HELP}`); }
  const { values: opts, positionals: [command, ...rest] } = parsed;
  if (opts.help || !command) { console.log(HELP); return; }
  const agents = loadAgents();

  if (command === 'list') {
    const chosen = pick(agents, opts);
    for (const team of TEAMS) {
      const mine = chosen.filter((a) => a.team === team.key);
      if (!mine.length) continue;
      console.log(`\n${team.label} (${team.key})`);
      for (const a of mine) console.log(`  ${a.name.padEnd(24)}${a.readOnly ? 'read-only  ' : '           '}${summary(a)}`);
    }
    console.log(`\n${chosen.length} agents`);
    return;
  }
  if (command === 'show') {
    const a = agents.find((x) => x.name === rest[0]);
    if (!a) fail(`Which agent? Run: staffcraft list`);
    console.log(a.text); return;
  }
  if (command !== 'install' && command !== 'uninstall') fail(`Unknown command "${command}"\n\n${HELP}`);
  if (rest.length) fail(`Unexpected "${rest.join(' ')}". To choose agents use --team or --agent.`);

  if (!Object.hasOwn(TARGETS, opts.tool)) fail(`Unknown tool "${opts.tool}". Choose from: ${Object.keys(TARGETS).join(', ')}`);
  const target = TARGETS[opts.tool];
  const base = opts.global ? target.user() : path.resolve(target.project);
  const chosen = pick(agents, opts);
  const everything = chosen.length === agents.length;
  const files = chosen.map(target.file);
  if (target.picker && everything) {
    const dir = path.join(ROOT, 'teams', BUNDLE, 'skills', BUNDLE);
    for (const f of ['SKILL.md', 'playbooks.md']) files.push([`skills/${BUNDLE}/${f}`, fs.readFileSync(path.join(dir, f), 'utf8')]);
  }
  const dry = opts['dry-run'];
  const say = dry ? 'Would ' : '';
  const brief = (list) => {
    const all = [...new Set(list.map((r) => r.split('/')[1].replace(/(\.agent)?\.\w+$/, '')))];
    return all.length > 12 ? `${all.slice(0, 10).join(', ')} and ${all.length - 10} more` : all.join(', ');
  };
  const line = (verb, list) => { if (list.length) console.log(`${say}${dry ? verb.toLowerCase() : verb} ${list.length}: ${brief(list)}`); };
  const kept = (list) => { for (const [rel, why] of list) console.log(`Left alone: ${path.join(base, rel)} ${why}`); };

  if (command === 'install') {
    const r = install(base, files, { dryRun: dry, force: opts.force });
    console.log(`${target.label}: ${base}`);
    line('Add', r.added); line('Update', r.updated);
    if (r.same.length) console.log(`Already current: ${r.same.length}`);
    kept(r.kept);
    if (r.kept.some(([, why]) => /edited|not made/.test(why))) console.log('Use --force to replace those. A .bak copy is kept.');
    console.log(`Your tool reads the ${chosen.length} descriptions in every session: about ${tokens(chosen.map((a) => a.name + a.description).join(''))} tokens. An agent's own text loads only when it is called.`);
  } else {
    const all = !names(opts.team).length && !names(opts.agent).length;
    const mine = new Set(files.map(([rel]) => rel));
    const r = uninstall(base, all ? null : (rel) => mine.has(rel), { dryRun: dry });
    console.log(`${target.label}: ${base}`);
    line('Remove', r.removed); kept(r.kept);
    if (!r.removed.length && !r.kept.length) console.log('Nothing from staffcraft here.');
  }
}

try { main(); } catch (e) { fail(e.message); }
