# AI chat history

Raw transcripts of every AI session used on this assessment, exactly as the tool saves them.
They are not summarised, edited or converted. Only credentials, personal information and local
file paths may be redacted, as the assessment allows.

- `claude-code/` holds the Claude Code session logs (`.jsonl`), listed oldest first in
  [claude-code/INDEX.md](claude-code/INDEX.md).
- A log too large for GitHub is cut into `.part-01`, `.part-02`, ... at line breaks. Nothing is
  changed: `cat <session>.part-*.jsonl` gives back the whole log.

`npm run export:prompts -- you@example.com` copies the Claude Code logs here, replacing the home
directory path and any email address or name passed to it.
