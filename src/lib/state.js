import { policyFor } from "./policy.js";
import { seedAudit, seedProposals } from "./seed.js";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function nowIso(now) {
  return now ?? new Date().toISOString();
}

function auditEntry(state, proposalId, event, detail, now) {
  return {
    id: `audit-${state.audit.length + 1}-${proposalId}`,
    proposalId,
    event,
    detail,
    createdAt: nowIso(now)
  };
}

export function createInitialState() {
  return {
    proposals: clone(seedProposals),
    audit: clone(seedAudit),
    selectedId: "grant-outreach"
  };
}

export function findProposal(state, proposalId) {
  const proposal = state.proposals.find((item) => item.id === proposalId);
  if (!proposal) throw new Error(`Unknown proposal: ${proposalId}`);
  return proposal;
}

export function editProposal(state, proposalId, { subject, body }, now) {
  const next = clone(state);
  const proposal = findProposal(next, proposalId);
  if (!["pending", "held", "rejected"].includes(proposal.status)) {
    throw new Error(`Cannot edit proposal in status ${proposal.status}`);
  }
  const cleanSubject = subject.trim();
  const cleanBody = body.trim();
  if (!cleanSubject || !cleanBody) throw new Error("Subject and body are required");
  if (cleanSubject === proposal.subject && cleanBody === proposal.body) {
    throw new Error("No change to save");
  }
  proposal.subject = cleanSubject;
  proposal.body = cleanBody;
  proposal.status = "pending";
  const version = {
    number: proposal.versions.length + 1,
    subject: cleanSubject,
    body: cleanBody,
    changedBy: "Operator",
    createdAt: nowIso(now)
  };
  proposal.versions.push(version);
  next.audit.push(auditEntry(next, proposalId, "edited", `Operator saved version ${version.number}. Prior version preserved.`, now));
  return next;
}

export function decideProposal(state, proposalId, decision, now) {
  const next = clone(state);
  const proposal = findProposal(next, proposalId);
  if (!["pending", "held"].includes(proposal.status)) {
    throw new Error(`Cannot decide proposal in status ${proposal.status}`);
  }
  if (decision === "hold") {
    proposal.status = "held";
    next.audit.push(auditEntry(next, proposalId, "held", "Operator held the proposal. No execution attempted.", now));
    return next;
  }
  if (decision === "reject") {
    proposal.status = "rejected";
    next.audit.push(auditEntry(next, proposalId, "rejected", "Operator rejected the proposal. No execution attempted.", now));
    return next;
  }
  if (decision !== "approve") throw new Error(`Unknown decision: ${decision}`);

  const policy = policyFor(proposal.actionType);
  const version = proposal.versions[proposal.versions.length - 1];
  next.audit.push(auditEntry(
    next,
    proposalId,
    "approved",
    `Operator approved version ${version.number} for ${policy.label.toLowerCase()}. Exact recipient, text, sources, cost, and consequence were shown.`,
    now
  ));

  if (proposal.simulatedOutcome === "unknown") {
    proposal.status = "verification_required";
    next.audit.push(auditEntry(
      next,
      proposalId,
      "execution_unknown",
      "Simulated execution returned an unknown outcome. Retry is blocked until the operator verifies the external record.",
      now
    ));
    return next;
  }

  proposal.status = "completed";
  next.audit.push(auditEntry(
    next,
    proposalId,
    "execution_verified",
    "Simulated execution completed and verification evidence was recorded. No real external action occurred in this demo.",
    now
  ));
  return next;
}

export function resumeProposal(state, proposalId, now) {
  const next = clone(state);
  const proposal = findProposal(next, proposalId);
  if (proposal.status !== "held") throw new Error(`Cannot resume proposal in status ${proposal.status}`);
  proposal.status = "pending";
  next.audit.push(auditEntry(next, proposalId, "resumed", "Operator returned the held proposal to the approval queue.", now));
  return next;
}

export function verifyUnknownExecution(state, proposalId, outcome, now) {
  const next = clone(state);
  const proposal = findProposal(next, proposalId);
  if (proposal.status !== "verification_required") {
    throw new Error(`No unknown execution to verify for status ${proposal.status}`);
  }
  if (outcome === "confirmed_done") {
    proposal.status = "completed";
    next.audit.push(auditEntry(next, proposalId, "verified_done", "Operator verified the external record shows completion. No retry sent.", now));
    return next;
  }
  if (outcome === "confirmed_not_done") {
    proposal.status = "pending";
    proposal.simulatedOutcome = "success";
    next.audit.push(auditEntry(next, proposalId, "verified_not_done", "Operator verified the external record shows no completion. Proposal returned to queue for a fresh decision.", now));
    return next;
  }
  throw new Error(`Unknown verification outcome: ${outcome}`);
}

export function summarize(state) {
  return {
    pending: state.proposals.filter((item) => item.status === "pending").length,
    held: state.proposals.filter((item) => item.status === "held").length,
    completed: state.proposals.filter((item) => item.status === "completed").length,
    verificationRequired: state.proposals.filter((item) => item.status === "verification_required").length,
    versions: state.proposals.reduce((total, item) => total + item.versions.length, 0),
    auditEvents: state.audit.length
  };
}
