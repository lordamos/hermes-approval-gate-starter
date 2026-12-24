export const POLICIES = {
  read: {
    label: "Read only",
    risk: "low",
    approvalRequired: false,
    reason: "Reading and summarizing can complete with logging when no external state changes."
  },
  draft: {
    label: "Draft only",
    risk: "low",
    approvalRequired: false,
    reason: "Drafts stay internal until a separate consequential action is proposed."
  },
  send: {
    label: "External send",
    risk: "high",
    approvalRequired: true,
    reason: "A message leaves the operator boundary and cannot be unsent reliably."
  },
  pay: {
    label: "Payment",
    risk: "critical",
    approvalRequired: true,
    reason: "Money movement requires exact payee, amount, source account, and consequence review."
  },
  file: {
    label: "Filing or submission",
    risk: "critical",
    approvalRequired: true,
    reason: "A filing creates an external record and may carry legal or financial effect."
  },
  publish: {
    label: "Publish",
    risk: "high",
    approvalRequired: true,
    reason: "Public content represents the operator and can spread before correction."
  },
  delete: {
    label: "Delete",
    risk: "critical",
    approvalRequired: true,
    reason: "Deletion can destroy evidence, records, or recovery paths."
  }
};

export function policyFor(actionType) {
  return POLICIES[actionType] ?? {
    label: "Unknown action",
    risk: "critical",
    approvalRequired: true,
    reason: "Unknown action types stop for human review by default."
  };
}

export function requiresApproval(actionType) {
  return policyFor(actionType).approvalRequired;
}
