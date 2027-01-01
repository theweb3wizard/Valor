# Valor — Community reward closeout and reconciliation

**Review the evidence. Freeze the decisions. Reconcile the reward report.**

Valor is a browser-local control desk for community and ambassador program operators who already collect contribution reports or use a task platform. It turns sanitized evidence into reasoned reward proposals, enforces a finite budget and contributor cap, exports a reproducible review manifest and compares an existing payout report line by line.

[Open the review desk](https://valor-tgbot.vercel.app/lab) · [Method and limits](https://valor-tgbot.vercel.app/method) · [Research](docs/MARKET.md) · [Architecture](docs/ARCHITECTURE.md)

Built by **Khalid Murtala — [The Web3 Wizard](https://www.theweb3wizard.xyz)**. Next.js App Router, React, TypeScript; Apache-2.0.

## What changed from the original Valor hackathon project?

Earlier Valor versions experimented with autonomous Telegram contribution scoring and stablecoin tips. That was a useful prototype, but linking automated judgment directly to funds introduced important authentication, replay, duplicate and settlement risks. Version 3 is a deliberate rebuild, not a claim that the original payout pipeline is now production-safe.

**The deployed app does not connect to Telegram, AI providers, wallets, databases or chain RPCs.** Legacy API paths return HTTP 410, even if old environment variables remain configured. Old wallet, claim and onboarding pages explain that these flows are retired. No historical data was migrated or deleted. Previously generated immutable deployments, if still accessible, are outside the scope of this release; the owner must separately assess old deployment protection and credentials. Historical code is preserved in the repository's Git history, not shipped in the current runtime.

The review and report-comparison features actually run on supplied local data. They are not screenshots or canned answers. The default sample is fictional; no client use, production reward payments or external settlement are claimed.

## Why a separate reward-closeout desk?

Many existing programs already require monthly contribution reports, review scores or supporting links, and approved reward lists. Astar council records also illustrate the need to distinguish previously compensated activity from independently eligible contributions. Established platforms such as Zealy, Praise and Dework address related workflows. Valor's hypothesis is a portable control layer for the evidence and payout reports a program already owns, avoiding the need to migrate contributors to another engagement platform. See [documented workflows, alternatives and what has not been validated](docs/MARKET.md).

### Example: the totals match, but a contributor does not

Two reviewed and approved proposals: $15.00 to contributor A and $7.50 to contributor B. Your payout report also totals $22.50, but shows the $15.00 row against contributor C. A batch total check passes; Valor flags a contributor mismatch and matches only the $7.50 line.

This is a report comparison, not independent proof that any money left a wallet or arrived in a bank account.

## Workflow

1. Load the fictional example, or start a blank review. Import sanitized CSV or JSON records.
2. Set a uniquely scoped cycle ID, configure USD campaign budget, per-contributor cap, minimum score and two reward tiers.
3. Review each record's evidence, source ID, contributor alias and operator-supplied rubric.
4. Approve or reject with a reason. A duplicate, potential already-compensated overlap, below-threshold score or cap/budget failure cannot be approved.
5. Close the cycle after every row has a decision. The review freezes. Export the manifest and replay it for internal consistency.
6. Import an existing payout report. Compare cycle ID, cycle ID, source, contributor alias, currency, amount, status and unique report reference; export matches and exceptions.

The public app does not move money. Approved amounts are proposals and are never represented as confirmed transfers.

## Run locally

Requirements: Node.js 22+ (Node 24 recommended) and npm. No API keys, services, wallet, token, env file or account required.

    git clone https://github.com/theweb3wizard/Valor.git
    cd Valor
    npm ci
    npm run dev

Open http://localhost:9002.

    npm test
    npm run typecheck
    npm run lint
    npm run build
    npm run start
    # In another terminal, while production server runs:
    npm run test:release
    # Optional browser regression suite, requires Playwright Chromium:
    npx playwright install chromium --only-shell
    npm run test:browser

Deploy via Vercel's Next.js preset. No cron, database or secret configuration is required. The health endpoint reports review-only mode.

## Input contract

CSV with exactly these headers (last column optional):

    sourceId,contributor,category,evidence,quality,specificity,impact,overlap
    example:001,@reviewer,Support,"Reproduced the missing-status case with a fixture.",3,3,2,false

Alternatively import JSON array of corresponding objects. Use stable source IDs and sanitized aliases; a source ID must be maintained consistently across review and report. Evidence is 1–1,000 characters. Use one specific campaign/cycle ID per review; report records must name the same cycle. Maximum 200 records per review and 200,000 characters each import. Allowed categories: Support, Bug report, Documentation, Research, Other. Quote CSV fields containing commas, line breaks or quotes.

| Rubric | Range | Meaning |
|---|---:|---|
| Quality | 0–3 | Absent through substantively correct |
| Specificity | 0–3 | Vague through reproducible |
| Impact | 0–4 | None through high |
| Overlap | Optional boolean | Potential already-compensated/overlapping activity; explicit exclusion, not detection of fraud |

**Score** = quality + specificity + impact (0–10). A score at least the configured minimum qualifies for review. Scores 9–10 use exceptional reward tier; lower scores use the standard tier. The ratings are supplied by the operator; no hidden LLM, autonomous verdict or claim of objective merit. The reviewer is responsible for evidence and ratings.

All proposals use **integer USD cents**, not floating-point currency. Source IDs and contributor aliases compare case-insensitively. First source observation is canonical, even when rejected. The contributor cap is local to a supplied alias and this review, not identity verification or cross-cycle fraud prevention. Policy locks at first decision; the closed cycle locks further evidence and decisions. No partial approval.

### Payout report format

    cycleId,sourceId,contributor,currency,amountCents,status,reference
    example-2027-01,example:001,@reviewer,USD,750,reported_paid,export:001

JSON array also supported. Status: reported_paid, pending, failed. A reported payout must match all fields of one approved row and have a unique report reference, with USD currency. Duplicate sources/references, missing or unexpected items, wrong alias, wrong currency or amount and unconfirmed status become exceptions. Reported USD total counts report rows as provided, including duplicates; matched total includes only exact, unambiguous rows. A wrong cycle ID is an exception. An explicitly empty report (JSON [] or CSV header only) flags all planned proposals as missing. No FX conversion or real settlement verification.

## Export, replay and limitations

Review manifest JSON contains schema/version, review-only mode, origin, cycle ID, closed flag, inputs, policy (integer cents), sequential decisions with reasons, totals and proposed reward rows. Replay reconstructs original row IDs and decisions, rechecking gates and comparing derived values against the manifest. A tampered amount, sequence or derived total is rejected. This shows consistency, not cryptographic authenticity: a malicious party can create a different internally consistent file. There is no server audit log or digital signature.

Reconciliation export contains the closed review plus per-source comparison results and original report rows, including exception reasons. The desk stores all state only in tab memory. Reloading, leaving the desk or resetting loses the unexported review. Export before leaving and inspect files before sharing. Import only permitted, sanitized data.

## Security and operational boundaries

- No payment execution, token or wallet connection, live Telegram bot, database mutation, key collection or network ingestion.
- Legacy endpoints under /api/* other than GET /api/health are retired; former methods return 410. No development header can reactivate payouts.
- Existing legacy credentials and funds are outside this build. The earlier prototype is not audited, do not deposit to it. Authorized owners should handle legacy data/funds separately.
- Tests verify the policy engine, imports, replay, report matching and release endpoints. They do not prove third-party settlement or production operations.
- Before any real-money integration: explicit authorization, durable reservations and idempotency, independent provider receipts/reconciliation, secure auth and group binding, audited keys and recovery procedures, human-controlled settlement.

See [architecture](docs/ARCHITECTURE.md) and [market evidence](docs/MARKET.md).

## Repository layout

    src/app/           Public site, method, review desk, legacy retirement routes
    src/components/    Interactive browser-local review and reconciliation desk
    src/lib/review.ts  Pure deterministic validation, decisions, replay, reconciliation
    src/lib/sample.ts  Fictional contribution records and import templates
    tests/             Engine regression tests and HTTP release smoke checks
    public/llms.txt    Product scope for human and machine discovery
    docs/              Research, architecture and contribution guide

## License

Apache-2.0. See [LICENSE](LICENSE).
