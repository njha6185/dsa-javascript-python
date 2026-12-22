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
      name: pretty(topic),
      questions: files.map((f) => ({ file: f, title: title(f), path: `${dir}/${topic}/${f}` })),
    });
    section += `\n<details>\n<summary><b>${pretty(topic)}</b> (${files.length})</summary>\n\n| # | Problem | Solution |\n|---|---------|----------|\n`;
    files.forEach((f, i) => {
      const link = encodeURI(`${dir}/${topic}/${f}`).replace(/'/g, '%27');
      section += `| ${i + 1} | ${title(f)} | [${f}](${link}) |\n`;
    });
    section += `\n</details>\n`;
  }
  total += langCount;
  summary.push(`| ${label} | ${langEntry.topics.length} | ${langCount} |`);
  out += `\n### ${label}\n${section}`;
}

const block = `${START}\n\n| Language | Topics | Solutions |\n|----------|--------|-----------|\n${summary.join('\n')}\n| **Total** | | **${total}** |\n${out}\n${END}`;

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
