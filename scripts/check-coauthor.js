/**
 * commit-msg hook: the assessment's AI usage policy requires a co-author trailer
 * on every AI-assisted commit, so a commit without one is rejected.
 */
import { readFileSync } from 'node:fs';

const message = readFileSync(process.argv[2], 'utf8');

if (!/^Co-authored-by: .+ <.+@.+>$/m.test(message)) {
  console.error('Commit rejected: missing "Co-authored-by: Name <email>" trailer.');
  console.error('See the AI Usage Policy section in README.md.');
  process.exit(1);
}
