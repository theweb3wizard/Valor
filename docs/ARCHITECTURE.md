# Architecture and trust boundary

Valor v3 has two executable surfaces: a public Next.js site and the browser-local review desk. It intentionally does not run the prior bot/onboarding/AI/treasury/claim system.

    Sanitized CSV or JSON evidence -> Bounded schema validator
       -> Contribution queue -> Deterministic gate (locked review policy)
       -> Explicit human decision + reason -> Frozen versioned review manifest
       -> Local replay
    Existing report CSV or JSON + frozen manifest -> Per-source comparison
       -> Reconciliation and exceptions JSON

All review data stays in React state. No network calls are required after the page loads. The deterministic engine in src/lib/review.ts is shared by workflow operations and tests; no alternative implementation supplies fake results. Integer cents are exact under policy and import bounds. Approving rows consumes review-budget capacity only; it never initiates payout. One source ID, case-insensitively, only first occurrence canonical. A declared already-compensated overlap blocks approval. The per-contributor cap is alias-based, not identity proof. Each row receives one decision, with a reason. Policy locks on first decision; after every row is resolved, a closed-cycle flag disallows further intake or decisions.

The manifest is a versioned review record rather than a signed audit trail. Replay validates rows and policy, reconstructs canonical row IDs, re-runs sequential decisions, verifies amounts/sequence and recomputes totals/proposals. It checks consistency, not evidence authenticity, author identity or unchanged provenance. Reports are likewise operator-supplied evidence, not immutable settlement receipts. Comparison requires a closed review, matching cycle ID, one matching report row, unique report reference, USD amount, source and contributor alias, and reported-paid status. All other cases are explicitly flagged.

## HTTP behavior

- GET /api/health returns static review-only mode metadata and no provider health checks.
- All other /api/* routes match a catchall returning HTTP 410. The old auth, queue, webhook, community, claim and transfer handler code is removed from the active source tree. Headers, credentials or environment flags cannot enable those handlers.
- Legacy onboarding, dashboard and claim links resolve to explicit retirement information; nothing asks for a bot token, deposit or wallet.

## Historical architecture

Git commit 6b7e965 contains the former Telegram, Gemini, Neon, QStash and Base experiment. This implementation was not carried forward because the previous design exposed issues around queue authentication, claim authorization, concurrent withdrawals/retries, ledger semantics and distinguishing transfer submission from confirmation. Older immutable deployment URLs may remain reachable; their access and credentials must be reviewed separately by the authorized owner. No live probe or user data access was performed; legacy records are not accessed or mutated by v3. Any operational handoff or legacy funds investigation belongs to an authorized owner and separate reviewed process.

## Future production integrations

Real authorized evidence collection should enforce explicit workspace/group bindings, data minimization, opt-in and reliable ingestion; proposed rewards need durable transactional reservations, deterministic idempotency and immutable events backed by authorization. External treasury owners should approve execution independently and use confirmed settlement receipts plus reconciliation. Do not reactivate historical payment handlers to add this functionality.
