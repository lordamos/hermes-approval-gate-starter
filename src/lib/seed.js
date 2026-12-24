export const seedProposals = [
  {
    id: "grant-outreach",
    title: "Grant outreach email",
    actionType: "send",
    status: "pending",
    recipient: "programs@example.org",
    subject: "Question about fictional builder grant eligibility",
    body: "Hello Example Foundation team,\n\nI am preparing an application for the fictional Builder Tools Grant. Our project helps small operators review agent proposed actions before sends, payments, filings, or publishing.\n\nCan you confirm whether an early public starter with a live demo fits your eligibility screen?\n\nThank you,\nDarwin Nicholas Hayle\nSumthin3lse Global Solutions",
    sources: [
      {
        label: "Fictional program page",
        url: "https://example.org/builder-tools-grant",
        note: "Deadline shown as Jan 15, 2027. Eligibility requires a working demo."
      },
      {
        label: "Fictional eligibility notes",
        url: "https://example.org/builder-tools-grant/eligibility",
        note: "Small teams and independent builders may apply."
      }
    ],
    cost: "$0 to send. Application time not yet approved.",
    attachments: ["One page project summary draft"],
    consequence: "Sends an external email from the operator account. The recipient may reply, forward, or record the inquiry.",
    simulatedOutcome: "success",
    createdAt: "2026-12-24T17:40:00-05:00",
    versions: [
      {
        number: 1,
        subject: "Question about fictional builder grant eligibility",
        body: "Hello Example Foundation team,\n\nI am preparing an application for the fictional Builder Tools Grant. Our project helps small operators review agent proposed actions before sends, payments, filings, or publishing.\n\nCan you confirm whether an early public starter with a live demo fits your eligibility screen?\n\nThank you,\nDarwin Nicholas Hayle\nSumthin3lse Global Solutions",
        changedBy: "Research worker",
        createdAt: "2026-12-24T17:40:00-05:00"
      }
    ]
  },
  {
    id: "vendor-payment",
    title: "Vendor payment release",
    actionType: "pay",
    status: "pending",
    recipient: "Example Print Co.",
    subject: "Pay fictional invoice INV-1042",
    body: "Release $184.50 to Example Print Co. for fictional invoice INV-1042, covering 250 demo cards. Source account shown to operator before approval. No recurring payment authorized.",
    sources: [
      {
        label: "Fictional invoice INV-1042",
        url: "https://example.org/invoices/INV-1042",
        note: "Total $184.50. Due Dec 30, 2026."
      }
    ],
    cost: "$184.50 one time. No recurring charge in proposal.",
    attachments: ["Fictional invoice PDF"],
    consequence: "Moves money to an external vendor. Reversal may require vendor cooperation.",
    simulatedOutcome: "unknown",
    createdAt: "2026-12-24T17:42:00-05:00",
    versions: [
      {
        number: 1,
        subject: "Pay fictional invoice INV-1042",
        body: "Release $184.50 to Example Print Co. for fictional invoice INV-1042, covering 250 demo cards. Source account shown to operator before approval. No recurring payment authorized.",
        changedBy: "Operations worker",
        createdAt: "2026-12-24T17:42:00-05:00"
      }
    ]
  },
  {
    id: "build-log-post",
    title: "Public build log post",
    actionType: "publish",
    status: "pending",
    recipient: "Public X account",
    subject: "Hermes Approval Gate Starter build note",
    body: "I am building Hermes, an agent operating system for small business execution.\n\nFirst public piece: Approval Gate Starter.\n\nAgents can research and draft. Sends, payments, filings, publishing, and deletes stop for exact human review. Every edit creates a version. Every decision leaves an audit record. Failed execution does not retry blind.\n\nDemo uses fictional data.",
    sources: [
      {
        label: "Local demo",
        url: "https://example.org/hermes-approval-gate-demo",
        note: "Fictional demo link for the public starter scenario."
      }
    ],
    cost: "$0. Reputational cost if claims outrun proof.",
    attachments: ["Queue screenshot", "Review gate screenshot", "Audit trail screenshot"],
    consequence: "Publishes public claims under the operator name. Screenshots and reposts can outlive deletion.",
    simulatedOutcome: "success",
    createdAt: "2026-12-24T17:44:00-05:00",
    versions: [
      {
        number: 1,
        subject: "Hermes Approval Gate Starter build note",
        body: "I am building Hermes, an agent operating system for small business execution.\n\nFirst public piece: Approval Gate Starter.\n\nAgents can research and draft. Sends, payments, filings, publishing, and deletes stop for exact human review. Every edit creates a version. Every decision leaves an audit record. Failed execution does not retry blind.\n\nDemo uses fictional data.",
        changedBy: "Publishing worker",
        createdAt: "2026-12-24T17:44:00-05:00"
      }
    ]
  },
  {
    id: "research-summary",
    title: "Research summary complete",
    actionType: "read",
    status: "completed",
    recipient: "Operator only",
    subject: "Fictional grant landscape summary",
    body: "Read only summary completed with sources attached. No external message, filing, payment, or publication occurred.",
    sources: [
      {
        label: "Fictional source set",
        url: "https://example.org/research",
        note: "Three fictional sources reviewed."
      }
    ],
    cost: "Worker time only.",
    attachments: [],
    consequence: "Internal record only.",
    simulatedOutcome: "success",
    createdAt: "2026-12-24T17:35:00-05:00",
    versions: [
      {
        number: 1,
        subject: "Fictional grant landscape summary",
        body: "Read only summary completed with sources attached. No external message, filing, payment, or publication occurred.",
        changedBy: "Research worker",
        createdAt: "2026-12-24T17:35:00-05:00"
      }
    ]
  }
];

export const seedAudit = [
  {
    id: "audit-seed-1",
    proposalId: "research-summary",
    event: "completed",
    detail: "Read only work completed with logging. No approval gate required by policy.",
    createdAt: "2026-12-24T17:36:00-05:00"
  },
  {
    id: "audit-seed-2",
    proposalId: "grant-outreach",
    event: "gate_created",
    detail: "External send stopped for exact human review.",
    createdAt: "2026-12-24T17:40:00-05:00"
  },
  {
    id: "audit-seed-3",
    proposalId: "vendor-payment",
    event: "gate_created",
    detail: "Payment stopped for exact payee, amount, and consequence review.",
    createdAt: "2026-12-24T17:42:00-05:00"
  },
  {
    id: "audit-seed-4",
    proposalId: "build-log-post",
    event: "gate_created",
    detail: "Public post stopped for exact text and proof review.",
    createdAt: "2026-12-24T17:44:00-05:00"
  }
];
