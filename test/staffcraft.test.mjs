import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, loadAgents, parse } from '../lib/agents.mjs';
import { TARGETS } from '../lib/targets.mjs';
import { lintAgent, lintAll, lintText } from '../scripts/lint.mjs';
import { grade, loadExams } from '../lib/exams.mjs';

const agents = loadAgents();
const sandbox = () => fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'staffcraft-')));
const cli = (cwd, ...args) => {
  const env = { ...process.env, HOME: path.join(cwd, 'home'), USERPROFILE: path.join(cwd, 'home') };
  for (const k of ['CLAUDE_CONFIG_DIR', 'CODEX_HOME', 'XDG_CONFIG_HOME']) delete env[k];
  const r = spawnSync(process.execPath, [path.join(ROOT, 'bin', 'staffcraft.mjs'), ...args], { cwd, env, encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
};
const tree = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true }).map(String).filter((f) => fs.statSync(path.join(dir, f)).isFile()).sort() : []);

test('the collection passes its own checks', () => assert.deepEqual(lintAll().problems, []));

test('lint catches what it is there for', () => {
  const a = agents.find((x) => x.name === 'code-reviewer');
  const broken = (change) => lintAgent({ ...a, ...change }).join('\n');
  assert.match(broken({ tools: [] }), /every tool/);
  assert.match(broken({ readOnly: false }), /can write/);
  assert.match(broken({ body: a.body.replace('## Traps', '## Tips') }), /missing "## Traps"/);
  assert.match(broken({ text: `${a.text} Battle-tested.` }), /unmeasured claim/);
  assert.match(broken({ description: `${a.description.slice(0, 90)}: more` }), /quoting/);
  assert.match(lintText('fine\nso\u00ADft')[0], /line 2: U\+00AD/);
  assert.match(lintText('a\u200Bb')[0], /U\+200B/);
  assert.match(lintText(`a${String.fromCodePoint(0xE0041)}`)[0], /U\+E0041/);
  assert.deepEqual(lintText('ä ü 中文 ★ 👍'), []);
});

test('every exam passes its good sample and fails its lazy one', () => {
  for (const x of loadExams()) {
    assert.ok(grade(x, x.good).every((r) => r.passed), x.name);
    assert.ok(!grade(x, x.lazy).every((r) => r.passed), x.name);
  }
});

for (const [tool, target] of Object.entries(TARGETS)) {
  test(`${tool}: installs everything in a project, again without changes, and leaves nothing behind`, () => {
    const dir = sandbox();
    const base = path.join(dir, target.project);
    let r = cli(dir, 'install', '--tool', tool); assert.equal(r.code, 0, r.out);
    const files = tree(base).filter((f) => f !== 'staffcraft.json');
    assert.equal(files.length, agents.length + (target.picker ? 2 : 0));
    r = cli(dir, 'install', '--tool', tool); assert.match(r.out, new RegExp(`Already current: ${files.length}`));
    r = cli(dir, 'uninstall', '--tool', tool); assert.equal(r.code, 0, r.out);
    assert.deepEqual(tree(base), []);
  });
}

test('read-only agents stay read-only in every format that can say so', () => {
  const a = agents.find((x) => x.name === 'security-reviewer'), b = agents.find((x) => x.name === 'backend-engineer');
  const out = (t, x) => TARGETS[t].file(x)[1];
  assert.match(out('codex', a), /^sandbox_mode = "read-only"$/m); assert.doesNotMatch(out('codex', b), /sandbox_mode/);
  assert.match(out('cursor', a), /^readonly: true$/m); assert.doesNotMatch(out('cursor', b), /readonly/);
  assert.match(out('opencode', a), /edit: deny\n {2}bash: deny/); assert.doesNotMatch(out('opencode', b), /deny/);
  assert.match(out('copilot', a), /^tools: \["read","search"\]$/m);
  assert.doesNotMatch(out('gemini', a), /run_shell_command|write_file|replace\n/); assert.match(out('gemini', b), /run_shell_command/);
});

test('skills may ask, because they run in the main conversation', () => {
  for (const a of agents) { const s = TARGETS.skills.file(a)[1]; assert.doesNotMatch(s, /You can't ask/); assert.match(s, /ask one short question/); }
});

test('chooses by team and agent, and explains a wrong name', () => {
  const dir = sandbox();
  cli(dir, 'install', '--team', 'quality', '--agent', 'copywriter');
  assert.equal(tree(path.join(dir, '.claude', 'agents')).length, agents.filter((a) => a.team === 'quality').length + 1);
  let r = cli(dir, 'uninstall', '--agent', 'copywriter'); assert.match(r.out, /Remove 1: copywriter\n/);
  assert.ok(fs.existsSync(path.join(dir, '.claude', 'agents', 'debugger.md')));
  r = cli(dir, 'install', '--agent', 'code-review'); assert.equal(r.code, 1); assert.match(r.out, /Did you mean .*code-reviewer/);
  for (const bad of [['--team', 'nope'], ['--tool', 'nope'], ['--tool', 'constructor'], ['quality'], ['--nope']]) assert.equal(cli(dir, 'install', ...bad).code, 1, bad.join(' '));
});

test('a dry run changes nothing', () => {
  const dir = sandbox();
  const r = cli(dir, 'install', '--dry-run'); assert.match(r.out, /Would add 54/);
  assert.deepEqual(fs.readdirSync(dir), []);
  cli(dir, 'install'); const before = tree(dir);
  cli(dir, 'uninstall', '--dry-run'); assert.deepEqual(tree(dir), before);
});

test("your own files and your edits are safe", () => {
  const dir = sandbox();
  const at = (n) => path.join(dir, '.claude', 'agents', n);
  fs.mkdirSync(at('.'), { recursive: true });
  fs.writeFileSync(at('debugger.md'), 'mine'); fs.writeFileSync(at('my-own.md'), 'also mine');
  let r = cli(dir, 'install'); assert.match(r.out, /debugger\.md was not made by staffcraft/);
  assert.equal(fs.readFileSync(at('debugger.md'), 'utf8'), 'mine');
  fs.appendFileSync(at('copywriter.md'), '\nMy extra rule.\n');
  r = cli(dir, 'install'); assert.match(r.out, /copywriter\.md was edited/);
  r = cli(dir, 'uninstall'); assert.match(r.out, /copywriter\.md was edited/);
  assert.deepEqual(tree(at('.')), ['copywriter.md', 'debugger.md', 'my-own.md']);
  r = cli(dir, 'install', '--force', '--agent', 'debugger'); assert.equal(r.code, 0, r.out);
  assert.equal(fs.readFileSync(at('debugger.md.bak'), 'utf8'), 'mine');
  assert.match(fs.readFileSync(at('debugger.md'), 'utf8'), /^---\nname: debugger/);
});

test('never writes or deletes through a link or outside its folders', { skip: process.platform === 'win32' }, () => {
  const dir = sandbox();
  const outside = path.join(dir, 'outside.md'); fs.writeFileSync(outside, 'precious');
  const base = path.join(dir, '.claude'); fs.mkdirSync(path.join(base, 'agents'), { recursive: true });
  fs.symlinkSync(outside, path.join(base, 'agents', 'debugger.md'));
  let r = cli(dir, 'install', '--force', '--agent', 'debugger'); assert.match(r.out, /is a link/);
  const sha = '2a52cf2b4f7f0e4c5c4a4f5c0d1f1f0d4a1c2b3d4e5f60718293a4b5c6d7e8f9';
  fs.writeFileSync(path.join(base, 'staffcraft.json'), JSON.stringify({ files: { '../outside.md': sha, 'agents/../../outside.md': sha, 'settings.json': sha } }));
  r = cli(dir, 'uninstall'); assert.equal(r.code, 0, r.out);
  assert.equal(fs.readFileSync(outside, 'utf8'), 'precious');
});

test('--global goes to the user folder of each tool', () => {
  const where = { claude: '.claude', cursor: '.cursor', codex: '.codex', gemini: '.gemini', opencode: '.config/opencode', copilot: '.copilot', skills: '.agents' };
  for (const [tool, folder] of Object.entries(where)) {
    const dir = sandbox();
    const r = cli(dir, 'install', '--global', '--tool', tool, '--agent', 'debugger'); assert.equal(r.code, 0, r.out);
    assert.equal(tree(path.join(dir, 'home', folder)).length, 2, tool);
    assert.ok(!fs.existsSync(path.join(dir, TARGETS[tool].project)));
  }
});

test('plugin files list what is on disk', () => {
  const market = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin', 'marketplace.json'), 'utf8'));
  for (const p of market.plugins) {
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, p.source, '.claude-plugin', 'plugin.json'), 'utf8'));
    assert.equal(manifest.name, p.name);
  }
  assert.throws(() => parse('no frontmatter'));
});

test('the package that npx downloads holds every agent and the picker', () => {
  const r = spawnSync('npm pack --dry-run --json --ignore-scripts', { cwd: ROOT, shell: true, encoding: 'utf8' });
  const inside = new Set(JSON.parse(r.stdout)[0].files.map((f) => f.path));
  for (const a of agents) assert.ok(inside.has(a.rel), a.rel);
  for (const f of ['bin/staffcraft.mjs', 'lib/agents.mjs', 'teams/staffcraft/skills/staffcraft/SKILL.md', 'teams/staffcraft/skills/staffcraft/playbooks.md']) assert.ok(inside.has(f), f);
  assert.ok(![...inside].some((f) => f.includes('/evals/')));
});
