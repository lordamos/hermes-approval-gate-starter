import test from "node:test";
import assert from "node:assert/strict";
import { createInitialState, editProposal, findProposal } from "../src/lib/state.js";

const NOW = "2026-12-24T18:05:00-05:00";

test("editing creates a new version and preserves the prior text", () => {
  const initial = createInitialState();
  const before = findProposal(initial, "grant-outreach");
  const state = editProposal(initial, "grant-outreach", {
    subject: "Revised fictional grant question",
    body: "Revised exact body for operator review."
  }, NOW);
  const after = findProposal(state, "grant-outreach");

  assert.equal(after.status, "pending");
  assert.equal(after.versions.length, 2);
  assert.equal(after.versions[0].body, before.body);
  assert.equal(after.versions[1].body, "Revised exact body for operator review.");
  assert.ok(state.audit.some((entry) => entry.event === "edited"));
});

test("unchanged edits are rejected", () => {
  const initial = createInitialState();
  const proposal = findProposal(initial, "grant-outreach");
  assert.throws(() => editProposal(initial, "grant-outreach", {
    subject: proposal.subject,
    body: proposal.body
  }, NOW), /No change/);
});

test("completed proposals cannot be edited", () => {
  const initial = createInitialState();
  assert.throws(() => editProposal(initial, "research-summary", {
    subject: "Changed",
    body: "Changed body"
  }, NOW), /Cannot edit/);
});
