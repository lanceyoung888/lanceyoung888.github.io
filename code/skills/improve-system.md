---
name: "improve-system"
description: "Use when Lance runs /improve-system or asks what to improve in his Claude setup: reviews recent chats and runs skillaudit in one pass (or, inside a project, reviews that project's chats only), then gives a numbered list of concrete fixes for his approval."
---

# Improve system

Weekly tune-up of Lance's Claude setup. Reviews his recent chats for repeat corrections, repeat tasks and missing context, runs the skillaudit instruction audit in the same pass, and ends with one numbered list of fixes Claude would make. Nothing is applied without his approval.

This is a heavy run (the audit reads every one of his skills in full). The weekly check-in asks before starting; run it when he says yes or runs /improve-system.

## Two modes

Past-chat search only reaches chats in the current scope: outside a project it sees only non-project chats, inside a project only that project's chats. The session's past-chats instructions say which scope you're in. Skills, Settings and memory (including project memory files) are account-wide, so the audit only needs to run once.

- **Full mode** (default, outside any project): Steps 1 to 5 as written. Reviews non-project chats and runs the audit. In the summary line, add that project chats weren't reviewed and project mode covers them.
- **Project mode** (run inside a project, or "/improve-system project"): reviews that project's chats only. Run Steps 1 to 3, skip Step 3b, then Steps 4 and 5 with these changes:
  - Read that project's memory files along with the account-level listing, so you don't suggest what's already filed. The full run may already have filed an account-wide fix.
  - No audit, no baseline update, no audit dates. Archive only a rule a fix removes.
  - Where fixes go: facts and rules that only matter in this project go to its memory files. Fixes that apply everywhere (a skill edit, an account preference) are written as in full mode and marked "(account-wide)".
  - Output: same format. The summary line names the project and drops the audit counts. Decisions cover only conflicts between this project's memory and account-level instructions.
  - Mention another project only if this project's chats point to work there. Don't guess.

## Step 1: Set the window

- Default: the last 7 days. If Lance names a different window ("last 2 weeks"), use that.
- Use recent_chats with `after` set to the start of the window. Paginate with `before` if needed, up to about 5 calls.

## Step 2: Gather

- Skip one-off questions and chats with no real work in them.
- For chats with real work, use conversation_search with within_conversation_id and read_conversation at the hit, rather than reading whole chats. Look for spots where Lance corrected Claude, restated a preference, or did a task Claude has seen before.
- Read the memory listing, the preferences block, and the list of available skills so you don't suggest things that already exist.

## Step 3: Find patterns

Look for three things. A finding needs at least 2 separate chats behind it. Never suggest anything from a single occurrence.

1. Repeat corrections: Lance corrected the same thing in 2 or more chats (format, voice, a fact, a habit).
2. Repeat tasks: the same kind of work done 2 or more times in a similar way (an email type, a slide format, a tracker update). These are skill candidates, or edits to an existing skill.
3. Missing context: facts Claude had to ask for, or got wrong, that should be on file.

Attribute carefully. A correction or preference counts only if Lance said it, not if Claude suggested it.

Where the fix goes: if a correction happened while a skill was running (study-guide, sponsor-form, slide design, and so on), suggest an edit to that skill, not a general preference line. Fix the instructions for that job so every later run gets it right.

Also check the scheduled task prompts against what Lance decided in these chats (a group size, a rule, an address). A prompt still on the old decision is a fix.

## Step 3b: Instruction audit

Load the skillaudit skill with the Skill tool and run its Steps 1 and 2 (inventory, then the three questions per rule) as written. These findings come from the files, not from chats, so the 2-chat rule doesn't apply. Don't show its full per-rule table; its results feed the output below.

- Read the last audit in Documents/Claude/_archive/ first. Don't re-raise anything Lance already decided there or in a later chat.
- Items from the last audit he never answered, and that still stand: carry them into the output, marked "(open since <date>)".
- Conflicts to look for: contradictions (two instructions that can't both be followed), drift (a skill restating a preference in an outdated form), and misplaced rules (a Settings line that only matters for one skill: move it into that skill).
- Compare the model running this with the baseline below. If they differ, say so in the summary line; the audit's question 2 covers what to do about it.
- If his Mac or Documents/Claude can't be reached, audit what's available (Settings, memory, skills, scheduled tasks) and say in one line what was skipped.

Baseline: last instruction audit on 2026-11-18, run on claude-fable-5-2 (Fable 5.2). Update this line after each run that applies audit changes.

## Step 4: Output

Three parts, short. No emojis, no em dashes.

1. **Summary:** one line with the window, chats reviewed, and the audit's before and after rule and word counts.
2. **Decisions:** conflicts where Lance has to pick a side. Quote both sides briefly, name where each lives, and say which is newer. If one side is clearly superseded, say which you'd pick. At most 3, numbered.
3. **Fixes I'll make:** the actionable list, numbered on from the decisions and grouped under Memory, Skills, Settings, Scheduled tasks and Archive (skip empty groups). Each line says exactly what changes and where, then the evidence in brackets. Example: "council skill: before a purchase decision, ask whether returns are OK, new or used, and where he'd buy. (speakers and lens chats, Nov 26)". For Settings, the line is the exact text to paste. A fix that depends on a decision says so: "(after 2)". If Claude can't name the concrete change, it isn't a fix yet: leave it out.

Caps: up to 8 fixes from chats. Audit fixes beyond that only if they would change Claude's output; harmless rules to archive go on one line ("Archive 5 rules: ..."). If there are more, keep the ones that came up most often or would cause the most wrong output.

If nothing clears the bar, say so in one line. Don't pad the list.

End with: "Tell me which numbers to apply, or all."

## Step 5: Apply (only what Lance approves, by number)

- Archive first, as skillaudit's Step 4 says, before changing or removing any rule.
- Memory updates: write them with the memory tools.
- New skills or skill edits: draft them and show them with propose_skills so Lance can review and save. For an edit to one of his own skills, read the current SKILL.md first and send only the changes as edits.
- Preference changes: give Lance the exact line to paste into Settings. Claude can't edit his preferences directly.
- Scheduled tasks: update the prompt only for changes he approved by number.
- Conflicts: apply the side Lance picks, wherever the losing side lives (skill edit, memory edit, or a Settings line to paste).
- When any audit change is applied, update the baseline line above and the audit dates in /preferences.md as part of the same approval.
- Finish with a short done list: what changed, what's waiting on a card for him to save, and anything he still has to do himself (a Settings paste).

## Unattended runs

If this runs as a scheduled task with no one present:
- Do Steps 1 to 4 only. Apply nothing.
- Send the output with SendUserMessage so Lance sees it when he opens the session.
- Lance approves items later by replying in that session.

## Guardrails

- Never apply a change without Lance's approval.
- Never suggest preferences that would make Claude less honest or less careful: no "always agree," no "stop flagging errors," no skipping verification.
- The rules skillaudit protects stay (FSAE Drive read-only rule, writing-voice samples).
- Leave out anything sensitive that appears in the chats, such as health, money, or other people's private details. Don't quote it in the output.
- No emojis.