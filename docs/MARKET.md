# Why Valor focuses on reward closeout

**Decision:** build a portable evidence-to-approval-to-report-reconciliation control layer for existing contributor and ambassador programs. This is a product hypothesis backed by documented workflows, not proof of paying customers or market exclusivity.

## Evidence from public operational workflows

| Public source | Observed workflow | Design implication |
|---|---|---|
| [Orbinum ambassador program handbook](https://github.com/orbinum/ambassador-program/blob/main/ambassador-program.md) and [rules](https://github.com/orbinum/ambassador-program/blob/main/program/rules.md) | Contributors submit periodic reports, evidence and category; scores/rewards are published in a spreadsheet; collaborative work is declared. | Portable intake, stable evidence IDs, explicit reviewer decisions and overlap flags. |
| [Kambria contribution tracking](https://kambria.io/docs/dep3/dao-operations-excellence/the-dao-workbook/tracking-participation-ezd_ampersand-contribution/) and [audit guidance](https://kambria.io/docs/dep3/onboarding-hub-participants-only/dao-revenue-tracking-ezd_ampersand-audit-guidelines/) | Deliverable evidence and review checks precede accounting reconciliation. | Preserve proposal decisions independently of the settlement report; compare line items. |
| [Astar council's contribution report review](https://forum.astar.network/t/q2-2025-contribution-report-dr-cao-general/8672) | Council reviewed a contributor report, excluded activity already compensated under paid responsibilities and required a treasury proposal for the approved amount. | Overlap is an operator flag; approval must be reasoned; separate treasury execution. |
| [Arbitrum delegate incentive program discussion](https://forum.arbitrum.foundation/t/dip-v1-6-from-engagement-to-rewards-a-comprehensive-analysis-of-the-delegate-incentives-program/29475) | Participants discuss compensation predictability and transparency. | Freeze explicit review rubric and preserve consistent reasons/report rows. |
| [Arbitrum RAD transparency report](https://forum.arbitrum.foundation/t/rad-bi-annual-transparency-report-june-2026/30964) | Documents actual spending in a separate reward-calculation governance workflow. | Adjacent operational spend exists, not proof of demand for Valor. |
| [Galxe partner transition guide](https://help.galxe.com/en/articles/18570317-galxe-partner-transition-guide) | The late-2026 Quest transition required some teams to export participant records and arrange distributions separately. | Portable closeout matters when workflows change. Valor is not a Galxe adapter, affiliate, winner selection or refund tool. |

## Existing alternatives

- [Zealy ambassador programs](https://zealy.io/use-cases/ambassador-programs), [review system](https://zealy.io/docs/reviews/reviews), [reward options](https://zealy.io/docs/quest-properties/rewards): quests, manual and AI review, reward distribution and other program features. Valor does not claim these capabilities are absent.
- [Praise](https://github.com/givepraise/praise): peer recognition, independent human quantification and downstream reward data tools. Its review/export model overlaps with Valor's.
- [Dework batch payouts](https://dework.gitbook.io/product-docs/guides-for-orgs/manage-payments/batch-payments): task/bounty workflow including export and payment handling.
- [Karma](https://www.karmahq.org/foundations): grant/milestone/report and payment workflows.

## Product boundary

Valor is not a new engagement hub and does not solve the entire incentive mechanism. It reviews evidence supplied from existing systems, blocks duplicate source IDs and declared overlap, applies deterministic limits, requires reasons, freezes a review and reconciles report evidence. It is intentionally independent of a particular source platform or treasury. There is no affiliate relationship or real adapter to any service above.

A realistic pilot would use one authorized, sanitized prior-cycle report and its matching payout export, then compare rejected/missing/duplicate source ID rows and actual remediation time with the operator's previous method. No such customer pilot, willingness-to-pay test or real transfer has occurred. Claims of savings, market leadership or trust must await evidence.
