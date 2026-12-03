---
name: "qc"
description: "Use when Lance runs /qc quick, /qc standard or /qc high, or asks to QC or check non-class work (sheets, decks, sponsor forms, research, applications, emails) before it is used or sent. Comms class work uses trace instead."
---

# QC

A quality check for Lance's work outside his comms class: sheets and models, decks, sponsor forms, research, applications and emails. It finds the specific places a human needs to look before the work is used or sent. It does not certify the work is correct. The reviewer is an AI with the same failure modes it is checking for, so treat findings as a sharp first pass, and say "I cannot confirm this, check X" rather than assuming a claim is fine.

For his Generative AI for Communicators class, use the trace skill, unchanged. Do not mix the two.

## Step 1: Pick the depth

Lance sets it with the command:

| Command | Use for | Reviewer |
|---|---|---|
| /qc quick | Internal, low stakes, easy to undo | This chat, no separate agent |
| /qc standard | Leaves his team or informs a decision | Fresh agent, model "opus" |
| /qc high | External with his name on it: sponsor forms, client deliverables, applications, money, anything hard to undo | Fresh agent, model "fable" |

If he runs plain /qc or just asks for a check, infer the depth from audience and stakes. Either way, open the review with one line: "Depth: [quick/standard/high], reviewer: [this chat/Opus/Fable]." He can override.

## Step 2: Get the context

Confirm four things. If they are clear from the conversation, restate them in one line and proceed. If essentials are missing, ask up to two short questions, or state best-guess assumptions clearly labeled so he can correct them.

1. The work itself (text, or the file path for a sheet, deck or doc).
2. The original ask or problem it was meant to solve.
3. The audience and channel: who sees it, where, how on-the-record.
4. The stakes, and any sources or data the work relies on.

## Step 3: Run the review

### Quick
Review in this chat. Scan the five dimensions and the matching work-type checklist, report only real issues, and keep it to a few lines.

### Standard and High: fresh-eyes agent
The chat that made the work is a weak judge of it, because it reads its own intent into the text. So hand the review to a separate agent.

- Use the Agent tool (general-purpose). Pass model "opus" for standard, "fable" for high.
- Standard: if the work was pasted in from elsewhere (not made in this chat), this chat is already a fresh reader, so review here instead of spawning an agent.
- High: always use the Fable agent, even for pasted work, since the point is also the stronger reviewer.
- Give the agent only: the final work (or its file path), the original ask, the audience and channel, the stakes, the sources it relies on, the five dimensions, the matching work-type checklist, and the output format below. Do not give it drafting history, earlier drafts, or Claude's reasoning about the work.
- Tell it to review strictly, compute rather than eyeball any number, render and look at any deck rather than reading its text, and report in the output format.
- If the model setting is not accepted (for example Fable is unavailable), fall back to Opus, and if no agent is available, review here. Say which in one line.
- Relay the agent's review without softening or dropping findings, then add one line on anything you disagree with and why.

## The five dimensions

For each: name specific issues, point to the exact text, cell, or slide and element, say why it matters for this audience, and rate severity as Blocker, Should-fix or Minor. "Check the numbers" is weak. "C14 sums C2:C12 and skips C13, so the total is low by $2,400" is useful.

- **Accuracy.** Every fact, figure, name, date, quote and citation. Verify only with a reliable method and say how; otherwise list it under Verify before trusting with what to check and where. Be most skeptical of precise numbers, convenient claims, and anything that may be out of date.
- **Relevance.** Does it answer the real problem from Step 2, not a near neighbor? Note what it quietly skipped.
- **Completeness.** What would an expert in this area expect to see that is missing: caveats, counterpoints, edge cases, required context.
- **Fit.** Right tone, format and level of detail for this reader and channel, and consistent with Lance's own style rules (no em dashes, no hype, direct and concise).
- **Risk.** Privacy and confidential data, commitments made on his behalf, anything hard to undo, and whether a person owns the decision to use it.

## Work-type checklists

Use the one that matches. Beyond what Lance asks for directly, add an item to a list only after the same mistake has been corrected twice.

### Sheets and models
- Recompute key totals and outputs in code (openpyxl or pandas). Never eyeball.
- Read the formulas, not just the values: ranges that skip rows or columns, wrong absolute or relative references, hardcoded numbers where a formula belongs.
- Units, signs and time periods consistent across the sheet.
- Every input traces to a stated source.
- Formatting rules: header frozen, filters on, section header rows, only the relevant cell softly highlighted.

### Decks
Render every slide to an image and look at it before judging layout (for a .pptx, convert to PDF with LibreOffice, then to images; for a Slides artifact, Canva or Google Slides, export or screenshot each slide). Never judge spacing or format from the text or XML alone. Report each finding by slide number and element.

Content:
- Every number on a slide matches its source or model.
- Data only, no insight boxes unless he asked for them; plain tables; few words.
- Full sources on an appendix slide; main slides carry a short note labeling sources by type.

Spacing and layout:
- Margins and gutters consistent on every slide; nothing crowding the slide edge.
- Even spacing between elements; lots of whitespace, no cramped clusters.
- Elements aligned to a shared grid; titles, nav bar, logos and page numbers in the same position on every slide.
- No text cut off, overflowing its box, or overlapping another element; no single orphaned word on a line.

Format:
- Same font and size for the same role (titles, body, labels, footnotes) across slides; body text readable at presentation size.
- If adding to an existing deck, only its existing colors, fonts and elements.
- Consistent capitalization, punctuation, number formats, decimals and units.
- Tables: columns aligned, numbers right-aligned, consistent decimals. Charts: axis labels and units present, same chart style throughout.

### Sponsor forms
- Company name, contact names and titles spelled correctly throughout.
- Every claim about the company is verified and current.
- Ask amount, tiers and benefits consistent across the form.

### Research reports
- Each claim matches what its source actually says; nothing overstated.
- Correlation is not stated as cause.
- Claude's own inferences are marked as inferences.

### Applications
- Company name and role correct everywhere; no leftovers from another application.
- Within length limits; every requested item answered.

### Emails
- Matches his email voice (read the email-voice memory) and the right register for the recipient.
- Recipients, names, dates and attachments referenced are correct.

### Scheduling (any draft that offers or accepts times)
- List all his Google calendars first (list_calendars) and read every one for the window: not just the primary one. Checking only primary gives a false all-clear.
- No offered slot overlaps an event, and each has 30 minutes clear before and after. Flag any that don't.
- Times are in the contact's time zone, with the conversion from CT correct for that date (PST vs PDT).
- His WashU Outlook calendar can't be read; list it under Verify before trusting.

## Output format

Lead with the verdict so the answer is in the first lines.

- Depth and reviewer, one line.
- **Verdict:** SHIP (no blockers), REVISE (fixable issues) or DO NOT USE (a blocker makes it unsafe as-is).
- **Why:** one line.
- **Findings:** the five dimensions plus the work-type checklist, each with issues or "clear", severity, and the quoted text, cell, or slide and element.
- **Must-fix before use:** blockers and should-fixes as a short action list.
- **Verify before trusting:** items a human must confirm, each with what to check and where.

Quick reviews: verdict, why, and must-fix only. Match length to stakes. No emojis, no em dashes.