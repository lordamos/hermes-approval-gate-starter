# Hermes Approval Gate Starter

Agent work stops before consequential action. Operators review the exact recipient, exact text, sources, cost, attachments, and consequence. Approval creates a versioned audit record. Failed or unknown execution stays visible until a human verifies what happened.

Built as a public starter from the Hermes agent operating system. Private Hermes services, client data, credentials, prompts, connectors, and operating records are not included.

## Demo

The demo uses fictional people, companies, grants, invoices, links, and amounts. Execution is simulated and labeled on screen. No real email, payment, filing, publication, or deletion occurs.

Try these paths:

1. Open **Grant outreach email**. Edit the exact text. Save. Version 2 appears and version 1 stays preserved.
2. Approve the edited version. Status moves to completed in simulation and the audit trail records approval plus verification.
3. Reset the demo. Open **Vendor payment release**. Approve it. Simulated execution returns an unknown outcome.
4. Notice retry is blocked. Choose a verification result only after checking the fictional external record in the scenario.
5. Hold or reject **Public build log post**. Confirm no execution event is created.

## Screenshots

### Exact review gate

![Hermes Approval Gate exact review screen](docs/screenshots/initial.png)

### Edited, approved, and verified in simulation

![Hermes Approval Gate approved version and audit trail](docs/screenshots/approved.png)

### Unknown outcome blocks retry

![Hermes Approval Gate unknown payment outcome](docs/screenshots/unknown.png)

## Run locally

Requirements: Node.js 20 or newer for tests. Python 3 for the simple static server, or use any static file server.

```bash
npm test
npm start
```

Open http://localhost:4173

No build step. No dependencies. No account. No API key.

## What is inside

- Approval queue grouped by proposed action.
- Exact review screen with recipient, subject, body, sources, cost, attachments, consequence, and policy reason.
- Edit flow that creates a new version instead of mutating history.
- Approve, hold, reject, and resume decisions.
- Unknown execution state that blocks blind retry.
- Audit trail for gate creation, edits, decisions, execution, and verification.
- Policy rules that fail closed for unknown action types.
- Node tests for policy, approval flow, unknown outcomes, and versioning.

## Policy model

| Action | Gate |
| --- | --- |
| Read only | Log and complete |
| Draft only | Log and complete |
| External send | Exact approval required |
| Payment | Exact approval required |
| Filing or submission | Exact approval required |
| Publish | Exact approval required |
| Delete | Exact approval required |
| Unknown action | Exact approval required |

## Architecture

```text
Worker agent
    |
    v
Proposal with exact action, sources, cost, consequence
    |
    v
Policy check
    |---- low risk ----> complete with audit log
    |
    v
Approval gate
    |---- edit -------> new version, gate stays open
    |---- hold -------> no execution
    |---- reject -----> no execution
    |---- approve ----> simulated execution in demo
                              |
                              |---- verified ----> completed
                              |
                              |---- unknown -----> retry blocked
                                                       |
                                                       v
                                              operator verification
```

Core logic lives in `src/lib/state.js`. Policy rules live in `src/lib/policy.js`. Fictional seed records live in `src/lib/seed.js`. The browser UI is dependency free HTML, CSS, and JavaScript.

## Grok integration plan

### Grok API worker

Input: bounded research task, source rules, output schema.
Output: proposal card with claims, citations, draft action, risk label, and open questions.
Gate: no external send or filing without operator approval.
Metrics: citation accuracy, unsupported claim rate, correction rate, latency, and cost per accepted proposal.

### Grok Build workflow

Use Grok Build on contained repo issues with tests required before merge.
Metrics: accepted changes, test pass rate, review rounds, defect rate, and time saved.

### Grok Bot supervised worker

Start read only: research, summaries, draft preparation, and status checks.
Move to draft only actions after scorecard review.
Keep sends, payments, filings, publishing, and deletes behind approval gates.
Metrics: task completion, escalation quality, error recovery, and operator minutes per finished task.

## Safety boundary

- Fictional demo data only.
- No credentials, tokens, private URLs, inboxes, ledgers, or client records.
- Simulated execution is labeled in the interface and audit trail.
- Unknown outcomes require verification before any retry.
- Public starter code is a pattern, not the private Hermes core.

## Roadmap

- Connect a real worker adapter behind the same proposal schema.
- Add signed approval records for team use.
- Add source freshness and claim level citation checks.
- Add scorecards for model, worker, task type, correction rate, latency, and cost.
- Add exportable audit bundles for operator review.

## License

MIT. See `LICENSE`.
