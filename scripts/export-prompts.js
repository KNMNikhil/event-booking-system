/**
 * `npm run export:prompts` copies every Claude Code transcript for this project into
 * prompts/claude-code/. Contents are copied as they are, except that the home directory and the
 * email addresses or names given as arguments are redacted, which the assessment allows. GitHub refuses
 * files over 100 MB, so a long log is cut into numbered parts at line ends: joined in order they
 * are the log again.
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative } from 'node:path';

const project = process.cwd();
const source = join(homedir(), '.claude', 'projects', project.replace(/[^a-zA-Z0-9]/g, '-'));
const target = join(project, 'prompts', 'claude-code');
// Anything personal given on the command line, whatever its capitals.
const personal = process.argv.slice(2).map((term) => ({
  pattern: new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'),
  replacement: term.includes('@') ? 'REDACTED@example.com' : 'REDACTED',
}));
// Pictures are stored as long encoded runs, where a short name can turn up by chance.
const ENCODED = /([A-Za-z0-9+/=]{200,})/;

const redact = (text) =>
  text
    .split(ENCODED)
    .map((piece, index) =>
      index % 2
        ? piece
        : personal.reduce(
            (done, { pattern, replacement }) => done.replace(pattern, replacement),
            piece,
          ),
    )
    .join('');
const PART_BYTES = 40 * 1024 * 1024;

function splitAtLineEnds(text) {
  const parts = [''];
  let size = 0;
  for (const line of text.split(/(?<=\n)/)) {
    const bytes = Buffer.byteLength(line);
    if (size && size + bytes > PART_BYTES) {
      parts.push('');
      size = 0;
    }
    parts[parts.length - 1] += line;
    size += bytes;
  }
  return parts;
}

let copied = 0;
for (const entry of readdirSync(source, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.jsonl')) continue;
  const file = join(entry.parentPath, entry.name);
  const text = redact(readFileSync(file, 'utf8').replaceAll(homedir(), '/Users/REDACTED'));

  const destination = join(target, relative(source, file));
  const folder = dirname(destination);
  const name = entry.name.slice(0, -'.jsonl'.length);
  mkdirSync(folder, { recursive: true });
  // An earlier export of the same log may have had a different number of parts.
  for (const old of readdirSync(folder)) {
    if (old === entry.name || (old.startsWith(`${name}.part-`) && old.endsWith('.jsonl'))) {
      rmSync(join(folder, old));
    }
  }
  const parts = splitAtLineEnds(text);
  parts.forEach((part, index) => {
    const suffix = parts.length > 1 ? `.part-${String(index + 1).padStart(2, '0')}` : '';
    writeFileSync(join(folder, `${name}${suffix}.jsonl`), part);
  });
  copied += 1;
}
console.log(`Copied ${copied} transcript file(s) to prompts/claude-code/.`);
