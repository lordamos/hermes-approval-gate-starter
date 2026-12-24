# Safety Model

## Rule

Agents may prepare consequential work. A human approves the exact action before execution.

## Exact review packet

Every gated proposal shows:

- Recipient or destination
- Subject or action title
- Exact body or instruction
- Sources and source notes
- Cost
- Attachments
- Consequence
- Policy reason
- Version history

Approval applies to the displayed version. Editing after approval requires a new proposal or a reopened gate in a production system.

## Failure handling

Execution outcomes have three states:

1. Verified complete.
2. Verified not complete.
3. Unknown.

Unknown blocks retry. The operator checks the external record first: sent folder, recipient thread, payment ledger, filing receipt, published page, or deletion log. Only then can the proposal close or return for a fresh decision.

## Data boundary

The public demo contains fictional records only. Production adapters must keep credentials in a secret store, scope worker permissions by action type, and log source evidence without copying private records into public artifacts.

## Non goals

- Autonomous sends, payments, filings, publishing, or deletes.
- Silent retries.
- Approval by vague summary.
- Editing approved text without a new version.
- Treating a worker claim as verification evidence.
