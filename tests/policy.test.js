import test from "node:test";
import assert from "node:assert/strict";
import { policyFor, requiresApproval } from "../src/lib/policy.js";

test("read and draft work can complete with logging", () => {
  assert.equal(requiresApproval("read"), false);
  assert.equal(requiresApproval("draft"), false);
});

test("consequential actions require approval", () => {
  for (const actionType of ["send", "pay", "file", "publish", "delete"]) {
    assert.equal(requiresApproval(actionType), true, actionType);
  }
});

test("unknown actions fail closed", () => {
  const policy = policyFor("launch_missiles");
  assert.equal(policy.approvalRequired, true);
  assert.equal(policy.risk, "critical");
});
