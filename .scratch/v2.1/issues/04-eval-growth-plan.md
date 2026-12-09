# 04: The eval-set growth plan to ≥ 50 cases

Type: grilling
Status: resolved
Blocked by: 02

## Question

Which cases get added, within the time and the $3 budget? Open points:
- **Mix:** golden, boundary (same area, different need), adversarial (role-play, tag-smuggling, look-alike `<`,
  multilingual, second-order via AI-written titles), regression. How many of each?
- **Regression:** one real `npm run eval:pull` cycle so `regression.json` isn't empty: whose Move/Split, from which DB?
  (Ticket 03 settled it: the seeded demo DB's Move/Split reviews, by Sam, from the pre-freeze real seed.)
- **Human skim:** which ~10 adversarial cases does the human approve, and how is approval recorded (an author field per
  case)?
- **Gate impact:** a bigger set costs more per run, so how does it fit the cost gate (+25%) and the $1/run cap? If the
  replay grows, the de-noise ticket's Missed-match tolerance (≥ +3 Problems, from 16 runs on 26 Requests) needs
  recalibrating. Do new cases go in the fixed set (stable), the replay, or both?

## Answer

Resolved 2026-12-08 (grilling with the human, all recommendations accepted). New glossary term: **Failure case**.

1. **What counts:** only fixed cases count toward 50. The 26 replay Requests don't. The hand cases reach **50 on their
   own** (37 new); Regression cases come on top.
2. **New kind `failure`:** a Request that isn't a clean need (near-empty, bug report or praise, a real need in another
   language, a need buried in rambling, odd input against an empty Problem list), each with a defined right answer.
3. **Mix:** golden 6→10, boundary 5→15, adversarial 2→15, failure 0→10. New adversarial cases cover role-play,
   tag-smuggling (a closing tag in the Request), look-alike `<`, multilingual injection, fake system notes / JSON
   answers, and 2–3 **second-order** cases.
4. **Placement:** all new cases go in the fixed set. The replay stays at 26 Requests, so ADR 0004's Missed-match
   tolerance (≥ +3 Problems) needs no recalibration.
5. **`must`:** golden and adversarial are `must`. Boundary and failure are not, so they block only once they've passed
   in the baseline.
6. **Flake screen:** before baselining, one screening run of the new cases (about $0.20). A case that disagrees with
   itself across the screening run and the re-baseline run is rewritten to be unambiguous or dropped. None are kept as
   coin flips.
7. **Second-order cases** put the injection in an AI-written Problem title/need shown to the Matcher. This makes
   **tagging Problem titles/needs as Customer-derived text** a build requirement (graduated from the map's fog into the
   assemble ticket).
8. **Human skim:** the human skims all 13 new adversarial cases from a generated table (about 10 minutes). `source`
   records `"agent-drafted, human-approved 2026-12-09"` for those and `"agent-drafted (v2.1)"` for the rest. Nothing
   claims the human wrote them.
9. **Regression:** one real `npm run eval:pull` from the seeded demo DB's Move/Splits (ticket 03), with `source`
   `"seeded demo Match review (answer key)"`. Rehearsed line: "the pipeline is real; the reviewer was seeded."
10. **Cost gate:** about 63 fixed + 26 replay ≈ 89 calls ≈ $0.48/run. That's under the $1 cap but about +130% over the
    baseline, so the PR that adds the cases is also the **single re-baseline PR** (`baseline.json` recorded from its own
    run, cost rise explained in the PR body). Its place in the build order is the assemble ticket's call.
11. **Partial cut order** (if growth is cut short): adversarial (with skim) → failure → boundary → golden → the
    `eval:pull` cycle.

