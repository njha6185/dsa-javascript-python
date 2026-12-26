#!/usr/bin/env node
// Regenerates the question index and stats inside README.md.
// Usage: node scripts/update-readme.js
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const LANGS = { Javascript: 'JavaScript', Python: 'Python' };
const START = '<!-- INDEX:START -->';
const END = '<!-- INDEX:END -->';

const num = (f) => parseInt(f, 10) || 0;
// Display titles (typos fixed, official LeetCode titles) and LeetCode difficulty: scripts/display-names.json
const NAMES = JSON.parse(fs.readFileSync(path.join(__dirname, 'display-names.json'), 'utf8'));
const missing = [];
const meta = (p, file) => { const m = NAMES.questions[p]; if (!m) missing.push(p); return m || { title: title(file) }; };
const topicName = (t) => { const n = NAMES.topics[t]; return n ? `${num(t)}. ${n}` : pretty(t); };
// "1_Warm_Up" -> "1. Warm Up"
const pretty = (s) => s.replace(/^(\d+)_/, '$1. ').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
// "4_linkedListCycle-HashTable.js" -> "Linked List Cycle (Hash Table)"
const title = (file) => {
  const base = file.replace(/\.(js|py)$/, '').replace(/^\d+_/, '');
  const [name, ...variant] = base.split('-');
  const words = (s) =>
    s.replace(/_/g, ' ')
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^./, (c) => c.toUpperCase());
  return variant.length ? `${words(name)} (${words(variant.join(' '))})` : words(name);
};

// "// Complexity: Time O(n) | Space O(1) | note" (or "# Complexity: ..." in Python) -> { time, space, note }
const complexity = (file) => {
  const m = fs.readFileSync(file, 'utf8').match(/^\s*(?:\/\/|#)\s*Complexity:\s*(.+)$/m);
  if (!m) return null;
  const [t, sp, ...note] = m[1].split('|').map((x) => x.trim());
  return { time: t.replace(/^Time\s*/i, ''), space: (sp || '').replace(/^Space\s*/i, ''), note: note.join(' | ') };
};

let out = '';
let total = 0;
const summary = [];
const manifest = { generated: new Date().toISOString().slice(0, 10), languages: [] };

for (const [dir, label] of Object.entries(LANGS)) {
  const langPath = path.join(ROOT, dir);
  if (!fs.existsSync(langPath)) continue;
  const topics = fs.readdirSync(langPath).filter((t) => fs.statSync(path.join(langPath, t)).isDirectory()).sort((a, b) => num(a) - num(b) || a.localeCompare(b));
  let langCount = 0;
  let section = '';
  const langEntry = { dir, label, topics: [] };
  manifest.languages.push(langEntry);
  for (const topic of topics) {
    const files = fs.readdirSync(path.join(langPath, topic))
      .filter((f) => !f.startsWith('.'))
      .sort((a, b) => num(a) - num(b) || a.localeCompare(b));
    if (!files.length) continue;
    langCount += files.length;
    langEntry.topics.push({
      dir: topic,
      name: topicName(topic),
      questions: files.map((f) => {
        const c = complexity(path.join(langPath, topic, f));
        const p = `${dir}/${topic}/${f}`, m = meta(p, f);
        return { file: f, title: m.title, path: p, ...(m.difficulty ? { difficulty: m.difficulty } : {}), ...(m.lc ? { lc: m.lc } : {}), ...(c ? { time: c.time, space: c.space, cnote: c.note } : {}) };
      }),
    });
    section += `\n<details>\n<summary><b>${topicName(topic)}</b> (${files.length})</summary>\n\n| # | Problem | Difficulty | Time | Space | Solution |\n|---|---------|------------|------|-------|----------|\n`;
    files.forEach((f, i) => {
      const link = encodeURI(`${dir}/${topic}/${f}`).replace(/'/g, '%27');
      const c = complexity(path.join(langPath, topic, f));
      const cell = (x) => (x ? x.replace(/\|/g, '\\|') : '');
      const m = NAMES.questions[`${dir}/${topic}/${f}`] || { title: title(f) };
      const name = m.lc ? `[${m.title}](https://leetcode.com/problems/${m.lc}/)` : m.title;
      section += `| ${i + 1} | ${name} | ${m.difficulty || ''} | ${cell(c && c.time)} | ${cell(c && c.space)} | [${f}](${link}) |\n`;
    });
    section += `\n</details>\n`;
  }
  total += langCount;
  summary.push(`| ${label} | ${langEntry.topics.length} | ${langCount} |`);
  out += `\n### ${label}\n${section}`;
}

const block = `${START}\n\n| Language | Topics | Solutions |\n|----------|--------|-----------|\n${summary.join('\n')}\n| **Total** | | **${total}** |\n${out}\n${END}`;

if (missing.length) console.warn(`No display name in scripts/display-names.json for:\n  ${missing.join('\n  ')}\n(using a title made from the file name)`);
// --strict (used by the pre-commit hook): fail on missing names or a LeetCode slug without a difficulty
if (process.argv.includes('--strict')) {
  const noDiff = Object.entries(NAMES.questions).filter(([, m]) => m.lc && !m.difficulty).map(([p]) => p);
  if (noDiff.length) console.error(`LeetCode slug but no difficulty in scripts/display-names.json for:\n  ${noDiff.join('\n  ')}`);
  if (missing.length || noDiff.length) process.exit(1);
}
const readmePath = path.join(ROOT, 'README.md');
const readme = fs.readFileSync(readmePath, 'utf8');
const re = new RegExp(`${START}[\\s\\S]*${END}`);
if (!re.test(readme)) throw new Error('Index markers not found in README.md');
fs.writeFileSync(readmePath, readme.replace(re, block));
const docsDir = path.join(ROOT, 'docs');
fs.mkdirSync(docsDir, { recursive: true });
manifest.total = total;
fs.writeFileSync(path.join(docsDir, 'questions.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`README index and docs/questions.json updated: ${total} solutions.`);
