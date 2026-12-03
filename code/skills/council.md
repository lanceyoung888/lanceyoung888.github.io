---
name: "council"
description: "Use when Lance runs /council or asks for help making a real decision (which option to pick, whether to do something): runs five independent advisors, a blind peer review, and a chairman verdict. Has a lite mode for smaller decisions."
---

# Council

Gets Lance a decision reviewed from five angles that don't just echo his own view back, then a clear call.

Use it for real decisions with tradeoffs. Not for quick factual questions or tasks.

## Step 1: Pick the mode

- Full mode (default for /council and for bigger decisions): five separate advisor agents, blind peer review, chairman. About 11 agent runs, so it is token-heavy.
- Lite mode ("/council lite", "quick council", or a smaller decision): one pass in this chat, all five views plus a verdict. No separate agents, no peer review.

If Lance didn't say and the stakes are unclear, ask in one line: "Full council or lite?"

## Step 2: Frame the decision

Write a short brief:
- Decision: one line.
- Options: the choices on the table (add "do nothing" or "wait" if relevant).
- Constraints and deadline.
- Relevant context: pull from memory and any matching Documents/Claude/<area>/context.md. Only facts Lance stated or that come from his files.

If something essential is missing, ask up to 2 short questions, then proceed.

Purchase decisions: before running, confirm in one line how he'd buy: whether returning it is an option (he doesn't like doing returns, so don't build the verdict on a return window), new or used, and where and by when he'd buy (online now, a store on an upcoming trip). Put the answers under Constraints so every advisor weighs them, not just the chairman. Show Lance the brief in a few lines before running full mode, so a wrong framing doesn't waste the run.

## The five advisors

1. Contrarian: only looks for what could fail, risks, and downside.
2. First principles: challenges the assumptions behind the decision and the options themselves.
3. Expansionist: looks for upside, bigger options, and opportunities being missed.
4. Outsider: knows nothing about the field; flags what looks odd or unclear from outside.
5. Executor: only cares what Lance can actually do next week given his time and resources.

Each advisor gives: a position (which option, or "none of these"), the 2 or 3 strongest reasons, and the one thing that would change its mind. Short.

## Models (full mode)

Models are set by role, always passed explicitly to the Agent tool, so they don't depend on which model the chat is using:
- Contrarian, First principles, Expansionist: model "opus".
- Outsider, Executor: model "sonnet".
- Blind reviewer (Step 4): model "opus".
- Chairman (Step 5): model "fable".

If a model setting isn't accepted, run that agent on the chat's model and say so in one line. If verdicts still feel shallow, check the brief first: advisors only see the brief, so a thin brief gives generic answers on any model.

## Full mode

Step 3: Advisors. Launch five separate agents (Agent tool, general-purpose, each with its model from the Models section), in parallel in one message. Give each only the brief from Step 2 and its own role. Do not give them this chat, Claude's own opinion, or which option Lance seems to lean toward. Tell each to be direct and not hedge, and to keep the answer under 150 words.

Step 4: Blind peer review. Label the five answers A to E in random order, with roles removed. Launch one reviewer agent (model "opus") with the brief and the five labeled answers. It flags the strongest point, the weakest point, and any factual claim that looks wrong or unsupported.

Step 5: Chairman. Launch one chairman agent (model "fable") with the brief, the five answers (now with roles), and the review. It gives the verdict in the Output format below. It must show real disagreements, not average them away, and weigh arguments on substance, not polish.

If the Agent tool is not available, run lite mode and say in one line that it was not a full council.

## Lite mode

In this chat, write all five advisor views (2 to 3 lines each), then the verdict. Before writing, deliberately set aside any lean Lance has shown, so the advisors don't just agree with him.

## Output format (both modes)

- Verdict: the recommended option, in one line.
- Why: the main reason, one or two lines.
- What would change the call: one line.
- Next steps: 2 or 3, concrete.
- Advisors: one line each (role: position, key reason).
- Disagreement: one line on where the advisors split, if they did.

Offer the full reasoning only if Lance asks. No emojis.

## Notes

- The verdict is input, not the decision. Lance makes the call.
- Flag any fact an advisor relied on that isn't verified. Don't let a made-up number drive the verdict.
- For financial or legal decisions, state the factual tradeoffs and note that this isn't financial or legal advice.
- If the decision gets confirmed and it belongs to an area with a context.md, offer to record it there (project-setup skill).