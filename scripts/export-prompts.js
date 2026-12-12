/**
 * `npm run export:prompts` copies every Claude Code transcript for this project into
 * prompts/claude-code/. Contents are copied as they are, except that the home directory and the
 * email addresses given as arguments are replaced, which the assessment allows.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative } from 'node:path';

const project = process.cwd();
const source = join(homedir(), '.claude', 'projects', project.replace(/[^a-zA-Z0-9]/g, '-'));
const target = join(project, 'prompts', 'claude-code');
const emails = process.argv.slice(2);

let copied = 0;
for (const entry of readdirSync(source, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.jsonl')) continue;
  const file = join(entry.parentPath, entry.name);
  let text = readFileSync(file, 'utf8').replaceAll(homedir(), '/Users/REDACTED');
  for (const email of emails) text = text.replaceAll(email, 'REDACTED@example.com');

  const destination = join(target, relative(source, file));
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, text);
  copied += 1;
}
console.log(`Copied ${copied} transcript file(s) to prompts/claude-code/.`);
