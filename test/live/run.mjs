// The whole collection in the real Claude Code, with a scripted model: node test/live/run.mjs
// Needs `claude` on the PATH. Works in a temporary home folder and never touches yours.
// It proves that everything loads, is offered and is limited as promised. It says nothing about how well a real
// model does the work: that's what the exams are for.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { ROOT, loadAgents } from '../../lib/agents.mjs';
import { loadExams } from '../../lib/exams.mjs';
import { startModel } from './model.mjs';

const agents = loadAgents(), exams = loadExams();
const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'staffcraft-live-')));
const repo = path.join(base, 'staffcraft');
fs.cpSync(ROOT, repo, { recursive: true, filter: (f) => !/[\\/](\.git|results|node_modules)$/.test(f) });
const title = (a) => a.body.split('\n')[0]; // "# Code reviewer" appears only in that agent's own instructions
const called = (r) => agents.find((a) => r.system.includes(`${title(a)}\n`));

const firstFile = (x) => fs.readdirSync(path.join(x.dir, 'files'), { withFileTypes: true }).find((f) => f.isFile()).name;

const model = await startModel((r) => {
  const me = called(r);
  const exam = exams.find((x) => r.text.includes(x.prompt.slice(0, 60)));
  if (me) { // inside an agent: read one file, then report
    const file = /READ (\S+)/.exec(r.text)?.[1];
    if (r.turn === 0 && file) return { tool: 'Read', input: { file_path: path.resolve(/working directory: (\S+)/.exec(r.raw)?.[1].split('\\n')[0] || '/', file) } };
    return { say: exam ? exam.good : `Report from ${me.name}` };
  }
  if (r.turn > 0) return { say: exam ? exam.good : 'Finished' };
  const want = exam?.name || /CALL (\S+)/.exec(r.text)?.[1];
  const offered = want && new RegExp(`(?:staffcraft-[a-z]+:)?${want}(?=: )`).exec(r.text + r.raw)?.[0];
  if (!offered) return { say: exam ? exam.lazy : 'No such agent' };
  const file = exam ? firstFile(exam) : /READ (\S+)/.exec(r.text)?.[1];
  return { tool: 'Agent', input: { description: want, subagent_type: offered, run_in_background: false, prompt: `${exam ? exam.prompt : 'Go.'} READ ${file}` } };
});

const homes = (name) => {
  const home = path.join(base, name), cwd = path.join(home, 'project');
  fs.mkdirSync(cwd, { recursive: true });
  fs.writeFileSync(path.join(cwd, 'note.txt'), 'the blue heron\n');
  const env = { PATH: process.env.PATH, HOME: home, CLAUDE_CONFIG_DIR: path.join(home, '.claude'), ANTHROPIC_BASE_URL: model.url, ANTHROPIC_API_KEY: 'not-a-real-key', NO_PROXY: '127.0.0.1', CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1' };
  return { cwd, run: (cmd, ...args) => new Promise((ok) => {
    const p = spawn(cmd, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
    p.on('close', (code) => ok({ code, out }));
  }) };
};
const step = (text) => console.log(`ok  ${text}`);
const offeredNames = (raw) => [...new Set(raw.match(/staffcraft-[a-z]+:[a-z-]+(?=: )/g) || [])];

async function plugin() {
  const { cwd, run } = homes('plugin');
  let r = await run('claude', 'plugin', 'marketplace', 'add', repo); assert.equal(r.code, 0, r.out);
  r = await run('claude', 'plugin', 'install', 'staffcraft@staffcraft'); assert.equal(r.code, 0, r.out);
  const from = model.requests.length;
  r = await run('claude', '-p', `CALL security-reviewer READ ${path.join(cwd, 'note.txt')}`); assert.equal(r.code, 0, r.out);
  const mine = model.requests.slice(from).filter((q) => q.raw.includes(cwd));
  const main = mine.find((q) => !called(q) && q.tools.includes('Agent'));
  assert.equal(offeredNames(main.raw).length, agents.length);
  assert.match(main.raw, /staffcraft:staffcraft/);
  step(`one install brings all ${agents.length} agents and the picker`);
  const sub = mine.filter((q) => called(q)?.name === 'security-reviewer');
  assert.deepEqual([...sub[0].tools].sort(), ['Glob', 'Grep', 'Read']);
  assert.match(sub.at(-1).text, /the blue heron/);
  assert.match(mine.filter((q) => !called(q)).at(-1).text, /Report from security-reviewer/);
  step('a read-only agent gets only Read, Grep and Glob, reads a file and reports back');
}

async function single() {
  const { cwd, run } = homes('single');
  let r = await run('claude', 'plugin', 'marketplace', 'add', repo); assert.equal(r.code, 0, r.out);
  r = await run('claude', 'plugin', 'install', 'staffcraft-data@staffcraft'); assert.equal(r.code, 0, r.out);
  await run('claude', '-p', 'CALL nobody');
  const main = model.requests.findLast((q) => q.raw.includes(cwd) && q.tools.includes('Agent'));
  assert.deepEqual(offeredNames(main.raw).sort(), agents.filter((a) => a.team === 'data').map((a) => `staffcraft-data:${a.name}`).sort());
  step('one team can be installed alone');
}

async function files() {
  const { cwd, run } = homes('files');
  let r = await run(process.execPath, path.join(repo, 'bin', 'staffcraft.mjs'), 'install'); assert.equal(r.code, 0, r.out);
  r = await run('claude', '-p', `CALL copywriter READ ${path.join(cwd, 'note.txt')}`); assert.equal(r.code, 0, r.out);
  const mine = model.requests.filter((q) => q.raw.includes(cwd));
  const main = mine.find((q) => !called(q) && q.tools.includes('Agent'));
  for (const a of agents) assert.ok(main.raw.includes(`- ${a.name}: `), a.name);
  assert.ok(mine.some((q) => called(q)?.name === 'copywriter'));
  step('agents put in place by the installer are offered and can be called');
}

async function exam(team) {
  const { run } = homes(`exam-${team}`);
  const out = path.join(base, `${team}.json`);
  const r = await run('claude', 'plugin', 'eval', path.join(repo, 'teams', team), '--trust-plugin', '--scaffold', '--runs', '1', '-j', '2', '--no-publish', '--json', out);
  assert.ok(fs.existsSync(out), r.out);
  const { cases } = JSON.parse(fs.readFileSync(out, 'utf8'));
  assert.equal(cases.length, exams.filter((x) => x.team === team).length, r.out);
  const mean = (list) => list.reduce((s, x) => s + x.score, 0) / list.length;
  for (const c of cases) {
    const where = `${c.name || c.id}: ${JSON.stringify(c).slice(0, 1500)}`;
    assert.equal(mean(c.arms.with), 1, where);
    assert.ok(mean(c.arms.without) < 1, where);
    assert.ok(c.arms.with[0].graders.find((g) => g.name === 'agent-called').passed, where);
  }
  for (const x of exams.filter((e) => e.team === team)) {
    const words = fs.readFileSync(path.join(x.dir, 'files', firstFile(x)), 'utf8').split('\n').find((l) => l.trim().length > 12).trim();
    assert.ok(model.requests.some((q) => called(q)?.name === x.name && q.text.includes(words)), `${x.name} could not read its files`);
  }
  return cases.length;
}

try {
  const only = process.argv[2];
  if (!only || only === 'load') await Promise.all([plugin(), single(), files()]);
  if (!only || only === 'exams') {
    const teams = [...new Set(exams.map((x) => x.team))];
    let n = 0;
    while (teams.length) n += (await Promise.all(teams.splice(0, 3).map(exam))).reduce((a, b) => a + b, 0);
    step(`"claude plugin eval" runs all ${n} exams, scores the good answers 1 and the lazy ones lower`);
  }
} finally {
  model.stop();
  if (process.argv.includes('--keep')) console.log(`Left in ${base}`); else fs.rmSync(base, { recursive: true, force: true });
}
