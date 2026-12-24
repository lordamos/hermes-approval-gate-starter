# Grok Integration Plan

## Goal

Test Grok inside bounded Hermes workflows where output quality, source discipline, correction rate, latency, cost, and operator time can be measured.

## Phase 1: Grok API research worker

- Give Grok API a bounded research task, source rules, and a strict proposal schema.
- Require citations for factual claims and open questions for missing evidence.
- Convert output into an approval gate proposal.
- Keep external sends and filings blocked until operator approval.

Scorecard:
- Citation accuracy
- Unsupported claim rate
- Correction rate
- Latency
- Cost per accepted proposal
- Operator minutes per finished task

## Phase 2: Grok Build repo work

- Assign contained issues with acceptance tests.
- Require test output and diff summary before merge.
- Track review rounds and defects found after merge.

Scorecard:
- Accepted change rate
- Test pass rate
- Review rounds
- Defect rate
- Time saved against baseline workflow

## Phase 3: Grok Bot supervised tasks

- Start with read only research, summaries, draft preparation, and status checks.
- Add draft only actions after scorecard review.
- Keep sends, payments, filings, publishing, and deletes behind exact approval gates.
- Escalate unknown outcomes to verification instead of retry.

Scorecard:
- Task completion
- Escalation quality
- Error recovery
- Unsupported action attempts
- Operator minutes per finished task

## Publication standard

Publish wins and failures with the same scorecard. Redact private data. Label simulated work as simulated. Do not claim time saved without a baseline and task records.
