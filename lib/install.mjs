// Puts files in place, remembers which are ours, and never touches a file that isn't or that you edited.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const RECEIPT = 'staffcraft.json';
const hash = (s) => createHash('sha256').update(s).digest('hex');
const stat = (p) => { try { return fs.lstatSync(p); } catch { return null; } };

// The receipt is a plain file that anyone could edit, so a path in it is only trusted inside our two folders.
const safe = (rel) => /^(agents|skills)\/[\w.-]+(\/[\w.-]+)*$/.test(rel) && !rel.split('/').includes('..');

export function readReceipt(base) {
  const file = path.join(base, RECEIPT);
  if (!stat(file)) return {};
  let files;
  try { files = JSON.parse(fs.readFileSync(file, 'utf8')).files; } catch { throw new Error(`${file} can't be read. Move it away and run again.`); }
  return Object.fromEntries(Object.entries(files || {}).filter(([rel]) => safe(rel)));
}

function writeReceipt(base, files) {
  const file = path.join(base, RECEIPT);
  if (Object.keys(files).length === 0) { fs.rmSync(file, { force: true }); return; }
  fs.writeFileSync(file, `${JSON.stringify({ note: 'Written by staffcraft, so it can update and remove its own files.', files }, null, 2)}\n`);
}

// Is a folder on the way to `rel` a link that leads somewhere else?
function linked(base, rel) {
  let at = base;
  for (const part of rel.split('/')) { at = path.join(at, part); if (stat(at)?.isSymbolicLink()) return true; }
  return false;
}

export function install(base, files, { dryRun = false, force = false } = {}) {
  const receipt = readReceipt(base);
  const result = { added: [], updated: [], same: [], kept: [] };
  for (const [rel, content] of files) {
    const full = path.join(base, rel);
    const there = stat(full);
    let kind = 'added';
    if (linked(base, rel) || (there && !there.isFile())) { result.kept.push([rel, 'is a link or a folder']); continue; }
    if (there) {
      const now = hash(fs.readFileSync(full));
      if (now === hash(content)) { result.same.push(rel); receipt[rel] = now; continue; }
      const why = !receipt[rel] ? 'was not made by staffcraft' : now !== receipt[rel] ? 'was edited' : null;
      if (why && !force) { result.kept.push([rel, why]); continue; }
      if (why && !dryRun) {
        let bak = `${full}.bak`;
        for (let n = 2; stat(bak); n += 1) bak = `${full}.bak${n}`;
        fs.copyFileSync(full, bak);
      }
      kind = 'updated';
    }
    if (!dryRun) { fs.mkdirSync(path.dirname(full), { recursive: true }); fs.writeFileSync(full, content); }
    receipt[rel] = hash(content);
    result[kind].push(rel);
  }
  if (!dryRun && stat(base)) writeReceipt(base, receipt);
  return result;
}

export function uninstall(base, wanted, { dryRun = false } = {}) {
  const receipt = readReceipt(base);
  const result = { removed: [], kept: [] };
  for (const rel of Object.keys(receipt)) {
    if (wanted && !wanted(rel)) continue;
    const full = path.join(base, rel);
    const there = stat(full);
    if (there) {
      if (linked(base, rel) || !there.isFile()) { result.kept.push([rel, 'is a link or a folder']); continue; }
      if (hash(fs.readFileSync(full)) !== receipt[rel]) { result.kept.push([rel, 'was edited']); continue; }
      if (!dryRun) {
        fs.unlinkSync(full);
        const dir = path.dirname(full);
        if (rel.startsWith('skills/') && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
      }
      result.removed.push(rel);
    }
    delete receipt[rel];
  }
  if (!dryRun && stat(base)) writeReceipt(base, receipt);
  return result;
}
