#!/usr/bin/env node

import fs from "fs";
import path from "path";

const roots = process.argv.slice(2);
if (roots.length === 0) {
  roots.push(process.cwd());
}

const SKIP_DIRS = new Set([
  ".git",
  "node_modules",
  ".next",
  "dist",
  "build",
  "__pycache__",
]);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  const stat = fs.statSync(dir);
  if (stat.isFile()) {
    if (path.basename(dir) === "SKILL.md") out.push(dir);
    return out;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && SKIP_DIRS.has(entry.name)) continue;
    const next = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(next, out);
    else if (entry.isFile() && entry.name === "SKILL.md") out.push(next);
  }
  return out;
}

function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const pair = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!pair) continue;
    let value = pair[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[pair[1]] = value;
  }
  return data;
}

function analyze(file) {
  const text = fs.readFileSync(file, "utf8");
  const fm = parseFrontmatter(text);
  const issues = [];
  const warnings = [];
  if (!fm) {
    issues.push("missing frontmatter");
    return { file, name: "(unknown)", description: "", issues, warnings };
  }
  const name = fm.name || "(missing name)";
  const description = fm.description || "";

  if (!fm.name) issues.push("missing name");
  if (!description) issues.push("missing description");

  if (description) {
    if (description.length < 120) warnings.push("description may be too short");
    if (description.length > 900) warnings.push("description may be too long");
    if (!/\b(MUST|Always|Use this skill|Invoke this skill|whenever|when)\b|必须|务必|一定/.test(description)) {
      warnings.push("description lacks strong trigger language");
    }
    if (!/["“][^"”]{2,}["”]|such as|for example|例如|比如/.test(description)) {
      warnings.push("description lacks concrete trigger examples");
    }
    if (!/trigger|use this skill|invoke|激活|触发|使用/.test(description)) {
      warnings.push("description does not explicitly discuss triggering/use");
    }
    const firstChunk = description.slice(0, 320);
    if (!/["“][^"”]{2,}["”]|例如|比如|such as/.test(firstChunk)) {
      warnings.push("first 320 chars lack concrete examples");
    }
  }

  const bodyHasTrigger = /##\s*Trigger|触发条件|When to Use/i.test(text);
  const descMentionsTrigger = /trigger|触发|when|whenever|use this skill|invoke/i.test(description);
  if (bodyHasTrigger && !descMentionsTrigger) {
    warnings.push("body has trigger section but description does not expose it");
  }

  return { file, name, description, issues, warnings };
}

const skillFiles = roots.flatMap((root) => walk(path.resolve(root)));
if (skillFiles.length === 0) {
  console.error("No SKILL.md files found.");
  process.exit(2);
}

const results = skillFiles.map(analyze);
for (const result of results) {
  const status = result.issues.length ? "FAIL" : result.warnings.length ? "WARN" : "PASS";
  console.log(`${status}\t${result.name}\t${result.file}`);
  for (const issue of result.issues) console.log(`  FAIL: ${issue}`);
  for (const warning of result.warnings) console.log(`  WARN: ${warning}`);
}

const failCount = results.filter((r) => r.issues.length).length;
const warnCount = results.filter((r) => r.warnings.length).length;
console.log(`SUMMARY\tfiles=${results.length}\tfails=${failCount}\twarns=${warnCount}`);
process.exit(failCount ? 1 : 0);
