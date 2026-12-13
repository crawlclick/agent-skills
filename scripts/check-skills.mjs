#!/usr/bin/env node
/**
 * Lint the skills. Zero dependencies (Node 22+).
 *
 *   node scripts/check-skills.mjs
 *       every skills/<name>/SKILL.md has frontmatter with `name` (= folder, lower-case-hyphen,
 *       ≤ 64 chars) and `description` (≤ 1024 chars), and a body.
 *
 *   DOCS_DIR=../docs-crawlclick-com node scripts/check-skills.mjs
 *       also checks that every https://docs.crawlclick.com/<path> link in the repo's Markdown maps
 *       to a page in that docs checkout (src/pages/<path>.mdx|.astro, <path>/index.*, or a
 *       generated route such as crawlers.json, llms.txt, crawlers/<id>/).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const errors = [];

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return null;
  const fields = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([a-z_-]+):\s*(.*)$/);
    if (kv) fields[kv[1]] = kv[2].replace(/^["']|["']$/g, '');
  }
  return { fields, body: m[2] };
}

const skillsDir = join(ROOT, 'skills');
const skills = readdirSync(skillsDir).filter((d) => statSync(join(skillsDir, d)).isDirectory());
if (skills.length === 0) errors.push('no skills found');
for (const dir of skills) {
  const file = join(skillsDir, dir, 'SKILL.md');
  if (!existsSync(file)) { errors.push(`${dir}: missing SKILL.md`); continue; }
  const fm = frontmatter(readFileSync(file, 'utf8'));
  if (!fm) { errors.push(`${dir}: no YAML frontmatter`); continue; }
  const { name, description } = fm.fields;
  if (name !== dir) errors.push(`${dir}: name "${name}" must equal the folder name`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name ?? '') || name.length > 64) errors.push(`${dir}: invalid name`);
  if (!description) errors.push(`${dir}: missing description`);
  else if (description.length > 1024) errors.push(`${dir}: description over 1024 characters`);
  if (fm.body.trim().length < 100) errors.push(`${dir}: body is empty`);
}

function markdownFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith('.') || e.name === 'node_modules') return [];
    const p = join(dir, e.name);
    return e.isDirectory() ? markdownFiles(p) : e.name.endsWith('.md') ? [p] : [];
  });
}

const DOCS_DIR = process.env.DOCS_DIR;
let linksChecked = 0;
if (DOCS_DIR) {
  const pages = join(DOCS_DIR, 'src', 'pages');
  if (!existsSync(pages)) { console.error(`no docs pages at ${pages}`); process.exit(2); }
  const crawlers = JSON.parse(readFileSync(join(DOCS_DIR, 'src', 'data', 'crawlers.json'), 'utf8'));
  const crawlerIds = new Set(crawlers.agents.map((a) => a.id));
  const exists = (path) => {
    const clean = path.replace(/[#?].*$/, '').replace(/^\/+|\/+$/g, '');
    if (clean === '') return existsSync(join(pages, 'index.mdx')) || existsSync(join(pages, 'index.astro'));
    // Generated routes: src/pages/<file>.ts produces /<file>.
    if (existsSync(join(pages, `${clean}.ts`))) return true;
    const crawler = clean.match(/^crawlers\/([^/]+)$/);
    if (crawler) return crawlerIds.has(crawler[1]);
    return ['.mdx', '.md', '.astro'].some(
      (ext) => existsSync(join(pages, clean + ext)) || existsSync(join(pages, clean, 'index' + ext)),
    );
  };
  for (const file of markdownFiles(ROOT)) {
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/https:\/\/docs\.crawlclick\.com(\/[^\s)>`"'\]]*)?/g)) {
      linksChecked++;
      if (!exists(m[1] ?? '/')) errors.push(`${relative(ROOT, file)}: ${m[0]} has no page in ${DOCS_DIR}`);
    }
  }
}

if (errors.length) {
  for (const e of errors) console.error(`✖ ${e}`);
  process.exit(1);
}
console.log(`✔ ${skills.length} skills${DOCS_DIR ? `, ${linksChecked} docs links resolved` : ''}`);
