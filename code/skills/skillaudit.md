---
name: "skillaudit"
description: "Use when Lance runs /skillaudit or asks to audit, trim or rebuild his Claude instructions (Settings preferences, memory rules, skills, context files, hooks)."
---

# Skill audit

Audits every instruction Claude carries for Lance and cuts it to the rules Claude would fail without. Nothing is deleted, and nothing changes without his approval.

## 1. Inventory (read-only)

- Settings preferences (the preferences block in context).
- Memory: /preferences.md, each project's preferences file, and files that hold rules (email-voice, email-setup, scheduling, studying, wufr).
- His own skills: `source: plugin` entries in the skills manifest.json (in /mnt/skills/plugins/, or the synced skills folder this skill loaded from). Skip Anthropic's skills, downloaded public skills, and trace (his comms class needs it unchanged).
- Documents/Claude/ on his Mac: CLAUDE.md or rules files if any, each area's context.md, and the last audit in _archive/.
- Hooks and scheduled task prompts: list them, flag only conflicts.

Read each skill in full. Count rules and words with a script, not by eye.

## 2. Three questions per rule

1. Would Claude do this without being told?
2. Does it correct a weakness the current model no longer has?
3. Does it conflict with, duplicate, or lag behind another instruction?

Keep a rule only if Claude would get it wrong without it. Facts Claude can't guess (IDs, names, templates, tool quirks, his choices) are kept. For a conflict, quote both sides, say which is newer, and ask which wins.

## 3. Show before changing anything

- Before and after: rule count and word count.
- A table: rule, verdict (keep, shorten, merge, archive), one-line reason.
- Conflicts, as numbered decisions for him.
- The rebuilt minimal Settings text in a code block.

Then wait for his approval by number.

## 4. Apply what he approves

- Archive first: copy every original to Documents/Claude/_archive/instruction-audit-<YYYY-MM-DD>/ with AUDIT.md (verdicts) and a README on how to restore. Never delete permanently.
- Settings: give him the text to paste. Claude can't edit Settings.
- Memory: edit with the memory tools, and list removed lines verbatim in the archive.
- Skills: propose edits with propose_skills.
- Update the baseline line in improve-system (audit date and model).

## Rules

- From then on, add a rule back only after he corrects the same mistake twice.
- Never archive the FSAE Drive read-only rule or the writing-voice samples.
- Never suggest a rule that makes Claude less honest or less careful.