# Critique and refinement

**English** | [ไทย](CRITIQUE-AND-REFINEMENT.th.md)

Working notes from 16 December 2026. The original README is preserved as the first expression of the idea; this document records what needs to change before anything is built.

## What is strong

- It targets a real problem: online votes are easily manipulated by money, mobilisation, and shallow attention.
- Separating identity, information, reflection, and voting is the right decomposition.
- Open issue-raising and "families to international issues" point toward a participatory tool, not just an election app.
- The reflective check should feel like a conversation, not a punishment.

## What needs changing

### 1. "Blockchain-verified and private" is not automatic

A blockchain provides a tamper-evident log, not ballot secrecy, one-person-one-vote, coercion resistance, or an honest tally.

- Public chains leak timing, IP, wallet, and transaction-graph metadata.
- A "private blockchain" usually means trusting a smaller set of operators.
- Raw votes should not be placed on-chain.
- Immutability conflicts with revoking compromised credentials, correcting eligibility errors, and privacy law.

Privacy and verifiability require a real protocol: unlinkable eligibility credentials, receipt-free secret ballots, mixnets or homomorphic tallying, threshold trustees, independent audits, and a public audit trail.

### 2. KYC creates a honeypot and does not prevent coercion

Online KYC proves identity but collects sensitive documents. If the same system sees both identity and vote, ballot secrecy is lost. Identity issuance and voting should be separated: an issuer grants an unlinkable credential, and the vote proves eligibility without revealing the voter.

KYC also does not prove the voter is voting freely. A person can be paid, threatened, or have their device taken over. A quiz does not detect this.

### 3. "Both sides" briefs are structurally flawed

Most issues are not two-sided. Forced pro/con framing creates false balance, ignores minority and affected-party views, and lets the writer of the summary control the debate.

Use multiple competing briefs plus a structured comparison: shared facts, disputed claims, evidence quality, uncertainties, costs, affected groups, and funding disclosure. Require transparent authorship, citations, adversarial review, versioning, corrections, and accessible translations.

### 4. The Socratic check can exclude people and cannot prove autonomy

Open-ended answers need a judge (human or AI), with costs, bias, inconsistency, privacy risk, and an appeals burden. It can disenfranchise people with less time, literacy, language access, or confidence.

It also cannot confirm that a vote was not bought: a paid voter can pass a simple check.

Safer design: make it a short reflection step, not a hard gate. If it must gate, use a low bar, retries, accessibility accommodations, transparent criteria, and appeals. Separate "helping the voter understand" from "detecting bribery" — the latter is a coercion/threat-model problem.

### 5. Open issue-raising needs governance

Anyone proposing issues creates spam, duplicates, adversarial framing, and agenda flooding. Require proposal thresholds, structured templates, duplicate merging, neutral facilitation, and a way to merge conflicting versions of the same question.

Also decide whether votes are binding or advisory, and who is legitimate to run a vote at each scale.

### 6. Scale hides major differences

Family, community, national, and international votes differ in eligibility, privacy expectations, coercion risk, law, identity infrastructure, and legitimacy. One global system is too broad for a first version.

## Refined model

Split the system into five layers:

1. **Eligibility layer.** Trusted issuers grant unlinkable credentials; voters prove eligibility with zero-knowledge proofs; no identity-to-vote link.
2. **Agenda layer.** Open proposals, thresholds, structured templates, merging, and neutral facilitation.
3. **Information layer.** Multiple briefs, structured claim comparison, sources, funding disclosure, review, versioning.
4. **Reflection layer.** A short comprehension/reflection experience designed to inform, not exclude; no claim that it proves autonomy.
5. **Voting layer.** End-to-end verifiable, receipt-free secret ballot via mixnet/ZK or an equivalent protocol, transparency log, independent audits, threshold key holders, and an offline/assisted option.

Operations matter as much as cryptography: an independent, open-source, auditable body; clear legal jurisdiction; accessibility; data minimisation; and a dispute process.

## Estonia's i-voting and vote changing

Estonia has run national internet voting since 2005. Its model is directly relevant to the coercion and vote-buying problem.

How it works (see the Estonian State Electoral Office, valimised.ee):

- Voters authenticate with a national digital identity: ID-card, Mobile-ID, or Smart-ID.
- An i-vote is encrypted and digitally signed, stored centrally, and later separated from the voter's identity before decryption and counting. It is not a blockchain system.
- During advance voting, a voter can re-vote online as many times as they wish. Only the last i-vote counts.
- Voting on paper at a polling station overrides an earlier i-vote. Since 2021, this is possible on election day as well.
- Voters can verify that their i-vote reached the system; counting is public with observers.
- The Supreme Court of Estonia upheld the model in 2005 on the basis that re-voting helps protect free will and ballot secrecy outside a controlled polling station.

### Why it helps

- **It weakens vote-buying and coercion.** A buyer or coercer cannot reliably verify the final vote because the voter can secretly cast a later one. This is a practical, receipt-freeness-like mitigation without exotic cryptography.
- **It gives safe error correction.** A voter can override a vote after a device problem, mistake, or pressure.
- **It fits the reflection goal.** Allowing a changed vote after reading the brief reduces the pressure of a one-shot decision.
- **It has real-world legitimacy.** Estonia has used it at national scale, with over half of votes cast online in the 2023 parliamentary election.

### Where it is not enough

- **Deadline coercion still exists.** An adversary can force a vote at the last minute or confiscate the device. Paper override helps only if the voter can safely reach a polling place.
- **It is not cryptographic receipt-freeness.** It relies on procedural rules, voter awareness, legal enforcement, and trust in the central system.
- **It depends on strong state infrastructure.** Estonia's model rests on a national digital ID and a trusted electoral authority. That does not transfer cleanly to global votes, families, or communities without a trusted issuer.
- **It creates internal linkability.** The system must know which earlier ballots belong to the same person to annul them. Privacy depends on separating identity from ballot content before decryption.
- **It does not solve informed voting.** Neutral briefs and reflection remain separate problems.
- **It complicates operations.** Counting waits for the final override window, and voter lists must stay synchronised between online and paper voting.

### Rules to borrow

Adopt these explicitly:

- Unlimited re-voting during the voting window; only the last valid vote counts.
- A supervised or assisted in-person ballot can override an online vote, continuing until the final deadline.
- Publish annulment counts and public audit evidence while keeping ballot choices secret.
- Separate identity verification from ballot content before decryption and tallying.
- Let voters verify their vote was recorded without letting anyone else verify how they voted.
- State the coercion window clearly: a revote option only works if the voter knows about it and can reach a safe channel before the deadline.

Estonia's vote-changing and paper-override rules are worth copying as one layer of coercion mitigation, alongside ballot secrecy and independent audits. They do not solve misinformation or uninformed voting.

## Open decisions

1. Binding or advisory votes?
2. Starting scale: family, community, municipality, or something else?
3. Who is eligible, and who issues credentials?
4. Who curates and edits briefs, and how is neutrality enforced?
5. Is the reflection check mandatory or optional?
6. What is the coercion and vote-buying threat model?
7. Which existing voting protocol will be adopted instead of inventing one?

## Suggested first pilot

Do not start with blockchain or national elections. Start with a small, low-stakes pilot:

- advisory votes only,
- one community or organisation,
- test credentials, not real identity documents,
- multiple briefs with source links,
- optional reflection questions,
- a simulated end-to-end-verifiable tally with an independent audit,
- measure comprehension, participation, trust, and exclusion before touching real elections.

## Sources

- Estonian State Electoral Office, "Introduction to i-voting": https://www.valimised.ee/en/internet-voting/more-about-i-voting/introduction-i-voting
- Estonian State Electoral Office, "Questions about i-voting": https://www.valimised.ee/en/internet-voting/frequently-asked-questions/questions-about-i-voting
- Estonian State Electoral Office, "Questions about the reliability of i-voting": https://www.valimised.ee/en/internet-voting/frequently-asked-questions/questions-about-reliability-i-voting
- Riigikogu Election Act (English translation): https://www.riigiteataja.ee/en/akt/501102024002
