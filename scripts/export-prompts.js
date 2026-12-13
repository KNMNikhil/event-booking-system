/**
 * `npm run export:prompts` copies every Claude Code transcript for this project into
 * prompts/claude-code/. Contents are copied as they are, except that the home directory and the
 * email addresses or names given as arguments are redacted, which the assessment allows. GitHub refuses
 * files over 100 MB, so a long log is cut into numbered parts at line ends: joined in order they
 * are the log again. Files are named by the day the session began, and listed in INDEX.md.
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

// When an entry was written, in India time, as 2026-12-12 16:05.
const indiaTime = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Kolkata',
  dateStyle: 'short',
  timeStyle: 'short',
});
const timesIn = (text) =>
  [...text.matchAll(/"timestamp":"(\d{4}-\d\d-\d\dT[\d:.]+Z)"/g)].map((match) => match[1]).sort();

const index = [];
let copied = 0;
for (const entry of readdirSync(source, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.jsonl')) continue;
  const file = join(entry.parentPath, entry.name);
  const text = redact(readFileSync(file, 'utf8').replaceAll(homedir(), '/Users/REDACTED'));

  const folder = dirname(join(target, relative(source, file)));
  const id = entry.name.slice(0, -'.jsonl'.length);
  const times = timesIn(text);
  const day = indiaTime.format(new Date(times[0])).slice(0, 10);
  const name = `${day}_session-${id.slice(0, 8)}`;
  mkdirSync(folder, { recursive: true });
  // An earlier export of the same log may have had other names or more parts.
  for (const old of readdirSync(folder)) {
    if (old.includes(id.slice(0, 8)) && old.endsWith('.jsonl')) rmSync(join(folder, old));
  }
  const parts = splitAtLineEnds(text);
  parts.forEach((part, at) => {
    const suffix = parts.length > 1 ? `.part-${String(at + 1).padStart(2, '0')}` : '';
    const written = timesIn(part);
    writeFileSync(join(folder, `${name}${suffix}.jsonl`), part);
    index.push({
      file: relative(target, join(folder, `${name}${suffix}.jsonl`)),
      from: indiaTime.format(new Date(written[0])),
      to: indiaTime.format(new Date(written.at(-1))),
    });
  });
  copied += 1;
}
index.sort((a, b) => a.from.localeCompare(b.from));
writeFileSync(
  join(target, 'INDEX.md'),
  [
    '# Sessions in order',
    '',
    "Times are India Standard Time. Each file is the tool's own log, oldest entry first.",
    '',
    '| Order | File | From | To |',
    '| --- | --- | --- | --- |',
    ...index.map(
      (row, at) => `| ${at + 1} | [${row.file}](${row.file}) | ${row.from} | ${row.to} |`,
    ),
    '',
  ].join('\n'),
);
console.log(`Copied ${copied} transcript file(s) to prompts/claude-code/.`);
