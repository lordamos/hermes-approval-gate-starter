import test from "node:test";
import assert from "node:assert/strict";
import {
  createInitialState,
  decideProposal,
  findProposal,
  resumeProposal,
  verifyUnknownExecution
} from "../src/lib/state.js";

const NOW = "2026-12-24T18:00:00-05:00";

test("approving a send records approval and simulated verification", () => {
  const state = decideProposal(createInitialState(), "grant-outreach", "approve", NOW);
  const proposal = findProposal(state, "grant-outreach");
  assert.equal(proposal.status, "completed");
  assert.ok(state.audit.some((entry) => entry.event === "approved"));
  assert.ok(state.audit.some((entry) => entry.event === "execution_verified"));
});

test("unknown payment outcome blocks completion until verified", () => {
  let state = decideProposal(createInitialState(), "vendor-payment", "approve", NOW);
  assert.equal(findProposal(state, "vendor-payment").status, "verification_required");
  assert.throws(() => decideProposal(state, "vendor-payment", "approve", NOW), /Cannot decide/);

  state = verifyUnknownExecution(state, "vendor-payment", "confirmed_not_done", NOW);
  const proposal = findProposal(state, "vendor-payment");
  assert.equal(proposal.status, "pending");
  assert.equal(proposal.simulatedOutcome, "success");
  assert.ok(state.audit.some((entry) => entry.event === "verified_not_done"));
});

test("verified completion does not create a retry", () => {
  let state = decideProposal(createInitialState(), "vendor-payment", "approve", NOW);
  state = verifyUnknownExecution(state, "vendor-payment", "confirmed_done", NOW);
  assert.equal(findProposal(state, "vendor-payment").status, "completed");
  assert.equal(state.audit.filter((entry) => entry.event === "approved").length, 1);
});

test("hold and resume keep execution untouched", () => {
  let state = decideProposal(createInitialState(), "build-log-post", "hold", NOW);
  assert.equal(findProposal(state, "build-log-post").status, "held");
  state = resumeProposal(state, "build-log-post", NOW);
  assert.equal(findProposal(state, "build-log-post").status, "pending");
  assert.equal(state.audit.some((entry) => entry.event === "execution_verified" && entry.proposalId === "build-log-post"), false);
});

test("reject records no execution", () => {
  const state = decideProposal(createInitialState(), "grant-outreach", "reject", NOW);
  assert.equal(findProposal(state, "grant-outreach").status, "rejected");
  assert.equal(state.audit.some((entry) => entry.event === "execution_verified" && entry.proposalId === "grant-outreach"), false);
});
