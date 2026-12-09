# B3: Finish delimiting (Customer-derived text, Brief writer, Decision-note drafter)

**What to build:** Every prompt that shows Customer text or **Customer-derived text** tags it, and says tagged content is data. Detail: [the spec](../../spec.md) (Delimiting) and the [assemble ticket](../05-assemble-v21-spec.md).

**Lane:** 🟡 Yellow (prompts)

**Blocked by:** Wave 0

**Status:** needs-human ([#19](https://github.com/cjstock/featureful/pull/19)). Blocked on the invalid API key like #18. Agent review fix pass 1 also tags the stored Decision brief, Evaluator score reasons and Match reasons. Rebase after #18 merges so the eval runs under B2's gate.

- [ ] `src/lib/customer-text.ts`: add `problem_title` and `problem_need` to `CUSTOMER_TEXT_TAGS`. Reword `customerTextRule` from "written by Customers" to "written by Customers, or by AI from Customer text". Escaping (`<`, `＜`, `﹤`) is unchanged.
- [ ] Matcher (`src/lib/intake/llm-matcher.ts`, Problem list around line 98): wrap each Problem's title and need, and add both tags to the rule.
- [ ] Evaluator (`src/lib/evaluator.ts`): wrap the Problem title and need, and add both tags to the rule.
- [ ] Brief writer (`src/lib/brief-writer.ts`): `formatEvidence(evidence, { delimit: true })`, wrap the Problem title and need, and append `customerTextRule("evidence", "problem_title", "problem_need")` to `SYSTEM`.
- [ ] Decision-note drafter (`src/lib/decision-note.ts`): the same as the Brief writer. A Decision note the PM already saved is PM-written and stays untagged.
- [ ] Product Strategy and review notes stay untagged.
- [ ] TDD through the AI call record (run each module with the offline model against a test DB; assert on the recorded prompt and system text):
  - Brief and Decision-note prompt tests: Evidence, title and need are tagged, a look-alike `<` in a Problem title is escaped, and the rule is present
  - a Matcher test: the Problem list is tagged
  - the `customer-text` tests are updated for the new tags and wording
- [ ] Prompt versions change. The CI eval (~$0.25) must pass the B2 gate if B2 merged first, else the current gate. The PR reports the delta vs baseline.
