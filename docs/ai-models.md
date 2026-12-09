# Model choice per AI module

Every AI module calls one model, `CLAUDE_MODEL` in `src/lib/config.ts` (today `claude-sonnet-5-5`). Each line below says
why that's the right model for the module, and when a cheaper model (`claude-haiku-5-5`, about 20× cheaper per token in
`MODEL_PRICES`) would be tried. None of these has been measured on Haiku yet. A switch is a prompt-level change, so it
goes through the Matcher eval gate like any other.

- **Matcher**
  - Why Sonnet today: It makes the call the product depends on: same need or a new Problem. A Wrong merge hides a
    Customer's need inside another Problem, and the boundary lines are subtle. It also has to treat tagged Customer text
    as data under injection attempts.
  - When Haiku would be tried: When the eval set (golden, boundary, adversarial and Failure cases, plus the replay) is
    big enough to show a difference. Run the full eval on Haiku: switch only if every `must` case passes and the replay
    gate holds.
- **Evaluator**
  - Why Sonnet today: It scores Impact, Strategic fit, Effort and Risk from Evidence and the Product Strategy, with
    reasons a PM checks against the Evidence. That needs judgement and resistance to injection in the Evidence. It runs
    per Problem, not per Request, so volume stays low.
  - When Haiku would be tried: When Evaluator volume makes it a visible share of the daily AI budget. It would need
    score-quality eval cases first: today the eval covers it only with one injection pair.
- **Brief writer**
  - Why Sonnet today: It writes the Decision brief product leaders read: a synthesis of many Requests that must quote
    Evidence faithfully. It runs only on demand, so its cost is small.
  - When Haiku would be tried: Not soon. Too rare to be worth the risk to the most-read AI text. Try Haiku only if
    briefs become a routine, high-volume output.
- **Decision note drafter**
  - Why Sonnet today: It drafts text that Customers will see after a PM edits it. Tone and accuracy matter, and it runs
    once per Status change.
  - When Haiku would be tried: Not soon. It's low volume, and the PM edits every draft anyway. Try Haiku if drafting
    moves to bulk updates.

The retired Boundary-note writer (ADR 0003) makes no calls and needs no rationale.
