#!/usr/bin/env node
// Checks an answer you already have against an exam, with no model involved:
//   node scripts/grade.mjs data-analyst answer.md     (or pipe the answer in)
import fs from 'node:fs';
import { grade, loadExams } from '../lib/exams.mjs';

const [name, file] = process.argv.slice(2);
const exam = loadExams().find((e) => e.name === name);
if (!exam) { console.error(`Exams: ${loadExams().map((e) => e.name).join(', ')}`); process.exit(2); }
const results = grade(exam, fs.readFileSync(file || 0, 'utf8'));
for (const r of results) console.log(`${r.passed ? 'pass' : 'FAIL'}  ${r.name}`);
console.log(`${results.filter((r) => r.passed).length} of ${results.length}`);
process.exitCode = results.every((r) => r.passed) ? 0 : 1;
