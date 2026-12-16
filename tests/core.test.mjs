import test from "node:test";
import assert from "node:assert/strict";
import {
  createBallot,
  deriveNullifier,
  findLatestBallotForVoter,
  randomId,
  sha256Hex,
  tallyIssue,
  validateProposalInput,
  verifyAuditLog,
  verifyBallotsAgainstAudit,
} from "../web/core.js";

test("SHA-256 matches standard test vectors", async () => {
  assert.equal(
    await sha256Hex("abc"),
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
  assert.equal(
    await sha256Hex(""),
    "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  );
  assert.equal(
    await sha256Hex("Informed Democracy"),
    "eb14aae4632517e1fb64a4f40a40ddca1fb4e21205093a32ee15b34269b6fbe6",
  );
});

test("randomId returns a UUID-shaped fallback", () => {
  assert.match(
    randomId(),
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
  );
});

async function cast(state, issueId, voterSecret, choice, now) {
  const voterNullifier = await deriveNullifier(voterSecret, issueId);
  const { ballot, auditEntry } = await createBallot({
    issueId,
    choice,
    voterNullifier,
    existingBallots: state.ballots,
    existingAuditLog: state.auditLog,
    now,
  });
  state.ballots.push(ballot);
  state.auditLog.push(auditEntry);
  return ballot;
}

test("audit chain is created and verified", async () => {
  const state = { ballots: [], auditLog: [] };
  await cast(state, "issue-1", "voter-a", "for", new Date("2026-12-16T10:00:00Z"));
  await cast(state, "issue-1", "voter-b", "against", new Date("2026-12-16T10:01:00Z"));
  await cast(state, "issue-2", "voter-a", "abstain", new Date("2026-12-16T10:02:00Z"));

  assert.deepEqual(await verifyAuditLog(state.auditLog), { ok: true, count: 3 });
  assert.deepEqual(await verifyBallotsAgainstAudit(state.ballots, state.auditLog), {
    ok: true,
  });
});

test("audit chain detects tampering", async () => {
  const state = { ballots: [], auditLog: [] };
  await cast(state, "issue-1", "voter-a", "for", new Date("2026-12-16T10:00:00Z"));
  await cast(state, "issue-1", "voter-b", "against", new Date("2026-12-16T10:01:00Z"));

  const tampered = structuredClone(state.auditLog);
  tampered[1].prevHash = "0".repeat(64);
  const result = await verifyAuditLog(tampered);
  assert.equal(result.ok, false);
  assert.equal(result.at, 1);
});

test("tampered ballot content is detected against the audit log", async () => {
  const state = { ballots: [], auditLog: [] };
  await cast(state, "issue-1", "voter-a", "for", new Date("2026-12-16T10:00:00Z"));

  state.ballots[0].choice = "against";
  const result = await verifyBallotsAgainstAudit(state.ballots, state.auditLog);
  assert.equal(result.ok, false);
  assert.equal(result.reason, "ballot-hash");
});

test("tally counts one latest ballot per voter and ignores superseded ballots", async () => {
  const state = { ballots: [], auditLog: [] };
  const issueId = "issue-1";

  await cast(state, issueId, "voter-a", "for", new Date("2026-12-16T10:00:00Z"));
  await cast(state, issueId, "voter-b", "for", new Date("2026-12-16T10:01:00Z"));
  await cast(state, issueId, "voter-a", "against", new Date("2026-12-16T10:02:00Z"));
  await cast(state, issueId, "voter-c", "abstain", new Date("2026-12-16T10:03:00Z"));

  const result = tallyIssue(state.ballots, issueId);
  assert.deepEqual(result, {
    counts: { for: 1, against: 1, abstain: 1 },
    totalValid: 3,
    totalBallots: 4,
  });
});

test("ballots are isolated by issue", async () => {
  const state = { ballots: [], auditLog: [] };
  await cast(state, "issue-1", "voter-a", "for", new Date("2026-12-16T10:00:00Z"));
  await cast(state, "issue-2", "voter-b", "against", new Date("2026-12-16T10:01:00Z"));

  assert.equal(tallyIssue(state.ballots, "issue-1").counts.for, 1);
  assert.equal(tallyIssue(state.ballots, "issue-2").counts.against, 1);
  assert.equal(tallyIssue(state.ballots, "issue-3").totalValid, 0);
});

test("latest ballot lookup returns the newest ballot for a voter", async () => {
  const state = { ballots: [], auditLog: [] };
  const issueId = "issue-1";
  await cast(state, issueId, "voter-a", "for", new Date("2026-12-16T10:00:00Z"));
  await cast(state, issueId, "voter-a", "abstain", new Date("2026-12-16T10:02:00Z"));

  const nullifier = await deriveNullifier("voter-a", issueId);
  const latest = findLatestBallotForVoter(state.ballots, issueId, nullifier);
  assert.equal(latest.choice, "abstain");
  assert.equal(latest.seq, 2);
});

test("proposal input validation requires core fields", () => {
  assert.equal(validateProposalInput({ title: "T", question: "Q" }).ok, false);
  const valid = validateProposalInput({
    title: " New park ",
    question: "Should we build it?",
    perspectiveFor: "Yes, because green space.",
    perspectiveAgainst: "No, because cost.",
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.title, "New park");
  assert.equal(valid.sourceFor, "");
});
