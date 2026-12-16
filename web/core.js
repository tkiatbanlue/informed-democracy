export const CHOICES = ["for", "against", "abstain"];

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

function rotateRight(value, bits) {
  return (value >>> bits) | (value << (32 - bits));
}

// Pure-JS SHA-256 so the trial also works over plain HTTP on a local network
// (browsers hide crypto.subtle outside secure contexts such as HTTPS/localhost).
export async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(String(input));
  const bitLength = bytes.length * 8;
  const paddedLength = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLength);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLength - 8, Math.floor(bitLength / 0x100000000), false);
  view.setUint32(paddedLength - 4, bitLength >>> 0, false);

  const hash = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  const words = new Uint32Array(64);

  for (let offset = 0; offset < paddedLength; offset += 64) {
    for (let index = 0; index < 16; index += 1) {
      words[index] = view.getUint32(offset + index * 4, false);
    }
    for (let index = 16; index < 64; index += 1) {
      const s0 =
        rotateRight(words[index - 15], 7) ^
        rotateRight(words[index - 15], 18) ^
        (words[index - 15] >>> 3);
      const s1 =
        rotateRight(words[index - 2], 17) ^
        rotateRight(words[index - 2], 19) ^
        (words[index - 2] >>> 10);
      words[index] =
        (words[index - 16] + s0 + words[index - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = hash;
    for (let index = 0; index < 64; index += 1) {
      const sum1 =
        rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25);
      const choose = (e & f) ^ (~e & g);
      const temp1 = (h + sum1 + choose + SHA256_K[index] + words[index]) >>> 0;
      const sum0 =
        rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22);
      const majority = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (sum0 + majority) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    hash[0] = (hash[0] + a) >>> 0;
    hash[1] = (hash[1] + b) >>> 0;
    hash[2] = (hash[2] + c) >>> 0;
    hash[3] = (hash[3] + d) >>> 0;
    hash[4] = (hash[4] + e) >>> 0;
    hash[5] = (hash[5] + f) >>> 0;
    hash[6] = (hash[6] + g) >>> 0;
    hash[7] = (hash[7] + h) >>> 0;
  }

  return hash.map((value) => value.toString(16).padStart(8, "0")).join("");
}

export function randomId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export async function deriveNullifier(voterSecret, issueId) {
  return sha256Hex(`informed-democracy:nullifier:${voterSecret}:${issueId}`);
}

export async function hashBallot({ id, issueId, choice, voterNullifier, castAt, seq }) {
  return sha256Hex(
    JSON.stringify({ id, issueId, choice, voterNullifier, castAt, seq }),
  );
}

export async function hashAuditEntry({
  seq,
  issueId,
  kind,
  ballotId,
  ballotHash,
  timestamp,
  prevHash,
}) {
  return sha256Hex(
    JSON.stringify({
      seq,
      issueId,
      kind,
      ballotId,
      ballotHash,
      timestamp,
      prevHash,
    }),
  );
}

export async function createBallot({
  issueId,
  choice,
  voterNullifier,
  existingBallots = [],
  existingAuditLog = [],
  now = new Date(),
}) {
  if (!CHOICES.includes(choice)) {
    throw new Error(`Invalid choice: ${choice}`);
  }

  const seq = existingAuditLog.length + 1;
  const castAt = now.toISOString();
  const id = randomId();
  const ballot = {
    id,
    issueId,
    choice,
    voterNullifier,
    castAt,
    seq,
  };
  ballot.hash = await hashBallot(ballot);

  const prevHash =
    existingAuditLog.length > 0
      ? existingAuditLog[existingAuditLog.length - 1].hash
      : "genesis";

  const auditEntry = {
    seq,
    issueId,
    kind: "ballot",
    ballotId: id,
    ballotHash: ballot.hash,
    timestamp: castAt,
    prevHash,
  };
  auditEntry.hash = await hashAuditEntry(auditEntry);

  return { ballot, auditEntry };
}

export function tallyIssue(ballots, issueId) {
  const issueBallots = ballots.filter((ballot) => ballot.issueId === issueId);
  const latestByVoter = new Map();

  for (const ballot of issueBallots) {
    const current = latestByVoter.get(ballot.voterNullifier);
    if (!current || ballot.seq > current.seq) {
      latestByVoter.set(ballot.voterNullifier, ballot);
    }
  }

  const counts = { for: 0, against: 0, abstain: 0 };
  for (const ballot of latestByVoter.values()) {
    counts[ballot.choice] += 1;
  }

  return {
    counts,
    totalValid: latestByVoter.size,
    totalBallots: issueBallots.length,
  };
}

export async function verifyAuditLog(entries) {
  let prevHash = "genesis";
  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index];
    if (entry.seq !== index + 1) {
      return { ok: false, at: index, reason: "sequence" };
    }
    if (entry.prevHash !== prevHash) {
      return { ok: false, at: index, reason: "prev-hash" };
    }
    const expected = await hashAuditEntry(entry);
    if (entry.hash !== expected) {
      return { ok: false, at: index, reason: "hash" };
    }
    prevHash = entry.hash;
  }
  return { ok: true, count: entries.length };
}

export async function verifyBallotsAgainstAudit(ballots, entries) {
  const auditByBallotId = new Map(
    entries.map((entry) => [entry.ballotId, entry]),
  );
  for (const ballot of ballots) {
    const audit = auditByBallotId.get(ballot.id);
    if (!audit) {
      return { ok: false, ballotId: ballot.id, reason: "missing-audit" };
    }
    const expectedBallotHash = await hashBallot(ballot);
    if (
      ballot.hash !== expectedBallotHash ||
      audit.ballotHash !== expectedBallotHash
    ) {
      return { ok: false, ballotId: ballot.id, reason: "ballot-hash" };
    }
  }
  return { ok: true };
}

export function findLatestBallotForVoter(ballots, issueId, voterNullifier) {
  const matching = ballots.filter(
    (ballot) =>
      ballot.issueId === issueId && ballot.voterNullifier === voterNullifier,
  );
  if (matching.length === 0) return null;
  return matching.reduce((latest, ballot) =>
    ballot.seq > latest.seq ? ballot : latest,
  );
}

export function validateProposalInput(input) {
  const title = (input.title ?? "").trim();
  const question = (input.question ?? "").trim();
  const perspectiveFor = (input.perspectiveFor ?? "").trim();
  const perspectiveAgainst = (input.perspectiveAgainst ?? "").trim();

  if (!title || !question || !perspectiveFor || !perspectiveAgainst) {
    return { ok: false };
  }

  return {
    ok: true,
    title,
    question,
    perspectiveFor,
    perspectiveAgainst,
    sourceFor: (input.sourceFor ?? "").trim(),
    sourceAgainst: (input.sourceAgainst ?? "").trim(),
    reflectionQuestion: (input.reflectionQuestion ?? "").trim(),
  };
}
