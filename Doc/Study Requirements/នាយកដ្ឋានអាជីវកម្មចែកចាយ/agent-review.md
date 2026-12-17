# Distribution V2 review · 17 December 2026

Claude Code was given the distribution scope, evidence and selected implementation excerpts. Its seven reviewer roles ran before development. The following decisions incorporate the review and localhost checks.

| Reviewer | Finding and decision |
|---|---|
| Distribution | Use the 19 November scope downstream of TR. Upstream analysis is explicitly a synthetic pilot. |
| Billing | Keep records accessible even if the meter side is missing. Never turn absent sales into zero. Exclude replaced and void invoices. |
| Power loss | Separate MV, transformer, LV, shared and whole-feeder boundaries. Preserve negative differences for investigation. |
| Architecture | Keep demo data local. Track installations separately, with effective assignments and a branch-qualified source. |
| Frontend | Show provisional difference in its own column. Link to the independent example from Billing reconciliation. |
| Code | Index meter and installation links. Require matched periods instead of advancing one billing date by a day. |
| QA | Exercise zero, null, changed meters, multiple installations, shared meters, role isolation, re-sync and unchanged historical reports. |

### Review decisions

The review suggested failing sync where mappings are incomplete. The approved read-only workflow instead accepts these records for inspection and withholds verified results. The old page displayed 548 as a numeric difference with a mismatch warning. It was already marked non-comparable in the service. No evidence showed that a demo value entered an official report.

The original 1M context request failed. Standard-context Claude Code reviewers worked from supplied excerpts. Local tests and direct browser checks were run separately. No live Oone API or customer data was submitted for review.

## Post-development review

A second Claude Code team review covered selected calculation, master validation and UI excerpts. The following fixes passed Node regression tests.

- Require identifiable direct MV installations when direct energy is positive and reject collisions with downstream IDs.
- Block mixed primary and secondary cabin sums, missing meter IDs and mismatched common-meter periods.
- Flag bills spanning unresolved placements and duplicate CHECK or mapping records. Keep the two provisional example differences separate from verified Loss.
- Recheck every month in the sample network by reconciling MV + transformer + LV kWh to the full feeder balance.

Some review suggestions were rejected after checking the whole source. Assignment ends are exclusive, unlike inclusive billing dates. An assignment ending on the last billed day needs coverage from its replacement that day. Zero sales with complete records may yield 100%, while missing sales never do. Negative loss retains its sign and a review warning. An incomplete feeder has no aggregate at that level, but valid individual rows stay visible. The calculation functions are exported and exercised in Node and Chrome.
