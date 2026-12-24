# Architecture

## Purpose

Hermes Approval Gate Starter demonstrates one control point: consequential agent proposals stop before execution and present exact action details for human review.

## Components

- `src/lib/policy.js`: action risk and approval rules. Unknown actions fail closed.
- `src/lib/seed.js`: fictional proposals and seed audit events.
- `src/lib/state.js`: pure state transitions for edit, approve, hold, reject, resume, unknown execution, and verification.
- `src/app.js`: browser rendering, local demo persistence, and operator controls.
- `tests/`: Node tests for policy, flow, and versioning.

## State transitions

```text
pending --edit--> pending with new version
pending --hold--> held --resume--> pending
pending --reject--> rejected --edit--> pending with new version
pending --approve + verified simulation--> completed
pending --approve + unknown simulation--> verification_required
verification_required --verified done--> completed
verification_required --verified not done--> pending for fresh decision
```

## Design choices

Pure state functions keep the safety rules testable without a browser. The UI cannot invent a separate approval path because decisions call the same transition functions covered by tests.

Version history is append only in the demo state model. Editing a proposal changes current text and adds a version record. Approval audit entries name the approved version number.

Unknown execution is a first class state. The system does not treat timeout, silence, or an error page as proof that nothing happened.
