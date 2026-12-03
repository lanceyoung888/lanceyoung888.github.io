---
name: "model-check"
description: "Use right before starting any build (deck, doc, sheet, code, research report, form) to check whether the current model fits the task and prompt Lance to switch if not."
---

# Model check

Run this before the first tool call of a build. Claude cannot switch models; Lance switches in the model picker and resends.

## Steps

1. Identify the current model from the system prompt.
2. Match the ask to the routing table below. Judge by the hardest part of the task, not its length.
3. If the current model fits, say nothing about models and start the build.
4. If a different model fits better, stop before building and send one line, then wait:
   "This looks like a [Model] task ([short reason]). Switch and resend, or reply 'continue' to stay on [current model]."
5. Recommend switching down as well as up. A lighter model saves usage on simple tasks.

## Routing table

| Model | Use for |
|---|---|
| Haiku 5.5 | Quick edits, reformatting, short emails, lookups |
| Sonnet 5.5 | Most single-file builds: sponsor forms, sheets, standard decks |
| Opus 5.5 | Multi-source research, decks needing judgment, financial models, longer code |
| Fable 5.2 | Hard multi-step builds where a mistake is costly: full research reports, complex models or pipelines, anything that would otherwise need heavy QC |

## Rules

- Ask at most once per conversation. If Lance declines or says continue, do not raise it again in that chat.
- Skip the check for questions, quick answers, and follow-up edits to something already built.
- Close calls between adjacent tiers: stay on the current model and say nothing.
- Keep the prompt to one line. No emojis, no em dashes.